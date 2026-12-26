import React, { useState, useRef, useEffect } from 'react';
import {
  X, Play, Headphones, ExternalLink, Clock, Video, Volume2, Sparkles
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
  const audioRef = useRef(null);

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
      setStartSec(session.startSec || 0);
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

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, activeAudioUrl]);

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

  const ytEmbedUrl = activeVideoId
    ? `https://www.youtube-nocookie.com/embed/${activeVideoId}?start=${Math.max(0, Math.floor(startSec || 0))}&autoplay=1&rel=0&modestbranding=1`
    : '';
  const ytWatchUrl = activeVideoId
    ? `https://www.youtube.com/watch?v=${activeVideoId}${startSec > 0 ? `&t=${Math.floor(startSec)}s` : ''}`
    : '';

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
            <div>
              <div className="media-yt-frame-wrap">
                <iframe
                  key={`${activeVideoId}-${startSec}`}
                  src={ytEmbedUrl}
                  title={activeTitle || `MN ${session.mn} Bhikkhu Bodhi`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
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
                <button className="btn" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => openExternal(ytWatchUrl)}>
                  <ExternalLink size={12} /> {isEn ? 'Open in YouTube' : 'Abrir en YouTube'}
                </button>
              </div>
            </div>
          ) : activeKind === 'audio' && activeAudioUrl ? (
            <div className="card" style={{ background: 'var(--bg-soft)', padding: '16px 18px' }}>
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

              <audio
                ref={audioRef}
                key={activeAudioUrl}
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
                        setActiveVideoId(anc.videoId);
                        setStartSec(anc.startSec);
                        setActiveTitle(anc.videoTitle);
                        setActiveSnippet(anc.snippet || '');
                        setActiveParaLabel(lbl);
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
