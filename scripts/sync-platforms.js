/**
 * @file scripts/sync-platforms.js
 * @description Script de sincronização unificada (mesma base do Fluxa Systems):
 *  1. Propaga a versão única de `version.json` para `package.json`, `mobile-apk/package.json`,
 *     `sw.js`, `mobile-android/sw.js`, `index.html` e `mobile-android/index.html`;
 *  2. Copia 100% da lógica compartilhada (`js/*.js`) e ícones (`icons/*`) para `mobile-android/`.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const versionMeta = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'));
const VERSION = versionMeta.version;

function updateJsonVersion(relPath) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return;
  const obj = JSON.parse(fs.readFileSync(abs, 'utf8'));
  obj.version = VERSION;
  fs.writeFileSync(abs, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

function replaceInFile(relPath, regex, replacement) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return;
  const content = fs.readFileSync(abs, 'utf8');
  const updated = content.replace(regex, replacement);
  if (updated !== content) fs.writeFileSync(abs, updated, 'utf8');
}

// 1. Propaga versão única
updateJsonVersion('package.json');
updateJsonVersion('mobile-apk/package.json');
replaceInFile('sw.js', /const CACHE_NAME = 'medidamestre-pc-v[^']+';/, `const CACHE_NAME = 'medidamestre-pc-v${VERSION}';`);
replaceInFile('mobile-android/sw.js', /const CACHE_NAME = 'medidamestre-mobile-v[^']+';/, `const CACHE_NAME = 'medidamestre-mobile-v${VERSION}';`);
replaceInFile('index.html', /<span class="version-tag">v[0-9.]+ PC<\/span>/, `<span class="version-tag">v${VERSION} PC</span>`);
replaceInFile('index.html', /MedidaMestre v[0-9.]+/, `MedidaMestre v${VERSION}`);
replaceInFile('mobile-android/index.html', /<span class="m-version">v[0-9.]+ Mobile<\/span>/, `<span class="m-version">v${VERSION} Mobile</span>`);

// 2. Sincroniza js/*.js para mobile-android/js/
const jsDir = path.join(ROOT, 'js');
const mobileJsDir = path.join(ROOT, 'mobile-android', 'js');
fs.mkdirSync(mobileJsDir, { recursive: true });
for (const file of fs.readdirSync(jsDir)) {
  if (!file.endsWith('.js')) continue;
  fs.copyFileSync(path.join(jsDir, file), path.join(mobileJsDir, file));
}

// 3. Sincroniza icons/ para mobile-android/icons/
const iconsDir = path.join(ROOT, 'icons');
const mobileIconsDir = path.join(ROOT, 'mobile-android', 'icons');
fs.mkdirSync(mobileIconsDir, { recursive: true });
for (const file of fs.readdirSync(iconsDir)) {
  fs.copyFileSync(path.join(iconsDir, file), path.join(mobileIconsDir, file));
}

// 4. Regenera manifesto SHA-256 de proteção anti-adulteração (integrity.json)
execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'generate-integrity.js')], { stdio: 'inherit' });

console.log(`SYNC_PLATFORMS_OK: MedidaMestre v${VERSION} unificada entre PC Desktop (Electron/PWA) e Mobile Android.`);
