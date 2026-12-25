import React, { useState } from 'react';
import {
  X, RefreshCw, Download, CheckCircle2, Sparkles, Database,
  ExternalLink, RotateCcw, CloudDownload, Play, Settings2, AlertCircle
} from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UpdateModal({
  isOpen,
  onClose,
  updaterInfo,
  checkResult,
  checking,
  applyingContent,
  statusMsg,
  datasetCounts,
  onCheckNow,
  onApplyContent,
  onClearContentCache,
  onSaveManifestUrl,
  onReplaySplash
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [customUrl, setCustomUrl] = useState(updaterInfo?.customManifestUrl || '');

  if (!isOpen) return null;

  const appUpdate = checkResult?.appUpdate;
  const contentUpdate = checkResult?.contentUpdate;

  const openUrl = (url) => {
    if (!url) return;
    if (window.theravadaAPI?.openExternal) {
      window.theravadaAPI.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--gold)' }}>
              Centro de Actualizaciones · Beta
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '2px 0 0' }}>
              Programa y Base de Datos Externa
            </h2>
          </div>
          <button className="btn btn-ghost" style={{ padding: 5 }} onClick={onClose} title="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {statusMsg && (
            <div
              className="update-banner"
              style={{
                background: statusMsg.type === 'error' ? 'rgba(180, 50, 40, 0.1)' : 'var(--accent-light)',
                borderColor: statusMsg.type === 'error' ? 'rgba(180, 50, 40, 0.35)' : 'var(--accent)',
                color: statusMsg.type === 'error' ? '#a6342a' : 'var(--accent)'
              }}
            >
              {statusMsg.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* 1. APP VERSION CARD */}
          <div className="update-section">
            <div className="update-section-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={16} color="var(--accent)" />
                <strong>Aplicación de Escritorio</strong>
              </div>
              <span className="badge-mn">Instalada: v{updaterInfo?.appVersion || '2.4.0-beta.1'}</span>
            </div>

            {appUpdate?.hasUpdate ? (
              <div className="update-highlight">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 13.5 }}>
                      Nueva versión disponible: {appUpdate.latestTag}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                      Publicada en GitHub Releases ({appUpdate.publishedAt || 'reciente'})
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {appUpdate.installerUrl && (
                      <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => openUrl(appUpdate.installerUrl)}>
                        <Download size={13} /> Descargar {appUpdate.installerLabel || 'instalador'}
                      </button>
                    )}
                    <button className="btn" style={{ fontSize: 12 }} onClick={() => openUrl(appUpdate.releaseUrl)}>
                      <ExternalLink size={13} /> Ver Release
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={14} color="var(--accent)" />
                {checkResult?.checkedAt
                  ? `Tu programa está actualizado (última publicada: ${appUpdate?.latestTag || `v${updaterInfo?.appVersion}`}).`
                  : 'Conectado a GitHub Releases (matuflorido/majjhima-nikaya-enciclopedia).'}
              </div>
            )}
          </div>

          {/* 2. EXTERNAL CONTENT DATABASE CARD */}
          <div className="update-section">
            <div className="update-section-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Database size={16} color="var(--gold)" />
                <strong>Base de Datos Externa (Firebase Hosting · Offline)</strong>
              </div>
              <span className="badge-gold">
                v{updaterInfo?.contentVersion || '2026.12.25.1'}
                {updaterInfo?.contentSource === 'cached-update' ? ' · Remota' : ' · Integrada'}
              </span>
            </div>

            <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: '0 0 10px', lineHeight: 1.5 }}>
              Permite actualizar suttas, capítulos temáticos, notas de Bhikkhu Bodhi, glosario y lugares <strong>sin reinstalar el programa</strong>. Una vez descargada, queda guardada en tu computadora para funcionar 100% sin internet.
            </p>

            <div className="update-stats-row">
              <span>{datasetCounts.suttas} suttas</span>
              <span>{datasetCounts.chapters} temas</span>
              <span>{datasetCounts.notes.toLocaleString('es-AR')} notas</span>
              <span>{datasetCounts.glossary} glosario</span>
              <span>{datasetCounts.places} lugares</span>
            </div>

            {contentUpdate?.hasUpdate ? (
              <div className="update-highlight" style={{ marginTop: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 13.5 }}>
                      Nueva base de datos disponible: v{contentUpdate.remoteVersion}
                      {contentUpdate.sizeBytes ? ` (${formatBytes(contentUpdate.sizeBytes)})` : ''}
                    </div>
                    {contentUpdate.notes && (
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>{contentUpdate.notes}</div>
                    )}
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ fontSize: 12 }}
                    disabled={applyingContent}
                    onClick={onApplyContent}
                  >
                    <CloudDownload size={13} />
                    {applyingContent ? 'Descargando y verificando…' : 'Actualizar contenidos ahora'}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={14} color="var(--accent)" />
                  {contentUpdate?.error
                    ? `Sin novedades remotas (${contentUpdate.error})`
                    : 'Base de datos de textos al día.'}
                </span>
                {updaterInfo?.contentSource === 'cached-update' && (
                  <button className="btn btn-ghost" style={{ fontSize: 11.5, padding: '3px 8px' }} onClick={onClearContentCache}>
                    <RotateCcw size={12} /> Restaurar base integrada
                  </button>
                )}
              </div>
            )}

            {/* Advanced: custom manifest URL (GitHub CDN or Firebase Storage/Hosting) */}
            <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <button
                className="btn btn-ghost"
                style={{ fontSize: 11.5, padding: '2px 0', color: 'var(--ink-subtle)' }}
                onClick={() => {
                  setCustomUrl(updaterInfo?.customManifestUrl || '');
                  setShowAdvanced((v) => !v);
                }}
              >
                <Settings2 size={13} /> {showAdvanced ? 'Ocultar origen externo' : 'Configurar origen externo (GitHub / Firebase Storage)'}
              </button>

              {showAdvanced && (
                <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    URL del <code>content-manifest.json</code> (por defecto usa <strong>Firebase Hosting</strong> <code>majjhima-enciclopedia.web.app</code>; podés cambiarlo a otro CDN o dejarlo vacío para restaurar):
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      type="text"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      placeholder="https://majjhima-enciclopedia.web.app/content-bundle/content-manifest.json"
                      style={{
                        flex: 1,
                        padding: '6px 9px',
                        borderRadius: 7,
                        border: '1px solid var(--border)',
                        background: 'var(--bg-elev)',
                        color: 'var(--ink)',
                        fontSize: 11.5
                      }}
                    />
                    <button
                      className="btn"
                      style={{ fontSize: 11.5 }}
                      onClick={() => onSaveManifestUrl(customUrl.trim())}
                    >
                      Guardar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            className="btn btn-ghost"
            style={{ fontSize: 12 }}
            onClick={() => {
              onClose();
              onReplaySplash?.();
            }}
          >
            <Play size={13} /> Ver animación de inicio
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" style={{ fontSize: 12 }} disabled={checking} onClick={onCheckNow}>
              <RefreshCw size={13} className={checking ? 'spin-icon' : ''} />
              {checking ? 'Verificando…' : 'Buscar actualizaciones ahora'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
