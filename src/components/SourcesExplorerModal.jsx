import React, { useMemo, useState } from 'react';
import {
  X, Search, Users, BookOpen, ExternalLink, ShieldCheck,
  AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Filter
} from 'lucide-react';
import { normalizeText } from '../utils/searchEngine';

const TIER_INFO = {
  1: {
    label: 'Tier 1 · Ancla Primaria',
    bg: 'rgba(20, 83, 45, 0.1)',
    fg: 'var(--accent)',
    bd: 'rgba(20, 83, 45, 0.28)'
  },
  2: {
    label: 'Tier 2 · Contraste / Especialista',
    bg: 'rgba(180, 83, 9, 0.1)',
    fg: '#92400e',
    bd: 'rgba(180, 83, 9, 0.28)'
  },
  3: {
    label: 'Tier 3 · Histórico / Cautela',
    bg: 'rgba(185, 28, 28, 0.09)',
    fg: '#991b1b',
    bd: 'rgba(185, 28, 28, 0.26)'
  }
};

const VERIFICATION_LABELS = {
  scribd_inspected_pages: { label: 'Inspeccionado pág. × pág.', tone: 'ok' },
  scribd_cataloged: { label: 'Catalogado Scribd', tone: 'neutral' },
  open_official: { label: 'Repositorio Abierto Oficial', tone: 'ok' },
  local_project: { label: 'Corpus Local App', tone: 'ok' }
};

const CATEGORY_LABELS = {
  nikaya_agama: 'Nikāya / Āgama (Suttas)',
  abhidhamma_commentary: 'Abhidhamma y Comentarios',
  dictionary_grammar: 'Diccionarios y Gramáticas',
  sanskrit_bridge: 'Puente Sánscrito / BHS',
  anthology_study: 'Antologías y Estudio',
  methodology_linguistic: 'Metodología y Lingüística'
};

export default function SourcesExplorerModal({
  isOpen,
  initialTab = 'translators', // 'translators' | 'works'
  refDb,
  onClose
}) {
  const [tab, setTab] = useState(initialTab);
  const [q, setQ] = useState('');
  const [trStatusFilter, setTrStatusFilter] = useState('all'); // 'all' | 'monastic' | 'scholar'
  const [tierFilter, setTierFilter] = useState('all'); // 'all' | '1' | '2' | '3'
  const [langFilter, setLangFilter] = useState('all');
  const [workSourceFilter, setWorkSourceFilter] = useState('all'); // 'all' | 'inspected' | 'scribd' | 'open_access' | 'local_project'
  const [expandedTr, setExpandedTr] = useState({});

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab || 'translators');
      setQ('');
      setTierFilter('all');
      setLangFilter('all');
    }
  }, [isOpen, initialTab]);

  React.useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const translators = refDb?.translators || [];
  const works = refDb?.works || [];

  const counts = useMemo(() => {
    const monastics = translators.filter((t) => t.status === 'monastic').length;
    const scholars = translators.length - monastics;
    const inspected = works.filter((w) => w.verification === 'scribd_inspected_pages').length;
    const scribd = works.filter((w) => w.access_source === 'scribd').length;
    const open = works.filter((w) => w.access_source === 'open_access').length;
    const local = works.filter((w) => w.access_source === 'local_project').length;
    return { monastics, scholars, inspected, scribd, open, local };
  }, [translators, works]);

  const workLanguages = useMemo(() => {
    return Array.from(new Set(works.map((w) => w.language).filter(Boolean))).sort();
  }, [works]);

  const filteredTranslators = useMemo(() => {
    const nq = normalizeText(q.trim());
    return translators
      .filter((t) => {
        if (trStatusFilter === 'monastic' && t.status !== 'monastic') return false;
        if (trStatusFilter === 'scholar' && t.status === 'monastic') return false;
        if (tierFilter !== 'all' && String(t.tier) !== tierFilter) return false;
        if (langFilter !== 'all') {
          const langs = (t.languages || []).join(' ').toUpperCase();
          if (!langs.includes(langFilter.toUpperCase())) return false;
        }
        if (nq) {
          const hay = normalizeText(
            `${t.name} ${t.lineage || ''} ${(t.languages || []).join(' ')} ${t.translation_philosophy || ''} ${t.best_used_for || ''} ${(t.strengths || []).join(' ')} ${Object.values(t.signature_renderings || {}).join(' ')}`
          );
          if (!hay.includes(nq)) return false;
        }
        return true;
      })
      .sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
  }, [translators, trStatusFilter, tierFilter, langFilter, q]);

  const filteredWorks = useMemo(() => {
    const nq = normalizeText(q.trim());
    return works
      .filter((w) => {
        if (workSourceFilter === 'inspected' && w.verification !== 'scribd_inspected_pages') return false;
        if (workSourceFilter === 'scribd' && w.access_source !== 'scribd') return false;
        if (workSourceFilter === 'open_access' && w.access_source !== 'open_access') return false;
        if (workSourceFilter === 'local_project' && w.access_source !== 'local_project') return false;
        if (tierFilter !== 'all' && String(w.tier) !== tierFilter) return false;
        if (langFilter !== 'all' && w.language !== langFilter) return false;
        if (nq) {
          const hay = normalizeText(`${w.title} ${w.author_display || ''} ${w.language || ''} ${w.notes || ''} ${w.category || ''}`);
          if (!hay.includes(nq)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aInsp = a.verification === 'scribd_inspected_pages' ? 0 : 1;
        const bInsp = b.verification === 'scribd_inspected_pages' ? 0 : 1;
        if (aInsp !== bInsp) return aInsp - bInsp;
        return a.tier - b.tier || (a.language || '').localeCompare(b.language || '');
      });
  }, [works, workSourceFilter, tierFilter, langFilter, q]);

  function openExternal(url) {
    if (!url || url.startsWith('file://')) return;
    if (window.theravadaAPI?.openExternal) {
      window.theravadaAPI.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(18, 16, 12, 0.58)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 1080,
          maxHeight: '90vh',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          boxShadow: '0 24px 64px rgba(0,0,0,0.32)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Modal Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-soft)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.1, textTransform: 'uppercase', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={14} /> Auditoría Abierta de Referencias del Traductor
              </div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '3px 0 4px' }}>
                Catálogo Completo: {translators.length} Traductores y {works.length} Obras Verificadas
              </h2>
              <p style={{ margin: 0, fontSize: 12.6, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                Aquí podés consultar <strong>quién es cada traductor</strong>, <strong>por qué fue seleccionado</strong>, qué fortalezas y cautelas tiene, y acceder a cada una de las <strong>{works.length} obras</strong> relevadas en Scribd, SuttaCentral y bibliotecas abiertas.
              </p>
            </div>
            <button className="btn btn-ghost" style={{ padding: 6 }} onClick={onClose} title="Cerrar (Esc)">
              <X size={18} />
            </button>
          </div>

          {/* Selection Criteria Explainer (Why these 36 & 134?) */}
          <div
            style={{
              marginTop: 10,
              padding: '9px 12px',
              borderRadius: 9,
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              fontSize: 12,
              lineHeight: 1.5,
              color: 'var(--ink-muted)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 8
            }}
          >
            <div>
              <strong style={{ color: 'var(--accent)' }}>Tier 1 · Ancla Primaria:</strong> Monjes y traductores consagrados con alta fidelidad al Pāli raíz y coherencia doctrinal (ej. Bodhi, Nandisena, Ñāṇamoli, Sujato, Ṭhānissaro, Beisert, 莊春江, Thích Minh Châu).
            </div>
            <div>
              <strong style={{ color: '#92400e' }}>Tier 2 · Contraste y Puentes:</strong> Eruditos filológicos, diccionarios Pāli/Sánscrito (Cone, Monier-Williams, Soothill–Hodous) y paralelos <em>Āgama</em> (BDK, Anālayo).
            </div>
            <div>
              <strong style={{ color: '#991b1b' }}>Tier 3 · Histórico / Cautela:</strong> Clásicos victorianos (PTS/Horner) o archivos <strong>marcados con advertencia</strong> para NO usar como autoridad (ej. traducciones automáticas en Scribd).
            </div>
          </div>

          {/* Main Tabs */}
          <div className="tlab-tabs" style={{ marginTop: 12, marginBottom: 0 }}>
            <button className={tab === 'translators' ? 'active' : ''} onClick={() => { setTab('translators'); setLangFilter('all'); }}>
              <Users size={14} /> Los {translators.length} Traductores ({counts.monastics} Monjes · {counts.scholars} Eruditos)
            </button>
            <button className={tab === 'works' ? 'active' : ''} onClick={() => { setTab('works'); setLangFilter('all'); }}>
              <BookOpen size={14} /> Las {works.length} Obras ({counts.scribd} Scribd · {counts.open} Abiertas · {counts.local} Locales)
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '11px 20px', borderBottom: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, background: 'var(--bg-card)' }}>
          <div className="global-search-box" style={{ flex: '1 1 250px', maxWidth: 420, padding: '6px 10px' }}>
            <Search size={14} color="var(--ink-subtle)" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tab === 'translators' ? 'Buscar traductor, linaje, idioma o filosofía…' : 'Buscar título, autor, nota o idioma…'}
            />
          </div>

          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            style={{ padding: '6px 9px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-soft)', color: 'var(--ink)', fontSize: 12 }}
          >
            <option value="all">Todos los Tiers</option>
            <option value="1">Tier 1 (Ancla)</option>
            <option value="2">Tier 2 (Contraste)</option>
            <option value="3">Tier 3 (Histórico / Cautela)</option>
          </select>

          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            style={{ padding: '6px 9px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-soft)', color: 'var(--ink)', fontSize: 12 }}
          >
            <option value="all">Todos los idiomas</option>
            {tab === 'translators'
              ? ['EN', 'ES', 'PT', 'ZH', 'FR', 'DE', 'IT', 'VI', 'Pāli'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))
              : workLanguages.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
          </select>

          {tab === 'translators' ? (
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `Todos (${translators.length})` },
                { id: 'monastic', label: `Monjes/Monjas (${counts.monastics})` },
                { id: 'scholar', label: `Eruditos (${counts.scholars})` }
              ].map((p) => (
                <button
                  key={p.id}
                  className="chip"
                  style={trStatusFilter === p.id ? { background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' } : {}}
                  onClick={() => setTrStatusFilter(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `Todas (${works.length})` },
                { id: 'inspected', label: `Inspeccionadas pág.×pág. (${counts.inspected})` },
                { id: 'scribd', label: `Scribd (${counts.scribd})` },
                { id: 'open_access', label: `Abiertas (${counts.open})` },
                { id: 'local_project', label: `Local App (${counts.local})` }
              ].map((p) => (
                <button
                  key={p.id}
                  className="chip"
                  style={workSourceFilter === p.id ? { background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' } : {}}
                  onClick={() => setWorkSourceFilter(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          <span style={{ marginLeft: 'auto', fontSize: 11.8, color: 'var(--ink-subtle)', fontWeight: 600 }}>
            Mostrando {tab === 'translators' ? filteredTranslators.length : filteredWorks.length}
          </span>
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {!refDb && (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--ink-muted)' }}>
              Cargando catálogo de referencias…
            </div>
          )}

          {/* TAB A: 36 TRANSLATORS */}
          {tab === 'translators' &&
            filteredTranslators.map((t) => {
              const tierStyle = TIER_INFO[t.tier] || TIER_INFO[2];
              const isExp = Boolean(expandedTr[t.id]);
              return (
                <div
                  key={t.id}
                  className="card"
                  style={{
                    marginBottom: 0,
                    padding: '13px 15px',
                    borderLeft: `4px solid ${tierStyle.fg}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                        <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 16.5, color: 'var(--accent)' }}>
                          {t.name}
                        </strong>
                        <span
                          style={{
                            fontSize: 10.2,
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: 999,
                            background: tierStyle.bg,
                            color: tierStyle.fg,
                            border: `1px solid ${tierStyle.bd}`
                          }}
                        >
                          {tierStyle.label}
                        </span>
                        <span className="tlab-tag-inline">
                          {t.status === 'monastic' ? 'Monje / Monja' : 'Erudito / Proyecto'}
                        </span>
                        {(t.languages || []).map((l) => (
                          <span key={l} style={{ fontSize: 10.5, background: 'var(--bg-soft)', padding: '1px 6px', borderRadius: 5, color: 'var(--ink-muted)' }}>
                            {l}
                          </span>
                        ))}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-subtle)', marginTop: 3 }}>
                        {t.lineage}{t.era ? ` · ${t.era}` : ''}
                      </div>
                    </div>

                    <button
                      className="btn"
                      style={{ padding: '3px 9px', fontSize: 11.5 }}
                      onClick={() => setExpandedTr((prev) => ({ ...prev, [t.id]: !prev[t.id] }))}
                    >
                      {isExp ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      {isExp ? 'Ocultar detalle' : 'Fortalezas, cautelas y léxico'}
                    </button>
                  </div>

                  {t.best_used_for && (
                    <div style={{ fontSize: 12.8, color: 'var(--ink)', marginTop: 7, lineHeight: 1.5 }}>
                      <strong style={{ color: 'var(--accent)' }}>Por qué está incluido:</strong> {t.best_used_for}
                    </div>
                  )}
                  {t.translation_philosophy && (
                    <div style={{ fontSize: 12.4, color: 'var(--ink-muted)', marginTop: 4, lineHeight: 1.5 }}>
                      <strong>Enfoque de traducción:</strong> {t.translation_philosophy}
                    </div>
                  )}

                  {isExp && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed var(--border)', display: 'flex', flexDirection: 'column', gap: 9 }}>
                      <div className="grid-2" style={{ gap: 10 }}>
                        {t.strengths?.length > 0 && (
                          <div style={{ background: 'var(--bg-soft)', padding: '8px 10px', borderRadius: 8, fontSize: 12.2 }}>
                            <strong style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                              <CheckCircle2 size={13} /> Fortalezas
                            </strong>
                            <ul style={{ margin: 0, paddingLeft: 16, lineHeight: 1.5, color: 'var(--ink-muted)' }}>
                              {t.strengths.map((s, i) => <li key={i}>{s}</li>)}
                            </ul>
                          </div>
                        )}
                        {t.cautions_and_biases?.length > 0 && (
                          <div style={{ background: 'rgba(180,83,9,0.06)', padding: '8px 10px', borderRadius: 8, fontSize: 12.2 }}>
                            <strong style={{ color: '#92400e', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                              <AlertTriangle size={13} /> Cautelas / Matices
                            </strong>
                            <ul style={{ margin: 0, paddingLeft: 16, lineHeight: 1.5, color: 'var(--ink-muted)' }}>
                              {t.cautions_and_biases.map((c, i) => <li key={i}>{c}</li>)}
                            </ul>
                          </div>
                        )}
                      </div>

                      {t.signature_renderings && Object.keys(t.signature_renderings).length > 0 && (
                        <div style={{ background: 'var(--bg-soft)', padding: '8px 10px', borderRadius: 8, fontSize: 12 }}>
                          <strong style={{ color: 'var(--gold)', display: 'block', marginBottom: 4 }}>
                            Traducciones características de este maestro:
                          </strong>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {Object.entries(t.signature_renderings).map(([k, v]) => (
                              <span key={k} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, padding: '2px 7px' }}>
                                <em>{k}</em> → <strong>{v}</strong>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

          {/* TAB B: 134 WORKS */}
          {tab === 'works' &&
            filteredWorks.map((w, idx) => {
              const tierStyle = TIER_INFO[w.tier] || TIER_INFO[2];
              const ver = VERIFICATION_LABELS[w.verification] || { label: w.verification || 'Verificado', tone: 'neutral' };
              const hasWebUrl = w.url && !w.url.startsWith('file://');
              return (
                <div
                  key={w.id || idx}
                  className="card"
                  style={{
                    marginBottom: 0,
                    padding: '11px 14px',
                    borderLeft: `4px solid ${tierStyle.fg}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '1px 6px',
                            borderRadius: 999,
                            background: tierStyle.bg,
                            color: tierStyle.fg,
                            border: `1px solid ${tierStyle.bd}`
                          }}
                        >
                          Tier {w.tier}
                        </span>
                        <span className="tlab-tag-inline">{w.language}</span>
                        <span
                          style={{
                            fontSize: 10.2,
                            padding: '1px 6px',
                            borderRadius: 5,
                            background: ver.tone === 'ok' ? 'rgba(20,83,45,0.1)' : 'var(--bg-soft)',
                            color: ver.tone === 'ok' ? 'var(--accent)' : 'var(--ink-muted)',
                            fontWeight: ver.tone === 'ok' ? 700 : 500
                          }}
                        >
                          {ver.label}
                        </span>
                        {w.category && (
                          <span style={{ fontSize: 10.5, color: 'var(--ink-subtle)' }}>
                            {CATEGORY_LABELS[w.category] || w.category}
                          </span>
                        )}
                        {w.pages && (
                          <span style={{ fontSize: 10.5, color: 'var(--ink-subtle)' }}>· {w.pages} pp.</span>
                        )}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)', lineHeight: 1.4 }}>
                        {w.title}
                      </div>
                      <div style={{ fontSize: 12.2, color: 'var(--accent)', marginTop: 2 }}>
                        {w.author_display}
                      </div>
                      {w.notes && (
                        <div style={{ fontSize: 12.2, color: 'var(--ink-muted)', marginTop: 4, lineHeight: 1.48 }}>
                          {w.notes}
                        </div>
                      )}
                    </div>

                    {hasWebUrl && (
                      <button
                        className="btn"
                        style={{ padding: '4px 9px', fontSize: 11.5, flexShrink: 0 }}
                        onClick={() => openExternal(w.url)}
                      >
                        <ExternalLink size={12} /> {w.access_source === 'scribd' ? 'Scribd' : 'Abrir'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
