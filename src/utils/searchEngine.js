// Fast Unicode-normalized search engine for Majjhima Nikaya (Pali diacritics & Spanish accents tolerant!)

export function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ā]/g, 'a')
    .replace(/[ī]/g, 'i')
    .replace(/[ū]/g, 'u')
    .replace(/[ṭ]/g, 't')
    .replace(/[ḍ]/g, 'd')
    .replace(/[ṇṅñ]/g, 'n')
    .replace(/[ḷ]/g, 'l')
    .replace(/[ṁṃ]/g, 'm');
}

// Concept synonym expansion so searching "impermanencia" also finds "transitoriedad"/"anicca",
// "sunyata" finds "vacuidad"/"suññatā", "origen dependiente" finds "condicionada", etc.
const CONCEPT_EXPANSIONS = {
  'impermanencia': ['impermanencia', 'transitoriedad', 'transitorio', 'transitoria', 'anicca'],
  'anicca': ['anicca', 'transitoriedad', 'transitorio', 'transitoria', 'impermanencia'],
  'sunyata': ['sunnata', 'vacuidad', 'vacio de un yo', 'vacio'],
  'sunnata': ['sunnata', 'vacuidad', 'vacio de un yo', 'vacio'],
  'vacuidad': ['vacuidad', 'sunnata', 'vacio de un yo'],
  'no yo': ['no yo', 'anatta', 'no es mi yo', 'no soy yo'],
  'anatta': ['anatta', 'no yo', 'no es mi yo', 'no soy yo'],
  'origen dependiente': ['origen dependiente', 'origen condicionado', 'surge de manera dependiente', 'paticca'],
  'surgimiento condicionado': ['origen dependiente', 'origen condicionado', 'surge de manera dependiente', 'condicionado'],
  'karma': ['kamma', 'karma', 'accion intencional'],
  'kamma': ['kamma', 'accion', 'frutos de la accion'],
  'nirvana': ['nibbana', 'nirvana', 'inmortal'],
  'nibbana': ['nibbana', 'inmortal', 'cese'],
  'mindfulness': ['atencion plena', 'satipatthana', 'sati'],
  'respiracion': ['respiracion', 'inhalar', 'exhalar', 'anapanassati'],
  'esfera de los sentidos': ['bases de los sentidos', 'seis bases', 'base sextuple', 'salayatana', 'ojo', 'contacto visual'],
  'sentidos': ['bases de los sentidos', 'seis bases', 'base sextuple', 'facultades sensoriales', 'contacto'],
  'jhana': ['jhana', 'primer jhana', 'cuarto jhana', 'absorcion', 'absorption'],
  'metta': ['benevolencia amorosa', 'metta', 'amor benevolente', 'loving-kindness', 'love'],
  'emptiness': ['emptiness', 'empty', 'void', 'sunnata', 'vacuidad'],
  'not-self': ['not-self', 'not self', 'nonself', 'anatta', 'no yo', 'not mine'],
  'impermanence': ['impermanence', 'impermanent', 'anicca', 'transitoriedad'],
  'dependent origination': ['dependent origination', 'dependently originated', 'paticca', 'origen dependiente'],
  'suffering': ['suffering', 'dukkha', 'sufrimiento', 'stress'],
  'six sense bases': ['six sense', 'sense fields', 'eye consciousness', 'salayatana', 'seis bases'],
  'death': ['death', 'dying', 'marana', 'muerte', 'mortality']
};

export function expandQueryTerms(rawQuery) {
  const norm = normalizeText(rawQuery).trim();
  if (!norm) return [];
  for (const [k, vals] of Object.entries(CONCEPT_EXPANSIONS)) {
    if (norm === k || norm.includes(k)) {
      return vals;
    }
  }
  return [norm];
}

export function buildParagraphIndex(suttas) {
  const index = [];
  for (const s of suttas) {
    let lastSubhead = '';
    for (const blk of s.blocks) {
      if (blk.type === 'subhead') {
        lastSubhead = blk.text;
        continue;
      }
      index.push({
        mn: s.num,
        pali: s.pali,
        es: s.es,
        axis: s.axis,
        place: s.place,
        bookPage: s.bookPage,
        label: blk.label,
        nums: blk.nums,
        subhead: lastSubhead,
        text: blk.text,
        normText: normalizeText(blk.text + ' ' + lastSubhead + ' ' + s.pali + ' ' + s.es)
      });
    }
  }
  return index;
}

export function buildEnglishSectionIndex(enSuttasMap, suttasById) {
  if (!enSuttasMap) return [];
  const index = [];
  for (const [mnKey, enSutta] of Object.entries(enSuttasMap)) {
    const mn = Number(mnKey);
    const meta = suttasById[mn];
    if (!meta || !enSutta?.sections) continue;
    for (const sec of enSutta.sections) {
      if (!sec.en) continue;
      index.push({
        mn,
        pali: meta.pali,
        es: enSutta.titleEn || meta.es,
        axis: meta.axis,
        place: meta.place,
        bookPage: meta.bookPage,
        label: String(sec.sec),
        nums: [sec.sec],
        subhead: '',
        text: sec.en,
        paliText: sec.pali || '',
        normText: normalizeText(`${sec.en} ${sec.pali || ''} ${meta.pali} ${enSutta.titleEn || ''}`)
      });
    }
  }
  return index;
}

export function searchParagraphs(paraIndex, rawQuery, { axisFilter = 0, limit = 160 } = {}) {
  const terms = expandQueryTerms(rawQuery);
  if (!terms.length) return { terms: [], results: [], totalMatches: 0 };

  const rawNorm = normalizeText(rawQuery).trim();
  const words = rawNorm.split(/\s+/).filter((w) => w.length >= 2);
  const scored = [];

  for (const p of paraIndex) {
    if (axisFilter && p.axis !== axisFilter) continue;
    let score = 0;
    let matchedTerm = '';
    for (const t of terms) {
      if (p.normText.includes(t)) {
        // Count occurrences for ranking
        const count = p.normText.split(t).length - 1;
        score += (t === rawNorm ? 12 : 7) + Math.min(count, 6) * 2;
        if (!matchedTerm) matchedTerm = t;
      }
    }
    if (score === 0 && words.length > 1) {
      // Multi-word AND match
      if (words.every((w) => p.normText.includes(w))) {
        score = 5 + words.length;
        matchedTerm = words[0];
      }
    }
    if (score > 0) {
      scored.push({ ...p, score, matchedTerm });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.mn - b.mn);
  return {
    terms,
    totalMatches: scored.length,
    results: scored.slice(0, limit)
  };
}

export function findGlossaryMatchesInText(text, glossary) {
  const norm = normalizeText(text);
  const found = [];
  const seen = new Set();

  for (const g of glossary) {
    const tNorm = normalizeText(g.term);
    if (tNorm.length < 4 || seen.has(tNorm)) continue;
    // Match Pali term as whole word OR match key Spanish definition term when inside parens
    const rx = new RegExp(`\\b${tNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (rx.test(norm)) {
      seen.add(tNorm);
      found.push(g);
      if (found.length >= 14) break;
    }
  }
  return found;
}

// Match relevant scholarly notes from Bhikkhu Bodhi / MA / MT for a given paragraph text
export function matchNotesForParagraph(paraText, suttaNotes) {
  if (!suttaNotes || !suttaNotes.length) return [];
  const normPara = normalizeText(paraText);
  // Extract distinctive words (>= 5 chars) and Pali words in parens from paragraph
  const paliInParens = [...paraText.matchAll(/\(([a-zA-ZāīūṭḍṇṅñḷṁĀĪŪṬḌṆṄÑḶṀ\s\-]+)\)/g)]
    .map((m) => normalizeText(m[1]).trim())
    .filter((w) => w.length >= 4);

  const words = [...new Set(normPara.split(/[^a-z]+/).filter((w) => w.length >= 6))];

  const ranked = suttaNotes.map((n) => {
    const normNote = normalizeText(n.text);
    let score = 0;
    for (const pw of paliInParens) {
      if (normNote.includes(pw)) score += 10;
    }
    for (const w of words) {
      if (normNote.includes(w)) score += 1;
    }
    return { ...n, relevance: score };
  });

  return ranked.sort((a, b) => b.relevance - a.relevance || a.num - b.num);
}
