import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'src', 'data');
const outDir = path.join(rootDir, 'content-bundle');

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'));

const suttas = JSON.parse(fs.readFileSync(path.join(dataDir, 'suttas.json'), 'utf-8'));
const notes = JSON.parse(fs.readFileSync(path.join(dataDir, 'notes.json'), 'utf-8'));
const chapters = JSON.parse(fs.readFileSync(path.join(dataDir, 'chapters.json'), 'utf-8'));
const axes = JSON.parse(fs.readFileSync(path.join(dataDir, 'axes.json'), 'utf-8'));
const places = JSON.parse(fs.readFileSync(path.join(dataDir, 'places.json'), 'utf-8'));
const glossary = JSON.parse(fs.readFileSync(path.join(dataDir, 'glossary.json'), 'utf-8'));
const paraChapters = JSON.parse(fs.readFileSync(path.join(dataDir, 'para_chapters.json'), 'utf-8'));

const payload = {
  suttas,
  notes,
  chapters,
  axes,
  places,
  glossary,
  paraChapters
};

const rawJson = Buffer.from(JSON.stringify(payload), 'utf-8');
const gzBuf = zlib.gzipSync(rawJson, { level: 9 });
const sha256 = crypto.createHash('sha256').update(gzBuf).digest('hex');

fs.mkdirSync(outDir, { recursive: true });
const bundleFilename = 'majjhima-data.json.gz';
fs.writeFileSync(path.join(outDir, bundleFilename), gzBuf);

const contentVersion = process.env.CONTENT_VERSION || '2026.12.25.2';
const manifest = {
  contentVersion,
  minAppVersion: pkg.version,
  releasedAt: new Date().toISOString().slice(0, 10),
  notes: 'Atlas histórico-educativo enriquecido: 17 sitios con gobernantes, escala demográfica, comercio, monasterios y 20 tramos de rutas comerciales y monásticas.',
  bundleFile: bundleFilename,
  sizeBytes: gzBuf.length,
  uncompressedBytes: rawJson.length,
  sha256,
  counts: {
    suttas: suttas.length,
    chapters: chapters.length,
    notes: Object.values(notes).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0),
    glossary: glossary.length,
    places: places.length
  }
};

const manifestJson = JSON.stringify(manifest, null, 2) + '\n';
fs.writeFileSync(path.join(outDir, 'content-manifest.json'), manifestJson, 'utf-8');

// Mirror into firebase-public/content-bundle for Firebase Hosting CDN deployment
const fbBundleDir = path.join(rootDir, 'firebase-public', 'content-bundle');
fs.mkdirSync(fbBundleDir, { recursive: true });
fs.writeFileSync(path.join(fbBundleDir, bundleFilename), gzBuf);
fs.writeFileSync(path.join(fbBundleDir, 'content-manifest.json'), manifestJson, 'utf-8');

console.log(`Built content-bundle + firebase-public/content-bundle (${(gzBuf.length / 1048576).toFixed(2)} MB, SHA256=${sha256.slice(0, 12)}…)`);
console.log(`Manifest version: ${manifest.contentVersion}, counts:`, manifest.counts);
