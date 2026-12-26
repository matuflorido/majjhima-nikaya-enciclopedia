import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Languages,
  RefreshCw,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users
} from 'lucide-react';
import SourcesExplorerModal from './SourcesExplorerModal';

const TARGET_LANGUAGES = [
  { code: 'pt', label: 'Portugués (PT)', short: 'PT', matrixKey: 'pt', cultureId: 'pt', scCode: 'pt', group: 'european', badge: 'Flexiva · Romance' },
  { code: 'zh-tw', label: 'Chino Tradicional (繁體中文)', short: 'ZH-TW', matrixKey: 'zh', cultureId: 'zh', scCode: 'zh', group: 'no_conj', badge: 'Sin conjugación' },
  { code: 'zh-cn', label: 'Chino Simplificado (简体中文)', short: 'ZH-CN', matrixKey: 'zh', cultureId: 'zh', scCode: 'zh', group: 'no_conj', badge: 'Sin conjugación' },
  { code: 'fr', label: 'Francés (FR)', short: 'FR', matrixKey: 'fr', cultureId: 'fr', scCode: 'fr', group: 'european', badge: 'Flexiva · Romance' },
  { code: 'de', label: 'Alemán (DE)', short: 'DE', matrixKey: 'de', cultureId: 'de', scCode: 'de', group: 'european', badge: 'Flexiva · Compuestos' },
  { code: 'it', label: 'Italiano (IT)', short: 'IT', matrixKey: 'it', cultureId: 'it', scCode: 'it', group: 'european', badge: 'Flexiva · Romance' },
  { code: 'es', label: 'Español (ES)', short: 'ES', matrixKey: 'es', cultureId: 'es', scCode: 'es', group: 'european', badge: 'Flexiva · Romance' },
  { code: 'en', label: 'Inglés (EN)', short: 'EN', matrixKey: 'en', cultureId: 'en', scCode: 'en', group: 'european', badge: 'Analítica · EN' },
  { code: 'vi', label: 'Vietnamita (Tiếng Việt)', short: 'VI', matrixKey: null, cultureId: 'vi', scCode: 'vi', group: 'no_conj', badge: 'Sin conjugación' },
  { code: 'th', label: 'Tailandés (ภาษาไทย)', short: 'TH', matrixKey: null, cultureId: 'th', scCode: 'th', group: 'no_conj', badge: 'Sin conjugación · Rājasap' },
  { code: 'ja', label: 'Japonés (日本語)', short: 'JA', matrixKey: null, cultureId: 'ja_ko', scCode: 'ja', group: 'asian_sov', badge: 'SOV · Keigo' },
  { code: 'ko', label: 'Coreano (한국어)', short: 'KO', matrixKey: null, cultureId: 'ja_ko', scCode: 'ko', group: 'asian_sov', badge: 'SOV · Jondaetmal' },
  { code: 'my', label: 'Birmano (မြန်မာ)', short: 'MY', matrixKey: null, cultureId: 'my', scCode: 'my', group: 'asian_sov', badge: 'SOV · Nissaya' },
  { code: 'ru', label: 'Ruso (Русский)', short: 'RU', matrixKey: null, cultureId: 'slavic', scCode: 'ru', group: 'other', badge: 'Eslava · Aspecto' },
  { code: 'ar', label: 'Árabe (العربية)', short: 'AR', matrixKey: null, cultureId: 'semitic', scCode: 'ar', group: 'other', badge: 'Semítica · Aspecto' }
];

const PRESET_SUTTAS = [
  { mn: 1, tag: 'MN 1 Mūlapariyāya' },
  { mn: 10, tag: 'MN 10 Satipaṭṭhāna' },
  { mn: 18, tag: 'MN 18 Madhupiṇḍika' },
  { mn: 38, tag: 'MN 38 Origen Dep.' },
  { mn: 118, tag: 'MN 118 Ānāpānassati' },
  { mn: 121, tag: 'MN 121 Vacuidad' }
];

const GRAMMAR_LABELS = {
  present_gnomic: 'Presente gnómico / contemplativo',
  aorist_narrative: 'Aoristo narrativo (pasado puntual)',
  optative_mood: 'Modo optativo (*-eyya*)',
  future_karmic: 'Futuro kármico / causal',
  gerund_absolutive: 'Absolutivo / Gerundio secuencial (*-tvā*)',
  participle_ongoing: 'Participios (en curso vs consumado)',
  gerundive_duty: 'Gerundivo de deber (*-tabba / -anīya*)',
  causative: 'Verbo causativo (*-eti / -āpeti*)',
  locative_absolute: 'Locativo absoluto (*imasmiṃ sati*)',
  plural_and_gender: 'Plural y género',
  ser_vs_estar: 'Distinción ser vs estar',
  vocatives_honorifics: 'Vocativos y cortesía/honoríficos'
};

const AI_PROVIDERS = [
  { id: 'gemini', label: 'Google Gemini API', defaultModel: 'gemini-helium', placeholder: 'AIza...' },
  { id: 'openai', label: 'OpenAI API', defaultModel: 'gpt-4o-mini', placeholder: 'sk-...' },
  { id: 'anthropic', label: 'Anthropic Claude API', defaultModel: 'claude-sonnet-4-20250514', placeholder: 'sk-ant-...' },
  { id: 'ollama', label: 'Ollama Local (Gratis / Offline)', defaultModel: 'qwen2.5:14b', placeholder: 'Sin API key (usa http://127.0.0.1:11434)' }
];

const GEMINI_MODEL_PRESETS = [
  { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Ultra barato · ~$0.41 / 152 suttas)' },
  { id: 'gemini-3.1-flash-lite-preview', label: 'Gemini 3.1 Flash-Lite (~$1.25 / 152 suttas)' },
  { id: 'gemini-helium', label: 'Gemini Helium (Premium razonamiento · $1.50/$7.50)' },
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Intermedio)' }
];

const KNOWN_BAD_TRAPS = {
  pt: [
    { bad: /\bsentimentos?\b/i, whenTerm: 'vedana', warn: 'Usa "sentimento" donde el Pāli dice vedanā (debería ser "sensação").' },
    { bad: /\breencarnaç[aã]o\b/i, whenTerm: 'jati', warn: 'Usa "reencarnação" (kardecista) en lugar de "renascimento".' },
    { bad: /\bpecados?\b/i, whenTerm: 'akusala', warn: 'Usa "pecado" (teísta) en lugar de "prejudicial / inábil / mal".' }
  ],
  es: [
    { bad: /\bsentimientos?\b/i, whenTerm: 'vedana', warn: 'Usa "sentimiento" para vedanā (debería ser "sensación").' },
    { bad: /\bdelirios?\b/i, whenTerm: 'moha', warn: 'Usa "delirio" (falso amigo de EN delusion) en lugar de "ofuscación / engaño".' },
    { bad: /\breencarnaci[oó]n\b/i, whenTerm: 'jati', warn: 'Usa "reencarnación" en lugar de "renacimiento".' },
    { bad: /\bpecados?\b/i, whenTerm: 'akusala', warn: 'Usa "pecado" (teísta) en lugar de "insano / perjudicial".' },
    { bad: /\bmandamientos?\b/i, whenTerm: 'sila', warn: 'Usa "mandamientos" en lugar de "preceptos / reglas de entrenamiento".' }
  ],
  fr: [
    { bad: /\bsentiments?\b/i, whenTerm: 'vedana', warn: 'Usa "sentiment" para vedanā (debería ser "sensation").' },
    { bad: /\bpéchés?\b/i, whenTerm: 'akusala', warn: 'Usa "péché" en lugar de "nuisible / malsain".' }
  ],
  it: [
    { bad: /\bsentiment[oi]\b/i, whenTerm: 'vedana', warn: 'Usa "sentimento" para vedanā (debería ser "sensazione").' },
    { bad: /\bpeccat[oi]\b/i, whenTerm: 'akusala', warn: 'Usa "peccato" en lugar de "malsano / nocivo".' }
  ],
  'zh-tw': [
    { bad: /顏色/u, whenTerm: 'rupa', warn: 'Usa 顏色 ("color") donde rūpa en el Canon es 色 / 色法.' },
    { bad: /靈魂/u, whenTerm: 'anatta', warn: 'Usa 靈魂 ("alma sustancial") — verificar si distorsiona anattā (無我).' }
  ],
  'zh-cn': [
    { bad: /颜色/u, whenTerm: 'rupa', warn: 'Usa 颜色 ("color") donde rūpa en el Canon es 色 / 色法.' },
    { bad: /灵魂/u, whenTerm: 'anatta', warn: 'Usa 灵魂 ("alma sustancial") — verificar si distorsiona anattā (无我).' }
  ]
};

function stripDiacritics(str) {
  return String(str || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function cleanEsText(block) {
  return String(block?.text || '')
    .replace(/\[\[NOTE:\d+\]\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatTermTargetValue(term, targetLangCode) {
  if (!term) return '';
  if (targetLangCode === 'zh-tw') return `${term.zh?.trad || ''} (${term.zh?.pinyin || ''})`;
  if (targetLangCode === 'zh-cn') return `${term.zh?.simp || term.zh?.trad || ''} (${term.zh?.pinyin || ''})`;
  if (targetLangCode === 'pt') return term.pt || '';
  if (targetLangCode === 'fr') return term.fr || '';
  if (targetLangCode === 'de') return term.de || '';
  if (targetLangCode === 'it') return term.it || '';
  if (targetLangCode === 'es') {
    return `Nandisena: ${term.es?.nandisena || ''} · Romero/Bodhi: ${term.es?.romero_bodhi || ''}`;
  }
  if (targetLangCode === 'en') {
    return `Bodhi: ${term.en?.bodhi || ''} · Thanissaro: ${term.en?.thanissaro || ''} · Sujato: ${term.en?.sujato || ''}`;
  }
  // For languages without a dedicated column (VI, TH, JA, KO, MY, RU, AR): triangulate via EN + ZH
  return `EN (Bodhi: ${term.en?.bodhi || ''} / Sujato: ${term.en?.sujato || ''}) · ZH (${term.zh?.trad || ''})`;
}

function extractExpectedTokensForAudit(term, targetLangCode) {
  let raw = '';
  if (targetLangCode === 'zh-tw') raw = term.zh?.trad || '';
  else if (targetLangCode === 'zh-cn') raw = `${term.zh?.simp || ''} / ${term.zh?.trad || ''}`;
  else if (targetLangCode === 'pt') raw = term.pt || '';
  else if (targetLangCode === 'fr') raw = term.fr || '';
  else if (targetLangCode === 'de') raw = term.de || '';
  else if (targetLangCode === 'it') raw = term.it || '';
  else if (targetLangCode === 'es') raw = `${term.es?.nandisena || ''} / ${term.es?.romero_bodhi || ''} / ${term.es?.sole_leris_bosque || ''}`;
  else if (targetLangCode === 'en') raw = `${term.en?.bodhi || ''} / ${term.en?.sujato || ''} / ${term.en?.thanissaro || ''}`;
  else return [];

  const cleaned = raw.replace(/\([^)]*\)/g, '');
  const parts = cleaned
    .split(/[\/,·;|、]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 || /[\u4e00-\u9fff]/.test(s));
  return Array.from(new Set(parts));
}

// Extra valid modern Chinese synonyms so accurate modern translations (白話) are not falsely flagged
const ZH_MODERN_SYNONYMS = {
  visuddhi: ['清淨', '清净', '淨化', '净化', '純淨', '纯净'],
  abhijjha_domanassa: ['貪憂', '贪忧', '貪愛', '貪欲', '貪婪'],
  bhagava: ['世尊', '佛陀', '薄伽梵'],
  bhikkhu: ['比丘', '比庫', '比库', '僧侶', '修行者'],
  satipatthana: ['念處', '念处', '念住', '四念處', '四念处', '四念住'],
  sampajanna: ['正知', '清楚覺知', '清晰覺知', '明覺', '明觉'],
  sati_sampajanna_atapi: ['精勤', '熱忱', '热忱', '勤奮', '勤奋', '精進', '精进'],
  ekayana: ['一道', '直接之道', '唯一之道', '直道', '直接的道路'],
  soka_parideva_upayasa: ['憂悲', '忧悲', '悲傷', '悲伤', '哀傷', '痛苦', '憂惱', '忧恼']
};

function nonCjkTokenMatches(normTxt, tok) {
  const nt = stripDiacritics(tok).trim();
  if (nt.length < 3) return false;
  if (normTxt.includes(nt)) return true;

  // Handle plurals & inflections cleanly (e.g. "sensacao" -> "sensacoes", "fundamento da atencao plena" -> "fundamentos da atencao plena", "grundlage" -> "grundlagen")
  const stopwords = new Set(['da', 'de', 'do', 'das', 'dos', 'del', 'la', 'el', 'los', 'las', 'le', 'les', 'du', 'der', 'die', 'des', 'dem', 'den', 'of', 'the', 'to', 'in', 'a', 'e', 'o', 'y', 'en', 'un', 'una']);
  const words = nt.split(/\s+/).filter((w) => w.length >= 3 && !stopwords.has(w));
  if (words.length === 0) return false;

  return words.every((w) => {
    if (normTxt.includes(w)) return true;
    // Portuguese -cao / -sao plurals (-coes / -soes)
    if (w.endsWith('cao') && normTxt.includes(`${w.slice(0, -3)}coes`)) return true;
    if (w.endsWith('sao') && normTxt.includes(`${w.slice(0, -3)}soes`)) return true;
    // Portuguese -al -> -ais, -el -> -eis
    if (w.endsWith('al') && w.length >= 5 && normTxt.includes(`${w.slice(0, -1)}is`)) return true;
    if (w.endsWith('el') && w.length >= 5 && normTxt.includes(`${w.slice(0, -1)}is`)) return true;
    // Romance/Germanic verb <-> noun stems (e.g. realizar <-> realizacao, purificar <-> purificacao, contemplar <-> contemplacao)
    if (w.length >= 7 && /(ar|er|ir|en)$/.test(w)) {
      const verbRoot = w.slice(0, -2);
      if (verbRoot.length >= 5 && normTxt.includes(verbRoot)) return true;
    }
    // Generic stem (drop final vowel/s/n for ES/PT/FR/DE/IT plurals like fundamento/fundamentos, grundlage/grundlagen, gefuhl/gefuhle)
    if (w.length >= 5) {
      const stem = w.replace(/(es|en|er|os|as|is|e|o|a|s)$/, '');
      if (stem.length >= 4 && normTxt.includes(stem)) return true;
    }
    return false;
  });
}

function auditTranslationText(text, detectedTerms, targetLangCode) {
  const txt = String(text || '').trim();
  if (!txt || detectedTerms.length === 0) return null;
  const normTxt = stripDiacritics(txt);
  const isCjk = targetLangCode === 'zh-tw' || targetLangCode === 'zh-cn';

  const matched = [];
  const missing = [];
  for (const term of detectedTerms.slice(0, 18)) {
    const tokens = extractExpectedTokensForAudit(term, targetLangCode);
    if (tokens.length === 0) continue;
    let hit = tokens.some((tok) => {
      if (isCjk) return txt.includes(tok);
      return nonCjkTokenMatches(normTxt, tok);
    });

    // Smarter CJK check: accept valid modern Chinese variants & split 2-char pairs (e.g. 貪...憂 for 貪憂)
    if (!hit && isCjk) {
      const extra = ZH_MODERN_SYNONYMS[term.id] || [];
      if (extra.some((syn) => txt.includes(syn))) {
        hit = true;
      } else if (
        (term.id === 'abhijjha_domanassa' || term.id === 'abhijjhadomanassa' || stripDiacritics(term.pali).includes('abhijjhadomanassa')) &&
        /[貪贪]/.test(txt) &&
        /[憂忧惱恼悲哀]/.test(txt)
      ) {
        hit = true;
      } else {
        for (const tok of tokens) {
          const cjkChars = tok.match(/[\u4e00-\u9fff]/g) || [];
          if (cjkChars.length === 2 && txt.includes(cjkChars[0]) && txt.includes(cjkChars[1])) {
            hit = true;
            break;
          }
        }
      }
    }

    if (hit) matched.push(term);
    else missing.push(term);
  }

  const traps = [];
  const detectedIds = new Set(detectedTerms.map((t) => t.id));
  const rules = KNOWN_BAD_TRAPS[targetLangCode] || [];
  for (const r of rules) {
    if ((!r.whenTerm || detectedIds.has(r.whenTerm) || detectedIds.has('kusala')) && r.bad.test(txt)) {
      traps.push(r.warn);
    }
  }

  const totalChecked = matched.length + missing.length;
  return {
    totalChecked,
    matched,
    missing,
    traps,
    scorePct: totalChecked > 0 ? Math.round((matched.length / totalChecked) * 100) : null
  };
}

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PALI_LET = '[a-zāīūṅñṭḍṇḷṃ]';
const PALI_NON = '[^a-zāīūṅñṭḍṇḷṃ]';

// Preserve Pāli diacritics (ā/ī/ū/ṇ/ñ/ṭ/ḍ/ḷ/ṃ) so distinct words NEVER collide:
// e.g. sāti (monk's name) ≠ sati, manasi ≠ māna, samanuyuñjanti ≠ samaṇa, puṇṇamāya (full moon) ≠ puñña, parāmasā ≠ pāramī, saddhiṃ (with) ≠ saddhā!
function sanitizePaliPreserveDiacritics(rawPali) {
  return String(rawPali || '')
    .toLowerCase()
    .replace(/ṁ/g, 'ṃ')
    .replace(/evaṃ\s+me\s+sutaṃ/g, ' ')
    .replace(/kammāsadhamma[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')
    .replace(/sāvatthiyaṃ?/g, ' ')
    .replace(/jetavane/g, ' ')
    .replace(/anāthapiṇḍikass[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')
    .replace(/abhiññāt[a-zāīūṅñṭḍṇḷṃ]*/g, ' ') // "well-known/renowned" (MN 118), NOT abhiññā (direct knowledge)
    .replace(/paññāsa[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')  // "fifty" (MN 118), NOT paññā (wisdom)
    .replace(/paññatt[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')  // "prepared [seat]", NOT paññā
    .replace(/paññāy[a-zāīūṅñṭḍṇḷṃ]*/g, ' ')   // "appears/is discerned" verb, NOT paññā noun
    .replace(/saddhiṃ/g, ' ');                 // "together with", NOT saddhā (faith)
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

  // Exact diacritic stem: keep vowel length & retroflexes!
  // For ā-ending nouns like saddhā, paññā, taṇhā, vedanā, suññatā, allow a/ā stem inflection (e.g. saddhaṃ, saddhāya) without matching unrelated vowels (like saddhiṃ!)
  if (cand.endsWith('ā') && cand.length >= 5) {
    const base = cand.slice(0, -1);
    const rx = cand.length <= 6
      ? new RegExp(`(?:^|${PALI_NON})${escapeRegex(base)}[aā]${PALI_LET}{0,4}(?:$|${PALI_NON})`, 'i')
      : new RegExp(`(?:^|${PALI_NON})${escapeRegex(base)}[aā]`, 'i');
    return rx.test(paliHay);
  }
  // For short -a nouns (citta, kāya, loka, rūpa, sīla, māna, dāna, deva, kamma): allow Pāli case endings (-a, -e, -o, -ā) so citte/kāye/loke match cleanly!
  if (cand.endsWith('a') && cand.length >= 4 && cand.length <= 5) {
    const base = cand.slice(0, -1);
    const rx = new RegExp(`(?:^|${PALI_NON})${escapeRegex(base)}[aeoā](?:${PALI_LET}{0,4}(?:$|${PALI_NON})|ānupass|asaṅkh|agat)`, 'i');
    return rx.test(paliHay);
  }

  const stem = cand.length >= 6 ? cand.slice(0, -1) : cand;
  if (cand.length <= 5) {
    const rx = new RegExp(`(?:^|${PALI_NON})${escapeRegex(stem)}${PALI_LET}{0,4}(?:$|${PALI_NON})`, 'i');
    return rx.test(paliHay);
  }
  const rx = new RegExp(`(?:^|${PALI_NON})${escapeRegex(stem)}`, 'i');
  return rx.test(paliHay);
}

// Multi-term entries that must NOT fire on a single unrelated or redundant member
function matchesPaliTermExact(paliHay, term) {
  if (!paliHay || !term?.pali) return false;
  const parts = String(term.pali)
    .split(/[\/,;]+/)
    .map((p) => p.replace(/\([^)]*\)/g, '').trim())
    .filter((p) => p.length >= 4);

  if (term.id === 'vinnata_dittha_suta_muta') {
    // Epistemic quartet (seen/heard/sensed/cognized): require at least 2 distinct members in the passage
    const hits = parts.filter((p) => testSinglePaliCand(paliHay, p));
    return hits.length >= 2;
  }
  if (term.id === 'animitta_appanihita') {
    // 3 doors to liberation: only trigger on animitta or appaṇihita (suññatā already has its own dedicated entry!)
    return parts.filter((p) => !p.toLowerCase().startsWith('suññ')).some((p) => testSinglePaliCand(paliHay, p));
  }
  if (term.id === 'soka_parideva_upayasa') {
    // Only trigger on soka, parideva, or upāyāsa (avoid redundant double-trigger with dukkha alone)
    return ['soka', 'parideva', 'upāyāsa'].some((p) => testSinglePaliCand(paliHay, p));
  }

  return parts.some((p) => testSinglePaliCand(paliHay, p));
}

function matchesTermRoot(haystack, rawField) {
  if (!haystack || !rawField) return false;
  const candidates = String(rawField)
    .split(/[\/,;]+/)
    .map((p) => stripDiacritics(p.replace(/\([^)]*\)/g, '').trim()))
    .filter((p) => p.length >= 4);

  for (const cand of candidates) {
    if (cand.includes(' ')) {
      const words = cand.split(/\s+/).filter((w) => w.length >= 3);
      if (words.length >= 2) {
        const rx = new RegExp(`(?:^|[^a-z])${escapeRegex(words[0].slice(0, -1))}[a-z]{0,5}\\s+${escapeRegex(words[1].slice(0, -1))}[a-z]{0,5}`, 'i');
        if (rx.test(haystack)) return true;
      }
      continue;
    }
    const stem = cand.length >= 6 ? cand.slice(0, -1) : cand;
    if (cand.length <= 5) {
      const rx = new RegExp(`(?:^|[^a-z])${escapeRegex(stem)}[a-z]{0,4}(?:$|[^a-z])`, 'i');
      if (rx.test(haystack)) return true;
    } else {
      const rx = new RegExp(`(?:^|[^a-z])${escapeRegex(stem)}`, 'i');
      if (rx.test(haystack)) return true;
    }
  }
  return false;
}

export default function TranslationLabView({
  suttasData,
  enSuttasData,
  refDb,
  refDbLoading,
  initialSuttaNum = 10,
  onOpenSutta,
  onOpenCorpusBatch
}) {
  const [sourceMode, setSourceMode] = useState('sutta'); // 'sutta' | 'custom'
  const [selectedMn, setSelectedMn] = useState(initialSuttaNum || 10);
  const [suttaFilter, setSuttaFilter] = useState('');
  const [secFrom, setSecFrom] = useState(1);
  const [secTo, setSecTo] = useState(3);
  const [showPaliSource, setShowPaliSource] = useState(true);
  const [showEnSource, setShowEnSource] = useState(true);
  const [showEsSource, setShowEsSource] = useState(true);
  const [customPali, setCustomPali] = useState('');
  const [customText, setCustomText] = useState('');

  const [targetLangCode, setTargetLangCode] = useState('pt');
  const [rightTab, setRightTab] = useState('bench'); // 'bench' | 'human' | 'culture' | 'prompt'
  const [showCultureQuick, setShowCultureQuick] = useState(false);
  const [showAllTermsModal, setShowAllTermsModal] = useState(false);
  const [termSearch, setTermSearch] = useState('');
  const [copyFeedback, setCopyFeedback] = useState('');
  const [expandedAuditSlots, setExpandedAuditSlots] = useState({});
  const [sourcesModal, setSourcesModal] = useState({ open: false, tab: 'translators' });

  // Prompt customization options
  const [promptIncludeCulture, setPromptIncludeCulture] = useState(true);
  const [promptOnlyDetectedTerms, setPromptOnlyDetectedTerms] = useState(true);
  const [promptIncludeFormulas, setPromptIncludeFormulas] = useState(true);
  const [promptAskNotes, setPromptAskNotes] = useState(true);

  // AI settings (persisted ONLY locally in browser localStorage)
  const [showAiConfig, setShowAiConfig] = useState(false);
  const [aiProvider, setAiProvider] = useState(() => localStorage.getItem('tlab_ai_provider') || 'gemini');
  const [aiModel, setAiModel] = useState(() => {
    const saved = localStorage.getItem('tlab_ai_model');
    const migrated = localStorage.getItem('tlab_model_migrated_helium');
    if (!migrated && (!saved || saved === 'gemini-2.5-flash')) {
      try {
        localStorage.setItem('tlab_model_migrated_helium', '1');
        localStorage.setItem('tlab_ai_model', 'gemini-helium');
      } catch (_) {}
      return 'gemini-helium';
    }
    return saved || 'gemini-helium';
  });
  const [aiApiKey, setAiApiKey] = useState(() => localStorage.getItem('tlab_ai_key') || '');
  const [ollamaUrl, setOllamaUrl] = useState(() => localStorage.getItem('tlab_ollama_url') || 'http://127.0.0.1:11434');
  const [aiUseCalibrated, setAiUseCalibrated] = useState(true);
  const [liveGeminiModels, setLiveGeminiModels] = useState([]);
  const [liveModelsLoading, setLiveModelsLoading] = useState(false);
  const [liveModelsError, setLiveModelsError] = useState('');

  // Three side-by-side testing slots
  const [slots, setSlots] = useState([
    {
      id: 'slotA',
      title: 'A · Traductor Genérico (Benchmark sin índice)',
      subtitle: 'Ej. Google Translate / DeepL crudo',
      text: '',
      loading: false,
      error: '',
      meta: ''
    },
    {
      id: 'slotB',
      title: 'B · Traductor Local (Índice + Cultura)',
      subtitle: 'Nuestro sistema calibrado (gemini-helium / OpenAI / Claude / Ollama) — o pegá salida externa',
      text: '',
      loading: false,
      error: '',
      meta: ''
    },
    {
      id: 'slotC',
      title: 'C · Traductor Humano / 3er Traductor a Comparar',
      subtitle: 'Traé desde SuttaCentral o pegá otro traductor (DeepL, Claude, etc.)',
      text: '',
      loading: false,
      error: '',
      meta: ''
    }
  ]);

  // SuttaCentral Live Human Translations state
  const [scListLoading, setScListLoading] = useState(false);
  const [scListError, setScListError] = useState('');
  const [scListData, setScListData] = useState(null);
  const [scTextLoading, setScTextLoading] = useState(false);
  const [scTextError, setScTextError] = useState('');
  const [scLoadedTrans, setScLoadedTrans] = useState(null);

  useEffect(() => {
    if (initialSuttaNum && initialSuttaNum >= 1 && initialSuttaNum <= 152) {
      setSelectedMn(initialSuttaNum);
      setSecFrom(1);
      setSecTo(3);
    }
  }, [initialSuttaNum]);

  useEffect(() => {
    try {
      localStorage.setItem('tlab_ai_provider', aiProvider);
      localStorage.setItem('tlab_ai_model', aiModel);
      localStorage.setItem('tlab_ai_key', aiApiKey);
      localStorage.setItem('tlab_ollama_url', ollamaUrl);
    } catch (_) {}
  }, [aiProvider, aiModel, aiApiKey, ollamaUrl]);

  // Reset SuttaCentral list AND clear stale translation slots when changing sutta, section range, mode, or target language
  // so the auditor NEVER scores an old sutta's text against a newly selected sutta!
  useEffect(() => {
    setScListData(null);
    setScListError('');
    setScLoadedTrans(null);
    setScTextError('');
    setExpandedAuditSlots({});
    setSlots((prev) =>
      prev.map((s) =>
        s.text || s.error || s.meta
          ? { ...s, text: '', error: '', meta: '', loading: false }
          : s
      )
    );
  }, [selectedMn, secFrom, secTo, sourceMode, targetLangCode]);

  const targetLang = useMemo(
    () => TARGET_LANGUAGES.find((l) => l.code === targetLangCode) || TARGET_LANGUAGES[0],
    [targetLangCode]
  );

  const selectedSuttaEs = useMemo(
    () => (suttasData || []).find((s) => Number(s.num) === Number(selectedMn)) || null,
    [suttasData, selectedMn]
  );

  const selectedSuttaEn = useMemo(
    () => (enSuttasData ? enSuttasData[String(selectedMn)] || null : null),
    [enSuttasData, selectedMn]
  );

  // Align available sections (Pāli + EN from Sujato, ES paragraphs from Romero)
  const availableSections = useMemo(() => {
    const enSecs = selectedSuttaEn?.sections || [];
    const esParas = (selectedSuttaEs?.blocks || []).filter((b) => b.type === 'para');
    const maxLen = Math.max(enSecs.length, esParas.length);
    const rows = [];
    for (let i = 0; i < maxLen; i++) {
      const enRow = enSecs[i];
      const esRow = esParas[i];
      rows.push({
        idx: i + 1,
        label: esRow?.label || `§${enRow?.sec ?? i + 1}`,
        pali: (enRow?.pali || '').trim(),
        en: (enRow?.en || '').trim(),
        es: esRow ? cleanEsText(esRow) : ''
      });
    }
    return rows;
  }, [selectedSuttaEs, selectedSuttaEn]);

  const clampedFrom = Math.max(1, Math.min(secFrom, availableSections.length || 1));
  const clampedTo = Math.max(clampedFrom, Math.min(secTo, availableSections.length || 1));

  const activeSections = useMemo(() => {
    if (sourceMode === 'custom') {
      return [
        {
          idx: 1,
          label: 'Texto libre',
          pali: customPali.trim(),
          en: '',
          es: customText.trim()
        }
      ];
    }
    return availableSections.slice(clampedFrom - 1, clampedTo);
  }, [sourceMode, customPali, customText, availableSections, clampedFrom, clampedTo]);

  const combinedPaliText = useMemo(
    () => activeSections.map((s) => (s.pali ? `[${s.label}] ${s.pali}` : '')).filter(Boolean).join('\n\n'),
    [activeSections]
  );
  const combinedEnText = useMemo(
    () => activeSections.map((s) => (s.en ? `[${s.label}] ${s.en}` : '')).filter(Boolean).join('\n\n'),
    [activeSections]
  );
  const combinedEsText = useMemo(
    () => activeSections.map((s) => (s.es ? `[${s.label}] ${s.es}` : '')).filter(Boolean).join('\n\n'),
    [activeSections]
  );

  // Cultural profile for selected language
  const cultureProfile = useMemo(() => {
    if (!refDb?.languageProfiles) return null;
    return refDb.languageProfiles.find((g) => g.id === targetLang.cultureId) || null;
  }, [refDb, targetLang]);

  // Translators & Works filtered for selected language
  const langTranslators = useMemo(() => {
    if (!refDb?.translators) return [];
    const codeUp = targetLang.scCode.toUpperCase();
    return refDb.translators
      .filter((t) => (t.languages || []).some((l) => l.toUpperCase().includes(codeUp)))
      .sort((a, b) => a.tier - b.tier);
  }, [refDb, targetLang]);

  const langWorks = useMemo(() => {
    if (!refDb?.works) return [];
    const codeUp = targetLang.scCode.toUpperCase();
    return refDb.works
      .filter((w) => w.language === codeUp || w.language === 'MULTILINGUAL' || w.language === 'PALI-EN')
      .sort((a, b) => {
        const aExact = a.language === codeUp ? 0 : 1;
        const bExact = b.language === codeUp ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        return a.tier - b.tier;
      });
  }, [refDb, targetLang]);

  // Live detector: preserves Pāli diacritics (so Sāti ≠ sati, puṇṇa ≠ puñña, samaṇa ≠ samanuyuñjanti, saddhiṃ ≠ saddhā!)
  const detectedTerms = useMemo(() => {
    if (!refDb?.terms) return [];
    const haystackPaliExact = sanitizePaliPreserveDiacritics(combinedPaliText);
    const haystackOther = stripDiacritics(`${combinedEnText} ${combinedEsText}`);
    if (!haystackPaliExact && !haystackOther) return [];

    const hits = [];
    for (const term of refDb.terms) {
      let matchedBy = '';
      // 1. Exact diacritic-preserving Pāli root check
      if (haystackPaliExact && matchesPaliTermExact(haystackPaliExact, term)) {
        matchedBy = 'Pāli';
      }
      // 2. Sanskrit check ONLY when user is in free-text mode (or when no Pāli root is available), avoiding false hits on Spanish/English words
      if (!matchedBy && term.sanskrit && (sourceMode === 'custom' || !haystackPaliExact)) {
        if (haystackOther && matchesTermRoot(haystackOther, term.sanskrit)) {
          matchedBy = 'Sánscrito';
        }
      }
      // 3. Fallback when user pasted only ES/EN custom text without Pāli
      if (!matchedBy && !haystackPaliExact && haystackOther) {
        if (matchesTermRoot(haystackOther, term.pali)) {
          matchedBy = 'Pāli';
        } else {
          const esCheck = stripDiacritics(`${term.es?.nandisena || ''} ${term.es?.romero_bodhi || ''}`)
            .split(/[\/,()]+/)
            .map((s) => s.trim())
            .filter((s) => s.length >= 6);
          for (const w of esCheck) {
            if (haystackOther.includes(w)) {
              matchedBy = 'ES/EN';
              break;
            }
          }
        }
      }
      if (matchedBy) {
        hits.push({ ...term, matchedBy });
      }
    }

    const order = { 'CRÍTICO': 0, ALTO: 1, MEDIO: 2 };
    return hits.sort((a, b) => (order[a.ambiguity] ?? 9) - (order[b.ambiguity] ?? 9));
  }, [refDb, combinedPaliText, combinedEnText, combinedEsText, sourceMode]);

  // Detect stock formulas present in the selected Pāli
  const detectedFormulas = useMemo(() => {
    if (!refDb?.stockFormulas || !combinedPaliText) return [];
    const normPali = stripDiacritics(combinedPaliText);
    return refDb.stockFormulas.filter((f) => {
      const probe = stripDiacritics(f.pali).split(/[·.,—]/)[0].trim().slice(0, 22);
      return probe.length >= 10 && normPali.includes(probe);
    });
  }, [refDb, combinedPaliText]);

  // Build calibrated System + User Prompt ready for AI or Copy-Paste
  const { calibratedSystemPrompt, calibratedUserPrompt, fullCopyPrompt } = useMemo(() => {
    const headerTitle =
      sourceMode === 'sutta' && selectedSuttaEs
        ? `MN ${selectedSuttaEs.num} — ${selectedSuttaEs.pali} (${selectedSuttaEs.es}) · Secciones ${clampedFrom}–${clampedTo}`
        : 'Texto libre Theravāda / Canon Pāli';

    const sysLines = [
      `Eres un traductor especialista en el Canon Pāli Theravāda y el Majjhima Nikāya.`,
      `Traduce fielmente al idioma destino: **${targetLang.label}**.`,
      `Regla fundamental: toma el **texto Pāli raíz** como ancla primaria (usando inglés de Bhikkhu Sujato y español de Ñāṇamoli/Bodhi solo para triangulación, jamás por calco ciego).`
    ];

    if (langTranslators.length > 0) {
      const t1 = langTranslators.filter((t) => t.tier === 1).slice(0, 3);
      if (t1.length > 0) {
        sysLines.push(
          `Traductores ancla Tier 1 para ${targetLang.label}: ` +
            t1.map((t) => `${t.name} (${t.translation_philosophy})`).join(' | ')
        );
      }
    }

    if (promptIncludeCulture && cultureProfile) {
      sysLines.push('');
      sysLines.push(`## ARQUITECTURA GRAMATICAL Y LENTE CULTURAL (${cultureProfile.name})`);
      sysLines.push(
        `Tipología: ${cultureProfile.family}. Conjugación temporal europea: ${
          cultureProfile.has_european_verb_conjugation ? 'Sí' : 'NO (usa aspecto, partículas, orden serial y contexto)'
        }.`
      );
      sysLines.push(cultureProfile.structural_overview);
      sysLines.push('Mapeo gramatical obligatorio desde el Pāli:');
      Object.entries(cultureProfile.pali_to_target_grammar || {}).forEach(([k, v]) => {
        sysLines.push(`- ${GRAMMAR_LABELS[k] || k}: ${v}`);
      });
      sysLines.push('Trampas culturales / semánticas PROHIBIDAS:');
      (cultureProfile.cultural_frame?.cultural_traps || []).forEach((tr) => sysLines.push(`- EVITAR: ${tr}`));
      if (cultureProfile.cultural_frame?.register_guidance) {
        sysLines.push(`Registro objetivo: ${cultureProfile.cultural_frame.register_guidance}`);
      }
    }

    const termsForPrompt = promptOnlyDetectedTerms
      ? detectedTerms.length > 0
        ? detectedTerms.slice(0, 28)
        : (refDb?.terms || []).filter((t) => t.ambiguity === 'CRÍTICO')
      : (refDb?.terms || []).filter((t) => t.ambiguity === 'CRÍTICO' || detectedTerms.some((d) => d.id === t.id)).slice(0, 45);

    if (termsForPrompt.length > 0) {
      sysLines.push('');
      sysLines.push(`## GLOSARIO DOCTRINAL BLOQUEADO (Pāli / Sánscrito → ${targetLang.short})`);
      sysLines.push('Nota Pāli↔Sánscrito: se incluye el cognado Sánscrito (sūtra/dharma/smṛti/śūnyatā) como puente para tradiciones basadas en Āgamas/Sánscrito.');
      for (const term of termsForPrompt) {
        const skt = term.sanskrit ? ` (Skt: ${term.sanskrit})` : '';
        sysLines.push(
          `- [${term.ambiguity}] ${term.pali}${skt} => ${formatTermTargetValue(term, targetLang.code)} | Trampa IA: ${term.ai_traps}`
        );
      }
    }

    if (promptIncludeFormulas && refDb?.stockFormulas) {
      const fList = detectedFormulas.length > 0 ? detectedFormulas : refDb.stockFormulas.slice(0, 6);
      const fKey = targetLang.matrixKey || 'en';
      sysLines.push('');
      sysLines.push('## FÓRMULAS CANÓNICAS FIJAS');
      for (const f of fList) {
        sysLines.push(`- ${f.name}: "${f.pali}" => "${f[fKey] || f.en}"`);
      }
    }

    if (promptAskNotes) {
      sysLines.push('');
      sysLines.push(
        'Al final de tu traducción, agrega una sección breve "Notas de Decisión Doctrinal y Cultural" (3 a 5 viñetas) explicando cómo resolviste los términos Pāli más sensibles y las categorías gramaticales (optativo, aoristo, honoríficos, etc.) en este idioma.'
      );
    }

    const userLines = [`Traduce el siguiente pasaje (${headerTitle}) al **${targetLang.label}**, manteniendo las etiquetas de sección ([§X]):`, ''];
    if (combinedPaliText) {
      userLines.push('### TEXTO PĀLI RAÍZ (Ancla primaria):', combinedPaliText, '');
    }
    if (combinedEnText) {
      userLines.push('### REFERENCIA INGLÉS (Ven. Bhikkhu Sujato):', combinedEnText, '');
    }
    if (combinedEsText) {
      userLines.push('### REFERENCIA ESPAÑOL (Ñāṇamoli / Bodhi — Romero):', combinedEsText, '');
    }

    const sys = sysLines.join('\n');
    const usr = userLines.join('\n');
    return {
      calibratedSystemPrompt: sys,
      calibratedUserPrompt: usr,
      fullCopyPrompt: `${sys}\n\n---\n\n${usr}`
    };
  }, [
    sourceMode,
    selectedSuttaEs,
    clampedFrom,
    clampedTo,
    targetLang,
    langTranslators,
    promptIncludeCulture,
    cultureProfile,
    promptOnlyDetectedTerms,
    detectedTerms,
    refDb,
    promptIncludeFormulas,
    detectedFormulas,
    promptAskNotes,
    combinedPaliText,
    combinedEnText,
    combinedEsText
  ]);

  const filteredSuttas = useMemo(() => {
    const q = stripDiacritics(suttaFilter.trim());
    if (!q) return suttasData || [];
    return (suttasData || []).filter(
      (s) =>
        String(s.num).includes(q) ||
        stripDiacritics(s.pali).includes(q) ||
        stripDiacritics(s.es).includes(q)
    );
  }, [suttasData, suttaFilter]);

  const filteredAllTerms = useMemo(() => {
    if (!refDb?.terms) return [];
    const q = stripDiacritics(termSearch.trim());
    if (!q) return refDb.terms;
    return refDb.terms.filter(
      (t) =>
        stripDiacritics(t.pali).includes(q) ||
        stripDiacritics(t.sanskrit || '').includes(q) ||
        stripDiacritics(formatTermTargetValue(t, targetLang.code)).includes(q) ||
        stripDiacritics(t.ai_traps).includes(q)
    );
  }, [refDb, termSearch, targetLang]);

  function flashCopy(label) {
    setCopyFeedback(label);
    setTimeout(() => setCopyFeedback(''), 2200);
  }

  async function copyText(text, label) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      flashCopy(label);
    } catch (_) {
      flashCopy('Error al copiar');
    }
  }

  function updateSlot(slotId, patch) {
    setSlots((prev) => prev.map((s) => (s.id === slotId ? { ...s, ...patch } : s)));
  }

  async function handleRunGenericBaseline() {
    if (!window.theravadaAPI?.runGenericBaseline) {
      updateSlot('slotA', { error: 'Disponible en la app de escritorio Electron.' });
      return;
    }
    const baseText = combinedEsText || combinedEnText || combinedPaliText;
    const baseLang = combinedEsText ? 'es' : combinedEnText ? 'en' : 'auto';
    if (!baseText.trim()) return;

    updateSlot('slotA', { loading: true, error: '', meta: '' });
    const res = await window.theravadaAPI.runGenericBaseline({
      text: baseText,
      sourceLang: baseLang,
      targetLang: targetLang.code
    });
    if (res?.ok) {
      updateSlot('slotA', {
        loading: false,
        text: res.text,
        meta: `${res.engine} · desde ${baseLang.toUpperCase()} → ${targetLang.short}`
      });
    } else {
      updateSlot('slotA', { loading: false, error: res?.error || 'Error en traductor genérico.' });
    }
  }

  async function handleListGeminiModels() {
    if (!window.theravadaAPI?.listGeminiModels) return;
    setLiveModelsLoading(true);
    setLiveModelsError('');
    const res = await window.theravadaAPI.listGeminiModels(aiApiKey);
    setLiveModelsLoading(false);
    if (res?.ok) {
      setLiveGeminiModels(res.models || []);
    } else {
      setLiveModelsError(res?.error || 'No se pudieron consultar los modelos.');
    }
  }

  async function handleRunABWithAI() {
    if (!window.theravadaAPI?.runAITranslation) return;
    if (aiProvider !== 'ollama' && !aiApiKey.trim()) {
      setShowAiConfig(true);
      updateSlot('slotB', { error: 'Ingresá tu API key en "Configurar IA" para correr la prueba A vs B.' });
      return;
    }
    const rawSource = combinedEsText || combinedEnText || combinedPaliText;
    updateSlot('slotA', { loading: true, error: '', meta: '' });
    updateSlot('slotB', { loading: true, error: '', meta: '' });

    const [resControl, resCalib] = await Promise.all([
      window.theravadaAPI.runAITranslation({
        provider: aiProvider,
        model: aiModel,
        apiKey: aiApiKey,
        ollamaUrl,
        systemPrompt: `Traduce el siguiente texto al idioma ${targetLang.label}.`,
        userPrompt: `Traduce al ${targetLang.label}:\n\n${rawSource}`
      }),
      window.theravadaAPI.runAITranslation({
        provider: aiProvider,
        model: aiModel,
        apiKey: aiApiKey,
        ollamaUrl,
        systemPrompt: calibratedSystemPrompt,
        userPrompt: calibratedUserPrompt
      })
    ]);

    if (resControl?.ok) {
      updateSlot('slotA', {
        loading: false,
        title: `A · ${resControl.engine} (CONTROL sin índice)`,
        text: resControl.text,
        meta: `${resControl.engine} · Traducción directa sin guía doctrinal ni cultural`
      });
    } else {
      updateSlot('slotA', { loading: false, error: resControl?.error || 'Error en control.' });
    }

    if (resCalib?.ok) {
      updateSlot('slotB', {
        loading: false,
        title: `B · Traductor Local (${resCalib.engine} · Índice + Cultura)`,
        text: resCalib.text,
        meta: `${resCalib.engine} · Con 203 términos Pāli↔Skt + guía cultural`
      });
    } else {
      updateSlot('slotB', { loading: false, error: resCalib?.error || 'Error en calibrada.' });
    }
  }

  async function handleRunAITranslation() {
    if (!window.theravadaAPI?.runAITranslation) {
      updateSlot('slotB', { error: 'Disponible en la app de escritorio Electron.' });
      return;
    }
    if (aiProvider !== 'ollama' && !aiApiKey.trim()) {
      setShowAiConfig(true);
      updateSlot('slotB', {
        error: 'Configurá tu API key arriba (se guarda solo en tu Mac) o usá el botón "Copiar Prompt Calibrado" para probar gratis en cualquier IA web.'
      });
      return;
    }

    const systemPrompt = aiUseCalibrated
      ? calibratedSystemPrompt
      : `Traduce el siguiente texto budista al idioma ${targetLang.label} de manera natural.`;
    const userPrompt = aiUseCalibrated
      ? calibratedUserPrompt
      : `Traduce al ${targetLang.label}:\n\n${combinedEsText || combinedEnText || combinedPaliText}`;

    updateSlot('slotB', { loading: true, error: '', meta: '' });
    const res = await window.theravadaAPI.runAITranslation({
      provider: aiProvider,
      model: aiModel,
      apiKey: aiApiKey,
      ollamaUrl,
      systemPrompt,
      userPrompt
    });

    if (res?.ok) {
      updateSlot('slotB', {
        loading: false,
        title: aiUseCalibrated
          ? `B · Traductor Local (${res.engine} · Índice + Cultura)`
          : `B · ${res.engine} (SIN índice — prueba control)`,
        text: res.text,
        meta: `${res.engine} · ${aiUseCalibrated ? 'Con índice + guía cultural' : 'Sin índice (control)'}`
      });
    } else {
      updateSlot('slotB', { loading: false, error: res?.error || 'Error al ejecutar IA.' });
    }
  }

  async function handleFetchHumanList() {
    if (!window.theravadaAPI?.fetchSuttaCentralLang) {
      setScListError('Disponible en la app de escritorio Electron.');
      return;
    }
    setScListLoading(true);
    setScListError('');
    const res = await window.theravadaAPI.fetchSuttaCentralLang({
      mnNum: selectedMn,
      langCode: targetLang.scCode
    });
    setScListLoading(false);
    if (res?.ok) {
      setScListData(res);
    } else {
      setScListError(res?.error || 'No se pudo consultar SuttaCentral.');
    }
  }

  async function handleLoadHumanTranslation(tr) {
    if (!window.theravadaAPI?.fetchSuttaCentralText) return;
    setScTextLoading(true);
    setScTextError('');
    const res = await window.theravadaAPI.fetchSuttaCentralText({
      mnNum: selectedMn,
      langCode: tr.lang,
      authorUid: tr.authorUid,
      segmented: tr.segmented
    });
    setScTextLoading(false);
    if (res?.ok) {
      setScLoadedTrans({ ...res, authorName: tr.author, langName: tr.langName });
    } else {
      setScTextError(res?.error || 'No se pudo cargar el texto de esta traducción.');
    }
  }

  function handleSendHumanToSlotC(transObj) {
    if (!transObj?.paragraphs?.length) return;
    // Take paragraphs matching selected section range (best-effort slice)
    const slice = transObj.paragraphs.slice(Math.max(0, clampedFrom - 1), Math.min(transObj.paragraphs.length, clampedTo + 1));
    const text = (slice.length ? slice : transObj.paragraphs.slice(0, 6))
      .map((p, idx) => `[§${p.sec || idx + 1}] ${p.text}`)
      .join('\n\n');
    updateSlot('slotC', {
      title: `C · Humano: ${transObj.authorName} (SuttaCentral · ${transObj.lang.toUpperCase()})`,
      text,
      error: '',
      meta: `Traducción humana real · ${transObj.url}`
    });
    setRightTab('bench');
  }

  function handleExportComparisonMd() {
    const title =
      sourceMode === 'sutta' && selectedSuttaEs
        ? `MN ${selectedSuttaEs.num} — ${selectedSuttaEs.pali} (§${clampedFrom}–§${clampedTo})`
        : 'Texto libre';
    const lines = [
      `# Prueba Comparativa de Traducción Theravāda → ${targetLang.label}`,
      '',
      `- **Pasaje:** ${title}`,
      `- **Idioma destino:** ${targetLang.label} (${targetLang.badge})`,
      `- **Fecha:** ${new Date().toISOString().slice(0, 10)}`,
      '',
      '## 1. Texto Fuente',
      combinedPaliText ? `### Pāli Raíz\n${combinedPaliText}\n` : '',
      combinedEnText ? `### Inglés (Bhikkhu Sujato)\n${combinedEnText}\n` : '',
      combinedEsText ? `### Español (Ñāṇamoli / Bodhi — Romero)\n${combinedEsText}\n` : '',
      '## 2. Términos Doctrinales Detectados en Este Pasaje',
      ...detectedTerms.map(
        (t) => `- **${t.pali}** [\`${t.ambiguity}\`] → ${formatTermTargetValue(t, targetLang.code)} *(Trampa IA: ${t.ai_traps})*`
      ),
      '',
      '## 3. Comparación de Traductores',
      ''
    ];

    for (const s of slots) {
      if (!s.text.trim()) continue;
      const audit = auditTranslationText(s.text, detectedTerms, targetLang.code);
      lines.push(`### ${s.title}`);
      if (s.meta) lines.push(`> ${s.meta}`);
      if (audit && audit.scorePct !== null) {
        lines.push(`- **Auditoría terminológica:** ${audit.matched.length}/${audit.totalChecked} términos detectados (${audit.scorePct}%)`);
        if (audit.traps.length > 0) {
          lines.push(`- **Alertas de trampa:** ${audit.traps.join(' | ')}`);
        }
      }
      lines.push('', s.text.trim(), '');
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `comparativa_MN${selectedMn}_${targetLang.code}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function openExternal(url) {
    if (!url) return;
    if (window.theravadaAPI?.openExternal) {
      window.theravadaAPI.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <div className="tlab-root">
      {/* Top Header + Language Strip */}
      <div className="tlab-header">
        <div className="tlab-header-top">
          <div>
            <div className="tlab-kicker">
              <Languages size={14} /> LABORATORIO MULTILINGÜE DE TRADUCCIÓN THERAVĀDA
              <span className="tlab-pill-beta">MODO PRUEBAS</span>
            </div>
            <h2 className="tlab-title">Banco de Pruebas y Comparador entre Traductores</h2>
            <p className="tlab-sub">
              Extraé secciones de cualquier sutta en Pāli / EN / ES, aplicá el índice de{' '}
              <strong>{refDb?.meta?.counts?.translators || 36} monjes y traductores</strong>,{' '}
              <strong>{refDb?.meta?.counts?.terms || 203} términos Pāli ↔ Sánscrito</strong> y la{' '}
              <strong>guía gramatical-cultural</strong>, y compará traductores lado a lado.
            </p>
          </div>
          <div className="tlab-header-actions">
            {copyFeedback && (
              <span className="tlab-toast">
                <Check size={13} /> {copyFeedback}
              </span>
            )}
            {onOpenCorpusBatch && (
              <button
                className="tlab-btn tlab-btn-primary"
                onClick={() => onOpenCorpusBatch('pt')}
                title="Traducir por lotes los 152 suttas completos a Portugués y Chino (guardado offline)"
              >
                <Sparkles size={14} /> Generar 152 Suttas (PT / 中文)
              </button>
            )}
            <button className="tlab-btn tlab-btn-secondary" onClick={handleExportComparisonMd} title="Exportar esta comparativa a Markdown (.md)">
              <Download size={14} /> Exportar .md
            </button>
            <button
              className={`tlab-btn ${showAiConfig ? 'tlab-btn-primary' : 'tlab-btn-secondary'}`}
              onClick={() => setShowAiConfig((v) => !v)}
            >
              <Settings size={14} /> Configurar IA {aiApiKey || aiProvider === 'ollama' ? '●' : ''}
            </button>
          </div>
        </div>

        {/* Collapsible AI Provider Config (Local-only API key) */}
        {showAiConfig && (
          <div className="tlab-ai-config">
            <div className="tlab-ai-grid">
              <label>
                <span>Proveedor IA (opcional — solo para traducir dentro de la app)</span>
                <select
                  value={aiProvider}
                  onChange={(e) => {
                    const p = e.target.value;
                    setAiProvider(p);
                    const def = AI_PROVIDERS.find((x) => x.id === p);
                    if (def) setAiModel(def.defaultModel);
                  }}
                >
                  {AI_PROVIDERS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Modelo</span>
                <input
                  type="text"
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  placeholder="gemini-helium / gemini-3.5-flash-lite / gpt-4o-mini"
                />
              </label>
              {aiProvider === 'ollama' ? (
                <label>
                  <span>URL de Ollama Local</span>
                  <input
                    type="text"
                    value={ollamaUrl}
                    onChange={(e) => setOllamaUrl(e.target.value)}
                    placeholder="http://127.0.0.1:11434"
                  />
                </label>
              ) : (
                <label>
                  <span>API Key (se guarda solo en tu Mac, nunca en la nube)</span>
                  <input
                    type="password"
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    placeholder={AI_PROVIDERS.find((p) => p.id === aiProvider)?.placeholder || 'API key...'}
                  />
                </label>
              )}
              <label className="tlab-checkbox-inline">
                <input
                  type="checkbox"
                  checked={aiUseCalibrated}
                  onChange={(e) => setAiUseCalibrated(e.target.checked)}
                />
                <span>Usar Índice + Guía Cultural (desactivar para prueba control sin índice)</span>
              </label>
            </div>
            {aiProvider === 'gemini' && (
              <div style={{ marginTop: 9, paddingTop: 8, borderTop: '1px dashed var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                  <span className="tlab-muted" style={{ fontSize: 11, fontWeight: 700 }}>
                    Presets económicos Gemini (clic para seleccionar):
                  </span>
                  <button
                    className="tlab-btn tlab-btn-ghost"
                    style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={handleListGeminiModels}
                    disabled={liveModelsLoading}
                  >
                    <RefreshCw size={11} className={liveModelsLoading ? 'spin' : ''} />
                    {liveModelsLoading ? 'Consultando API…' : 'Detectar modelos habilitados en mi API Key'}
                  </button>
                </div>
                <div className="tlab-presets" style={{ marginBottom: 0 }}>
                  {GEMINI_MODEL_PRESETS.map((m) => (
                    <button
                      key={m.id}
                      className={`tlab-preset-btn ${aiModel === m.id ? 'active' : ''}`}
                      onClick={() => setAiModel(m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                {liveModelsError && <div className="tlab-slot-error" style={{ marginTop: 6 }}>{liveModelsError}</div>}
                {liveGeminiModels.length > 0 && (
                  <div style={{ marginTop: 6 }}>
                    <div className="tlab-muted" style={{ fontSize: 11, marginBottom: 4 }}>
                      Modelos activos en tu API Key ({liveGeminiModels.length}):
                    </div>
                    <div className="tlab-presets" style={{ maxHeight: 82, overflowY: 'auto' }}>
                      {liveGeminiModels.map((m) => (
                        <button
                          key={m.id}
                          className={`tlab-preset-btn ${aiModel === m.id ? 'active' : ''}`}
                          onClick={() => setAiModel(m.id)}
                          title={m.displayName}
                        >
                          {m.id}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Language Picker Pills */}
        <div className="tlab-lang-strip">
          {TARGET_LANGUAGES.map((l) => (
            <button
              key={l.code}
              className={`tlab-lang-pill ${targetLangCode === l.code ? 'active' : ''} ${
                l.group === 'no_conj' || l.group === 'asian_sov' ? 'is-asian' : ''
              }`}
              onClick={() => setTargetLangCode(l.code)}
              title={`${l.label} — ${l.badge}`}
            >
              <strong>{l.short}</strong>
              <span>{l.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Cultural & Grammatical Alert Strip for Active Language */}
        {cultureProfile && (
          <div className={`tlab-culture-banner ${!cultureProfile.has_european_verb_conjugation ? 'is-special' : ''}`}>
            <div className="tlab-culture-banner-main">
              <Globe size={15} />
              <div>
                <strong>{cultureProfile.name}</strong> · <span className="tlab-tag-inline">{targetLang.badge}</span>
                {!cultureProfile.has_european_verb_conjugation && (
                  <span className="tlab-tag-warn">SIN CONJUGACIÓN TEMPORAL EUROPEA</span>
                )}
                <div className="tlab-culture-summary">{cultureProfile.structural_overview}</div>
              </div>
            </div>
            <button className="tlab-btn-link" onClick={() => setShowCultureQuick((v) => !v)}>
              {showCultureQuick ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {showCultureQuick ? 'Ocultar mapa gramatical' : 'Ver mapa gramatical y cultural'}
            </button>
          </div>
        )}

        {showCultureQuick && cultureProfile && (
          <div className="tlab-culture-quick-drawer">
            <div className="tlab-culture-cols">
              <div>
                <h4>Mapeo Gramatical Pāli → {cultureProfile.code}</h4>
                <ul>
                  {Object.entries(cultureProfile.pali_to_target_grammar || {}).map(([k, v]) => (
                    <li key={k}>
                      <strong>{GRAMMAR_LABELS[k] || k}:</strong> {v}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Trampas Culturales y Registro Recomendado</h4>
                <ul>
                  {(cultureProfile.cultural_frame?.cultural_traps || []).map((tr, i) => (
                    <li key={i} className="tlab-trap-li">
                      <AlertTriangle size={12} /> {tr}
                    </li>
                  ))}
                </ul>
                <p className="tlab-reg-note">
                  <strong>Registro sugerido:</strong> {cultureProfile.cultural_frame?.register_guidance}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {refDbLoading && !refDb && (
        <div className="tlab-loading-bar">Cargando base de datos multilingüe de traducción…</div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="tlab-workspace">
        {/* LEFT COLUMN: Source Selector + Live Pāli Term Detector */}
        <section className="tlab-left">
          <div className="tlab-card">
            <div className="tlab-card-head">
              <h3>1. Seleccionar Pasaje Fuente</h3>
              <div className="tlab-seg-toggle">
                <button className={sourceMode === 'sutta' ? 'active' : ''} onClick={() => setSourceMode('sutta')}>
                  Sutta MN (1–152)
                </button>
                <button className={sourceMode === 'custom' ? 'active' : ''} onClick={() => setSourceMode('custom')}>
                  Texto libre
                </button>
              </div>
            </div>

            {sourceMode === 'sutta' ? (
              <>
                <div className="tlab-presets">
                  {PRESET_SUTTAS.map((p) => (
                    <button
                      key={p.mn}
                      className={`tlab-preset-btn ${Number(selectedMn) === p.mn ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedMn(p.mn);
                        setSecFrom(1);
                        setSecTo(3);
                      }}
                    >
                      {p.tag}
                    </button>
                  ))}
                </div>

                <div className="tlab-sutta-picker">
                  <div className="tlab-input-icon">
                    <Search size={14} />
                    <input
                      type="text"
                      value={suttaFilter}
                      onChange={(e) => setSuttaFilter(e.target.value)}
                      placeholder="Filtrar MN, nombre Pāli o título ES…"
                    />
                  </div>
                  <select
                    value={selectedMn}
                    onChange={(e) => {
                      setSelectedMn(Number(e.target.value));
                      setSecFrom(1);
                      setSecTo(3);
                    }}
                  >
                    {filteredSuttas.map((s) => (
                      <option key={s.num} value={s.num}>
                        MN {s.num} — {s.pali} ({s.es})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Section Range Controls */}
                <div className="tlab-range-row">
                  <label>
                    Desde §
                    <input
                      type="number"
                      min={1}
                      max={availableSections.length || 1}
                      value={clampedFrom}
                      onChange={(e) => setSecFrom(Math.max(1, Number(e.target.value) || 1))}
                    />
                  </label>
                  <label>
                    Hasta §
                    <input
                      type="number"
                      min={clampedFrom}
                      max={availableSections.length || 1}
                      value={clampedTo}
                      onChange={(e) => setSecTo(Math.max(clampedFrom, Number(e.target.value) || clampedFrom))}
                    />
                  </label>
                  <span className="tlab-muted">de {availableSections.length} secciones</span>
                  <div className="tlab-quick-range">
                    <button onClick={() => { setSecFrom(1); setSecTo(1); }}>§1</button>
                    <button onClick={() => { setSecFrom(1); setSecTo(Math.min(3, availableSections.length || 1)); }}>§1–3</button>
                    <button onClick={() => { setSecFrom(1); setSecTo(Math.min(6, availableSections.length || 1)); }}>§1–6</button>
                  </div>
                  {onOpenSutta && selectedSuttaEs && (
                    <button className="tlab-btn-link" onClick={() => onOpenSutta(selectedSuttaEs.num)} title="Abrir en el lector principal">
                      <BookOpen size={13} /> Abrir MN {selectedSuttaEs.num}
                    </button>
                  )}
                </div>

                <div className="tlab-layer-toggles">
                  <label><input type="checkbox" checked={showPaliSource} onChange={(e) => setShowPaliSource(e.target.checked)} /> Pāli raíz</label>
                  <label><input type="checkbox" checked={showEnSource} onChange={(e) => setShowEnSource(e.target.checked)} /> EN (Sujato)</label>
                  <label><input type="checkbox" checked={showEsSource} onChange={(e) => setShowEsSource(e.target.checked)} /> ES (Romero/Bodhi)</label>
                </div>

                {/* Rendered Source Preview */}
                <div className="tlab-source-box">
                  {activeSections.map((sec) => (
                    <div key={sec.idx} className="tlab-source-sec">
                      <div className="tlab-sec-badge">{sec.label}</div>
                      {showPaliSource && sec.pali && (
                        <div className="tlab-sec-pali">
                          <span className="tlab-lang-tag">PĀLI</span> {sec.pali}
                        </div>
                      )}
                      {showEnSource && sec.en && (
                        <div className="tlab-sec-en">
                          <span className="tlab-lang-tag">EN</span> {sec.en}
                        </div>
                      )}
                      {showEsSource && sec.es && (
                        <div className="tlab-sec-es">
                          <span className="tlab-lang-tag">ES</span> {sec.es}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="tlab-custom-inputs">
                <label>
                  <span>Texto Pāli raíz (opcional, mejora la detección doctrinal)</span>
                  <textarea
                    rows={4}
                    value={customPali}
                    onChange={(e) => setCustomPali(e.target.value)}
                    placeholder="Pegá aquí el pasaje en Pāli (ej. Sabbe saṅkhārā aniccā...)"
                  />
                </label>
                <label>
                  <span>Texto en Español o Inglés a traducir</span>
                  <textarea
                    rows={5}
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="Pegá aquí cualquier párrafo de sutta o comentario para probar traductores…"
                  />
                </label>
              </div>
            )}

            {/* Quick Copy Extract Buttons */}
            <div className="tlab-extract-bar">
              <button className="tlab-btn tlab-btn-primary" onClick={() => copyText(fullCopyPrompt, 'Prompt Calibrado copiado')}>
                <Copy size={13} /> Copiar Prompt Calibrado ({targetLang.short})
              </button>
              {combinedPaliText && (
                <button className="tlab-btn tlab-btn-ghost" onClick={() => copyText(combinedPaliText, 'Pāli copiado')}>
                  Copiar Pāli
                </button>
              )}
              {combinedEsText && (
                <button className="tlab-btn tlab-btn-ghost" onClick={() => copyText(combinedEsText, 'Español copiado')}>
                  Copiar ES
                </button>
              )}
              {combinedEnText && (
                <button className="tlab-btn tlab-btn-ghost" onClick={() => copyText(combinedEnText, 'Inglés copiado')}>
                  Copiar EN
                </button>
              )}
            </div>
          </div>

          {/* Auto-Detected Doctrinal Terms in This Passage */}
          <div className="tlab-card">
            <div className="tlab-card-head">
              <h3>
                <ShieldCheck size={15} /> Términos Pāli Detectados Aquí ({detectedTerms.length})
              </h3>
              <button className="tlab-btn-link" onClick={() => setShowAllTermsModal((v) => !v)}>
                {showAllTermsModal ? 'Ver solo detectados' : `Explorar los ${refDb?.terms?.length || 193}`}
              </button>
            </div>

            {detectedFormulas.length > 0 && !showAllTermsModal && (
              <div className="tlab-formulas-hit">
                <strong>Fórmulas canónicas detectadas ({detectedFormulas.length}):</strong>
                {detectedFormulas.map((f) => (
                  <div key={f.id} className="tlab-formula-chip">
                    <div><strong>{f.name}</strong> · <em>{f.pali}</em></div>
                    <div className="tlab-formula-target">→ {f[targetLang.matrixKey || 'en'] || f.en}</div>
                  </div>
                ))}
              </div>
            )}

            {showAllTermsModal && (
              <div className="tlab-input-icon" style={{ marginBottom: 8 }}>
                <Search size={14} />
                <input
                  type="text"
                  value={termSearch}
                  onChange={(e) => setTermSearch(e.target.value)}
                  placeholder="Buscar en Pāli o Sánscrito (ej. sutta, sutra, sati, smrti, agama)…"
                />
              </div>
            )}

            <div className="tlab-terms-list">
              {(showAllTermsModal ? filteredAllTerms.slice(0, 60) : detectedTerms).map((term) => (
                <div key={term.id} className={`tlab-term-item risk-${term.ambiguity === 'CRÍTICO' ? 'crit' : term.ambiguity === 'ALTO' ? 'high' : 'med'}`}>
                  <div className="tlab-term-top">
                    <div>
                      <strong>{term.pali}</strong>
                      {term.sanskrit && (
                        <span className="tlab-skt-badge">Skt: {term.sanskrit}</span>
                      )}
                    </div>
                    <span className="tlab-risk-badge">{term.ambiguity}</span>
                  </div>
                  <div className="tlab-term-val">
                    <strong>{targetLang.short}:</strong> {formatTermTargetValue(term, targetLang.code)}
                  </div>
                  <div className="tlab-term-trap">
                    <AlertTriangle size={11} /> {term.ai_traps}
                  </div>
                </div>
              ))}
              {!showAllTermsModal && detectedTerms.length === 0 && (
                <p className="tlab-muted">No se detectaron términos técnicos en este fragmento (o el campo de texto está vacío).</p>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Multi-Translator Testing Bench */}
        <section className="tlab-right">
          <div className="tlab-tabs">
            <button className={rightTab === 'bench' ? 'active' : ''} onClick={() => setRightTab('bench')}>
              <Scale size={14} /> Comparador (3 Traductores)
            </button>
            <button className={rightTab === 'human' ? 'active' : ''} onClick={() => setRightTab('human')}>
              <BookOpen size={14} /> Humanos en Vivo (SuttaCentral)
            </button>
            <button className={rightTab === 'culture' ? 'active' : ''} onClick={() => setRightTab('culture')}>
              <Globe size={14} /> Gramática y Cultura ({targetLang.short})
            </button>
            <button className={rightTab === 'prompt' ? 'active' : ''} onClick={() => setRightTab('prompt')}>
              <FileText size={14} /> Prompt IA y Scribd ({langWorks.length})
            </button>
          </div>

          {/* TAB 1: SIDE-BY-SIDE COMPARATOR & TEST RUNNER */}
          {rightTab === 'bench' && (
            <div className="tlab-tab-body">
              <div className="tlab-action-strip">
                <button
                  className="tlab-btn tlab-btn-amber"
                  onClick={handleRunGenericBaseline}
                  disabled={slots[0].loading}
                  title="Traduce sin índice doctrinal (0 API key) para ver qué errores comete un traductor automático crudo"
                >
                  <RefreshCw size={13} className={slots[0].loading ? 'spin' : ''} />
                  {slots[0].loading ? 'Traduciendo…' : `Benchmark Genérico → ${targetLang.short} (0 API)`}
                </button>
                <button
                  className="tlab-btn tlab-btn-primary"
                  onClick={handleRunAITranslation}
                  disabled={slots[1].loading}
                  title={`Traductor Local de la Enciclopedia (${aiModel} + 203 términos Pāli↔Sánscrito + guía cultural)`}
                >
                  <Sparkles size={13} className={slots[1].loading ? 'spin' : ''} />
                  {slots[1].loading
                    ? 'Traduciendo (Traductor Local)…'
                    : aiUseCalibrated
                    ? `Traductor Local → ${targetLang.short}`
                    : `Control sin índice (${aiModel})`}
                </button>
                <button
                  className="tlab-btn tlab-btn-secondary"
                  onClick={handleRunABWithAI}
                  disabled={slots[0].loading || slots[1].loading}
                  title="Corre A (sin índice) y B (con índice + cultura) en paralelo usando tu modelo elegido"
                >
                  <Scale size={13} /> Prueba A/B ({aiModel})
                </button>
                <button
                  className="tlab-btn tlab-btn-secondary"
                  onClick={() => {
                    setRightTab('human');
                    if (!scListData) handleFetchHumanList();
                  }}
                >
                  <BookOpen size={13} /> Contrastar con Humano ({targetLang.short})
                </button>
              </div>

              <div className="tlab-tip-line">
                Podés ejecutar los botones de arriba o <strong>pegar manualmente</strong> resultados de DeepL, ChatGPT, Claude o Gemini en cualquiera de las 3 columnas: el auditor verificará automáticamente los términos Pāli críticos.
              </div>

              <div className="tlab-slots">
                {slots.map((slot) => {
                  const audit = auditTranslationText(slot.text, detectedTerms, targetLang.code);
                  return (
                    <div key={slot.id} className="tlab-slot-card">
                      <div className="tlab-slot-head">
                        <input
                          className="tlab-slot-title-input"
                          value={slot.title}
                          onChange={(e) => updateSlot(slot.id, { title: e.target.value })}
                        />
                        <div className="tlab-slot-tools">
                          {slot.text && (
                            <button className="tlab-icon-btn" onClick={() => copyText(slot.text, 'Traducción copiada')} title="Copiar texto">
                              <Copy size={13} />
                            </button>
                          )}
                          {slot.text && (
                            <button className="tlab-icon-btn" onClick={() => updateSlot(slot.id, { text: '', error: '', meta: '' })} title="Limpiar">
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                      {slot.meta && <div className="tlab-slot-meta">{slot.meta}</div>}
                      {slot.error && <div className="tlab-slot-error"><AlertTriangle size={13} /> {slot.error}</div>}
                      <textarea
                        className="tlab-slot-textarea"
                        rows={7}
                        value={slot.text}
                        onChange={(e) => updateSlot(slot.id, { text: e.target.value })}
                        placeholder={slot.subtitle}
                      />

                      {/* Automated Terminology & Trap Audit Bar */}
                      {audit && (
                        <div className="tlab-audit-box">
                          <div className="tlab-audit-top">
                            <strong>Auditoría Doctrinal ({targetLang.short}):</strong>
                            {audit.scorePct !== null ? (
                              <span className={`tlab-score-pill ${audit.scorePct >= 70 ? 'good' : audit.scorePct >= 40 ? 'mid' : 'low'}`}>
                                {audit.matched.length}/{audit.totalChecked} términos clave ({audit.scorePct}%)
                              </span>
                            ) : (
                              <span className="tlab-muted">Evaluación manual (idioma fuera de columnas fijas)</span>
                            )}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--ink-subtle)', marginBottom: 5 }}>
                            Control automático de glosario: <strong>✓</strong> coincide con los maestros de referencia · <strong>⚠</strong> el traductor usó otra palabra o la omitió (revisá si es un error o un sinónimo válido).
                          </div>
                          {audit.traps.length > 0 && (
                            <div className="tlab-audit-traps">
                              {audit.traps.map((w, i) => (
                                <div key={i}><AlertTriangle size={12} /> {w}</div>
                              ))}
                            </div>
                          )}
                          {(audit.matched.length > 0 || audit.missing.length > 0) && (
                            <div className="tlab-audit-chips">
                              {audit.matched.map((t) => (
                                <span key={t.id} className="tlab-chip-ok" title={`Skt: ${t.sanskrit || '—'} · ${formatTermTargetValue(t, targetLang.code)}`}>
                                  ✓ {t.pali}
                                </span>
                              ))}
                              {audit.missing.slice(0, 10).map((t) => (
                                <span
                                  key={t.id}
                                  className="tlab-chip-miss"
                                  title={`Skt: ${t.sanskrit || '—'} · Esperado en ${targetLang.short}: ${formatTermTargetValue(t, targetLang.code)}`}
                                >
                                  ⚠ {t.pali}
                                </span>
                              ))}
                            </div>
                          )}
                          {audit.missing.length > 0 && (
                            <div style={{ marginTop: 6 }}>
                              <button
                                className="tlab-btn-link"
                                style={{ fontSize: 11 }}
                                onClick={() =>
                                  setExpandedAuditSlots((prev) => ({ ...prev, [slot.id]: !prev[slot.id] }))
                                }
                              >
                                {expandedAuditSlots[slot.id] ? 'Ocultar detalle de ⚠' : `Ver qué esperaba en los ${audit.missing.length} términos ⚠`}
                              </button>
                              {expandedAuditSlots[slot.id] && (
                                <div className="tlab-audit-detail">
                                  {audit.missing.map((t) => (
                                    <div key={t.id}>
                                      <strong>{t.pali}</strong>
                                      {t.sanskrit ? <span className="tlab-muted"> (Skt: {t.sanskrit})</span> : null}
                                      {' → '}
                                      <span>{formatTermTargetValue(t, targetLang.code)}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: LIVE HUMAN TRANSLATORS FROM SUTTACENTRAL */}
          {rightTab === 'human' && (
            <div className="tlab-tab-body">
              <div className="tlab-card">
                <div className="tlab-card-head">
                  <h3>Traductores Humanos Reales en SuttaCentral · MN {selectedMn} ({targetLang.label})</h3>
                  <button className="tlab-btn tlab-btn-primary" onClick={handleFetchHumanList} disabled={scListLoading}>
                    <RefreshCw size={13} className={scListLoading ? 'spin' : ''} />
                    {scListLoading ? 'Consultando…' : 'Buscar traducciones reales'}
                  </button>
                </div>

                {scListError && <div className="tlab-slot-error"><AlertTriangle size={13} /> {scListError}</div>}

                {scListData && (
                  <>
                    <p className="tlab-muted">
                      SuttaCentral tiene <strong>{scListData.totalTranslations} traducciones</strong> en{' '}
                      <strong>{scListData.totalLanguages} idiomas</strong> para MN {selectedMn}. Coincidencias para{' '}
                      <strong>{targetLang.label}</strong>: <strong>{scListData.matched.length}</strong>.
                    </p>
                    {scListData.matched.length === 0 ? (
                      <div className="tlab-empty-note">
                        SuttaCentral no tiene MN {selectedMn} cargado en {targetLang.label}. Revisá la pestaña{' '}
                        <strong>Prompt IA y Scribd</strong> para abrir nuestras referencias verificadas (p. ej. 莊春江 en{' '}
                        <code>agama.buddhason.org</code>, Acesso ao Insight o Scribd).
                      </div>
                    ) : (
                      <div className="tlab-human-list">
                        {scListData.matched.map((tr) => (
                          <div key={`${tr.lang}-${tr.authorUid}`} className="tlab-human-row">
                            <div>
                              <strong>{tr.author}</strong>{' '}
                              <span className="tlab-tag-inline">{tr.lang.toUpperCase()}</span>
                              {tr.segmented && <span className="tlab-tag-ok">Alineado Pāli</span>}
                              {tr.pub && <span className="tlab-muted"> · {tr.pub}</span>}
                            </div>
                            <div className="tlab-human-btns">
                              <button className="tlab-btn tlab-btn-primary" onClick={() => handleLoadHumanTranslation(tr)} disabled={scTextLoading}>
                                Cargar texto
                              </button>
                              <button className="tlab-btn tlab-btn-ghost" onClick={() => openExternal(tr.url)}>
                                <ExternalLink size={12} /> Web
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {scTextError && <div className="tlab-slot-error"><AlertTriangle size={13} /> {scTextError}</div>}

                {scLoadedTrans && (
                  <div className="tlab-human-reader">
                    <div className="tlab-card-head" style={{ marginTop: 12 }}>
                      <h4>
                        {scLoadedTrans.authorName} · MN {scLoadedTrans.mn} ({scLoadedTrans.paragraphs.length} bloques)
                      </h4>
                      <button className="tlab-btn tlab-btn-primary" onClick={() => handleSendHumanToSlotC(scLoadedTrans)}>
                        Enviar §{clampedFrom}–§{clampedTo} a Slot C del Comparador
                      </button>
                    </div>
                    <div className="tlab-human-text-scroll">
                      {scLoadedTrans.paragraphs.slice(0, 40).map((p, i) => (
                        <p key={i}>
                          <span className="tlab-sec-badge">§{p.sec || i + 1}</span> {p.text}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: FULL GRAMMAR & CULTURAL GUIDE FOR SELECTED LANGUAGE */}
          {rightTab === 'culture' && (
            <div className="tlab-tab-body">
              {cultureProfile && (
                <div className="tlab-card">
                  <div className="tlab-card-head">
                    <h3>{cultureProfile.name}</h3>
                    <span className={`tlab-score-pill ${cultureProfile.has_european_verb_conjugation ? 'good' : 'mid'}`}>
                      {cultureProfile.has_european_verb_conjugation
                        ? 'Conjugación verbal europea'
                        : 'Sin conjugación temporal europea'}
                    </span>
                  </div>
                  <p className="tlab-body-text">{cultureProfile.structural_overview}</p>

                  <h4 className="tlab-subhead">Mapeo Gramatical Pāli → {cultureProfile.code}</h4>
                  <table className="tlab-table">
                    <thead>
                      <tr>
                        <th>Categoría Pāli</th>
                        <th>Cómo traducirla fielmente en {cultureProfile.code}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(cultureProfile.pali_to_target_grammar || {}).map(([k, v]) => (
                        <tr key={k}>
                          <td><strong>{GRAMMAR_LABELS[k] || k}</strong></td>
                          <td>{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <h4 className="tlab-subhead">Contexto Histórico-Cultural</h4>
                  <ul className="tlab-bullet-list">
                    {(cultureProfile.cultural_frame?.historical_substrates || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>

                  <h4 className="tlab-subhead">Trampas Culturales y Semánticas a Evitar</h4>
                  <ul className="tlab-bullet-list">
                    {(cultureProfile.cultural_frame?.cultural_traps || []).map((tr, i) => (
                      <li key={i} className="tlab-trap-li">
                        <AlertTriangle size={13} /> {tr}
                      </li>
                    ))}
                  </ul>

                  <div className="tlab-reg-note">
                    <strong>Registro recomendado:</strong> {cultureProfile.cultural_frame?.register_guidance}
                  </div>
                </div>
              )}

              {refDb?.paliSanskritBridge?.phonetic_laws?.length > 0 && (
                <div className="tlab-card">
                  <h3>Puente Pāli ↔ Sánscrito (sutta ↔ sūtra · Nikāya ↔ Āgama)</h3>
                  <p className="tlab-body-text">{refDb.paliSanskritBridge.why_it_matters}</p>
                  <div className="tlab-reg-note" style={{ marginBottom: 10 }}>
                    <strong>Criterio editorial:</strong> {refDb.paliSanskritBridge.editorial_rule}
                  </div>
                  <table className="tlab-table">
                    <thead>
                      <tr>
                        <th>Patrón Pāli</th>
                        <th>Patrón Sánscrito</th>
                        <th>Ejemplos Canónicos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {refDb.paliSanskritBridge.phonetic_laws.map((law, i) => (
                        <tr key={i}>
                          <td><code>{law.pali_pattern}</code></td>
                          <td><code>{law.sanskrit_pattern}</code></td>
                          <td>{law.examples}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {refDb?.paliGrammar && (
                <div className="tlab-card">
                  <h3>Mecánica de la Lengua Fuente: Pāli ({refDb.paliGrammar.critical_mechanisms?.length} categorías)</h3>
                  <p className="tlab-muted">{refDb.paliGrammar.typology}</p>
                  <table className="tlab-table">
                    <thead>
                      <tr>
                        <th>Forma Pāli</th>
                        <th>Ejemplo</th>
                        <th>Función Doctrinal y Regla</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(refDb.paliGrammar.critical_mechanisms || []).map((m) => (
                        <tr key={m.id}>
                          <td><strong>{m.pali_category}</strong></td>
                          <td><em>{m.example}</em></td>
                          <td>
                            <div>{m.doctrinal_function}</div>
                            <div className="tlab-muted" style={{ marginTop: 3 }}>→ {m.translation_rule}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: FULL PROMPT BUILDER & VERIFIED SCRIBD / OPEN LIBRARY */}
          {rightTab === 'prompt' && (
            <div className="tlab-tab-body">
              <div className="tlab-card">
                <div className="tlab-card-head">
                  <h3>Prompt Calibrado Listo para Cualquier IA Externa</h3>
                  <button className="tlab-btn tlab-btn-primary" onClick={() => copyText(fullCopyPrompt, 'Prompt completo copiado')}>
                    <Copy size={13} /> Copiar Prompt Completo
                  </button>
                </div>
                <div className="tlab-layer-toggles">
                  <label><input type="checkbox" checked={promptIncludeCulture} onChange={(e) => setPromptIncludeCulture(e.target.checked)} /> Incluir guía gramatical y cultural</label>
                  <label><input type="checkbox" checked={promptOnlyDetectedTerms} onChange={(e) => setPromptOnlyDetectedTerms(e.target.checked)} /> Solo términos detectados</label>
                  <label><input type="checkbox" checked={promptIncludeFormulas} onChange={(e) => setPromptIncludeFormulas(e.target.checked)} /> Incluir fórmulas canónicas</label>
                  <label><input type="checkbox" checked={promptAskNotes} onChange={(e) => setPromptAskNotes(e.target.checked)} /> Pedir notas de decisión</label>
                </div>
                <textarea className="tlab-prompt-preview" readOnly rows={11} value={fullCopyPrompt} />
              </div>

              <div className="tlab-card">
                <div className="tlab-card-head" style={{ marginBottom: 8 }}>
                  <h3 style={{ margin: 0 }}>Maestros y Traductores Ancla para {targetLang.label} ({langTranslators.length})</h3>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      className="tlab-btn tlab-btn-secondary"
                      onClick={() => setSourcesModal({ open: true, tab: 'translators' })}
                    >
                      <Users size={13} /> Ver todos los {refDb?.translators?.length || 36} traductores
                    </button>
                    <button
                      className="tlab-btn tlab-btn-secondary"
                      onClick={() => setSourcesModal({ open: true, tab: 'works' })}
                    >
                      <BookOpen size={13} /> Ver las {refDb?.works?.length || 134} obras
                    </button>
                  </div>
                </div>
                <div className="tlab-ref-grid">
                  {langTranslators.map((tr) => (
                    <div key={tr.id} className="tlab-ref-item">
                      <div className="tlab-term-top">
                        <strong>{tr.name}</strong>
                        <span className="tlab-tag-inline">Tier {tr.tier} · {tr.status === 'monastic' ? 'Monje/Monja' : 'Erudito'}</span>
                      </div>
                      <p className="tlab-muted" style={{ margin: '4px 0' }}>{tr.translation_philosophy}</p>
                    </div>
                  ))}
                </div>

                <h3 style={{ marginTop: 14 }}>Obras Verificadas (Scribd + Repositorios Abiertos · {langWorks.length})</h3>
                <div className="tlab-works-list">
                  {langWorks.map((w) => (
                    <div key={w.id} className="tlab-work-row">
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="tlab-work-title">
                          <span className="tlab-tag-inline">T{w.tier}</span>{' '}
                          <span className="tlab-tag-inline">{w.language}</span>{' '}
                          <strong>{w.title}</strong>
                          {w.pages ? <span className="tlab-muted"> ({w.pages} pp)</span> : null}
                        </div>
                        <div className="tlab-muted" style={{ fontSize: 11.5 }}>{w.author_display} — {w.notes}</div>
                      </div>
                      {w.url && !w.url.startsWith('file://') && (
                        <button className="tlab-btn tlab-btn-ghost" onClick={() => openExternal(w.url)}>
                          <ExternalLink size={12} /> {w.access_source === 'scribd' ? 'Scribd' : 'Abrir'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      <SourcesExplorerModal
        isOpen={sourcesModal.open}
        initialTab={sourcesModal.tab}
        refDb={refDb}
        onClose={() => setSourcesModal((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
