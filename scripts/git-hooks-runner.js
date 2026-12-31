/**
 * ============================================================================
 * LILI CODE — Ejecutor Multiplataforma de Hooks Git (`git-hooks-runner.js`)
 * ============================================================================
 * Protege la integridad del código fuente de Lili Code sin dependencias externas:
 *  - `pre-commit`:
 *      1. Bloquea commits directos sobre `main` si la versión actual ya fue
 *         publicada con tag en Git (exige trabajar en `develop`/`feature/*` o
 *         incrementar SemVer).
 *      2. Verifica que no existan marcas de conflicto (`<<<<<<<`) ni binarios
 *         temporales prohibidos en el área de staging.
 *      3. Comprueba que `lili.js` esté sincronizado con `src/` (`--check`) y que
 *         todos los manifiestos de versión coincidan (`verifyConsistency`).
 *      4. Ejecuta pruebas rápidas unitarias y de versionado.
 *  - `commit-msg`:
 *      Valida el estándar Conventional Commits (`feat`, `fix`, `docs`, `refactor`,
 *      `test`, `build`, `ci`, `chore`, `perf`, `style`, `revert`).
 *  - `pre-push`:
 *      Ejecuta la suite completa (incluyendo validación cruzada JS/Python/PHP/C).
 * ============================================================================
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { verifyConsistency } = require('./version-manager.js');

const ROOT_DIR = path.resolve(__dirname, '..');

const CONVENTIONAL_TYPES = [
  'feat',
  'fix',
  'docs',
  'style',
  'refactor',
  'perf',
  'test',
  'build',
  'ci',
  'chore',
  'revert'
];

const CONVENTIONAL_REGEX = new RegExp(
  `^(${CONVENTIONAL_TYPES.join('|')})(\\([a-zA-Z0-9._/-]+\\))?!?:\\s+(.{3,})$`
);

const FORBIDDEN_STAGED_PATTERNS = [
  /(^|\/)lilidb\.(json|sqlite|sqlite-journal|tsv)$/i,
  /(^|\/)dibujo\.svg$/i,
  /\.(exe|obj|o|out)$/i
];

/**
 * Valida que un mensaje de commit cumpla Conventional Commits.
 * @param {string} rawMessage
 */
function validateCommitMessage(rawMessage) {
  const lines = String(rawMessage || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter(line => !line.trimStart().startsWith('#'));

  const cleanText = lines.join('\n').trim();
  if (!cleanText) {
    return { ok: false, error: 'El mensaje del commit está vacío.' };
  }

  const header = lines[0].trim();

  // Permitir commits automáticos de Git (Merge / Revert estándar)
  if (/^Merge\s+(branch|tag|pull request|remote-tracking branch)\b/i.test(header)) {
    return { ok: true, type: 'merge', subject: header };
  }
  if (/^Revert\s+".+"$/i.test(header)) {
    return { ok: true, type: 'revert', subject: header };
  }

  const match = CONVENTIONAL_REGEX.exec(header);
  if (!match) {
    return {
      ok: false,
      error: [
        `El encabezado "${header}" no cumple Conventional Commits.`,
        `Formato requerido: <tipo>(<alcance opcional>): <descripción breve>`,
        `Tipos válidos: ${CONVENTIONAL_TYPES.join(', ')}`,
        `Ejemplos válidos:`,
        `  feat(compiler): agregar soporte de comentarios multilínea`,
        `  fix(ui): corregir scroll del lienzo en pantallas móviles`,
        `  docs(readme): documentar flujo de ramas y releases`,
        `  chore(release): v1.3.1 — Flujo Git y CI/CD`
      ].join('\n')
    };
  }

  if (header.length > 110) {
    return {
      ok: false,
      error: `La primera línea del commit tiene ${header.length} caracteres (máximo recomendado: 110).`
    };
  }

  return {
    ok: true,
    type: match[1],
    scope: match[2] ? match[2].slice(1, -1) : null,
    breaking: header.includes('!:'),
    subject: match[3]
  };
}

function obtenerRamaActual(rootDir = ROOT_DIR) {
  try {
    return execFileSync('git', ['symbolic-ref', '--short', '-q', 'HEAD'], {
      cwd: rootDir,
      encoding: 'utf8'
    }).trim();
  } catch (_) {
    return '';
  }
}

function obtenerArchivosStaged(rootDir = ROOT_DIR) {
  try {
    const out = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], {
      cwd: rootDir,
      encoding: 'utf8'
    });
    return out.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  } catch (_) {
    return [];
  }
}

/**
 * Revisa que los archivos en staging no contengan marcas de conflicto Git
 * ni artefactos binarios/temporales prohibidos.
 */
function inspectStagedFiles(rootDir = ROOT_DIR, explicitFiles = null) {
  const staged = Array.isArray(explicitFiles) ? explicitFiles : obtenerArchivosStaged(rootDir);
  const issues = [];

  for (const relPath of staged) {
    const normRel = relPath.replace(/\\/g, '/');
    for (const rx of FORBIDDEN_STAGED_PATTERNS) {
      if (rx.test(normRel)) {
        issues.push(`Archivo temporal o binario prohibido en staging: "${normRel}".`);
      }
    }

    const absPath = path.join(rootDir, relPath);
    if (!fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) continue;

    // Evitar escanear archivos que documentan o prueban el propio detector
    if (normRel === 'scripts/git-hooks-runner.js' || normRel === 'tests/version-control.test.js') {
      continue;
    }

    const content = fs.readFileSync(absPath, 'utf8');
    if (/^<{7}\s/m.test(content) && /^={7}\s*$/m.test(content) && /^>{7}\s/m.test(content)) {
      issues.push(`Marcas de conflicto Git sin resolver detectadas en "${normRel}".`);
    }
  }

  return {
    ok: issues.length === 0,
    stagedCount: staged.length,
    issues
  };
}

function verificarProteccionRamaMain(rootDir = ROOT_DIR) {
  const branch = obtenerRamaActual(rootDir);
  if (branch !== 'main') return { ok: true };

  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  const currentTag = `v${pkg.version}`;
  let tags = [];
  try {
    tags = execFileSync('git', ['tag', '-l'], { cwd: rootDir, encoding: 'utf8' })
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean);
  } catch (_) {}

  if (tags.includes(currentTag)) {
    return {
      ok: false,
      error: [
        `La rama "main" ya tiene publicada la etiqueta ${currentTag}.`,
        `Por regla de versionado SemVer, no se permite modificar código directamente sobre una versión ya publicada en "main".`,
        `Opciones recomendadas:`,
        `  1. Cambia a la rama de desarrollo: git checkout develop (o npm run git:feature -- mi-cambio)`,
        `  2. O si es un hotfix urgente, crea rama hotfix (npm run git:hotfix -- nombre) y promueve una nueva versión PATCH.`
      ].join('\n')
    };
  }

  return { ok: true };
}

function runPreCommit(rootDir = ROOT_DIR) {
  if (process.env.LILI_SKIP_HOOKS === '1') return;

  console.log('🐾 [Git Hook: pre-commit] Verificando calidad e integridad del código de Lili...');

  // 1. Protección de rama main contra modificación de versión ya etiquetada
  const mainCheck = verificarProteccionRamaMain(rootDir);
  if (!mainCheck.ok) {
    throw new Error(mainCheck.error);
  }

  // 2. Inspección de archivos en staging
  const stagedCheck = inspectStagedFiles(rootDir);
  if (!stagedCheck.ok) {
    throw new Error(stagedCheck.issues.join('\n'));
  }

  // 3. Sincronización byte a byte de lili.js con src/
  execFileSync(process.execPath, [path.join(rootDir, 'scripts', 'build-lili-bundle.js'), '--check'], {
    cwd: rootDir,
    stdio: 'inherit'
  });

  // 4. Consistencia SemVer de manifiestos
  const verStatus = verifyConsistency(rootDir);
  if (!verStatus.ok) {
    throw new Error(`Manifiestos de versión desincronizados:\n- ${verStatus.issues.join('\n- ')}`);
  }

  // 5. Pruebas unitarias rápidas del compilador y del sistema de versiones
  execFileSync(process.execPath, [path.join(rootDir, 'tests', 'compiler.test.js')], {
    cwd: rootDir,
    stdio: 'pipe'
  });
  execFileSync(process.execPath, [path.join(rootDir, 'tests', 'version-control.test.js')], {
    cwd: rootDir,
    stdio: 'pipe'
  });

  console.log('✓ [pre-commit] Paquete lili.js, manifiestos SemVer y pruebas unitarias aprobadas.');
}

function runCommitMsg(msgFilePath) {
  if (process.env.LILI_SKIP_HOOKS === '1') return;
  if (!msgFilePath || !fs.existsSync(msgFilePath)) {
    throw new Error('No se recibió la ruta del archivo de mensaje de commit.');
  }
  const raw = fs.readFileSync(msgFilePath, 'utf8');
  const res = validateCommitMessage(raw);
  if (!res.ok) {
    throw new Error(res.error);
  }
}

function runPrePush(rootDir = ROOT_DIR) {
  if (process.env.LILI_SKIP_HOOKS === '1') return;

  console.log('🐾 [Git Hook: pre-push] Ejecutando verificación integral antes de enviar al remoto...');
  execFileSync(process.execPath, [path.join(rootDir, 'scripts', 'build-lili-bundle.js'), '--check'], {
    cwd: rootDir,
    stdio: 'inherit'
  });
  const verStatus = verifyConsistency(rootDir);
  if (!verStatus.ok) {
    throw new Error(`Manifiestos desincronizados:\n- ${verStatus.issues.join('\n- ')}`);
  }
  execFileSync(process.execPath, [path.join(rootDir, 'tests', 'compiler.test.js')], {
    cwd: rootDir,
    stdio: 'inherit'
  });
  execFileSync(process.execPath, [path.join(rootDir, 'tests', 'cross-lang.test.js')], {
    cwd: rootDir,
    stdio: 'inherit'
  });
  execFileSync(process.execPath, [path.join(rootDir, 'tests', 'version-control.test.js')], {
    cwd: rootDir,
    stdio: 'inherit'
  });
  console.log('✓ [pre-push] Todas las verificaciones multi-lenguaje y SemVer superadas.');
}

if (require.main === module) {
  const hookName = (process.argv[2] || '').toLowerCase();
  try {
    if (hookName === 'pre-commit') {
      runPreCommit(ROOT_DIR);
    } else if (hookName === 'commit-msg') {
      runCommitMsg(process.argv[3]);
    } else if (hookName === 'pre-push') {
      runPrePush(ROOT_DIR);
    } else {
      console.error(`Uso: node scripts/git-hooks-runner.js <pre-commit|commit-msg|pre-push> [args]`);
      process.exit(1);
    }
  } catch (err) {
    console.error(`\n✖ [Git Hook: ${hookName}] Operación bloqueada:\n${err.message}\n`);
    process.exit(1);
  }
}

module.exports = {
  CONVENTIONAL_TYPES,
  validateCommitMessage,
  inspectStagedFiles,
  verificarProteccionRamaMain,
  runPreCommit,
  runCommitMsg,
  runPrePush
};
