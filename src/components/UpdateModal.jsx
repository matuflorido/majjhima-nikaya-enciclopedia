import React, { useState } from 'react';
import {
  X, RefreshCw, Download, CheckCircle2, Sparkles, Database,
  ExternalLink, RotateCcw, CloudDownload, Play, Settings2, AlertCircle, Bell
} from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UpdateModal({
  isOpen,
  onClose,
  updaterInfo,
  checkResult,
  checking,
  applyingContent,
  downloadProgress,
  statusMsg,
  datasetCounts,
  onCheckNow,
  onApplyContent,
  onDownloadApp,
  onQuitAndInstall,
  onClearContentCache,
  onSaveManifestUrl,
  onReplaySplash,
  onSimulateBanner,
  onOpenWhatsNew
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [customUrl, setCustomUrl] = useState(updaterInfo?.customManifestUrl || '');

  if (!isOpen) return null;

  const appUpdate = checkResult?.appUpdate;
  const contentUpdate = checkResult?.contentUpdate;
  const isDownloadingApp = downloadProgress?.phase === 'downloading' || downloadProgress?.phase === 'checking';
  const isReadyToInstall = downloadProgress?.phase === 'ready-auto' || downloadProgress?.phase === 'downloaded-file';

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
              Centro de Actualizaciones · OTA Automático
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
              <span className="badge-mn">Instalada: v{updaterInfo?.appVersion || '2.5.0-beta.2'}</span>
            </div>

            {appUpdate?.hasUpdate ? (
              <div className="update-highlight" style={appUpdate.isRequired ? { borderColor: 'var(--gold)', background: 'var(--bg-amber)' } : undefined}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: appUpdate.isRequired ? 'var(--gold)' : 'var(--accent)', fontSize: 14 }}>
                      {appUpdate.isRequired ? 'Actualización recomendada: ' : 'Nueva versión disponible: '}
                      {appUpdate.latestTag}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                      Publicada el {appUpdate.publishedAt || 'reciente'} · Se descarga directo dentro de la app
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {isReadyToInstall ? (
                      <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={onQuitAndInstall}>
                        <Download size={13} />
                        {downloadProgress?.phase === 'ready-auto' ? 'Instalar y reiniciar ahora' : 'Abrir instalador descargado'}
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary"
                        style={{ fontSize: 12 }}
                        disabled={isDownloadingApp}
                        onClick={onDownloadApp}
                      >
                        <Download size={13} />
                        {isDownloadingApp
                          ? `Descargando ${downloadProgress?.percent || 0}%…`
                          : 'Actualizar ahora'}
                      </button>
                    )}
                    <button className="btn" style={{ fontSize: 12 }} onClick={() => openUrl(appUpdate.releaseUrl)}>
                      <ExternalLink size={13} /> Novedades
                    </button>
                  </div>
                </div>

                {/* Live Download Progress Bar */}
                {(isDownloadingApp || isReadyToInstall) && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ height: 7, borderRadius: 99, background: 'rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${downloadProgress?.percent || 0}%`,
                          background: 'var(--accent)',
                          transition: 'width 0.2s ease'
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ink-muted)', marginTop: 4 }}>
                      <span>
                        {downloadProgress?.message ||
                          (downloadProgress?.total
                            ? `${formatBytes(downloadProgress.transferred)} / ${formatBytes(downloadProgress.total)}`
                            : 'Descargando instalador…')}
                      </span>
                      <strong>{downloadProgress?.percent || 0}%</strong>
                    </div>
                  </div>
                )}

                {appUpdate.notes && (
                  <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--ink-muted)', maxHeight: 110, overflowY: 'auto', whiteSpace: 'pre-line', lineHeight: 1.48 }}>
                    {appUpdate.notes.replace(/^#+\s*/gm, '')}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={14} color="var(--accent)" />
                {checkResult?.checkedAt
                  ? `Tu programa está actualizado (última publicada: ${appUpdate?.latestTag || `v${updaterInfo?.appVersion}`}). Avisa automáticamente al abrir cuando salga una nueva versión.`
                  : 'Verificación automática activa al abrir el programa y cada 4 horas.'}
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
                v{updaterInfo?.contentVersion || '2026.12.25.2'}
                {updaterInfo?.contentSource === 'cached-update' ? ' · Remota' : ' · Integrada'}
              </span>
            </div>

            <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: '0 0 10px', lineHeight: 1.5 }}>
              Los textos, notas, capítulos y fichas del Atlas se actualizan <strong>automáticamente en caliente sin reinstalar</strong> y quedan guardados en tu computadora para funcionar 100% sin internet.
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

            {/* Advanced: custom manifest URL */}
            <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <button
                className="btn btn-ghost"
                style={{ fontSize: 11.5, padding: '2px 0', color: 'var(--ink-subtle)' }}
                onClick={() => {
                  setCustomUrl(updaterInfo?.customManifestUrl || '');
                  setShowAdvanced((v) => !v);
                }}
              >
                <Settings2 size={13} /> {showAdvanced ? 'Ocultar origen externo' : 'Configurar origen externo (Firebase Hosting / CDN)'}
              </button>

              {showAdvanced && (
                <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    URL del <code>content-manifest.json</code> (por defecto usa <strong>Firebase Hosting</strong> <code>majjhima-enciclopedia.web.app</code>):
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
                    <button className="btn" style={{ fontSize: 11.5 }} onClick={() => onSaveManifestUrl(customUrl.trim())}>
                      Guardar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              className="btn btn-ghost"
              style={{ fontSize: 11.5 }}
              onClick={() => {
                onClose();
                onReplaySplash?.();
              }}
            >
              <Play size={12} /> Ver intro
            </button>
            {onOpenWhatsNew && (
              <button
                className="btn btn-ghost"
                style={{ fontSize: 11.5 }}
                onClick={() => {
                  onClose();
                  onOpenWhatsNew();
                }}
                title="Ver resumen de novedades de esta versión"
              >
                <Sparkles size={12} /> Qué hay de nuevo
              </button>
            )}
            {onSimulateBanner && (
              <button
                className="btn btn-ghost"
                style={{ fontSize: 11.5 }}
                onClick={() => {
                  onClose();
                  onSimulateBanner();
                }}
                title="Ver cómo les aparece el aviso superior a los usuarios cuando publicás una nueva versión"
              >
                <Bell size={12} /> Probar aviso
              </button>
            )}
          </div>

          <button className="btn btn-primary" style={{ fontSize: 12 }} disabled={checking} onClick={onCheckNow}>
            <RefreshCw size={13} className={checking ? 'spin-icon' : ''} />
            {checking ? 'Verificando…' : 'Buscar actualizaciones ahora'}
          </button>
        </div>
      </div>
    </div>
  );
}
