const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

let mainWindow;

function getCacheDir(sub = 'theravada-cache') {
  const dir = path.join(app.getPath('userData'), sub);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function readCache(key) {
  try {
    const file = path.join(getCacheDir(), `${key}.json`);
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch (_) {}
  return null;
}

function writeCache(key, data) {
  try {
    const file = path.join(getCacheDir(), `${key}.json`);
    fs.writeFileSync(file, JSON.stringify(data), 'utf-8');
  } catch (_) {}
}

// Safely resolve ElevenLabs key: explicit UI key -> optional local user secret file (never bundled!)
function resolveElevenKey(explicitKey) {
  if (explicitKey && String(explicitKey).trim().length >= 16) {
    return { key: String(explicitKey).trim(), source: 'ui' };
  }
  const envKey = process.env.ELEVENLABS_API_KEY || process.env.XI_API_KEY;
  if (envKey && envKey.trim().length >= 16) {
    return { key: envKey.trim(), source: 'env' };
  }
  try {
    const localSecret = path.join(os.homedir(), '.gemini', 'antigravity', 'secrets', 'elevenlabs.key');
    if (fs.existsSync(localSecret)) {
      const k = fs.readFileSync(localSecret, 'utf-8').trim();
      if (k.length >= 16) return { key: k, source: 'local-file' };
    }
  } catch (_) {}
  return { key: '', source: 'none' };
}

function stripHtml(htmlStr) {
  return htmlStr
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/&lsquo;|&rsquo;|&#39;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function cleanForSpeech(text) {
  return String(text || '')
    .replace(/\[[^\]]{1,80}\]/g, '')
    .replace(/\([a-zA-ZāīūṭḍṇṅñḷṁĀĪŪṬḌṆṄÑḶṀ\s;,\-]{2,45}\)/g, '')
    .replace(/[«»"""]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function createWindow() {
  const isMac = process.platform === 'darwin';
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1060,
    minHeight: 680,
    title: 'Majjhima Nikāya — Enciclopedia Theravāda (Beta)',
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    trafficLightPosition: isMac ? { x: 16, y: 15 } : undefined,
    autoHideMenuBar: !isMac,
    backgroundColor: '#FBF8F3',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

// ============ ELEVENLABS LIVE ACCOUNT INFO & VOICES ============
ipcMain.handle('tts:getElevenInfo', async (_, explicitKey = '') => {
  const { key, source } = resolveElevenKey(explicitKey);
  if (!key) {
    return { ok: true, connected: false, source: 'none' };
  }
  try {
    const [subRes, voicesRes] = await Promise.all([
      fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': key } }),
      fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': key } })
    ]);
    if (!subRes.ok) {
      return { ok: false, connected: false, error: `Clave inválida o error HTTP ${subRes.status}` };
    }
    const sub = await subRes.json();
    const used = sub.character_count || 0;
    const limit = sub.character_limit || 0;
    const resetUnix = sub.next_character_count_reset_unix || null;

    let voices = [];
    if (voicesRes.ok) {
      const vd = await voicesRes.json();
      const all = vd.voices || [];
      // Put user's custom/professional/cloned voices first, then premade
      const custom = all.filter((v) => v.category !== 'premade');
      const premade = all.filter((v) => v.category === 'premade').slice(0, 8);
      voices = [...custom, ...premade].map((v) => ({
        id: v.voice_id,
        name: v.name,
        category: v.category || 'voice'
      }));
    }

    return {
      ok: true,
      connected: true,
      source,
      tier: sub.tier || 'paid',
      status: sub.status || 'active',
      used,
      limit,
      remaining: Math.max(0, limit - used),
      nextReset: resetUnix ? new Date(resetUnix * 1000).toLocaleDateString('es-AR', { year: 'numeric', month: 'short', day: 'numeric' }) : '',
      voices
    };
  } catch (err) {
    return { ok: false, connected: false, error: `No se pudo consultar ElevenLabs: ${err.message}` };
  }
});

// ============ TTS ENGINE (FREE UNLIMITED NEURAL + ELEVENLABS) ============
ipcMain.handle('tts:synthesize', async (_, { text, engine = 'edge', voice = 'es-AR-TomasNeural', elevenApiKey = '', elevenVoiceId = '5VgdpNxWgMIhe51dTjhI' }) => {
  const spoken = cleanForSpeech(text);
  if (!spoken) return { ok: false, error: 'Texto vacío para narrar.' };

  const hash = crypto.createHash('md5').update(`${engine}|${voice}|${elevenVoiceId}|${spoken}`).digest('hex');
  const audioDir = getCacheDir('tts-audio-cache');
  const cacheFile = path.join(audioDir, `${hash}.mp3`);

  if (fs.existsSync(cacheFile)) {
    const b64 = fs.readFileSync(cacheFile).toString('base64');
    return { ok: true, dataUrl: `data:audio/mpeg;base64,${b64}`, fromCache: true, chars: spoken.length };
  }

  try {
    if (engine === 'elevenlabs') {
      const { key } = resolveElevenKey(elevenApiKey);
      if (!key) {
        return { ok: false, error: 'Ingresá tu API Key de ElevenLabs en la configuración de voz o usá una voz neural gratuita.' };
      }
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(elevenVoiceId)}`, {
        method: 'POST',
        headers: {
          'xi-api-key': key,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg'
        },
        body: JSON.stringify({
          text: spoken,
          model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.55, similarity_boost: 0.78 }
        })
      });
      if (!res.ok) {
        const errTxt = await res.text();
        return { ok: false, error: `ElevenLabs error (${res.status}): ${errTxt.slice(0, 180)}` };
      }
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(cacheFile, buf);
      return { ok: true, dataUrl: `data:audio/mpeg;base64,${buf.toString('base64')}`, fromCache: false, chars: spoken.length };
    }

    // Default: Free Unlimited Microsoft Edge Neural TTS
    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice || 'es-AR-TomasNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(spoken);
    const chunks = [];
    for await (const chunk of audioStream) chunks.push(chunk);
    const buf = Buffer.concat(chunks);
    if (buf.length < 200) return { ok: false, error: 'El servicio de voz neural devolvió audio vacío.' };
    fs.writeFileSync(cacheFile, buf);
    return { ok: true, dataUrl: `data:audio/mpeg;base64,${buf.toString('base64')}`, fromCache: false, chars: spoken.length };
  } catch (err) {
    return { ok: false, error: `No se pudo generar el audio (${err.message}). Podés cambiar a "Voz del sistema (Offline)".` };
  }
});

// ============ THERAVADA LIVE RESEARCH APIS ============
ipcMain.handle('theravada:fetchSuttaCentral', async (_, mnNum) => {
  const num = parseInt(mnNum, 10);
  if (!num || num < 1 || num > 152) return { ok: false, error: 'Número de MN inválido' };

  const cacheKey = `sc_mn${num}_v1`;
  const cached = readCache(cacheKey);
  if (cached) return { ...cached, fromCache: true };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const [bilaraRes, parRes] = await Promise.all([
      fetch(`https://suttacentral.net/api/bilarasuttas/mn${num}/sujato`, {
        signal: controller.signal,
        headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.2-beta' }
      }),
      fetch(`https://suttacentral.net/api/parallels/mn${num}`, {
        signal: controller.signal,
        headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.2-beta' }
      })
    ]);
    clearTimeout(timeout);

    if (!bilaraRes.ok) return { ok: false, error: `SuttaCentral respondió HTTP ${bilaraRes.status}` };
    const bilara = await bilaraRes.json();
    const rootText = bilara.root_text || {};
    const transText = bilara.translation_text || {};
    const commentText = bilara.comment_text || {};
    const keys = bilara.keys_order || Object.keys(rootText);

    const segments = [];
    const sujatoComments = [];
    for (const k of keys) {
      const m = k.match(/^mn\d+:(\d+)\.(\d+)/);
      const sec = m ? parseInt(m[1], 10) : 0;
      const pali = (rootText[k] || '').trim();
      const en = (transText[k] || '').trim();
      const note = (commentText[k] || '').trim();
      if (pali || en) segments.push({ key: k, sec, pali, en, note });
      if (note) sujatoComments.push({ key: k, sec, pali, en, note });
    }

    let parallels = [];
    if (parRes.ok) {
      const parJson = await parRes.json();
      const rawList = parJson[`mn${num}`] || Object.values(parJson).flat();
      const seen = new Set();
      for (const item of rawList || []) {
        const to = item.to || {};
        if (!to.uid || seen.has(to.uid)) continue;
        seen.add(to.uid);
        parallels.push({
          uid: to.uid,
          acronym: to.acronym || to.uid.toUpperCase(),
          title: to.original_title || to.translated_title || '',
          lang: to.root_lang || '',
          volpages: to.volpages || '',
          url: `https://suttacentral.net/${to.uid}`
        });
      }
    }

    const payload = {
      ok: true,
      mn: num,
      source: 'SuttaCentral (Edición Mahāsaṅgīti + Trad. y Notas de Bhikkhu Sujato)',
      url: `https://suttacentral.net/mn${num}/en/sujato`,
      paliUrl: `https://suttacentral.net/mn${num}/pli/ms`,
      esUrl: `https://suttacentral.net/mn${num}/es/isidatta`,
      segments,
      sujatoComments,
      parallels: parallels.slice(0, 18)
    };
    writeCache(cacheKey, payload);
    return payload;
  } catch (err) {
    return {
      ok: false,
      error: err.name === 'AbortError'
        ? 'Tiempo de espera agotado al consultar SuttaCentral.'
        : `Sin conexión o error de red: ${err.message}`
    };
  }
});

ipcMain.handle('theravada:fetchDhammatalks', async (_, mnNum) => {
  const num = parseInt(mnNum, 10);
  if (!num || num < 1 || num > 152) return { ok: false, error: 'Número de MN inválido' };

  const cacheKey = `dt_mn${num}_v1`;
  const cached = readCache(cacheKey);
  if (cached) return { ...cached, fromCache: true };

  const url = `https://www.dhammatalks.org/suttas/MN/MN${num}.html`;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.2-beta' }
    });
    clearTimeout(timeout);

    if (res.status === 404) {
      return {
        ok: true,
        available: false,
        mn: num,
        url: 'https://www.dhammatalks.org/suttas/MN/',
        message: `Ṭhānissaro Bhikkhu (Dhammatalks.org) ofrece una selección curada del Majjhima Nikāya; MN ${num} no figura entre sus traducciones publicadas en ese portal.`
      };
    }
    if (!res.ok) return { ok: false, error: `Dhammatalks respondió HTTP ${res.status}` };

    const htmlBody = await res.text();
    const introMatch = htmlBody.match(/<div[^>]*class="[^"]*intro[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    const notesMatch = htmlBody.match(/<div[^>]*class="[^"]*notes[^"]*"[^>]*>([\s\S]*?)<\/div>/i)
      || htmlBody.match(/<section[^>]*id="notes"[^>]*>([\s\S]*?)<\/section>/i);

    let introText = introMatch ? stripHtml(introMatch[1]) : '';
    if (!introText) {
      const mainM = htmlBody.match(/<div[^>]*id="sutta"[^>]*>([\s\S]*?)<hr/i);
      if (mainM) introText = stripHtml(mainM[1]).slice(0, 2200);
    }
    const notesText = notesMatch ? stripHtml(notesMatch[1]).slice(0, 6000) : '';

    const payload = {
      ok: true,
      available: true,
      mn: num,
      author: 'Ṭhānissaro Bhikkhu (Metta Forest Monastery)',
      url,
      intro: introText.slice(0, 3500),
      notes: notesText
    };
    writeCache(cacheKey, payload);
    return payload;
  } catch (err) {
    return { ok: false, error: `No se pudo consultar Dhammatalks.org: ${err.message}`, url };
  }
});

ipcMain.handle('theravada:searchOnline', async (_, query) => {
  const q = String(query || '').trim();
  if (q.length < 2) return { ok: false, error: 'Consulta demasiado corta' };
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const url = `https://suttacentral.net/api/search/instant?query=${encodeURIComponent(q)}&limit=12&language=en`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.2-beta' }
    });
    clearTimeout(timeout);
    if (!res.ok) return { ok: false, error: `SuttaCentral search HTTP ${res.status}` };
    const data = await res.json();
    const hits = (data.hits || []).map((h) => ({
      uid: h.uid || '',
      acronym: h.acronym || (h.uid || '').toUpperCase(),
      name: h.name || h.heading?.title || '',
      author: h.author || '',
      highlight: stripHtml((h.highlight?.content || []).join(' … ')),
      url: h.url ? `https://suttacentral.net${h.url}` : `https://suttacentral.net/${h.uid || ''}`
    }));
    return { ok: true, query: q, total: data.total || hits.length, hits };
  } catch (err) {
    return { ok: false, error: `Error al consultar SuttaCentral: ${err.message}` };
  }
});

ipcMain.handle('app:openExternal', async (_, url) => {
  if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'))) {
    await shell.openExternal(url);
    return true;
  }
  return false;
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
