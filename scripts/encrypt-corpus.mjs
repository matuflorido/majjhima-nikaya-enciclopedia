#!/usr/bin/env node
/**
 * Empaqueta y cifra los datasets propios en `dist/data/*.enc` con gzip + AES-256-GCM
 * y elimina las copias JSON en texto plano de `dist/data/` antes de empaquetar Electron.
 *
 * La clave maestra de 256 bits se lee de `CORPUS_VAULT_KEY` o de `app/.vault.key`
 * (gitignored, modo 0600, nunca incluida en el binario ni en el repositorio).
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const DIST_DATA_DIR = path.join(APP_ROOT, 'dist', 'data');
const KEY_FILE = path.join(APP_ROOT, '.vault.key');

const TARGET_FILES = [
  'suttas_en_sujato.json',
  'suttas_pt.json',
  'suttas_zh.json',
  'translation_ref_db.json',
  'bodhi_media.json'
];

function loadOrCreateKeyHex() {
  const fromEnv = String(process.env.CORPUS_VAULT_KEY || '').trim();
  if (/^[0-9a-fA-F]{64}$/.test(fromEnv)) return fromEnv.toLowerCase();

  if (fs.existsSync(KEY_FILE)) {
    const existing = fs.readFileSync(KEY_FILE, 'utf-8').trim();
    if (/^[0-9a-fA-F]{64}$/.test(existing)) return existing.toLowerCase();
  }

  const fresh = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(KEY_FILE, `${fresh}\n`, { encoding: 'utf-8', mode: 0o600 });
  console.log('[vault] Generada clave maestra AES-256 en app/.vault.key (gitignored, 0600).');
  return fresh;
}

function encryptBufferGcm(plainBuf, keyBuf) {
  const gz = zlib.gzipSync(plainBuf, { level: 9 });
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', keyBuf, iv);
  const enc = Buffer.concat([cipher.update(gz), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Binary envelope: magic "MNVC" (4B) + version 0x01 (1B) + IV (12B) + AuthTag (16B) + Ciphertext
  return Buffer.concat([Buffer.from('MNVC'), Buffer.from([1]), iv, tag, enc]);
}

if (!fs.existsSync(DIST_DATA_DIR)) {
  console.error('[vault] dist/data no existe. Ejecutá vite build primero.');
  process.exit(1);
}

const keyHex = loadOrCreateKeyHex();
const keyBuf = Buffer.from(keyHex, 'hex');

let totalPlain = 0;
let totalEnc = 0;
let count = 0;

for (const fname of TARGET_FILES) {
  const srcPath = path.join(DIST_DATA_DIR, fname);
  if (!fs.existsSync(srcPath)) continue;
  const plainBuf = fs.readFileSync(srcPath);
  const encBuf = encryptBufferGcm(plainBuf, keyBuf);
  const outName = fname.replace(/\.json$/i, '.enc');
  fs.writeFileSync(path.join(DIST_DATA_DIR, outName), encBuf);
  fs.unlinkSync(srcPath); // Eliminar copia JSON en texto plano del paquete dist/
  totalPlain += plainBuf.length;
  totalEnc += encBuf.length;
  count += 1;
}

console.log(
  `[vault] Cifrados ${count} datasets AES-256-GCM (.enc) en dist/data/ · ${(totalPlain / 1048576).toFixed(2)} MB JSON → ${(totalEnc / 1048576).toFixed(2)} MB .enc (0 JSON en texto plano).`
);
