const { app, BrowserWindow, ipcMain, shell, session, dialog, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const zlib = require('zlib');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

let autoUpdater = null;
try {
  ({ autoUpdater } = require('electron-updater'));
  autoUpdater.autoDownload = false;
  autoUpdater.allowPrerelease = true;
} catch (_) {}

const GITHUB_OWNER = 'matuflorido';
const GITHUB_REPO = 'majjhima-nikaya-enciclopedia';
const BUNDLED_CONTENT_VERSION = '2026.12.26.1';
const DEFAULT_CONTENT_MANIFEST_URL =
  'https://majjhima-enciclopedia.web.app/content-bundle/content-manifest.json';

let mainWindow;
let downloadedInstallerPath = null;
let autoUpdaterReadyToInstall = false;

function sendUpdateProgress(payload) {
  try {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('updater:progress', payload);
    }
  } catch (_) {}
}

if (autoUpdater) {
  autoUpdater.on('download-progress', (p) => {
    sendUpdateProgress({
      phase: 'downloading',
      percent: Math.round(p.percent || 0),
      transferred: p.transferred || 0,
      total: p.total || 0
    });
  });
  autoUpdater.on('update-downloaded', (info) => {
    autoUpdaterReadyToInstall = true;
    sendUpdateProgress({
      phase: 'ready-auto',
      percent: 100,
      version: info?.version || '',
      message: 'Actualización descargada y lista para instalar al reiniciar.'
    });
  });
  autoUpdater.on('error', (err) => {
    sendUpdateProgress({
      phase: 'error',
      message: err?.message || 'Error en actualizador automático'
    });
  });
}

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
      nodeIntegration: false,
      devTools: !app.isPackaged
    }
  });

  if (app.isPackaged) {
    mainWindow.webContents.on('before-input-event', (event, input) => {
      const key = String(input.key || '').toLowerCase();
      const isDevShortcut =
        key === 'f12' ||
        ((input.meta || input.control) && input.alt && (key === 'i' || key === 'j' || key === 'c')) ||
        (input.control && input.shift && (key === 'i' || key === 'j' || key === 'c'));
      if (isDevShortcut) event.preventDefault();
    });
  }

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

    // Default: Free Unlimited Microsoft Edge Neural TTS (with automatic verified fallback per language)
    const fallbackByPrefix = {
      'en-': 'en-US-GuyNeural',
      'pt-': 'pt-BR-AntonioNeural',
      'zh-': 'zh-TW-HsiaoChenNeural',
      'es-': 'es-AR-TomasNeural'
    };
    const primaryVoice = voice || 'es-AR-TomasNeural';
    const prefix = primaryVoice.slice(0, 3);
    const fallbackVoice = fallbackByPrefix[prefix] || 'es-AR-TomasNeural';
    const candidates = primaryVoice === fallbackVoice ? [primaryVoice] : [primaryVoice, fallbackVoice];

    let lastErr = null;
    for (const vName of candidates) {
      try {
        const tts = new MsEdgeTTS();
        await tts.setMetadata(vName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
        const { audioStream } = tts.toStream(spoken);
        const chunks = [];
        for await (const chunk of audioStream) chunks.push(chunk);
        const buf = Buffer.concat(chunks);
        if (buf.length >= 200) {
          fs.writeFileSync(cacheFile, buf);
          return { ok: true, dataUrl: `data:audio/mpeg;base64,${buf.toString('base64')}`, fromCache: false, chars: spoken.length };
        }
        lastErr = new Error('El servicio de voz neural devolvió audio vacío.');
      } catch (e) {
        lastErr = e;
      }
    }
    return { ok: false, error: `No se pudo generar el audio (${lastErr?.message || 'error desconocido'}). Podés cambiar a "Sistema Offline".` };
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
      headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.6-beta' }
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

// Live Pāli Dictionary lookup via SuttaCentral Official Dictionary API (PTS + NCPED) with local offline cache
ipcMain.handle('theravada:lookupPaliWord', async (_, rawWord) => {
  const word = String(rawWord || '').trim().toLowerCase().replace(/[.,;:!?«»""''()\[\]]/g, '');
  if (word.length < 2) return { ok: false, error: 'Ingresá una palabra pāli de al menos 2 letras.' };

  const cacheKey = `pali_dict_${crypto.createHash('md5').update(word).digest('hex')}`;
  const cached = readCache(cacheKey);
  if (cached) return { ...cached, fromCache: true };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`https://suttacentral.net/api/dictionary_full/${encodeURIComponent(word)}`, {
      signal: controller.signal,
      headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.6-beta' }
    });
    clearTimeout(timeout);
    if (!res.ok) return { ok: false, error: `Diccionario SuttaCentral HTTP ${res.status}` };
    const arr = await res.json();
    const entries = (Array.isArray(arr) ? arr : []).slice(0, 6).map((item) => ({
      dict: item.dictname || 'Pāli Dictionary',
      word: item.word || word,
      grammar: item.grammar || '',
      definition: Array.isArray(item.definition)
        ? item.definition.map((d) => stripHtml(String(d))).filter(Boolean).slice(0, 6)
        : [stripHtml(String(item.text || item.definition || ''))].filter(Boolean)
    })).filter((e) => e.definition.length > 0);

    const payload = {
      ok: true,
      word,
      entries,
      dpdUrl: `https://dpdict.net/?q=${encodeURIComponent(word)}`,
      scUrl: `https://suttacentral.net/define/${encodeURIComponent(word)}`
    };
    writeCache(cacheKey, payload);
    return payload;
  } catch (err) {
    return { ok: false, error: `No se pudo consultar el Diccionario Pāli: ${err.message}` };
  }
});

// Live SuttaCentral Suttaplex lookup: lists all Spanish & English translators (Isidatta, Baron, Sujato, Bodhi, Horner, etc.)
ipcMain.handle('theravada:fetchTranslationsIndex', async (_, mnNum) => {
  const num = parseInt(mnNum, 10);
  if (!num || num < 1 || num > 152) return { ok: false, error: 'MN inválido' };

  const cacheKey = `suttaplex_mn${num}_v1`;
  const cached = readCache(cacheKey);
  if (cached) return { ...cached, fromCache: true };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`https://suttacentral.net/api/suttaplex/mn${num}`, {
      signal: controller.signal,
      headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.6-beta' }
    });
    clearTimeout(timeout);
    if (!res.ok) return { ok: false, error: `SuttaCentral suttaplex HTTP ${res.status}` };
    const arr = await res.json();
    const plex = Array.isArray(arr) ? arr[0] : arr;
    const allTrans = (plex?.translations || [])
      .filter((t) => t.lang === 'es' || t.lang === 'en')
      .map((t) => ({
        lang: t.lang,
        langName: t.lang_name || t.lang,
        author: t.author || t.author_uid || 'Traductor',
        authorUid: t.author_uid || '',
        pub: t.publication_date || '',
        url: `https://suttacentral.net/mn${num}/${t.lang}/${t.author_uid}`
      }));

    const payload = {
      ok: true,
      mn: num,
      originalTitle: plex?.original_title || '',
      translatedTitle: plex?.translated_title || '',
      blurb: stripHtml(plex?.blurb || ''),
      translations: allTrans
    };
    writeCache(cacheKey, payload);
    return payload;
  } catch (err) {
    return { ok: false, error: `Sin conexión con SuttaCentral: ${err.message}` };
  }
});

// ============ MULTILINGUAL TRANSLATION LAB IPC HANDLERS ============
function mapAppLangToScLangs(code) {
  const c = String(code || '').toLowerCase();
  if (c === 'zh' || c === 'zh-tw' || c === 'zh-cn') return ['zh', 'lzh'];
  if (c === 'ja') return ['jpn', 'ja'];
  if (c === 'ko') return ['ko', 'kor'];
  if (c === 'th') return ['th', 'tha'];
  if (c === 'my') return ['my', 'mya'];
  if (c === 'vi') return ['vi', 'vie'];
  if (c === 'ar') return ['ar', 'ara'];
  if (c === 'he') return ['he', 'heb'];
  if (c === 'ru') return ['ru', 'rus'];
  if (c === 'pl') return ['pl', 'pol'];
  if (c === 'cs') return ['cs', 'ces'];
  return [c];
}

// Fetch ALL available human translations for a given MN sutta & target language on SuttaCentral
ipcMain.handle('theravada:fetchSuttaCentralLang', async (_, { mnNum, langCode } = {}) => {
  const num = parseInt(mnNum, 10);
  if (!num || num < 1 || num > 152) return { ok: false, error: 'Número de MN inválido' };

  const cacheKey = `sc_suttaplex_all_mn${num}_v1`;
  let plex = readCache(cacheKey);
  if (!plex) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(`https://suttacentral.net/api/suttaplex/mn${num}`, {
        signal: controller.signal,
        headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.6-beta' }
      });
      clearTimeout(timeout);
      if (!res.ok) return { ok: false, error: `SuttaCentral HTTP ${res.status}` };
      const arr = await res.json();
      plex = Array.isArray(arr) ? arr[0] : arr;
      writeCache(cacheKey, plex);
    } catch (err) {
      return { ok: false, error: `Sin conexión con SuttaCentral: ${err.message}` };
    }
  }

  const scLangs = mapAppLangToScLangs(langCode);
  const allTranslations = (plex?.translations || []).map((t) => ({
    lang: t.lang || '',
    langName: t.lang_name || t.lang || '',
    author: t.author || t.author_uid || 'Traductor',
    authorUid: t.author_uid || '',
    segmented: Boolean(t.segmented),
    pub: t.publication_date || '',
    url: `https://suttacentral.net/mn${num}/${t.lang}/${t.author_uid}`
  }));

  const matched = langCode
    ? allTranslations.filter((t) => scLangs.includes(String(t.lang).toLowerCase()))
    : allTranslations;

  return {
    ok: true,
    mn: num,
    originalTitle: plex?.original_title || '',
    translatedTitle: plex?.translated_title || '',
    matched,
    totalLanguages: new Set(allTranslations.map((t) => t.lang)).size,
    totalTranslations: allTranslations.length
  };
});

// Fetch the actual text of a specific human translation on SuttaCentral (segmented bilara OR legacy HTML)
ipcMain.handle('theravada:fetchSuttaCentralText', async (_, { mnNum, langCode, authorUid, segmented } = {}) => {
  const num = parseInt(mnNum, 10);
  if (!num || num < 1 || num > 152 || !authorUid || !langCode) {
    return { ok: false, error: 'Parámetros inválidos para cargar traducción de SuttaCentral' };
  }

  const cacheKey = `sc_text_mn${num}_${langCode}_${authorUid}_v1`;
  const cached = readCache(cacheKey);
  if (cached) return { ...cached, fromCache: true };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 14000);
    let paragraphs = [];

    if (segmented) {
      const url = `https://suttacentral.net/api/bilarasuttas/mn${num}/${encodeURIComponent(authorUid)}?lang=${encodeURIComponent(langCode)}`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.6-beta' }
      });
      if (res.ok) {
        const bilara = await res.json();
        const trans = bilara.translation_text || {};
        const root = bilara.root_text || {};
        const keys = bilara.keys_order || Object.keys(trans);
        const bySec = new Map();
        for (const k of keys) {
          const m = k.match(/^mn\d+:(\d+)\./);
          const sec = m ? parseInt(m[1], 10) : 0;
          const txt = (trans[k] || '').trim();
          const pali = (root[k] || '').trim();
          if (!txt) continue;
          if (!bySec.has(sec)) bySec.set(sec, { sec, texts: [], palis: [] });
          bySec.get(sec).texts.push(txt);
          if (pali) bySec.get(sec).palis.push(pali);
        }
        paragraphs = Array.from(bySec.values()).map((g) => ({
          sec: g.sec,
          text: g.texts.join(' '),
          pali: g.palis.join(' ')
        }));
      }
    }

    if (paragraphs.length === 0) {
      const url = `https://suttacentral.net/api/suttas/mn${num}/${encodeURIComponent(authorUid)}?lang=${encodeURIComponent(langCode)}`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'MajjhimaEnciclopediaTheravada/2.6-beta' }
      });
      if (!res.ok) {
        clearTimeout(timeout);
        return { ok: false, error: `SuttaCentral respondió HTTP ${res.status}` };
      }
      const data = await res.json();
      const rawHtml = data?.translation?.text || '';
      const blocks = rawHtml.match(/<(p|h[1-4]|blockquote)[^>]*>[\s\S]*?<\/\1>/gi) || [];
      let secIdx = 0;
      for (const b of blocks) {
        const clean = stripHtml(b).replace(/\s+/g, ' ').trim();
        if (clean.length < 3) continue;
        paragraphs.push({ sec: secIdx++, text: clean, pali: '' });
      }
      if (paragraphs.length === 0 && rawHtml) {
        const fallbackText = stripHtml(rawHtml).replace(/\s+/g, ' ').trim();
        if (fallbackText) paragraphs.push({ sec: 0, text: fallbackText, pali: '' });
      }
    }

    clearTimeout(timeout);
    const payload = {
      ok: true,
      mn: num,
      lang: langCode,
      authorUid,
      url: `https://suttacentral.net/mn${num}/${langCode}/${authorUid}`,
      paragraphs: paragraphs.slice(0, 260)
    };
    writeCache(cacheKey, payload);
    return payload;
  } catch (err) {
    return {
      ok: false,
      error: err.name === 'AbortError'
        ? 'Tiempo de espera agotado al descargar la traducción.'
        : `Error al descargar traducción: ${err.message}`
    };
  }
});

// Generic uncalibrated machine-translation baseline (0 API key — MyMemory primary + Lingva / Google fallback)
function splitIntoChunks(text, maxChars) {
  const chunks = [];
  const paragraphs = String(text || '').split(/\n+/);
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    if (trimmed.length <= maxChars) {
      chunks.push(trimmed);
      continue;
    }
    const sentences = trimmed.match(/[^.!?。！？;]+[.!?。！？;]*\s*/g) || [trimmed];
    let buf = '';
    for (const s of sentences) {
      if ((buf + s).length > maxChars && buf) {
        chunks.push(buf.trim());
        buf = s;
      } else if (s.length > maxChars) {
        if (buf) { chunks.push(buf.trim()); buf = ''; }
        for (let i = 0; i < s.length; i += maxChars) {
          chunks.push(s.slice(i, i + maxChars).trim());
        }
      } else {
        buf += s;
      }
    }
    if (buf.trim()) chunks.push(buf.trim());
  }
  return chunks;
}

ipcMain.handle('translate:runGenericBaseline', async (_, { text, sourceLang = 'es', targetLang = 'pt' } = {}) => {
  const cleanText = String(text || '').trim();
  if (!cleanText) return { ok: false, error: 'No hay texto para traducir.' };

  const tlCode = String(targetLang || 'pt').toLowerCase();
  const sl = sourceLang === 'pali' || sourceLang === 'auto' ? 'es' : String(sourceLang).toLowerCase();

  const mmMap = {
    'zh-tw': 'zh-TW', 'zh-cn': 'zh-CN', 'zh': 'zh-TW',
    'pt': 'pt-BR', 'es': 'es', 'en': 'en', 'fr': 'fr', 'de': 'de',
    'it': 'it', 'vi': 'vi', 'th': 'th', 'ja': 'ja', 'ko': 'ko',
    'my': 'my', 'ru': 'ru', 'ar': 'ar'
  };
  const gMap = {
    'zh-tw': 'zh-TW', 'zh-cn': 'zh-CN', 'zh': 'zh-TW',
    'pt': 'pt', 'es': 'es', 'en': 'en', 'fr': 'fr', 'de': 'de',
    'it': 'it', 'vi': 'vi', 'th': 'th', 'ja': 'ja', 'ko': 'ko',
    'my': 'my', 'ru': 'ru', 'ar': 'ar'
  };

  // 1) Primary: MyMemory Free Public API (official documented API, avoids Google GTX HTTP 429)
  try {
    const mmTarget = mmMap[tlCode] || tlCode;
    const chunks = splitIntoChunks(cleanText, 410).slice(0, 12);
    const out = [];
    for (const chunk of chunks) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${encodeURIComponent(sl)}|${encodeURIComponent(mmTarget)}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
      const data = await res.json();
      if (data?.responseStatus && Number(data.responseStatus) >= 400 && Number(data.responseStatus) !== 200) {
        throw new Error(data?.responseDetails || `MyMemory status ${data.responseStatus}`);
      }
      const tr = String(data?.responseData?.translatedText || '').trim();
      if (!tr || tr.toUpperCase().includes('MYMEMORY WARNING')) {
        throw new Error(tr || 'MyMemory sin respuesta');
      }
      out.push(tr);
    }
    return {
      ok: true,
      engine: 'MyMemory Traductor Genérico (sin índice doctrinal)',
      text: out.join('\n\n').trim()
    };
  } catch (mmErr) {
    // 2) Fallback: Lingva Translate public API
    try {
      const lTarget = gMap[tlCode] || tlCode;
      const chunks = splitIntoChunks(cleanText, 900).slice(0, 6);
      const out = [];
      for (const chunk of chunks) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);
        const url = `https://lingva.ml/api/v1/${encodeURIComponent(sl)}/${encodeURIComponent(lTarget)}/${encodeURIComponent(chunk)}`;
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeout);
        if (!res.ok) throw new Error(`Lingva HTTP ${res.status}`);
        const data = await res.json();
        if (!data?.translation) throw new Error('Lingva vacío');
        out.push(String(data.translation).trim());
      }
      return {
        ok: true,
        engine: 'Lingva Traductor Genérico (sin índice doctrinal)',
        text: out.join('\n\n').trim()
      };
    } catch (lingvaErr) {
      // 3) Final Fallback: Google GTX with browser UA & gentle delay
      try {
        const gTarget = gMap[tlCode] || tlCode;
        const chunks = splitIntoChunks(cleanText, 1200).slice(0, 5);
        const out = [];
        for (let i = 0; i < chunks.length; i++) {
          if (i > 0) await new Promise((r) => setTimeout(r, 350));
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 12000);
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(gTarget)}&dt=t&q=${encodeURIComponent(chunks[i])}`;
          const res = await fetch(url, {
            signal: controller.signal,
            headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36' }
          });
          clearTimeout(timeout);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json = await res.json();
          const tr = Array.isArray(json?.[0])
            ? json[0].map((seg) => (Array.isArray(seg) ? seg[0] : '')).join('')
            : '';
          out.push(tr);
        }
        return {
          ok: true,
          engine: 'Google Translate Genérico (sin índice doctrinal)',
          text: out.join('\n\n').trim()
        };
      } catch (gErr) {
        return {
          ok: false,
          error: `Todos los traductores gratuitos alcanzaron límite temporal (MyMemory: ${mmErr.message} · Google: ${gErr.message}). Podés probar el botón "A vs B con Gemini Helium" o pegar un traductor externo.`
        };
      }
    }
  }
});

// List live Gemini models enabled for the user's API key
ipcMain.handle('translate:listGeminiModels', async (_, apiKey) => {
  const key = String(apiKey || '').trim();
  if (!key) return { ok: false, error: 'Ingresá tu API key de Gemini primero.' };
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=${encodeURIComponent(key)}`, {
      signal: controller.signal
    });
    clearTimeout(timeout);
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data?.error?.message || `Gemini HTTP ${res.status}` };
    const models = (data?.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map((m) => ({
        id: String(m.name || '').replace(/^models\//, ''),
        displayName: m.displayName || String(m.name || '').replace(/^models\//, '')
      }))
      .filter((m) => m.id.startsWith('gemini'));
    return { ok: true, models };
  } catch (err) {
    return { ok: false, error: `No se pudieron listar los modelos: ${err.message}` };
  }
});

// Calibrated AI Translation directly in app (supports user's own Gemini, OpenAI, Anthropic, or local Ollama — key never stored in main process)
ipcMain.handle('translate:runAI', async (_, { provider, model, apiKey, ollamaUrl, systemPrompt, userPrompt, temperature = 0.2 } = {}) => {
  const prov = String(provider || 'gemini').toLowerCase();
  if (!userPrompt || !String(userPrompt).trim()) {
    return { ok: false, error: 'Prompt vacío.' };
  }
  if (prov !== 'ollama' && !String(apiKey || '').trim()) {
    return { ok: false, error: `Ingresá tu API key de ${prov.toUpperCase()} (se guarda solo localmente en tu Mac) o usá Ollama local / Copiar Prompt.` };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 90000);

    if (prov === 'gemini') {
      const m = model || 'gemini-helium';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
      const res = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature }
        })
      });
      clearTimeout(timeout);
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data?.error?.message || `Gemini HTTP ${res.status}` };
      const text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
      return { ok: true, engine: `Gemini (${m})`, text };
    }

    if (prov === 'openai') {
      const m = model || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`
        },
        body: JSON.stringify({
          model: m,
          temperature,
          messages: [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
            { role: 'user', content: userPrompt }
          ]
        })
      });
      clearTimeout(timeout);
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data?.error?.message || `OpenAI HTTP ${res.status}` };
      const text = (data?.choices?.[0]?.message?.content || '').trim();
      return { ok: true, engine: `OpenAI (${m})`, text };
    }

    if (prov === 'anthropic') {
      const m = model || 'claude-sonnet-4-20250514';
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey.trim(),
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: m,
          max_tokens: 4096,
          temperature,
          system: systemPrompt || undefined,
          messages: [{ role: 'user', content: userPrompt }]
        })
      });
      clearTimeout(timeout);
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data?.error?.message || `Anthropic HTTP ${res.status}` };
      const text = (data?.content || []).map((c) => c.text || '').join('').trim();
      return { ok: true, engine: `Claude (${m})`, text };
    }

    if (prov === 'ollama') {
      const m = model || 'qwen2.5:14b';
      const base = String(ollamaUrl || 'http://127.0.0.1:11434').replace(/\/+$/, '');
      const res = await fetch(`${base}/api/chat`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: m,
          stream: false,
          options: { temperature },
          messages: [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
            { role: 'user', content: userPrompt }
          ]
        })
      });
      clearTimeout(timeout);
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data?.error || `Ollama HTTP ${res.status}` };
      const text = (data?.message?.content || '').trim();
      return { ok: true, engine: `Ollama local (${m})`, text };
    }

    clearTimeout(timeout);
    return { ok: false, error: `Proveedor no soportado: ${prov}` };
  } catch (err) {
    return {
      ok: false,
      error: err.name === 'AbortError'
        ? 'Tiempo de espera agotado (90s) esperando respuesta del modelo.'
        : `Error al conectar con ${prov}: ${err.message}`
    };
  }
});

ipcMain.handle('app:openExternal', async (_, url) => {
  if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'))) {
    await shell.openExternal(url);
    return true;
  }
  return false;
});

// ============ DUAL AUTO-UPDATER (APP RELEASES + EXTERNAL HOT-CONTENT DB) ============
function parseSemver(ver) {
  const clean = String(ver || '0.0.0').trim().replace(/^v/i, '');
  const [core, pre = ''] = clean.split('-', 2);
  const nums = core.split('.').map((n) => parseInt(n, 10) || 0);
  while (nums.length < 3) nums.push(0);
  return { nums, pre };
}

function compareVersions(a, b) {
  const va = parseSemver(a);
  const vb = parseSemver(b);
  for (let i = 0; i < Math.max(va.nums.length, vb.nums.length); i++) {
    const da = va.nums[i] || 0;
    const db = vb.nums[i] || 0;
    if (da !== db) return da > db ? 1 : -1;
  }
  if (!va.pre && vb.pre) return 1;
  if (va.pre && !vb.pre) return -1;
  if (va.pre === vb.pre) return 0;
  return va.pre.localeCompare(vb.pre, undefined, { numeric: true });
}

function getUpdaterConfig() {
  const cfgPath = path.join(app.getPath('userData'), 'updater-config.json');
  try {
    if (fs.existsSync(cfgPath)) return JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
  } catch (_) {}
  return {};
}

function saveUpdaterConfig(nextCfg) {
  const cfgPath = path.join(app.getPath('userData'), 'updater-config.json');
  fs.writeFileSync(cfgPath, JSON.stringify(nextCfg, null, 2), 'utf-8');
}

function getContentCachePaths() {
  const dir = getCacheDir('content-cache');
  return {
    dir,
    manifestFile: path.join(dir, 'manifest.json'),
    dataFile: path.join(dir, 'majjhima-data.json')
  };
}

function getActiveContentMeta() {
  const { manifestFile, dataFile } = getContentCachePaths();
  try {
    if (fs.existsSync(manifestFile) && fs.existsSync(dataFile)) {
      const m = JSON.parse(fs.readFileSync(manifestFile, 'utf-8'));
      if (m.contentVersion && compareVersions(m.contentVersion, BUNDLED_CONTENT_VERSION) > 0) {
        return { version: m.contentVersion, source: 'cached-update', manifest: m };
      }
    }
  } catch (_) {}
  return { version: BUNDLED_CONTENT_VERSION, source: 'bundled', manifest: null };
}

ipcMain.handle('updater:getInfo', async () => {
  const meta = getActiveContentMeta();
  const cfg = getUpdaterConfig();
  return {
    appVersion: app.getVersion(),
    contentVersion: meta.version,
    contentSource: meta.source,
    bundledContentVersion: BUNDLED_CONTENT_VERSION,
    platform: process.platform,
    arch: process.arch,
    repoUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`,
    customManifestUrl: cfg.customManifestUrl || ''
  };
});

ipcMain.handle('updater:getCachedContent', async () => {
  const meta = getActiveContentMeta();
  if (meta.source !== 'cached-update') return { ok: true, hasCached: false };
  try {
    const { dataFile } = getContentCachePaths();
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
    return { ok: true, hasCached: true, manifest: meta.manifest, data };
  } catch (err) {
    return { ok: false, hasCached: false, error: err.message };
  }
});

ipcMain.handle('updater:setManifestUrl', async (_, url) => {
  const clean = String(url || '').trim();
  if (clean && !clean.startsWith('https://')) {
    return { ok: false, error: 'La URL del manifiesto externo debe comenzar con https://' };
  }
  const cfg = getUpdaterConfig();
  cfg.customManifestUrl = clean;
  saveUpdaterConfig(cfg);
  return { ok: true, customManifestUrl: clean };
});

ipcMain.handle('updater:clearContentCache', async () => {
  try {
    const { manifestFile, dataFile } = getContentCachePaths();
    if (fs.existsSync(manifestFile)) fs.unlinkSync(manifestFile);
    if (fs.existsSync(dataFile)) fs.unlinkSync(dataFile);
    return { ok: true, contentVersion: BUNDLED_CONTENT_VERSION };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('updater:checkAll', async () => {
  const currentApp = app.getVersion();
  const contentMeta = getActiveContentMeta();
  const cfg = getUpdaterConfig();
  const manifestUrl = cfg.customManifestUrl || DEFAULT_CONTENT_MANIFEST_URL;

  // 1) Check GitHub Releases for app updates
  const checkAppPromise = (async () => {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=10`, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/vnd.github+json',
          'User-Agent': `MajjhimaEnciclopedia/${currentApp}`
        }
      });
      clearTimeout(t);
      if (!res.ok) return { ok: false, hasUpdate: false, error: `GitHub HTTP ${res.status}` };
      const releases = (await res.json()).filter((r) => !r.draft && r.tag_name);
      if (!releases.length) return { ok: true, hasUpdate: false, latestTag: `v${currentApp}` };

      // Sort by semantic version descending
      releases.sort((a, b) => compareVersions(b.tag_name, a.tag_name));
      const latest = releases[0];
      const hasUpdate = compareVersions(latest.tag_name, currentApp) > 0;
      const assets = latest.assets || [];
      const isMac = process.platform === 'darwin';
      const isWin = process.platform === 'win32';
      const matched = assets.find((a) =>
        isMac ? /\.dmg$/i.test(a.name) : isWin ? /\.exe$/i.test(a.name) : false
      );
      return {
        ok: true,
        hasUpdate,
        currentVersion: currentApp,
        latestTag: latest.tag_name,
        releaseUrl: latest.html_url,
        publishedAt: latest.published_at
          ? new Date(latest.published_at).toLocaleDateString('es-AR', { year: 'numeric', month: 'short', day: 'numeric' })
          : '',
        installerUrl: matched?.browser_download_url || latest.html_url,
        installerLabel: isMac ? 'para macOS (.dmg)' : isWin ? 'para Windows (.exe)' : 'desde GitHub',
        notes: (latest.body || '').slice(0, 600)
      };
    } catch (err) {
      return { ok: false, hasUpdate: false, error: err.name === 'AbortError' ? 'Sin conexión (tiempo agotado)' : err.message };
    }
  })();

  // 2) Check external content manifest (GitHub CDN or Firebase Storage/Hosting)
  const checkContentPromise = (async () => {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 8000);
      const cacheBust = manifestUrl.includes('?') ? `&_t=${Date.now()}` : `?_t=${Date.now()}`;
      const res = await fetch(`${manifestUrl}${cacheBust}`, {
        signal: controller.signal,
        headers: { 'User-Agent': `MajjhimaEnciclopedia/${currentApp}` }
      });
      clearTimeout(t);
      if (res.status === 404) {
        return { ok: true, hasUpdate: false, localVersion: contentMeta.version, error: 'Paquete remoto aún no publicado' };
      }
      if (!res.ok) return { ok: false, hasUpdate: false, error: `HTTP ${res.status}` };
      const remote = await res.json();
      const hasUpdate = Boolean(remote.contentVersion && compareVersions(remote.contentVersion, contentMeta.version) > 0);
      return {
        ok: true,
        hasUpdate,
        localVersion: contentMeta.version,
        remoteVersion: remote.contentVersion,
        sizeBytes: remote.sizeBytes || 0,
        notes: remote.notes || '',
        manifestUrl,
        manifest: remote
      };
    } catch (err) {
      return { ok: false, hasUpdate: false, localVersion: contentMeta.version, error: err.name === 'AbortError' ? 'Sin conexión' : err.message };
    }
  })();

  const [appUpdate, contentUpdate] = await Promise.all([checkAppPromise, checkContentPromise]);
  const minRequired = contentUpdate?.manifest?.minAppVersion || '';
  if (appUpdate && minRequired && compareVersions(minRequired, currentApp) > 0) {
    appUpdate.isRequired = true;
    appUpdate.minAppVersion = minRequired;
  }
  return {
    ok: true,
    checkedAt: new Date().toISOString(),
    appUpdate,
    contentUpdate
  };
});

// In-app installer downloader (Windows: electron-updater auto-install with direct .exe fallback; macOS: streaming .dmg + auto-open)
ipcMain.handle('updater:downloadAndInstallApp', async (_, { installerUrl, tagName } = {}) => {
  downloadedInstallerPath = null;
  autoUpdaterReadyToInstall = false;

  // 1) Try native silent auto-updater on packaged Windows builds
  if (process.platform === 'win32' && autoUpdater && app.isPackaged) {
    try {
      sendUpdateProgress({ phase: 'checking', percent: 0, message: 'Conectando con el servidor de actualizaciones…' });
      const checkRes = await autoUpdater.checkForUpdates();
      if (checkRes && checkRes.updateInfo) {
        await autoUpdater.downloadUpdate();
        return { ok: true, mode: 'electron-updater' };
      }
    } catch (_) {
      // Fall through cleanly to direct .exe download & launch
    }
  }

  // 2) Streaming in-app download to ~/Downloads with real progress + auto-open (.dmg on macOS / .exe on Windows)
  if (!installerUrl || !installerUrl.startsWith('https://')) {
    return { ok: false, error: 'URL de instalador no disponible.' };
  }

  try {
    sendUpdateProgress({ phase: 'downloading', percent: 0, message: 'Iniciando descarga del instalador…' });
    const res = await fetch(installerUrl, {
      redirect: 'follow',
      headers: { 'User-Agent': `MajjhimaEnciclopedia/${app.getVersion()}` }
    });
    if (!res.ok || !res.body) {
      return { ok: false, error: `Error al descargar instalador (HTTP ${res.status})` };
    }

    const total = parseInt(res.headers.get('content-length') || '0', 10) || 0;
    const rawName = decodeURIComponent(new URL(installerUrl).pathname.split('/').pop() || '');
    const ext = process.platform === 'darwin' ? 'dmg' : 'exe';
    const fileName = rawName || `Majjhima-Nikaya-Enciclopedia-${tagName || 'nueva'}.${ext}`;
    const destPath = path.join(app.getPath('downloads'), fileName);

    const fileStream = fs.createWriteStream(destPath);
    const reader = res.body.getReader();
    let transferred = 0;
    let lastEmit = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      fileStream.write(Buffer.from(value));
      transferred += value.byteLength;
      const now = Date.now();
      if (now - lastEmit > 160 || (total > 0 && transferred >= total)) {
        lastEmit = now;
        const percent = total > 0 ? Math.min(99, Math.round((transferred / total) * 100)) : 0;
        sendUpdateProgress({ phase: 'downloading', percent, transferred, total });
      }
    }

    await new Promise((resolve, reject) => {
      fileStream.end((err) => (err ? reject(err) : resolve()));
    });

    downloadedInstallerPath = destPath;
    sendUpdateProgress({
      phase: 'downloaded-file',
      percent: 100,
      filePath: destPath,
      fileName,
      message: process.platform === 'darwin'
        ? 'Instalador descargado y abierto. Arrastrá la app a Aplicaciones para reemplazar.'
        : 'Instalador descargado y listo. Seguí el asistente para actualizar.'
    });

    await shell.openPath(destPath);
    return { ok: true, mode: 'direct-open', filePath: destPath, fileName };
  } catch (err) {
    sendUpdateProgress({ phase: 'error', message: err.message });
    return { ok: false, error: `No se pudo descargar el instalador: ${err.message}` };
  }
});

ipcMain.handle('updater:quitAndInstall', async () => {
  if (autoUpdaterReadyToInstall && autoUpdater) {
    autoUpdater.quitAndInstall(false, true);
    return { ok: true };
  }
  if (downloadedInstallerPath && fs.existsSync(downloadedInstallerPath)) {
    await shell.openPath(downloadedInstallerPath);
    return { ok: true };
  }
  return { ok: false, error: 'No hay instalador descargado todavía.' };
});

ipcMain.handle('updater:applyContentUpdate', async (_, { manifestUrl, manifest } = {}) => {
  try {
    const cfg = getUpdaterConfig();
    const activeManifestUrl = manifestUrl || cfg.customManifestUrl || DEFAULT_CONTENT_MANIFEST_URL;
    let remoteManifest = manifest;

    if (!remoteManifest) {
      const mRes = await fetch(`${activeManifestUrl}?_t=${Date.now()}`);
      if (!mRes.ok) return { ok: false, error: `No se pudo leer el manifiesto (HTTP ${mRes.status})` };
      remoteManifest = await mRes.json();
    }

    const bundleRef = remoteManifest.bundleUrl || remoteManifest.bundleFile || 'majjhima-data.json.gz';
    const downloadUrl = bundleRef.startsWith('https://')
      ? bundleRef
      : new URL(bundleRef, activeManifestUrl).toString();

    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 45000);
    const res = await fetch(downloadUrl, { signal: controller.signal });
    clearTimeout(t);
    if (!res.ok) return { ok: false, error: `Error descargando paquete de datos (HTTP ${res.status})` };

    const gzBuf = Buffer.from(await res.arrayBuffer());

    // Integrity check via SHA-256
    if (remoteManifest.sha256) {
      const actualHash = crypto.createHash('sha256').update(gzBuf).digest('hex');
      if (actualHash.toLowerCase() !== String(remoteManifest.sha256).toLowerCase()) {
        return { ok: false, error: 'Error de integridad SHA-256: el archivo descargado no coincide con el manifiesto.' };
      }
    }

    const rawBuf = bundleRef.endsWith('.gz') ? zlib.gunzipSync(gzBuf) : gzBuf;
    const parsed = JSON.parse(rawBuf.toString('utf-8'));

    if (!Array.isArray(parsed.suttas) || !Array.isArray(parsed.chapters) || !parsed.notes) {
      return { ok: false, error: 'El paquete descargado no tiene la estructura esperada de la enciclopedia.' };
    }

    const { manifestFile, dataFile } = getContentCachePaths();
    fs.writeFileSync(dataFile, JSON.stringify(parsed), 'utf-8');
    fs.writeFileSync(manifestFile, JSON.stringify(remoteManifest, null, 2), 'utf-8');

    return { ok: true, manifest: remoteManifest, data: parsed };
  } catch (err) {
    return { ok: false, error: `No se pudo aplicar la actualización de contenidos: ${err.message}` };
  }
});

// =========================================================================
// PERSISTENT OFFLINE TRANSLATED CORPORA (e.g. suttas_pt.json, suttas_zh.json)
// Saved inside app userData/corpora so large 152-sutta corpora never hit 5MB localStorage limits!
// =========================================================================
function getCorpusFilePath(langCode) {
  const safe = String(langCode || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (!safe) throw new Error('Idioma inválido.');
  const dir = path.join(app.getPath('userData'), 'corpora');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, `suttas_${safe}.json`);
}

ipcMain.handle('corpus:loadLocal', async (_, langCode) => {
  try {
    const filePath = getCorpusFilePath(langCode);
    if (!fs.existsSync(filePath)) return { ok: true, data: null };
    const raw = fs.readFileSync(filePath, 'utf-8');
    return { ok: true, data: JSON.parse(raw), path: filePath };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('corpus:saveLocal', async (_, { langCode, data } = {}) => {
  try {
    const filePath = getCorpusFilePath(langCode);
    const tmp = `${filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data), 'utf-8');
    fs.renameSync(tmp, filePath);
    return { ok: true, path: filePath };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('corpus:exportJson', async (_, { langCode, data } = {}) => {
  try {
    const safe = String(langCode || 'pt').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const res = await dialog.showSaveDialog({
      title: `Guardar corpus traducido (suttas_${safe}.json)`,
      defaultPath: `suttas_${safe}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }]
    });
    if (res.canceled || !res.filePath) return { ok: false, canceled: true };
    fs.writeFileSync(res.filePath, JSON.stringify(data), 'utf-8');
    return { ok: true, path: res.filePath };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

// ============ AES-256-GCM ENCRYPTED CORPUS VAULT + OS-ENCRYPTED OFFLINE LEASE ============
let activeVaultKeyBuf = null;
const vaultMemoryCache = new Map();

function getVaultLeasePath() {
  return path.join(app.getPath('userData'), 'vault.lease');
}

function loadLeaseFromDisk() {
  try {
    const leasePath = getVaultLeasePath();
    if (!fs.existsSync(leasePath)) return null;
    const raw = fs.readFileSync(leasePath);
    let jsonStr = '';
    if (safeStorage.isEncryptionAvailable()) {
      jsonStr = safeStorage.decryptString(raw);
    } else {
      jsonStr = raw.toString('utf-8');
    }
    const parsed = JSON.parse(jsonStr);
    if (!parsed?.keyHex || !/^[0-9a-fA-F]{64}$/.test(parsed.keyHex)) return null;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      try { fs.unlinkSync(leasePath); } catch (_) {}
      return { expired: true };
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

function saveLeaseToDisk(keyHex, graceDays = 14) {
  const leasePath = getVaultLeasePath();
  const days = Math.max(0, Math.min(90, Number(graceDays) || 14));
  const payload = JSON.stringify({
    keyHex,
    grantedAt: Date.now(),
    expiresAt: Date.now() + days * 86400 * 1000
  });
  if (safeStorage.isEncryptionAvailable()) {
    fs.writeFileSync(leasePath, safeStorage.encryptString(payload));
  } else {
    fs.writeFileSync(leasePath, payload, 'utf-8');
  }
}

function decryptVaultBuffer(encBuf, keyBuf) {
  if (!encBuf || encBuf.length < 34 || encBuf.subarray(0, 4).toString('ascii') !== 'MNVC') {
    throw new Error('Formato de bóveda inválido');
  }
  const iv = encBuf.subarray(5, 17);
  const tag = encBuf.subarray(17, 33);
  const ciphertext = encBuf.subarray(33);
  const decipher = crypto.createDecipheriv('aes-256-gcm', keyBuf, iv);
  decipher.setAuthTag(tag);
  const gz = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return zlib.gunzipSync(gz).toString('utf-8');
}

ipcMain.handle('vault:status', async () => {
  if (activeVaultKeyBuf) return { ok: true, unlocked: true, source: 'memory' };
  const lease = loadLeaseFromDisk();
  if (lease?.expired) return { ok: true, unlocked: false, expired: true };
  if (lease?.keyHex) {
    activeVaultKeyBuf = Buffer.from(lease.keyHex, 'hex');
    return { ok: true, unlocked: true, source: 'lease', expiresAt: lease.expiresAt };
  }
  return { ok: true, unlocked: false };
});

ipcMain.handle('vault:authorize', async (_, { keyHex, graceDays = 14 } = {}) => {
  const clean = String(keyHex || '').trim();
  if (!/^[0-9a-fA-F]{64}$/.test(clean)) {
    return { ok: false, error: 'Clave de bóveda inválida' };
  }
  activeVaultKeyBuf = Buffer.from(clean, 'hex');
  try {
    saveLeaseToDisk(clean, graceDays);
  } catch (_) {}
  return { ok: true, unlocked: true };
});

ipcMain.handle('vault:revoke', async () => {
  if (activeVaultKeyBuf) activeVaultKeyBuf.fill(0);
  activeVaultKeyBuf = null;
  vaultMemoryCache.clear();
  try {
    const leasePath = getVaultLeasePath();
    if (fs.existsSync(leasePath)) fs.unlinkSync(leasePath);
  } catch (_) {}
  try {
    const corpDir = getLocalCorporaDir();
    if (fs.existsSync(corpDir)) fs.rmSync(corpDir, { recursive: true, force: true });
  } catch (_) {}
  return { ok: true };
});

ipcMain.handle('vault:readJson', async (_, filename) => {
  try {
    const base = path.basename(String(filename || ''));
    if (!/^[a-z0-9_]+\.json$/i.test(base)) {
      return { ok: false, error: 'Archivo no permitido' };
    }
    if (vaultMemoryCache.has(base)) {
      return { ok: true, data: vaultMemoryCache.get(base) };
    }

    const encName = base.replace(/\.json$/i, '.enc');
    const distEncPath = path.join(__dirname, '..', 'dist', 'data', encName);

    if (fs.existsSync(distEncPath)) {
      if (!activeVaultKeyBuf) {
        const lease = loadLeaseFromDisk();
        if (lease?.keyHex) activeVaultKeyBuf = Buffer.from(lease.keyHex, 'hex');
      }
      if (!activeVaultKeyBuf) {
        return { ok: false, locked: true, error: 'Bóveda bloqueada: requiere autorización activa.' };
      }
      const encBuf = fs.readFileSync(distEncPath);
      const rawJson = decryptVaultBuffer(encBuf, activeVaultKeyBuf);
      const parsed = JSON.parse(rawJson);
      vaultMemoryCache.set(base, parsed);
      return { ok: true, data: parsed };
    }

    // Dev fallback (vite dev / non-encrypted public/data)
    const devPath = path.join(__dirname, '..', 'public', 'data', base);
    if (fs.existsSync(devPath)) {
      const parsed = JSON.parse(fs.readFileSync(devPath, 'utf-8'));
      vaultMemoryCache.set(base, parsed);
      return { ok: true, data: parsed };
    }
    return { ok: false, notFound: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

// ============ CALIBRATED BHIKKHU BODHI VIDEO SUBTITLES (HOT CDN + LOCAL OFFLINE CACHE) ============
ipcMain.handle('subtitles:fetch', async (_, videoId) => {
  const cleanId = String(videoId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanId || cleanId.length < 6 || cleanId.length > 20) {
    return { ok: false, notFound: true };
  }
  const cacheDir = getCacheDir('subtitles-cache');
  const cacheFile = path.join(cacheDir, `${cleanId}.json`);
  let cachedFallback = null;
  try {
    if (fs.existsSync(cacheFile)) {
      const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
      if (Array.isArray(cached?.cues) && cached.cues.length > 0) {
        const has4 = Array.isArray(cached.langs) && cached.langs.includes('pt') && cached.langs.includes('zh');
        if (has4) return { ok: true, data: cached, fromCache: true };
        // Legacy 2-lang cached copy: try hot refresh from CDN to pick up PT + ZH, falling back cleanly if offline
        cachedFallback = cached;
      }
    }
  } catch (_) {}

  // Check local firebase-public/subtitles in dev/local test
  try {
    const localDevPath = path.join(__dirname, '..', 'firebase-public', 'subtitles', `${cleanId}.json`);
    if (fs.existsSync(localDevPath)) {
      const data = JSON.parse(fs.readFileSync(localDevPath, 'utf-8'));
      if (Array.isArray(data?.cues) && data.cues.length > 0) {
        return { ok: true, data, fromCache: true };
      }
    }
  } catch (_) {}

  // Hot fetch from Firebase Hosting CDN and cache locally for offline reuse
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`https://majjhima-enciclopedia.web.app/subtitles/${encodeURIComponent(cleanId)}.json`, {
      signal: controller.signal,
      headers: { 'User-Agent': `MajjhimaEnciclopedia/${app.getVersion()}` }
    });
    clearTimeout(timer);
    if (!res.ok) {
      return cachedFallback ? { ok: true, data: cachedFallback, fromCache: true } : { ok: false, notFound: true };
    }
    const data = await res.json();
    if (Array.isArray(data?.cues) && data.cues.length > 0) {
      try { fs.writeFileSync(cacheFile, JSON.stringify(data), 'utf-8'); } catch (_) {}
      return { ok: true, data, fromCache: false };
    }
    return cachedFallback ? { ok: true, data: cachedFallback, fromCache: true } : { ok: false, notFound: true };
  } catch (err) {
    return cachedFallback ? { ok: true, data: cachedFallback, fromCache: true } : { ok: false, error: err.message };
  }
});

app.whenReady().then(() => {
  // Ensure YouTube embeds inside Electron file:// send a valid Referer so YouTube never blocks playback with Error 153
  try {
    session.defaultSession.webRequest.onBeforeSendHeaders(
      { urls: ['*://*.youtube.com/*', '*://*.youtube-nocookie.com/*', '*://*.googlevideo.com/*'] },
      (details, callback) => {
        const headers = { ...details.requestHeaders };
        if (!headers.Referer || headers.Referer.startsWith('file://')) {
          headers.Referer = 'https://majjhima-enciclopedia.web.app/';
        }
        callback({ requestHeaders: headers });
      }
    );
    // Allow Web Audio API voice enhancement (EQ + compressor + gain boost) on Bodhi Monastery MP3 streams
    session.defaultSession.webRequest.onHeadersReceived(
      { urls: ['*://media.bodhimonastery.org/*'] },
      (details, callback) => {
        const responseHeaders = { ...(details.responseHeaders || {}) };
        responseHeaders['Access-Control-Allow-Origin'] = ['*'];
        callback({ responseHeaders });
      }
    );
  } catch (_) {}

  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
