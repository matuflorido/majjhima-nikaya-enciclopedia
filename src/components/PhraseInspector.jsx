import React, { useEffect, useState } from 'react';
import {
  X, BookOpen, Globe, ExternalLink, MapPin, Sparkles, Search,
  Loader2, AlertCircle, Link2, Layers, Play, Headphones, Video
} from 'lucide-react';
import { findGlossaryMatchesInText, matchNotesForParagraph } from '../utils/searchEngine';

export default function PhraseInspector({
  selection, // { mn, sutta, label, nums, text, highlightPhrase }
  notesBySutta,
  glossary,
  chapters,
  paraChapters,
  placesById,
  bodhiMedia,
  lang = 'es',
  onClose,
  onOpenSutta,
  onOpenChapter,
  onOpenPlace,
  onSearchTerm,
  onOpenMediaLecture
}) {
  const [tab, setTab] = useState('notes'); // 'notes' | 'pali' | 'masters' | 'links'
  const [scData, setScData] = useState(null);
  const [scLoading, setScLoading] = useState(false);
  const [dtData, setDtData] = useState(null);
  const [dtLoading, setDtLoading] = useState(false);
  const [transIdx, setTransIdx] = useState(null);
  const [dictQuery, setDictQuery] = useState('');
  const [dictResult, setDictResult] = useState(null);
  const [dictLoading, setDictLoading] = useState(false);
  const [liveSearch, setLiveSearch] = useState(null);
  const [liveSearchLoading, setLiveSearchLoading] = useState(false);
  const [customOnlineQuery, setCustomOnlineQuery] = useState('');

  const mn = selection?.mn;
  const sutta = selection?.sutta;
  const activeText = selection?.highlightPhrase || selection?.text || '';

  // Reset live panels when switching MN
  useEffect(() => {
    setScData(null);
    setDtData(null);
    setTransIdx(null);
    setDictResult(null);
    setLiveSearch(null);
    setCustomOnlineQuery(selection?.highlightPhrase || '');
  }, [mn, selection?.label, selection?.highlightPhrase]);

  // Auto-load SuttaCentral when user opens 'pali' tab
  useEffect(() => {
    if (tab === 'pali' && mn && !scData && !scLoading && window.theravadaAPI) {
      setScLoading(true);
      window.theravadaAPI.fetchSuttaCentral(mn).then((res) => {
        setScData(res);
        setScLoading(false);
      });
    }
  }, [tab, mn, scData, scLoading]);

  // Auto-load Dhammatalks (Thanissaro Bhikkhu) + SuttaCentral Multi-Translator Index when user opens 'masters' tab
  useEffect(() => {
    if (tab === 'masters' && mn && window.theravadaAPI) {
      if (!dtData && !dtLoading) {
        setDtLoading(true);
        window.theravadaAPI.fetchDhammatalks(mn).then((res) => {
          setDtData(res);
          setDtLoading(false);
        });
      }
      if (!transIdx && window.theravadaAPI.fetchTranslationsIndex) {
        window.theravadaAPI.fetchTranslationsIndex(mn).then((res) => setTransIdx(res));
      }
    }
  }, [tab, mn, dtData, dtLoading, transIdx]);

  const runPaliDictLookup = async (wordStr) => {
    const w = (wordStr || dictQuery || '').trim();
    if (!w || !window.theravadaAPI?.lookupPaliWord) return;
    setDictQuery(w);
    setDictLoading(true);
    const res = await window.theravadaAPI.lookupPaliWord(w);
    setDictResult(res);
    setDictLoading(false);
  };

  if (!selection || !sutta) return null;

  const suttaNotes = notesBySutta[String(mn)] || [];
  const rankedNotes = matchNotesForParagraph(activeText, suttaNotes);
  const glossTerms = findGlossaryMatchesInText(selection.text, glossary);
  const suttaMedia = bodhiMedia?.suttas?.[String(mn)] || null;
  const mediaCount = (suttaMedia?.videos?.length || 0) + (suttaMedia?.audios?.length || 0);
  const paraAnchor = suttaMedia?.anchors?.[String(selection.label)] || null;

  // Chapters containing this exact paragraph
  const relatedChapterIds = new Set();
  for (const pn of selection.nums || []) {
    const ids = paraChapters[`${mn}:${pn}`] || [];
    ids.forEach((id) => relatedChapterIds.add(id));
  }
  const relatedChapters = chapters.filter((c) => relatedChapterIds.has(c.num));
  const place = placesById[sutta.place];

  const openExt = (url) => {
    if (window.theravadaAPI) window.theravadaAPI.openExternal(url);
    else window.open(url, '_blank');
  };

  const runOnlineSearch = async (qStr) => {
    const q = (qStr || customOnlineQuery || glossTerms[0]?.term || sutta.pali.replace(' Sutta', '')).trim();
    if (!q || !window.theravadaAPI) return;
    setLiveSearchLoading(true);
    const res = await window.theravadaAPI.searchOnline(q);
    setLiveSearch(res);
    setLiveSearchLoading(false);
  };

  // Match approximate SuttaCentral segments by paragraph number
  const targetSecs = new Set(selection.nums || []);
  const matchedSegments = (scData?.segments || []).filter((seg) => targetSecs.has(seg.sec));
  const displaySegments = matchedSegments.length > 0
    ? matchedSegments.slice(0, 14)
    : (scData?.segments || []).slice(0, 12);

  return (
    <aside className="inspector-pane">
      <div className="inspector-header">
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <span className="badge-mn">MN {mn} · §{selection.label}</span>
            <span className="badge-gold">Ed. orig. p. {sutta.bookPage}</span>
          </div>
          <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 15, lineHeight: 1.25 }}>
            {sutta.pali}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontStyle: 'italic' }}>
            {sutta.es}
          </div>
        </div>
        <button className="btn btn-ghost" style={{ padding: 5 }} onClick={onClose} title="Cerrar inspector">
          <X size={16} />
        </button>
      </div>

      {/* Selected phrase preview */}
      <div style={{ padding: '10px 16px', background: 'var(--bg-tint)', borderBottom: '1px solid var(--border)', fontSize: 12.5, lineHeight: 1.5 }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--accent)', marginBottom: 3 }}>
          {selection.highlightPhrase ? 'Frase seleccionada para análisis' : `Párrafo §${selection.label} bajo inspección`}
        </div>
        <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--ink)', maxHeight: 72, overflowY: 'auto' }}>
          «{activeText.slice(0, 260)}{activeText.length > 260 ? '…' : ''}»
        </div>
      </div>

      {/* 5 Scholarly Tabs (Notes, Video/Audio Bhikkhu Bodhi, Pāli, Masters, Links) */}
      <div className="inspector-tabs">
        <button className={`inspector-tab ${tab === 'notes' ? 'active' : ''}`} onClick={() => setTab('notes')}>
          {lang === 'en' ? `Notes (${suttaNotes.length})` : `Notas (${suttaNotes.length})`}
        </button>
        <button className={`inspector-tab ${tab === 'media' ? 'active' : ''}`} onClick={() => setTab('media')}>
          <span style={{ color: '#CC2929', marginRight: 3 }}>▶</span>
          {lang === 'en' ? `Talks (${mediaCount})` : `Charlas (${mediaCount})`}
        </button>
        <button className={`inspector-tab ${tab === 'pali' ? 'active' : ''}`} onClick={() => setTab('pali')}>
          Pāli
        </button>
        <button className={`inspector-tab ${tab === 'masters' ? 'active' : ''}`} onClick={() => setTab('masters')}>
          {lang === 'en' ? 'Masters' : 'Maestros'}
        </button>
        <button className={`inspector-tab ${tab === 'links' ? 'active' : ''}`} onClick={() => setTab('links')}>
          {lang === 'en' ? 'Map' : 'Mapa'}
        </button>
      </div>

      <div className="inspector-body">
        {/* TAB MEDIA: Ven. Bhikkhu Bodhi Videos (BAUS Chuang Yen) + MP3 Audios (Bodhi Monastery) */}
        {tab === 'media' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {paraAnchor && (
              <div className="card" style={{ borderLeft: '4px solid #CC2929', background: 'var(--bg-tint)', padding: '11px 13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                  <span className="yt-badge-pill">▶ Comentario exacto de §{selection.label}</span>
                  <span className="badge-gold" style={{ fontSize: 10 }}>{paraAnchor.timeLabel}</span>
                </div>
                <div style={{ fontSize: 12.4, fontWeight: 700, marginBottom: 4 }}>{paraAnchor.videoTitle}</div>
                {paraAnchor.snippet && (
                  <div style={{ fontSize: 11.8, color: 'var(--ink-muted)', fontStyle: 'italic', marginBottom: 8 }}>
                    «{paraAnchor.snippet}…»
                  </div>
                )}
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}
                  onClick={() => onOpenMediaLecture?.({
                    mn,
                    suttaTitle: `${sutta.pali} — ${sutta.es}`,
                    kind: 'video',
                    videoId: paraAnchor.videoId,
                    startSec: paraAnchor.startSec,
                    title: paraAnchor.videoTitle,
                    snippet: paraAnchor.snippet,
                    paraLabel: String(selection.label),
                    media: suttaMedia
                  })}
                >
                  <Play size={13} /> Ver video desde {paraAnchor.timeLabel}
                </button>
              </div>
            )}

            {suttaMedia?.videos?.length > 0 && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: '#CC2929', marginBottom: 7 }}>
                  <Video size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                  Videos de Ven. Bhikkhu Bodhi · Chuang Yen Monastery ({suttaMedia.videos.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {suttaMedia.videos.map((v, i) => (
                    <button
                      key={v.videoId}
                      className="home-mini-link"
                      onClick={() => onOpenMediaLecture?.({
                        mn,
                        suttaTitle: `${sutta.pali} — ${sutta.es}`,
                        kind: 'video',
                        videoId: v.videoId,
                        startSec: 0,
                        title: v.title,
                        media: suttaMedia
                      })}
                    >
                      <Play size={13} color="#CC2929" style={{ flexShrink: 0 }} />
                      <span style={{ flex: 1, textAlign: 'left', fontSize: 12.2, lineHeight: 1.35 }}>{i + 1}. {v.title}</span>
                      {v.duration && <span className="badge-gold" style={{ fontSize: 10 }}>{v.duration}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {suttaMedia?.audios?.length > 0 && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 7 }}>
                  <Headphones size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                  Audios MP3 · Bodhi Monastery ({suttaMedia.audios.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {suttaMedia.audios.map((a) => (
                    <button
                      key={a.url}
                      className="home-mini-link"
                      onClick={() => onOpenMediaLecture?.({
                        mn,
                        suttaTitle: `${sutta.pali} — ${sutta.es}`,
                        kind: 'audio',
                        audioUrl: a.url,
                        title: a.title,
                        media: suttaMedia
                      })}
                    >
                      <Headphones size={13} color="var(--accent)" style={{ flexShrink: 0 }} />
                      <span style={{ flex: 1, textAlign: 'left', fontSize: 12.2, lineHeight: 1.35 }}>{a.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mediaCount === 0 && (
              <div className="card-soft" style={{ fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.55 }}>
                Todavía no hay una grabación catalogada directamente para <strong>MN {mn}</strong> en el índice de BAUS / Bodhi Monastery. Podés buscarlo directo en YouTube:
                <div style={{ marginTop: 10 }}>
                  <button
                    className="btn"
                    style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}
                    onClick={() => openExt(`https://www.youtube.com/results?search_query=${encodeURIComponent(`Bhikkhu Bodhi MN ${mn} ${sutta.pali}`)}`)}
                  >
                    <ExternalLink size={12} /> Buscar MN {mn} de Bhikkhu Bodhi en YouTube
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        {/* TAB 1: Offline verified Bhikkhu Bodhi / MA / MT Notes + Pali Glossary */}
        {tab === 'notes' && (
          <div>
            {glossTerms.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 7 }}>
                  Términos Pāli detectados en este párrafo
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {glossTerms.map((g) => (
                    <div key={g.term} className="card-soft" style={{ marginBottom: 0, padding: '8px 11px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ color: 'var(--accent)', fontFamily: 'var(--font-serif)', fontSize: 13.5 }}>
                          {g.term}
                        </strong>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '1px 6px', fontSize: 11 }}
                          onClick={() => onSearchTerm(g.term)}
                        >
                          Buscar en los 152 suttas
                        </button>
                      </div>
                      <div style={{ fontSize: 12.2, color: 'var(--ink-muted)', marginTop: 2 }}>{g.def}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--gold)', marginBottom: 8 }}>
              Comentarios Theravāda de MN {mn} (Bhikkhu Bodhi · MA Buddhaghosa · MṬ)
            </div>
            {rankedNotes.length === 0 ? (
              <div className="card-soft" style={{ color: 'var(--ink-muted)' }}>
                Este discurso no contiene notas al pie en la edición impresa (suele remitir a un sutta paralelo anterior). Usá la pestaña <strong>Pāli · Sujato</strong> o <strong>Maestros Web</strong> para ver notas críticas en vivo.
              </div>
            ) : (
              rankedNotes.map((n) => (
                <div
                  key={n.num}
                  className="card"
                  style={{
                    borderLeft: n.relevance >= 10 ? '3px solid var(--accent)' : '1px solid var(--border)',
                    padding: '11px 13px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5, flexWrap: 'wrap', gap: 4 }}>
                    <span className="badge-mn">Nota {n.num}</span>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {n.sources.map((src) => (
                        <span key={src} className="badge-gold" style={{ fontSize: 10 }}>{src}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{ fontSize: 12.6, lineHeight: 1.56, color: 'var(--ink)' }}>{n.text}</div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: Live SuttaCentral API (Pali Mahasangiti + Bhikkhu Sujato + Sujato Critical Comments + Parallels) */}
        {tab === 'pali' && (
          <div>
            {scLoading && (
              <div className="card-soft" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Loader2 size={16} className="spin" /> Consultando API oficial de SuttaCentral (Pāli + Bhikkhu Sujato + paralelos)…
              </div>
            )}
            {scData && !scData.ok && (
              <div className="card-soft" style={{ color: '#A13A28' }}>
                <AlertCircle size={15} style={{ verticalAlign: -3, marginRight: 6 }} />
                {scData.error}
              </div>
            )}
            {scData && scData.ok && (
              <>
                <div className="card-soft" style={{ background: 'var(--bg-tint)' }}>
                  <div style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--accent)', marginBottom: 4 }}>
                    Fuente oficial verificada: SuttaCentral.net
                  </div>
                  <div style={{ fontSize: 11.8, color: 'var(--ink-muted)', marginBottom: 8 }}>
                    Texto raíz <em>Mahāsaṅgīti Tipiṭaka</em> (Pāli) + traducción directa y notas críticas del Ven. Bhikkhu Sujato {scData.fromCache ? '· (en caché local)' : '· (descargado en vivo)'}.
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button className="btn" style={{ fontSize: 11, padding: '4px 8px' }} onClick={() => openExt(scData.url)}>
                      Abrir en SuttaCentral <ExternalLink size={11} />
                    </button>
                    <button className="btn" style={{ fontSize: 11, padding: '4px 8px' }} onClick={() => openExt(scData.paliUrl)}>
                      Pāli íntegro <ExternalLink size={11} />
                    </button>
                  </div>
                </div>

                {/* Bhikkhu Sujato's Official Segment Notes */}
                {scData.sujatoComments && scData.sujatoComments.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--gold)', marginBottom: 7 }}>
                      Notas críticas del Ven. Bhikkhu Sujato ({scData.sujatoComments.length})
                    </div>
                    {scData.sujatoComments.slice(0, 12).map((c) => (
                      <div key={c.key} className="card" style={{ padding: '10px 12px', borderLeft: '3px solid var(--gold)' }}>
                        <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--gold)', marginBottom: 3 }}>
                          Segmento {c.key}
                        </div>
                        {c.pali && <div style={{ fontSize: 11.5, fontStyle: 'italic', color: 'var(--ink-muted)', marginBottom: 4 }}>{c.pali}</div>}
                        <div style={{ fontSize: 12.4, lineHeight: 1.54 }}>{c.note}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Parallel Pali + English segments */}
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 7 }}>
                  Texto Pāli paralelo ({matchedSegments.length > 0 ? `sección §${selection.label}` : 'inicio del sutta'})
                </div>
                {displaySegments.map((seg) => (
                  <div key={seg.key} className="card" style={{ padding: '9px 12px' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--ink-subtle)', marginBottom: 3 }}>{seg.key}</div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: 13.2, color: 'var(--accent)', marginBottom: 4 }}>
                      {seg.pali}
                    </div>
                    <div style={{ fontSize: 12.4, color: 'var(--ink)' }}>{seg.en}</div>
                  </div>
                ))}

                {/* Ancient parallels across Buddhist canons */}
                {scData.parallels && scData.parallels.length > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--ink-muted)', marginBottom: 7 }}>
                      Paralelos antiguos (Āgamas chinos, Sánscrito, Tibetano, otros Nikāyas)
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {scData.parallels.map((par) => (
                        <button
                          key={par.uid}
                          className="chip"
                          onClick={() => openExt(par.url)}
                          title={`${par.title || par.acronym} (${par.volpages})`}
                        >
                          <Link2 size={11} /> {par.acronym}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 3: Translation Reference Engine (Pali Dictionary PTS/DPD + Nandisena + Bhikkhu Bodhi + Thanissaro + SuttaCentral ES/EN) */}
        {tab === 'masters' && (
          <div>
            {/* 1. Live Pāli Philological Dictionary (for verifying translations word by word) */}
            <div className="card-soft" style={{ background: 'var(--bg-tint)', borderColor: 'var(--accent)', marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 6 }}>
                {lang === 'en' ? 'Live Pāli Dictionary (PTS / NCPED / DPD)' : 'Diccionario Pāli Filológico en Vivo (para traducir)'}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  value={dictQuery}
                  onChange={(e) => setDictQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runPaliDictLookup()}
                  placeholder={lang === 'en' ? 'Type a Pāli word (e.g. anattā, saṅkhāra, dukkha)…' : 'Escribí una palabra Pāli (ej. suññatā, saṅkhāra, anattā)…'}
                  style={{
                    flex: 1, padding: '6px 9px', borderRadius: 6,
                    border: '1px solid var(--border)', background: 'var(--bg-elev)',
                    color: 'var(--ink)', fontSize: 12.5
                  }}
                />
                <button className="btn btn-primary" onClick={() => runPaliDictLookup()}>
                  <Search size={13} /> {lang === 'en' ? 'Define' : 'Definir'}
                </button>
              </div>
              {glossTerms.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 7 }}>
                  {glossTerms.slice(0, 6).map((g) => (
                    <button
                      key={`dict-${g.term}`}
                      className="chip"
                      style={{ fontSize: 10.5, padding: '2px 8px' }}
                      onClick={() => runPaliDictLookup(g.term)}
                    >
                      {g.term}
                    </button>
                  ))}
                </div>
              )}

              {dictLoading && <div style={{ marginTop: 8, fontSize: 12, color: 'var(--ink-muted)' }}>Consultando diccionario Pāli en SuttaCentral…</div>}
              {dictResult && dictResult.ok && (
                <div style={{ marginTop: 10 }}>
                  {dictResult.entries.length === 0 ? (
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      No se encontró entrada exacta para «{dictResult.word}». Probá abrir en Digital Pāli Dictionary (DPD):
                    </div>
                  ) : (
                    dictResult.entries.slice(0, 3).map((e, i) => (
                      <div key={i} className="card" style={{ padding: '8px 10px', marginBottom: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                          <strong style={{ color: 'var(--accent)', fontSize: 12.5 }}>{e.word}</strong>
                          <span style={{ fontSize: 10, color: 'var(--gold)', fontWeight: 700 }}>{e.dict}</span>
                        </div>
                        {e.grammar && <div style={{ fontSize: 11, color: 'var(--ink-subtle)', fontStyle: 'italic' }}>{e.grammar}</div>}
                        <div style={{ fontSize: 12, lineHeight: 1.5, marginTop: 3 }}>
                          {e.definition.join(' · ').slice(0, 340)}
                        </div>
                      </div>
                    ))
                  )}
                  <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                    <button className="btn" style={{ fontSize: 11, padding: '3px 8px' }} onClick={() => openExt(dictResult.dpdUrl)}>
                      Digital Pāli Dictionary (DPD) <ExternalLink size={10} />
                    </button>
                    <button className="btn" style={{ fontSize: 11, padding: '3px 8px' }} onClick={() => openExt(dictResult.scUrl)}>
                      SuttaCentral Define <ExternalLink size={10} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Targeted Translation References by Great Masters (Bhikkhu Nandisena, Bhikkhu Bodhi, Bosque Theravada, SuttaCentral ES/EN) */}
            <div className="card-soft" style={{ background: 'var(--bg-amber)', marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--gold)', marginBottom: 7 }}>
                {lang === 'en' ? `Master References & Lectures for MN ${mn}` : `Referencias de Maestros para Traducir MN ${mn}`}
              </div>
              <div style={{ fontSize: 11.8, color: 'var(--ink-muted)', marginBottom: 8, lineHeight: 1.48 }}>
                {lang === 'en'
                  ? 'Direct filtered lookups on Ven. Bhikkhu Bodhi (BAUS lectures & BPS), Ven. Bhikkhu Nandisena (Dhamma Vihāra), Bosque Theravāda & SuttaCentral:'
                  : 'Búsquedas directas filtradas en Ven. Bhikkhu Nandisena (Dhamma Vihāra), Bosque Theravāda, Ven. Bhikkhu Bodhi (clases BAUS y BPS) y SuttaCentral:'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[
                  {
                    label: `Ven. Bhikkhu Nandisena · Dhamma Vihāra (MN ${mn} / ${sutta.pali.split(' ')[0]})`,
                    url: `https://www.google.com/search?q=${encodeURIComponent(`site:dhammavihara.org "MN ${mn}" OR "${sutta.pali.replace(' Sutta', '')}" OR "Bhikkhu Nandisena"`)}`
                  },
                  {
                    label: `Bosque Theravāda · Traducciones y comentarios ES (MN ${mn})`,
                    url: `https://www.google.com/search?q=${encodeURIComponent(`site:bosquetheravada.org "MN ${mn}" OR "${sutta.pali.replace(' Sutta', '')}"`)}`
                  },
                  {
                    label: `Ven. Bhikkhu Bodhi · Clases del Majjhima Nikāya (BAUS · MN ${mn})`,
                    url: `https://www.google.com/search?q=${encodeURIComponent(`"Bhikkhu Bodhi" "MN ${mn}" OR "${sutta.pali}" BAUS lecture`)}`
                  },
                  {
                    label: `Ven. Bhikkhu Bodhi · ReadingFaithfully / BPS (MN ${mn})`,
                    url: `https://www.google.com/search?q=${encodeURIComponent(`(site:bps.lk OR site:readingfaithfully.org OR site:accesstoinsight.org) "MN ${mn}" "${sutta.pali.replace(' Sutta', '')}"`)}`
                  },
                  {
                    label: `Digital Pāli Dictionary (DPD) · Raíz de «${sutta.pali.split(' ')[0]}»`,
                    url: `https://dpdict.net/?q=${encodeURIComponent(dictQuery || glossTerms[0]?.term || sutta.pali.split(' ')[0])}`
                  }
                ].map((item) => (
                  <button
                    key={item.label}
                    className="btn"
                    style={{ justifyContent: 'space-between', width: '100%', fontSize: 11.8, textAlign: 'left' }}
                    onClick={() => openExt(item.url)}
                  >
                    <span><Globe size={12} style={{ verticalAlign: -2, marginRight: 6 }} />{item.label}</span>
                    <ExternalLink size={11} style={{ flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Available Spanish & English Translations on SuttaCentral (Live Suttaplex) */}
            {transIdx?.ok && transIdx.translations?.length > 0 && (
              <div className="card-soft" style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 6 }}>
                  {lang === 'en' ? `Available ES & EN Translations on SuttaCentral (${transIdx.translations.length})` : `Traducciones ES y EN disponibles en SuttaCentral (${transIdx.translations.length})`}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {transIdx.translations.map((tr, i) => (
                    <button key={i} className="chip" style={{ fontSize: 11 }} onClick={() => openExt(tr.url)}>
                      <strong>[{tr.lang.toUpperCase()}]</strong> {tr.author} {tr.pub ? `(${tr.pub})` : ''} <ExternalLink size={10} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Live phrase/term search on SuttaCentral */}
            <div className="card-soft" style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 6 }}>
                {lang === 'en' ? 'Live Phrase Search on SuttaCentral' : 'Buscar frase o término en SuttaCentral (En vivo)'}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  value={customOnlineQuery}
                  onChange={(e) => setCustomOnlineQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runOnlineSearch()}
                  placeholder="Ej: suññatā, anicca, paṭiccasamuppāda…"
                  style={{
                    flex: 1, padding: '6px 9px', borderRadius: 6,
                    border: '1px solid var(--border)', background: 'var(--bg-elev)',
                    color: 'var(--ink)', fontSize: 12.5
                  }}
                />
                <button className="btn btn-primary" onClick={() => runOnlineSearch()}>
                  <Search size={13} /> Consultar
                </button>
              </div>
              {glossTerms.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 7 }}>
                  {glossTerms.slice(0, 5).map((g) => (
                    <button
                      key={g.term}
                      className="chip"
                      style={{ fontSize: 10.5, padding: '2px 8px' }}
                      onClick={() => {
                        setCustomOnlineQuery(g.term);
                        runOnlineSearch(g.term);
                      }}
                    >
                      {g.term}
                    </button>
                  ))}
                </div>
              )}

              {liveSearchLoading && (
                <div style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-muted)' }}>Buscando en SuttaCentral…</div>
              )}
              {liveSearch && liveSearch.ok && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 11, color: 'var(--ink-subtle)', marginBottom: 6 }}>
                    {liveSearch.total} coincidencias oficiales para «{liveSearch.query}»:
                  </div>
                  {liveSearch.hits.slice(0, 6).map((h, i) => (
                    <div key={i} className="card" style={{ padding: '8px 10px', marginBottom: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: 12, color: 'var(--accent)' }}>{h.acronym} · {h.name}</strong>
                        <button className="btn btn-ghost" style={{ padding: '1px 5px', fontSize: 10.5 }} onClick={() => openExt(h.url)}>
                          Abrir <ExternalLink size={10} />
                        </button>
                      </div>
                      {h.author && <div style={{ fontSize: 10.5, color: 'var(--gold)' }}>{h.author}</div>}
                      {h.highlight && <div style={{ fontSize: 11.8, color: 'var(--ink-muted)', marginTop: 3 }}>{h.highlight.slice(0, 220)}…</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Thanissaro Bhikkhu (Dhammatalks.org) live commentary */}
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--gold)', marginBottom: 7 }}>
              Ṭhānissaro Bhikkhu · Dhammatalks.org (En vivo)
            </div>
            {dtLoading && <div className="card-soft">Consultando Dhammatalks.org para MN {mn}…</div>}
            {dtData && dtData.ok && dtData.available && (
              <div className="card" style={{ borderLeft: '3px solid var(--gold)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: 12.5 }}>{dtData.author}</strong>
                  <button className="btn" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => openExt(dtData.url)}>
                    Leer completo <ExternalLink size={11} />
                  </button>
                </div>
                {dtData.intro && (
                  <div style={{ fontSize: 12.4, lineHeight: 1.56, whiteSpace: 'pre-line', marginBottom: 10 }}>
                    {dtData.intro.slice(0, 1400)}{dtData.intro.length > 1400 ? '…' : ''}
                  </div>
                )}
                {dtData.notes && (
                  <details>
                    <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 12, color: 'var(--accent)' }}>
                      Ver notas de Ṭhānissaro Bhikkhu para MN {mn}
                    </summary>
                    <div style={{ fontSize: 12, lineHeight: 1.54, whiteSpace: 'pre-line', marginTop: 8, color: 'var(--ink-muted)' }}>
                      {dtData.notes.slice(0, 2600)}
                    </div>
                  </details>
                )}
              </div>
            )}
            {dtData && dtData.ok && !dtData.available && (
              <div className="card-soft" style={{ fontSize: 12.3, color: 'var(--ink-muted)' }}>
                {dtData.message}
              </div>
            )}
            {dtData && !dtData.ok && (
              <div className="card-soft" style={{ fontSize: 12.3, color: '#A13A28' }}>
                {dtData.error}
              </div>
            )}

            {/* Official verified Theravada Portals */}
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--ink-muted)', margin: '14px 0 7px' }}>
              Portales Oficiales Theravāda para MN {mn}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { name: 'SuttaCentral (Bhikkhu Sujato / Pāli / Paralelos)', url: `https://suttacentral.net/mn${mn}/en/sujato` },
                { name: 'SuttaCentral — Versión Español (Isidatta / BT)', url: `https://suttacentral.net/mn${mn}/es/isidatta` },
                { name: 'Dhammatalks.org (Ṭhānissaro Bhikkhu)', url: `https://www.dhammatalks.org/suttas/MN/MN${mn}.html` },
                { name: 'Access to Insight — Majjhima Nikāya (Bodhi / Ñāṇamoli / Thanissaro)', url: 'https://www.accesstoinsight.org/tipitaka/mn/index.html' },
                { name: 'Buddhist Publication Society (BPS · Ven. Bhikkhu Bodhi / Nyanaponika)', url: 'https://www.bps.lk/' },
                { name: 'Barre Center for Buddhist Studies (Ven. Bhikkhu Anālayo)', url: 'https://www.buddhistinquiry.org/' }
              ].map((src) => (
                <button
                  key={src.name}
                  className="btn"
                  style={{ justifyContent: 'space-between', width: '100%' }}
                  onClick={() => openExt(src.url)}
                >
                  <span><Globe size={13} style={{ verticalAlign: -2, marginRight: 7 }} />{src.name}</span>
                  <ExternalLink size={12} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Thematic Chapters & Geography */}
        {tab === 'links' && (
          <div>
            {place && (
              <div className="card" style={{ borderLeft: '3px solid var(--accent)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 4 }}>
                  <MapPin size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                  Lugar donde se pronunció MN {mn}
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 15 }}>{place.pali}</div>
                <div style={{ fontSize: 12, color: 'var(--gold)', fontWeight: 600, marginBottom: 6 }}>
                  {place.kingdom} · Hoy: {place.modern}
                </div>
                <p style={{ fontSize: 12.3, color: 'var(--ink-muted)', margin: '0 0 10px' }}>{place.era_desc}</p>
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => onOpenPlace(place.id)}>
                  <MapPin size={13} /> Ver en el Atlas (Época del Buda / Actual)
                </button>
              </div>
            )}

            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--gold)', margin: '14px 0 7px' }}>
              <Layers size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
              Capítulos Temáticos que incluyen este párrafo ({relatedChapters.length})
            </div>
            {relatedChapters.length === 0 ? (
              <div className="card-soft" style={{ fontSize: 12.3, color: 'var(--ink-muted)' }}>
                Este párrafo cumple una función narrativa o de contexto dentro de MN {mn}. Podés buscar cualquier concepto suyo en toda la obra usando las etiquetas del glosario o el buscador superior.
              </div>
            ) : (
              relatedChapters.map((ch) => (
                <button
                  key={ch.num}
                  className="list-row"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg)' }}
                  onClick={() => onOpenChapter(ch.num)}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>CAPÍTULO {ch.num}</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{ch.title}</div>
                  <div style={{ fontSize: 11.8, color: 'var(--ink-muted)', marginTop: 2 }}>
                    {ch.sutta_count} suttas · {ch.passage_count} pasajes relacionados
                  </div>
                </button>
              ))
            )}

            <div style={{ marginTop: 14 }}>
              <button className="btn" style={{ width: '100%', justifyContent: 'center' }} onClick={() => onOpenSutta(mn)}>
                <BookOpen size={13} /> Abrir MN {mn} completo en la Biblioteca
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
