import React, { useMemo, useState } from 'react';
import {
  Search, BookA, BookOpen, AlertTriangle, Languages, Sparkles,
  ChevronDown, ChevronUp, ShieldCheck, Globe, Compass, ScrollText
} from 'lucide-react';
import { normalizeText } from '../utils/searchEngine';
import { t, getGlossaryDefForLang } from '../utils/i18n';

const ALPHA_GROUPS = [
  { id: 'all', label: 'Todos' },
  { id: 'a', label: 'A–Ā', rx: /^[a]/ },
  { id: 'bc', label: 'B–C', rx: /^[bc]/ },
  { id: 'd', label: 'D', rx: /^[d]/ },
  { id: 'ei', label: 'E–I', rx: /^[ei]/ },
  { id: 'jk', label: 'J–K', rx: /^[jk]/ },
  { id: 'lm', label: 'L–M', rx: /^[lm]/ },
  { id: 'n', label: 'N–Ñ', rx: /^[n]/ },
  { id: 'op', label: 'O–P', rx: /^[op]/ },
  { id: 'rs', label: 'R–S', rx: /^[rs]/ },
  { id: 'tu', label: 'T–U', rx: /^[tu]/ },
  { id: 'vy', label: 'V–Y', rx: /^[vyhz]/ }
];

// Renders simple inline **bold** and *italic* cleanly without raw markdown stars
function renderStyledText(str) {
  if (!str) return null;
  const parts = String(str).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) {
      return <strong key={i}>{p.slice(2, -2)}</strong>;
    }
    if (p.startsWith('*') && p.endsWith('*')) {
      return <em key={i}>{p.slice(1, -1)}</em>;
    }
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
}

function entryMatchesQuery(g, nq, rawQ) {
  if (!nq && !rawQ) return true;
  if (normalizeText(g.term).includes(nq)) return true;
  if (normalizeText(g.def).includes(nq)) return true;
  if (g.sanskrit && normalizeText(g.sanskrit).includes(nq)) return true;
  if (g.category && normalizeText(g.category).includes(nq)) return true;
  if (g.context && normalizeText(g.context).includes(nq)) return true;
  if (g.etymology && normalizeText(g.etymology).includes(nq)) return true;
  if (g.translations) {
    const tr = g.translations;
    const pool = [
      tr.es?.nandisena, tr.es?.romero, tr.es?.bosque,
      tr.en?.bodhi, tr.en?.sujato, tr.en?.nanamoli, tr.en?.thanissaro,
      tr.pt, tr.fr, tr.de, tr.it, tr.zh?.pinyin
    ].filter(Boolean).join(' ');
    if (nq && normalizeText(pool).includes(nq)) return true;
    const cjk = `${tr.zh?.trad || ''} ${tr.zh?.simp || ''}`;
    if (rawQ && cjk.includes(rawQ)) return true;
  }
  return false;
}

export default function GlossaryView({
  lang = 'en',
  glossary = [],
  refDb = null,
  onSearchTerm,
  onOpenSutta,
  onOpenTranslateLab
}) {
  const [subTab, setSubTab] = useState('terms'); // 'terms' | 'formulas' | 'sanskrit'
  const [q, setQ] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'enriched' | 'critical' | 'examples'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [alphaFilter, setAlphaFilter] = useState('all');
  const [expandedKey, setExpandedKey] = useState(null);
  const [expandAllEnriched, setExpandAllEnriched] = useState(false);

  const stats = useMemo(() => {
    let enriched = 0;
    let critical = 0;
    let withExamples = 0;
    let withSanskrit = 0;
    const catCounts = {};
    for (const g of glossary) {
      if (g.enriched) enriched += 1;
      if (g.ambiguity === 'CRÍTICO') critical += 1;
      if (g.examples && g.examples.length > 0) withExamples += 1;
      if (g.sanskrit) withSanskrit += 1;
      const cat = g.category || 'Vocabulario Textual del MN';
      catCounts[cat] = (catCounts[cat] || 0) + 1;
    }
    return { total: glossary.length, enriched, critical, withExamples, withSanskrit, catCounts };
  }, [glossary]);

  const categories = useMemo(() => {
    return Object.entries(stats.catCounts).sort((a, b) => {
      if (a[0] === 'Vocabulario Textual del MN') return 1;
      if (b[0] === 'Vocabulario Textual del MN') return -1;
      return a[0].localeCompare(b[0], 'es');
    });
  }, [stats.catCounts]);

  const filtered = useMemo(() => {
    const rawQ = q.trim();
    const nq = normalizeText(rawQ);
    const alphaObj = ALPHA_GROUPS.find((a) => a.id === alphaFilter);

    const list = glossary.filter((g) => {
      if (filterMode === 'enriched' && !g.enriched) return false;
      if (filterMode === 'critical' && g.ambiguity !== 'CRÍTICO') return false;
      if (filterMode === 'examples' && !(g.examples && g.examples.length > 0)) return false;
      if (categoryFilter !== 'all' && (g.category || 'Vocabulario Textual del MN') !== categoryFilter) return false;
      if (alphaObj?.rx) {
        const first = normalizeText(g.term).replace(/^[^a-z]+/, '');
        if (!alphaObj.rx.test(first)) return false;
      }
      if (rawQ && !entryMatchesQuery(g, nq, rawQ)) return false;
      return true;
    });

    // If user is actively searching, prioritize exact Pāli/Skt matches & critical doctrinal terms first
    if (rawQ) {
      return [...list].sort((a, b) => {
        const aExact = normalizeText(a.term) === nq || normalizeText(a.sanskrit || '') === nq ? 0 : 1;
        const bExact = normalizeText(b.term) === nq || normalizeText(b.sanskrit || '') === nq ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        const aEn = a.enriched ? 0 : 1;
        const bEn = b.enriched ? 0 : 1;
        if (aEn !== bEn) return aEn - bEn;
        return normalizeText(a.term).localeCompare(normalizeText(b.term));
      });
    }
    return list;
  }, [glossary, q, filterMode, categoryFilter, alphaFilter]);

  const stockFormulas = refDb?.stockFormulas || [];
  const phoneticLaws = refDb?.paliSanskritBridge?.phonetic_laws || [];

  return (
    <div className="content-scroll">
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        {/* Header Hero */}
        <div className="sutta-hero" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 740 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <BookA size={14} /> {t(lang, 'glossKicker')}
              </div>
              <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, margin: '5px 0 6px' }}>
                {t(lang, 'glossTitle')}
              </h1>
              <p style={{ margin: 0, fontSize: 13.4, color: 'var(--ink-muted)', lineHeight: 1.56 }}>
                {t(lang, 'glossSub')}
              </p>
            </div>
            {onOpenTranslateLab && (
              <button className="btn btn-primary" onClick={() => onOpenTranslateLab()}>
                <Languages size={14} /> {t(lang, 'glossOpenLab')}
              </button>
            )}
          </div>

          {/* Transparent Data Counter Bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            <span className="badge-mn">{stats.total} términos Pāli limpios</span>
            <span className="badge-gold">{stats.enriched} fichas multilingües (7 idiomas + Sánscrito)</span>
            <span className="badge-mn" style={{ background: 'rgba(185, 28, 28, 0.1)', color: '#991b1b', borderColor: 'rgba(185, 28, 28, 0.25)' }}>
              {stats.critical} términos de riesgo crítico
            </span>
            <span className="badge-mn">{stats.withExamples} con citas reales del MN ({Math.round((stats.withExamples / Math.max(1, stats.total)) * 100)}%)</span>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="tlab-tabs" style={{ marginBottom: 14 }}>
          <button className={subTab === 'terms' ? 'active' : ''} onClick={() => setSubTab('terms')}>
            <BookA size={14} /> {t(lang, 'glossTabDict')} ({stats.total})
          </button>
          <button className={subTab === 'formulas' ? 'active' : ''} onClick={() => setSubTab('formulas')}>
            <ScrollText size={14} /> {t(lang, 'glossTabFormulas')} ({stockFormulas.length || 12})
          </button>
          <button className={subTab === 'sanskrit' ? 'active' : ''} onClick={() => setSubTab('sanskrit')}>
            <Globe size={14} /> {t(lang, 'glossTabSanskrit')} ({phoneticLaws.length || 15})
          </button>
        </div>

        {/* ================= SUB-TAB 1: ENRICHED DICTIONARY ================= */}
        {subTab === 'terms' && (
          <>
            {/* Search & Quick Filters */}
            <div className="card" style={{ padding: '14px 16px', marginBottom: 14 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div className="global-search-box" style={{ flex: '1 1 320px', maxWidth: 520, padding: '8px 12px' }}>
                  <Search size={15} color="var(--ink-subtle)" />
                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={t(lang, 'glossSearchPh')}
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 9,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-card)',
                    color: 'var(--ink)',
                    fontSize: 12.5
                  }}
                >
                  <option value="all">Todas las categorías ({stats.total})</option>
                  {categories.map(([cat, count]) => (
                    <option key={cat} value={cat}>
                      {cat} ({count})
                    </option>
                  ))}
                </select>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.2, color: 'var(--ink-muted)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={expandAllEnriched}
                    onChange={(e) => setExpandAllEnriched(e.target.checked)}
                  />
                  Mostrar fichas desplegadas
                </label>
              </div>

              {/* Filter Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {[
                  { id: 'all', label: `${t(lang, 'glossAll')} (${stats.total})` },
                  { id: 'enriched', label: `${t(lang, 'glossEnriched')} (${stats.enriched})` },
                  { id: 'critical', label: `${t(lang, 'glossCritical')} (${stats.critical})` },
                  { id: 'examples', label: `${t(lang, 'glossWithExamples')} (${stats.withExamples})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    className={`chip ${filterMode === f.id ? 'active' : ''}`}
                    style={filterMode === f.id ? { background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' } : {}}
                    onClick={() => setFilterMode(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Alphabetical Strip */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {ALPHA_GROUPS.map((ag) => (
                    <button
                      key={ag.id}
                      onClick={() => setAlphaFilter(ag.id)}
                      style={{
                        padding: '3px 8px',
                        borderRadius: 6,
                        border: '1px solid var(--border)',
                        fontSize: 11.5,
                        cursor: 'pointer',
                        background: alphaFilter === ag.id ? 'var(--accent)' : 'var(--bg-soft)',
                        color: alphaFilter === ag.id ? '#fff' : 'var(--ink-muted)',
                        fontWeight: alphaFilter === ag.id ? 700 : 500
                      }}
                    >
                      {ag.label}
                    </button>
                  ))}
                </div>
                <span style={{ fontSize: 12, color: 'var(--ink-subtle)', fontWeight: 600 }}>
                  Mostrando {filtered.length} de {stats.total} términos
                </span>
              </div>
            </div>

            {/* Glossary Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map((g, idx) => {
                const key = `${g.term}-${idx}`;
                const isExpanded = expandAllEnriched ? Boolean(g.enriched || g.examples?.length) : expandedKey === key;
                const hasDeep = Boolean(g.enriched || (g.examples && g.examples.length > 0));
                const riskColor =
                  g.ambiguity === 'CRÍTICO'
                    ? { bg: 'rgba(185, 28, 28, 0.1)', fg: '#991b1b', bd: 'rgba(185, 28, 28, 0.25)' }
                    : g.ambiguity === 'ALTO'
                    ? { bg: 'rgba(180, 83, 9, 0.12)', fg: '#92400e', bd: 'rgba(180, 83, 9, 0.28)' }
                    : { bg: 'rgba(20, 83, 45, 0.09)', fg: 'var(--accent)', bd: 'rgba(20, 83, 45, 0.22)' };

                return (
                  <div
                    key={key}
                    className="card"
                    style={{
                      marginBottom: 0,
                      padding: '13px 16px',
                      borderLeft: g.ambiguity === 'CRÍTICO'
                        ? '4px solid #b91c1c'
                        : g.enriched
                        ? '4px solid var(--accent)'
                        : '3px solid var(--border)'
                    }}
                  >
                    {/* Top Row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 700, color: 'var(--accent)' }}>
                          <BookA size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
                          {g.term}
                        </span>
                        {g.sanskrit && (
                          <span className="tlab-skt-badge" title="Equivalente exacto en Sánscrito (IAST)">
                            Skt: {g.sanskrit}
                          </span>
                        )}
                        {g.ambiguity && (
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              padding: '2px 7px',
                              borderRadius: 999,
                              background: riskColor.bg,
                              color: riskColor.fg,
                              border: `1px solid ${riskColor.bd}`,
                              letterSpacing: 0.4
                            }}
                          >
                            {g.ambiguity}
                          </span>
                        )}
                        {g.category && (
                          <span style={{ fontSize: 11, color: 'var(--ink-subtle)', background: 'var(--bg-soft)', padding: '2px 7px', borderRadius: 6 }}>
                            {g.category}
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {hasDeep && (
                          <button
                            className={`btn ${isExpanded ? 'btn-primary' : ''}`}
                            style={{ padding: '4px 9px', fontSize: 11.5 }}
                            onClick={() => setExpandedKey(isExpanded ? null : key)}
                          >
                            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                            {isExpanded
                              ? 'Ocultar ficha'
                              : g.enriched
                              ? 'Ver 7 idiomas y ejemplos'
                              : `Ver ejemplo (${g.examples?.length || 0})`}
                          </button>
                        )}
                        <button
                          className="btn"
                          style={{ padding: '4px 9px', fontSize: 11.5 }}
                          onClick={() => onSearchTerm(g.term.split('/')[0].trim())}
                        >
                          <Search size={12} /> Ver pasajes
                        </button>
                      </div>
                    </div>

                    {/* Base Definition (localized automatically for EN / ES / PT / ZH!) */}
                    <div style={{ fontSize: 13.8, color: 'var(--ink)', marginTop: 6, lineHeight: 1.52 }}>
                      {getGlossaryDefForLang(g, lang)}
                    </div>

                    {/* Quick Preview Strip when Collapsed */}
                    {!isExpanded && (g.enriched || g.examples?.length > 0) && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 8, fontSize: 11.8, color: 'var(--ink-muted)' }}>
                        {g.translations?.en?.bodhi && (
                          <span><strong>EN (Bodhi):</strong> {g.translations.en.bodhi.split('/')[0].trim()}</span>
                        )}
                        {g.translations?.zh?.trad && (
                          <span><strong>ZH:</strong> {g.translations.zh.trad.split('/')[0].trim()} {g.translations.zh.pinyin ? `(${g.translations.zh.pinyin.split('/')[0].trim()})` : ''}</span>
                        )}
                        {g.translations?.pt && (
                          <span><strong>PT:</strong> {g.translations.pt.split('(')[0].split('/')[0].trim()}</span>
                        )}
                        {g.examples?.[0] && (
                          <button
                            type="button"
                            onClick={() => onOpenSutta?.(g.examples[0].mn)}
                            style={{
                              border: 'none',
                              background: 'var(--bg-soft)',
                              color: 'var(--accent)',
                              borderRadius: 6,
                              padding: '2px 7px',
                              fontSize: 11.2,
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                            title={`Abrir MN ${g.examples[0].mn} — ${g.examples[0].sutta}`}
                          >
                            📖 Ejemplo: MN {g.examples[0].mn}{g.examples[0].sec ? `.§${g.examples[0].sec}` : ''}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Expanded Deep Encyclopedia Ficha */}
                    {isExpanded && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed var(--border)', display: 'flex', flexDirection: 'column', gap: 11 }}>
                        {/* Etymology & Nuances */}
                        {(g.etymology || g.context) && (
                          <div className="grid-2" style={{ gap: 10 }}>
                            {g.etymology && (
                              <div style={{ background: 'var(--bg-soft)', padding: '9px 11px', borderRadius: 9, fontSize: 12.6, lineHeight: 1.52 }}>
                                <div style={{ fontSize: 10.8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--gold)', marginBottom: 3 }}>
                                  Raíz Etimológica
                                </div>
                                <div style={{ color: 'var(--ink)' }}>{renderStyledText(g.etymology)}</div>
                              </div>
                            )}
                            {g.context && (
                              <div style={{ background: 'var(--bg-soft)', padding: '9px 11px', borderRadius: 9, fontSize: 12.6, lineHeight: 1.52 }}>
                                <div style={{ fontSize: 10.8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--accent)', marginBottom: 3 }}>
                                  Matices Doctrinales y Contextos
                                </div>
                                <div style={{ color: 'var(--ink)' }}>{renderStyledText(g.context)}</div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Translation / AI Trap Alert */}
                        {g.trap && (
                          <div
                            style={{
                              background: 'rgba(180, 83, 9, 0.08)',
                              border: '1px solid rgba(180, 83, 9, 0.25)',
                              borderRadius: 9,
                              padding: '9px 12px',
                              fontSize: 12.5,
                              lineHeight: 1.5,
                              color: 'var(--ink)',
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: 8
                            }}
                          >
                            <AlertTriangle size={15} color="#b45309" style={{ flexShrink: 0, marginTop: 2 }} />
                            <div>
                              <strong style={{ color: '#92400e' }}>Cuidado al traducir / Trampa frecuente: </strong>
                              {renderStyledText(g.trap)}
                            </div>
                          </div>
                        )}

                        {/* 7-Language Master Comparison Matrix */}
                        {g.translations && (
                          <div style={{ background: 'var(--bg-soft)', borderRadius: 10, padding: '10px 12px' }}>
                            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--accent)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <Languages size={13} /> Cómo traducen este término los grandes maestros (7 Idiomas)
                            </div>
                            <div className="grid-2" style={{ gap: 8, fontSize: 12.3, lineHeight: 1.48 }}>
                              <div>
                                <div><strong>ES · Bhikkhu Nandisena:</strong> {g.translations.es?.nandisena || '—'}</div>
                                <div><strong>ES · Romero / Bodhi:</strong> {g.translations.es?.romero || '—'}</div>
                                {g.translations.es?.bosque && (
                                  <div><strong>ES · Bosque Theravāda:</strong> {g.translations.es.bosque}</div>
                                )}
                                <div style={{ marginTop: 4 }}><strong>EN · Bhikkhu Bodhi:</strong> {g.translations.en?.bodhi || '—'}</div>
                                <div><strong>EN · Bhikkhu Sujato:</strong> {g.translations.en?.sujato || '—'}</div>
                                {g.translations.en?.nanamoli && (
                                  <div><strong>EN · Bhikkhu Ñāṇamoli:</strong> {g.translations.en.nanamoli}</div>
                                )}
                                {g.translations.en?.thanissaro && (
                                  <div><strong>EN · Ven. Ṭhānissaro:</strong> {g.translations.en.thanissaro}</div>
                                )}
                              </div>
                              <div>
                                <div><strong>PT · Portugués (Beisert):</strong> {g.translations.pt || '—'}</div>
                                <div>
                                  <strong>ZH · Chino Trad./Simp.:</strong> {g.translations.zh?.trad || '—'}
                                  {g.translations.zh?.simp && g.translations.zh.simp !== g.translations.zh.trad ? ` / ${g.translations.zh.simp}` : ''}
                                  {g.translations.zh?.pinyin ? ` (${g.translations.zh.pinyin})` : ''}
                                </div>
                                <div><strong>FR · Francés:</strong> {g.translations.fr || '—'}</div>
                                <div><strong>DE · Alemán:</strong> {g.translations.de || '—'}</div>
                                <div><strong>IT · Italiano:</strong> {g.translations.it || '—'}</div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Real Examples from the Majjhima Nikāya */}
                        {g.examples && g.examples.length > 0 && (
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--gold)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                              <BookOpen size={13} /> Ejemplos reales en el Majjhima Nikāya ({g.examples.length})
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                              {g.examples.map((ex, eIdx) => (
                                <div
                                  key={`${ex.mn}-${ex.sec}-${eIdx}`}
                                  style={{
                                    border: '1px solid var(--border)',
                                    borderRadius: 9,
                                    padding: '9px 12px',
                                    background: 'var(--bg-card)'
                                  }}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>
                                      MN {ex.mn}{ex.sec ? `.§${ex.sec}` : ''} — {ex.sutta} <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>({ex.suttaEs})</span>
                                    </span>
                                    {onOpenSutta && (
                                      <button
                                        className="btn"
                                        style={{ padding: '2px 8px', fontSize: 11 }}
                                        onClick={() => onOpenSutta(ex.mn)}
                                      >
                                        <BookOpen size={11} /> Abrir MN {ex.mn}
                                      </button>
                                    )}
                                  </div>
                                  {ex.pali && (
                                    <div style={{ fontSize: 12.2, fontStyle: 'italic', color: 'var(--ink-muted)', marginBottom: 4, lineHeight: 1.48 }}>
                                      «{ex.pali}»
                                    </div>
                                  )}
                                  {ex.es && (
                                    <div style={{ fontSize: 12.8, color: 'var(--ink)', lineHeight: 1.5 }}>
                                      «{ex.es}»
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {filtered.length === 0 && (
                <div className="card" style={{ textAlign: 'center', padding: 28, color: 'var(--ink-muted)' }}>
                  No se encontraron términos que coincidan con «{q}». Probá buscar sin tildes, por equivalente Sánscrito (ej. <em>sūtra, dharma, smṛti</em>) o quitando los filtros activos.
                </div>
              )}
            </div>
          </>
        )}

        {/* ================= SUB-TAB 2: 12 CANONICAL STOCK FORMULAS ================= */}
        {subTab === 'formulas' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div className="card" style={{ borderLeft: '4px solid var(--gold)', marginBottom: 2 }}>
              <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>
                ¿Por qué son tan importantes las Fórmulas Canónicas Fijas?
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.56 }}>
                En el Canon Pāli estas 12 frases se repiten de forma idéntica a lo largo de cientos de discursos. Los traductores automáticos suelen traducirlas de modo distinto en cada párrafo (por ejemplo, rompiendo <em>Evaṃ me sutaṃ</em> o <em>Imasmiṃ sati idaṃ hoti</em>). Aquí tenés la referencia unificada en Pāli, Sánscrito y 7 idiomas.
              </p>
            </div>

            {stockFormulas.map((f) => (
              <div key={f.id} className="card" style={{ padding: '14px 16px', marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                  <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 16.5, color: 'var(--accent)' }}>{f.name}</strong>
                  {f.sanskrit && <span className="tlab-skt-badge">Skt: {f.sanskrit}</span>}
                </div>
                <div style={{ fontStyle: 'italic', fontSize: 13.4, color: 'var(--ink)', background: 'var(--bg-soft)', padding: '7px 10px', borderRadius: 8, marginBottom: 9 }}>
                  <strong>Pāli:</strong> {f.pali}
                </div>
                <div className="grid-2" style={{ gap: 7, fontSize: 12.6, lineHeight: 1.48 }}>
                  <div><strong>ES:</strong> {f.es}</div>
                  <div><strong>EN:</strong> {f.en}</div>
                  <div><strong>PT:</strong> {f.pt}</div>
                  <div><strong>ZH:</strong> {f.zh}</div>
                  <div><strong>FR:</strong> {f.fr}</div>
                  <div><strong>DE:</strong> {f.de}</div>
                  {f.it && <div><strong>IT:</strong> {f.it}</div>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= SUB-TAB 3: 15 PALI <-> SANSKRIT LAWS ================= */}
        {subTab === 'sanskrit' && (
          <div className="card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <ShieldCheck size={18} color="var(--accent)" />
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, margin: 0 }}>
                Puente Fonético Pāli ↔ Sánscrito (sutta ↔ sūtra · Nikāya ↔ Āgama)
              </h2>
            </div>
            <p style={{ fontSize: 13.2, color: 'var(--ink-muted)', lineHeight: 1.58, marginBottom: 10 }}>
              {refDb?.paliSanskritBridge?.why_it_matters ||
                'Muchas tradiciones y diccionarios en chino, japonés, coreano, tibetano o estudios académicos usan el Sánscrito como lengua de referencia (sūtra, dharma, nirvāṇa, smṛti) en vez del Pāli (sutta, dhamma, nibbāna, sati). Conocer estas 15 correspondencias regulares permite cruzar fuentes sin perder rigor.'}
            </p>
            {refDb?.paliSanskritBridge?.editorial_rule && (
              <div className="tlab-reg-note" style={{ marginBottom: 14 }}>
                <strong>Regla editorial:</strong> {refDb.paliSanskritBridge.editorial_rule}
              </div>
            )}

            <table className="tlab-table">
              <thead>
                <tr>
                  <th>Patrón Pāli</th>
                  <th>Patrón Sánscrito</th>
                  <th>Ejemplos Canónicos</th>
                </tr>
              </thead>
              <tbody>
                {phoneticLaws.map((law, i) => (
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
      </div>
    </div>
  );
}
