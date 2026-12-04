/**
 * @file scripts/generate-integrity.js
 * @description Gera o manifesto SHA-256 (`integrity.json`) dos arquivos críticos do MedidaMestre,
 * impedindo adulteração externa no aplicativo compilado (mesma base do Modo Blindado Fluxa Systems).
 * Autor: Luis Guilherme Alexandre Camilo
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const versionMeta = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'));

const CRITICAL_FILES = [
  'index.html',
  'css/style.css',
  'js/icons.js',
  'js/units-data.js',
  'js/math-engine.js',
  'js/app.js',
  'main.js',
  'preload.js',
  'manifest.json',
  'sw.js'
];

const files = {};
for (const rel of CRITICAL_FILES) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) continue;
  const raw = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
  files[rel] = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
}

const manifest = {
  app: 'MedidaMestre',
  author: 'Luis Guilherme Alexandre Camilo',
  version: versionMeta.version,
  generatedAt: new Date().toISOString(),
  algorithm: 'sha256',
  files
};

fs.writeFileSync(path.join(ROOT, 'integrity.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`INTEGRITY_OK: ${Object.keys(files).length} arquivos protegidos em integrity.json (v${versionMeta.version}).`);
