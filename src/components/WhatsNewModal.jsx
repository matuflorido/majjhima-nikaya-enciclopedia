import React, { useState } from 'react';
import {
  X, Sparkles, Highlighter, BookMarked, Languages, BookOpenCheck,
  MapPin, RefreshCw, ChevronDown, ChevronRight, Database, CheckCircle2
} from 'lucide-react';
import { CHANGELOG, getChangelogEntry } from '../data/changelog';

function ItemIcon({ name }) {
  const props = { size: 17, color: 'var(--accent)' };
  switch (name) {
    case 'highlighter': return <Highlighter {...props} color="var(--gold)" />;
    case 'notebook': return <BookMarked {...props} />;
    case 'languages': return <Languages {...props} />;
    case 'masters': return <BookOpenCheck {...props} color="var(--gold)" />;
    case 'map': return <MapPin {...props} />;
    case 'update': return <RefreshCw {...props} />;
    case 'database': return <Database {...props} color="var(--gold)" />;
    default: return <Sparkles {...props} color="var(--gold)" />;
  }
}

export default function WhatsNewModal({
  isOpen,
  onClose,
  appVersion,
  contentUpdateSummary = null, // Optional { version, notes } when triggered by hot content update
  lang = 'es',
  onQuickAction // (action) => void
}) {
  const [showHistory, setShowHistory] = useState(false);

  if (!isOpen) return null;

  const current = getChangelogEntry(appVersion);
  const olderEntries = CHANGELOG.filter((c) => c.version !== current.version);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card whats-new-card" onClick={(e) => e.stopPropagation()}>
        {/* Editorial Green & Gold Banner Header */}
        <div className="whats-new-hero">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src="./illustrations/app_icon.jpg"
                alt="Dhammacakka"
                style={{ width: 46, height: 46, borderRadius: 11, border: '1.5px solid rgba(218,174,84,0.7)', flexShrink: 0 }}
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 1.1, textTransform: 'uppercase', color: '#E8C574' }}>
                    {contentUpdateSummary
                      ? (lang === 'en' ? 'Content Database Updated' : 'Base de Contenidos Actualizada')
                      : (lang === 'en' ? 'What’s New After Updating' : 'Novedades de esta Actualización')}
                  </span>
                  <span style={{ fontSize: 10.5, fontWeight: 800, padding: '1px 7px', borderRadius: 99, background: '#D4A44E', color: '#0E241B' }}>
                    v{contentUpdateSummary ? contentUpdateSummary.version : (appVersion || current.version)}
                  </span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 21, margin: '4px 0 0', color: '#FBF5E6', lineHeight: 1.25 }}>
                  {contentUpdateSummary
                    ? (lang === 'en' ? 'Your encyclopedia content was updated automatically' : 'Tu enciclopedia se actualizó con nuevos contenidos')
                    : (lang === 'en' ? current.headlineEn : current.headlineEs)}
                </h2>
              </div>
            </div>
            <button
              className="btn btn-ghost"
              style={{ padding: 5, color: '#F4E8CD' }}
              onClick={onClose}
              title={lang === 'en' ? 'Close' : 'Cerrar'}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body" style={{ gap: 11 }}>
          {/* If triggered by a live hot content update, highlight the remote notes first */}
          {contentUpdateSummary && (
            <div className="update-highlight" style={{ borderColor: 'var(--gold)', background: 'var(--bg-amber)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 13.5, color: 'var(--gold)', marginBottom: 4 }}>
                <Database size={15} />
                {lang === 'en' ? `Hot Bundle v${contentUpdateSummary.version}` : `Paquete de contenidos v${contentUpdateSummary.version}`}
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink)', lineHeight: 1.55 }}>
                {contentUpdateSummary.notes || (lang === 'en'
                  ? 'Texts, scholarly notes, glossary entries and Atlas data were updated in the background and saved offline.'
                  : 'Se actualizaron automáticamente los textos, notas, glosario y fichas del Atlas, quedando guardados para uso 100% offline.')}
              </div>
            </div>
          )}

          {/* Feature Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {current.items.map((it, idx) => (
              <div key={idx} className="whats-new-item">
                <div className="whats-new-icon">
                  <ItemIcon name={it.icon} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13.8, color: 'var(--ink)', lineHeight: 1.3 }}>
                    {lang === 'en' ? it.titleEn : it.titleEs}
                  </div>
                  <p style={{ margin: '3px 0 0', fontSize: 12.6, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                    {lang === 'en' ? it.descEn : it.descEs}
                  </p>
                  {it.action && onQuickAction && (
                    <button
                      type="button"
                      className="btn"
                      style={{ marginTop: 7, padding: '3px 9px', fontSize: 11.3 }}
                      onClick={() => {
                        onClose();
                        onQuickAction(it.action);
                      }}
                    >
                      {lang === 'en' ? it.actionLabelEn : it.actionLabelEs} →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Collapsible Previous Releases History */}
          {olderEntries.length > 0 && (
            <div style={{ marginTop: 4, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: 12, padding: '2px 0', color: 'var(--ink-muted)' }}
                onClick={() => setShowHistory((s) => !s)}
              >
                {showHistory ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                {lang === 'en' ? 'Previous updates history' : 'Ver resumen de versiones anteriores'}
              </button>

              {showHistory && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                  {olderEntries.map((rel) => (
                    <div key={rel.version} style={{ padding: '10px 12px', borderRadius: 9, background: 'var(--bg-soft)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                        <span className="badge-mn">v{rel.version}</span>
                        <strong style={{ fontSize: 13 }}>{lang === 'en' ? rel.headlineEn : rel.headlineEs}</strong>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.2, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                        {rel.items.map((it, i) => (
                          <li key={i} style={{ marginBottom: 3 }}>
                            <strong style={{ color: 'var(--ink)' }}>{lang === 'en' ? it.titleEn : it.titleEs}:</strong>{' '}
                            {lang === 'en' ? it.descEn : it.descEs}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <span style={{ fontSize: 11.5, color: 'var(--ink-subtle)' }}>
            {lang === 'en'
              ? 'You can reopen this summary anytime from the version button.'
              : 'Podés volver a ver estas novedades cuando quieras desde el botón de versión.'}
          </span>
          <button type="button" className="btn btn-primary" style={{ fontSize: 12.5, padding: '7px 16px' }} onClick={onClose}>
            <CheckCircle2 size={14} /> {lang === 'en' ? 'Got it, start reading' : '¡Genial, empezar a leer!'}
          </button>
        </div>
      </div>
    </div>
  );
}
