import React, { useEffect, useMemo, useState } from 'react';
import {
  X, BookA, HelpCircle, Languages, BookOpen, AlertTriangle,
  Sparkles, RefreshCw, ShieldCheck, ExternalLink, Search
} from 'lucide-react';
import { normalizeText, searchParagraphs } from '../utils/searchEngine';
import { findConceptGuide } from '../utils/smartAdvisor';
import {
  TARGET_LANGUAGES,
  detectTermsInPali,
  getSavedAiConfig
} from '../utils/localTranslatorEngine';

const STOP_WORDS = new Set([
  'para', 'como', 'esto', 'esta', 'este', 'estos', 'estas', 'todo', 'toda', 'todos', 'todas',
  'pero', 'porque', 'cuando', 'donde', 'quien', 'sobre', 'entre', 'hacia', 'desde', 'hasta',
  'tiene', 'tienen', 'siendo', 'haber', 'hacer', 'puede', 'pueden', 'aquel', 'aquella',
  'that', 'this', 'with', 'from', 'they', 'them', 'their', 'there', 'which', 'what', 'when',
  'where', 'have', 'been', 'will', 'would', 'should', 'could', 'about', 'into', 'than', 'then',
  'como', 'mais', 'pelo', 'pela', 'para', 'este', 'esta', 'isso', 'aqui', 'onde', 'quando'
]);

function renderCleanText(str) {
  if (!str) return null;
  const parts = String(str).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('*') && p.endsWith('*')) return <em key={i}>{p.slice(1, -1)}</em>;
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
}

function findGlossaryMatchesForQuote(quote, glossaryData = []) {
  const raw = String(quote || '').trim();
  if (!raw || !glossaryData.length) return [];
  const normQuote = normalizeText(raw);
  const words = normQuote
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  const cjkChars = raw.match(/[\u4e00-\u9fff]{1,4}/g) || [];

  const scored = [];
  for (const g of glossaryData) {
    let score = 0;
    const nt = normalizeText(g.term);
    const nskt = g.sanskrit ? normalizeText(g.sanskrit) : '';
    const ndef = normalizeText(g.def);
    const tr = g.translations;
    const trPool = tr
      ? normalizeText([
          tr.en?.bodhi, tr.en?.sujato, tr.en?.nanamoli, tr.en?.thanissaro,
          tr.es?.nandisena, tr.es?.romero, tr.es?.bosque,
          tr.pt, tr.fr, tr.de, tr.it
        ].filter(Boolean).join(' '))
      : '';
    const zhPool = tr ? `${tr.zh?.trad || ''} ${tr.zh?.simp || ''}` : '';

    // 1. Exact phrase match on Pāli or Sanskrit
    if (nt.length >= 3 && normQuote === nt) score += 100;
    else if (nskt && normQuote === nskt) score += 95;
    else if (nt.length >= 4 && normQuote.includes(nt)) score += 60;
    else if (nskt && nskt.length >= 4 && normQuote.includes(nskt)) score += 55;

    // 2. Word-level matches against Pāli, Sanskrit, ES, EN, PT
    for (const w of words) {
      if (nt === w || nskt === w) score += 50;
      else if (nt.length >= 5 && (nt.startsWith(w) || w.startsWith(nt.slice(0, -1)))) score += 28;
      else if (ndef.split(/[^a-z0-9]+/).includes(w)) score += 18;
      else if (trPool && trPool.split(/[^a-z0-9]+/).includes(w)) score += 16;
    }

    // 3. Chinese character match
    if (cjkChars.length && zhPool) {
      for (const c of cjkChars) {
        if (c.length >= 1 && zhPool.includes(c)) score += 35;
      }
    }

    if (score >= 16) {
      if (g.enriched) score += 8;
      if (g.ambiguity === 'CRÍTICO') score += 6;
      scored.push({ g, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((x) => x.g);
}

export default function SelectionStudyPopup({
  studyPopup, // { mode: 'dict'|'explain'|'translate', quote, mn, label, lang, blk, suttaTitle }
  sutta,
  enSutta,
  ptSutta,
  zhSutta,
  notesBySutta,
  glossaryData = [],
  refDb = null,
  paraIndex = [],
  onClose,
  onOpenSutta,
  onSearchTerm
}) {
  const [tab, setTab] = useState(studyPopup?.mode || 'dict');
  const [dpdLoading, setDpdLoading] = useState(false);
  const [dpdResult, setDpdResult] = useState(null);

  // Optional snippet translation controls
  const [quickTargetLang, setQuickTargetLang] = useState('pt');
  const [snippetTrans, setSnippetTrans] = useState('');
  const [snippetMeta, setSnippetMeta] = useState('');
  const [snippetLoading, setSnippetLoading] = useState(false);
  const [snippetError, setSnippetError] = useState('');

  // Optional AI deep-dive explanation (ONLY if user explicitly clicks it)
  const [aiExplain, setAiExplain] = useState('');
  const [aiExplainLoading, setAiExplainLoading] = useState(false);
  const [aiExplainError, setAiExplainError] = useState('');

  useEffect(() => {
    if (studyPopup) {
      setTab(studyPopup.mode || 'dict');
      setDpdResult(null);
      setSnippetTrans('');
      setSnippetMeta('');
      setSnippetError('');
      setAiExplain('');
      setAiExplainError('');
    }
  }, [studyPopup?.quote, studyPopup?.mode, studyPopup?.mn, studyPopup?.label]);

  useEffect(() => {
    if (!studyPopup) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [studyPopup, onClose]);

  const quote = studyPopup?.quote || '';
  const mn = studyPopup?.mn;
  const label = String(studyPopup?.label || '');

  // Aligned paragraph across ALL local offline languages (Pāli, EN, ES, PT, ZH)
  const alignedPara = useMemo(() => {
    if (!studyPopup || !sutta) return null;
    const esParas = (sutta.blocks || []).filter((b) => b.type === 'para');
    const esIdx = esParas.findIndex((b) => String(b.label) === label || (b.nums || []).includes(Number(label)));
    const esBlk = esIdx >= 0 ? esParas[esIdx] : null;
    const enSec = (enSutta?.sections || []).find((s) => String(s.sec) === label) || (esIdx >= 0 ? enSutta?.sections?.[esIdx] : null);
    const ptText = ptSutta?.sections?.[label] || (enSec ? ptSutta?.sections?.[String(enSec.sec)] : '') || '';
    const zhText = zhSutta?.sections?.[label] || (enSec ? zhSutta?.sections?.[String(enSec.sec)] : '') || '';
    return {
      esBlk,
      enSec,
      pali: enSec?.pali || '',
      en: enSec?.en || '',
      es: esBlk?.text || '',
      pt: ptText,
      zh: zhText
    };
  }, [studyPopup, sutta, enSutta, ptSutta, zhSutta, label]);

  // 1. Local Dictionary Matches (618 enriched glossary terms)
  const dictMatches = useMemo(() => {
    const direct = findGlossaryMatchesForQuote(quote, glossaryData);
    if (direct.length > 0) return direct;
    // Fallback: detect doctrinal Pāli terms present in the same paragraph
    if (alignedPara?.pali && refDb) {
      const paliHits = detectTermsInPali(alignedPara.pali, refDb).slice(0, 6);
      const fromGloss = [];
      for (const ph of paliHits) {
        const nk = normalizeText(ph.pali.split('/')[0]);
        const g = glossaryData.find((x) => normalizeText(x.term.split('/')[0]) === nk);
        if (g) fromGloss.push(g);
      }
      return fromGloss;
    }
    return [];
  }, [quote, glossaryData, alignedPara, refDb]);

  // 2. Local Scholarly Notes attached to this exact paragraph (Bhikkhu Bodhi / MA + Bhikkhu Sujato)
  const localNotes = useMemo(() => {
    const out = [];
    const sNotes = notesBySutta?.[String(mn)] || [];
    const noteNums = alignedPara?.esBlk?.noteNums || [];
    for (const nNum of noteNums) {
      const found = sNotes.find((n) => n.num === nNum);
      if (found) out.push({ source: 'Bhikkhu Bodhi / MA', num: found.num, text: found.text });
    }
    const sujNums = alignedPara?.enSec?.notes || [];
    for (const ni of sujNums) {
      const sn = enSutta?.notes?.[ni - 1];
      if (sn?.text) out.push({ source: 'Ven. Bhikkhu Sujato', num: sn.num, text: sn.text.replace(/<[^>]+>/g, '') });
    }
    return out;
  }, [notesBySutta, mn, alignedPara, enSutta]);

  // 3. Local Doctrinal Concept Guide (26 curated guides)
  const conceptGuide = useMemo(() => findConceptGuide(quote), [quote]);

  // 4. Local Related Passages across the 152 Suttas
  const relatedPassages = useMemo(() => {
    if (!quote || quote.trim().length < 3 || !paraIndex?.length) return [];
    const res = searchParagraphs(paraIndex, quote.slice(0, 80), { limit: 12 });
    return (res?.results || [])
      .filter((r) => !(Number(r.mn) === Number(mn) && String(r.label) === label))
      .slice(0, 3);
  }, [quote, paraIndex, mn, label]);

  async function handleLookupDpd() {
    if (!window.theravadaAPI?.lookupPaliWord) return;
    const probe = quote.trim().split(/\s+/)[0].replace(/[^a-zA-Zāīūṅñṭḍṇḷṃṁ]/g, '') || dictMatches[0]?.term?.split('/')[0];
    if (!probe) return;
    setDpdLoading(true);
    try {
      const res = await window.theravadaAPI.lookupPaliWord(probe);
      setDpdResult(res);
    } catch (e) {
      setDpdResult({ ok: false, error: e.message });
    } finally {
      setDpdLoading(false);
    }
  }

  async function handleQuickSnippetTranslate(useCalibratedAI = false) {
    setSnippetLoading(true);
    setSnippetError('');
    setSnippetTrans('');
    try {
      const targetObj = TARGET_LANGUAGES.find((l) => l.code === quickTargetLang) || TARGET_LANGUAGES[0];
      if (!useCalibratedAI) {
        if (!window.theravadaAPI?.runGenericBaseline) throw new Error('Solo disponible en la app de escritorio.');
        const res = await window.theravadaAPI.runGenericBaseline({
          text: quote,
          sourceLang: studyPopup?.lang === 'en' ? 'en' : studyPopup?.lang === 'pt' ? 'pt-BR' : studyPopup?.lang === 'zh' ? 'zh-TW' : 'es',
          targetLang: targetObj.code
        });
        if (!res?.ok) throw new Error(res?.error || 'Error traduciendo fragmento.');
        setSnippetTrans(res.text);
        setSnippetMeta(`${res.engine} (0 API · sin clave)`);
      } else {
        const cfg = getSavedAiConfig();
        if (cfg.provider !== 'ollama' && !cfg.apiKey.trim()) {
          throw new Error('No hay API key configurada. Usá el botón "Traducción rápida (0 API)" o configurá gemini-helium en el Traductor Local.');
        }
        const res = await window.theravadaAPI.runAITranslation({
          provider: cfg.provider,
          model: cfg.model,
          apiKey: cfg.apiKey,
          ollamaUrl: cfg.ollamaUrl,
          systemPrompt: `Traduce fielmente al ${targetObj.label} esta cita del Majjhima Nikāya (MN ${mn} §${label}) respetando la terminología Theravāda y el Pāli raíz si se provee. Devuelve solo la traducción limpia.`,
          userPrompt: `Fragmento seleccionado: "${quote}"\n\nContexto Pāli raíz del párrafo: ${alignedPara?.pali || '—'}`
        });
        if (!res?.ok) throw new Error(res?.error || 'Error en Traductor Local.');
        setSnippetTrans(res.text);
        setSnippetMeta(`Traductor Local Calibrado (${res.engine})`);
      }
    } catch (err) {
      setSnippetError(err.message);
    } finally {
      setSnippetLoading(false);
    }
  }

  async function handleOptionalAiExplain() {
    setAiExplainLoading(true);
    setAiExplainError('');
    try {
      const cfg = getSavedAiConfig();
      if (cfg.provider !== 'ollama' && !cfg.apiKey.trim()) {
        throw new Error('Configurá una API key (ej. gemini-helium) en el Traductor Local u Ollama offline para usar explicación libre con IA.');
      }
      const res = await window.theravadaAPI.runAITranslation({
        provider: cfg.provider,
        model: cfg.model,
        apiKey: cfg.apiKey,
        ollamaUrl: cfg.ollamaUrl,
        systemPrompt: 'Eres un maestro y estudioso del Canon Pāli Theravāda. Explica en español claro, directo y sin relleno el significado doctrinal y práctico de la frase seleccionada en el contexto del sutta. Apóyate en el Pāli raíz y las notas canónicas provistas. Máximo 2 párrafos breves.',
        userPrompt: `Sutta: MN ${mn} §${label}\nFrase seleccionada: "${quote}"\nPāli del párrafo: ${alignedPara?.pali || '—'}\nNotas canónicas del párrafo: ${localNotes.map((n) => n.text).join(' | ') || 'Ninguna'}`
      });
      if (!res?.ok) throw new Error(res?.error || 'Error al generar explicación.');
      setAiExplain(res.text);
    } catch (err) {
      setAiExplainError(err.message);
    } finally {
      setAiExplainLoading(false);
    }
  }

  if (!studyPopup) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9998,
        background: 'rgba(18, 16, 12, 0.48)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 760,
          maxHeight: '86vh',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 14,
          boxShadow: '0 20px 56px rgba(0,0,0,0.28)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Header with Selected Quote */}
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', background: 'var(--bg-soft)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
              <span className="badge-mn">MN {mn} · §{label}</span>
              <span className="badge-gold" style={{ fontSize: 10 }}>
                <ShieldCheck size={11} style={{ verticalAlign: -2, marginRight: 3 }} /> Motor Local Offline (0 IA por defecto)
              </span>
            </div>
            <button className="btn btn-ghost" style={{ padding: 4 }} onClick={onClose} title="Cerrar (Esc)">
              <X size={16} />
            </button>
          </div>

          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 14.5,
              fontStyle: 'italic',
              color: 'var(--ink)',
              background: 'var(--bg-card)',
              borderLeft: '3px solid var(--gold)',
              padding: '7px 11px',
              borderRadius: '0 8px 8px 0',
              maxHeight: 82,
              overflowY: 'auto'
            }}
          >
            «{quote}»
          </div>

          {/* 3 Mode Tabs */}
          <div className="tlab-tabs" style={{ marginTop: 10, marginBottom: 0 }}>
            <button className={tab === 'dict' ? 'active' : ''} onClick={() => setTab('dict')}>
              <BookA size={13} /> Diccionario ({dictMatches.length})
            </button>
            <button className={tab === 'explain' ? 'active' : ''} onClick={() => setTab('explain')}>
              <HelpCircle size={13} /> Explicar / Interpretar ({localNotes.length + (conceptGuide ? 1 : 0)})
            </button>
            <button className={tab === 'translate' ? 'active' : ''} onClick={() => setTab('translate')}>
              <Languages size={13} /> Traducir
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 11 }}>
          {/* ================= TAB 1: LOCAL DICTIONARY ================= */}
          {tab === 'dict' && (
            <>
              {dictMatches.length > 0 ? (
                dictMatches.map((g, idx) => (
                  <div key={`${g.term}-${idx}`} className="card" style={{ marginBottom: 0, padding: '12px 14px', borderLeft: g.enriched ? '4px solid var(--accent)' : '3px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                        <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 17, color: 'var(--accent)' }}>{g.term}</strong>
                        {g.sanskrit && <span className="tlab-skt-badge">Skt: {g.sanskrit}</span>}
                        {g.ambiguity && <span className="badge-gold" style={{ fontSize: 10 }}>{g.ambiguity}</span>}
                      </div>
                      {onSearchTerm && (
                        <button className="btn" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => { onSearchTerm(g.term.split('/')[0].trim()); onClose?.(); }}>
                          <Search size={11} /> Ver en 152 suttas
                        </button>
                      )}
                    </div>
                    <div style={{ fontSize: 13.4, color: 'var(--ink)', marginTop: 4 }}>{g.def}</div>
                    {g.etymology && (
                      <div style={{ fontSize: 12.2, color: 'var(--ink-muted)', marginTop: 5 }}>
                        <strong>Etimología:</strong> {renderCleanText(g.etymology)}
                      </div>
                    )}
                    {g.context && (
                      <div style={{ fontSize: 12.2, color: 'var(--ink-muted)', marginTop: 4 }}>
                        <strong>Matiz doctrinal:</strong> {renderCleanText(g.context)}
                      </div>
                    )}
                    {g.translations && (
                      <div style={{ fontSize: 11.8, color: 'var(--ink-muted)', background: 'var(--bg-soft)', padding: '6px 9px', borderRadius: 7, marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {g.translations.en?.bodhi && <span><strong>EN:</strong> {g.translations.en.bodhi}</span>}
                        {g.translations.pt && <span><strong>PT:</strong> {g.translations.pt.split('(')[0].trim()}</span>}
                        {g.translations.zh?.trad && <span><strong>ZH:</strong> {g.translations.zh.trad} ({g.translations.zh.pinyin})</span>}
                      </div>
                    )}
                    {g.trap && (
                      <div style={{ fontSize: 11.6, color: '#92400e', background: 'rgba(180,83,9,0.08)', padding: '5px 8px', borderRadius: 7, marginTop: 6 }}>
                        <strong>⚠ Cuidado:</strong> {renderCleanText(g.trap)}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="card-soft" style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                  No encontramos una entrada técnica exacta para «{quote}» en el glosario de 618 términos. Podés consultar el diccionario Pāli online (DPD/PTS) o buscarla en toda la enciclopedia.
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <button className="btn" style={{ fontSize: 12 }} onClick={handleLookupDpd} disabled={dpdLoading}>
                  <RefreshCw size={12} className={dpdLoading ? 'spin' : ''} />
                  {dpdLoading ? 'Consultando DPD/PTS…' : 'Consultar Diccionario Pāli Online (DPD / PTS)'}
                </button>
                {onSearchTerm && (
                  <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => { onSearchTerm(quote.slice(0, 60)); onClose?.(); }}>
                    <Search size={12} /> Buscar «{quote.slice(0, 26)}{quote.length > 26 ? '…' : ''}» en los 152 suttas
                  </button>
                )}
              </div>

              {dpdResult && (
                <div className="card-soft" style={{ fontSize: 12.4, lineHeight: 1.55 }}>
                  {dpdResult.ok && dpdResult.entries?.length > 0 ? (
                    dpdResult.entries.slice(0, 4).map((e, i) => (
                      <div key={i} style={{ marginBottom: 6 }}>
                        <strong>{e.word || e.headword}</strong>: {e.definition || e.meaning || JSON.stringify(e).slice(0, 180)}
                      </div>
                    ))
                  ) : (
                    <span>No se encontraron entradas adicionales en el diccionario online para ese término.</span>
                  )}
                </div>
              )}
            </>
          )}

          {/* ================= TAB 2: LOCAL DOCTRINAL EXPLANATION (ZERO AI BY DEFAULT) ================= */}
          {tab === 'explain' && (
            <>
              {/* Layer 1: Canonical Commentary Notes on this exact paragraph */}
              {localNotes.length > 0 && (
                <div className="card" style={{ marginBottom: 0, borderLeft: '4px solid var(--gold)' }}>
                  <div style={{ fontSize: 11.2, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 6 }}>
                    1. Comentarios Eruditos de este Párrafo ({localNotes.length})
                  </div>
                  {localNotes.map((n, i) => (
                    <div key={i} style={{ fontSize: 12.8, lineHeight: 1.56, color: 'var(--ink)', marginBottom: i < localNotes.length - 1 ? 8 : 0 }}>
                      <strong style={{ color: 'var(--accent)' }}>[{n.source} · Nota {n.num}]</strong> {n.text}
                    </div>
                  ))}
                </div>
              )}

              {/* Layer 2: Curated Concept Guide */}
              {conceptGuide && (
                <div className="card" style={{ marginBottom: 0, borderLeft: '4px solid var(--accent)' }}>
                  <div style={{ fontSize: 11.2, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 4 }}>
                    2. Guía Doctrinal Local · {conceptGuide.title}
                  </div>
                  <div style={{ fontSize: 12.8, lineHeight: 1.56, color: 'var(--ink)' }}>
                    {conceptGuide.summary}
                  </div>
                </div>
              )}

              {/* Layer 3: Key Doctrinal Terms Breakdown */}
              {dictMatches.length > 0 && (
                <div className="card" style={{ marginBottom: 0 }}>
                  <div style={{ fontSize: 11.2, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
                    Desglose Doctrinal de Términos en este Pasaje
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {dictMatches.slice(0, 4).map((g, i) => (
                      <div key={i} style={{ fontSize: 12.5, lineHeight: 1.5, paddingBottom: 6, borderBottom: i < Math.min(dictMatches.length, 4) - 1 ? '1px dashed var(--border)' : 'none' }}>
                        <strong style={{ color: 'var(--accent)' }}>{g.term}</strong>
                        {g.sanskrit ? <span style={{ color: 'var(--ink-subtle)' }}> (Skt: {g.sanskrit})</span> : null}
                        {' — '}<strong>{g.def}</strong>.{' '}
                        {g.context ? renderCleanText(g.context) : ''}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Layer 4: Cross-references across the 152 suttas */}
              {relatedPassages.length > 0 && (
                <div className="card" style={{ marginBottom: 0 }}>
                  <div style={{ fontSize: 11.2, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 6 }}>
                    Dónde más explica el Buda esta idea (Majjhima Nikāya)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {relatedPassages.map((r, i) => (
                      <div key={i} style={{ background: 'var(--bg-soft)', padding: '7px 10px', borderRadius: 8, fontSize: 12.2 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                          <strong style={{ color: 'var(--accent)' }}>MN {r.mn} · §{r.label} ({r.pali})</strong>
                          {onOpenSutta && (
                            <button className="btn" style={{ padding: '2px 7px', fontSize: 10.8 }} onClick={() => { onOpenSutta(r.mn); onClose?.(); }}>
                              <BookOpen size={11} /> Abrir MN {r.mn}
                            </button>
                          )}
                        </div>
                        <div style={{ color: 'var(--ink-muted)', lineHeight: 1.46 }}>«{String(r.text || '').slice(0, 190)}…»</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {localNotes.length === 0 && !conceptGuide && dictMatches.length === 0 && relatedPassages.length === 0 && (
                <div className="card-soft" style={{ fontSize: 12.8, color: 'var(--ink-muted)' }}>
                  Esta frase no tiene una nota comentarial específica ni términos técnicos del glosario adjuntos. Si querés una explicación libre en lenguaje actual, podés usar el botón opcional de abajo.
                </div>
              )}

              {/* Optional AI Deep-Dive (only when user asks for free-form paraphrase) */}
              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11.6, color: 'var(--ink-subtle)' }}>
                    Arriba: 100% fuentes canónicas locales (0 IA). ¿Querés una explicación libre de esta frase?
                  </span>
                  <button className="btn" style={{ fontSize: 11.8 }} onClick={handleOptionalAiExplain} disabled={aiExplainLoading}>
                    <Sparkles size={12} className={aiExplainLoading ? 'spin' : ''} />
                    {aiExplainLoading ? 'Explicando…' : 'Profundizar con IA (opcional)'}
                  </button>
                </div>
                {aiExplainError && <div className="tlab-slot-error"><AlertTriangle size={12} /> {aiExplainError}</div>}
                {aiExplain && (
                  <div className="card" style={{ marginBottom: 0, background: 'var(--bg-soft)', fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                    {aiExplain}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ================= TAB 3: TRANSLATE SELECTION (OFFLINE ALIGNED FIRST!) ================= */}
          {tab === 'translate' && (
            <>
              <div className="card" style={{ marginBottom: 0 }}>
                <div style={{ fontSize: 11.2, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 8 }}>
                  Comparación Instantánea Offline de este Párrafo (MN {mn} · §{label})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.6, lineHeight: 1.54 }}>
                  {alignedPara?.pali && (
                    <div style={{ background: 'var(--bg-soft)', padding: '7px 10px', borderRadius: 8 }}>
                      <strong style={{ color: 'var(--gold)' }}>Pāli raíz:</strong> <em>{alignedPara.pali}</em>
                    </div>
                  )}
                  {alignedPara?.en && (
                    <div style={{ background: 'var(--bg-soft)', padding: '7px 10px', borderRadius: 8 }}>
                      <strong style={{ color: 'var(--accent)' }}>English (Sujato):</strong> {alignedPara.en}
                    </div>
                  )}
                  {alignedPara?.es && (
                    <div style={{ background: 'var(--bg-soft)', padding: '7px 10px', borderRadius: 8 }}>
                      <strong style={{ color: 'var(--accent)' }}>Español (Pariyatti):</strong> {alignedPara.es}
                    </div>
                  )}
                  {alignedPara?.pt && (
                    <div style={{ background: 'rgba(20,83,45,0.06)', padding: '7px 10px', borderRadius: 8 }}>
                      <strong style={{ color: 'var(--accent)' }}>Português (Traductor Local):</strong> {alignedPara.pt}
                    </div>
                  )}
                  {alignedPara?.zh && (
                    <div style={{ background: 'rgba(20,83,45,0.06)', padding: '7px 10px', borderRadius: 8 }}>
                      <strong style={{ color: 'var(--accent)' }}>繁體中文 (Traductor Local):</strong> {alignedPara.zh}
                    </div>
                  )}
                </div>
              </div>

              {/* Direct On-Demand Snippet Translation */}
              <div className="card" style={{ marginBottom: 0 }}>
                <div style={{ fontSize: 11.2, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 8 }}>
                  Traducir exactamente el fragmento seleccionado a otro idioma
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 7 }}>
                  <select
                    className="st-select"
                    value={quickTargetLang}
                    onChange={(e) => setQuickTargetLang(e.target.value)}
                  >
                    {TARGET_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>{l.label}</option>
                    ))}
                  </select>
                  <button className="btn" style={{ fontSize: 12 }} onClick={() => handleQuickSnippetTranslate(false)} disabled={snippetLoading}>
                    <RefreshCw size={12} className={snippetLoading ? 'spin' : ''} /> Traducción rápida (0 API)
                  </button>
                  <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => handleQuickSnippetTranslate(true)} disabled={snippetLoading}>
                    <Sparkles size={12} /> Traductor Local Calibrado
                  </button>
                </div>

                {snippetError && <div className="tlab-slot-error" style={{ marginTop: 8 }}><AlertTriangle size={12} /> {snippetError}</div>}
                {snippetTrans && (
                  <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 8, background: 'var(--bg-soft)', borderLeft: '3px solid var(--accent)' }}>
                    <div style={{ fontSize: 10.8, color: 'var(--ink-subtle)', marginBottom: 4 }}>{snippetMeta}</div>
                    <div style={{ fontSize: 14, lineHeight: 1.62, color: 'var(--ink)' }}>{snippetTrans}</div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
