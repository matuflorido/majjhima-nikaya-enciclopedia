import React, { useMemo, useState, useEffect } from 'react';
import {
  Sparkles, Search, Layers, BookOpen, Compass, ArrowRight, Info,
  Clock, Highlighter, Bookmark, StickyNote, MapPin, BookA, Image as ImageIcon,
  GripVertical, ArrowUp, ArrowDown, Eye, EyeOff, RotateCcw, SlidersHorizontal, Check
} from 'lucide-react';
import { SUTTA_ILLUSTRATIONS } from './IllustrationsView';
import {
  t,
  QUICK_TOPICS_I18N,
  getChapterLocalized,
  getGlossaryDefForLang
} from '../utils/i18n';

const STARTER_PATHS = [
  {
    mn: 22,
    tag: { en: 'Door 1 · Right View', es: 'Puerta 1 · Visión Correcta', pt: 'Porta 1 · Entendimento Correto', zh: '入門一 · 正見' },
    title: { en: 'The Simile of the Raft', es: 'El símil de la balsa', pt: 'O Símile da Balsa', zh: '筏喻（蛇喻經）' },
    why: {
      en: 'The clearest introduction to the practical, non-dogmatic spirit of the Dhamma.',
      es: 'El mejor texto para entender el espíritu práctico y no dogmático del Buda.',
      pt: 'O melhor texto para compreender o espírito prático e não dogmático do Buda.',
      zh: '理解佛陀務實、不執教條精神的最佳經典。'
    }
  },
  {
    mn: 118,
    tag: { en: 'Door 2 · Meditation', es: 'Puerta 2 · Meditación', pt: 'Porta 2 · Meditação', zh: '入門二 · 禪修' },
    title: { en: 'Mindfulness of Breathing', es: 'Atención plena en la respiración', pt: 'Atenção Plena na Respiração', zh: '入出息念經（安般念）' },
    why: {
      en: 'Step-by-step guide to Ānāpānassati, from calming the body to liberating insight.',
      es: 'Guía paso a paso de Ānāpānassati, del cuerpo sereno hasta la liberación.',
      pt: 'Guia passo a passo de Ānāpānassati, da serenidade do corpo até a liberação.',
      zh: '從安止身行到開啟解脫智慧的完整十六勝行指南。'
    }
  },
  {
    mn: 121,
    tag: { en: 'Door 3 · Emptiness (Suññatā)', es: 'Puerta 3 · Vacuidad (Suññatā)', pt: 'Porta 3 · Vazio (Suññatā)', zh: '入門三 · 空性' },
    title: { en: 'Shorter Discourse on Voidness', es: 'Descenso puro a la vacuidad', pt: 'Discurso Menor sobre o Vazio', zh: '空小經（入空之道）' },
    why: {
      en: 'Gradually letting go of disturbances into pure, undistorted presence.',
      es: 'Cómo soltar progresivamente las perturbaciones hasta la claridad presente.',
      pt: 'Como soltar gradualmente as perturbações até a clareza presente.',
      zh: '如何漸次放下種種擾動，安住清淨無顛倒之空。'
    }
  }
];

const FEATURED_GALLERY_MNS = [28, 63, 72, 86, 21, 146];
const FEATURED_PLACE_IDS = ['savatthi', 'rajagaha', 'vesali', 'kapilavatthu'];
const FEATURED_CHAPTER_NUMS = [1, 2, 4, 5, 10, 15];
const DEFAULT_WIDGET_ORDER = ['hero', 'recent', 'starter', 'quickSearch', 'gallery', 'overview'];

const WIDGET_META = {
  hero: { en: 'Hero & Illustrated Sutta of the Day', es: 'Portada y Sutta Ilustrado del Día', pt: 'Capa e Sutta Ilustrado do Dia', zh: '首頁與每日精選插畫經典' },
  recent: { en: 'Continue Reading & Book Marks', es: 'Continuar tu lectura y Tu Libro Propio', pt: 'Continuar leitura e Meu Livro', zh: '繼續閱讀與個人筆記' },
  starter: { en: 'Recommended First Readings', es: 'Recorrido sugerido para comenzar', pt: 'Leituras recomendadas para iniciar', zh: '推薦入門閱讀路線' },
  quickSearch: { en: 'Guided Doctrinal Exploration', es: 'Exploración inteligente guiada', pt: 'Exploração doutrinal guiada', zh: '佛法主題導覽搜尋' },
  gallery: { en: 'Painted Illustrations Gallery', es: 'Ilustraciones pintadas de grandes símiles', pt: 'Galeria de ilustrações de símiles', zh: '經典大譬喻插畫集' },
  overview: { en: 'Everything at a Glance', es: 'Un vistazo a toda la Enciclopedia', pt: 'Panorama da Enciclopédia', zh: '百科全書全覽' }
};

const ILL_LOCALIZED_TITLES = {
  21: { en: 'Simile of the Saw', pt: 'O Símile da Serra', zh: '鋸喻經' },
  22: { en: 'Simile of the Raft', pt: 'O Símile da Balsa', zh: '蛇喻經（筏喻）' },
  28: { en: 'Elephant’s Footprint', pt: 'A Pegada do Elefante', zh: '象跡喻大經' },
  63: { en: 'The Poisoned Arrow', pt: 'A Flecha Envenenada', zh: '毒箭喻（摩羅迦小經）' },
  72: { en: 'The Extinguished Fire', pt: 'O Fogo Extinguido', zh: '火喻（婆蹉衢多火經）' },
  86: { en: 'Aṅgulimāla’s Transformation', pt: 'A Transformação de Aṅgulimāla', zh: '央掘摩羅經' },
  118: { en: 'Mindfulness of Breathing', pt: 'Atenção Plena na Respiração', zh: '入出息念經' },
  121: { en: 'Shorter Discourse on Emptiness', pt: 'Discurso Menor sobre o Vazio', zh: '空小經' },
  146: { en: 'Simile of the Oil Lamp', pt: 'O Símile da Lâmpada de Óleo', zh: '難陀迦教誡經（油燈喻）' }
};

function pickLang(obj, lang) {
  return obj?.[lang] || obj?.en || obj?.es || '';
}

function loadWidgetPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem('mn_home_widgets_v1') || 'null');
    if (raw && Array.isArray(raw.order)) {
      const valid = raw.order.filter((id) => DEFAULT_WIDGET_ORDER.includes(id));
      const missing = DEFAULT_WIDGET_ORDER.filter((id) => !valid.includes(id));
      const hidden = Array.isArray(raw.hidden) ? raw.hidden.filter((id) => DEFAULT_WIDGET_ORDER.includes(id)) : [];
      return { order: [...valid, ...missing], hidden };
    }
  } catch (_) {}
  return { order: DEFAULT_WIDGET_ORDER, hidden: [] };
}

export default function HomeHubView({
  lang = 'en',
  recentHistory = [],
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
  const [widgetPrefs, setWidgetPrefs] = useState(loadWidgetPrefs);
  const [editMode, setEditMode] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('mn_home_widgets_v1', JSON.stringify(widgetPrefs));
    } catch (_) {}
  }, [widgetPrefs]);

  const moveWidget = (id, delta) => {
    setWidgetPrefs((prev) => {
      const idx = prev.order.indexOf(id);
      if (idx === -1) return prev;
      const target = idx + delta;
      if (target < 0 || target >= prev.order.length) return prev;
      const nextOrder = [...prev.order];
      const [item] = nextOrder.splice(idx, 1);
      nextOrder.splice(target, 0, item);
      return { ...prev, order: nextOrder };
    });
  };

  const reorderWidget = (fromId, toId) => {
    if (!fromId || !toId || fromId === toId) return;
    setWidgetPrefs((prev) => {
      const fromIdx = prev.order.indexOf(fromId);
      const toIdx = prev.order.indexOf(toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const nextOrder = [...prev.order];
      const [moved] = nextOrder.splice(fromIdx, 1);
      nextOrder.splice(toIdx, 0, moved);
      return { ...prev, order: nextOrder };
    });
  };

  const toggleWidgetHidden = (id) => {
    setWidgetPrefs((prev) => {
      const isHidden = prev.hidden.includes(id);
      return {
        ...prev,
        hidden: isHidden ? prev.hidden.filter((x) => x !== id) : [...prev.hidden, id]
      };
    });
  };

  const resetWidgetLayout = () => {
    setWidgetPrefs({ order: DEFAULT_WIDGET_ORDER, hidden: [] });
  };

  const dailySpotlight = useMemo(() => {
    const list = Object.values(SUTTA_ILLUSTRATIONS);
    const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % list.length;
    const item = list[dayIndex] || list[0];
    const sutta = suttasById[item.mn];
    const place = sutta ? placesById[sutta.place] : null;
    return { item, sutta, place };
  }, [suttasById, placesById]);

  const dailyGlossary = useMemo(() => {
    const coreTerms = ['dukkha', 'anicca', 'anattā', 'suññatā', 'paṭiccasamuppāda', 'satipaṭṭhāna', 'nibbāna', 'mettā', 'kamma', 'upekkhā', 'jhāna', 'papañca'];
    const found = coreTerms
      .map((term) => glossaryData.find((g) => g.term.toLowerCase() === term.toLowerCase()))
      .filter(Boolean);
    const offset = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % Math.max(1, found.length);
    const out = [];
    for (let i = 0; i < Math.min(4, found.length); i++) {
      out.push(found[(offset + i) % found.length]);
    }
    return out;
  }, [glossaryData]);

  const activeTopics = QUICK_TOPICS_I18N[lang] || QUICK_TOPICS_I18N.en || quickTopics;
  const hasPersonalActivity = recentHistory.length > 0 || highlights.length > 0 || favorites.length > 0 || personalNotes.length > 0;
  const latestHighlight = highlights[0] || null;
  const latestNote = personalNotes[0] || null;

  const getIllTitle = (item) => {
    if (!item) return '';
    if (lang === 'es') return item.title;
    return ILL_LOCALIZED_TITLES[item.mn]?.[lang] || ILL_LOCALIZED_TITLES[item.mn]?.en || item.title;
  };

  const renderWidgetContent = (wid) => {
    switch (wid) {
      case 'hero':
        return (
          <div className="sutta-hero home-hero-grid" style={{ marginBottom: 0 }}>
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
                <button className="btn" onClick={() => onNavigate('info')}>
                  <Info size={14} /> {t(lang, 'btnHowItWorks')}
                </button>
              </div>
            </div>

            {dailySpotlight?.item && (
              <div className="home-spotlight-card" onClick={() => onOpenSutta(dailySpotlight.item.mn)}>
                <div style={{ position: 'relative' }}>
                  <img
                    src={dailySpotlight.item.img}
                    alt={getIllTitle(dailySpotlight.item)}
                    style={{ width: '100%', display: 'block', aspectRatio: '16/9', objectFit: 'cover' }}
                  />
                  <span className="home-spotlight-badge">
                    ✦ {t(lang, 'homeFeaturedBadge')} · MN {dailySpotlight.item.mn}
                  </span>
                </div>
                <div style={{ padding: '11px 14px' }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 15.5, color: 'var(--ink)', lineHeight: 1.25 }}>
                    {getIllTitle(dailySpotlight.item)}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 4, lineHeight: 1.45 }}>
                    {dailySpotlight.sutta ? dailySpotlight.sutta.pali : dailySpotlight.item.theme}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                    <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>
                      {dailySpotlight.place ? `📍 ${dailySpotlight.place.pali.split('(')[0].trim()}` : dailySpotlight.item.theme}
                    </span>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)' }}>
                      {t(lang, 'homeReadNow')}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'recent':
        if (!hasPersonalActivity) {
          if (!editMode) return null;
          return (
            <div className="card" style={{ textAlign: 'center', padding: '18px 16px', color: 'var(--ink-muted)', fontSize: 13 }}>
              <Clock size={16} style={{ verticalAlign: -3, marginRight: 6 }} />
              {t(lang, 'homeContinueTitle')}
            </div>
          );
        }
        return (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={16} color="var(--accent)" />
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, margin: 0 }}>
                  {t(lang, 'homeContinueTitle')}
                </h2>
              </div>
              <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => onNavigate('study')}>
                <Bookmark size={13} /> {t(lang, 'homeOpenStudy')} ({highlights.length + favorites.length + personalNotes.length}) <ArrowRight size={13} />
              </button>
            </div>

            <div className="home-recent-grid">
              {recentHistory.slice(0, 3).map((rec, idx) => {
                const ill = rec.kind === 'sutta' ? SUTTA_ILLUSTRATIONS[rec.mn] : null;
                return (
                  <button
                    key={`${rec.kind}-${rec.mn || rec.chapterNum}-${idx}`}
                    type="button"
                    className="home-recent-card"
                    onClick={() => rec.kind === 'chapter' ? onOpenChapter(rec.chapterNum) : onOpenSutta(rec.mn)}
                  >
                    {ill && <img src={ill.img} alt={rec.title} className="home-recent-thumb" />}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <span className={rec.kind === 'chapter' ? 'badge-gold' : 'badge-mn'} style={{ fontSize: 10 }}>
                          {rec.kind === 'chapter' ? `#${rec.chapterNum}` : `MN ${rec.mn}`}
                        </span>
                        <span style={{ fontSize: 10.5, color: 'var(--ink-subtle)' }}>
                          {idx === 0 ? t(lang, 'homeLastOpened') : t(lang, 'homeRecent')}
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
                        ? `MN ${latestHighlight.mn}.§${latestHighlight.label}`
                        : `MN ${latestNote.mn}`}
                    </div>
                    <div style={{ fontSize: 12.6, color: 'var(--ink)', fontStyle: latestHighlight ? 'italic' : 'normal', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.42 }}>
                      {latestHighlight ? `«${latestHighlight.quote}»` : latestNote.text}
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>
        );

      case 'starter':
        return (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--gold)' }}>
                  {t(lang, 'homeStarterKicker')}
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 21, margin: '2px 0 0' }}>
                  {t(lang, 'homeStarterTitle')}
                </h2>
              </div>
              <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => onNavigate('info')}>
                <Info size={13} /> {t(lang, 'homeFullGuide')}
              </button>
            </div>

            <div className="grid-3" style={{ gap: 14 }}>
              {STARTER_PATHS.map((sp) => {
                const ill = SUTTA_ILLUSTRATIONS[sp.mn];
                return (
                  <div key={sp.mn} className="ill-card" style={{ cursor: 'pointer' }} onClick={() => onOpenSutta(sp.mn)}>
                    <div style={{ position: 'relative' }}>
                      <img src={ill.img} alt={pickLang(sp.title, lang)} className="ill-media" />
                      <span className="home-spotlight-badge" style={{ left: 8, bottom: 8, top: 'auto', fontSize: 10 }}>
                        {pickLang(sp.tag, lang)}
                      </span>
                    </div>
                    <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 5, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="badge-mn">MN {sp.mn}</span>
                        <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 15 }}>
                          {pickLang(sp.title, lang)}
                        </strong>
                      </div>
                      <p style={{ margin: 0, fontSize: 12.4, color: 'var(--ink-muted)', lineHeight: 1.48 }}>
                        {pickLang(sp.why, lang)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'quickSearch':
        return (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, color: 'var(--accent)' }}>
                <Sparkles size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                {t(lang, 'quickExploreTitle')}
              </div>
              <button className="btn btn-ghost" style={{ padding: '2px 8px', fontSize: 11.5 }} onClick={() => onNavigate('search')}>
                {t(lang, 'homeOpenSearch')} <ArrowRight size={12} />
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {activeTopics.map((topic) => (
                <button key={topic} className="chip" onClick={() => onTriggerSearch(topic)}>
                  <Search size={11} /> {topic}
                </button>
              ))}
            </div>
          </div>
        );

      case 'gallery':
        return (
          <div>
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
                    <img src={item.img} alt={getIllTitle(item)} className="ill-media" />
                    <div style={{ padding: '10px 13px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <span className="badge-mn">MN {mn}</span>
                        <span style={{ fontSize: 10.5, color: 'var(--ink-subtle)' }}>#{item.chapter}</span>
                      </div>
                      <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 14.2, marginTop: 5, lineHeight: 1.3 }}>
                        {getIllTitle(item)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'overview':
        return (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--accent)', marginBottom: 8 }}>
              {t(lang, 'homeGlanceKicker')}
            </div>
            <div className="grid-3" style={{ gap: 14 }}>
              {/* Col 1: Core Topics */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Layers size={15} color="var(--accent)" /> {t(lang, 'homeKeyTopics')}
                  </strong>
                  <button className="btn btn-ghost" style={{ padding: '2px 6px', fontSize: 11 }} onClick={() => onNavigate('chapters')}>
                    19 →
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {FEATURED_CHAPTER_NUMS.map((num) => {
                    const ch = chaptersData.find((c) => c.num === num);
                    if (!ch) return null;
                    const loc = getChapterLocalized(ch, lang);
                    return (
                      <button key={num} className="home-mini-link" onClick={() => onOpenChapter(num)}>
                        <span className="badge-gold" style={{ fontSize: 9.8, padding: '1px 6px' }}>{num}</span>
                        <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {loc.title}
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
                    <MapPin size={15} color="var(--gold)" /> {t(lang, 'homeAtlasCities')}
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
                          <span className="badge-mn" style={{ fontSize: 9.8 }}>{pl.suttas.length} {t(lang, 'homeSuttasWord')}</span>
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                          {pl.kingdom} · {t(lang, 'homeTodayPrefix')} {pl.modern.split(',')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Col 3: Pāli Terms of the Day (Localized definitions!) */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <BookA size={15} color="var(--accent)" /> {t(lang, 'homeGlossaryDay')}
                  </strong>
                  <button className="btn btn-ghost" style={{ padding: '2px 6px', fontSize: 11 }} onClick={() => onNavigate('glossary')}>
                    {glossaryData.length} →
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {dailyGlossary.map((g, i) => {
                    const defLoc = getGlossaryDefForLang(g, lang);
                    return (
                      <button key={i} className="home-mini-link" onClick={() => onTriggerSearch(g.term)} style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 2 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <strong style={{ fontSize: 13, color: 'var(--accent)', fontFamily: 'var(--font-serif)' }}>{g.term}</strong>
                          {g.sanskrit && <span style={{ fontSize: 10, color: 'var(--ink-subtle)' }}>Skt: {g.sanskrit}</span>}
                        </div>
                        <span style={{ fontSize: 11.2, color: 'var(--ink-muted)', textAlign: 'left', lineHeight: 1.38 }}>
                          {defLoc.slice(0, 74)}{defLoc.length > 74 ? '…' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="content-scroll">
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        <div className={`home-customize-bar ${editMode ? 'editing' : ''}`}>
          <div style={{ fontSize: 12, color: editMode ? 'var(--accent)' : 'var(--ink-subtle)', display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            {editMode ? (
              <>
                <GripVertical size={14} />
                <strong>{t(lang, 'homeEditingTitle')}</strong>
                <span>{t(lang, 'homeEditingHint')}</span>
              </>
            ) : (
              <span>{t(lang, 'homeTipWidgets')}</span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            {editMode && (
              <button className="btn btn-ghost" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={resetWidgetLayout}>
                <RotateCcw size={12} /> {t(lang, 'homeResetOrder')}
              </button>
            )}
            <button
              className={`btn ${editMode ? 'btn-primary' : ''}`}
              style={{ padding: '4px 10px', fontSize: 11.5 }}
              onClick={() => setEditMode((v) => !v)}
            >
              {editMode ? <Check size={13} /> : <SlidersHorizontal size={13} />}
              {editMode ? t(lang, 'homeCustomizeDone') : t(lang, 'homeCustomizeBtn')}
            </button>
          </div>
        </div>

        {editMode && widgetPrefs.hidden.length > 0 && (
          <div className="card-soft" style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
              {t(lang, 'homeHiddenWidgets')}
            </span>
            {widgetPrefs.hidden.map((hid) => (
              <button key={hid} className="chip" onClick={() => toggleWidgetHidden(hid)}>
                <Eye size={11} /> + {pickLang(WIDGET_META[hid], lang)}
              </button>
            ))}
          </div>
        )}

        <div className="home-widgets-stack">
          {widgetPrefs.order.map((wid, idx) => {
            const isHidden = widgetPrefs.hidden.includes(wid);
            if (isHidden && !editMode) return null;
            const content = renderWidgetContent(wid);
            if (!content && !editMode) return null;

            const isDragging = dragId === wid;
            const isOver = dragOverId === wid && dragId && dragId !== wid;

            return (
              <section
                key={wid}
                className={`home-widget-slot ${editMode ? 'editable' : ''} ${isHidden ? 'hidden-preview' : ''} ${isDragging ? 'dragging' : ''} ${isOver ? 'drag-over' : ''}`}
                draggable={editMode}
                onDragStart={(e) => {
                  if (!editMode) return;
                  setDragId(wid);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', wid);
                }}
                onDragOver={(e) => {
                  if (!editMode || !dragId || dragId === wid) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverId !== wid) setDragOverId(wid);
                }}
                onDragLeave={() => {
                  if (dragOverId === wid) setDragOverId(null);
                }}
                onDrop={(e) => {
                  if (!editMode) return;
                  e.preventDefault();
                  const from = dragId || e.dataTransfer.getData('text/plain');
                  reorderWidget(from, wid);
                  setDragId(null);
                  setDragOverId(null);
                }}
                onDragEnd={() => {
                  setDragId(null);
                  setDragOverId(null);
                }}
              >
                {editMode && (
                  <div className="home-widget-chrome">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span className="home-drag-handle">
                        <GripVertical size={15} />
                      </span>
                      <span className="badge-mn" style={{ fontSize: 10 }}>#{idx + 1}</span>
                      <strong style={{ fontSize: 12.5, color: 'var(--ink)' }}>
                        {pickLang(WIDGET_META[wid], lang)}
                      </strong>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button type="button" className="btn btn-ghost" style={{ padding: '3px 6px' }} disabled={idx === 0} onClick={() => moveWidget(wid, -1)}>
                        <ArrowUp size={13} />
                      </button>
                      <button type="button" className="btn btn-ghost" style={{ padding: '3px 6px' }} disabled={idx === widgetPrefs.order.length - 1} onClick={() => moveWidget(wid, 1)}>
                        <ArrowDown size={13} />
                      </button>
                      <button type="button" className="btn btn-ghost" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => toggleWidgetHidden(wid)}>
                        {isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                      </button>
                    </div>
                  </div>
                )}

                {!isHidden && content}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
