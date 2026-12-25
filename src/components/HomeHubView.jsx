import React, { useMemo } from 'react';
import {
  Sparkles, Search, Layers, BookOpen, Compass, ArrowRight, Info,
  Clock, Highlighter, Bookmark, StickyNote, MapPin, BookA, Volume2, Image as ImageIcon
} from 'lucide-react';
import { SUTTA_ILLUSTRATIONS } from './IllustrationsView';
import { t, CHAPTER_TITLES_EN } from '../utils/i18n';

const STARTER_PATHS = [
  {
    mn: 22,
    tagEs: 'Puerta 1 · Visión Correcta',
    tagEn: 'Door 1 · Right Understanding',
    titleEs: 'El símil de la balsa',
    titleEn: 'The Simile of the Raft',
    whyEs: 'El mejor texto para entender el espíritu práctico y no dogmático del Buda.',
    whyEn: 'The clearest introduction to the practical, non-dogmatic spirit of the Dhamma.'
  },
  {
    mn: 118,
    tagEs: 'Puerta 2 · Meditación',
    tagEn: 'Door 2 · Meditation',
    titleEs: 'Atención plena en la respiración',
    titleEn: 'Mindfulness of Breathing',
    whyEs: 'Guía paso a paso de Ānāpānassati, del cuerpo sereno hasta la liberación.',
    whyEn: 'Step-by-step guide to Ānāpānassati, from calming the body to liberating insight.'
  },
  {
    mn: 121,
    tagEs: 'Puerta 3 · Vacuidad (Suññatā)',
    tagEn: 'Door 3 · Emptiness (Suññatā)',
    titleEs: 'Descenso puro a la vacuidad',
    titleEn: 'Shorter Discourse on Voidness',
    whyEs: 'Cómo soltar progresivamente las perturbaciones hasta la claridad presente.',
    whyEn: 'Gradually letting go of disturbances into pure, undistorted presence.'
  }
];

const FEATURED_GALLERY_MNS = [22, 121, 28, 38, 63, 72];
const FEATURED_PLACE_IDS = ['savatthi', 'rajagaha', 'vesali', 'kapilavatthu'];
const FEATURED_CHAPTER_NUMS = [1, 2, 4, 5, 10, 15];

export default function HomeHubView({
  lang = 'es',
  recentHistory = [], // [{ kind: 'sutta'|'chapter', mn?, chapterNum?, title, subtitle?, timestamp }]
  highlights = [],
  favorites = [],
  personalNotes = [],
  suttasById,
  chaptersData,
  placesById,
  glossaryData,
  quickTopics,
  onNavigate,
  onOpenSutta,
  onOpenChapter,
  onOpenPlace,
  onTriggerSearch
}) {
  const isEn = lang === 'en';

  // Deterministic "Illustrated Sutta of the Day" (rotates daily across all 12 illustrated suttas!)
  const dailySpotlight = useMemo(() => {
    const list = Object.values(SUTTA_ILLUSTRATIONS);
    const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % list.length;
    const item = list[dayIndex] || list[0];
    const sutta = suttasById[item.mn];
    const place = sutta ? placesById[sutta.place] : null;
    return { item, sutta, place };
  }, [suttasById, placesById]);

  // 4 rotating Glossary Terms of the Day
  const dailyGlossary = useMemo(() => {
    const coreTerms = ['dukkha', 'anicca', 'anattā', 'suññatā', 'paṭicca samuppāda', 'satipaṭṭhāna', 'nibbāna', 'mettā', 'kamma', 'upekkhā', 'jhāna', 'papañca'];
    const found = coreTerms
      .map((term) => glossaryData.find((g) => g.term.toLowerCase().includes(term.toLowerCase())))
      .filter(Boolean);
    const offset = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % Math.max(1, found.length);
    const out = [];
    for (let i = 0; i < Math.min(4, found.length); i++) {
      out.push(found[(offset + i) % found.length]);
    }
    return out;
  }, [glossaryData]);

  const hasPersonalActivity = recentHistory.length > 0 || highlights.length > 0 || favorites.length > 0 || personalNotes.length > 0;
  const latestHighlight = highlights[0] || null;
  const latestNote = personalNotes[0] || null;

  return (
    <div className="content-scroll">
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        {/* 1. EDITORIAL HERO + SUTTA OF THE DAY VISUAL CARD */}
        <div className="sutta-hero home-hero-grid">
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--gold)' }}>
              {t(lang, 'heroKicker')}
            </div>
            <h1 style={{ fontSize: 31, margin: '7px 0 8px' }}>
              {t(lang, 'heroTitle')}
            </h1>
            <p style={{ fontSize: 13.8, color: 'var(--ink-muted)', lineHeight: 1.58, margin: '0 0 15px' }}>
              {t(lang, 'heroBody')}
            </p>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => onNavigate('search')}>
                <Sparkles size={14} /> {t(lang, 'btnGuidedSearch')}
              </button>
              <button className="btn" onClick={() => onNavigate('chapters')}>
                <Layers size={14} /> {t(lang, 'btnTopics')}
              </button>
              <button className="btn" onClick={() => onNavigate('atlas')}>
                <Compass size={14} /> {t(lang, 'btnAtlas')}
              </button>
              <button className="btn" onClick={() => onNavigate('info')} title="Guía de uso y origen de los textos">
                <Info size={14} /> {isEn ? 'How it works' : 'Guía de uso'}
              </button>
            </div>
          </div>

          {/* Illustrated Sutta of the Day Card */}
          {dailySpotlight?.item && (
            <div className="home-spotlight-card" onClick={() => onOpenSutta(dailySpotlight.item.mn)}>
              <div style={{ position: 'relative' }}>
                <img
                  src={dailySpotlight.item.img}
                  alt={dailySpotlight.item.title}
                  style={{ width: '100%', display: 'block', aspectRatio: '16/9', objectFit: 'cover' }}
                />
                <span className="home-spotlight-badge">
                  ✦ {isEn ? 'Featured Illustrated Sutta' : 'Sutta Ilustrado del Día'} · MN {dailySpotlight.item.mn}
                </span>
              </div>
              <div style={{ padding: '11px 14px' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 15.5, color: 'var(--ink)', lineHeight: 1.25 }}>
                  {dailySpotlight.item.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 4, lineHeight: 1.45 }}>
                  {dailySpotlight.item.quote.slice(0, 128)}…
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>
                    {dailySpotlight.place ? `📍 ${dailySpotlight.place.pali.split('(')[0].trim()}` : dailySpotlight.item.theme}
                  </span>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)' }}>
                    {isEn ? 'Read now →' : 'Leer ahora →'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. DYNAMIC PERSONAL DASHBOARD: CONTINUAR DONDE DEJASTE (grows over time as you read & highlight!) */}
        {hasPersonalActivity && (
          <section style={{ marginBottom: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={16} color="var(--accent)" />
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, margin: 0 }}>
                  {isEn ? 'Continue Reading & Your Book Marks' : 'Continuar tu lectura y Tu Libro Propio'}
                </h2>
              </div>
              <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => onNavigate('study')}>
                <Bookmark size={13} /> {isEn ? 'Open My Study' : 'Ir a Mi Estudio'} ({highlights.length + favorites.length + personalNotes.length}) <ArrowRight size={13} />
              </button>
            </div>

            <div className="home-recent-grid">
              {/* Recent readings */}
              {recentHistory.slice(0, 3).map((rec, idx) => {
                const ill = rec.kind === 'sutta' ? SUTTA_ILLUSTRATIONS[rec.mn] : null;
                return (
                  <button
                    key={`${rec.kind}-${rec.mn || rec.chapterNum}-${idx}`}
                    type="button"
                    className="home-recent-card"
                    onClick={() => rec.kind === 'chapter' ? onOpenChapter(rec.chapterNum) : onOpenSutta(rec.mn)}
                  >
                    {ill && (
                      <img src={ill.img} alt={rec.title} className="home-recent-thumb" />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <span className={rec.kind === 'chapter' ? 'badge-gold' : 'badge-mn'} style={{ fontSize: 10 }}>
                          {rec.kind === 'chapter' ? `Tema ${rec.chapterNum}` : `MN ${rec.mn}`}
                        </span>
                        <span style={{ fontSize: 10.5, color: 'var(--ink-subtle)' }}>
                          {idx === 0 ? (isEn ? 'Last opened' : 'Último leído') : (isEn ? 'Recent' : 'Reciente')}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {rec.title}
                      </div>
                      {rec.subtitle && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>
                          {rec.subtitle}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}

              {/* Latest Highlight or Margin Note card */}
              {(latestHighlight || latestNote) && (
                <button
                  type="button"
                  className={`home-recent-card ${latestHighlight ? `hl-border-${latestHighlight.color || 'gold'}` : ''}`}
                  onClick={() => {
                    if (latestHighlight) onOpenSutta(latestHighlight.mn, latestHighlight.label, latestHighlight.lang);
                    else if (latestNote) onOpenSutta(latestNote.mn, latestNote.label || null);
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3, fontSize: 10.5, fontWeight: 700, color: 'var(--gold)' }}>
                      {latestHighlight ? <Highlighter size={11} /> : <StickyNote size={11} />}
                      {latestHighlight
                        ? (isEn ? `Latest highlight · MN ${latestHighlight.mn}.§${latestHighlight.label}` : `Último subrayado · MN ${latestHighlight.mn}.§${latestHighlight.label}`)
                        : (isEn ? `Latest note · MN ${latestNote.mn}` : `Última nota · MN ${latestNote.mn}`)}
                    </div>
                    <div style={{ fontSize: 12.6, color: 'var(--ink)', fontStyle: latestHighlight ? 'italic' : 'normal', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.42 }}>
                      {latestHighlight ? `«${latestHighlight.quote}»` : latestNote.text}
                    </div>
                  </div>
                </button>
              )}
            </div>
          </section>
        )}

        {/* 3. FOR NEWCOMERS (AND QUICK ENTRY): 3 RECOMMENDED DOORS WITH ARTWORK */}
        <section style={{ marginBottom: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--gold)' }}>
                {isEn ? 'New here? Start with these 3 pillars' : '¿Recién arrancás? Tres puertas esenciales para empezar'}
              </div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 21, margin: '2px 0 0' }}>
                {isEn ? 'Recommended First Readings' : 'Recorrido sugerido para comenzar'}
              </h2>
            </div>
            <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => onNavigate('info')}>
              <Info size={13} /> {isEn ? 'Full usage guide' : 'Ver guía completa'}
            </button>
          </div>

          <div className="grid-3" style={{ gap: 14 }}>
            {STARTER_PATHS.map((sp) => {
              const ill = SUTTA_ILLUSTRATIONS[sp.mn];
              return (
                <div key={sp.mn} className="ill-card" style={{ cursor: 'pointer' }} onClick={() => onOpenSutta(sp.mn)}>
                  <div style={{ position: 'relative' }}>
                    <img src={ill.img} alt={sp.titleEs} className="ill-media" />
                    <span className="home-spotlight-badge" style={{ left: 8, bottom: 8, top: 'auto', fontSize: 10 }}>
                      {isEn ? sp.tagEn : sp.tagEs}
                    </span>
                  </div>
                  <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 5, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="badge-mn">MN {sp.mn}</span>
                      <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 15 }}>
                        {isEn ? sp.titleEn : sp.titleEs}
                      </strong>
                    </div>
                    <p style={{ margin: 0, fontSize: 12.4, color: 'var(--ink-muted)', lineHeight: 1.48 }}>
                      {isEn ? sp.whyEn : sp.whyEs}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. QUICK GUIDED SEARCH CONCEPTS */}
        <div className="card" style={{ marginBottom: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, color: 'var(--accent)' }}>
              <Sparkles size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
              {t(lang, 'quickExploreTitle')}
            </div>
            <button className="btn btn-ghost" style={{ padding: '2px 8px', fontSize: 11.5 }} onClick={() => onNavigate('search')}>
              {isEn ? 'Open full search' : 'Abrir buscador avanzado'} <ArrowRight size={12} />
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {quickTopics.map((topic) => (
              <button key={topic} className="chip" onClick={() => onTriggerSearch(topic)}>
                <Search size={11} /> {topic}
              </button>
            ))}
          </div>
        </div>

        {/* 5. RICH ILLUSTRATED GALLERY PREVIEW (6 WORKS) */}
        <section style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ImageIcon size={17} color="var(--gold)" />
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 21, margin: 0 }}>{t(lang, 'similesTitle')}</h2>
            </div>
            <button className="btn btn-ghost" onClick={() => onNavigate('gallery')}>
              {t(lang, 'viewAll12')} <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid-3" style={{ gap: 14 }}>
            {FEATURED_GALLERY_MNS.map((mn) => {
              const item = SUTTA_ILLUSTRATIONS[mn];
              if (!item) return null;
              return (
                <div key={mn} className="ill-card" style={{ cursor: 'pointer' }} onClick={() => onOpenSutta(mn)}>
                  <img src={item.img} alt={item.title} className="ill-media" />
                  <div style={{ padding: '10px 13px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span className="badge-mn">MN {mn}</span>
                      <span style={{ fontSize: 10.5, color: 'var(--ink-subtle)' }}>Cap. {item.chapter}</span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 14.2, marginTop: 5, lineHeight: 1.3 }}>
                      {item.title}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. A TASTE OF EVERYTHING IN THE ENCYCLOPEDIA (3-COLUMN DISCOVERY HUB: TOPICS, ATLAS, GLOSSARY) */}
        <section style={{ marginBottom: 26 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--accent)', marginBottom: 8 }}>
            {isEn ? 'Everything at a glance' : 'Un vistazo a toda la Enciclopedia'}
          </div>
          <div className="grid-3" style={{ gap: 14 }}>
            {/* Col 1: Core Topics */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Layers size={15} color="var(--accent)" /> {isEn ? 'Key Topics' : 'Temas Esenciales'}
                </strong>
                <button className="btn btn-ghost" style={{ padding: '2px 6px', fontSize: 11 }} onClick={() => onNavigate('chapters')}>
                  19 →
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {FEATURED_CHAPTER_NUMS.map((num) => {
                  const ch = chaptersData.find((c) => c.num === num);
                  if (!ch) return null;
                  const enCh = CHAPTER_TITLES_EN[num];
                  return (
                    <button key={num} className="home-mini-link" onClick={() => onOpenChapter(num)}>
                      <span className="badge-gold" style={{ fontSize: 9.8, padding: '1px 6px' }}>{num}</span>
                      <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {isEn && enCh ? enCh.title : (ch.shortTitle || ch.title)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Col 2: Historical Atlas Cities */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={15} color="var(--gold)" /> {isEn ? 'Great Cities (Atlas)' : 'Ciudades del Atlas HD'}
                </strong>
                <button className="btn btn-ghost" style={{ padding: '2px 6px', fontSize: 11 }} onClick={() => onNavigate('atlas')}>
                  17 →
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {FEATURED_PLACE_IDS.map((pid) => {
                  const pl = placesById[pid];
                  if (!pl) return null;
                  return (
                    <button key={pid} className="home-mini-link" onClick={() => onOpenPlace(pid)} style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 2 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <strong style={{ fontSize: 12.8 }}>{pl.pali.split('(')[0].trim()}</strong>
                        <span className="badge-mn" style={{ fontSize: 9.8 }}>{pl.suttas.length} suttas</span>
                      </div>
                      <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                        {pl.kingdom} · Hoy: {pl.modern.split(',')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Col 3: Pāli Terms of the Day */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <BookA size={15} color="var(--accent)" /> {isEn ? 'Pāli Terms of the Day' : 'Glosario Pāli del Día'}
                </strong>
                <button className="btn btn-ghost" style={{ padding: '2px 6px', fontSize: 11 }} onClick={() => onNavigate('glossary')}>
                  580 →
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {dailyGlossary.map((g, i) => (
                  <button key={i} className="home-mini-link" onClick={() => onTriggerSearch(g.term)} style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 2 }}>
                    <strong style={{ fontSize: 13, color: 'var(--accent)', fontFamily: 'var(--font-serif)' }}>{g.term}</strong>
                    <span style={{ fontSize: 11.2, color: 'var(--ink-muted)', textAlign: 'left', lineHeight: 1.38 }}>
                      {g.def.slice(0, 74)}{g.def.length > 74 ? '…' : ''}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
