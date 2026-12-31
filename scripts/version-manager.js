/**
 * ============================================================================
 * LILI CODE — Gestor Automatizado de Versiones SemVer y Releases
 * ============================================================================
 * Cumple el protocolo estricto de versionado y publicación del proyecto:
 *  - Valida formato SemVer (`MAJOR.MINOR.PATCH` y `MAJOR.MINOR.PATCH-canal.N`)
 *  - Impide reutilizar versiones o etiquetas Git ya publicadas
 *  - Incrementa automáticamente versión según alcance (`major`, `minor`,
 *    `patch`, `prerelease`) y número de compilación (`buildNumber` `+N`)
 *  - Sincroniza `package.json`, `src/version.js`, `index.html`, `CHANGELOG.md`
 *    y recompila el intérprete distribuible `lili.js`
 *  - Genera artefactos nombrados con la versión exacta en `releases/` y
 *    opcionalmente etiqueta en Git (`git tag -a vX.Y.Z`)
 *
 * Uso por consola:
 *   node scripts/version-manager.js status
 *   node scripts/version-manager.js verify
 *   node scripts/version-manager.js bump <patch|minor|major|prerelease|X.Y.Z> [--channel beta] [--title "..."] [--note "..."] [--package] [--tag]
 *   node scripts/version-manager.js package
 * ============================================================================
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const SEMVER_REGEX = /^(\d+)\.(\d+)\.(\d+)(?:-([a-zA-Z0-9]+)\.(\d+))?$/;

/**
 * Analiza una cadena SemVer (`1.2.0` o `1.2.0-beta.1`).
 * @param {string} raw
 */
function parseSemVer(raw) {
  const clean = String(raw || '').trim().replace(/^v/i, '');
  const m = SEMVER_REGEX.exec(clean);
  if (!m) {
    throw new Error(`Versión SemVer inválida: "${raw}". Usa MAJOR.MINOR.PATCH o MAJOR.MINOR.PATCH-canal.N`);
  }
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    preChannel: m[4] ? m[4].toLowerCase() : null,
    preIter: m[5] ? Number(m[5]) : null,
    raw: clean
  };
}

function formatSemVer(parsed) {
  const base = `${parsed.major}.${parsed.minor}.${parsed.patch}`;
  if (parsed.preChannel && parsed.preIter !== null) {
    return `${base}-${parsed.preChannel}.${parsed.preIter}`;
  }
  return base;
}

/**
 * Compara dos versiones SemVer (-1 si a < b, 0 si a == b, 1 si a > b).
 */
function compareSemVer(aRaw, bRaw) {
  const a = parseSemVer(aRaw);
  const b = parseSemVer(bRaw);
  if (a.major !== b.major) return a.major > b.major ? 1 : -1;
  if (a.minor !== b.minor) return a.minor > b.minor ? 1 : -1;
  if (a.patch !== b.patch) return a.patch > b.patch ? 1 : -1;

  // Estable > pre-release del mismo X.Y.Z
  if (!a.preChannel && b.preChannel) return 1;
  if (a.preChannel && !b.preChannel) return -1;
  if (!a.preChannel && !b.preChannel) return 0;

  if (a.preChannel !== b.preChannel) {
    return a.preChannel > b.preChannel ? 1 : -1;
  }
  if (a.preIter !== b.preIter) {
    return a.preIter > b.preIter ? 1 : -1;
  }
  return 0;
}

/**
 * Calcula la siguiente versión SemVer según el alcance del cambio.
 * @param {string} currentVersion
 * @param {'major'|'minor'|'patch'|'prerelease'|string} scopeOrExplicit
 * @param {Object} [opts]
 * @param {string} [opts.channel] - 'alpha' | 'beta' | 'rc' (opcional)
 */
function incrementSemVer(currentVersion, scopeOrExplicit, opts = {}) {
  const cur = parseSemVer(currentVersion);
  const channel = opts.channel ? String(opts.channel).toLowerCase() : null;

  if (channel && !['alpha', 'beta', 'rc'].includes(channel)) {
    throw new Error(`Canal de pre-release inválido: "${channel}". Usa alpha, beta o rc.`);
  }

  const scope = String(scopeOrExplicit || '').trim().toLowerCase();

  if (scope === 'major') {
    const next = {
      major: cur.major + 1,
      minor: 0,
      patch: 0,
      preChannel: channel || null,
      preIter: channel ? 1 : null
    };
    return { version: formatSemVer(next), scope: 'major', channel: channel || 'stable' };
  }

  if (scope === 'minor') {
    const next = {
      major: cur.major,
      minor: cur.minor + 1,
      patch: 0,
      preChannel: channel || null,
      preIter: channel ? 1 : null
    };
    return { version: formatSemVer(next), scope: 'minor', channel: channel || 'stable' };
  }

  if (scope === 'patch') {
    // Si estábamos en un pre-release (ej. 1.2.0-beta.2) y promovemos a estable sin canal: 1.2.0
    if (cur.preChannel && !channel) {
      const promoted = {
        major: cur.major,
        minor: cur.minor,
        patch: cur.patch,
        preChannel: null,
        preIter: null
      };
      return { version: formatSemVer(promoted), scope: 'patch', channel: 'stable' };
    }
    const next = {
      major: cur.major,
      minor: cur.minor,
      patch: cur.patch + 1,
      preChannel: channel || null,
      preIter: channel ? 1 : null
    };
    return { version: formatSemVer(next), scope: 'patch', channel: channel || 'stable' };
  }

  if (scope === 'prerelease') {
    const targetChannel = channel || cur.preChannel || 'beta';
    if (cur.preChannel) {
      if (cur.preChannel === targetChannel) {
        const next = { ...cur, preIter: (cur.preIter || 0) + 1 };
        return { version: formatSemVer(next), scope: 'prerelease', channel: targetChannel };
      }
      const next = { ...cur, preChannel: targetChannel, preIter: 1 };
      return { version: formatSemVer(next), scope: 'prerelease', channel: targetChannel };
    }
    const next = {
      major: cur.major,
      minor: cur.minor,
      patch: cur.patch + 1,
      preChannel: targetChannel,
      preIter: 1
    };
    return { version: formatSemVer(next), scope: 'prerelease', channel: targetChannel };
  }

  // Versión explícita (ej. 1.3.0 o 2.0.0-rc.1)
  const explicit = parseSemVer(scopeOrExplicit);
  if (compareSemVer(explicit.raw, cur.raw) <= 0) {
    throw new Error(`La nueva versión (${explicit.raw}) debe ser estrictamente mayor que la versión actual (${cur.raw}).`);
  }
  const inferredScope = explicit.preChannel
    ? 'prerelease'
    : (explicit.major > cur.major ? 'major' : (explicit.minor > cur.minor ? 'minor' : 'patch'));

  return {
    version: explicit.raw,
    scope: inferredScope,
    channel: explicit.preChannel || 'stable'
  };
}

function obtenerTagsGit(rootDir = ROOT_DIR) {
  if (!fs.existsSync(path.join(rootDir, '.git'))) return [];
  try {
    const out = execFileSync('git', ['tag', '-l'], { cwd: rootDir, encoding: 'utf8' });
    return out.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  } catch (_) {
    return [];
  }
}

/**
 * Verifica que todos los manifiestos y artefactos del proyecto tengan la misma versión SemVer.
 */
function verifyConsistency(rootDir = ROOT_DIR) {
  const pkgPath = path.join(rootDir, 'package.json');
  const verModPath = path.join(rootDir, 'src', 'version.js');
  const bundlePath = path.join(rootDir, 'lili.js');
  const changelogPath = path.join(rootDir, 'CHANGELOG.md');
  const indexPath = path.join(rootDir, 'index.html');

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const parsed = parseSemVer(pkg.version);
  const issues = [];

  if (!Number.isInteger(pkg.buildNumber) || pkg.buildNumber < 1) {
    issues.push('package.json debe definir un "buildNumber" entero >= 1.');
  }

  if (!fs.existsSync(verModPath)) {
    issues.push('No existe src/version.js.');
  } else {
    delete require.cache[require.resolve(verModPath)];
    const verMod = require(verModPath);
    if (verMod.VERSION !== pkg.version) {
      issues.push(`Desfase entre package.json (${pkg.version}) y src/version.js (${verMod.VERSION}).`);
    }
    if (verMod.BUILD_NUMBER !== pkg.buildNumber) {
      issues.push(`Desfase de buildNumber entre package.json (+${pkg.buildNumber}) y src/version.js (+${verMod.BUILD_NUMBER}).`);
    }
  }

  if (!fs.existsSync(bundlePath)) {
    issues.push('No existe el paquete compilado lili.js.');
  } else {
    const bundleHead = fs.readFileSync(bundlePath, 'utf8').slice(0, 400);
    if (!bundleHead.includes(`v${pkg.version}`)) {
      issues.push(`lili.js no está sincronizado con v${pkg.version}. Ejecuta "npm run build".`);
    }
  }

  if (!fs.existsSync(changelogPath)) {
    issues.push('No existe CHANGELOG.md.');
  } else {
    const changelog = fs.readFileSync(changelogPath, 'utf8');
    if (!changelog.includes(`## [${pkg.version}]`)) {
      issues.push(`CHANGELOG.md no contiene la sección "## [${pkg.version}]".`);
    }
  }

  if (fs.existsSync(indexPath)) {
    const html = fs.readFileSync(indexPath, 'utf8');
    if (!html.includes(`>v${pkg.version}</button>`)) {
      issues.push(`index.html (#btnProjectVersion) no muestra v${pkg.version}.`);
    }
  }

  return {
    ok: issues.length === 0,
    version: parsed.raw,
    buildNumber: pkg.buildNumber || 1,
    gitTags: obtenerTagsGit(rootDir),
    issues
  };
}

/**
 * Actualiza el bloque VERSION_META dentro de `src/version.js`.
 */
function escribirModuloVersion(verModPath, newMeta) {
  const src = fs.readFileSync(verModPath, 'utf8');
  const startMarker = '/* @VERSION_META_START */';
  const endMarker = '/* @VERSION_META_END */';
  const sIdx = src.indexOf(startMarker);
  const eIdx = src.indexOf(endMarker);
  if (sIdx < 0 || eIdx < 0 || eIdx <= sIdx) {
    throw new Error('No se encontraron los marcadores @VERSION_META_START / @VERSION_META_END en src/version.js.');
  }

  const jsonFormatted = JSON.stringify(newMeta, null, 2)
    .split('\n')
    .map((line, idx) => (idx === 0 ? line : `  ${line}`))
    .join('\n');

  const replacement = `${startMarker}\n  const VERSION_META = ${jsonFormatted};\n  ${endMarker}`;
  const updated = src.slice(0, sIdx) + replacement + src.slice(eIdx + endMarker.length);
  fs.writeFileSync(verModPath, updated, 'utf8');
}

/**
 * Inserta una nueva sección en `CHANGELOG.md` justo encima de la versión previa.
 */
function insertarSeccionChangelog(changelogPath, entry) {
  const content = fs.readFileSync(changelogPath, 'utf8');
  const firstReleaseIdx = content.indexOf('\n## [');
  const bullets = entry.highlights.map(h => `- ${h}`).join('\n');
  const section = [
    `## [${entry.version}] - ${entry.date}`,
    `> **Alcance:** \`${entry.scope.toUpperCase()}\` • **Compilación:** \`+${entry.buildNumber}\` • **Canal:** \`${entry.channel}\``,
    '',
    `### ${entry.title}`,
    bullets,
    '',
    '---',
    ''
  ].join('\n');

  if (firstReleaseIdx >= 0) {
    const updated = content.slice(0, firstReleaseIdx + 1) + section + '\n' + content.slice(firstReleaseIdx + 1);
    fs.writeFileSync(changelogPath, updated, 'utf8');
  } else {
    fs.writeFileSync(changelogPath, content.trimEnd() + '\n\n' + section, 'utf8');
  }
}

/**
 * Genera artefactos distribuibles nombrados con la versión exacta en `releases/v<version>/`.
 * Prohibido sobrescribir artefactos existentes de una versión ya empaquetada.
 */
function packageReleaseArtifacts(rootDir = ROOT_DIR) {
  const status = verifyConsistency(rootDir);
  if (!status.ok) {
    throw new Error(`No se puede empaquetar con manifiestos desincronizados:\n- ${status.issues.join('\n- ')}`);
  }

  const verModPath = path.join(rootDir, 'src', 'version.js');
  delete require.cache[require.resolve(verModPath)];
  const verMod = require(verModPath);

  const verTag = `v${status.version}`;
  const artifactSlug = status.version.replace(/\./g, '_');
  const outDir = path.join(rootDir, 'releases', verTag);

  const bundleArtifact = path.join(outDir, `lili-runtime-${verTag}.js`);
  const notesArtifact = path.join(outDir, `release_notes_${verTag}.md`);
  const zipArtifact = path.join(outDir, `lili-code-${verTag}.zip`);

  if (fs.existsSync(bundleArtifact) || fs.existsSync(zipArtifact)) {
    throw new Error(
      `Ya existen artefactos publicados para ${verTag} en releases/${verTag}/. ` +
      `Incrementa la versión antes de generar un nuevo paquete.`
    );
  }

  fs.mkdirSync(outDir, { recursive: true });

  // 1. Copia versionada del runtime web embebible
  fs.copyFileSync(path.join(rootDir, 'lili.js'), bundleArtifact);

  // 2. Notas de lanzamiento dedicadas de esta versión
  const currentRel = (verMod.RELEASES || []).find(r => r.version === status.version) || {
    version: status.version,
    buildNumber: status.buildNumber,
    date: verMod.RELEASE_DATE,
    scope: 'patch',
    title: `Lanzamiento ${verTag}`,
    highlights: ['Actualización sincronizada de Lili Code.']
  };

  const notesMd = [
    `# Lili Code ${verTag} (build +${status.buildNumber})`,
    '',
    `- **Fecha:** ${currentRel.date}`,
    `- **Alcance SemVer:** \`${String(currentRel.scope || 'patch').toUpperCase()}\``,
    `- **Canal:** \`${verMod.CHANNEL || 'stable'}\``,
    `- **Tema:** ${currentRel.title}`,
    '',
    '## Novedades',
    ...(currentRel.highlights || []).map(h => `- ${h}`),
    '',
    '## Artefactos incluidos',
    `- \`lili-code-${verTag}.zip\` — Entorno completo 100 % local (IDE, compilador multilingüe, librerías y plantilla de aula).`,
    `- \`lili-runtime-${verTag}.js\` — Intérprete web autónomo para hosting / CDN.`,
    ''
  ].join('\n');
  fs.writeFileSync(notesArtifact, notesMd, 'utf8');

  // 3. Paquete ZIP portable con nombre exacto de versión (Windows PowerShell o zip en Linux/macOS)
  let zipCreated = false;
  const itemsToZip = [
    'index.html',
    'ejecutar.html',
    'styles.css',
    'lili.js',
    'manifest.webmanifest',
    'sw.js',
    'README.md',
    'CHANGELOG.md',
    'LICENSE',
    '.htaccess',
    'icons',
    'api',
    'src',
    'libs',
    'curso',
    'plantilla-estudiante',
    'ejemplos-historicos'
  ].filter(p => fs.existsSync(path.join(rootDir, p)));

  if (process.platform === 'win32') {
    try {
      const psPaths = itemsToZip.map(p => `'${p.replace(/'/g, "''")}'`).join(', ');
      const destEscaped = zipArtifact.replace(/'/g, "''");
      execFileSync(
        'powershell.exe',
        ['-NoProfile', '-Command', `Compress-Archive -Path @(${psPaths}) -DestinationPath '${destEscaped}'`],
        { cwd: rootDir, stdio: 'ignore' }
      );
      zipCreated = fs.existsSync(zipArtifact);
    } catch (_) {}
  } else {
    try {
      execFileSync('zip', ['-r', '-q', zipArtifact, ...itemsToZip], {
        cwd: rootDir,
        stdio: 'ignore'
      });
      zipCreated = fs.existsSync(zipArtifact);
    } catch (_) {}
  }

  return {
    version: status.version,
    verTag,
    artifactSlug,
    outDir,
    bundleArtifact,
    notesArtifact,
    zipArtifact: zipCreated ? zipArtifact : null
  };
}

/**
 * Ejecuta un incremento completo de versión sincronizando todos los archivos del proyecto.
 */
function applyRelease(options = {}) {
  const rootDir = options.rootDir || ROOT_DIR;
  const pkgPath = path.join(rootDir, 'package.json');
  const verModPath = path.join(rootDir, 'src', 'version.js');
  const indexPath = path.join(rootDir, 'index.html');
  const changelogPath = path.join(rootDir, 'CHANGELOG.md');

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  delete require.cache[require.resolve(verModPath)];
  const verMod = require(verModPath);

  const next = incrementSemVer(pkg.version, options.target, { channel: options.channel });
  const nextTag = `v${next.version}`;
  const existingTags = obtenerTagsGit(rootDir);

  if (existingTags.includes(nextTag)) {
    throw new Error(`La etiqueta Git ${nextTag} ya existe. Prohibido reutilizar una versión publicada.`);
  }
  if ((verMod.RELEASES || []).some(r => r.version === next.version)) {
    throw new Error(`La versión ${next.version} ya figura en el historial de lanzamientos.`);
  }

  const nextBuild = (Number(pkg.buildNumber) || 1) + 1;
  const today = options.date || new Date().toISOString().slice(0, 10);
  const title = (options.title && options.title.trim()) || `Actualización v${next.version}`;
  const highlights = Array.isArray(options.notes) && options.notes.length > 0
    ? options.notes
    : [title];

  // 1. Actualizar package.json
  pkg.version = next.version;
  pkg.buildNumber = nextBuild;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');

  // 2. Actualizar src/version.js
  const releaseEntry = {
    version: next.version,
    buildNumber: nextBuild,
    date: today,
    scope: next.scope,
    title,
    highlights
  };
  const newMeta = {
    version: next.version,
    buildNumber: nextBuild,
    channel: next.channel,
    releaseDate: today,
    releases: [releaseEntry, ...(verMod.RELEASES || [])]
  };
  escribirModuloVersion(verModPath, newMeta);

  // 3. Actualizar insignia estática en index.html
  if (fs.existsSync(indexPath)) {
    const html = fs.readFileSync(indexPath, 'utf8');
    const updatedHtml = html.replace(
      /(id="btnProjectVersion"[^>]*>)v[^<]+(<\/button>)/,
      `$1v${next.version}$2`
    );
    fs.writeFileSync(indexPath, updatedHtml, 'utf8');
  }

  // 4. Actualizar CHANGELOG.md
  if (fs.existsSync(changelogPath)) {
    insertarSeccionChangelog(changelogPath, {
      ...releaseEntry,
      channel: next.channel
    });
  }

  // 5. Reconstruir paquete lili.js
  execFileSync(process.execPath, [path.join(rootDir, 'scripts', 'build-lili-bundle.js')], {
    cwd: rootDir,
    stdio: 'inherit'
  });

  // 6. Empaquetar artefactos si se solicitó
  let artifacts = null;
  if (options.createPackage) {
    artifacts = packageReleaseArtifacts(rootDir);
  }

  // 7. Commit y Tag en Git si se solicitó
  if (options.gitTag && fs.existsSync(path.join(rootDir, '.git'))) {
    execFileSync('git', ['add', 'package.json', 'src/version.js', 'index.html', 'CHANGELOG.md', 'lili.js'], {
      cwd: rootDir,
      stdio: 'inherit'
    });
    execFileSync('git', ['commit', '-m', `chore(release): ${nextTag} — ${title}`], {
      cwd: rootDir,
      stdio: 'inherit'
    });
    execFileSync('git', ['tag', '-a', nextTag, '-m', `Release ${nextTag} (build +${nextBuild}): ${title}`], {
      cwd: rootDir,
      stdio: 'inherit'
    });
  }

  return {
    version: next.version,
    buildNumber: nextBuild,
    channel: next.channel,
    scope: next.scope,
    tag: nextTag,
    artifacts
  };
}

function ejecutarCLI(argv) {
  const cmd = (argv[0] || 'status').toLowerCase();

  if (cmd === 'status' || cmd === 'verify') {
    const res = verifyConsistency(ROOT_DIR);
    console.log(`🐾 Lili Code — Versión actual: v${res.version} (build +${res.buildNumber})`);
    console.log(`   Tags en Git: ${res.gitTags.length > 0 ? res.gitTags.join(', ') : '(ninguno)'}`);
    if (res.ok) {
      console.log('✓ Todos los manifiestos (package.json, src/version.js, index.html, CHANGELOG.md y lili.js) están sincronizados.');
      process.exit(0);
    } else {
      console.error('✖ Se detectaron inconsistencias de versión:');
      for (const issue of res.issues) console.error(`  - ${issue}`);
      process.exit(1);
    }
  }

  if (cmd === 'package') {
    const out = packageReleaseArtifacts(ROOT_DIR);
    console.log(`✓ Artefactos generados en: ${path.relative(ROOT_DIR, out.outDir)}`);
    console.log(`  - ${path.basename(out.bundleArtifact)}`);
    console.log(`  - ${path.basename(out.notesArtifact)}`);
    if (out.zipArtifact) console.log(`  - ${path.basename(out.zipArtifact)}`);
    process.exit(0);
  }

  if (cmd === 'bump') {
    const target = argv[1];
    if (!target) {
      console.error('Uso: node scripts/version-manager.js bump <patch|minor|major|prerelease|X.Y.Z> [--channel beta] [--title "..."] [--note "..."] [--package] [--tag]');
      process.exit(1);
    }

    let channel = null;
    let title = '';
    const notes = [];
    let createPackage = false;
    let gitTag = false;

    for (let i = 2; i < argv.length; i++) {
      const a = argv[i];
      if (a === '--channel' && argv[i + 1]) {
        channel = argv[++i];
      } else if (a === '--title' && argv[i + 1]) {
        title = argv[++i];
      } else if (a === '--note' && argv[i + 1]) {
        notes.push(argv[++i]);
      } else if (a === '--package') {
        createPackage = true;
      } else if (a === '--tag') {
        gitTag = true;
      }
    }

    const result = applyRelease({
      target,
      channel,
      title,
      notes,
      createPackage,
      gitTag
    });

    console.log(`✓ Nueva versión aplicada: ${result.tag} (build +${result.buildNumber}, canal ${result.channel})`);
    process.exit(0);
  }

  console.error(`Comando desconocido: "${cmd}". Usa status, verify, bump o package.`);
  process.exit(1);
}

if (require.main === module) {
  try {
    ejecutarCLI(process.argv.slice(2));
  } catch (err) {
    console.error(`✖ Error de versionado: ${err.message}`);
    process.exit(1);
  }
}

module.exports = {
  parseSemVer,
  formatSemVer,
  compareSemVer,
  incrementSemVer,
  verifyConsistency,
  packageReleaseArtifacts,
  applyRelease
};
