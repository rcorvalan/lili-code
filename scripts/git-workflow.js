/**
 * ============================================================================
 * LILI CODE — Gestor del Flujo Git de Ramas y Promoción de Releases
 * ============================================================================
 * Automatiza la gobernanza de control de versiones del código fuente de Lili:
 *  - `setup`: Activa hooks en `.githooks`, configura diff semántico para `.lili`
 *             y asegura que existan las ramas `main` (estable) y `develop`.
 *  - `status`: Muestra estado completo (rama activa, versión SemVer + build,
 *              sincronización de `lili.js`, hooks activos, tags y remotos).
 *  - `feature <nombre>`: Crea o cambia a `feature/<nombre>` desde `develop`.
 *  - `hotfix <nombre>`: Crea o cambia a `hotfix/<nombre>` desde `main`.
 *  - `promote <patch|minor|major|prerelease> [--channel beta] --title "..."`:
 *      1. Verifica árbol limpio y ejecuta suite completa de pruebas.
 *      2. Incrementa SemVer + build, actualiza CHANGELOG y recompila `lili.js`.
 *      3. Confirma preparación en `develop` (o `hotfix/*`), fusiona con `--no-ff`
 *         hacia `main` (para releases estables), etiqueta `vX.Y.Z`, genera el
 *         paquete en `releases/vX.Y.Z/` y sincroniza `develop` con `main`.
 * ============================================================================
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const {
  verifyConsistency,
  applyRelease,
  packageReleaseArtifacts
} = require('./version-manager.js');

const ROOT_DIR = path.resolve(__dirname, '..');

function git(args, opts = {}) {
  return execFileSync('git', args, {
    cwd: opts.cwd || ROOT_DIR,
    encoding: 'utf8',
    stdio: opts.stdio || 'pipe'
  });
}

function sanitizeBranchSlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function branchExists(name, rootDir = ROOT_DIR) {
  try {
    git(['show-ref', '--verify', '--quiet', `refs/heads/${name}`], { cwd: rootDir });
    return true;
  } catch (_) {
    return false;
  }
}

function currentBranch(rootDir = ROOT_DIR) {
  try {
    return git(['symbolic-ref', '--short', '-q', 'HEAD'], { cwd: rootDir }).trim();
  } catch (_) {
    return '(HEAD desacoplado)';
  }
}

function isWorkingTreeClean(rootDir = ROOT_DIR) {
  const status = git(['status', '--porcelain'], { cwd: rootDir }).trim();
  return status.length === 0;
}

/**
 * Configura hooks locales, driver de diff para `.lili` y rama `develop`.
 */
function setupGitEnvironment(rootDir = ROOT_DIR, options = {}) {
  if (!fs.existsSync(path.join(rootDir, '.git'))) {
    if (options.ifPresent) {
      return { skipped: true, hooksPath: '', hasMain: false, hasDevelop: false };
    }
    throw new Error('No se encontró un repositorio Git en la raíz del proyecto.');
  }

  // 1. Activar carpeta versionada .githooks
  git(['config', 'core.hooksPath', '.githooks'], { cwd: rootDir });

  // 2. Reconocer encabezados de funciones y procedimientos en `git diff` de archivos .lili
  git([
    'config',
    'diff.lili.xfuncname',
    '^[[:space:]]*(procedimiento|funcion|función)[[:space:]]+[A-Za-z0-9_ñÑáéíóúÁÉÍÓÚüÜ]+'
  ], { cwd: rootDir });

  // 3. Limpieza automática de referencias remotas obsoletas al hacer fetch
  git(['config', 'fetch.prune', 'true'], { cwd: rootDir });

  // 4. Asegurar permisos ejecutables en el índice Git para .githooks/*
  const hooksDir = path.join(rootDir, '.githooks');
  if (fs.existsSync(hooksDir)) {
    const hookFiles = fs.readdirSync(hooksDir)
      .map(f => `.githooks/${f}`)
      .filter(rel => fs.statSync(path.join(rootDir, rel)).isFile());
    for (const rel of hookFiles) {
      try {
        git(['update-index', '--chmod=+x', rel], { cwd: rootDir });
      } catch (_) {}
    }
  }

  // 5. Asegurar existencia de la rama develop a partir de main si no existe
  if (!branchExists('develop', rootDir) && branchExists('main', rootDir)) {
    git(['branch', 'develop', 'main'], { cwd: rootDir });
  }

  return {
    hooksPath: git(['config', '--get', 'core.hooksPath'], { cwd: rootDir }).trim(),
    hasMain: branchExists('main', rootDir),
    hasDevelop: branchExists('develop', rootDir)
  };
}

function showGitDashboard(rootDir = ROOT_DIR) {
  const branch = currentBranch(rootDir);
  const clean = isWorkingTreeClean(rootDir);
  const ver = verifyConsistency(rootDir);
  let hooksPath = '(no configurado)';
  try {
    hooksPath = git(['config', '--get', 'core.hooksPath'], { cwd: rootDir }).trim();
  } catch (_) {}

  let remotes = '(sin remoto configurado aún)';
  try {
    const r = git(['remote', '-v'], { cwd: rootDir }).trim();
    if (r) remotes = r.split(/\r?\n/).join(' | ');
  } catch (_) {}

  let bundleFresh = true;
  try {
    execFileSync(process.execPath, [path.join(rootDir, 'scripts', 'build-lili-bundle.js'), '--check'], {
      cwd: rootDir,
      stdio: 'ignore'
    });
  } catch (_) {
    bundleFresh = false;
  }

  const branches = git(['branch', '--list'], { cwd: rootDir })
    .split(/\r?\n/)
    .map(s => s.replace(/^\*?\s+/, '').trim())
    .filter(Boolean);

  console.log('======================================================================');
  console.log(' 🐾 LILI CODE — Estado de Control de Versiones del Código Fuente');
  console.log('======================================================================');
  console.log(`  Rama activa      : ${branch}`);
  console.log(`  Ramas locales    : ${branches.join(', ')}`);
  console.log(`  Árbol de trabajo : ${clean ? '✓ Limpio (sin cambios pendientes)' : '● Con modificaciones locales'}`);
  console.log(`  Versión SemVer   : v${ver.version} (build +${ver.buildNumber})`);
  console.log(`  Manifiestos      : ${ver.ok ? '✓ Sincronizados' : '✖ Desincronizados'}`);
  console.log(`  Paquete lili.js  : ${bundleFresh ? '✓ Al día con src/' : '✖ Requiere npm run build'}`);
  console.log(`  Hooks de calidad : ${hooksPath === '.githooks' ? '✓ Activos (.githooks)' : `⚠ Inactivos (${hooksPath}) — ejecuta npm run git:setup`}`);
  console.log(`  Tags publicados  : ${ver.gitTags.length > 0 ? ver.gitTags.join(', ') : '(ninguno)'}`);
  console.log(`  Remotos Git      : ${remotes}`);
  console.log('======================================================================');
}

function startFeatureOrHotfix(kind, rawName, rootDir = ROOT_DIR) {
  const slug = sanitizeBranchSlug(rawName);
  if (!slug) {
    throw new Error(`Debes indicar un nombre descriptivo para la rama ${kind} (ej. npm run git:${kind} -- mi-mejora).`);
  }
  const baseBranch = kind === 'hotfix' ? 'main' : 'develop';
  if (!branchExists(baseBranch, rootDir)) {
    throw new Error(`No existe la rama base "${baseBranch}". Ejecuta primero "npm run git:setup".`);
  }

  const targetBranch = `${kind}/${slug}`;
  if (branchExists(targetBranch, rootDir)) {
    git(['checkout', targetBranch], { cwd: rootDir, stdio: 'inherit' });
  } else {
    git(['checkout', '-b', targetBranch, baseBranch], { cwd: rootDir, stdio: 'inherit' });
  }
  return targetBranch;
}

/**
 * Promueve un nuevo release SemVer desde `develop` (o `hotfix/*`) hacia `main`,
 * etiquetando y empaquetando artefactos de forma atómica.
 */
function promoteRelease(options = {}) {
  const rootDir = options.rootDir || ROOT_DIR;
  const sourceBranch = currentBranch(rootDir);

  if (sourceBranch !== 'develop' && !sourceBranch.startsWith('hotfix/')) {
    throw new Error(
      `La promoción de releases debe ejecutarse desde "develop" o "hotfix/*" (rama actual: "${sourceBranch}").`
    );
  }

  if (!isWorkingTreeClean(rootDir)) {
    throw new Error('El árbol de trabajo tiene cambios sin confirmar. Haz commit antes de promover un release.');
  }

  // 1. Ejecutar suite completa de pruebas antes de incrementar versión
  console.log('1/5 Ejecutando suite completa de pruebas multi-lenguaje y SemVer...');
  execFileSync(process.execPath, [path.join(rootDir, 'tests', 'compiler.test.js')], { cwd: rootDir, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(rootDir, 'tests', 'cross-lang.test.js')], { cwd: rootDir, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(rootDir, 'tests', 'version-control.test.js')], { cwd: rootDir, stdio: 'inherit' });

  // 2. Aplicar incremento SemVer en la rama origen (sin etiquetar aún)
  console.log('2/5 Actualizando manifiestos SemVer, CHANGELOG.md y paquete lili.js...');
  const rel = applyRelease({
    rootDir,
    target: options.target,
    channel: options.channel,
    title: options.title,
    notes: options.notes,
    createPackage: false,
    gitTag: false
  });

  git(['add', 'package.json', 'src/version.js', 'index.html', 'CHANGELOG.md', 'lili.js'], { cwd: rootDir });
  git(['commit', '-m', `chore(release): ${rel.tag} — ${options.title || `Lanzamiento ${rel.tag}`}`], {
    cwd: rootDir,
    stdio: 'inherit'
  });

  const isPreRelease = rel.channel !== 'stable';

  if (isPreRelease) {
    // Los pre-releases (alpha/beta/rc) se etiquetan en la rama de desarrollo sin tocar main estable
    console.log(`3/5 Etiquetando pre-release ${rel.tag} en "${sourceBranch}"...`);
    git(['tag', '-a', rel.tag, '-m', `Pre-release ${rel.tag} (build +${rel.buildNumber})`], { cwd: rootDir });
    const artifacts = packageReleaseArtifacts(rootDir);
    console.log(`✓ Pre-release ${rel.tag} etiquetado y empaquetado en ${path.relative(rootDir, artifacts.outDir)}`);
    return { ...rel, artifacts };
  }

  // 3. Para releases estables: fusionar en main con --no-ff y etiquetar
  console.log(`3/5 Fusionando "${sourceBranch}" hacia "main" (--no-ff) y creando tag ${rel.tag}...`);
  git(['checkout', 'main'], { cwd: rootDir, stdio: 'inherit' });
  git(['merge', '--no-ff', sourceBranch, '-m', `Merge branch '${sourceBranch}' into main (${rel.tag})`], {
    cwd: rootDir,
    stdio: 'inherit'
  });
  git([
    'tag',
    '-a',
    rel.tag,
    '-m',
    `Release ${rel.tag} (build +${rel.buildNumber}): ${options.title || rel.tag}`
  ], { cwd: rootDir });

  // 4. Generar artefactos versionados desde main
  console.log(`4/5 Empaquetando artefactos oficiales de ${rel.tag}...`);
  const artifacts = packageReleaseArtifacts(rootDir);

  // 5. Sincronizar develop con main para mantener el merge commit en el historial de desarrollo
  console.log('5/5 Sincronizando rama "develop" con "main"...');
  if (branchExists('develop', rootDir)) {
    git(['checkout', 'develop'], { cwd: rootDir, stdio: 'inherit' });
    git(['merge', '--ff-only', 'main'], { cwd: rootDir, stdio: 'inherit' });
  }

  console.log(`✓ Release estable ${rel.tag} publicado en "main", sincronizado con "develop" y empaquetado en releases/${rel.tag}/.`);
  return { ...rel, artifacts };
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  const cmd = (argv[0] || 'status').toLowerCase();

  try {
    if (cmd === 'setup') {
      const ifPresent = argv.includes('--if-present');
      const res = setupGitEnvironment(ROOT_DIR, { ifPresent });
      if (!res.skipped) {
        console.log(`✓ Entorno Git configurado (hooksPath: ${res.hooksPath}, ramas main: ${res.hasMain}, develop: ${res.hasDevelop}).`);
      }
    } else if (cmd === 'status') {
      showGitDashboard(ROOT_DIR);
    } else if (cmd === 'feature') {
      const name = startFeatureOrHotfix('feature', argv[1], ROOT_DIR);
      console.log(`✓ Trabajando en la rama ${name}`);
    } else if (cmd === 'hotfix') {
      const name = startFeatureOrHotfix('hotfix', argv[1], ROOT_DIR);
      console.log(`✓ Trabajando en la rama ${name}`);
    } else if (cmd === 'promote') {
      const target = argv[1];
      if (!target) {
        console.error('Uso: node scripts/git-workflow.js promote <patch|minor|major|prerelease> [--channel beta] --title "..." [--note "..."]');
        process.exit(1);
      }
      let channel = null;
      let title = '';
      const notes = [];
      for (let i = 2; i < argv.length; i++) {
        if (argv[i] === '--channel' && argv[i + 1]) channel = argv[++i];
        else if (argv[i] === '--title' && argv[i + 1]) title = argv[++i];
        else if (argv[i] === '--note' && argv[i + 1]) notes.push(argv[++i]);
      }
      promoteRelease({ target, channel, title, notes });
    } else {
      console.error(`Comando desconocido: "${cmd}". Usa setup, status, feature, hotfix o promote.`);
      process.exit(1);
    }
  } catch (err) {
    console.error(`✖ Error en flujo Git: ${err.message}`);
    process.exit(1);
  }
}

module.exports = {
  sanitizeBranchSlug,
  setupGitEnvironment,
  showGitDashboard,
  startFeatureOrHotfix,
  promoteRelease
};
