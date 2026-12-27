import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  X, Play, Headphones, ExternalLink, Clock, Video, Volume2, Sparkles,
  Subtitles, List, Search, CheckCircle2
} from 'lucide-react';

function fmtTime(sec = 0) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}

export default function MediaLectureModal({
  session, // { mn, suttaTitle, kind: 'video'|'audio', videoId?, startSec?, title?, snippet?, paraLabel?, media }
  lang = 'es',
  onClose
}) {
  const [activeKind, setActiveKind] = useState(session?.kind || 'video');
  const [activeVideoId, setActiveVideoId] = useState(session?.videoId || '');
  const [startSec, setStartSec] = useState(session?.startSec || 0);
  const [activeTitle, setActiveTitle] = useState(session?.title || '');
  const [activeSnippet, setActiveSnippet] = useState(session?.snippet || '');
  const [activeParaLabel, setActiveParaLabel] = useState(session?.paraLabel || '');
  const [activeAudioUrl, setActiveAudioUrl] = useState(session?.audioUrl || '');
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [enableCaptions, setEnableCaptions] = useState(false);
  const [voiceEnhance, setVoiceEnhance] = useState(true);
  const [volumeBoost, setVolumeBoost] = useState(1.35); // 1.0 | 1.35 | 1.8

  // Calibrated Bhikkhu Bodhi Subtitles (ES / PT / ZH / EN Pāli) + YouTube IFrame Live Sync
  const [subData, setSubData] = useState(null); // { videoId, mn, title, langs?, cues: [{ s, e, en, es, pt?, zh? }] }
  const [subLoading, setSubLoading] = useState(false);
  const initialSubMode = ['es', 'pt', 'zh', 'en'].includes(lang) ? lang : 'es';
  const [subMode, setSubMode] = useState(initialSubMode); // 'es' | 'pt' | 'zh' | 'en' | 'dual' | 'off'
  const [showTranscript, setShowTranscript] = useState(false);
  const [transcriptQuery, setTranscriptQuery] = useState('');
  const [currentTimeSec, setCurrentTimeSec] = useState(session?.startSec || 0);
  const [ytSynced, setYtSynced] = useState(false);

  useEffect(() => {
    if (['es', 'pt', 'zh', 'en'].includes(lang)) setSubMode(lang);
  }, [lang]);

  const iframeRef = useRef(null);
  const transcriptListRef = useRef(null);
  const activeCueRowRef = useRef(null);
  const ytSyncedRef = useRef(false);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const dspRef = useRef(null); // { hp, presence, deHiss, comp, gain }

  useEffect(() => {
    ytSyncedRef.current = ytSynced;
  }, [ytSynced]);

  useEffect(() => {
    if (!session) return;
    const videos = session.media?.videos || [];
    const audios = session.media?.audios || [];
    const wantKind = session.kind || (videos.length ? 'video' : 'audio');
    setActiveKind(wantKind);
    if (wantKind === 'video') {
      const vid = session.videoId || videos[0]?.videoId || '';
      const vObj = videos.find((v) => v.videoId === vid) || videos[0];
      setActiveVideoId(vid);
      const initStart = session.startSec || 0;
      setStartSec(initStart);
      setCurrentTimeSec(initStart);
      setYtSynced(false);
      setActiveTitle(session.title || vObj?.title || '');
      setActiveSnippet(session.snippet || '');
      setActiveParaLabel(session.paraLabel || '');
    } else {
      const aUrl = session.audioUrl || audios[0]?.url || '';
      const aObj = audios.find((a) => a.url === aUrl) || audios[0];
      setActiveAudioUrl(aUrl);
      setActiveTitle(session.title || aObj?.title || '');
      setActiveSnippet('');
      setActiveParaLabel('');
    }
  }, [session]);

  // Fetch calibrated subtitles for the active YouTube video (local cache -> Firebase Hosting CDN)
  useEffect(() => {
    if (activeKind !== 'video' || !activeVideoId) {
      setSubData(null);
      setSubLoading(false);
      return;
    }
    let cancelled = false;
    setSubLoading(true);
    setSubData(null);
    setTranscriptQuery('');

    const loadSubs = async () => {
      try {
        if (window.theravadaAPI?.fetchVideoSubtitles) {
          const res = await window.theravadaAPI.fetchVideoSubtitles(activeVideoId);
          if (!cancelled) {
            setSubData(res?.ok && res?.data?.cues?.length ? res.data : null);
          }
        } else {
          const r = await fetch(`https://majjhima-enciclopedia.web.app/subtitles/${encodeURIComponent(activeVideoId)}.json`);
          if (r.ok) {
            const d = await r.json();
            if (!cancelled && Array.isArray(d?.cues) && d.cues.length) {
              setSubData(d);
            }
          }
        }
      } catch (_) {
        if (!cancelled) setSubData(null);
      } finally {
        if (!cancelled) setSubLoading(false);
      }
    };
    loadSubs();
    return () => { cancelled = true; };
  }, [activeKind, activeVideoId]);

  // Listen to YouTube IFrame Player API postMessage updates (infoDelivery.currentTime)
  useEffect(() => {
    if (activeKind !== 'video' || !activeVideoId) return;
    const onMessage = (e) => {
      if (!e.origin || !/youtube(-nocookie)?\.com$/i.test(e.origin.replace(/^https?:\/\//i, ''))) return;
      let msg = e.data;
      if (typeof msg === 'string') {
        try { msg = JSON.parse(msg); } catch (_) { return; }
      }
      if (!msg || typeof msg !== 'object') return;
      if (msg.event === 'infoDelivery' && msg.info) {
        if (typeof msg.info.currentTime === 'number' && !Number.isNaN(msg.info.currentTime)) {
          setCurrentTimeSec(msg.info.currentTime);
          if (!ytSyncedRef.current) setYtSynced(true);
        }
      } else if (msg.event === 'onReady') {
        if (!ytSyncedRef.current) setYtSynced(true);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [activeKind, activeVideoId]);

  // Handshake with YouTube iframe so it starts emitting currentTime ~4x/second
  const sendYtHandshake = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
      win.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), '*');
    } catch (_) {}
  };

  useEffect(() => {
    if (activeKind !== 'video' || !activeVideoId) return;
    setYtSynced(false);
    let tries = 0;
    const iv = setInterval(() => {
      if (ytSyncedRef.current || tries >= 12) {
        clearInterval(iv);
        return;
      }
      tries += 1;
      sendYtHandshake();
    }, 650);
    return () => clearInterval(iv);
  }, [activeKind, activeVideoId, startSec, enableCaptions]);

  // Determine the currently active subtitle cue index for currentTimeSec
  const activeCueIndex = useMemo(() => {
    const cues = subData?.cues;
    if (!cues || !cues.length) return -1;
    const t = currentTimeSec;
    // Exact range match first
    for (let i = 0; i < cues.length; i++) {
      if (t >= cues[i].s - 0.25 && t <= cues[i].e + 0.6) return i;
    }
    // Nearest preceding cue within 5s (keeps caption readable across brief pauses)
    let best = -1;
    for (let i = 0; i < cues.length; i++) {
      if (cues[i].s <= t) best = i;
      else break;
    }
    if (best >= 0 && t - cues[best].e <= 5.5) return best;
    return best >= 0 ? best : 0;
  }, [subData, currentTimeSec]);

  // Filtered transcript cues for search box inside the expandable reader (searches ES, PT, ZH and EN)
  const filteredCues = useMemo(() => {
    const cues = subData?.cues || [];
    const q = transcriptQuery.trim().toLowerCase();
    if (!q) return cues.map((c, idx) => ({ ...c, _idx: idx }));
    return cues
      .map((c, idx) => ({ ...c, _idx: idx }))
      .filter(
        (c) =>
          (c.es || '').toLowerCase().includes(q) ||
          (c.pt || '').toLowerCase().includes(q) ||
          (c.zh || '').toLowerCase().includes(q) ||
          (c.en || '').toLowerCase().includes(q)
      );
  }, [subData, transcriptQuery]);

  // Auto-keep active cue centered inside transcript drawer when open and not filtering
  useEffect(() => {
    if (!showTranscript || transcriptQuery.trim() || activeCueIndex < 0) return;
    const container = transcriptListRef.current;
    const row = activeCueRowRef.current;
    if (!container || !row) return;
    const targetTop = row.offsetTop - container.offsetTop - container.clientHeight / 2 + row.clientHeight / 2;
    container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  }, [activeCueIndex, showTranscript, transcriptQuery]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, activeAudioUrl]);

  // Attach real-time Web Audio API Voice Enhancer (High-Pass + Vocal Presence EQ + De-Hiss + Compressor + Boost) to Bodhi Monastery MP3s
  useEffect(() => {
    if (activeKind !== 'audio' || !activeAudioUrl || !audioRef.current) return;
    let ctx = audioCtxRef.current;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        audioCtxRef.current = ctx;
      }
      const el = audioRef.current;
      if (!el._mnAudioSourceNode) {
        const src = ctx.createMediaElementSource(el);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 95;

        const presence = ctx.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 2800;
        presence.Q.value = 1.1;
        presence.gain.value = 5.0;

        const deHiss = ctx.createBiquadFilter();
        deHiss.type = 'highshelf';
        deHiss.frequency.value = 7500;
        deHiss.gain.value = -4.5;

        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -24;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.008;
        comp.release.value = 0.22;

        const gain = ctx.createGain();
        gain.gain.value = 1.35;

        src.connect(hp);
        hp.connect(presence);
        presence.connect(deHiss);
        deHiss.connect(comp);
        comp.connect(gain);
        gain.connect(ctx.destination);

        el._mnAudioSourceNode = src;
        dspRef.current = { hp, presence, deHiss, comp, gain };
      }
      const onPlay = () => {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      };
      el.addEventListener('play', onPlay);
      return () => el.removeEventListener('play', onPlay);
    } catch (_) {
      // Safe fallback to native browser <audio> output
    }
  }, [activeKind, activeAudioUrl]);

  useEffect(() => {
    const dsp = dspRef.current;
    if (!dsp) return;
    dsp.hp.frequency.value = voiceEnhance ? 95 : 10;
    dsp.presence.gain.value = voiceEnhance ? 5.0 : 0;
    dsp.deHiss.gain.value = voiceEnhance ? -4.5 : 0;
    dsp.comp.ratio.value = voiceEnhance ? 4 : 1;
    dsp.gain.gain.value = voiceEnhance ? volumeBoost : 1.0;
  }, [voiceEnhance, volumeBoost, activeAudioUrl]);

  if (!session) return null;

  const isEn = lang === 'en';
  const videos = session.media?.videos || [];
  const audios = session.media?.audios || [];
  const anchors = session.media?.anchors || {};
  const anchorEntries = Object.entries(anchors).sort((a, b) => (parseInt(a[0], 10) || 0) - (parseInt(b[0], 10) || 0));

  const openExternal = (url) => {
    if (!url) return;
    if (window.theravadaAPI?.openExternal) window.theravadaAPI.openExternal(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
  };

  const isHttpOrigin =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:');
  const ytOriginParam = isHttpOrigin ? `&origin=${encodeURIComponent(window.location.origin)}` : '';

  const ytEmbedUrl = activeVideoId
    ? `https://www.youtube.com/embed/${activeVideoId}?start=${Math.max(0, Math.floor(startSec || 0))}&autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1${ytOriginParam}${enableCaptions ? '&cc_load_policy=1&cc_lang_pref=en' : ''}`
    : '';
  const ytWatchUrl = activeVideoId
    ? `https://www.youtube.com/watch?v=${activeVideoId}${Math.floor(currentTimeSec || startSec || 0) > 0 ? `&t=${Math.floor(currentTimeSec || startSec || 0)}s` : ''}`
    : '';

  const seekVideoTo = (sec) => {
    const target = Math.max(0, Math.floor(sec || 0));
    setCurrentTimeSec(target);
    if (ytSyncedRef.current && iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'seekTo', args: [target, true] }),
          '*'
        );
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
          '*'
        );
        return;
      } catch (_) {}
    }
    setStartSec(target);
  };

  const activeCue = subData?.cues && activeCueIndex >= 0 ? subData.cues[activeCueIndex] : null;
  const hasPtSubs = Boolean(subData?.cues?.some((c) => c?.pt));
  const hasZhSubs = Boolean(subData?.cues?.some((c) => c?.zh));
  const dualPrimaryKey = lang === 'pt' && hasPtSubs ? 'pt' : lang === 'zh' && hasZhSubs ? 'zh' : 'es';
  const getCueText = (cue, mode) => {
    if (!cue) return '';
    if (mode === 'pt') return cue.pt || cue.es || cue.en || '';
    if (mode === 'zh') return cue.zh || cue.es || cue.en || '';
    if (mode === 'en') return cue.en || '';
    return cue.es || cue.en || '';
  };

  return (
    <div className="modal-backdrop" style={{ zIndex: 280 }} onClick={onClose}>
      <div className="modal-card media-lecture-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="whats-new-hero" style={{ padding: '14px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                <span className="yt-badge-pill">▶ Ven. Bhikkhu Bodhi</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#E8C574' }}>
                  MN {session.mn} {activeParaLabel ? `· §${activeParaLabel}` : ''}
                </span>
                {activeKind === 'video' && startSec > 0 && (
                  <span style={{ fontSize: 10.5, fontWeight: 700, padding: '1px 7px', borderRadius: 99, background: 'rgba(212,164,78,0.28)', color: '#FBF5E6' }}>
                    <Clock size={10} style={{ verticalAlign: -1, marginRight: 3 }} />
                    Inicia en {fmtTime(startSec)}
                  </span>
                )}
              </div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, margin: '4px 0 0', color: '#FBF5E6', lineHeight: 1.25 }}>
                {session.suttaTitle}
              </h2>
              {activeTitle && (
                <div style={{ fontSize: 11.8, color: '#C9DCCB', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeTitle}
                </div>
              )}
            </div>
            <button className="btn btn-ghost" style={{ padding: 5, color: '#F4E8CD' }} onClick={onClose} title="Cerrar">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body" style={{ padding: '14px 18px', gap: 12 }}>
          {/* Mode Switcher when sutta has BOTH YouTube videos & Bodhi Monastery MP3s */}
          {videos.length > 0 && audios.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                className={`btn ${activeKind === 'video' ? 'btn-primary' : ''}`}
                style={{ fontSize: 12, padding: '5px 11px' }}
                onClick={() => {
                  setActiveKind('video');
                  if (!activeVideoId && videos[0]) {
                    setActiveVideoId(videos[0].videoId);
                    setActiveTitle(videos[0].title);
                    setStartSec(0);
                  }
                }}
              >
                <Video size={13} /> Videos Chuang Yen ({videos.length})
              </button>
              <button
                className={`btn ${activeKind === 'audio' ? 'btn-primary' : ''}`}
                style={{ fontSize: 12, padding: '5px 11px' }}
                onClick={() => {
                  setActiveKind('audio');
                  if (!activeAudioUrl && audios[0]) {
                    setActiveAudioUrl(audios[0].url);
                    setActiveTitle(audios[0].title);
                  }
                }}
              >
                <Headphones size={13} /> Audios Bodhi Monastery ({audios.length})
              </button>
            </div>
          )}

          {/* MAIN PLAYER STAGE */}
          {activeKind === 'video' && activeVideoId ? (
            <div style={{ flexShrink: 0 }}>
              <div className="media-yt-frame-wrap">
                <iframe
                  ref={iframeRef}
                  key={`${activeVideoId}-${startSec}-${enableCaptions ? 'cc' : 'nocc'}`}
                  src={ytEmbedUrl}
                  title={activeTitle || `MN ${session.mn} Bhikkhu Bodhi`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  onLoad={() => {
                    sendYtHandshake();
                    setTimeout(sendYtHandshake, 600);
                  }}
                />
              </div>

              {/* CALIBRATED BHIKKHU BODHI SYNCED SUBTITLE BAR & INTERACTIVE TRANSCRIPT */}
              <div className="media-sub-box">
                <div className="media-sub-header">
                  <div className="media-sub-title">
                    <Subtitles size={13} />
                    <span>
                      {isEn ? 'Calibrated Subtitles · Ven. Bhikkhu Bodhi' : 'Subtítulos Calibrados · Ven. Bhikkhu Bodhi'}
                    </span>
                    {subData && ytSynced && (
                      <span
                        title={isEn ? 'Synced live with YouTube timer' : 'Sincronizado en vivo con el reproductor'}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 700, color: '#15803D', marginLeft: 4 }}
                      >
                        <span className="media-sub-sync-dot" />
                        {fmtTime(currentTimeSec)}
                      </span>
                    )}
                  </div>

                  {subData && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                      {[
                        { id: 'es', label: 'ES', available: true },
                        { id: 'pt', label: 'PT', available: hasPtSubs },
                        { id: 'zh', label: '中文', available: hasZhSubs },
                        { id: 'en', label: 'EN (Pāli)', available: true },
                        { id: 'dual', label: `${dualPrimaryKey === 'pt' ? 'PT' : dualPrimaryKey === 'zh' ? '中文' : 'ES'} + EN`, available: true },
                        { id: 'off', label: isEn ? 'Hide' : 'Ocultar', available: true }
                      ]
                        .filter((m) => m.available)
                        .map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            className={`chip ${subMode === m.id ? 'active' : ''}`}
                            style={{ fontSize: 10.5, padding: '2px 7px' }}
                            onClick={() => setSubMode(m.id)}
                          >
                            {m.label}
                          </button>
                        ))}
                      <button
                        type="button"
                        className={`chip ${showTranscript ? 'active' : ''}`}
                        style={{ fontSize: 10.5, padding: '2px 8px' }}
                        onClick={() => setShowTranscript((v) => !v)}
                        title={isEn ? 'Open clickable full lecture transcript' : 'Abrir transcripción completa (clic para saltar en el video)'}
                      >
                        <List size={11} /> {isEn ? 'Transcript' : 'Transcripción'} ({subData.cues.length})
                      </button>
                    </div>
                  )}
                </div>

                {subLoading ? (
                  <div className="media-sub-empty">
                    <span>{isEn ? 'Loading calibrated subtitles…' : 'Buscando subtítulos calibrados de esta charla…'}</span>
                  </div>
                ) : subData ? (
                  <>
                    {subMode !== 'off' && (
                      <>
                        <div className="media-sub-stage">
                          {activeCue ? (
                            <>
                              {subMode === 'dual' ? (
                                <>
                                  <div className="media-sub-stage-es">{getCueText(activeCue, dualPrimaryKey)}</div>
                                  {activeCue.en && <div className="media-sub-stage-en">{activeCue.en}</div>}
                                </>
                              ) : subMode === 'en' ? (
                                <div className="media-sub-stage-en primary-lang">{activeCue.en}</div>
                              ) : (
                                <div className="media-sub-stage-es">{getCueText(activeCue, subMode)}</div>
                              )}
                            </>
                          ) : (
                            <div className="media-sub-stage-en">
                              {isEn ? 'Press Play to follow live calibrated subtitles.' : 'Presioná Play en el video para seguir los subtítulos en vivo.'}
                            </div>
                          )}
                        </div>
                        <div className="media-sub-stage-meta">
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <CheckCircle2 size={11} color="#4ADE80" />
                            {isEn
                              ? 'Pāli & doctrinal terms verified against Majjhima Nikāya'
                              : 'Términos Pāli y doctrina calibrados con las notas de Bhikkhu Bodhi'}
                          </span>
                          {activeCue && (
                            <span style={{ fontFamily: 'ui-monospace, monospace' }}>
                              {fmtTime(activeCue.s)} – {fmtTime(activeCue.e)}
                            </span>
                          )}
                        </div>
                      </>
                    )}

                    {showTranscript && (
                      <div className="media-sub-transcript">
                        <div className="media-sub-search-bar">
                          <Search size={13} color="var(--ink-subtle)" />
                          <input
                            type="text"
                            value={transcriptQuery}
                            onChange={(e) => setTranscriptQuery(e.target.value)}
                            placeholder={isEn ? 'Search inside this lecture (e.g. mūla, nibbāna, dukkha)…' : 'Buscar en esta charla (ej. mūla, raíz, 涅槃, dukkha)…'}
                          />
                          {transcriptQuery && (
                            <button
                              type="button"
                              className="btn btn-ghost"
                              style={{ padding: '2px 6px', fontSize: 11 }}
                              onClick={() => setTranscriptQuery('')}
                            >
                              {isEn ? 'Clear' : 'Limpiar'}
                            </button>
                          )}
                        </div>
                        <div className="media-sub-list" ref={transcriptListRef}>
                          {filteredCues.length === 0 ? (
                            <div style={{ padding: 14, textAlign: 'center', fontSize: 12, color: 'var(--ink-subtle)' }}>
                              {isEn ? 'No matching segments in this video.' : 'No se encontraron fragmentos con ese término.'}
                            </div>
                          ) : (
                            filteredCues.map((c) => {
                              const isActive = c._idx === activeCueIndex;
                              const mainRowMode = subMode === 'dual' ? dualPrimaryKey : subMode === 'off' ? dualPrimaryKey : subMode;
                              return (
                                <button
                                  key={`${c._idx}-${c.s}`}
                                  ref={isActive ? activeCueRowRef : null}
                                  type="button"
                                  className={`media-sub-row ${isActive ? 'active' : ''}`}
                                  onClick={() => seekVideoTo(c.s)}
                                  title={isEn ? `Jump to ${fmtTime(c.s)}` : `Saltar al minuto ${fmtTime(c.s)}`}
                                >
                                  <span className="media-sub-time">{fmtTime(c.s)}</span>
                                  <span className="media-sub-row-text">
                                    {mainRowMode !== 'en' && (
                                      <span className="media-sub-row-es">{getCueText(c, mainRowMode)}</span>
                                    )}
                                    {(subMode === 'en' || subMode === 'dual') && c.en && (
                                      <span className="media-sub-row-en">{c.en}</span>
                                    )}
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="media-sub-empty">
                    <span>
                      {isEn
                        ? 'Calibrated Spanish/Pāli subtitles for this lecture are in the automatic processing queue.'
                        : 'Los subtítulos calibrados en español/Pāli para esta charla están en la cola automática de procesamiento.'}
                    </span>
                    <button
                      type="button"
                      className={`chip ${enableCaptions ? 'active' : ''}`}
                      style={{ fontSize: 11 }}
                      onClick={() => setEnableCaptions((v) => !v)}
                    >
                      {enableCaptions
                        ? (isEn ? 'YouTube CC: ON' : 'CC nativo YouTube: ON')
                        : (isEn ? 'Enable YouTube CC meanwhile' : 'Activar CC de YouTube mientras tanto')}
                    </button>
                  </div>
                )}
              </div>

              {activeSnippet && (
                <div style={{ marginTop: 8, padding: '8px 11px', borderRadius: 8, background: 'var(--bg-tint)', borderLeft: '3px solid #CC2929', fontSize: 12.2, color: 'var(--ink-muted)', lineHeight: 1.48 }}>
                  <strong style={{ color: 'var(--ink)', fontSize: 11.5 }}>
                    <Sparkles size={11} style={{ verticalAlign: -1, marginRight: 4, color: '#CC2929' }} />
                    Fragmento detectado en §{activeParaLabel} ({fmtTime(startSec)}):
                  </strong>{' '}
                  <em>«{activeSnippet}…»</em>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11.5, color: 'var(--ink-subtle)' }}>
                  Canal oficial: BAUS Chuang Yen Monastery · YouTube
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    className={`chip ${enableCaptions ? 'active' : ''}`}
                    style={{ fontSize: 11 }}
                    onClick={() => setEnableCaptions((v) => !v)}
                    title="Activar o desactivar subtítulos nativos (CC) dentro del reproductor de YouTube"
                  >
                    CC · YouTube
                  </button>
                  {audios.length > 0 && (
                    <button
                      className="btn"
                      style={{ padding: '4px 9px', fontSize: 11.2 }}
                      onClick={() => {
                        setActiveKind('audio');
                        if (!activeAudioUrl && audios[0]) {
                          setActiveAudioUrl(audios[0].url);
                          setActiveTitle(audios[0].title);
                        }
                      }}
                      title="Cambiar a la grabación MP3 de Bodhi Monastery con Mejorador de Voz integrado"
                    >
                      <Headphones size={12} /> Audio MP3 con Mejorador de Voz
                    </button>
                  )}
                  <button className="btn" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => openExternal(ytWatchUrl)}>
                    <ExternalLink size={12} /> {isEn ? 'Open in YouTube' : 'Abrir en YouTube'}
                  </button>
                </div>
              </div>
            </div>
          ) : activeKind === 'audio' && activeAudioUrl ? (
            <div className="card" style={{ background: 'var(--bg-soft)', padding: '16px 18px', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Volume2 size={18} color="var(--accent)" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{activeTitle}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                      Ven. Bhikkhu Bodhi · Bodhi Monastery (Estudio Sistemático del Majjhima Nikāya)
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 11, color: 'var(--ink-subtle)' }}>Velocidad:</span>
                  {[0.85, 1, 1.25, 1.5].map((r) => (
                    <button
                      key={r}
                      className={`chip ${playbackRate === r ? 'active' : ''}`}
                      style={{ fontSize: 10.5, padding: '2px 6px' }}
                      onClick={() => setPlaybackRate(r)}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Real-time Web Audio Voice Enhancer Bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 10, padding: '7px 10px', borderRadius: 8, background: 'var(--bg-elev)', border: '1px solid var(--border)' }}>
                <button
                  type="button"
                  className={`chip ${voiceEnhance ? 'active' : ''}`}
                  style={{ fontSize: 11.2 }}
                  onClick={() => setVoiceEnhance((v) => !v)}
                >
                  <Sparkles size={11} /> Mejorador de Voz (EQ + Nivelador): {voiceEnhance ? 'ACTIVO' : 'OFF'}
                </button>
                {voiceEnhance && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
                    <span style={{ color: 'var(--ink-subtle)' }}>Volumen:</span>
                    {[
                      { v: 1.0, lbl: '100%' },
                      { v: 1.35, lbl: '135%' },
                      { v: 1.85, lbl: '185%' }
                    ].map((b) => (
                      <button
                        key={b.v}
                        type="button"
                        className={`chip ${volumeBoost === b.v ? 'active' : ''}`}
                        style={{ fontSize: 10.5, padding: '2px 6px' }}
                        onClick={() => setVolumeBoost(b.v)}
                      >
                        {b.lbl}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <audio
                ref={audioRef}
                crossOrigin="anonymous"
                controls
                autoPlay
                src={activeAudioUrl}
                style={{ width: '100%' }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn btn-ghost" style={{ fontSize: 11.5, padding: '3px 8px' }} onClick={() => openExternal(activeAudioUrl)}>
                  <ExternalLink size={12} /> Abrir MP3 en navegador
                </button>
              </div>
            </div>
          ) : (
            <div className="card-soft" style={{ textAlign: 'center', padding: 20, fontSize: 13 }}>
              No hay grabación seleccionada para este discurso.
            </div>
          )}

          {/* INLINE PARAGRAPH TIMESTAMP JUMP CHIPS (if this sutta has aligned sections!) */}
          {activeKind === 'video' && anchorEntries.length > 0 && (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 7 }}>
                Saltar al comentario de una sección exacta del sutta ({anchorEntries.length}):
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 92, overflowY: 'auto' }}>
                {anchorEntries.map(([lbl, anc]) => {
                  const isCurrent = anc.videoId === activeVideoId && anc.startSec === startSec;
                  return (
                    <button
                      key={lbl}
                      className={`chip ${isCurrent ? 'active' : ''}`}
                      style={{ fontSize: 11.2 }}
                      onClick={() => {
                        setActiveTitle(anc.videoTitle);
                        setActiveSnippet(anc.snippet || '');
                        setActiveParaLabel(lbl);
                        if (anc.videoId === activeVideoId) {
                          seekVideoTo(anc.startSec);
                        } else {
                          setActiveVideoId(anc.videoId);
                          setStartSec(anc.startSec);
                          setCurrentTimeSec(anc.startSec);
                        }
                      }}
                    >
                      <span style={{ color: isCurrent ? '#F4DA93' : '#CC2929', fontWeight: 800 }}>▶</span>
                      §{lbl} · {anc.timeLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* PLAYLIST OF ALL VIDEOS OR AUDIOS FOR THIS SUTTA */}
          {activeKind === 'video' && videos.length > 1 && (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--ink-subtle)', marginBottom: 6 }}>
                Todas las partes en video para MN {session.mn} ({videos.length}):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 130, overflowY: 'auto' }}>
                {videos.map((v, idx) => (
                  <button
                    key={v.videoId}
                    className={`home-mini-link ${v.videoId === activeVideoId ? 'active-media-row' : ''}`}
                    onClick={() => {
                      setActiveVideoId(v.videoId);
                      setStartSec(0);
                      setCurrentTimeSec(0);
                      setActiveTitle(v.title);
                      setActiveSnippet('');
                      setActiveParaLabel('');
                    }}
                  >
                    <Play size={12} color="#CC2929" />
                    <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {idx + 1}. {v.title}
                    </span>
                    {v.duration && <span className="badge-gold" style={{ fontSize: 10 }}>{v.duration}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeKind === 'audio' && audios.length > 1 && (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--ink-subtle)', marginBottom: 6 }}>
                Todas las clases en MP3 para MN {session.mn} ({audios.length}):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 140, overflowY: 'auto' }}>
                {audios.map((a, idx) => (
                  <button
                    key={a.url}
                    className={`home-mini-link ${a.url === activeAudioUrl ? 'active-media-row' : ''}`}
                    onClick={() => {
                      setActiveAudioUrl(a.url);
                      setActiveTitle(a.title);
                    }}
                  >
                    <Headphones size={12} color="var(--accent)" />
                    <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {a.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
