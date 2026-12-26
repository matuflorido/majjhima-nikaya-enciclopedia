import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Languages, Sparkles, RefreshCw, Settings, Download, Trash2,
  Square, AlertTriangle, Check, Columns2, Rows2, FileText, Globe, BookOpen, Copy, X
} from 'lucide-react';
import {
  TARGET_LANGUAGES,
  AI_PROVIDERS,
  GEMINI_MODEL_PRESETS,
  buildCalibratedParagraphPrompt,
  parseBatchTranslationOutput,
  loadCachedSuttaTranslation,
  saveCachedSuttaTranslation,
  clearCachedSuttaTranslation,
  getSavedAiConfig,
  saveAiConfig
} from '../utils/localTranslatorEngine';

const ORIGINAL_OPTIONS = [
  { id: 'es', label: 'Español (Pariyatti)' },
  { id: 'en', label: 'English (Sujato)' },
  { id: 'pali', label: 'Pāli raíz' }
];

export default function SuttaLocalTranslatorView({
  sutta,
  enSutta,
  enLoading,
  refDb,
  refDbLoading,
  fontScale = 1,
  initialOriginal = 'en',
  initialTargetLang = '',
  onCorpusUpdated, // (langKey: 'pt'|'zh', mnNum, sectionsObj)
  onOpenLab,
  onOpenBatchModal,
  onClose,
  onInspectParagraph
}) {
  const [targetLangCode, setTargetLangCode] = useState(() => initialTargetLang || localStorage.getItem('sutta_trans_lang') || 'pt');
  const [displayMode, setDisplayMode] = useState(() => localStorage.getItem('sutta_trans_mode') || 'paragraph'); // 'paragraph' | 'full'
  const [paraLayout, setParaLayout] = useState(() => localStorage.getItem('sutta_trans_para_layout') || 'stacked'); // 'stacked' (uno arriba del otro) | 'side' (lado a lado)
  const [originalLang, setOriginalLang] = useState(() => {
    const saved = localStorage.getItem('sutta_trans_orig');
    if (saved && ['es', 'en', 'pali'].includes(saved)) return saved;
    return ['es', 'en', 'pali'].includes(initialOriginal) ? initialOriginal : 'es';
  });
  const [copiedId, setCopiedId] = useState(null);

  // Shared AI config (synced with Translation Lab!)
  const [aiCfg, setAiCfg] = useState(getSavedAiConfig);
  const [showConfig, setShowConfig] = useState(false);

  // Translation state per section id
  const [translatedMap, setTranslatedMap] = useState({});
  const [busyIds, setBusyIds] = useState({});
  const [batchProgress, setBatchProgress] = useState(null); // { done, total, currentRange }
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const cancelRef = useRef(false);

  const targetLang = useMemo(
    () => TARGET_LANGUAGES.find((l) => l.code === targetLangCode) || TARGET_LANGUAGES[0],
    [targetLangCode]
  );

  const cultureProfile = useMemo(() => {
    if (!refDb?.languageProfiles) return null;
    return refDb.languageProfiles.find((g) => g.id === targetLang.cultureId) || null;
  }, [refDb, targetLang]);

  // Persist user reading preferences
  useEffect(() => {
    try {
      localStorage.setItem('sutta_trans_lang', targetLangCode);
      localStorage.setItem('sutta_trans_mode', displayMode);
      localStorage.setItem('sutta_trans_para_layout', paraLayout);
      localStorage.setItem('sutta_trans_orig', originalLang);
    } catch (_) {}
  }, [targetLangCode, displayMode, paraLayout, originalLang]);

  // Align sutta paragraphs (ES + EN + Pāli)
  const alignedRows = useMemo(() => {
    if (!sutta) return [];
    const esParas = (sutta.blocks || []).filter((b) => b.type === 'para');
    const enSecs = enSutta?.sections || [];
    const maxLen = Math.max(esParas.length, enSecs.length);
    const rows = [];
    for (let i = 0; i < maxLen; i++) {
      const esBlk = esParas[i];
      const enSec = enSecs[i];
      const label = esBlk?.label ? String(esBlk.label) : String(enSec?.sec ?? i + 1);
      rows.push({
        id: label,
        label,
        nums: esBlk?.nums || (enSec ? [enSec.sec] : [i + 1]),
        pali: (enSec?.pali || '').trim(),
        en: (enSec?.en || '').trim(),
        es: (esBlk?.text || '').trim()
      });
    }
    return rows;
  }, [sutta, enSutta]);

  // Load offline cached translation when switching sutta or target language
  useEffect(() => {
    cancelRef.current = true;
    setBatchProgress(null);
    setBusyIds({});
    setErrorMsg('');
    setStatusMsg('');
    if (sutta?.num) {
      setTranslatedMap(loadCachedSuttaTranslation(sutta.num, targetLangCode));
    }
  }, [sutta?.num, targetLangCode]);

  const translatedCount = useMemo(
    () => alignedRows.filter((r) => Boolean(translatedMap[r.id])).length,
    [alignedRows, translatedMap]
  );

  function updateAiCfg(patch) {
    setAiCfg((prev) => {
      const next = { ...prev, ...patch };
      saveAiConfig(next);
      return next;
    });
  }

  function ensureReady() {
    if (!window.theravadaAPI?.runAITranslation) {
      setErrorMsg('El Traductor Local requiere la aplicación de escritorio Electron.');
      return false;
    }
    if (aiCfg.provider !== 'ollama' && !aiCfg.apiKey.trim()) {
      setShowConfig(true);
      setErrorMsg('Ingresá tu API key arriba (por defecto usa gemini-helium; se guarda solo en tu Mac) para traducir con nuestro motor calibrado.');
      return false;
    }
    if (!refDb) {
      setErrorMsg('Esperá un segundo mientras termina de cargar la base terminológica (203 términos + guías culturales).');
      return false;
    }
    setErrorMsg('');
    return true;
  }

  async function translateItemsBatch(items) {
    const { systemPrompt, userPrompt } = buildCalibratedParagraphPrompt({
      suttaNum: sutta.num,
      suttaPali: sutta.pali,
      suttaEs: sutta.es,
      targetLang,
      refDb,
      items
    });

    const res = await window.theravadaAPI.runAITranslation({
      provider: aiCfg.provider,
      model: aiCfg.model,
      apiKey: aiCfg.apiKey,
      ollamaUrl: aiCfg.ollamaUrl,
      systemPrompt,
      userPrompt
    });

    if (!res?.ok) {
      throw new Error(res?.error || 'Error al ejecutar el Traductor Local.');
    }
    return parseBatchTranslationOutput(res.text, items);
  }

  // Translate ONE single paragraph on demand
  async function handleTranslateOne(row) {
    if (!ensureReady()) return;
    setBusyIds((prev) => ({ ...prev, [row.id]: true }));
    setStatusMsg('');
    try {
      const parsed = await translateItemsBatch([row]);
      const val = parsed[row.id] || Object.values(parsed)[0] || '';
      if (!val) throw new Error('El modelo devolvió una respuesta vacía para este párrafo.');
      setTranslatedMap((prev) => {
        const next = { ...prev, [row.id]: val };
        saveCachedSuttaTranslation(sutta.num, targetLangCode, next, aiCfg.model);
        if (targetLangCode === 'pt' || targetLangCode === 'zh-tw') {
          onCorpusUpdated?.(targetLangCode === 'zh-tw' ? 'zh' : 'pt', sutta.num, next, aiCfg.model);
        }
        return next;
      });
    } catch (err) {
      setErrorMsg(`Párrafo §${row.label}: ${err.message}`);
    } finally {
      setBusyIds((prev) => ({ ...prev, [row.id]: false }));
    }
  }

  // Translate FULL sutta in safe calibrated batches (resuming from already cached paragraphs unless forceAll=true)
  async function handleTranslateFullSutta(forceAll = false) {
    if (!ensureReady()) return;
    const pending = forceAll ? alignedRows : alignedRows.filter((r) => !translatedMap[r.id]);
    if (pending.length === 0) {
      setStatusMsg(`Los ${alignedRows.length} párrafos de MN ${sutta.num} ya están traducidos a ${targetLang.label} y guardados en caché offline.`);
      return;
    }

    cancelRef.current = false;
    setErrorMsg('');
    setStatusMsg('');
    const BATCH_SIZE = 4;
    let workingMap = forceAll ? {} : { ...translatedMap };
    if (forceAll) setTranslatedMap({});

    let done = alignedRows.length - pending.length;
    setBatchProgress({ done, total: alignedRows.length, currentRange: `§${pending[0].label}` });

    for (let i = 0; i < pending.length; i += BATCH_SIZE) {
      if (cancelRef.current) break;
      const chunk = pending.slice(i, i + BATCH_SIZE);
      const rangeStr = chunk.length > 1
        ? `§${chunk[0].label}–§${chunk[chunk.length - 1].label}`
        : `§${chunk[0].label}`;
      setBatchProgress({ done, total: alignedRows.length, currentRange: rangeStr });

      const busyPatch = {};
      chunk.forEach((c) => { busyPatch[c.id] = true; });
      setBusyIds((prev) => ({ ...prev, ...busyPatch }));

      try {
        const parsed = await translateItemsBatch(chunk);
        chunk.forEach((c) => {
          if (parsed[c.id]) workingMap[c.id] = parsed[c.id];
        });
        done = alignedRows.filter((r) => Boolean(workingMap[r.id])).length;
        setTranslatedMap({ ...workingMap });
        saveCachedSuttaTranslation(sutta.num, targetLangCode, workingMap, aiCfg.model);
        if (targetLangCode === 'pt' || targetLangCode === 'zh-tw') {
          onCorpusUpdated?.(targetLangCode === 'zh-tw' ? 'zh' : 'pt', sutta.num, workingMap, aiCfg.model);
        }
      } catch (err) {
        setErrorMsg(`Se detuvo en ${rangeStr}: ${err.message}`);
        const clearPatch = {};
        chunk.forEach((c) => { clearPatch[c.id] = false; });
        setBusyIds((prev) => ({ ...prev, ...clearPatch }));
        setBatchProgress(null);
        return;
      }

      const clearPatch = {};
      chunk.forEach((c) => { clearPatch[c.id] = false; });
      setBusyIds((prev) => ({ ...prev, ...clearPatch }));
    }

    setBatchProgress(null);
    if (cancelRef.current) {
      setStatusMsg(`Traducción pausada: quedaron ${Object.keys(workingMap).length}/${alignedRows.length} párrafos guardados offline. Podés retomar cuando quieras.`);
    } else {
      setStatusMsg(`MN ${sutta.num} traducido completamente a ${targetLang.label} (${Object.keys(workingMap).length}/${alignedRows.length} párrafos guardados en caché local).`);
    }
  }

  function handleStopBatch() {
    cancelRef.current = true;
  }

  function handleClearCache() {
    clearCachedSuttaTranslation(sutta.num, targetLangCode);
    setTranslatedMap({});
    setStatusMsg(`Se limpió la caché local de MN ${sutta.num} en ${targetLang.label}.`);
  }

  function handleExportMd() {
    const lines = [
      `# MN ${sutta.num} — ${sutta.pali} (${sutta.es})`,
      `> Traducido con el **Traductor Local Calibrado** (${aiCfg.model} · Pāli raíz + 203 términos Pāli↔Sánscrito + Guía Cultural ${targetLang.short})`,
      `> Idioma destino: **${targetLang.label}** · Modo: ${displayMode === 'full' ? 'Sutta completo' : `Párrafo a párrafo con ${originalLang.toUpperCase()}`}`,
      ''
    ];
    for (const r of alignedRows) {
      const tr = translatedMap[r.id];
      if (!tr && displayMode === 'full') continue;
      lines.push(`## §${r.label}`);
      if (displayMode === 'paragraph') {
        const orig = originalLang === 'pali' ? r.pali : originalLang === 'en' ? r.en : r.es;
        if (orig) lines.push(`**${originalLang.toUpperCase()}:** ${orig}`, '');
      }
      lines.push(tr ? `**${targetLang.short}:** ${tr}` : '*(Párrafo aún no traducido)*', '');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MN${sutta.num}_${targetLang.code}_${displayMode}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (enLoading || refDbLoading) {
    return (
      <div className="card-soft" style={{ textAlign: 'center', padding: 28 }}>
        Cargando texto Pāli raíz y base terminológica multilingüe (203 términos Pāli↔Sánscrito + 13 guías culturales)…
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Simplified, Clean, Fully Responsive Control Panel */}
      <div className="st-panel">
        {/* Top Header Row */}
        <div className="st-panel-head">
          <div className="st-panel-title-wrap">
            <Languages size={15} color="var(--accent)" />
            <strong className="st-panel-title">Traductor Local</strong>
            <span className="st-meta-pill">
              MN {sutta.num} · {translatedCount}/{alignedRows.length} § en {targetLang.short}
            </span>
          </div>

          <div className="st-head-actions">
            <button
              className={`btn ${showConfig ? 'btn-primary' : ''}`}
              style={{ padding: '4px 9px', fontSize: 11.5 }}
              onClick={() => setShowConfig((v) => !v)}
              title="Cambiar modelo o API key (se guarda solo en tu Mac)"
            >
              <Settings size={12} /> {aiCfg.model} {aiCfg.apiKey || aiCfg.provider === 'ollama' ? '●' : ''}
            </button>
            {onOpenLab && (
              <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => onOpenLab(sutta.num)} title="Comparar contra SuttaCentral y traductor genérico">
                <Sparkles size={12} /> Lab
              </button>
            )}
            {translatedCount > 0 && (
              <>
                <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={handleExportMd} title="Exportar traducción a Markdown (.md)">
                  <Download size={12} /> .md
                </button>
                <button className="btn" style={{ padding: '4px 8px', fontSize: 11.5 }} onClick={handleClearCache} title="Borrar caché de este idioma">
                  <Trash2 size={12} />
                </button>
              </>
            )}
            {onOpenBatchModal && (targetLangCode === 'pt' || targetLangCode === 'zh-tw') && (
              <button
                className="btn"
                style={{ padding: '4px 9px', fontSize: 11.5 }}
                onClick={() => onOpenBatchModal(targetLangCode === 'zh-tw' ? 'zh' : 'pt')}
                title="Traducir los 152 suttas completos por lotes"
              >
                152 Suttas
              </button>
            )}
            {onClose && (
              <button className="btn btn-ghost" style={{ padding: '4px 7px' }} onClick={onClose} title="Cerrar traductor">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Inline Engine / API Key Config (collapsible) */}
        {showConfig && (
          <div className="tlab-ai-config" style={{ marginTop: 10 }}>
            <div className="tlab-ai-grid">
              <label>
                <span>Proveedor</span>
                <select
                  value={aiCfg.provider}
                  onChange={(e) => {
                    const p = e.target.value;
                    const def = AI_PROVIDERS.find((x) => x.id === p);
                    updateAiCfg({ provider: p, model: def?.defaultModel || aiCfg.model });
                  }}
                >
                  {AI_PROVIDERS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Modelo</span>
                <input
                  type="text"
                  value={aiCfg.model}
                  onChange={(e) => updateAiCfg({ model: e.target.value })}
                  placeholder="gemini-helium"
                />
              </label>
              {aiCfg.provider === 'ollama' ? (
                <label>
                  <span>URL Ollama Local</span>
                  <input
                    type="text"
                    value={aiCfg.ollamaUrl}
                    onChange={(e) => updateAiCfg({ ollamaUrl: e.target.value })}
                  />
                </label>
              ) : (
                <label>
                  <span>API Key (solo en tu Mac · compartida con el Lab)</span>
                  <input
                    type="password"
                    value={aiCfg.apiKey}
                    onChange={(e) => updateAiCfg({ apiKey: e.target.value })}
                    placeholder="AIza..."
                  />
                </label>
              )}
            </div>
            {aiCfg.provider === 'gemini' && (
              <div className="tlab-presets" style={{ marginTop: 8, marginBottom: 0 }}>
                {GEMINI_MODEL_PRESETS.map((m) => (
                  <button
                    key={m.id}
                    className={`tlab-preset-btn ${aiCfg.model === m.id ? 'active' : ''}`}
                    onClick={() => updateAiCfg({ model: m.id })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Unified Single-Height Responsive Controls Toolbar */}
        <div className="st-toolbar">
          <select
            className="st-select"
            value={targetLangCode}
            onChange={(e) => setTargetLangCode(e.target.value)}
            aria-label="Idioma destino"
          >
            {TARGET_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <div className="st-seg" role="group" aria-label="Modo de lectura">
            <button
              className={displayMode === 'paragraph' ? 'active' : ''}
              onClick={() => setDisplayMode('paragraph')}
            >
              Párrafo a párrafo
            </button>
            <button
              className={displayMode === 'full' ? 'active' : ''}
              onClick={() => setDisplayMode('full')}
            >
              Sutta entero
            </button>
          </div>

          {displayMode === 'paragraph' && (
            <>
              <div className="st-seg" role="group" aria-label="Original visible">
                <button className={originalLang === 'es' ? 'active' : ''} onClick={() => setOriginalLang('es')}>Español</button>
                <button className={originalLang === 'en' ? 'active' : ''} onClick={() => setOriginalLang('en')}>English</button>
                <button className={originalLang === 'pali' ? 'active' : ''} onClick={() => setOriginalLang('pali')}>Pāli</button>
              </div>

              <div className="st-seg" role="group" aria-label="Disposición">
                <button
                  className={paraLayout === 'stacked' ? 'active' : ''}
                  onClick={() => setParaLayout('stacked')}
                  title="Original arriba y traducción debajo"
                >
                  <Rows2 size={12} /> Arriba / abajo
                </button>
                <button
                  className={paraLayout === 'side' ? 'active' : ''}
                  onClick={() => setParaLayout('side')}
                  title="Original a la izquierda y traducción a la derecha"
                >
                  <Columns2 size={12} /> Lado a lado
                </button>
              </div>
            </>
          )}
        </div>

        {/* Compact Cultural Note ONLY for Non-European Languages */}
        {cultureProfile && !cultureProfile.has_european_verb_conjugation && (
          <div className="st-culture-note">
            <Globe size={13} style={{ flexShrink: 0 }} />
            <span>
              <strong>{cultureProfile.name}:</strong> guía activa para lengua sin conjugación verbal europea (aspecto, partículas y honoríficos desde Pāli raíz).
            </span>
          </div>
        )}

        {/* Primary Action Strip */}
        <div className="st-action-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            {!batchProgress ? (
              <button
                className="btn btn-primary"
                style={{ padding: '6px 13px', fontSize: 12.4 }}
                onClick={() => handleTranslateFullSutta(false)}
              >
                <Sparkles size={13} />
                {translatedCount === 0
                  ? `Traducir sutta entero → ${targetLang.short}`
                  : translatedCount < alignedRows.length
                  ? `Completar faltantes (${alignedRows.length - translatedCount} §) → ${targetLang.short}`
                  : `Sutta completo en ${targetLang.short} ✓`}
              </button>
            ) : (
              <button
                className="btn"
                style={{ padding: '6px 12px', fontSize: 12.2, background: 'rgba(185,28,28,0.1)', color: '#991b1b', borderColor: 'rgba(185,28,28,0.3)' }}
                onClick={handleStopBatch}
              >
                <Square size={11} /> Detener ({batchProgress.done}/{batchProgress.total} · {batchProgress.currentRange})
              </button>
            )}

            {translatedCount > 0 && !batchProgress && (
              <button
                className="btn"
                style={{ padding: '5px 9px', fontSize: 11.6 }}
                onClick={() => handleTranslateFullSutta(true)}
                title="Volver a traducir todo el sutta desde cero"
              >
                <RefreshCw size={12} /> Retraducir todo
              </button>
            )}
          </div>

          <span className="st-footnote">
            Ancla Pāli raíz · 203 términos Pāli↔Skt · caché offline
          </span>
        </div>

        {/* Progress Bar */}
        {batchProgress && (
          <div style={{ marginTop: 9 }}>
            <div style={{ height: 5, borderRadius: 999, background: 'var(--bg-soft)', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.max(5, Math.round((batchProgress.done / Math.max(1, batchProgress.total)) * 100))}%`,
                  background: 'var(--accent)',
                  transition: 'width 0.3s ease'
                }}
              />
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="tlab-slot-error" style={{ marginTop: 9 }}>
            <AlertTriangle size={13} /> {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div style={{ marginTop: 9, fontSize: 12, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
            <Check size={13} /> {statusMsg}
          </div>
        )}
      </div>

      {/* ================= VIEW MODE A: FULL TRANSLATED SUTTA ================= */}
      {displayMode === 'full' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {translatedCount === 0 && !batchProgress && (
            <div className="card" style={{ textAlign: 'center', padding: 28, color: 'var(--ink-muted)' }}>
              <BookOpen size={24} color="var(--gold)" style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                MN {sutta.num} todavía no fue traducido a {targetLang.label}
              </div>
              <p style={{ margin: '0 0 14px', fontSize: 13 }}>
                Tocá <strong>«Traducir sutta entero»</strong> arriba para traducirlo completo con el Traductor Local Calibrado, o cambiá a modo <strong>«Párrafo a párrafo»</strong> para traducir solo las secciones que quieras.
              </p>
              <button className="btn btn-primary" onClick={() => handleTranslateFullSutta(false)}>
                <Sparkles size={14} /> Traducir sutta entero ahora → {targetLang.short}
              </button>
            </div>
          )}

          {alignedRows.map((row) => {
            const tr = translatedMap[row.id];
            const isBusy = Boolean(busyIds[row.id]);
            if (!tr && !isBusy && translatedCount === 0) return null;
            return (
              <div
                key={row.id}
                className="sutta-para"
                style={{ fontSize: `${15.8 * fontScale}px` }}
                onClick={() => onInspectParagraph?.(sutta.num, { label: row.label, nums: row.nums, text: row.es || row.en })}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span className="pnum">{row.label}.</span>
                  <button
                    className="btn"
                    style={{ padding: '2px 8px', fontSize: 11 }}
                    disabled={isBusy}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTranslateOne(row);
                    }}
                  >
                    <RefreshCw size={11} className={isBusy ? 'spin' : ''} />
                    {isBusy ? 'Traduciendo…' : tr ? 'Retraducir §' : `Traducir §${row.label}`}
                  </button>
                </div>
                {tr ? (
                  <div style={{ lineHeight: 1.72, color: 'var(--ink)' }}>{tr}</div>
                ) : (
                  <div style={{ fontSize: 13, color: 'var(--ink-subtle)', fontStyle: 'italic' }}>
                    {isBusy ? `Traduciendo §${row.label} con nuestro motor calibrado (${targetLang.short})…` : 'Párrafo pendiente de traducción.'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ================= VIEW MODE B: PARAGRAPH-BY-PARAGRAPH WITH CHOSEN ORIGINAL ================= */}
      {displayMode === 'paragraph' && (
        <div className="parallel-list">
          {alignedRows.map((row) => {
            const tr = translatedMap[row.id];
            const isBusy = Boolean(busyIds[row.id]);
            const origText = originalLang === 'pali' ? row.pali : originalLang === 'en' ? row.en : row.es;
            const origHead = originalLang === 'pali'
              ? `PĀLI RAÍZ · §${row.label}`
              : originalLang === 'en'
              ? `ENGLISH (BHIKKHU SUJATO) · §${row.label}`
              : `ESPAÑOL (PARIYATTI) · §${row.label}`;

            const copyOne = async () => {
              if (!tr) return;
              try {
                await navigator.clipboard.writeText(tr);
                setCopiedId(row.id);
                setTimeout(() => setCopiedId((cur) => (cur === row.id ? null : cur)), 1600);
              } catch (_) {}
            };

            if (paraLayout === 'stacked') {
              return (
                <div key={row.id} className="stacked-trans-card">
                  {/* Top band: Chosen Original (Full comfortable width) */}
                  <div
                    className="stacked-trans-orig"
                    style={{ fontSize: `${14.6 * fontScale}px` }}
                    onClick={() => onInspectParagraph?.(sutta.num, { label: row.label, nums: row.nums, text: row.es || row.en })}
                    title="Clic para abrir Notas / Diccionario Pāli de este párrafo"
                  >
                    <div className="stacked-trans-head">
                      <span>{origHead}</span>
                    </div>
                    <div style={{ fontStyle: originalLang === 'pali' ? 'italic' : 'normal', lineHeight: 1.66 }}>
                      {origText || <span style={{ color: 'var(--ink-subtle)', fontSize: 12 }}>—</span>}
                    </div>
                  </div>

                  {/* Bottom band: Calibrated Local Translation right underneath */}
                  <div
                    className={`stacked-trans-target ${tr ? 'has-text' : ''}`}
                    style={{ fontSize: `${15.6 * fontScale}px` }}
                  >
                    <div className="stacked-trans-head">
                      <span style={{ color: 'var(--accent)' }}>
                        TRADUCTOR LOCAL · {targetLang.short} · §{row.label}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        {tr && (
                          <button
                            className="btn"
                            style={{ padding: '2px 7px', fontSize: 10.8 }}
                            onClick={copyOne}
                            title="Copiar traducción de este párrafo"
                          >
                            {copiedId === row.id ? <Check size={11} /> : <Copy size={11} />}
                            {copiedId === row.id ? 'Copiado' : 'Copiar'}
                          </button>
                        )}
                        <button
                          className={`btn ${tr ? '' : 'btn-primary'}`}
                          style={{ padding: '2px 9px', fontSize: 11 }}
                          disabled={isBusy}
                          onClick={() => handleTranslateOne(row)}
                        >
                          <Languages size={11} className={isBusy ? 'spin' : ''} />
                          {isBusy ? 'Traduciendo…' : tr ? 'Retraducir' : `Traducir §${row.label}`}
                        </button>
                      </div>
                    </div>

                    {tr ? (
                      <div style={{ fontFamily: 'var(--font-serif)', lineHeight: 1.74, color: 'var(--ink)' }}>{tr}</div>
                    ) : (
                      <div style={{ fontSize: 12.6, color: 'var(--ink-subtle)', fontStyle: 'italic' }}>
                        {isBusy
                          ? `Aplicando Pāli raíz + glosario + guía cultural (${targetLang.short})…`
                          : `Tocá «Traducir §${row.label}» para traducir solo este párrafo, o «Traducir sutta entero» arriba.`}
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div key={row.id} className="parallel-card">
                <div className="parallel-cols" style={{ fontSize: `${14.8 * fontScale}px` }}>
                  {/* Original Column (Pāli, ES, or EN as chosen by user) */}
                  <div
                    className="parallel-col"
                    onClick={() => onInspectParagraph?.(sutta.num, { label: row.label, nums: row.nums, text: row.es || row.en })}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="parallel-col-head">{origHead}</div>
                    <div style={{ fontStyle: originalLang === 'pali' ? 'italic' : 'normal', lineHeight: 1.66 }}>
                      {origText || <span style={{ color: 'var(--ink-subtle)', fontSize: 12 }}>—</span>}
                    </div>
                  </div>

                  {/* Calibrated Local Translation Column */}
                  <div className="parallel-col" style={{ background: tr ? 'rgba(20, 83, 45, 0.03)' : 'transparent' }}>
                    <div className="parallel-col-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span>TRADUCTOR LOCAL · {targetLang.short} · §{row.label}</span>
                      <button
                        className={`btn ${tr ? '' : 'btn-primary'}`}
                        style={{ padding: '2px 8px', fontSize: 10.8 }}
                        disabled={isBusy}
                        onClick={() => handleTranslateOne(row)}
                      >
                        <Languages size={11} className={isBusy ? 'spin' : ''} />
                        {isBusy ? 'Traduciendo…' : tr ? 'Retraducir' : `Traducir §${row.label}`}
                      </button>
                    </div>

                    {tr ? (
                      <div style={{ lineHeight: 1.7, color: 'var(--ink)' }}>{tr}</div>
                    ) : (
                      <div style={{ fontSize: 12.6, color: 'var(--ink-subtle)', fontStyle: 'italic', paddingTop: 4 }}>
                        {isBusy
                          ? `Aplicando Pāli raíz + glosario + guía cultural (${targetLang.short})…`
                          : `Tocá «Traducir §${row.label}» para traducir solo este párrafo, o «Traducir sutta entero» arriba.`}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
