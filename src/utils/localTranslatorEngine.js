// Shared calibrated translation engine for both the Sutta Reader ("Traductor Local") and the Translation Lab.
// Uses Root Pāli + 203 Pāli↔Sanskrit doctrinal terms + 12 canonical stock formulas + 13 linguistic-cultural profiles.

export const TARGET_LANGUAGES = [
  { code: 'pt', label: 'Portugués (PT-BR)', short: 'PT', matrixKey: 'pt', cultureId: 'pt', scCode: 'pt', group: 'european', badge: 'Romance' },
  { code: 'zh-tw', label: 'Chino Tradicional (繁體中文)', short: 'ZH-TW', matrixKey: 'zh', cultureId: 'zh', scCode: 'zh', group: 'no_conj', badge: 'Sin conjugación' },
  { code: 'zh-cn', label: 'Chino Simplificado (简体中文)', short: 'ZH-CN', matrixKey: 'zh', cultureId: 'zh', scCode: 'zh', group: 'no_conj', badge: 'Sin conjugación' },
  { code: 'fr', label: 'Francés (FR)', short: 'FR', matrixKey: 'fr', cultureId: 'fr', scCode: 'fr', group: 'european', badge: 'Romance' },
  { code: 'de', label: 'Alemán (DE)', short: 'DE', matrixKey: 'de', cultureId: 'de', scCode: 'de', group: 'european', badge: 'Germánica' },
  { code: 'it', label: 'Italiano (IT)', short: 'IT', matrixKey: 'it', cultureId: 'it', scCode: 'it', group: 'european', badge: 'Romance' },
  { code: 'vi', label: 'Vietnamita (Tiếng Việt)', short: 'VI', matrixKey: null, cultureId: 'vi', scCode: 'vi', group: 'no_conj', badge: 'Sin conjugación' },
  { code: 'th', label: 'Tailandés (ภาษาไทย)', short: 'TH', matrixKey: null, cultureId: 'th', scCode: 'th', group: 'no_conj', badge: 'Sin conjugación' },
  { code: 'my', label: 'Birmano (မြန်မာ)', short: 'MY', matrixKey: null, cultureId: 'my', scCode: 'my', group: 'asian_sov', badge: 'SOV · Honoríficos' },
  { code: 'ja', label: 'Japonés (日本語)', short: 'JA', matrixKey: null, cultureId: 'ja_ko', scCode: 'jpn', group: 'asian_sov', badge: 'SOV · Keigo' },
  { code: 'ko', label: 'Coreano (한국어)', short: 'KO', matrixKey: null, cultureId: 'ja_ko', scCode: 'ko', group: 'asian_sov', badge: 'SOV · Honoríficos' },
  { code: 'ru', label: 'Ruso (Русский)', short: 'RU', matrixKey: null, cultureId: 'ru', scCode: 'ru', group: 'european', badge: 'Eslava · Aspecto' },
  { code: 'ar', label: 'Árabe (العربية)', short: 'AR', matrixKey: null, cultureId: 'ar_he', scCode: 'ar', group: 'semitic', badge: 'Semítica' },
  { code: 'en', label: 'Inglés (EN)', short: 'EN', matrixKey: 'en', cultureId: 'en', scCode: 'en', group: 'european', badge: 'Germánica' },
  { code: 'es', label: 'Español (ES)', short: 'ES', matrixKey: 'es', cultureId: 'es', scCode: 'es', group: 'european', badge: 'Romance' }
];

export const AI_PROVIDERS = [
  { id: 'gemini', label: 'Google Gemini API (Recomendado)', defaultModel: 'gemini-helium', placeholder: 'AIza...' },
  { id: 'openai', label: 'OpenAI (GPT-4o / GPT-4.1)', defaultModel: 'gpt-4o-mini', placeholder: 'sk-...' },
  { id: 'anthropic', label: 'Anthropic Claude', defaultModel: 'claude-3-5-sonnet-latest', placeholder: 'sk-ant-...' },
  { id: 'ollama', label: 'Ollama Local (100% Offline, Gratis)', defaultModel: 'qwen2.5:14b', placeholder: '' }
];

export const GEMINI_MODEL_PRESETS = [
  { id: 'gemini-3.1-flash-lite', label: 'gemini-3.1-flash-lite (Recomendado · ~$1.20 / 152 suttas)' },
  { id: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite ($0.30/$2.50 por 1M)' },
  { id: 'gemini-helium', label: 'gemini-helium (Alta precisión · $1.50/$7.50 por 1M)' },
  { id: 'gemini-2.5-flash', label: 'gemini-2.5-flash' }
];

export const GRAMMAR_LABELS = {
  present_gnomic: 'Presente gnómico / leyes del Dhamma',
  aorist_narrative: 'Aoristo narrativo (relato)',
  optative_mood: 'Modo optativo (-eyya)',
  future_karmic: 'Futuro kármico / fruto',
  gerund_absolutive: 'Gerundio / Absolutivo (-tvā)',
  participle_ongoing: 'Participios activos / pasivos',
  gerundive_duty: 'Gerundivo de deber (-tabba)',
  causative: 'Causativos (-eti)',
  locative_absolute: 'Locativo absoluto (imasmiṃ sati)',
  plural_and_gender: 'Plurales técnicos y género',
  vocatives_honorifics: 'Vocativos y honoríficos'
};

export function stripDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PALI_LET = '[a-zāīūṅñṭḍṇḷṃ]';
const PALI_NON = '[^a-zāīūṅñṭḍṇḷṃ]';

export function sanitizePaliPreserveDiacritics(rawPali) {
  return String(rawPali || '')
    .toLowerCase()
    .replace(/ṁ/g, 'ṃ')
    .replace(/evaṃ\s+me\s+sutaṃ/g, ' ')
    .replace(/kammāsadhamma[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')
    .replace(/sāvatthiyaṃ?/g, ' ')
    .replace(/jetavane/g, ' ')
    .replace(/anāthapiṇḍikass[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')
    .replace(/abhiññāt[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')
    .replace(/paññāsa[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')
    .replace(/paññatt[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')
    .replace(/paññāy[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')
    .replace(/saddhiṃ/g, ' ');
}

function testSinglePaliCand(paliHay, rawCand) {
  const cand = String(rawCand || '').toLowerCase().replace(/ṁ/g, 'ṃ').trim();
  if (cand.length < 4) return false;
  if (cand.includes(' ')) {
    const words = cand.split(/\s+/).filter((w) => w.length >= 3);
    if (words.length < 2) return false;
    const w0 = words[0].length >= 6 ? words[0].slice(0, -1) : words[0];
    const w1 = words[1].length >= 6 ? words[1].slice(0, -1) : words[1];
    const rx = new RegExp(`(?:^|${PALI_NON})${escapeRegex(w0)}${PALI_LET}{0,6}\\s+${escapeRegex(w1)}${PALI_LET}{0,6}`, 'i');
    return rx.test(paliHay);
  }
  if (cand.endsWith('ā') && cand.length >= 5) {
    const base = cand.slice(0, -1);
    const rx = cand.length <= 6
      ? new RegExp(`(?:^|${PALI_NON})${escapeRegex(base)}[aā]${PALI_LET}{0,4}(?:$|${PALI_NON})`, 'i')
      : new RegExp(`(?:^|${PALI_NON})${escapeRegex(base)}[aā]`, 'i');
    return rx.test(paliHay);
  }
  if (cand.endsWith('a') && cand.length >= 4 && cand.length <= 5) {
    const base = cand.slice(0, -1);
    const rx = new RegExp(`(?:^|${PALI_NON})${escapeRegex(base)}[aeoā](?:${PALI_LET}{0,4}(?:$|${PALI_NON})|ānupass|asaṅkh|agat)`, 'i');
    return rx.test(paliHay);
  }
  const stem = cand.length >= 6 ? cand.slice(0, -1) : cand;
  if (cand.length <= 5) {
    return new RegExp(`(?:^|${PALI_NON})${escapeRegex(stem)}${PALI_LET}{0,4}(?:$|${PALI_NON})`, 'i').test(paliHay);
  }
  return new RegExp(`(?:^|${PALI_NON})${escapeRegex(stem)}`, 'i').test(paliHay);
}

export function matchesPaliTermExact(paliHay, term) {
  if (!paliHay || !term?.pali) return false;
  const parts = String(term.pali)
    .split(/[\/,;]+/)
    .map((p) => p.replace(/\([^)]*\)/g, '').trim())
    .filter((p) => p.length >= 4);

  if (term.id === 'vinnata_dittha_suta_muta') {
    return parts.filter((p) => testSinglePaliCand(paliHay, p)).length >= 2;
  }
  if (term.id === 'animitta_appanihita') {
    return parts.filter((p) => !p.toLowerCase().startsWith('suññ')).some((p) => testSinglePaliCand(paliHay, p));
  }
  if (term.id === 'soka_parideva_upayasa') {
    return ['soka', 'parideva', 'upāyāsa'].some((p) => testSinglePaliCand(paliHay, p));
  }
  return parts.some((p) => testSinglePaliCand(paliHay, p));
}

export function formatTermTargetValue(term, targetLangCode) {
  if (!term) return '';
  if (targetLangCode === 'zh-tw') return `${term.zh?.trad || ''} (${term.zh?.pinyin || ''})`;
  if (targetLangCode === 'zh-cn') return `${term.zh?.simp || ''} (${term.zh?.pinyin || ''})`;
  if (targetLangCode === 'pt') return term.pt || '';
  if (targetLangCode === 'fr') return term.fr || '';
  if (targetLangCode === 'de') return term.de || '';
  if (targetLangCode === 'it') return term.it || '';
  if (targetLangCode === 'es') {
    return `Nandisena: ${term.es?.nandisena || ''} · Romero/Bodhi: ${term.es?.romero_bodhi || ''}`;
  }
  if (targetLangCode === 'en') {
    return `Bodhi: ${term.en?.bodhi || ''} · Sujato: ${term.en?.sujato || ''}`;
  }
  return `EN (Bodhi: ${term.en?.bodhi || ''} / Sujato: ${term.en?.sujato || ''}) · ZH (${term.zh?.trad || ''})`;
}

export function detectTermsInPali(paliText, refDb) {
  if (!refDb?.terms || !paliText) return [];
  const hay = sanitizePaliPreserveDiacritics(paliText);
  if (!hay) return [];
  const hits = refDb.terms.filter((t) => matchesPaliTermExact(hay, t));
  const order = { 'CRÍTICO': 0, ALTO: 1, MEDIO: 2 };
  return hits.sort((a, b) => (order[a.ambiguity] ?? 9) - (order[b.ambiguity] ?? 9));
}

export function detectFormulasInPali(paliText, refDb) {
  if (!refDb?.stockFormulas || !paliText) return [];
  const normPali = stripDiacritics(paliText);
  return refDb.stockFormulas.filter((f) => {
    const probe = stripDiacritics(f.pali).split(/[·.,—]/)[0].trim().slice(0, 22);
    return probe.length >= 10 && normPali.includes(probe);
  });
}

// Build a structured calibrated system + user prompt for translating 1 or several aligned paragraphs
// Returns translations cleanly delimited with [[SEC:<id>]] markers so every paragraph maps back 1-to-1.
export function buildCalibratedParagraphPrompt({
  suttaNum,
  suttaPali,
  suttaEs,
  targetLang,
  refDb,
  items // [{ id: '1', label: '1', pali: '...', en: '...', es: '...' }]
}) {
  const combinedPali = items.map((it) => it.pali || '').join(' ');
  const detectedTerms = detectTermsInPali(combinedPali, refDb);
  const detectedFormulas = detectFormulasInPali(combinedPali, refDb);
  const cultureProfile = (refDb?.languageProfiles || []).find((g) => g.id === targetLang.cultureId) || null;
  const codeUp = targetLang.scCode.toUpperCase();
  const tier1Translators = (refDb?.translators || [])
    .filter((t) => t.tier === 1 && (t.languages || []).some((l) => l.toUpperCase().includes(codeUp)))
    .slice(0, 3);

  const sysLines = [
    `Eres el Traductor Local Calibrado de la Enciclopedia del Majjhima Nikāya (Canon Pāli Theravāda).`,
    `Traduce fielmente al idioma destino: **${targetLang.label}**.`,
    `Regla fundamental: usa el **texto Pāli raíz** como ancla primaria (usando inglés de Bhikkhu Sujato y español de Ñāṇamoli/Bodhi solo para triangulación, jamás por calco ciego).`,
    `FORMATO DE SALIDA OBLIGATORIO: devuelve ÚNICAMENTE los párrafos traducidos precedidos por su etiqueta exacta \`[[SEC:ID]]\` (una etiqueta por cada bloque recibido, sin introducciones, sin comentarios extra ni notas al pie).`
  ];

  if (tier1Translators.length > 0) {
    sysLines.push(
      `Maestros de referencia Tier 1 para ${targetLang.label}: ` +
        tier1Translators.map((t) => `${t.name} (${t.translation_philosophy})`).join(' | ')
    );
  }

  if (cultureProfile) {
    sysLines.push('');
    sysLines.push(`## GUÍA GRAMATICAL Y CULTURAL (${cultureProfile.name})`);
    sysLines.push(
      `Conjugación temporal europea: ${
        cultureProfile.has_european_verb_conjugation ? 'Sí' : 'NO (usa aspecto, partículas, orden serial y honoríficos apropiados)'
      }. ${cultureProfile.structural_overview}`
    );
    Object.entries(cultureProfile.pali_to_target_grammar || {}).forEach(([k, v]) => {
      sysLines.push(`- ${GRAMMAR_LABELS[k] || k}: ${v}`);
    });
    (cultureProfile.cultural_frame?.cultural_traps || []).forEach((tr) => sysLines.push(`- EVITAR: ${tr}`));
    if (cultureProfile.cultural_frame?.register_guidance) {
      sysLines.push(`Registro objetivo: ${cultureProfile.cultural_frame.register_guidance}`);
    }
  }

  const termsToInject = detectedTerms.length > 0
    ? detectedTerms.slice(0, 28)
    : (refDb?.terms || []).filter((t) => t.ambiguity === 'CRÍTICO').slice(0, 18);

  if (termsToInject.length > 0) {
    sysLines.push('');
    sysLines.push(`## GLOSARIO DOCTRINAL BLOQUEADO (Pāli / Sánscrito → ${targetLang.short})`);
    for (const term of termsToInject) {
      const skt = term.sanskrit ? ` (Skt: ${term.sanskrit})` : '';
      sysLines.push(`- [${term.ambiguity}] ${term.pali}${skt} => ${formatTermTargetValue(term, targetLang.code)} | Trampa: ${term.ai_traps}`);
    }
  }

  if (detectedFormulas.length > 0) {
    const fKey = targetLang.matrixKey || 'en';
    sysLines.push('');
    sysLines.push('## FÓRMULAS CANÓNICAS FIJAS');
    for (const f of detectedFormulas) {
      sysLines.push(`- ${f.name}: "${f.pali}" => "${f[fKey] || f.en}"`);
    }
  }

  const userLines = [
    `Traduce los siguientes bloques de **MN ${suttaNum} — ${suttaPali} (${suttaEs})** al idioma **${targetLang.label}**.`,
    `Respeta exactamente cada etiqueta \`[[SEC:...]]\` al inicio de su traducción correspondiente:`,
    ''
  ];

  for (const it of items) {
    userLines.push(`[[SEC:${it.id}]]`);
    if (it.pali) userLines.push(`PĀLI: ${it.pali}`);
    if (it.en) userLines.push(`EN: ${it.en}`);
    if (it.es) userLines.push(`ES: ${it.es}`);
    userLines.push('');
  }

  return {
    systemPrompt: sysLines.join('\n'),
    userPrompt: userLines.join('\n'),
    detectedCount: detectedTerms.length
  };
}

// Parse AI response back into { [id]: translatedText } cleanly
export function parseBatchTranslationOutput(rawText, items) {
  const txt = String(rawText || '').trim();
  const out = {};
  if (!txt) return out;

  // Match [[SEC:id]] markers (also tolerating minor variations like [SEC:id] or **[[SEC:id]]**)
  const rx = /\*{0,2}\[{1,2}\s*SEC\s*:\s*([^\]]+?)\s*\]{1,2}\*{0,2}/gi;
  const matches = [...txt.matchAll(rx)];

  if (matches.length > 0) {
    for (let i = 0; i < matches.length; i++) {
      const id = matches[i][1].trim();
      const start = matches[i].index + matches[i][0].length;
      const end = i + 1 < matches.length ? matches[i + 1].index : txt.length;
      const body = txt.slice(start, end).trim();
      if (body) out[id] = body;
    }
    return out;
  }

  // Fallback when translating a single paragraph and the model omitted the tag
  if (items.length === 1) {
    out[items[0].id] = txt;
  }
  return out;
}

// Local offline cache helpers (persisted per sutta + target language)
const CACHE_PREFIX = 'mn_local_trans_v1_';

export function loadCachedSuttaTranslation(mnNum, langCode) {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${mnNum}_${langCode}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.items === 'object' ? parsed.items : {};
  } catch (_) {
    return {};
  }
}

export function saveCachedSuttaTranslation(mnNum, langCode, items, modelName) {
  try {
    localStorage.setItem(
      `${CACHE_PREFIX}${mnNum}_${langCode}`,
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        model: modelName || '',
        langCode,
        items
      })
    );
  } catch (_) {}
}

export function clearCachedSuttaTranslation(mnNum, langCode) {
  try {
    localStorage.removeItem(`${CACHE_PREFIX}${mnNum}_${langCode}`);
  } catch (_) {}
}

export function getSavedAiConfig() {
  try {
    const provider = localStorage.getItem('tlab_ai_provider') || 'gemini';
    const savedModel = localStorage.getItem('tlab_ai_model');
    const model = savedModel && savedModel !== 'gemini-2.5-flash' ? savedModel : 'gemini-helium';
    const apiKey = localStorage.getItem('tlab_ai_key') || '';
    const ollamaUrl = localStorage.getItem('tlab_ollama_url') || 'http://127.0.0.1:11434';
    return { provider, model, apiKey, ollamaUrl };
  } catch (_) {
    return { provider: 'gemini', model: 'gemini-helium', apiKey: '', ollamaUrl: 'http://127.0.0.1:11434' };
  }
}

export function saveAiConfig({ provider, model, apiKey, ollamaUrl }) {
  try {
    if (provider) localStorage.setItem('tlab_ai_provider', provider);
    if (model) localStorage.setItem('tlab_ai_model', model);
    if (typeof apiKey === 'string') localStorage.setItem('tlab_ai_key', apiKey);
    if (ollamaUrl) localStorage.setItem('tlab_ollama_url', ollamaUrl);
  } catch (_) {}
}
