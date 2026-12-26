import React, { useState } from 'react';
import {
  X, Sparkles, Highlighter, BookMarked, Languages, BookOpenCheck,
  MapPin, RefreshCw, ChevronDown, ChevronRight, Database, CheckCircle2
} from 'lucide-react';
import { CHANGELOG, getChangelogEntry, pickChangelogField } from '../data/changelog';
import { SUPPORTED_UI_LANGS } from '../utils/i18n';

const MODAL_COPY = {
  en: {
    contentUpdatedEyebrow: 'Content Database Updated',
    whatsNewEyebrow: 'What’s New After Updating',
    contentUpdatedTitle: 'Your encyclopedia content was updated automatically',
    close: 'Close',
    hotBundlePrefix: 'Hot Bundle',
    hotBundleFallback: 'Texts, scholarly notes, glossary entries and Atlas data were updated in the background and saved offline.',
    prevHistory: 'Previous updates history',
    footerHint: 'You can reopen this summary anytime from the version button.',
    startReading: 'Got it, start reading'
  },
  es: {
    contentUpdatedEyebrow: 'Base de Contenidos Actualizada',
    whatsNewEyebrow: 'Novedades de esta Actualización',
    contentUpdatedTitle: 'Tu enciclopedia se actualizó con nuevos contenidos',
    close: 'Cerrar',
    hotBundlePrefix: 'Paquete de contenidos',
    hotBundleFallback: 'Se actualizaron automáticamente los textos, notas, glosario y fichas del Atlas, quedando guardados para uso 100% offline.',
    prevHistory: 'Ver resumen de versiones anteriores',
    footerHint: 'Podés volver a ver estas novedades cuando quieras desde el botón de versión.',
    startReading: '¡Genial, empezar a leer!'
  },
  pt: {
    contentUpdatedEyebrow: 'Base de Conteúdos Atualizada',
    whatsNewEyebrow: 'Novidades desta Atualização',
    contentUpdatedTitle: 'Sua enciclopédia foi atualizada com novos conteúdos',
    close: 'Fechar',
    hotBundlePrefix: 'Pacote de conteúdos',
    hotBundleFallback: 'Textos, notas eruditas, glossário e dados do Atlas foram atualizados em segundo plano e salvos 100% offline.',
    prevHistory: 'Ver histórico de versões anteriores',
    footerHint: 'Você pode reabrir este resumo quando quiser pelo botão de versão.',
    startReading: 'Ótimo, começar a ler!'
  },
  zh: {
    contentUpdatedEyebrow: '資料庫內容已更新',
    whatsNewEyebrow: '本次更新亮點',
    contentUpdatedTitle: '您的百科資料庫已自動更新完成',
    close: '關閉',
    hotBundlePrefix: '熱更新內容包',
    hotBundleFallback: '經文、註釋、巴利詞典與歷史地圖資料已在背景完成更新並儲存為 100% 離線可用。',
    prevHistory: '查看過去版本更新紀錄',
    footerHint: '您隨時可點擊左下角版本按鈕重新檢視此更新摘要。',
    startReading: '太好了，開始閱讀'
  }
};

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
  contentUpdateSummary = null,
  lang = 'en',
  onChangeLang,
  onQuickAction
}) {
  const [showHistory, setShowHistory] = useState(false);

  if (!isOpen) return null;

  const ui = MODAL_COPY[lang] || MODAL_COPY.en;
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
                    {contentUpdateSummary ? ui.contentUpdatedEyebrow : ui.whatsNewEyebrow}
                  </span>
                  <span style={{ fontSize: 10.5, fontWeight: 800, padding: '1px 7px', borderRadius: 99, background: '#D4A44E', color: '#0E241B' }}>
                    v{contentUpdateSummary ? contentUpdateSummary.version : (appVersion || current.version)}
                  </span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, margin: '4px 0 0', color: '#FBF5E6', lineHeight: 1.25 }}>
                  {contentUpdateSummary
                    ? ui.contentUpdatedTitle
                    : pickChangelogField(current, 'headline', lang)}
                </h2>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              {onChangeLang && (
                <div style={{ display: 'inline-flex', background: 'rgba(0,0,0,0.28)', borderRadius: 7, padding: 2, border: '1px solid rgba(232,197,116,0.3)' }}>
                  {SUPPORTED_UI_LANGS.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => onChangeLang(l.code)}
                      style={{
                        border: 'none',
                        cursor: 'pointer',
                        padding: '2px 6px',
                        borderRadius: 5,
                        fontSize: 10.5,
                        fontWeight: 700,
                        background: lang === l.code ? '#D4A44E' : 'transparent',
                        color: lang === l.code ? '#0E241B' : '#E8DFC8'
                      }}
                    >
                      {l.short}
                    </button>
                  ))}
                </div>
              )}
              <button
                className="btn btn-ghost"
                style={{ padding: 5, color: '#F4E8CD' }}
                onClick={onClose}
                title={ui.close}
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="modal-body" style={{ gap: 11 }}>
          {contentUpdateSummary && (
            <div className="update-highlight" style={{ borderColor: 'var(--gold)', background: 'var(--bg-amber)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 13.5, color: 'var(--gold)', marginBottom: 4 }}>
                <Database size={15} />
                {ui.hotBundlePrefix} v{contentUpdateSummary.version}
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink)', lineHeight: 1.55 }}>
                {contentUpdateSummary.notes || ui.hotBundleFallback}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {current.items.map((it, idx) => (
              <div key={idx} className="whats-new-item">
                <div className="whats-new-icon">
                  <ItemIcon name={it.icon} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13.8, color: 'var(--ink)', lineHeight: 1.3 }}>
                    {pickChangelogField(it, 'title', lang)}
                  </div>
                  <p style={{ margin: '3px 0 0', fontSize: 12.6, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                    {pickChangelogField(it, 'desc', lang)}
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
                      {pickChangelogField(it, 'actionLabel', lang)} →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {olderEntries.length > 0 && (
            <div style={{ marginTop: 4, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: 12, padding: '2px 0', color: 'var(--ink-muted)' }}
                onClick={() => setShowHistory((s) => !s)}
              >
                {showHistory ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                {ui.prevHistory}
              </button>

              {showHistory && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                  {olderEntries.map((rel) => (
                    <div key={rel.version} style={{ padding: '10px 12px', borderRadius: 9, background: 'var(--bg-soft)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                        <span className="badge-mn">v{rel.version}</span>
                        <strong style={{ fontSize: 13 }}>{pickChangelogField(rel, 'headline', lang)}</strong>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.2, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                        {rel.items.map((it, i) => (
                          <li key={i} style={{ marginBottom: 3 }}>
                            <strong style={{ color: 'var(--ink)' }}>{pickChangelogField(it, 'title', lang)}:</strong>{' '}
                            {pickChangelogField(it, 'desc', lang)}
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
            {ui.footerHint}
          </span>
          <button type="button" className="btn btn-primary" style={{ fontSize: 12.5, padding: '7px 16px' }} onClick={onClose}>
            <CheckCircle2 size={14} /> {ui.startReading}
          </button>
        </div>
      </div>
    </div>
  );
}
