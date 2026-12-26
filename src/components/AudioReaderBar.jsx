import React, { useEffect, useRef, useState } from 'react';
import {
  Play, Pause, Square, SkipBack, SkipForward, Volume2, Settings, X, Loader2, Sparkles, RefreshCw, CheckCircle2
} from 'lucide-react';

const EDGE_VOICES_ES = [
  { id: 'es-AR-TomasNeural', label: 'Tomás · Argentina (ES · Neural gratis)' },
  { id: 'es-AR-ElenaNeural', label: 'Elena · Argentina (ES · Neural gratis)' },
  { id: 'es-ES-AlvaroNeural', label: 'Álvaro · España (ES · Neural gratis)' },
  { id: 'es-ES-ElviraNeural', label: 'Elvira · España (ES · Neural gratis)' },
  { id: 'es-MX-JorgeNeural', label: 'Jorge · México (ES · Neural gratis)' },
  { id: 'es-CO-GonzaloNeural', label: 'Gonzalo · Colombia (ES · Neural gratis)' }
];

const EDGE_VOICES_EN = [
  { id: 'en-US-GuyNeural', label: 'Guy · US English (EN · Free Neural)' },
  { id: 'en-US-AriaNeural', label: 'Aria · US English (EN · Free Neural)' },
  { id: 'en-GB-RyanNeural', label: 'Ryan · British English (EN · Free Neural)' },
  { id: 'en-AU-WilliamNeural', label: 'William · Australian English (EN · Free Neural)' }
];

const EDGE_VOICES_PT = [
  { id: 'pt-BR-AntonioNeural', label: 'Antônio · Brasil (PT · Neural grátis)' },
  { id: 'pt-BR-FranciscaNeural', label: 'Francisca · Brasil (PT · Neural grátis)' },
  { id: 'pt-PT-DuarteNeural', label: 'Duarte · Portugal (PT · Neural grátis)' },
  { id: 'pt-PT-RaquelNeural', label: 'Raquel · Portugal (PT · Neural grátis)' }
];

const EDGE_VOICES_ZH = [
  { id: 'zh-TW-HsiaoChenNeural', label: '曉臻 · 繁體中文 (ZH-TW · 免費神經語音)' },
  { id: 'zh-TW-HsiaoYuNeural', label: '曉雨 · 繁體中文 (ZH-TW · 免費神經語音)' },
  { id: 'zh-CN-YunxiNeural', label: '云希 · 中文男聲 (ZH · 免費神經語音)' },
  { id: 'zh-CN-XiaoxiaoNeural', label: '晓晓 · 中文女聲 (ZH · 免費神經語音)' }
];

const EDGE_VOICES = [...EDGE_VOICES_ES, ...EDGE_VOICES_EN, ...EDGE_VOICES_PT, ...EDGE_VOICES_ZH];

const DEFAULT_VOICE_BY_LANG = {
  es: 'es-AR-TomasNeural',
  en: 'en-US-GuyNeural',
  pt: 'pt-BR-AntonioNeural',
  zh: 'zh-TW-HsiaoChenNeural'
};

function resolveVoiceForLang(currentVoice, langCode) {
  const prefix = langCode === 'zh' ? 'zh-' : langCode === 'pt' ? 'pt-' : langCode === 'en' ? 'en-' : 'es-';
  const validIds = new Set(EDGE_VOICES.map((v) => v.id));
  if (currentVoice && currentVoice.startsWith(prefix) && validIds.has(currentVoice)) return currentVoice;
  return DEFAULT_VOICE_BY_LANG[langCode] || 'es-AR-TomasNeural';
}

const FALLBACK_ELEVEN_VOICES = [
  { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam', category: 'premade' },
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel', category: 'premade' }
];

export default function AudioReaderBar({
  title,
  items,
  activeIndex,
  onActiveIndexChange,
  isOpen,
  onClose,
  speechLang = 'es'
}) {
  const [engine, setEngine] = useState(() => localStorage.getItem('tts_engine') || 'edge');
  const [edgeVoice, setEdgeVoice] = useState(() => localStorage.getItem('tts_edge_voice') || 'es-AR-TomasNeural');
  const [rate, setRate] = useState(() => parseFloat(localStorage.getItem('tts_rate') || '1.0'));
  const [elevenKey, setElevenKey] = useState(() => localStorage.getItem('tts_eleven_key') || '');
  const [elevenVoice, setElevenVoice] = useState(() => localStorage.getItem('tts_eleven_voice') || '5VgdpNxWgMIhe51dTjhI');

  const [elevenInfo, setElevenInfo] = useState(null);
  const [elevenLoading, setElevenLoading] = useState(false);

  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  const audioRef = useRef(null);
  const playingRef = useRef(false);
  const idxRef = useRef(activeIndex);
  idxRef.current = activeIndex;

  useEffect(() => {
    localStorage.setItem('tts_engine', engine);
    localStorage.setItem('tts_edge_voice', edgeVoice);
    localStorage.setItem('tts_rate', String(rate));
    localStorage.setItem('tts_eleven_key', elevenKey);
    localStorage.setItem('tts_eleven_voice', elevenVoice);
  }, [engine, edgeVoice, rate, elevenKey, elevenVoice]);

  const refreshElevenInfo = async (keyOverride) => {
    if (!window.theravadaAPI?.getElevenInfo) return;
    setElevenLoading(true);
    const info = await window.theravadaAPI.getElevenInfo(keyOverride !== undefined ? keyOverride : elevenKey);
    setElevenInfo(info);
    if (info?.ok && info.connected && info.voices?.length) {
      if (!info.voices.some((v) => v.id === elevenVoice)) {
        setElevenVoice(info.voices[0].id);
      }
    }
    setElevenLoading(false);
  };

  useEffect(() => {
    if ((engine === 'elevenlabs' || showSettings) && !elevenInfo && !elevenLoading) {
      refreshElevenInfo();
    }
  }, [engine, showSettings]);

  const stopAll = () => {
    playingRef.current = false;
    setPlaying(false);
    setLoading(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  };

  useEffect(() => () => stopAll(), []);
  useEffect(() => { stopAll(); setError(''); }, [title, speechLang]);
  useEffect(() => {
    const resolved = resolveVoiceForLang(edgeVoice, speechLang);
    if (resolved !== edgeVoice) setEdgeVoice(resolved);
  }, [speechLang]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, [rate]);

  const speakAt = async (index) => {
    if (!items || index < 0 || index >= items.length) {
      stopAll();
      return;
    }
    setError('');
    onActiveIndexChange(index);
    const current = items[index];
    playingRef.current = true;
    setPlaying(true);

    const effectiveVoice = resolveVoiceForLang(edgeVoice, speechLang);

    if (engine === 'macos') {
      if (!window.speechSynthesis) {
        setError('Síntesis de voz del sistema no disponible.');
        stopAll();
        return;
      }
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(current.text);
      const voices = window.speechSynthesis.getVoices();
      const targetPrefix = speechLang === 'zh' ? 'zh' : speechLang === 'pt' ? 'pt' : speechLang === 'en' ? 'en' : 'es';
      const preferredRx = speechLang === 'zh'
        ? /Meijia|Sinji|Tingting|Mei-Jia|Yu-shu|Hsiao/i
        : speechLang === 'pt'
          ? /Luciana|Felipe|Joana|Antônio|Francisca|Maria/i
          : speechLang === 'en'
            ? /Daniel|Samantha|Alex|Karen|Arthur/i
            : /Paulina|Mónica|Monica|Jorge|Juan|Helena|Sabina/i;
      const matchedVoice = voices.find((v) => v.lang?.toLowerCase().startsWith(targetPrefix) && preferredRx.test(v.name))
        || voices.find((v) => v.lang?.toLowerCase().startsWith(targetPrefix));
      if (matchedVoice) utt.voice = matchedVoice;
      utt.lang = speechLang === 'zh' ? 'zh-TW' : speechLang === 'pt' ? 'pt-BR' : speechLang === 'en' ? 'en-US' : 'es-ES';
      utt.rate = rate;
      utt.onend = () => {
        if (playingRef.current && idxRef.current === index) speakAt(index + 1);
      };
      utt.onerror = () => { if (playingRef.current) stopAll(); };
      window.speechSynthesis.speak(utt);
      return;
    }

    if (!window.theravadaAPI?.synthesizeSpeech) {
      setError('Puente de audio no disponible.');
      stopAll();
      return;
    }

    setLoading(true);
    const res = await window.theravadaAPI.synthesizeSpeech({
      text: current.text,
      engine,
      voice: effectiveVoice,
      elevenApiKey: elevenKey,
      elevenVoiceId: elevenVoice
    });
    setLoading(false);

    if (!playingRef.current) return;
    if (!res.ok) {
      setError(res.error || 'Error generando audio.');
      setPlaying(false);
      playingRef.current = false;
      return;
    }

    if (engine === 'elevenlabs' && !res.fromCache) {
      // Refresh remaining credits in background after a fresh ElevenLabs call
      refreshElevenInfo().catch(() => {});
    }

    if (!audioRef.current) audioRef.current = new Audio();
    const audio = audioRef.current;
    audio.src = res.dataUrl;
    audio.playbackRate = rate;
    audio.onended = () => {
      if (playingRef.current) speakAt(index + 1);
    };
    audio.onerror = () => {
      setError('Error al reproducir el fragmento de audio.');
      stopAll();
    };
    try {
      await audio.play();
      if (engine === 'edge' && index + 1 < items.length) {
        window.theravadaAPI.synthesizeSpeech({
          text: items[index + 1].text,
          engine: 'edge',
          voice: effectiveVoice
        }).catch(() => {});
      }
    } catch (e) {
      setError(`No se pudo iniciar la reproducción: ${e.message}`);
      stopAll();
    }
  };

  const togglePlay = () => {
    if (playing) {
      if (engine === 'macos') {
        stopAll();
      } else if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        playingRef.current = false;
        setPlaying(false);
      } else {
        stopAll();
      }
    } else {
      if (engine !== 'macos' && audioRef.current && audioRef.current.src && audioRef.current.currentTime > 0 && !audioRef.current.ended) {
        playingRef.current = true;
        setPlaying(true);
        audioRef.current.play().catch(() => speakAt(Math.max(0, activeIndex)));
      } else {
        speakAt(activeIndex >= 0 ? activeIndex : 0);
      }
    }
  };

  if (!isOpen || !items || !items.length) return null;

  const currentIdx = activeIndex >= 0 ? activeIndex : 0;
  const currentItem = items[currentIdx] || items[0];
  const totalChars = items.reduce((acc, it) => acc + (it.text?.length || 0), 0);
  const elevenVoicesList = (elevenInfo?.voices?.length ? elevenInfo.voices : FALLBACK_ELEVEN_VOICES);
  const activeElevenName = elevenVoicesList.find((v) => v.id === elevenVoice)?.name || 'Voz ElevenLabs';

  return (
    <div className="audio-dock">
      <div className="audio-dock-main">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--accent)', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {loading ? <Loader2 size={16} className="spin" /> : <Volume2 size={16} />}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {title} · <span style={{ color: 'var(--accent)' }}>§{currentItem.label}</span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--ink-subtle)' }}>
              Párrafo {currentIdx + 1} de {items.length} ·{' '}
              {engine === 'edge' && `Voz Neural gratis (${EDGE_VOICES.find((v) => v.id === edgeVoice)?.label.split(' · ')[0]})`}
              {engine === 'macos' && 'Voz del Sistema (100% Offline)'}
              {engine === 'elevenlabs' && `ElevenLabs (${activeElevenName}${elevenInfo?.connected ? ` · ${elevenInfo.remaining.toLocaleString('es-AR')} créditos libres` : ''})`}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button className="btn" style={{ padding: '6px 8px' }} disabled={currentIdx <= 0} onClick={() => speakAt(Math.max(0, currentIdx - 1))} title="Párrafo anterior">
            <SkipBack size={14} />
          </button>
          <button className="btn btn-primary" style={{ padding: '7px 14px' }} onClick={togglePlay}>
            {playing ? <><Pause size={14} /> Pausar</> : <><Play size={14} /> Escuchar</>}
          </button>
          <button className="btn" style={{ padding: '6px 8px' }} disabled={currentIdx >= items.length - 1} onClick={() => speakAt(Math.min(items.length - 1, currentIdx + 1))} title="Siguiente párrafo">
            <SkipForward size={14} />
          </button>
          <button className="btn" style={{ padding: '6px 8px' }} onClick={stopAll} title="Detener">
            <Square size={13} />
          </button>

          <select
            value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value))}
            style={{ padding: '5px 7px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-soft)', color: 'var(--ink)', fontSize: 12, fontWeight: 600 }}
            title="Velocidad de lectura"
          >
            {[0.8, 0.9, 1.0, 1.15, 1.3, 1.5].map((r) => (
              <option key={r} value={r}>{r}×</option>
            ))}
          </select>

          <button className={`btn ${showSettings ? 'btn-primary' : ''}`} style={{ padding: '6px 9px' }} onClick={() => setShowSettings((s) => !s)}>
            <Settings size={14} /> Voz
          </button>

          <button className="btn btn-ghost" style={{ padding: 5 }} onClick={() => { stopAll(); onClose(); }} title="Cerrar lector">
            <X size={15} />
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '6px 14px', fontSize: 12, color: '#A13A28', background: '#FDF2F0', borderTop: '1px solid #F0D0CA' }}>
          {error}
        </div>
      )}

      {showSettings && (
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-soft)', fontSize: 12.5 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
            <strong style={{ fontSize: 11.5, textTransform: 'uppercase', color: 'var(--ink-muted)' }}>Motor de voz:</strong>
            <button className={`chip ${engine === 'edge' ? 'active' : ''}`} onClick={() => { stopAll(); setEngine('edge'); }}>
              <Sparkles size={11} /> Neural Gratis (Ilimitada)
            </button>
            <button className={`chip ${engine === 'elevenlabs' ? 'active' : ''}`} onClick={() => { stopAll(); setEngine('elevenlabs'); }}>
              ElevenLabs (Tu cuenta)
            </button>
            <button className={`chip ${engine === 'macos' ? 'active' : ''}`} onClick={() => { stopAll(); setEngine('macos'); }}>
              Sistema Offline (Sin internet)
            </button>
          </div>

          {engine === 'edge' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span>Narrador ({speechLang.toUpperCase()}):</span>
              <select
                value={resolveVoiceForLang(edgeVoice, speechLang)}
                onChange={(e) => { stopAll(); setEdgeVoice(e.target.value); }}
                style={{ padding: '5px 9px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elev)', color: 'var(--ink)', fontSize: 12.5 }}
              >
                {EDGE_VOICES.map((v) => (
                  <option key={v.id} value={v.id}>{v.label}</option>
                ))}
              </select>
              <span style={{ fontSize: 11.5, color: 'var(--accent)' }}>
                Sin límite de créditos · Caché local automático.
              </span>
            </div>
          )}

          {engine === 'macos' && (
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
              Usa la voz instalada en tu sistema operativo (macOS / Windows) en el idioma activo (EN / ES / PT / 中文) — funciona 100% sin conexión.
            </div>
          )}

          {engine === 'elevenlabs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                {elevenInfo?.connected ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="badge-mn">
                      <CheckCircle2 size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
                      Plan {elevenInfo.tier} · {elevenInfo.remaining.toLocaleString('es-AR')} / {elevenInfo.limit.toLocaleString('es-AR')} chars libres
                    </span>
                    {elevenInfo.nextReset && (
                      <span style={{ fontSize: 11.5, color: 'var(--ink-subtle)' }}>Renueva: {elevenInfo.nextReset}</span>
                    )}
                    {elevenInfo.source === 'local-file' && (
                      <span style={{ fontSize: 11, color: 'var(--accent)' }}>(Clave local detectada)</span>
                    )}
                  </div>
                ) : (
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    Pegá tu API Key de ElevenLabs para ver tu saldo y tus voces propias.
                  </span>
                )}
                <button className="btn" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => refreshElevenInfo()} disabled={elevenLoading}>
                  <RefreshCw size={11} className={elevenLoading ? 'spin' : ''} /> Actualizar saldo
                </button>
              </div>

              <div style={{ fontSize: 11.6, color: 'var(--gold)' }}>
                Este texto tiene <strong>{totalChars.toLocaleString('es-AR')} chars</strong> (párrafo actual: <strong>{currentItem.text.length}</strong>). Cada párrafo narrado se guarda en caché local para nunca gastar dos veces.
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <select
                  value={elevenVoice}
                  onChange={(e) => { stopAll(); setElevenVoice(e.target.value); }}
                  style={{ flex: 1, minWidth: 210, padding: '5px 9px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elev)', color: 'var(--ink)', fontSize: 12.2 }}
                >
                  {elevenVoicesList.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.category})
                    </option>
                  ))}
                </select>
                <input
                  type="password"
                  value={elevenKey}
                  onChange={(e) => setElevenKey(e.target.value)}
                  onBlur={() => elevenKey && refreshElevenInfo(elevenKey)}
                  placeholder={elevenInfo?.source === 'local-file' ? 'Usando clave local (opcional: pegar otra)' : 'Pegá tu xi-api-key de ElevenLabs…'}
                  style={{ flex: 1, minWidth: 210, padding: '5px 9px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elev)', color: 'var(--ink)', fontSize: 12 }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
