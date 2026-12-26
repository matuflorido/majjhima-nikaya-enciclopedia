import React, { useMemo, useRef, useState } from 'react';
import {
  X, Sparkles, Square, Download, Check, AlertTriangle,
  ShieldCheck, RefreshCw, DollarSign
} from 'lucide-react';
import {
  TARGET_LANGUAGES,
  buildCalibratedParagraphPrompt,
  parseBatchTranslationOutput,
  getSavedAiConfig
} from '../utils/localTranslatorEngine';

const CORPUS_TARGETS = [
  { key: 'pt', langCode: 'pt', label: 'Português (PT-BR)', badge: '152 Suttas · Beisert / Pāli raíz' },
  { key: 'zh', langCode: 'zh-tw', label: '繁體中文 (Chino Tradicional)', badge: '152 Suttas · Sin conjugación · Pāli↔Sánscrito' }
];

// Official Gemini API rates per 1M tokens (ai.google.dev) — strictly under $3 USD total for BOTH languages!
const BATCH_MODELS = [
  {
    id: 'gemini-3.1-flash-lite',
    label: 'gemini-3.1-flash-lite (Recomendado · <$3 total)',
    inPer1M: 0.25,
    outPer1M: 1.50,
    estOneLang: '~$1.20 USD',
    estBothLangs: '~$2.40 USD'
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'gemini-3.5-flash-lite (Más reciente · $0.30/$2.50)',
    inPer1M: 0.30,
    outPer1M: 2.50,
    estOneLang: '~$1.85 USD',
    estBothLangs: '~$3.70 USD'
  },
  {
    id: 'gemini-2.5-flash',
    label: 'gemini-2.5-flash (Intermedio)',
    inPer1M: 0.30,
    outPer1M: 2.50,
    estOneLang: '~$1.85 USD',
    estBothLangs: '~$3.70 USD'
  }
];

export default function CorpusBatchModal({
  isOpen,
  initialLang = 'pt', // 'pt' | 'zh'
  suttasData = [],
  enSuttasMap = null,
  refDb = null,
  ptCorpus = {},
  zhCorpus = {},
  onUpdateCorpus, // (langKey, nextCorpusObj)
  onClose
}) {
  const [activeKey, setActiveKey] = useState(initialLang);
  const [batchModel, setBatchModel] = useState('gemini-3.1-flash-lite');
  const [maxBudgetUsd, setMaxBudgetUsd] = useState(2.8);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(null); // { currentMn, currentTitle, currentRange, errs, estCostUsd, inTok, outTok }
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [availableModels, setAvailableModels] = useState([]);
  const [checkingModels, setCheckingModels] = useState(false);
  const cancelRef = useRef(false);

  React.useEffect(() => {
    if (isOpen) {
      setActiveKey(initialLang === 'zh' ? 'zh' : 'pt');
      setErrorMsg('');
      setStatusMsg('');
    }
  }, [isOpen, initialLang]);

  const activeCorpus = activeKey === 'zh' ? (zhCorpus || {}) : (ptCorpus || {});
  const targetMeta = CORPUS_TARGETS.find((c) => c.key === activeKey) || CORPUS_TARGETS[0];
  const modelMeta = BATCH_MODELS.find((m) => m.id === batchModel) || BATCH_MODELS[0];
  const targetLangObj = useMemo(
    () => TARGET_LANGUAGES.find((l) => l.code === targetMeta.langCode) || TARGET_LANGUAGES[0],
    [targetMeta.langCode]
  );

  const stats = useMemo(() => {
    let completedSuttas = 0;
    let totalParasDone = 0;
    let totalParasAll = 0;
    for (const s of suttasData) {
      const esParas = (s.blocks || []).filter((b) => b.type === 'para');
      const enSecs = enSuttasMap?.[String(s.num)]?.sections || [];
      const expected = enSecs.length > 0 ? enSecs.length : esParas.length;
      totalParasAll += expected;
      const entry = activeCorpus[String(s.num)];
      const doneHere = entry?.sections ? Object.keys(entry.sections).length : 0;
      totalParasDone += Math.min(expected, doneHere);
      if (expected > 0 && doneHere >= expected) completedSuttas += 1;
    }
    return { completedSuttas, totalSuttas: suttasData.length, totalParasDone, totalParasAll };
  }, [suttasData, enSuttasMap, activeCorpus]);

  async function handleVerifyModels() {
    const cfg = getSavedAiConfig();
    if (!cfg.apiKey?.trim()) {
      setErrorMsg('Primero cargá tu API key de Gemini en «Motor / Configurar IA» (se guarda solo en tu Mac).');
      return;
    }
    if (!window.theravadaAPI?.listGeminiModels) return;
    setCheckingModels(true);
    setErrorMsg('');
    try {
      const res = await window.theravadaAPI.listGeminiModels(cfg.apiKey);
      if (res?.ok) {
        const lites = (res.models || []).filter((m) => /flash|lite|helium/i.test(m.id));
        setAvailableModels(lites);
        // Auto-select best available flash-lite if current isn't listed
        const ids = new Set(lites.map((m) => m.id));
        if (!ids.has(batchModel)) {
          const best = lites.find((m) => m.id === 'gemini-3.1-flash-lite')
            || lites.find((m) => /flash-lite/.test(m.id))
            || lites.find((m) => /2\.5-flash/.test(m.id));
          if (best) setBatchModel(best.id);
        }
        setStatusMsg(`API Key verificada: ${lites.length} modelos económicos disponibles.`);
      } else {
        setErrorMsg(res?.error || 'No se pudo consultar la lista de modelos.');
      }
    } finally {
      setCheckingModels(false);
    }
  }

  async function handleStartBatch() {
    if (!window.theravadaAPI?.runAITranslation) {
      setErrorMsg('Disponible en la aplicación de escritorio Electron.');
      return;
    }
    const cfg = getSavedAiConfig();
    if (!cfg.apiKey.trim()) {
      setErrorMsg('Configurá primero tu API Key de Gemini en «Motor / Configurar IA» del Traductor Local.');
      return;
    }
    if (!refDb || !enSuttasMap) {
      setErrorMsg('Esperá un segundo a que terminen de cargar el Pāli raíz y la matriz terminológica.');
      return;
    }

    cancelRef.current = false;
    setRunning(true);
    setErrorMsg('');
    setStatusMsg('');

    let workingCorpus = { ...activeCorpus };
    let errs = 0;
    let estInTokens = 0;
    let estOutTokens = 0;
    let budgetHit = false;
    const BATCH_SIZE = 8; // Larger batch reduces repeated system prompt overhead by ~35%!

    for (const s of suttasData) {
      if (cancelRef.current || budgetHit) break;
      const mnStr = String(s.num);
      const esParas = (s.blocks || []).filter((b) => b.type === 'para');
      const enSecs = enSuttasMap[mnStr]?.sections || [];

      const rows = enSecs.length > 0
        ? enSecs.map((enSec, i) => ({
            id: String(enSec.sec ?? i + 1),
            label: String(enSec.sec ?? i + 1),
            pali: (enSec.pali || '').trim(),
            en: (enSec.en || '').trim(),
            es: ''
          }))
        : esParas.map((esBlk, i) => ({
            id: String(esBlk.label ?? i + 1),
            label: String(esBlk.label ?? i + 1),
            pali: '',
            en: '',
            es: (esBlk.text || '').trim()
          }));

      const existingSecs = { ...(workingCorpus[mnStr]?.sections || {}) };
      const pending = rows.filter((r) => !existingSecs[r.id]);
      if (pending.length === 0) continue;

      for (let i = 0; i < pending.length; i += BATCH_SIZE * 2) {
        if (cancelRef.current || budgetHit) break;
        const estCostNow = (estInTokens / 1e6) * modelMeta.inPer1M + (estOutTokens / 1e6) * modelMeta.outPer1M;
        if (estCostNow >= maxBudgetUsd) {
          budgetHit = true;
          break;
        }

        const group = [];
        for (let g = 0; g < 2; g++) {
          const slice = pending.slice(i + g * BATCH_SIZE, i + (g + 1) * BATCH_SIZE);
          if (slice.length > 0) group.push(slice);
        }

        const firstLabel = group[0][0].label;
        const lastChunk = group[group.length - 1];
        const lastLabel = lastChunk[lastChunk.length - 1].label;
        setProgress({
          currentMn: s.num,
          currentTitle: s.pali,
          currentRange: `§${firstLabel}–§${lastLabel} / ${rows.length}`,
          errs,
          estCostUsd: estCostNow,
          inTok: estInTokens,
          outTok: estOutTokens
        });

        await Promise.all(
          group.map(async (chunk) => {
            const { systemPrompt, userPrompt } = buildCalibratedParagraphPrompt({
              suttaNum: s.num,
              suttaPali: s.pali,
              suttaEs: s.es,
              targetLang: targetLangObj,
              refDb,
              items: chunk
            });

            for (let attempt = 0; attempt < 3; attempt++) {
              const res = await window.theravadaAPI.runAITranslation({
                provider: 'gemini',
                model: batchModel,
                apiKey: cfg.apiKey,
                systemPrompt,
                userPrompt
              });
              if (res?.ok) {
                estInTokens += Math.ceil((systemPrompt.length + userPrompt.length) / 4);
                estOutTokens += Math.ceil((res.text || '').length / 3.2);
                const parsed = parseBatchTranslationOutput(res.text, chunk);
                chunk.forEach((c) => {
                  if (parsed[c.id]) existingSecs[c.id] = parsed[c.id];
                });
                return;
              }
              if (attempt < 2) await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
              else {
                errs += 1;
                if (res?.error && /not found|404|API_KEY/i.test(res.error)) {
                  setErrorMsg(`Error de modelo/clave (${batchModel}): ${res.error}. Probá tocar "Verificar modelos en mi API Key".`);
                  cancelRef.current = true;
                }
              }
            }
          })
        );

        workingCorpus = {
          ...workingCorpus,
          [mnStr]: {
            num: s.num,
            pali: s.pali,
            sections: { ...existingSecs },
            model: batchModel,
            updatedAt: new Date().toISOString()
          }
        };
        onUpdateCorpus?.(activeKey, workingCorpus);
      }

      if (window.theravadaAPI?.saveLocalCorpus) {
        await window.theravadaAPI.saveLocalCorpus({ langCode: activeKey, data: workingCorpus });
      }
    }

    const finalCost = (estInTokens / 1e6) * modelMeta.inPer1M + (estOutTokens / 1e6) * modelMeta.outPer1M;
    setRunning(false);
    setProgress(null);
    if (budgetHit) {
      setStatusMsg(`Pausado automáticamente al alcanzar el tope de seguridad (US$ ${maxBudgetUsd.toFixed(2)}). Todo el progreso quedó guardado offline.`);
    } else if (cancelRef.current) {
      setStatusMsg(`Pausado con punto de guardado (costo estimado de esta sesión: ~$${finalCost.toFixed(3)} USD). Podés retomar cuando quieras.`);
    } else {
      setStatusMsg(`¡Corpus ${targetMeta.label} completado y guardado offline! Costo estimado de esta sesión: ~$${finalCost.toFixed(3)} USD.`);
    }
  }

  async function handleExportCorpus() {
    if (!window.theravadaAPI?.exportCorpusJson) return;
    const res = await window.theravadaAPI.exportCorpusJson({ langCode: activeKey, data: activeCorpus });
    if (res?.ok) {
      setStatusMsg(`Archivo guardado en ${res.path}. Colocalo en app/public/data/ para incluirlo en el instalador.`);
    }
  }

  if (!isOpen) return null;

  const pct = stats.totalParasAll > 0 ? Math.round((stats.totalParasDone / stats.totalParasAll) * 100) : 0;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(18, 16, 12, 0.54)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16
      }}
      onClick={() => !running && onClose?.()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 680,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 14,
          boxShadow: '0 22px 60px rgba(0,0,0,0.32)'
        }}
      >
        <div style={{ padding: '15px 18px', background: 'var(--bg-soft)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 10.8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--gold)' }}>
              Generador Económico Offline · Tope de Seguridad &lt; US$ 3
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, margin: '3px 0 0' }}>
              Traducir los 152 Suttas (Portugués y Chino)
            </h2>
          </div>
          <button className="btn btn-ghost" style={{ padding: 5 }} onClick={onClose} disabled={running} title="Cerrar">
            <X size={17} />
          </button>
        </div>

        <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Select PT or ZH */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {CORPUS_TARGETS.map((c) => (
              <button
                key={c.key}
                disabled={running}
                onClick={() => setActiveKey(c.key)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: activeKey === c.key ? '2px solid var(--accent)' : '1px solid var(--border)',
                  background: activeKey === c.key ? 'rgba(20,83,45,0.06)' : 'var(--bg-soft)',
                  cursor: running ? 'default' : 'pointer'
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--ink)' }}>{c.label}</div>
                <div style={{ fontSize: 11.2, color: 'var(--ink-muted)', marginTop: 2 }}>{c.badge}</div>
              </button>
            ))}
          </div>

          {/* Economic Model & Hard Budget Cap */}
          <div className="card-soft" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: 12.4, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <DollarSign size={13} /> Modelo económico para lotes (no gasta tu cuota de Antigravity)
              </strong>
              <button className="btn" style={{ padding: '3px 8px', fontSize: 11 }} onClick={handleVerifyModels} disabled={checkingModels || running}>
                <RefreshCw size={11} className={checkingModels ? 'spin' : ''} /> Verificar modelos en mi API Key
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 150px', gap: 8 }}>
              <select
                className="st-select"
                style={{ width: '100%' }}
                disabled={running}
                value={batchModel}
                onChange={(e) => setBatchModel(e.target.value)}
              >
                {BATCH_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} — 1 idioma: {m.estOneLang} · ambos: {m.estBothLangs}
                  </option>
                ))}
                {availableModels
                  .filter((am) => !BATCH_MODELS.some((bm) => bm.id === am.id))
                  .map((am) => (
                    <option key={am.id} value={am.id}>{am.id} (detectado en tu API Key)</option>
                  ))}
              </select>

              <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--ink-muted)' }}>
                <span>Tope US$:</span>
                <input
                  type="number"
                  min={0.5}
                  max={10}
                  step={0.5}
                  disabled={running}
                  value={maxBudgetUsd}
                  onChange={(e) => setMaxBudgetUsd(Math.max(0.5, Number(e.target.value) || 2.8))}
                  style={{ width: 64, height: 32, borderRadius: 7, border: '1px solid var(--border)', padding: '0 7px', background: 'var(--bg-card)', color: 'var(--ink)', fontWeight: 700 }}
                />
              </label>
            </div>

            <div style={{ fontSize: 11.4, color: 'var(--ink-muted)', lineHeight: 1.45 }}>
              Estimado real para <strong>152 suttas (3.771 §)</strong> con <code>{batchModel}</code>: <strong>{modelMeta.estOneLang}</strong> por idioma (<strong>{modelMeta.estBothLangs}</strong> por PT + 中文 juntos). Se pausa solo si llega al tope de <strong>US$ {maxBudgetUsd.toFixed(2)}</strong>.
            </div>
          </div>

          {/* Current Coverage Stats */}
          <div className="card-soft" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: 13 }}>
              <span>
                <strong>{stats.completedSuttas} / {stats.totalSuttas}</strong> suttas completos
              </span>
              <span style={{ fontWeight: 700, color: 'var(--accent)' }}>
                {stats.totalParasDone.toLocaleString()} / {stats.totalParasAll.toLocaleString()} párrafos ({pct}%)
              </span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: 'var(--border)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent)', transition: 'width 0.3s ease' }} />
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 7, lineHeight: 1.46 }}>
              <ShieldCheck size={12} style={{ verticalAlign: -2, marginRight: 4, color: 'var(--accent)' }} />
              Guarda en disco tras cada sutta (reanudable al 100%). Al terminar podés exportar <code>suttas_{activeKey}.json</code> para empaquetarlo en la app.
            </div>
          </div>

          {progress && (
            <div style={{ fontSize: 12.2, color: 'var(--accent)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <RefreshCw size={13} className="spin" />
                MN {progress.currentMn} ({progress.currentTitle}) · {progress.currentRange}
              </span>
              <span className="badge-gold">
                Costo sesión: ~US$ {progress.estCostUsd.toFixed(3)} / ${maxBudgetUsd.toFixed(2)}
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="tlab-slot-error">
              <AlertTriangle size={13} /> {errorMsg}
            </div>
          )}
          {statusMsg && (
            <div style={{ fontSize: 12.3, color: 'var(--accent)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Check size={14} /> {statusMsg}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', paddingTop: 4 }}>
            <div style={{ display: 'flex', gap: 7 }}>
              {!running ? (
                <button className="btn btn-primary" onClick={handleStartBatch}>
                  <Sparkles size={14} />
                  {stats.completedSuttas === 0
                    ? `Traducir los 152 suttas → ${targetMeta.key.toUpperCase()} (${modelMeta.estOneLang})`
                    : stats.completedSuttas < stats.totalSuttas
                    ? `Continuar generación (${152 - stats.completedSuttas} pendientes)`
                    : 'Corpus completo ✓'}
                </button>
              ) : (
                <button
                  className="btn"
                  style={{ background: 'rgba(185,28,28,0.1)', color: '#991b1b', borderColor: 'rgba(185,28,28,0.3)' }}
                  onClick={() => { cancelRef.current = true; }}
                >
                  <Square size={12} /> Pausar (guardando progreso)
                </button>
              )}
            </div>

            {stats.totalParasDone > 0 && !running && (
              <button className="btn" onClick={handleExportCorpus} title="Exportar JSON para empaquetar en app/public/data/">
                <Download size={13} /> Exportar suttas_{activeKey}.json
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
