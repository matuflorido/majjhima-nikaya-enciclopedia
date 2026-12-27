import React, { useMemo, useState, useEffect } from 'react';
import {
  Home, Search, Layers, BookOpen, MapPin, Image as ImageIcon, BookA,
  Moon, Sun, Sparkles, ArrowRight, Filter, Compass, Volume2,
  ChevronDown, ChevronRight, ChevronUp, MessageSquareText, X, HelpCircle, Bookmark,
  Highlighter, StickyNote, Info, Play, Languages,
  PanelLeftClose, PanelLeftOpen, Maximize2, Minimize2, List
} from 'lucide-react';

import bundledSuttas from './data/suttas.json';
import bundledNotes from './data/notes.json';
import bundledChapters from './data/chapters.json';
import bundledAxes from './data/axes.json';
import bundledPlaces from './data/places.json';
import bundledGlossary from './data/glossary.json';
import bundledParaChapters from './data/para_chapters.json';

import {
  buildParagraphIndex,
  buildEnglishSectionIndex,
  searchParagraphs,
  normalizeText
} from './utils/searchEngine';
import { findConceptGuide, searchScholarlyNotes } from './utils/smartAdvisor';
import {
  t,
  detectDefaultAppLang,
  SUPPORTED_UI_LANGS,
  getChapterLocalized,
  getChapterGroupLocalized,
  getAxisLocalized,
  CHAPTER_GROUPS_EN,
  CHAPTER_TITLES_EN,
  AXES_EN
} from './utils/i18n';
import { loadCachedSuttaTranslation } from './utils/localTranslatorEngine';
import { loadProtectedJson } from './utils/vaultLoader';

import AtlasView from './components/AtlasView';
import PhraseInspector from './components/PhraseInspector';
import IllustrationsView, { SUTTA_ILLUSTRATIONS, CHAPTER_ILLUSTRATIONS } from './components/IllustrationsView';
import GlossaryView from './components/GlossaryView';
import AudioReaderBar from './components/AudioReaderBar';
import RichParagraphText from './components/RichParagraphText';
import {
  SelectionHighlighterBar,
  HighlightEditorPopup,
  ParagraphMarginNotes
} from './components/BookAnnotations';
import SplashScreen from './components/SplashScreen';
import UpdateModal from './components/UpdateModal';
import WhatsNewModal from './components/WhatsNewModal';
import UserOnboardingModal from './components/UserOnboardingModal';
import MediaLectureModal from './components/MediaLectureModal';
import StudyCloudView from './components/StudyCloudView';
import SuttaLocalTranslatorView from './components/SuttaLocalTranslatorView';
import SelectionStudyPopup from './components/SelectionStudyPopup';
import CorpusBatchModal from './components/CorpusBatchModal';
import InfoGuideView from './components/InfoGuideView';
import HomeHubView from './components/HomeHubView';
import TranslationLabView from './components/TranslationLabView';
import {
  isAdminUser,
  subscribeAuth,
  signInGuest,
  updateUserDisplayName,
  touchProfile,
  logoutUser,
  subscribeMyAccessStatus,
  subscribeAppAccessMeta,
  subscribeFavorites,
  saveFavoriteCloud,
  deleteFavoriteCloud,
  subscribeNotesCloud,
  addNoteCloud,
  updateNoteCloud,
  deleteNoteCloud,
  subscribeHighlightsCloud,
  addHighlightCloud,
  updateHighlightCloud,
  deleteHighlightCloud
} from './services/firebaseClient';

const QUICK_TOPICS = [
  'no yo',
  'suññatā',
  'impermanencia',
  'origen dependiente',
  'esfera de los sentidos',
  'meditación',
  'sufrimiento',
  'kamma',
  'nibbāna',
  'pensamientos',
  'muerte'
];

const QUICK_TOPICS_EN = [
  'not-self',
  'emptiness',
  'impermanence',
  'dependent origination',
  'six sense bases',
  'mindfulness',
  'suffering',
  'kamma',
  'nibbana',
  'jhana',
  'death'
];

const CONCEPT_GROUPS_ES = [
  {
    group: 'Realidad y Sabiduría',
    items: ['no yo', 'suññatā', 'impermanencia', 'origen dependiente', 'sufrimiento', 'cuatro verdades', 'nibbāna']
  },
  {
    group: 'Mente y Experiencia',
    items: ['esfera de los sentidos', 'cinco agregados', 'sensaciones', 'pensamientos', 'consciencia', 'anhelo y apego']
  },
  {
    group: 'Meditación y Práctica',
    items: ['meditación', 'atención plena', 'respiración', 'jhānas', 'obstáculos', 'benevolencia', 'ecuanimidad']
  },
  {
    group: 'Ética, Camino y Vida',
    items: ['kamma', 'virtud', 'óctuple sendero', 'balsa', 'miedo', 'muerte']
  }
];

const CONCEPT_GROUPS_EN = [
  {
    group: 'Reality & Wisdom',
    items: ['not-self', 'emptiness', 'impermanence', 'dependent origination', 'suffering', 'four noble truths', 'nibbana']
  },
  {
    group: 'Mind & Experience',
    items: ['six sense bases', 'five aggregates', 'feeling', 'thoughts', 'consciousness', 'craving']
  },
  {
    group: 'Meditation & Practice',
    items: ['meditation', 'mindfulness', 'breathing', 'jhana', 'hindrances', 'loving-kindness', 'equanimity']
  },
  {
    group: 'Ethics, Path & Life',
    items: ['kamma', 'ethics', 'eightfold path', 'raft', 'fear', 'death']
  }
];

const AXIS_SHORT_LABELS_ES = {
  1: 'Núcleo Doctrinal',
  2: 'Meditación y Jhānas',
  3: 'Vacuidad y Sentidos',
  4: 'Psicología del Dhamma',
  5: 'Entrenamiento Gradual',
  6: 'Kamma y Ética',
  7: 'Vida del Buda',
  8: 'Debates Filosóficos',
  9: 'Bosque, Saṅgha y Muerte'
};

const CHAPTER_GROUPS = [
  'Fundamentos de la Realidad',
  'Anatomía de la Experiencia',
  'Entrenamiento y Meditación',
  'Ética, Sabiduría y Vida Santa'
];

function highlightText(text, terms) {
  if (!terms || !terms.length) return text;
  const escaped = terms
    .filter((t) => t.length >= 3)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return text;
  const rx = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(rx);
  return parts.map((part, i) =>
    i % 2 === 1 ? <mark key={i}>{part}</mark> : part
  );
}

export default function App() {
  const [view, setView] = useState('home');
  const [dark, setDark] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [showInlineNotes, setShowInlineNotes] = useState(true);
  const [showMyMarks, setShowMyMarks] = useState(true);

  // Multilingual UI (Base: English 'en', plus 'es', 'pt', 'zh') + Sutta Reading Mode ('en' | 'es' | 'pt' | 'zh' | 'parallel')
  const [lang, setLang] = useState(() => detectDefaultAppLang());
  const [readingLang, setReadingLang] = useState(() => {
    try {
      const isManual = localStorage.getItem('mn_lang_manual') === '1';
      const saved = localStorage.getItem('mn_read_lang');
      if (isManual && saved && ['en', 'es', 'pt', 'zh', 'parallel'].includes(saved)) return saved;
    } catch (_) {}
    return detectDefaultAppLang();
  });
  const [suttaTranslatorOpen, setSuttaTranslatorOpen] = useState(false);
  const [suttaTranslatorInitLang, setSuttaTranslatorInitLang] = useState('');
  const [showParallelPali, setShowParallelPali] = useState(true);
  const [enSuttasMap, setEnSuttasMap] = useState(null);
  const [enLoading, setEnLoading] = useState(false);

  // Offline Translated Corpora (Portuguese PT-BR & Traditional Chinese ZH-TW, merged from encrypted vault + userData/corpora)
  const [ptCorpus, setPtCorpus] = useState({});
  const [zhCorpus, setZhCorpus] = useState({});
  const [corpusBatchModal, setCorpusBatchModal] = useState({ open: false, lang: 'pt' });

  // Nivel 2 Security: Encrypted AES-256 Vault + Remote Access Control
  const [vaultUnlocked, setVaultUnlocked] = useState(() => !(typeof window !== 'undefined' && window.theravadaAPI?.vaultStatus));
  const [accessLock, setAccessLock] = useState({ blocked: false, reason: '', isGlobalPause: false });

  // Local Offline Selection Study Pop-up (Dictionary · Explain · Translate — 0 AI by default!)
  const [selectionStudyPopup, setSelectionStudyPopup] = useState(null);

  // Ven. Bhikkhu Bodhi BAUS Chuang Yen Videos + Bodhi Monastery MP3s + Paragraph Timestamps
  const [bodhiMedia, setBodhiMedia] = useState(null);
  const [mediaSession, setMediaSession] = useState(null);

  // Multilingual Translation Lab Database (33 translators, 120 works, 193 Pāli terms, 13 cultural profiles)
  const [translationRefDb, setTranslationRefDb] = useState(null);
  const [translationRefLoading, setTranslationRefLoading] = useState(false);
  const [translateLabSuttaNum, setTranslateLabSuttaNum] = useState(10);

  // Navigation state
  const [activeChapterNum, setActiveChapterNum] = useState(1);
  const [activeSuttaNum, setActiveSuttaNum] = useState(9);
  const [librarySort, setLibrarySort] = useState('axis'); // 'axis' | 'canonical' | 'place'
  const [libraryFilter, setLibraryFilter] = useState('');
  const [expandedPlaceId, setExpandedPlaceId] = useState('savatthi');
  const [expandedAxisId, setExpandedAxisId] = useState(1);
  const [atlasPlaceId, setAtlasPlaceId] = useState('savatthi');

  // Intelligent Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState('paragraphs'); // 'paragraphs' | 'notes' | 'suttas'
  const [searchAxisFilter, setSearchAxisFilter] = useState(0);
  const [axisInfoId, setAxisInfoId] = useState(null); // Which axis (i) explanation card is open
  const [showConceptDrawer, setShowConceptDrawer] = useState(false); // Re-open concepts even during active search

  // Right Scholarly Inspector state
  const [inspectorSelection, setInspectorSelection] = useState(null);

  // Collapsible left panels (Main Sidebar + Secondary Sutta/Chapter List) for wide reading space
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem('mn_sidebar_collapsed') === '1');
  const [listPanelCollapsed, setListPanelCollapsed] = useState(() => localStorage.getItem('mn_list_panel_collapsed') === '1');

  useEffect(() => {
    try {
      localStorage.setItem('mn_sidebar_collapsed', sidebarCollapsed ? '1' : '0');
      localStorage.setItem('mn_list_panel_collapsed', listPanelCollapsed ? '1' : '0');
    } catch (_) {}
  }, [sidebarCollapsed, listPanelCollapsed]);

  const isWideReading = sidebarCollapsed && listPanelCollapsed;
  const toggleWideReading = () => {
    const next = !isWideReading;
    setSidebarCollapsed(next);
    setListPanelCollapsed(next);
  };

  // Inline Comment / Glossary Floating Pop-up state
  const [popup, setPopup] = useState(null); // { kind: 'note'|'glossary', x, y, mn?, note?, entry?, paraBlk? }

  // Personal Book Annotations (Highlights, Floating Selection Toolbar, Margin Notes, Jump Flash)
  const [selectionBar, setSelectionBar] = useState(null);
  const [highlightPopup, setHighlightPopup] = useState(null);
  const [openNoteComposerKey, setOpenNoteComposerKey] = useState(null);
  const [jumpFlashKey, setJumpFlashKey] = useState(null);

  // Splash screen, What's New & Dual Auto-Updater state
  const [showSplash, setShowSplash] = useState(true);
  const [splashStatus, setSplashStatus] = useState('Cargando enciclopedia…');
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);
  const [whatsNewContentSummary, setWhatsNewContentSummary] = useState(null);

  // Firebase Auth + Passwordless Persistent User Profile + Personal Study (Isolated per User!)
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mn_user_profile_v1') || 'null'); } catch { return null; }
  });
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [highlights, setHighlights] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mn_local_highlights') || '[]'); } catch { return []; }
  });
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mn_local_favorites') || '[]'); } catch { return []; }
  });
  const [personalNotes, setPersonalNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mn_local_notes') || '[]'); } catch { return []; }
  });
  const [recentHistory, setRecentHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mn_recent_history') || '[]'); } catch { return []; }
  });
  const [updaterInfo, setUpdaterInfo] = useState({
    appVersion: '2.6.0-beta.5',
    contentVersion: '2026.12.25.2',
    contentSource: 'bundled',
    customManifestUrl: ''
  });
  const [updateCheck, setUpdateCheck] = useState(null);
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [applyingContent, setApplyingContent] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(null);
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);
  const [previewBanner, setPreviewBanner] = useState(false);
  const [autoContentToast, setAutoContentToast] = useState('');
  const [updateStatusMsg, setUpdateStatusMsg] = useState(null);

  // Hot-updatable datasets (start immediately with bundled offline JSONs)
  const [dataset, setDataset] = useState(() => ({
    suttas: bundledSuttas,
    notes: bundledNotes,
    chapters: bundledChapters,
    axes: bundledAxes,
    places: bundledPlaces,
    glossary: bundledGlossary,
    paraChapters: bundledParaChapters
  }));

  const {
    suttas: suttasData,
    notes: notesData,
    chapters: chaptersData,
    axes: axesData,
    places: placesData,
    glossary: glossaryData,
    paraChapters: paraChaptersData
  } = dataset;

  // Audio Reader state
  const [audioOpen, setAudioOpen] = useState(false);
  const [audioIndex, setAudioIndex] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem('mn_lang', lang);
      localStorage.setItem('mn_ui_lang', lang);
    } catch (_) {}
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('mn_read_lang', readingLang);
  }, [readingLang]);

  // Check OS-encrypted offline vault lease immediately on startup
  useEffect(() => {
    let cancelled = false;
    if (!window.theravadaAPI?.vaultStatus) {
      setVaultUnlocked(true);
      return;
    }
    window.theravadaAPI.vaultStatus()
      .then((res) => {
        if (!cancelled && res?.unlocked) setVaultUnlocked(true);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // Real-time Remote Access Control + AES-256 Vault Key Delivery (blocked users are immediately revoked)
  useEffect(() => {
    if (!firebaseUser?.uid) return;
    const isAdmin = isAdminUser(firebaseUser);
    let userBlockedState = { blocked: false, reason: '' };
    let globalMetaState = null;

    const evaluateAccess = async () => {
      if (!isAdmin && userBlockedState.blocked) {
        setAccessLock({
          blocked: true,
          isGlobalPause: false,
          reason: userBlockedState.reason || 'Tu acceso a esta versión Beta fue revocado por el administrador.'
        });
        setVaultUnlocked(false);
        setEnSuttasMap(null);
        setPtCorpus({});
        setZhCorpus({});
        setTranslationRefDb(null);
        setBodhiMedia(null);
        try { await window.theravadaAPI?.vaultRevoke?.(); } catch (_) {}
        return;
      }

      if (!isAdmin && globalMetaState?.betaPaused) {
        setAccessLock({
          blocked: true,
          isGlobalPause: true,
          reason: globalMetaState.pauseMessage || 'Esta versión Beta se encuentra pausada temporalmente por el equipo del proyecto.'
        });
        setVaultUnlocked(false);
        try { await window.theravadaAPI?.vaultRevoke?.(); } catch (_) {}
        return;
      }

      setAccessLock({ blocked: false, reason: '', isGlobalPause: false });
      if (globalMetaState?.corpusKeyHex && window.theravadaAPI?.vaultAuthorize) {
        try {
          const authRes = await window.theravadaAPI.vaultAuthorize({
            keyHex: globalMetaState.corpusKeyHex,
            graceDays: globalMetaState.offlineGraceDays ?? 14
          });
          if (authRes?.unlocked) setVaultUnlocked(true);
        } catch (_) {}
      }
    };

    const unsubUser = subscribeMyAccessStatus(firebaseUser.uid, (st) => {
      userBlockedState = st || { blocked: false, reason: '' };
      evaluateAccess();
    });

    const unsubMeta = subscribeAppAccessMeta(
      (meta) => {
        globalMetaState = meta;
        evaluateAccess();
      },
      () => {
        if (!isAdmin) {
          userBlockedState = {
            blocked: true,
            reason: userBlockedState.reason || 'Tu acceso a esta versión Beta fue revocado.'
          };
          evaluateAccess();
        }
      }
    );

    return () => {
      unsubUser();
      unsubMeta();
    };
  }, [firebaseUser?.uid, firebaseUser?.email, firebaseUser?.isAnonymous]);

  // Lazy-load 100% offline Bhikkhu Sujato English + Root Pāli corpus (152 suttas, CC0) on demand
  useEffect(() => {
    if (
      vaultUnlocked &&
      (lang === 'en' || readingLang === 'en' || readingLang === 'pt' || readingLang === 'zh' || readingLang === 'parallel' || suttaTranslatorOpen || selectionStudyPopup || corpusBatchModal.open || view === 'translate') &&
      !enSuttasMap &&
      !enLoading
    ) {
      setEnLoading(true);
      loadProtectedJson('suttas_en_sujato.json')
        .then((d) => { if (d) setEnSuttasMap(d); setEnLoading(false); })
        .catch(() => setEnLoading(false));
    }
  }, [vaultUnlocked, lang, readingLang, suttaTranslatorOpen, selectionStudyPopup, corpusBatchModal.open, view, enSuttasMap, enLoading]);

  // Lazy-load Multilingual Translation Reference DB when needed
  useEffect(() => {
    if (
      vaultUnlocked &&
      (view === 'translate' || view === 'glossary' || view === 'info' || suttaTranslatorOpen || selectionStudyPopup || corpusBatchModal.open) &&
      !translationRefDb &&
      !translationRefLoading
    ) {
      setTranslationRefLoading(true);
      loadProtectedJson('translation_ref_db.json')
        .then((d) => { if (d) setTranslationRefDb(d); setTranslationRefLoading(false); })
        .catch(() => setTranslationRefLoading(false));
    }
  }, [vaultUnlocked, view, suttaTranslatorOpen, selectionStudyPopup, corpusBatchModal.open, translationRefDb, translationRefLoading]);

  // Load offline PT & ZH translated corpora (merges encrypted vault + persistent Electron userData/corpora)
  useEffect(() => {
    if (!vaultUnlocked) return;
    let cancelled = false;
    async function loadOfflineCorpora() {
      for (const code of ['pt', 'zh']) {
        let merged = {};
        try {
          const bundled = await loadProtectedJson(`suttas_${code}.json`);
          if (bundled && typeof bundled === 'object') merged = { ...bundled };
        } catch (_) {}
        try {
          if (window.theravadaAPI?.loadLocalCorpus) {
            const localRes = await window.theravadaAPI.loadLocalCorpus(code);
            if (localRes?.ok && localRes.data && typeof localRes.data === 'object') {
              merged = { ...merged, ...localRes.data };
            }
          }
        } catch (_) {}
        if (!cancelled) {
          if (code === 'pt') setPtCorpus(merged);
          else setZhCorpus(merged);
        }
      }
    }
    loadOfflineCorpora();
    return () => { cancelled = true; };
  }, [vaultUnlocked]);

  const handleUpdateTranslatedCorpus = (langKey, nextObj) => {
    if (langKey === 'zh') setZhCorpus(nextObj);
    else setPtCorpus(nextObj);
  };

  const handleSingleSuttaCorpusSync = (langKey, mnNum, sectionsObj, modelName) => {
    const mnStr = String(mnNum);
    const updater = (prev) => {
      const next = {
        ...prev,
        [mnStr]: {
          num: mnNum,
          sections: { ...(prev[mnStr]?.sections || {}), ...sectionsObj },
          model: modelName || 'gemini-helium',
          updatedAt: new Date().toISOString()
        }
      };
      if (window.theravadaAPI?.saveLocalCorpus) {
        window.theravadaAPI.saveLocalCorpus({ langCode: langKey, data: next }).catch(() => {});
      }
      return next;
    };
    if (langKey === 'zh') setZhCorpus(updater);
    else setPtCorpus(updater);
  };

  const switchAppLanguage = (nextLang) => {
    try {
      localStorage.setItem('mn_lang_manual', '1');
      localStorage.setItem('mn_lang', nextLang);
    } catch (_) {}
    setLang(nextLang);
    if (readingLang !== 'parallel') {
      setReadingLang(nextLang);
    }
  };

  // Load Bhikkhu Bodhi BAUS Chuang Yen YouTube videos + Bodhi Monastery MP3s + inline paragraph timestamps
  useEffect(() => {
    if (!vaultUnlocked) return;
    loadProtectedJson('bodhi_media.json')
      .then((d) => { if (d) setBodhiMedia(d); })
      .catch(() => {});
  }, [vaultUnlocked]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPopup(null);
        setSelectionBar(null);
        setHighlightPopup(null);
        setUpdateModalOpen(false);
        setWhatsNewOpen(false);
        setMediaSession(null);
      }
    };
    const onClearSel = () => {
      const sel = window.getSelection()?.toString().trim();
      if (!sel) setSelectionBar(null);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('selectionchange', onClearSel);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('selectionchange', onClearSel);
    };
  }, []);

  // Subscribe to Firebase Auth state & auto-restore passwordless profile session
  useEffect(() => {
    let unsub = () => {};
    try {
      unsub = subscribeAuth((u) => {
        setFirebaseUser(u);
        setAuthReady(true);
        if (u && (u.displayName || u.email)) {
          setUserProfile((prev) => {
            const name = prev?.name || u.displayName || u.email.split('@')[0];
            const next = { name, uid: u.uid, createdAt: prev?.createdAt || Date.now() };
            try { localStorage.setItem('mn_user_profile_v1', JSON.stringify(next)); } catch (_) {}
            return next;
          });
        }
      });
    } catch (_) {
      setAuthReady(true);
    }
    return () => unsub();
  }, []);

  const getDeviceMeta = () => {
    const rawPlat = String(navigator?.userAgentData?.platform || navigator?.platform || 'desktop');
    const platform = /mac/i.test(rawPlat) ? 'darwin' : /win/i.test(rawPlat) ? 'win32' : rawPlat.slice(0, 32);
    return {
      appVersion: updaterInfo?.appVersion || '2.6.0-beta.7',
      platform,
      locale: lang
    };
  };

  // If user already chose a name on this computer, silently ensure their Firebase private UID session is active
  useEffect(() => {
    if (!authReady) return;
    if (userProfile?.name && !firebaseUser) {
      signInGuest(userProfile.name, getDeviceMeta()).catch(() => {});
    }
  }, [authReady, userProfile?.name, firebaseUser]);

  // Keep lightweight app version, OS platform & language telemetry synced on user's own profile
  useEffect(() => {
    if (!firebaseUser?.uid || !updaterInfo?.appVersion) return;
    const resolvedName = userProfile?.name || firebaseUser?.displayName || '';
    if (!resolvedName && firebaseUser.isAnonymous) return;
    touchProfile(firebaseUser, resolvedName, getDeviceMeta()).catch(() => {});
  }, [firebaseUser?.uid, updaterInfo?.appVersion, lang, userProfile?.name]);

  // Prompt EVERY updated or fresh install that lacks a named profile to pick a unique passwordless username
  useEffect(() => {
    if (showSplash || !authReady) return;
    const hasValidName = Boolean(
      (userProfile?.name && userProfile.name.trim().length >= 2) ||
      (firebaseUser?.displayName && firebaseUser.displayName.trim().length >= 2) ||
      (firebaseUser && !firebaseUser.isAnonymous && firebaseUser.email)
    );
    if (!hasValidName) {
      setOnboardingOpen(true);
    }
  }, [showSplash, authReady, userProfile?.name, firebaseUser]);

  const activeUserName = userProfile?.name || firebaseUser?.displayName || (firebaseUser?.email ? firebaseUser.email.split('@')[0] : '');

  // Migrate any pre-existing local highlights/favorites/notes into the newly created private Firebase UID once
  const migrateLocalDataToCloud = async (uid) => {
    if (!uid) return;
    const flagKey = `mn_migrated_uid_${uid}`;
    try {
      if (localStorage.getItem(flagKey)) return;
      localStorage.setItem(flagKey, '1');
      const localHls = JSON.parse(localStorage.getItem('mn_local_highlights') || '[]');
      const localFavs = JSON.parse(localStorage.getItem('mn_local_favorites') || '[]');
      const localNotes = JSON.parse(localStorage.getItem('mn_local_notes') || '[]');
      for (const h of localHls) {
        if (h?.mn && h?.quote) {
          await addHighlightCloud(uid, {
            mn: h.mn, label: h.label || '1', lang: h.lang || 'es',
            suttaTitle: h.suttaTitle || `MN ${h.mn}`, quote: h.quote,
            color: h.color || 'gold', note: h.note || null
          }).catch(() => {});
        }
      }
      for (const f of localFavs) {
        if (f?.id && f?.kind) {
          await saveFavoriteCloud(uid, f.id, f).catch(() => {});
        }
      }
      for (const n of localNotes) {
        if (n?.mn && n?.text) {
          await addNoteCloud(uid, {
            mn: n.mn, label: n.label || null,
            suttaTitle: n.suttaTitle || `MN ${n.mn}`, text: n.text
          }).catch(() => {});
        }
      }
      localStorage.removeItem('mn_local_highlights');
      localStorage.removeItem('mn_local_favorites');
      localStorage.removeItem('mn_local_notes');
    } catch (_) {}
  };

  const handleCreateUserProfile = async (displayName) => {
    const clean = String(displayName || '').trim().slice(0, 60);
    const nextProf = { name: clean, uid: null, createdAt: Date.now() };
    setUserProfile(nextProf);
    try { localStorage.setItem('mn_user_profile_v1', JSON.stringify(nextProf)); } catch (_) {}
    setOnboardingOpen(false);
    try {
      const u = await signInGuest(clean, getDeviceMeta());
      if (u?.uid) {
        const syncedProf = { name: clean, uid: u.uid, createdAt: nextProf.createdAt };
        setUserProfile(syncedProf);
        try { localStorage.setItem('mn_user_profile_v1', JSON.stringify(syncedProf)); } catch (_) {}
        await migrateLocalDataToCloud(u.uid);
      }
    } catch (_) {
      // Offline fallback: profile stays saved locally and will sync automatically when online
    }
  };

  const handleRenameUserProfile = async (newName) => {
    const clean = String(newName || '').trim().slice(0, 60);
    if (clean.length < 2) return;
    const nextProf = { ...(userProfile || {}), name: clean };
    setUserProfile(nextProf);
    try { localStorage.setItem('mn_user_profile_v1', JSON.stringify(nextProf)); } catch (_) {}
    try {
      await updateUserDisplayName(clean);
    } catch (_) {}
  };

  const handleSwitchUserProfile = async () => {
    try { await logoutUser(); } catch (_) {}
    setUserProfile(null);
    setHighlights([]);
    setFavorites([]);
    setPersonalNotes([]);
    setRecentHistory([]);
    try {
      localStorage.removeItem('mn_user_profile_v1');
      localStorage.removeItem('mn_local_highlights');
      localStorage.removeItem('mn_local_favorites');
      localStorage.removeItem('mn_local_notes');
      localStorage.removeItem('mn_recent_history');
    } catch (_) {}
    setOnboardingOpen(true);
  };

  // Sync Highlights, Favorites & Personal Notes privately per UID (works for BOTH passwordless users & email accounts!)
  useEffect(() => {
    if (!firebaseUser?.uid) {
      try {
        setHighlights(JSON.parse(localStorage.getItem('mn_local_highlights') || '[]'));
        setFavorites(JSON.parse(localStorage.getItem('mn_local_favorites') || '[]'));
        setPersonalNotes(JSON.parse(localStorage.getItem('mn_local_notes') || '[]'));
      } catch (_) {}
      return;
    }
    migrateLocalDataToCloud(firebaseUser.uid);
    const unsubHl = subscribeHighlightsCloud(firebaseUser.uid, (items) => setHighlights(items));
    const unsubFav = subscribeFavorites(firebaseUser.uid, (items) => setFavorites(items));
    const unsubNotes = subscribeNotesCloud(firebaseUser.uid, (items) => setPersonalNotes(items));
    return () => {
      unsubHl?.();
      unsubFav?.();
      unsubNotes?.();
    };
  }, [firebaseUser?.uid]);

  const isCloudAccount = Boolean(firebaseUser?.uid);

  const isFavorited = (favId) => favorites.some((f) => f.id === favId);

  const toggleFavoriteItem = async (favId, favData) => {
    const exists = favorites.some((f) => f.id === favId);
    if (isCloudAccount) {
      if (exists) await deleteFavoriteCloud(firebaseUser.uid, favId);
      else await saveFavoriteCloud(firebaseUser.uid, favId, favData);
    } else {
      const next = exists
        ? favorites.filter((f) => f.id !== favId)
        : [{ id: favId, ...favData, createdAtMs: Date.now() }, ...favorites];
      setFavorites(next);
      try { localStorage.setItem('mn_local_favorites', JSON.stringify(next)); } catch (_) {}
    }
  };

  const handleRemoveFavorite = async (favId) => {
    if (isCloudAccount) {
      await deleteFavoriteCloud(firebaseUser.uid, favId);
    } else {
      const next = favorites.filter((f) => f.id !== favId);
      setFavorites(next);
      try { localStorage.setItem('mn_local_favorites', JSON.stringify(next)); } catch (_) {}
    }
  };

  const handleAddPersonalNote = async (payload) => {
    if (isCloudAccount) {
      await addNoteCloud(firebaseUser.uid, payload);
    } else {
      const next = [{ id: `local_${Date.now()}`, ...payload, createdAtMs: Date.now(), updatedAtMs: Date.now() }, ...personalNotes];
      setPersonalNotes(next);
      try { localStorage.setItem('mn_local_notes', JSON.stringify(next)); } catch (_) {}
    }
  };

  const handleUpdatePersonalNote = async (noteId, payload) => {
    if (isCloudAccount) {
      await updateNoteCloud(firebaseUser.uid, noteId, payload);
    } else {
      const next = personalNotes.map((n) => (n.id === noteId ? { ...n, ...payload, updatedAtMs: Date.now() } : n));
      setPersonalNotes(next);
      try { localStorage.setItem('mn_local_notes', JSON.stringify(next)); } catch (_) {}
    }
  };

  const handleDeletePersonalNote = async (noteId) => {
    if (isCloudAccount) {
      await deleteNoteCloud(firebaseUser.uid, noteId);
    } else {
      const next = personalNotes.filter((n) => n.id !== noteId);
      setPersonalNotes(next);
      try { localStorage.setItem('mn_local_notes', JSON.stringify(next)); } catch (_) {}
    }
  };

  const handleAddHighlight = async (payload) => {
    if (isCloudAccount) {
      const newId = await addHighlightCloud(firebaseUser.uid, payload);
      return { id: newId, ...payload, createdAtMs: Date.now(), updatedAtMs: Date.now() };
    }
    const created = {
      id: `hl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...payload,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now()
    };
    const next = [created, ...highlights];
    setHighlights(next);
    try { localStorage.setItem('mn_local_highlights', JSON.stringify(next)); } catch (_) {}
    return created;
  };

  const handleUpdateHighlight = async (hlId, payload) => {
    if (isCloudAccount) {
      const existing = highlights.find((h) => h.id === hlId);
      await updateHighlightCloud(firebaseUser.uid, hlId, { ...payload, createdAt: existing?.createdAt });
    } else {
      const next = highlights.map((h) => (h.id === hlId ? { ...h, ...payload, updatedAtMs: Date.now() } : h));
      setHighlights(next);
      try { localStorage.setItem('mn_local_highlights', JSON.stringify(next)); } catch (_) {}
    }
  };

  const handleDeleteHighlight = async (hlId) => {
    if (isCloudAccount) {
      await deleteHighlightCloud(firebaseUser.uid, hlId);
    } else {
      const next = highlights.filter((h) => h.id !== hlId);
      setHighlights(next);
      try { localStorage.setItem('mn_local_highlights', JSON.stringify(next)); } catch (_) {}
    }
  };

  // Show "What's New" pop-up automatically once right after Splash finishes (wait if onboarding is open first!)
  useEffect(() => {
    if (showSplash || onboardingOpen || !updaterInfo?.appVersion || !userProfile?.name) return;
    try {
      const lastSeen = localStorage.getItem('mn_last_seen_version');
      if (lastSeen !== updaterInfo.appVersion) {
        const timer = setTimeout(() => {
          setWhatsNewContentSummary(null);
          setWhatsNewOpen(true);
        }, 280);
        return () => clearTimeout(timer);
      }
    } catch (_) {}
  }, [showSplash, onboardingOpen, updaterInfo.appVersion, userProfile?.name]);

  const handleCloseWhatsNew = () => {
    setWhatsNewOpen(false);
    try {
      if (updaterInfo?.appVersion) {
        localStorage.setItem('mn_last_seen_version', updaterInfo.appVersion);
      }
      if (whatsNewContentSummary?.version) {
        localStorage.setItem('mn_last_seen_content_version', whatsNewContentSummary.version);
      }
    } catch (_) {}
    setWhatsNewContentSummary(null);
  };

  // Subscribe to live in-app installer download progress from Electron main process
  useEffect(() => {
    const api = window.theravadaAPI;
    if (!api?.onUpdateProgress) return;
    return api.onUpdateProgress((p) => {
      setDownloadProgress(p);
      if (p?.phase === 'error') {
        setUpdateStatusMsg({ type: 'error', text: p.message || 'Error al descargar la actualización.' });
      } else if (p?.phase === 'downloaded-file' || p?.phase === 'ready-auto') {
        setUpdateStatusMsg({ type: 'ok', text: p.message || 'Actualización lista para instalar.' });
      }
    });
  }, []);

  // Load any hot-updated local content cache & run automatic update checks (on launch + every 4 hours)
  useEffect(() => {
    let cancelled = false;

    async function runCheck(isStartup = false) {
      const api = window.theravadaAPI;
      if (!api?.getUpdaterInfo) {
        if (isStartup) setSplashStatus('Modo local listo');
        return;
      }
      try {
        if (isStartup) {
          const [info, cached] = await Promise.all([
            api.getUpdaterInfo(),
            api.getCachedContent()
          ]);
          if (cancelled) return;
          if (info) setUpdaterInfo(info);
          if (cached?.ok && cached.hasCached && cached.data) {
            setDataset({
              suttas: cached.data.suttas || bundledSuttas,
              notes: cached.data.notes || bundledNotes,
              chapters: cached.data.chapters || bundledChapters,
              axes: cached.data.axes || bundledAxes,
              places: cached.data.places || bundledPlaces,
              glossary: (cached.data.glossary && cached.data.glossary.some((g) => g.enriched) && cached.data.glossary.length >= bundledGlossary.length)
                ? cached.data.glossary
                : bundledGlossary,
              paraChapters: cached.data.paraChapters || bundledParaChapters
            });
          }
          setSplashStatus('Verificando actualizaciones…');
        }

        const res = await api.checkUpdates();
        if (cancelled) return;
        setUpdateCheck(res);

        // Auto-apply hot content updates silently in background when available (keeping 100% offline cache!)
        if (res?.contentUpdate?.hasUpdate && !res?.appUpdate?.isRequired) {
          if (isStartup) setSplashStatus('Actualizando base de datos…');
          const applied = await api.applyContentUpdate({
            manifestUrl: res.contentUpdate.manifestUrl,
            manifest: res.contentUpdate.manifest
          });
          if (!cancelled && applied?.ok && applied.data) {
            setDataset({
              suttas: applied.data.suttas || bundledSuttas,
              notes: applied.data.notes || bundledNotes,
              chapters: applied.data.chapters || bundledChapters,
              axes: applied.data.axes || bundledAxes,
              places: applied.data.places || bundledPlaces,
              glossary: (applied.data.glossary && applied.data.glossary.some((g) => g.enriched) && applied.data.glossary.length >= bundledGlossary.length)
                ? applied.data.glossary
                : bundledGlossary,
              paraChapters: applied.data.paraChapters || bundledParaChapters
            });
            const freshInfo = await api.getUpdaterInfo();
            if (!cancelled && freshInfo) setUpdaterInfo(freshInfo);
            const newVer = applied.manifest?.contentVersion || '';
            setAutoContentToast(`Base de contenidos actualizada automáticamente a v${newVer}`);
            setTimeout(() => setAutoContentToast(''), 6500);
            try {
              if (newVer && localStorage.getItem('mn_last_seen_content_version') !== newVer) {
                setWhatsNewContentSummary({
                  version: newVer,
                  notes: applied.manifest?.notes || ''
                });
                setWhatsNewOpen(true);
              }
            } catch (_) {}
          }
        }

        if (res?.appUpdate?.hasUpdate) {
          setUpdateBannerDismissed(false);
          if (isStartup) setSplashStatus(`Nueva versión ${res.appUpdate.latestTag} disponible`);
          if (res.appUpdate.isRequired) {
            setTimeout(() => { if (!cancelled) setUpdateModalOpen(true); }, 3200);
          }
        } else if (isStartup) {
          setSplashStatus('Enciclopedia al día');
        }
      } catch (_) {
        if (isStartup && !cancelled) setSplashStatus('Modo offline listo');
      }
    }

    runCheck(true);
    const timer = setInterval(() => runCheck(false), 4 * 60 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const handleDownloadAppUpdate = async () => {
    const api = window.theravadaAPI;
    const au = updateCheck?.appUpdate;
    if (!api?.downloadAndInstallApp || !au) return;
    setUpdateStatusMsg(null);
    setDownloadProgress({ phase: 'downloading', percent: 0, message: 'Iniciando descarga…' });
    const res = await api.downloadAndInstallApp({
      installerUrl: au.installerUrl,
      tagName: au.latestTag
    });
    if (!res?.ok) {
      setDownloadProgress(null);
      setUpdateStatusMsg({ type: 'error', text: res?.error || 'No se pudo descargar el instalador.' });
    }
  };

  const handleQuitAndInstall = async () => {
    const api = window.theravadaAPI;
    if (api?.quitAndInstall) await api.quitAndInstall();
  };

  const handleCheckUpdatesNow = async () => {
    const api = window.theravadaAPI;
    if (!api?.checkUpdates) return;
    setCheckingUpdates(true);
    setUpdateStatusMsg(null);
    try {
      const [info, res] = await Promise.all([api.getUpdaterInfo(), api.checkUpdates()]);
      if (info) setUpdaterInfo(info);
      setUpdateCheck(res);
      if (res?.appUpdate?.hasUpdate || res?.contentUpdate?.hasUpdate) {
        setUpdateStatusMsg({ type: 'ok', text: 'Se encontraron actualizaciones disponibles.' });
      } else {
        setUpdateStatusMsg({ type: 'ok', text: 'Todo está al día (programa y base de contenidos).' });
      }
    } catch (err) {
      setUpdateStatusMsg({ type: 'error', text: `No se pudo verificar: ${err.message}` });
    } finally {
      setCheckingUpdates(false);
    }
  };

  const handleApplyContentUpdate = async () => {
    const api = window.theravadaAPI;
    if (!api?.applyContentUpdate) return;
    setApplyingContent(true);
    setUpdateStatusMsg(null);
    try {
      const cu = updateCheck?.contentUpdate;
      const res = await api.applyContentUpdate({
        manifestUrl: cu?.manifestUrl,
        manifest: cu?.manifest
      });
      if (!res?.ok) {
        setUpdateStatusMsg({ type: 'error', text: res?.error || 'Error aplicando actualización.' });
      } else {
        if (res.data) {
          setDataset({
            suttas: res.data.suttas || bundledSuttas,
            notes: res.data.notes || bundledNotes,
            chapters: res.data.chapters || bundledChapters,
            axes: res.data.axes || bundledAxes,
            places: res.data.places || bundledPlaces,
            glossary: (res.data.glossary && res.data.glossary.some((g) => g.enriched) && res.data.glossary.length >= bundledGlossary.length)
              ? res.data.glossary
              : bundledGlossary,
            paraChapters: res.data.paraChapters || bundledParaChapters
          });
        }
        const [info, freshCheck] = await Promise.all([api.getUpdaterInfo(), api.checkUpdates()]);
        if (info) setUpdaterInfo(info);
        setUpdateCheck(freshCheck);
        setUpdateStatusMsg({
          type: 'ok',
          text: `Contenidos actualizados a v${res.manifest?.contentVersion || ''} en caliente (guardados para uso offline).`
        });
      }
    } catch (err) {
      setUpdateStatusMsg({ type: 'error', text: err.message });
    } finally {
      setApplyingContent(false);
    }
  };

  const handleClearContentCache = async () => {
    const api = window.theravadaAPI;
    if (!api?.clearContentCache) return;
    const res = await api.clearContentCache();
    if (res?.ok) {
      setDataset({
        suttas: bundledSuttas,
        notes: bundledNotes,
        chapters: bundledChapters,
        axes: bundledAxes,
        places: bundledPlaces,
        glossary: bundledGlossary,
        paraChapters: bundledParaChapters
      });
      const info = await api.getUpdaterInfo();
      if (info) setUpdaterInfo(info);
      setUpdateStatusMsg({ type: 'ok', text: 'Se restauró la base de datos integrada del instalador.' });
    }
  };

  const handleSaveManifestUrl = async (url) => {
    const api = window.theravadaAPI;
    if (!api?.setManifestUrl) return;
    const res = await api.setManifestUrl(url);
    if (!res?.ok) {
      setUpdateStatusMsg({ type: 'error', text: res?.error || 'URL inválida.' });
      return;
    }
    const info = await api.getUpdaterInfo();
    if (info) setUpdaterInfo(info);
    setUpdateStatusMsg({
      type: 'ok',
      text: url ? 'Origen externo personalizado guardado. Buscando novedades…' : 'Restaurado origen oficial en GitHub.'
    });
    handleCheckUpdatesNow();
  };

  const hasAnyUpdate = Boolean(updateCheck?.appUpdate?.hasUpdate || updateCheck?.contentUpdate?.hasUpdate);

  const datasetCounts = useMemo(() => ({
    suttas: suttasData.length,
    chapters: chaptersData.length,
    notes: Object.values(notesData).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0),
    glossary: glossaryData.length,
    places: placesData.length
  }), [suttasData, chaptersData, notesData, glossaryData, placesData]);

  // Fast lookups
  const suttasById = useMemo(() => {
    const map = {};
    suttasData.forEach((s) => { map[s.num] = s; });
    return map;
  }, [suttasData]);

  const placesById = useMemo(() => {
    const map = {};
    placesData.forEach((p) => { map[p.id] = p; });
    return map;
  }, [placesData]);

  const axesById = useMemo(() => {
    const map = {};
    axesData.forEach((a) => { map[a.id] = a; });
    return map;
  }, [axesData]);

  const glossaryMap = useMemo(() => {
    const map = {};
    glossaryData.forEach((g) => {
      const k = normalizeText(g.term);
      if (k && !map[k]) map[k] = g;
      if (g.sanskrit) {
        const sk = normalizeText(g.sanskrit.split('/')[0]);
        if (sk && !map[sk]) map[sk] = g;
      }
      if (g.term.includes('/')) {
        g.term.split('/').forEach((part) => {
          const pk = normalizeText(part);
          if (pk && !map[pk]) map[pk] = g;
        });
      }
    });
    return map;
  }, [glossaryData]);

  const paraIndex = useMemo(() => buildParagraphIndex(suttasData), [suttasData]);
  const enParaIndex = useMemo(() => buildEnglishSectionIndex(enSuttasMap, suttasById), [enSuttasMap, suttasById]);

  // Intelligent Search calculations (automatically searches Bhikkhu Sujato's 152 English suttas when UI is in EN!)
  const conceptGuide = useMemo(() => findConceptGuide(searchQuery), [searchQuery]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return { terms: [], results: [], totalMatches: 0 };
    const activeIndex = lang === 'en' && enParaIndex.length ? enParaIndex : paraIndex;
    return searchParagraphs(activeIndex, searchQuery, { axisFilter: searchAxisFilter, limit: 150 });
  }, [paraIndex, enParaIndex, lang, searchQuery, searchAxisFilter]);

  const noteSearchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchScholarlyNotes(notesData, suttasById, searchResults.terms, 60);
  }, [searchQuery, searchResults.terms, suttasById]);

  const glossSearchHits = useMemo(() => {
    const nq = normalizeText(searchQuery).trim();
    if (nq.length < 3) return [];
    return glossaryData.filter(
      (g) => normalizeText(g.term).includes(nq) || normalizeText(g.def).includes(nq)
    ).slice(0, 6);
  }, [searchQuery]);

  const suttaSearchResults = useMemo(() => {
    const q = normalizeText(searchQuery).trim();
    if (!q) return [];
    const byMn = new Map();
    for (const r of searchResults.results) {
      if (!byMn.has(r.mn)) byMn.set(r.mn, { sutta: suttasById[r.mn], count: 0, sample: r });
      byMn.get(r.mn).count += 1;
    }
    return [...byMn.values()].sort((a, b) => b.count - a.count);
  }, [searchResults, searchQuery, suttasById]);

  // Dynamically detect top matching Encyclopedia chapters for ANY query!
  const dynamicChapterMatches = useMemo(() => {
    if (!searchResults.results.length) return [];
    const counts = {};
    for (const r of searchResults.results.slice(0, 100)) {
      for (const pn of r.nums || []) {
        const chIds = paraChaptersData[`${r.mn}:${pn}`] || [];
        chIds.forEach((cid) => { counts[cid] = (counts[cid] || 0) + 1; });
      }
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([cid, cnt]) => ({ ch: chaptersData.find((c) => c.num === Number(cid)), cnt }))
      .filter((x) => x.ch);
  }, [searchResults.results, paraChaptersData, chaptersData]);

  const activeChapter = chaptersData.find((c) => c.num === activeChapterNum) || chaptersData[0];
  const activeSutta = suttasById[activeSuttaNum] || suttasData[0];
  const activeEnSutta = enSuttasMap ? enSuttasMap[String(activeSutta?.num)] : null;
  const activeAudioLang = (() => {
    if (view === 'library') {
      if (readingLang === 'en' || readingLang === 'pt' || readingLang === 'zh') return readingLang;
      if (readingLang === 'parallel') return lang === 'en' ? 'en' : 'es';
      return 'es';
    }
    if (view === 'chapters') return lang === 'en' ? 'en' : 'es';
    return lang === 'en' || lang === 'pt' || lang === 'zh' ? lang : 'es';
  })();

  // Helper: map a Spanish passage's section numbers to exact Bhikkhu Sujato English + Root Pali sections
  const getEnglishPassageSections = (mnNum, pasBlocks) => {
    const enS = enSuttasMap ? enSuttasMap[String(mnNum)] : null;
    if (!enS?.sections?.length) return [];
    const wantedSecs = new Set();
    for (const blk of pasBlocks || []) {
      for (const n of blk.nums || []) wantedSecs.add(n);
    }
    const exact = enS.sections.filter((sec) => wantedSecs.has(sec.sec));
    if (exact.length > 0) return exact;
    // Fallback by proportional range if section numbering differs slightly
    const numsArr = [...wantedSecs].sort((a, b) => a - b);
    if (!numsArr.length) return enS.sections.slice(0, 3);
    const minN = Math.max(1, numsArr[0]);
    const maxN = numsArr[numsArr.length - 1];
    return enS.sections.filter((sec) => sec.sec >= minN && sec.sec <= maxN + 1).slice(0, 12);
  };

  // Audio session queue (narrates in the exact active reading language: EN, ES, PT, or 繁體中文!)
  const audioSession = useMemo(() => {
    if (view === 'library' && activeSutta) {
      if (readingLang === 'en' && activeEnSutta?.sections?.length) {
        const items = activeEnSutta.sections
          .filter((sec) => sec.en)
          .map((sec) => ({ id: `sutta-en-${activeSutta.num}-${sec.sec}`, label: `§${sec.sec}`, text: sec.en }));
        return { title: `MN ${activeSutta.num} · ${activeEnSutta.titleEn || activeSutta.pali}`, items };
      }
      if (readingLang === 'pt' || readingLang === 'zh') {
        const isZh = readingLang === 'zh';
        const corpusObj = isZh ? zhCorpus : ptCorpus;
        const cachedSecs = loadCachedSuttaTranslation(activeSutta.num, isZh ? 'zh-tw' : 'pt');
        const corpusEntry = corpusObj?.[String(activeSutta.num)];
        const mergedSecs = { ...cachedSecs, ...(corpusEntry?.sections || {}) };
        const enSecs = activeEnSutta?.sections || [];
        const esParas = activeSutta.blocks.filter((b) => b.type === 'para');
        const keys = enSecs.length > 0
          ? enSecs.map((s, idx) => String(s.sec ?? idx + 1))
          : esParas.map((b, idx) => String(b.label ?? idx + 1));
        const items = keys
          .filter((k) => mergedSecs[k])
          .map((k) => ({ id: `sutta-${readingLang}-${activeSutta.num}-${k}`, label: k, text: mergedSecs[k] }));
        if (items.length > 0) {
          return { title: `MN ${activeSutta.num} · ${corpusEntry?.title || activeSutta.pali}`, items };
        }
      }
      const items = activeSutta.blocks
        .filter((b) => b.type === 'para')
        .map((b) => ({ id: `sutta-p-${activeSutta.num}-${b.label}`, label: b.label, text: b.text }));
      return { title: `MN ${activeSutta.num} · ${activeSutta.pali}`, items };
    }
    if (view === 'chapters' && activeChapter) {
      const items = [];
      if (lang === 'en' && enSuttasMap) {
        activeChapter.passages.forEach((pas, pIdx) => {
          const secs = getEnglishPassageSections(pas.mn, pas.blocks);
          secs.forEach((sec, sIdx) => {
            if (sec.en) {
              items.push({ id: `ch-en-${activeChapter.num}-${pIdx}-${sIdx}`, label: `MN ${pas.mn}.${sec.sec}`, text: sec.en });
            }
          });
        });
        const enCh = CHAPTER_TITLES_EN[activeChapter.num];
        return { title: `Ch. ${activeChapter.num} · ${enCh?.title || activeChapter.shortTitle}`, items };
      }
      activeChapter.passages.forEach((pas, pIdx) => {
        pas.blocks.forEach((b, bIdx) => {
          if (b.type === 'para') {
            items.push({ id: `ch-p-${activeChapter.num}-${pIdx}-${bIdx}`, label: `MN ${pas.mn}.${b.label}`, text: b.text });
          }
        });
      });
      return { title: `Cap. ${activeChapter.num} · ${activeChapter.shortTitle || activeChapter.title}`, items };
    }
    return { title: '', items: [] };
  }, [view, activeSutta, activeChapter, readingLang, activeEnSutta, lang, enSuttasMap, ptCorpus, zhCorpus]);

  const handleAudioIndexChange = (nextIdx) => {
    setAudioIndex(nextIdx);
    const it = audioSession.items[nextIdx];
    if (it) {
      const el = document.getElementById(it.id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Personal Book fast lookup maps (Highlights, Margin Notes, Bookmarked Paragraphs, Per-Sutta Mark Counts)
  const highlightsByPara = useMemo(() => {
    const map = {};
    highlights.forEach((h) => {
      const k = `${h.mn}:${h.label}:${h.lang || 'es'}`;
      if (!map[k]) map[k] = [];
      map[k].push(h);
    });
    return map;
  }, [highlights]);

  const notesByPara = useMemo(() => {
    const map = {};
    personalNotes.forEach((n) => {
      if (!n.label) return;
      const k = `${n.mn}:${n.label}`;
      if (!map[k]) map[k] = [];
      map[k].push(n);
    });
    return map;
  }, [personalNotes]);

  const bookmarkedParas = useMemo(() => {
    const set = new Set();
    favorites.forEach((f) => {
      if (f.kind === 'para' && f.mn && f.label) set.add(`${f.mn}:${f.label}`);
    });
    return set;
  }, [favorites]);

  const marksCountBySutta = useMemo(() => {
    const counts = {};
    const inc = (mn) => { if (mn) counts[mn] = (counts[mn] || 0) + 1; };
    highlights.forEach((h) => inc(h.mn));
    personalNotes.forEach((n) => inc(n.mn));
    favorites.forEach((f) => { if (f.mn) inc(f.mn); });
    return counts;
  }, [highlights, personalNotes, favorites]);

  const recordRecentItem = (entry) => {
    setRecentHistory((prev) => {
      const filtered = prev.filter((x) => !(x.kind === entry.kind && x.mn === entry.mn && x.chapterNum === entry.chapterNum));
      const next = [{ ...entry, timestamp: Date.now() }, ...filtered].slice(0, 10);
      try { localStorage.setItem('mn_recent_history', JSON.stringify(next)); } catch (_) {}
      return next;
    });
  };

  useEffect(() => {
    if (view === 'library' && activeSutta) {
      recordRecentItem({ kind: 'sutta', mn: activeSutta.num, title: activeSutta.pali, subtitle: activeSutta.es });
    } else if (view === 'chapters' && activeChapter) {
      recordRecentItem({ kind: 'chapter', chapterNum: activeChapter.num, title: activeChapter.shortTitle || activeChapter.title, subtitle: activeChapter.subtitle });
    }
  }, [view, activeSuttaNum, activeChapterNum]);

  // Actions
  const openSutta = (mnNum, targetLabel = null, targetLang = null) => {
    setPopup(null);
    setSelectionBar(null);
    setHighlightPopup(null);
    setActiveSuttaNum(mnNum);
    setAudioIndex(0);
    if (targetLang && (targetLang === 'es' || targetLang === 'en') && readingLang !== 'parallel') {
      setReadingLang(targetLang);
    }
    const s = suttasById[mnNum];
    if (s) {
      setExpandedPlaceId(s.place);
      setExpandedAxisId(s.axis);
      recordRecentItem({
        kind: 'sutta',
        mn: s.num,
        title: s.pali,
        subtitle: s.es
      });
    }
    setView('library');
    if (targetLabel) {
      const flashKey = `${mnNum}:${targetLabel}`;
      setJumpFlashKey(flashKey);
      setTimeout(() => {
        const candidates = [
          `sutta-p-${mnNum}-${targetLabel}`,
          `sutta-en-${mnNum}-${targetLabel}`,
          `sutta-par-${mnNum}-${targetLabel}`
        ];
        for (const cid of candidates) {
          const el = document.getElementById(cid);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            break;
          }
        }
      }, 220);
      setTimeout(() => {
        setJumpFlashKey((curr) => (curr === flashKey ? null : curr));
      }, 2600);
    }
  };

  const openChapter = (chNum) => {
    setPopup(null);
    setSelectionBar(null);
    setHighlightPopup(null);
    setActiveChapterNum(chNum);
    setAudioIndex(0);
    const ch = chaptersData.find((c) => c.num === chNum);
    if (ch) {
      recordRecentItem({
        kind: 'chapter',
        chapterNum: ch.num,
        title: ch.shortTitle || ch.title,
        subtitle: ch.subtitle
      });
    }
    setView('chapters');
  };

  const openPlace = (placeId) => {
    setPopup(null);
    setSelectionBar(null);
    setAtlasPlaceId(placeId);
    setView('atlas');
  };

  const triggerSearch = (term) => {
    setPopup(null);
    setSelectionBar(null);
    setSearchQuery(term);
    setSearchMode('paragraphs');
    setView('search');
  };

  const inspectParagraph = (mn, blk, forceOpen = false, forcePhrase = '') => {
    const s = suttasById[mn];
    if (!s) return;
    if (!forceOpen && !forcePhrase) {
      const winSel = window.getSelection()?.toString().trim() || '';
      if (winSel.length >= 2) return; // User dragged to highlight — let SelectionHighlighterBar handle it
    }
    setSelectionBar(null);
    setInspectorSelection({
      mn,
      sutta: s,
      label: blk.label,
      nums: blk.nums,
      text: blk.text,
      highlightPhrase: (forcePhrase || '').trim()
    });
  };

  const handleParaMouseUp = (mn, blk, paraLang = 'es') => {
    const sel = window.getSelection();
    const quote = sel?.toString().replace(/\s+/g, ' ').trim() || '';
    if (!quote || quote.length < 2 || quote.length > 1800) {
      return;
    }
    if (!sel.rangeCount) return;
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) return;
    const s = suttasById[mn];
    const suttaTitle = s ? `MN ${s.num} · ${s.pali}` : `MN ${mn}`;
    const x = Math.min(Math.max(rect.left + rect.width / 2, 235), window.innerWidth - 235);
    const y = Math.max(rect.top - 10, 62);
    setSelectionBar({ x, y, mn, label: String(blk.label), lang: paraLang, suttaTitle, quote, blk });
  };

  const handleCreateHighlightFromSelection = async (color, openNoteAfter = false) => {
    if (!selectionBar) return;
    const { mn, label, lang: pLang, suttaTitle, quote, x, y } = selectionBar;
    const created = await handleAddHighlight({ mn, label, lang: pLang, suttaTitle, quote, color, note: null });
    window.getSelection()?.removeAllRanges();
    setSelectionBar(null);
    setShowMyMarks(true);
    if (openNoteAfter && created) {
      const popX = Math.min(Math.max(x - 215, 18), window.innerWidth - 448);
      const popY = Math.min(Math.max(y + 18, 60), window.innerHeight - 310);
      setHighlightPopup({ hl: created, x: popX, y: popY });
    }
  };

  const handleOpenHighlightPopup = (hl, evt) => {
    const pos = computePopupPos(evt);
    setSelectionBar(null);
    setPopup(null);
    setHighlightPopup({ hl, ...pos });
  };

  // Clean & interactive renderer for Bhikkhu Sujato's scholarly notes (parses <i>/<em> & clickable <a> MN/SuttaCentral links — zero raw HTML!)
  const renderSujatoNoteText = (rawStr) => {
    if (!rawStr) return null;
    const tokens = String(rawStr).split(/(<a\s[^>]*>[\s\S]*?<\/a>|<i(?:\s[^>]*)?>[\s\S]*?<\/i>|<em(?:\s[^>]*)?>[\s\S]*?<\/em>|<b(?:\s[^>]*)?>[\s\S]*?<\/b>|<strong(?:\s[^>]*)?>[\s\S]*?<\/strong>)/gi);
    return tokens.map((tok, idx) => {
      if (!tok) return null;
      const aMatch = tok.match(/^<a\s+[^>]*href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>$/i);
      if (aMatch) {
        const href = aMatch[1];
        const label = aMatch[2].replace(/<[^>]+>/g, '').trim();
        const mnHit = href.match(/\/mn(\d{1,3})\b/i);
        return (
          <button
            key={idx}
            type="button"
            className="sujato-note-link"
            onClick={(e) => {
              e.stopPropagation();
              if (mnHit) {
                openSutta(parseInt(mnHit[1], 10));
              } else if (window.theravadaAPI?.openExternal) {
                window.theravadaAPI.openExternal(href);
              } else {
                window.open(href, '_blank', 'noopener,noreferrer');
              }
            }}
          >
            {label}
          </button>
        );
      }
      const iMatch = tok.match(/^<(?:i|em)(?:\s[^>]*)?>([\s\S]*?)<\/(?:i|em)>$/i);
      if (iMatch) {
        return <em key={idx}>{iMatch[1].replace(/<[^>]+>/g, '')}</em>;
      }
      const bMatch = tok.match(/^<(?:b|strong)(?:\s[^>]*)?>([\s\S]*?)<\/(?:b|strong)>$/i);
      if (bMatch) {
        return <strong key={idx}>{bMatch[1].replace(/<[^>]+>/g, '')}</strong>;
      }
      return <React.Fragment key={idx}>{tok.replace(/<[^>]+>/g, '')}</React.Fragment>;
    });
  };

  // Inline YouTube timestamp icon placed directly on paragraphs where Ven. Bhikkhu Bodhi comments on that passage!
  const renderInlineVideoCue = (mn, label) => {
    const sMedia = bodhiMedia?.suttas?.[String(mn)];
    const anc = sMedia?.anchors?.[String(label)];
    if (!anc) return null;
    const s = suttasById[mn];
    return (
      <button
        type="button"
        className="inline-yt-btn"
        title={`Ven. Bhikkhu Bodhi comenta §${label} en ${anc.timeLabel} (${anc.videoTitle}) — Clic para ver pop-up`}
        onClick={(e) => {
          e.stopPropagation();
          setMediaSession({
            mn,
            suttaTitle: s ? `${s.pali} — ${s.es}` : `MN ${mn}`,
            kind: 'video',
            videoId: anc.videoId,
            startSec: anc.startSec,
            title: anc.videoTitle,
            snippet: anc.snippet,
            paraLabel: String(label),
            media: sMedia
          });
        }}
      >
        <span className="inline-yt-icon">▶</span>
        <span>{anc.timeLabel}</span>
      </button>
    );
  };

  const renderParaActions = (mn, blk, paraLang = 'es') => {
    const labelStr = String(blk.label);
    const favId = `para_${mn}_${labelStr}`;
    const isBm = bookmarkedParas.has(`${mn}:${labelStr}`);
    const pNotes = notesByPara[`${mn}:${labelStr}`] || [];
    const pHls = (highlightsByPara[`${mn}:${labelStr}:${paraLang}`] || []).filter((h) => h.note);
    const totalNotes = pNotes.length + pHls.length;
    const compKey = `${mn}:${labelStr}:${paraLang}`;
    const s = suttasById[mn];
    const suttaTitle = s ? `${s.pali} — ${paraLang === 'en' && enSuttasMap?.[String(mn)]?.titleEn ? enSuttasMap[String(mn)].titleEn : s.es}` : `MN ${mn}`;
    return (
      <span className="para-actions" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={`para-act-btn ${isBm ? 'active' : ''}`}
          title={isBm ? (lang === 'en' ? 'Remove paragraph bookmark' : 'Quitar marcador de párrafo') : (lang === 'en' ? 'Bookmark this paragraph' : 'Marcar este párrafo')}
          onClick={() => toggleFavoriteItem(favId, {
            kind: 'para',
            mn,
            label: labelStr,
            title: suttaTitle,
            excerpt: (blk.text || '').slice(0, 260)
          })}
        >
          <Bookmark size={11} />
        </button>
        <button
          type="button"
          className={`para-act-btn ${totalNotes > 0 || openNoteComposerKey === compKey ? 'active' : ''}`}
          title={lang === 'en' ? 'Write margin note on this paragraph' : 'Dejar nota personal en este párrafo'}
          onClick={() => {
            setShowMyMarks(true);
            setOpenNoteComposerKey((curr) => (curr === compKey ? null : compKey));
          }}
        >
          <StickyNote size={11} />
          {totalNotes > 0 && <span>{totalNotes}</span>}
        </button>
        <button
          type="button"
          className="para-act-btn"
          title={lang === 'en' ? 'Open Pāli & Masters Inspector' : 'Abrir Inspector Theravāda (Notas / Pāli / Maestros)'}
          onClick={() => inspectParagraph(mn, blk, true)}
        >
          <Sparkles size={11} />
        </button>
      </span>
    );
  };

  // Smart positioning for inline Comment / Glossary Pop-up
  const computePopupPos = (evt) => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const popW = 430;
    const popH = 290;
    let x = evt.clientX - popW / 2;
    let y = evt.clientY + 18;
    if (x < 18) x = 18;
    if (x + popW > W - 18) x = W - popW - 18;
    if (y + popH > H - 24) y = Math.max(54, evt.clientY - popH - 14);
    return { x, y };
  };

  const handleOpenNotePopup = (mn, noteNum, paraBlk, evt) => {
    const list = notesData[String(mn)] || [];
    const noteObj = list.find((n) => n.num === noteNum);
    if (!noteObj) return;
    const pos = computePopupPos(evt);
    setPopup({ kind: 'note', mn, note: noteObj, paraBlk, ...pos });
  };

  const handleOpenGlossaryPopup = (entry, evt) => {
    const pos = computePopupPos(evt);
    setPopup({ kind: 'glossary', entry, ...pos });
  };

  const filteredSuttas = useMemo(() => {
    const q = normalizeText(libraryFilter).trim();
    if (!q) return suttasData;
    return suttasData.filter((s) => {
      const enTitle = enSuttasMap?.[String(s.num)]?.titleEn || '';
      const ptTitle = ptCorpus?.[String(s.num)]?.title || '';
      const zhTitle = zhCorpus?.[String(s.num)]?.title || '';
      return (
        `mn ${s.num}`.includes(q) ||
        String(s.num) === q ||
        normalizeText(s.pali).includes(q) ||
        normalizeText(s.es).includes(q) ||
        normalizeText(enTitle).includes(q) ||
        normalizeText(ptTitle).includes(q) ||
        zhTitle.includes(libraryFilter.trim()) ||
        normalizeText(s.summary).includes(q)
      );
    });
  }, [libraryFilter, suttasData, enSuttasMap, ptCorpus, zhCorpus]);

  const getSuttaSubtitle = (s) => {
    const k = String(s.num);
    if (lang === 'pt' && ptCorpus?.[k]?.title) return ptCorpus[k].title;
    if (lang === 'zh' && zhCorpus?.[k]?.title) return zhCorpus[k].title;
    if (lang === 'en' && enSuttasMap?.[k]?.titleEn) return enSuttasMap[k].titleEn;
    return s.es;
  };

  const speakingItemId = audioOpen ? audioSession.items[audioIndex]?.id : null;
  const suttaIllustration = SUTTA_ILLUSTRATIONS[activeSutta?.num];
  const chapterIllustration = CHAPTER_ILLUSTRATIONS[activeChapter?.num];

  if (accessLock.blocked) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 24 }}>
        <div className="card" style={{ maxWidth: 460, width: '100%', textAlign: 'center', padding: '28px 26px', borderTop: '4px solid #a6342a' }}>
          <img
            src="./illustrations/app_icon.jpg"
            alt="Majjhima Nikāya"
            style={{ width: 58, height: 58, borderRadius: 14, border: '2px solid var(--gold)', marginBottom: 12 }}
          />
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '0 0 8px', color: 'var(--ink)' }}>
            {accessLock.isGlobalPause
              ? (lang === 'en' ? 'Beta Temporarily Paused' : 'Beta pausada temporalmente')
              : (lang === 'en' ? 'Access Restricted' : 'Acceso restringido')}
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', lineHeight: 1.55, margin: '0 0 18px' }}>
            {accessLock.reason}
          </p>
          <div style={{ fontSize: 12, color: 'var(--ink-subtle)', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            Majjhima Nikāya Enciclopedia · matuflorido@gmail.com
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Left Persistent Sidebar (shrinks to 64px icon rail "botonera" instead of vanishing!) */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand">
          <img
            src="./illustrations/app_icon.jpg"
            alt="Dharmachakra"
            onClick={() => sidebarCollapsed && setSidebarCollapsed(false)}
            style={sidebarCollapsed ? { cursor: 'pointer' } : undefined}
            title={sidebarCollapsed ? 'Expandir menú principal' : 'Majjhima Nikāya'}
          />
          {!sidebarCollapsed && (
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="brand-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Majjhima Nikāya
                <span style={{ fontSize: 9.5, fontWeight: 800, padding: '1px 5px', borderRadius: 4, background: 'var(--gold)', color: '#FFF', letterSpacing: 0.6 }}>BETA</span>
              </div>
              <div className="brand-sub">{t(lang, 'brandSub')}</div>
            </div>
          )}
          <button
            className="panel-collapse-icon-btn"
            onClick={() => setSidebarCollapsed((v) => !v)}
            title={sidebarCollapsed ? 'Expandir menú principal' : 'Achicar menú a botonera'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
        </div>

        <nav className="nav-list">
          <button className={`nav-item ${view === 'home' ? 'active' : ''}`} onClick={() => setView('home')} title={t(lang, 'navHome')}>
            <Home size={16} /> <span className="nav-label">{t(lang, 'navHome')}</span>
          </button>
          <button className={`nav-item ${view === 'search' ? 'active' : ''}`} onClick={() => setView('search')} title={t(lang, 'navSearch')}>
            <Search size={16} /> <span className="nav-label">{t(lang, 'navSearch')}</span>
            <span className="nav-badge">{t(lang, 'navSearchBadge')}</span>
          </button>
          <button className={`nav-item ${view === 'chapters' ? 'active' : ''}`} onClick={() => setView('chapters')} title={`${t(lang, 'navChapters')} (19)`}>
            <Layers size={16} /> <span className="nav-label">{t(lang, 'navChapters')}</span>
            <span className="nav-badge">19</span>
          </button>
          <button className={`nav-item ${view === 'library' ? 'active' : ''}`} onClick={() => setView('library')} title={`${t(lang, 'navLibrary')} (152)`}>
            <BookOpen size={16} /> <span className="nav-label">{t(lang, 'navLibrary')}</span>
            <span className="nav-badge">152</span>
          </button>
          <button className={`nav-item ${view === 'atlas' ? 'active' : ''}`} onClick={() => setView('atlas')} title={`${t(lang, 'navAtlas')} (17)`}>
            <MapPin size={16} /> <span className="nav-label">{t(lang, 'navAtlas')}</span>
            <span className="nav-badge">17</span>
          </button>
          <button className={`nav-item ${view === 'gallery' ? 'active' : ''}`} onClick={() => setView('gallery')} title={`${t(lang, 'navGallery')} (12)`}>
            <ImageIcon size={16} /> <span className="nav-label">{t(lang, 'navGallery')}</span>
            <span className="nav-badge">12</span>
          </button>
          <button className={`nav-item ${view === 'glossary' ? 'active' : ''}`} onClick={() => setView('glossary')} title={`${t(lang, 'navGlossary')} (${glossaryData.length})`}>
            <BookA size={16} /> <span className="nav-label">{t(lang, 'navGlossary')}</span>
            <span className="nav-badge">{glossaryData.length}</span>
          </button>
          <button className={`nav-item ${view === 'translate' ? 'active' : ''}`} onClick={() => setView('translate')} title={t(lang, 'navTranslate')}>
            <Languages size={16} /> <span className="nav-label">{t(lang, 'navTranslate')}</span>
            <span className="nav-badge" style={{ background: 'var(--gold-light)', color: 'var(--gold)' }}>{t(lang, 'navTranslateBadge')}</span>
          </button>
          <button className={`nav-item ${view === 'study' ? 'active' : ''}`} onClick={() => setView('study')} title={`${t(lang, 'navStudy')} (${highlights.length + favorites.length + personalNotes.length})`}>
            <Bookmark size={16} /> <span className="nav-label">{t(lang, 'navStudy')}</span>
            <span className="nav-badge">{highlights.length + favorites.length + personalNotes.length}</span>
          </button>
          <button className={`nav-item ${view === 'info' ? 'active' : ''}`} onClick={() => setView('info')} title={t(lang, 'navInfo')}>
            <Info size={16} /> <span className="nav-label">{t(lang, 'navInfo')}</span>
            <span className="nav-badge">i</span>
          </button>
        </nav>

        {/* Active Reader Profile Badge (remembers your username always!) */}
        <button
          className="sidebar-user-card"
          onClick={() => activeUserName ? setView('study') : setOnboardingOpen(true)}
          title={activeUserName ? `Espacio privado de ${activeUserName} · Clic para ver Mi Estudio` : 'Elegí tu nombre de usuario'}
        >
          <span className="sidebar-user-avatar">
            {activeUserName ? activeUserName.charAt(0).toUpperCase() : '?'}
          </span>
          {!sidebarCollapsed && (
            <div style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
              <div style={{ fontSize: 12.2, fontWeight: 700, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeUserName || 'Elegir usuario'}
              </div>
              <div style={{ fontSize: 10.2, color: 'var(--ink-subtle)' }}>
                {firebaseUser?.uid ? (firebaseUser.isAnonymous ? 'Espacio privado activo' : 'Sincronizado (email)') : 'Guardado local'}
              </div>
            </div>
          )}
        </button>

        <div className="sidebar-footer">
          {!sidebarCollapsed && (
            <button
              className="version-pill-btn"
              onClick={() => setUpdateModalOpen(true)}
              title="Actualizaciones del programa y base de datos externa"
            >
              {hasAnyUpdate && <span className="update-dot" />}
              <span>v{updaterInfo.appVersion}</span>
            </button>
          )}
          <div style={{ display: 'flex', gap: 4 }}>
            {!sidebarCollapsed && (
              <>
                <button className="btn btn-ghost" style={{ padding: '3px 6px', fontSize: 11 }} onClick={() => setFontScale((s) => Math.max(0.85, +(s - 0.08).toFixed(2)))} title="Reducir texto">A-</button>
                <button className="btn btn-ghost" style={{ padding: '3px 6px', fontSize: 11 }} onClick={() => setFontScale((s) => Math.min(1.3, +(s + 0.08).toFixed(2)))} title="Aumentar texto">A+</button>
              </>
            )}
            <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setDark((d) => !d)} title="Cambiar tema claro/oscuro">
              {dark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="main-col">
        <header className="titlebar-drag">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0, flex: 1 }}>
            {(view === 'library' || view === 'chapters') && (
              <button
                className={`btn ${isWideReading ? 'btn-primary' : ''}`}
                style={{ padding: '4px 8px', fontSize: 11.5 }}
                onClick={toggleWideReading}
                title={isWideReading ? 'Expandir paneles laterales' : 'Compactar paneles a botonera (Lectura amplia)'}
              >
                {isWideReading ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                <span className="topbar-hide-sm">{isWideReading ? 'Expandir' : 'Amplia'}</span>
              </button>
            )}

            <div className="global-search-box">
              <Search size={14} color="var(--ink-subtle)" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (view !== 'search' && e.target.value.trim().length >= 2) setView('search');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) setView('search');
                }}
                placeholder={t(lang, 'searchPlaceholder')}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  title={lang === 'en' ? 'Clear search' : 'Limpiar búsqueda'}
                  onClick={() => { setSearchQuery(''); setShowConceptDrawer(false); }}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Quick Info / Usage Guide (i) button */}
            <button
              className={`btn ${view === 'info' ? 'btn-primary' : ''}`}
              style={{ padding: '4px 8px', fontSize: 11.5 }}
              onClick={() => setView(view === 'info' ? 'home' : 'info')}
              title={lang === 'en' ? 'How each section works & sources (i)' : 'Información y guía de uso de cada sección (i)'}
            >
              <Info size={13} />
            </button>

            {/* 4-Language Base Switcher: EN (Base) | ES | PT | 中文 */}
            <div className="lang-switch" title="Idioma base del programa / Base language (EN · ES · PT · 中文)">
              {SUPPORTED_UI_LANGS.map((l) => (
                <button
                  key={l.code}
                  className={lang === l.code ? 'active' : ''}
                  onClick={() => switchAppLanguage(l.code)}
                  title={l.label}
                >
                  {l.short}
                </button>
              ))}
            </div>

            {(view === 'library' || view === 'chapters') && (
              <>
                <button
                  className={`btn ${showInlineNotes ? 'btn-primary' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 11.5 }}
                  onClick={() => setShowInlineNotes((v) => !v)}
                  title="Mostrar u ocultar pop-ups de comentarios [1][2] y glosario dentro del texto"
                >
                  <MessageSquareText size={13} /> {t(lang, 'inlineCommentsBtn')}
                </button>
                <button
                  className={`btn ${showMyMarks ? 'btn-primary' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 11.5 }}
                  onClick={() => setShowMyMarks((v) => !v)}
                  title="Mostrar u ocultar tus subrayados y notas personales en los márgenes"
                >
                  <Highlighter size={13} /> {t(lang, 'myMarksBtn')}
                </button>
                <button
                  className={`btn ${audioOpen ? 'btn-primary' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 11.5 }}
                  onClick={() => setAudioOpen((o) => !o)}
                >
                  <Volume2 size={13} /> {audioOpen ? t(lang, 'hideVoiceBtn') : t(lang, 'listenBtn')}
                </button>
              </>
            )}
          </div>
        </header>

        {/* PROACTIVE TOP NOTIFICATION BANNER WHEN NEW APP VERSION IS PUBLISHED */}
        {((updateCheck?.appUpdate?.hasUpdate && !updateBannerDismissed) || previewBanner) && (
          <div className={`proactive-update-bar ${updateCheck?.appUpdate?.isRequired ? 'required' : ''}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flexWrap: 'wrap' }}>
              <span className="badge-gold" style={{ background: '#D4A44E', color: '#0E241B', fontWeight: 800 }}>
                {updateCheck?.appUpdate?.isRequired ? 'ACTUALIZACIÓN RECOMENDADA' : 'NUEVA VERSIÓN'}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                {previewBanner
                  ? 'Vista previa: «Nueva versión v2.6.0 disponible con mejoras y nuevos contenidos»'
                  : `Ya está disponible ${updateCheck.appUpdate.latestTag} (tenés instalada v${updaterInfo.appVersion}).`}
              </span>
              {downloadProgress?.phase === 'downloading' && (
                <span style={{ fontSize: 12, fontWeight: 700, color: '#F4DA93' }}>
                  Descargando {downloadProgress.percent || 0}%…
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              {previewBanner ? (
                <button className="btn" style={{ padding: '4px 10px', fontSize: 11.5, background: '#D4A44E', color: '#0E241B', border: 'none', fontWeight: 700 }} onClick={() => setPreviewBanner(false)}>
                  Cerrar vista previa
                </button>
              ) : (
                <>
                  {downloadProgress?.phase === 'ready-auto' || downloadProgress?.phase === 'downloaded-file' ? (
                    <button className="btn" style={{ padding: '4px 11px', fontSize: 11.5, background: '#D4A44E', color: '#0E241B', border: 'none', fontWeight: 700 }} onClick={handleQuitAndInstall}>
                      {downloadProgress.phase === 'ready-auto' ? 'Instalar y reiniciar' : 'Abrir instalador'}
                    </button>
                  ) : (
                    <button
                      className="btn"
                      style={{ padding: '4px 11px', fontSize: 11.5, background: '#D4A44E', color: '#0E241B', border: 'none', fontWeight: 700 }}
                      disabled={downloadProgress?.phase === 'downloading'}
                      onClick={handleDownloadAppUpdate}
                    >
                      {downloadProgress?.phase === 'downloading' ? `Descargando ${downloadProgress.percent || 0}%…` : 'Actualizar ahora'}
                    </button>
                  )}
                  <button
                    className="btn"
                    style={{ padding: '4px 9px', fontSize: 11.5, background: 'rgba(255,255,255,0.12)', color: '#F4E8CD', borderColor: 'rgba(244,225,180,0.3)' }}
                    onClick={() => setUpdateModalOpen(true)}
                  >
                    Ver novedades
                  </button>
                  {!updateCheck?.appUpdate?.isRequired && (
                    <button
                      className="btn btn-ghost"
                      style={{ padding: 4, color: 'rgba(244,225,180,0.8)' }}
                      onClick={() => setUpdateBannerDismissed(true)}
                      title="Recordar en el próximo inicio"
                    >
                      <X size={14} />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* SUBTLE TOAST WHEN CONTENT AUTO-UPDATED SILENTLY FROM FIREBASE */}
        {autoContentToast && (
          <div className="auto-content-toast">
            <Sparkles size={13} /> {autoContentToast}
          </div>
        )}

        <div className="workspace-body">
          {/* ================= VIEW 1: HOME (INFORMATION & DISCOVERY HUB) ================= */}
          {view === 'home' && (
            <HomeHubView
              lang={lang}
              recentHistory={recentHistory}
              highlights={highlights}
              favorites={favorites}
              personalNotes={personalNotes}
              suttasById={suttasById}
              chaptersData={chaptersData}
              placesById={placesById}
              glossaryData={glossaryData}
              quickTopics={lang === 'en' ? QUICK_TOPICS_EN : QUICK_TOPICS}
              onNavigate={setView}
              onOpenSutta={openSutta}
              onOpenChapter={openChapter}
              onOpenPlace={openPlace}
              onTriggerSearch={triggerSearch}
            />
          )}

          {/* ================= VIEW 2: HYPER-INTELLIGENT GUIDED SEARCH ================= */}
          {view === 'search' && (
            <div className="content-scroll">
              <div style={{ maxWidth: 960, margin: '0 auto' }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--gold)' }}>
                  Buscador Inteligente y Guía de Orientación Doctrinal
                </div>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 27, margin: '4px 0 14px' }}>
                  Explorar por Concepto, Preguntas y Comentarios
                </h1>

                {/* Main Search Input + 3 Layer Tabs (Paragraphs, Scholarly Notes, Suttas) */}
                <div className="card" style={{ padding: 16, marginBottom: 16 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <div className="global-search-box" style={{ flex: 1, minWidth: 260, padding: '8px 12px' }}>
                      <Search size={15} color="var(--accent)" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={lang === 'en' ? 'e.g. not-self, emptiness, impermanence, dependent origination, fear…' : 'Ej: no yo, vacuidad, impermanencia, origen dependiente, muerte, karma, miedo…'}
                        autoFocus
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          className="search-clear-btn"
                          title={lang === 'en' ? 'Clear search & show all concepts' : 'Borrar búsqueda y volver a los conceptos'}
                          onClick={() => { setSearchQuery(''); setShowConceptDrawer(false); }}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                    <button className={`btn ${searchMode === 'paragraphs' ? 'btn-primary' : ''}`} onClick={() => setSearchMode('paragraphs')}>
                      Párrafos ({searchResults.totalMatches})
                    </button>
                    <button className={`btn ${searchMode === 'notes' ? 'btn-primary' : ''}`} onClick={() => setSearchMode('notes')}>
                      Comentarios BB/MA ({noteSearchResults.length})
                    </button>
                    <button className={`btn ${searchMode === 'suttas' ? 'btn-primary' : ''}`} onClick={() => setSearchMode('suttas')}>
                      Suttas ({searchQuery.trim() ? suttaSearchResults.length : (searchAxisFilter ? (axesById[searchAxisFilter]?.suttas?.length || 0) : 0)})
                    </button>
                  </div>

                  {/* Axes Filter Row — FULL names + (i) info button on EVERY axis! */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 11, alignItems: 'center' }}>
                    <span style={{ fontSize: 11.5, color: 'var(--ink-subtle)', marginRight: 2 }}>
                      <Filter size={12} style={{ verticalAlign: -2 }} /> Filtrar por Eje:
                    </span>
                    <button
                      className={`chip ${searchAxisFilter === 0 ? 'active' : ''}`}
                      onClick={() => { setSearchAxisFilter(0); setAxisInfoId(null); }}
                    >
                      Todos (152)
                    </button>
                    {axesData.map((ax) => {
                      const isActive = searchAxisFilter === ax.id;
                      const isInfoOpen = axisInfoId === ax.id;
                      const shortLbl = lang === 'en'
                        ? (AXES_EN[ax.id] || ax.title.split(':')[0])
                        : (AXIS_SHORT_LABELS_ES[ax.id] || ax.title.split(':')[0]);
                      return (
                        <div key={ax.id} className={`axis-chip-wrap ${isActive ? 'active' : ''}`}>
                          <button
                            type="button"
                            className="axis-chip-main"
                            onClick={() => setSearchAxisFilter(isActive ? 0 : ax.id)}
                            title={ax.title}
                          >
                            {ax.id}. {shortLbl}
                          </button>
                          <button
                            type="button"
                            className={`axis-info-btn ${isInfoOpen ? 'open' : ''}`}
                            title={`¿Para qué sirve el Eje ${ax.id}? Ver descripción y suttas`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setAxisInfoId(isInfoOpen ? null : ax.id);
                            }}
                          >
                            i
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Axis (i) Explanation Drawer — clearly explains purpose & scope of the selected/inspected axis */}
                  {(() => {
                    const shownAxis = axisInfoId ? axesById[axisInfoId] : null;
                    if (!shownAxis) return null;
                    return (
                      <div className="axis-info-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 4 }}>
                              <span className="badge-mn">Eje {shownAxis.id} · {shownAxis.suttas.length} suttas</span>
                              <strong style={{ fontSize: 13.8, color: 'var(--ink)' }}>{shownAxis.title}</strong>
                            </div>
                            <p style={{ margin: '0 0 6px', fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.54 }}>
                              {shownAxis.desc}
                            </p>
                            {shownAxis.cross && (
                              <div style={{ fontSize: 11.5, color: 'var(--accent)' }}>
                                <strong>Suttas relacionados en otros ejes:</strong> {shownAxis.cross}
                              </div>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                            <button
                              type="button"
                              className={`btn ${searchAxisFilter === shownAxis.id ? '' : 'btn-primary'}`}
                              style={{ padding: '4px 9px', fontSize: 11.5 }}
                              onClick={() => setSearchAxisFilter(searchAxisFilter === shownAxis.id ? 0 : shownAxis.id)}
                            >
                              {searchAxisFilter === shownAxis.id ? 'Quitar filtro' : `Filtrar por Eje ${shownAxis.id}`}
                            </button>
                            <button type="button" className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setAxisInfoId(null)}>
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Active Filters Summary Bar + One-Click Concepts Drawer Toggle */}
                  {(searchQuery.trim() || searchAxisFilter !== 0) && (
                    <div className="active-filters-strip">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-subtle)' }}>Filtros activos:</span>
                        {searchQuery.trim() && (
                          <span className="active-filter-pill">
                            Concepto: <strong>«{searchQuery.trim()}»</strong>
                            <button type="button" onClick={() => { setSearchQuery(''); setShowConceptDrawer(false); }} title="Quitar búsqueda">
                              <X size={11} />
                            </button>
                          </span>
                        )}
                        {searchAxisFilter !== 0 && axesById[searchAxisFilter] && (
                          <span className="active-filter-pill gold">
                            Eje {searchAxisFilter}: <strong>{AXIS_SHORT_LABELS_ES[searchAxisFilter]}</strong>
                            <button type="button" onClick={() => setSearchAxisFilter(0)} title="Quitar filtro de eje">
                              <X size={11} />
                            </button>
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        {searchQuery.trim() && (
                          <button
                            type="button"
                            className={`btn ${showConceptDrawer ? 'btn-primary' : ''}`}
                            style={{ padding: '3px 9px', fontSize: 11.5 }}
                            onClick={() => setShowConceptDrawer((v) => !v)}
                          >
                            <Sparkles size={12} /> {showConceptDrawer ? 'Ocultar conceptos' : 'Ver todos los conceptos (26)'}
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '3px 8px', fontSize: 11.5 }}
                          onClick={() => { setSearchQuery(''); setSearchAxisFilter(0); setAxisInfoId(null); setShowConceptDrawer(false); }}
                        >
                          Limpiar todo
                        </button>
                      </div>
                    </div>
                  )}

                  {searchResults.terms.length > 1 && (
                    <div style={{ fontSize: 11.8, color: 'var(--accent)', marginTop: 8 }}>
                      Expansión semántica Pāli/Español activa: buscando simultáneamente <strong>{searchResults.terms.join(' · ')}</strong>
                    </div>
                  )}
                </div>

                {/* EXPANDED 26-CONCEPT CATALOG (shown when query is empty OR whenever user clicks "Ver todos los conceptos") */}
                {(!searchQuery.trim() || showConceptDrawer) && (
                  <div className="card-soft" style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>
                          {lang === 'en'
                            ? 'Explore 26 Core Concepts by Category'
                            : 'Elegí un concepto para abrir su guía de orientación, pasajes y comentarios:'}
                        </div>
                        <div style={{ fontSize: 11.8, color: 'var(--ink-muted)', marginTop: 2 }}>
                          {searchAxisFilter !== 0
                            ? `Combinado con Eje ${searchAxisFilter} (${AXIS_SHORT_LABELS_ES[searchAxisFilter]}) — o explorá los suttas del Eje abajo.`
                            : 'Podés elegir uno de estos 26 conceptos o escribir cualquier palabra o pregunta libre arriba.'}
                        </div>
                      </div>
                      {searchQuery.trim() && (
                        <button className="btn btn-ghost" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={() => setShowConceptDrawer(false)}>
                          <X size={13} /> Ocultar
                        </button>
                      )}
                    </div>

                    <div className="grid-2" style={{ gap: 12 }}>
                      {(lang === 'en' ? CONCEPT_GROUPS_EN : CONCEPT_GROUPS_ES).map((grp) => (
                        <div key={grp.group} style={{ background: 'var(--bg-elev)', border: '1px solid var(--border)', borderRadius: 9, padding: '10px 12px' }}>
                          <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, color: 'var(--gold)', marginBottom: 7 }}>
                            {grp.group}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {grp.items.map((concept) => (
                              <button
                                key={concept}
                                className={`chip ${normalizeText(searchQuery) === normalizeText(concept) ? 'active' : ''}`}
                                onClick={() => { setSearchQuery(concept); setShowConceptDrawer(false); }}
                              >
                                <Sparkles size={10} /> {concept}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CURATED SMART ORIENTATION ADVISOR (Interactive questions + progressive reading path!) */}
                {conceptGuide && (
                  <div className="advisor-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.9, color: 'var(--accent)' }}>
                          <HelpCircle size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                          Asistente de Orientación Doctrinal
                        </div>
                        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 21, margin: '3px 0 6px' }}>
                          {conceptGuide.title}
                        </h2>
                      </div>
                      <button className="btn btn-primary" onClick={() => openChapter(conceptGuide.chapterNum)}>
                        <Layers size={13} /> Abrir Capítulo {conceptGuide.chapterNum} completo
                      </button>
                    </div>

                    <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', lineHeight: 1.55, margin: '0 0 14px' }}>
                      {conceptGuide.overview}
                    </p>

                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
                      {conceptGuide.question}
                    </div>
                    <div className="grid-2" style={{ gap: 8, marginBottom: 14 }}>
                      {conceptGuide.angles.map((ang) => (
                        <div key={ang.label} className="angle-btn" onClick={() => openSutta(ang.sutta, ang.para)}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                            <strong style={{ fontSize: 12.8, color: 'var(--accent)' }}>{ang.label}</strong>
                            <span className="badge-mn" style={{ fontSize: 10 }}>MN {ang.sutta}.{ang.para}</span>
                          </div>
                          <div style={{ fontSize: 11.8, color: 'var(--ink-muted)' }}>{ang.desc}</div>
                        </div>
                      ))}
                    </div>

                    {/* Progressive reading path + related concepts */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 12 }}>
                        <strong style={{ color: 'var(--gold)' }}>Ruta sugerida:</strong>
                        {conceptGuide.readingPath.map((rp) => (
                          <button key={rp.mn} className="chip" onClick={() => openSutta(rp.mn)}>
                            <strong>{rp.level}:</strong> MN {rp.mn} · {rp.note}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', fontSize: 11.5 }}>
                        <span style={{ color: 'var(--ink-subtle)' }}>Relacionados:</span>
                        {conceptGuide.related.map((rel) => (
                          <button key={rel} className="chip" style={{ fontSize: 11 }} onClick={() => setSearchQuery(rel)}>{rel}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC ORIENTATION FOR ANY OTHER FREE QUERY */}
                {!conceptGuide && searchQuery.trim().length >= 3 && (dynamicChapterMatches.length > 0 || glossSearchHits.length > 0) && (
                  <div className="advisor-card" style={{ padding: '14px 18px' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, color: 'var(--accent)', marginBottom: 6 }}>
                      <Sparkles size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                      Orientación automática para «{searchQuery}»
                    </div>
                    {dynamicChapterMatches.length > 0 && (
                      <div style={{ marginBottom: 10 }}>
                        <div style={{ fontSize: 12.3, color: 'var(--ink-muted)', marginBottom: 6 }}>
                          ¿Querés ir directo al capítulo temático donde más se desarrolla este concepto?
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {dynamicChapterMatches.map(({ ch, cnt }) => (
                            <button key={ch.num} className="btn" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => openChapter(ch.num)}>
                              <Layers size={12} /> <strong>{ch.shortTitle}</strong> ({cnt} coinc.)
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {glossSearchHits.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                        <span style={{ fontSize: 11.5, color: 'var(--gold)', fontWeight: 700 }}>En Glosario Pāli:</span>
                        {glossSearchHits.map((g) => (
                          <span key={g.term} className="badge-gold" style={{ fontWeight: 500 }}>
                            <strong>{g.term}:</strong> {g.def.slice(0, 60)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Search results body */}
                {!searchQuery.trim() ? (
                  searchAxisFilter !== 0 && axesById[searchAxisFilter] ? (
                    <div>
                      <div className="advisor-card" style={{ padding: '14px 18px', marginBottom: 14 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, color: 'var(--accent)' }}>
                              Eje {searchAxisFilter} · {axesById[searchAxisFilter].suttas.length} Suttas incluidos
                            </div>
                            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, margin: '4px 0 6px' }}>
                              {axesById[searchAxisFilter].title}
                            </h2>
                            <p style={{ margin: 0, fontSize: 13.2, color: 'var(--ink-muted)', lineHeight: 1.55 }}>
                              {axesById[searchAxisFilter].desc}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                        {axesById[searchAxisFilter].suttas.map((mn) => {
                          const s = suttasById[mn];
                          if (!s) return null;
                          return (
                            <div key={mn} className="card" style={{ cursor: 'pointer' }} onClick={() => openSutta(mn)}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: 6 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <span className="badge-mn">MN {s.num}</span>
                                  <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 15.5 }}>{s.pali}</strong>
                                  <span style={{ color: 'var(--ink-muted)', fontStyle: 'italic', fontSize: 13 }}>— {getSuttaSubtitle(s)}</span>
                                </div>
                                <span className="badge-gold">Ed. orig. p. {s.bookPage}</span>
                              </div>
                              {s.summary && <div style={{ fontSize: 12.6, color: 'var(--ink-muted)', lineHeight: 1.5 }}>{s.summary}</div>}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null
                ) : searchMode === 'paragraphs' ? (
                  <div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginBottom: 12 }}>
                      Mostrando <strong>{searchResults.results.length}</strong> de <strong>{searchResults.totalMatches}</strong> párrafos coincidentes. Hacé clic en cualquiera para abrir sus <strong>Notas Theravāda y Pāli</strong>.
                    </div>
                    {searchResults.results.map((r, i) => (
                      <div
                        key={`${r.mn}-${r.label}-${i}`}
                        className="card"
                        style={{
                          cursor: 'pointer',
                          borderLeft: inspectorSelection?.mn === r.mn && inspectorSelection?.label === r.label
                            ? '4px solid var(--accent)' : '1px solid var(--border)'
                        }}
                        onClick={() => inspectParagraph(r.mn, r)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <span className="badge-mn">MN {r.mn} · §{r.label}</span>
                            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 14.5 }}>{r.pali}</strong>
                            <span style={{ fontSize: 12.5, color: 'var(--ink-muted)', fontStyle: 'italic' }}>— {r.es}</span>
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <span className="badge-gold">Orig. p. {r.bookPage}</span>
                            <button className="btn" style={{ padding: '2px 8px', fontSize: 11 }} onClick={(e) => { e.stopPropagation(); openSutta(r.mn, r.label); }}>
                              Leer en contexto
                            </button>
                          </div>
                        </div>
                        {r.subhead && <div style={{ fontSize: 10.8, fontWeight: 700, color: 'var(--gold)', marginBottom: 4 }}>{r.subhead}</div>}
                        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14.6 * fontScale, lineHeight: 1.65 }}>
                          {highlightText(r.text, searchResults.terms)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : searchMode === 'notes' ? (
                  <div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginBottom: 12 }}>
                      <strong>{noteSearchResults.length}</strong> comentarios eruditos de <strong>Bhikkhu Bodhi, Buddhaghosa (MA) y MṬ</strong> hablan sobre «{searchQuery}»:
                    </div>
                    {noteSearchResults.map(({ mn, sutta, note }, i) => (
                      <div key={`${mn}-n-${note.num}-${i}`} className="card" style={{ borderLeft: '3px solid var(--gold)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span className="badge-mn">MN {mn} · Nota {note.num}</span>
                            <strong style={{ fontSize: 13.5 }}>{sutta.pali}</strong>
                            {note.sources.map((src) => (
                              <span key={src} className="badge-gold" style={{ fontSize: 10 }}>{src}</span>
                            ))}
                          </div>
                          <button className="btn" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => openSutta(mn)}>
                            Abrir MN {mn}
                          </button>
                        </div>
                        <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>
                          {highlightText(note.text, searchResults.terms)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginBottom: 12 }}>
                      <strong>{suttaSearchResults.length}</strong> suttas contienen coincidencias para «{searchQuery}»:
                    </div>
                    {suttaSearchResults.map(({ sutta, count, sample }) => (
                      <div key={sutta.num} className="card" style={{ cursor: 'pointer' }} onClick={() => openSutta(sutta.num, sample.label)}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="badge-mn">MN {sutta.num}</span>
                            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 16 }}>{sutta.pali}</strong>
                            <span style={{ color: 'var(--ink-muted)', fontStyle: 'italic', fontSize: 13.5 }}>— {sutta.es}</span>
                          </div>
                          <span className="badge-gold">{count} párrafos</span>
                        </div>
                        <div style={{ fontSize: 12.8, color: 'var(--ink-muted)', marginBottom: 6 }}>{sutta.summary}</div>
                        <div style={{ fontSize: 12.3, color: 'var(--ink-subtle)', fontStyle: 'italic' }}>
                          Muestra (§{sample.label}): «{sample.text.slice(0, 200)}…»
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= VIEW 3: ENCYCLOPEDIA BY 19 CHAPTERS (CLEAN HIERARCHY) ================= */}
          {view === 'chapters' && (
            <div className="split-view">
              <div className={`list-col ${listPanelCollapsed ? 'collapsed' : ''}`}>
                {listPanelCollapsed ? (
                  <div className="list-col-rail">
                    <button
                      className="panel-collapse-icon-btn"
                      onClick={() => setListPanelCollapsed(false)}
                      title="Expandir lista de 19 capítulos"
                    >
                      <PanelLeftOpen size={15} />
                    </button>
                    <button
                      className="panel-collapse-icon-btn"
                      disabled={activeChapter.num <= 1}
                      onClick={() => { setActiveChapterNum(Math.max(1, activeChapter.num - 1)); setAudioIndex(0); }}
                      title="Capítulo anterior"
                    >
                      <ChevronUp size={15} />
                    </button>
                    <button
                      className="panel-collapse-icon-btn"
                      disabled={activeChapter.num >= chaptersData.length}
                      onClick={() => { setActiveChapterNum(Math.min(chaptersData.length, activeChapter.num + 1)); setAudioIndex(0); }}
                      title="Capítulo siguiente"
                    >
                      <ChevronDown size={15} />
                    </button>
                    <button
                      className="list-rail-label"
                      onClick={() => setListPanelCollapsed(false)}
                      title="Clic para abrir los 19 capítulos"
                    >
                      CAP {activeChapter.num} · 19 TEMAS
                    </button>
                  </div>
                ) : (
                <>
                <div className="list-col-head">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent)', letterSpacing: 0.8 }}>
                        {t(lang, 'navChapters')}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                        {lang === 'en' ? '19 topics in 4 pillars · 488 passages' : '19 temas agrupados en 4 pilares · 488 pasajes'}
                      </div>
                    </div>
                    <button
                      className="panel-collapse-icon-btn"
                      onClick={() => setListPanelCollapsed(true)}
                      title="Achicar lista a botonera"
                    >
                      <PanelLeftClose size={14} />
                    </button>
                  </div>
                </div>
                <div className="list-col-scroll">
                  {CHAPTER_GROUPS.map((grpName, gi) => {
                    const grpChapters = chaptersData.filter((c) => c.group === grpName);
                    return (
                      <div key={grpName} style={{ marginBottom: 14 }}>
                        <div style={{
                          fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8,
                          color: 'var(--gold)', padding: '6px 9px 4px', borderBottom: '1px solid var(--border)', marginBottom: 5
                        }}>
                          {['I', 'II', 'III', 'IV'][gi]}. {getChapterGroupLocalized(grpName, lang)}
                        </div>
                        {grpChapters.map((ch) => {
                          const locCh = getChapterLocalized(ch, lang);
                          return (
                          <button
                            key={ch.num}
                            className={`list-row ${ch.num === activeChapter.num ? 'active' : ''}`}
                            style={{ padding: '9px 11px' }}
                            onClick={() => { setActiveChapterNum(ch.num); setAudioIndex(0); }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 6 }}>
                              <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 15, color: 'var(--ink)', lineHeight: 1.25 }}>
                                {locCh.title}
                              </div>
                              <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--accent)', whiteSpace: 'nowrap' }}>
                                {ch.passage_count}
                              </span>
                            </div>
                            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2, lineHeight: 1.35 }}>
                              {locCh.sub}
                            </div>
                          </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
                </>
                )}
              </div>

              <div className="content-scroll">
                <div className={`reader-wrap ${isWideReading || listPanelCollapsed || sidebarCollapsed ? 'wide-reading' : ''}`}>
                  <div className="sutta-hero">
                    {chapterIllustration && (
                      <img src={chapterIllustration.img} alt={chapterIllustration.title} className="sutta-banner-img" />
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span className="badge-mn">
                          {lang === 'en' ? (CHAPTER_GROUPS_EN[activeChapter.group] || activeChapter.group) : activeChapter.group} · {lang === 'en' ? `Topic ${activeChapter.num}` : `Tema ${activeChapter.num}`}
                        </span>
                        <span className="badge-gold">
                          {activeChapter.sutta_count} suttas · {activeChapter.passage_count} {lang === 'en' ? 'passages' : 'pasajes'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          className={`btn ${isFavorited(`ch_${activeChapter.num}`) ? 'btn-primary' : ''}`}
                          style={{ padding: '4px 10px', fontSize: 11.5 }}
                          onClick={() => toggleFavoriteItem(`ch_${activeChapter.num}`, {
                            kind: 'chapter',
                            chapterNum: activeChapter.num,
                            title: activeChapter.shortTitle || activeChapter.title,
                            excerpt: activeChapter.subtitle || activeChapter.desc?.slice(0, 180)
                          })}
                        >
                          <Bookmark size={13} /> {isFavorited(`ch_${activeChapter.num}`) ? t(lang, 'favSaved') : t(lang, 'favSave')}
                        </button>
                        <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => setAudioOpen(true)}>
                          <Volume2 size={13} /> {lang === 'en' ? 'Listen to chapter' : 'Escuchar capítulo'}
                        </button>
                      </div>
                    </div>
                    <h1>{lang === 'en' && CHAPTER_TITLES_EN[activeChapter.num] ? CHAPTER_TITLES_EN[activeChapter.num].title : (activeChapter.shortTitle || activeChapter.title)}</h1>
                    <div className="subtitle">{lang === 'en' && CHAPTER_TITLES_EN[activeChapter.num] ? CHAPTER_TITLES_EN[activeChapter.num].sub : activeChapter.subtitle}</div>
                    {lang === 'es' ? (
                      <p style={{ fontSize: 13.8, color: 'var(--ink-muted)', margin: '6px 0 0', lineHeight: 1.56 }}>
                        {activeChapter.desc}
                      </p>
                    ) : (
                      <p style={{ fontSize: 12.2, color: 'var(--accent)', fontWeight: 600, margin: '8px 0 0' }}>
                        {t(lang, 'sujatoCredit')}
                      </p>
                    )}
                  </div>

                  {lang === 'en' && (enLoading || !enSuttasMap) && (
                    <div className="card-soft" style={{ textAlign: 'center', padding: 24 }}>{t(lang, 'loadingEn')}</div>
                  )}

                  {activeChapter.passages.map((pas, idxP) => {
                    const place = placesById[suttasById[pas.mn]?.place];
                    const enTitleForPas = enSuttasMap?.[String(pas.mn)]?.titleEn || pas.es_title;
                    const enSecsForPas = lang === 'en' && enSuttasMap ? getEnglishPassageSections(pas.mn, pas.blocks) : [];
                    return (
                      <section key={`${pas.mn}-${pas.sec_range}-${idxP}`} style={{ marginBottom: 28 }}>
                        <div
                          className="card-soft"
                          style={{
                            borderLeft: pas.is_core ? '4px solid var(--accent)' : '4px solid var(--gold)',
                            background: pas.is_core ? 'var(--bg-tint)' : 'var(--bg-amber)',
                            marginBottom: 10
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                              <span className={pas.is_core ? 'badge-mn' : 'badge-gold'}>
                                {pas.is_core
                                  ? (lang === 'en' ? '★ CORE EXPOSITION' : '★ EXPOSICIÓN CENTRAL')
                                  : (lang === 'en' ? 'COMPLEMENTARY' : 'COMPLEMENTARIO')} · MN {pas.mn} ({pas.sec_range})
                              </span>
                              <span style={{ fontSize: 11.5, color: 'var(--ink-subtle)' }}>Orig. p. {pas.book_page}</span>
                            </div>
                            <div style={{ display: 'flex', gap: 6 }}>
                              {place && (
                                <button className="btn" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => openPlace(place.id)}>
                                  <MapPin size={11} /> {place.pali.split('(')[0].trim()}
                                </button>
                              )}
                              <button className="btn" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => openSutta(pas.mn)}>
                                <BookOpen size={11} /> {lang === 'en' ? 'Full sutta' : 'Sutta completo'}
                              </button>
                            </div>
                          </div>
                          <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 16.5, marginTop: 6 }}>
                            {pas.pali_title}{' '}
                            <span style={{ fontWeight: 400, fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                              — {lang === 'en' ? enTitleForPas : pas.es_title}
                            </span>
                          </div>
                        </div>

                        {lang === 'en' && enSecsForPas.length > 0 ? (
                          enSecsForPas.map((sec, si) => {
                            const domId = `ch-en-${activeChapter.num}-${idxP}-${si}`;
                            const isSpeaking = speakingItemId === domId;
                            const labelStr = String(sec.sec);
                            const blkObj = { label: labelStr, nums: [sec.sec], text: sec.en };
                            const pHls = highlightsByPara[`${pas.mn}:${labelStr}:en`] || [];
                            const pNotes = notesByPara[`${pas.mn}:${labelStr}`] || [];
                            const isBm = bookmarkedParas.has(`${pas.mn}:${labelStr}`);
                            const compKey = `${pas.mn}:${labelStr}:en`;
                            const hasMarks = isBm || pHls.length > 0 || pNotes.length > 0;
                            return (
                              <div
                                key={`${pas.mn}-en-${sec.sec}-${si}`}
                                id={domId}
                                className={`sutta-para ${isSpeaking ? 'speaking' : ''} ${isBm ? 'bookmarked' : ''} ${hasMarks ? 'has-user-marks' : ''}`}
                                style={{ fontSize: `${15.6 * fontScale}px` }}
                                onMouseUp={() => handleParaMouseUp(pas.mn, blkObj, 'en')}
                                onClick={() => inspectParagraph(pas.mn, blkObj)}
                              >
                                {renderParaActions(pas.mn, blkObj, 'en')}
                                <span className="pnum">§{sec.sec}.</span>
                                {showInlineNotes && renderInlineVideoCue(pas.mn, labelStr)}
                                <RichParagraphText
                                  text={sec.en}
                                  mn={pas.mn}
                                  showInlineNotes={false}
                                  showHighlights={showMyMarks}
                                  highlights={pHls}
                                  onClickHighlight={handleOpenHighlightPopup}
                                />
                                {showMyMarks && (
                                  <ParagraphMarginNotes
                                    mn={pas.mn}
                                    label={labelStr}
                                    suttaTitle={`MN ${pas.mn} · ${pas.pali_title}`}
                                    notes={pNotes}
                                    highlightNotes={pHls.filter((h) => h.note)}
                                    composerOpen={openNoteComposerKey === compKey}
                                    lang={lang}
                                    onCloseComposer={() => setOpenNoteComposerKey(null)}
                                    onAddNote={handleAddPersonalNote}
                                    onUpdateNote={handleUpdatePersonalNote}
                                    onDeleteNote={handleDeletePersonalNote}
                                    onClickHighlight={handleOpenHighlightPopup}
                                  />
                                )}
                              </div>
                            );
                          })
                        ) : pas.blocks.map((blk, bi) => {
                          if (blk.type === 'subhead') return <div key={bi} className="sutta-subhead">{blk.text}</div>;
                          const domId = `ch-p-${activeChapter.num}-${idxP}-${bi}`;
                          const isSpeaking = speakingItemId === domId;
                          const labelStr = String(blk.label);
                          const pHls = highlightsByPara[`${pas.mn}:${labelStr}:es`] || [];
                          const pNotes = notesByPara[`${pas.mn}:${labelStr}`] || [];
                          const isBm = bookmarkedParas.has(`${pas.mn}:${labelStr}`);
                          const compKey = `${pas.mn}:${labelStr}:es`;
                          const hasMarks = isBm || pHls.length > 0 || pNotes.length > 0;
                          return (
                            <div
                              key={bi}
                              id={domId}
                              className={`sutta-para ${isSpeaking ? 'speaking' : ''} ${inspectorSelection?.mn === pas.mn && inspectorSelection?.label === blk.label ? 'selected' : ''} ${isBm ? 'bookmarked' : ''} ${hasMarks ? 'has-user-marks' : ''}`}
                              style={{ fontSize: `${15.6 * fontScale}px` }}
                              onMouseUp={() => handleParaMouseUp(pas.mn, blk, 'es')}
                              onClick={() => inspectParagraph(pas.mn, blk)}
                            >
                              {renderParaActions(pas.mn, blk, 'es')}
                              <span className="pnum">§{blk.label}.</span>
                              {showInlineNotes && renderInlineVideoCue(pas.mn, labelStr)}
                              <RichParagraphText
                                text={blk.text}
                                richText={blk.richText}
                                mn={pas.mn}
                                showInlineNotes={showInlineNotes}
                                showHighlights={showMyMarks}
                                highlights={pHls}
                                glossaryMap={glossaryMap}
                                onClickNote={(mn, nNum, ev) => handleOpenNotePopup(mn, nNum, blk, ev)}
                                onClickGlossary={handleOpenGlossaryPopup}
                                onClickHighlight={handleOpenHighlightPopup}
                              />
                              {showMyMarks && (
                                <ParagraphMarginNotes
                                  mn={pas.mn}
                                  label={labelStr}
                                  suttaTitle={`MN ${pas.mn} · ${pas.pali_title}`}
                                  notes={pNotes}
                                  highlightNotes={pHls.filter((h) => h.note)}
                                  composerOpen={openNoteComposerKey === compKey}
                                  lang={lang}
                                  onCloseComposer={() => setOpenNoteComposerKey(null)}
                                  onAddNote={handleAddPersonalNote}
                                  onUpdateNote={handleUpdatePersonalNote}
                                  onDeleteNote={handleDeletePersonalNote}
                                  onClickHighlight={handleOpenHighlightPopup}
                                />
                              )}
                            </div>
                          );
                        })}
                      </section>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================= VIEW 4: COMPLETE LIBRARY (CLEAN COLLAPSIBLE ACCORDIONS!) ================= */}
          {view === 'library' && (
            <div className="split-view">
              <div className={`list-col ${listPanelCollapsed ? 'collapsed' : ''}`}>
                {listPanelCollapsed ? (
                  <div className="list-col-rail">
                    <button
                      className="panel-collapse-icon-btn"
                      onClick={() => setListPanelCollapsed(false)}
                      title="Expandir lista de 152 suttas"
                    >
                      <PanelLeftOpen size={15} />
                    </button>
                    <button
                      className="panel-collapse-icon-btn"
                      disabled={activeSutta.num <= 1}
                      onClick={() => { setActiveSuttaNum(Math.max(1, activeSutta.num - 1)); setAudioIndex(0); }}
                      title={`Sutta anterior (MN ${Math.max(1, activeSutta.num - 1)})`}
                    >
                      <ChevronUp size={15} />
                    </button>
                    <button
                      className="panel-collapse-icon-btn"
                      disabled={activeSutta.num >= 152}
                      onClick={() => { setActiveSuttaNum(Math.min(152, activeSutta.num + 1)); setAudioIndex(0); }}
                      title={`Sutta siguiente (MN ${Math.min(152, activeSutta.num + 1)})`}
                    >
                      <ChevronDown size={15} />
                    </button>
                    <button
                      className="list-rail-label"
                      onClick={() => setListPanelCollapsed(false)}
                      title="Clic para abrir la lista de los 152 suttas"
                    >
                      MN {activeSutta.num} · 152 SUTTAS
                    </button>
                  </div>
                ) : (
                <>
                <div className="list-col-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <div className="global-search-box" style={{ flex: 1, width: 'auto' }}>
                      <Search size={13} color="var(--ink-subtle)" />
                      <input
                        type="text"
                        value={libraryFilter}
                        onChange={(e) => setLibraryFilter(e.target.value)}
                        placeholder={t(lang, 'filterPlaceholder')}
                      />
                    </div>
                    <button
                      className="panel-collapse-icon-btn"
                      onClick={() => setListPanelCollapsed(true)}
                      title="Achicar lista a botonera"
                    >
                      <PanelLeftClose size={14} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className={`chip ${librarySort === 'axis' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setLibrarySort('axis')}>{t(lang, 'sortAxis')}</button>
                    <button className={`chip ${librarySort === 'canonical' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setLibrarySort('canonical')}>{t(lang, 'sortCanonical')}</button>
                    <button className={`chip ${librarySort === 'place' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setLibrarySort('place')}>{t(lang, 'sortPlace')}</button>
                  </div>
                </div>

                <div className="list-col-scroll">
                  {librarySort === 'canonical' && filteredSuttas.map((s) => (
                    <button
                      key={s.num}
                      className={`list-row ${s.num === activeSutta.num ? 'active' : ''}`}
                      onClick={() => { setActiveSuttaNum(s.num); setAudioIndex(0); }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="badge-mn">MN {s.num}</span>
                        <span style={{ fontWeight: 600, fontSize: 12.8 }}>{s.pali}</span>
                        {marksCountBySutta[s.num] > 0 && (
                          <span className="sutta-mark-pill" title={`${marksCountBySutta[s.num]} marcas/notas propias`}>
                            <Highlighter size={9} /> {marksCountBySutta[s.num]}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontStyle: 'italic', marginTop: 2 }}>{getSuttaSubtitle(s)}</div>
                    </button>
                  ))}

                  {/* Collapsible Axes Accordions */}
                  {librarySort === 'axis' && axesData.map((ax) => {
                    const inAx = ax.suttas.map((n) => suttasById[n]).filter((s) => s && filteredSuttas.includes(s));
                    if (!inAx.length) return null;
                    const isOpen = libraryFilter.trim().length > 0 || expandedAxisId === ax.id;
                    return (
                      <div key={ax.id} style={{ marginBottom: 6 }}>
                        <button
                          className={`accordion-head ${isOpen ? 'open' : ''}`}
                          onClick={() => setExpandedAxisId(isOpen ? null : ax.id)}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--ink)', lineHeight: 1.25 }}>
                              {ax.id}. {getAxisLocalized(ax, lang)}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 1 }}>
                              {lang === 'es' && ax.title.includes(':') ? ax.title.split(':')[1].trim().slice(0, 52) + '…' : ''}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                            <span className="badge-gold">{inAx.length}</span>
                            {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          </div>
                        </button>
                        {isOpen && (
                          <div style={{ paddingLeft: 6, borderLeft: '2px solid var(--border)', marginLeft: 8, marginBottom: 8 }}>
                            {inAx.map((s) => (
                              <button
                                key={s.num}
                                className={`list-row ${s.num === activeSutta.num ? 'active' : ''}`}
                                onClick={() => { setActiveSuttaNum(s.num); setAudioIndex(0); }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span className="badge-mn">MN {s.num}</span>
                                  <span style={{ fontWeight: 600, fontSize: 12.6 }}>{s.pali}</span>
                                  {marksCountBySutta[s.num] > 0 && (
                                    <span className="sutta-mark-pill" title={`${marksCountBySutta[s.num]} marcas/notas propias`}>
                                      <Highlighter size={9} /> {marksCountBySutta[s.num]}
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: 11.3, color: 'var(--ink-muted)', fontStyle: 'italic', marginTop: 1 }}>{getSuttaSubtitle(s)}</div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Collapsible Places Accordions (Clear city list -> click expands its suttas!) */}
                  {librarySort === 'place' && placesData.map((pl) => {
                    const inPl = pl.suttas.map((n) => suttasById[n]).filter((s) => s && filteredSuttas.includes(s));
                    if (!inPl.length) return null;
                    const isOpen = libraryFilter.trim().length > 0 || expandedPlaceId === pl.id;
                    return (
                      <div key={pl.id} style={{ marginBottom: 6 }}>
                        <button
                          className={`accordion-head ${isOpen ? 'open' : ''}`}
                          onClick={() => setExpandedPlaceId(isOpen ? null : pl.id)}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: 13.2, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 5 }}>
                              <MapPin size={13} color="var(--accent)" />
                              {pl.pali.split('(')[0].trim()}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 1 }}>
                              Hoy: {pl.modern.split(',')[0]} · {pl.kingdom}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                            <span className="badge-mn">{inPl.length}</span>
                            {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          </div>
                        </button>
                        {isOpen && (
                          <div style={{ paddingLeft: 6, borderLeft: '2px solid var(--accent)', marginLeft: 8, marginBottom: 8 }}>
                            <button
                              className="btn"
                              style={{ width: '100%', justifyContent: 'center', padding: '4px 8px', fontSize: 11.2, marginBottom: 6 }}
                              onClick={() => openPlace(pl.id)}
                            >
                              <Compass size={12} /> Ver {pl.pali.split('(')[0].trim()} en el Atlas (Época / Actual)
                            </button>
                            {inPl.map((s) => (
                              <button
                                key={s.num}
                                className={`list-row ${s.num === activeSutta.num ? 'active' : ''}`}
                                onClick={() => { setActiveSuttaNum(s.num); setAudioIndex(0); }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span className="badge-mn">MN {s.num}</span>
                                  <span style={{ fontWeight: 600, fontSize: 12.6 }}>{s.pali}</span>
                                  {marksCountBySutta[s.num] > 0 && (
                                    <span className="sutta-mark-pill" title={`${marksCountBySutta[s.num]} marcas/notas propias`}>
                                      <Highlighter size={9} /> {marksCountBySutta[s.num]}
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: 11.2, color: 'var(--ink-muted)', fontStyle: 'italic', marginTop: 1 }}>{getSuttaSubtitle(s)}</div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                </>
                )}
              </div>

              {/* Sutta Full Text Reader with Inline Comment Pop-ups */}
              <div className="content-scroll">
                <div className={`reader-wrap ${isWideReading || listPanelCollapsed || sidebarCollapsed ? 'wide-reading' : ''}`}>
                  <div className="sutta-hero">
                    {suttaIllustration && (
                      <img src={suttaIllustration.img} alt={suttaIllustration.title} className="sutta-banner-img" />
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span className="badge-mn">MN {activeSutta.num}</span>
                        <span className="badge-gold">Eje {activeSutta.axis}: {axesById[activeSutta.axis]?.title.split(':')[0]}</span>
                        <span className="badge-gold">Ed. orig. p. {activeSutta.bookPage}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {placesById[activeSutta.place] && (
                          <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => openPlace(activeSutta.place)}>
                            <MapPin size={12} /> {placesById[activeSutta.place].pali.split('(')[0].trim()}
                          </button>
                        )}
                        <button
                          className={`btn ${isFavorited(`sutta_${activeSutta.num}`) ? 'btn-primary' : ''}`}
                          style={{ padding: '4px 9px', fontSize: 11.5 }}
                          onClick={() => toggleFavoriteItem(`sutta_${activeSutta.num}`, {
                            kind: 'sutta',
                            mn: activeSutta.num,
                            title: `${activeSutta.pali} — ${activeSutta.es}`,
                            excerpt: activeSutta.summary?.slice(0, 200) || ''
                          })}
                        >
                          <Bookmark size={12} /> {isFavorited(`sutta_${activeSutta.num}`) ? 'Guardado' : 'Favorito'}
                        </button>
                        <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => setAudioOpen(true)}>
                          <Volume2 size={12} /> Escuchar
                        </button>
                        {(() => {
                          const sMedia = bodhiMedia?.suttas?.[String(activeSutta.num)];
                          const mCount = (sMedia?.videos?.length || 0) + (sMedia?.audios?.length || 0);
                          if (!mCount) return null;
                          return (
                            <button
                              className="btn btn-yt-accent"
                              style={{ padding: '4px 10px', fontSize: 11.5 }}
                              title="Ver charlas de Ven. Bhikkhu Bodhi (Chuang Yen Monastery / Bodhi Monastery)"
                              onClick={() => setMediaSession({
                                mn: activeSutta.num,
                                suttaTitle: `${activeSutta.pali} — ${activeSutta.es}`,
                                kind: sMedia.videos?.length ? 'video' : 'audio',
                                videoId: sMedia.videos?.[0]?.videoId,
                                audioUrl: sMedia.audios?.[0]?.url,
                                startSec: 0,
                                title: sMedia.videos?.[0]?.title || sMedia.audios?.[0]?.title || '',
                                media: sMedia
                              })}
                            >
                              <Play size={12} /> Bhikkhu Bodhi ({mCount})
                            </button>
                          );
                        })()}
                        <button
                          className={`btn ${suttaTranslatorOpen ? 'btn-primary' : ''}`}
                          style={{ padding: '4px 10px', fontSize: 11.5 }}
                          title="Abrir o cerrar el Traductor Local (15 idiomas, entero o párrafo a párrafo)"
                          onClick={() => {
                            setSuttaTranslatorInitLang('');
                            setSuttaTranslatorOpen((v) => !v);
                          }}
                        >
                          <Languages size={12} /> {suttaTranslatorOpen ? t(lang, 'closeTranslatorBtn') : t(lang, 'otherLangsBtn')}
                        </button>
                        <button
                          className="btn"
                          style={{ padding: '4px 9px', fontSize: 11.5 }}
                          title="Abrir este sutta en el Laboratorio Multilingüe para comparar traductores"
                          onClick={() => {
                            setTranslateLabSuttaNum(activeSutta.num);
                            setView('translate');
                          }}
                        >
                          Lab
                        </button>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '4px 10px', fontSize: 11.5 }}
                          onClick={() => {
                            const firstPara = activeSutta.blocks.find((b) => b.type === 'para');
                            if (firstPara) inspectParagraph(activeSutta.num, firstPara);
                          }}
                        >
                          <Sparkles size={12} /> Notas ({activeSutta.noteCount}) / Pāli
                        </button>
                      </div>
                    </div>

                    <h1>{activeSutta.num}. {activeSutta.pali}</h1>
                    <div className="subtitle">
                      {readingLang === 'pt' && ptCorpus?.[String(activeSutta.num)]?.title
                        ? ptCorpus[String(activeSutta.num)].title
                        : readingLang === 'zh' && zhCorpus?.[String(activeSutta.num)]?.title
                          ? zhCorpus[String(activeSutta.num)].title
                          : readingLang === 'en' && activeEnSutta?.titleEn
                            ? activeEnSutta.titleEn
                            : readingLang === 'parallel' && activeEnSutta?.titleEn
                              ? `${activeSutta.es} · ${activeEnSutta.titleEn}`
                              : getSuttaSubtitle(activeSutta)}
                    </div>

                    {/* Reading Language Mode Switcher (EN Base | ES | PT | 中文 | Parallel + Optional Collapsible Translator) */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                          className={`chip ${!suttaTranslatorOpen && readingLang === 'en' ? 'active' : ''}`}
                          onClick={() => { setSuttaTranslatorOpen(false); setReadingLang('en'); setAudioIndex(0); }}
                        >
                          {t(lang, 'readModeEn')}
                        </button>
                        <button
                          className={`chip ${!suttaTranslatorOpen && readingLang === 'es' ? 'active' : ''}`}
                          onClick={() => { setSuttaTranslatorOpen(false); setReadingLang('es'); setAudioIndex(0); }}
                        >
                          {t(lang, 'readModeEs')}
                        </button>
                        <button
                          className={`chip ${!suttaTranslatorOpen && readingLang === 'pt' ? 'active' : ''}`}
                          onClick={() => { setSuttaTranslatorOpen(false); setReadingLang('pt'); setAudioIndex(0); }}
                        >
                          {t(lang, 'readModePt')}
                        </button>
                        <button
                          className={`chip ${!suttaTranslatorOpen && readingLang === 'zh' ? 'active' : ''}`}
                          onClick={() => { setSuttaTranslatorOpen(false); setReadingLang('zh'); setAudioIndex(0); }}
                        >
                          {t(lang, 'readModeZh')}
                        </button>
                        <button
                          className={`chip ${!suttaTranslatorOpen && readingLang === 'parallel' ? 'active' : ''}`}
                          onClick={() => { setSuttaTranslatorOpen(false); setReadingLang('parallel'); setAudioIndex(0); }}
                        >
                          {t(lang, 'readModeParallel')}
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {!suttaTranslatorOpen && readingLang === 'parallel' && (
                          <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--ink-muted)', cursor: 'pointer' }}>
                            <input type="checkbox" checked={showParallelPali} onChange={(e) => setShowParallelPali(e.target.checked)} />
                            {t(lang, 'showPaliRow')}
                          </label>
                        )}
                        <button
                          className={`chip ${suttaTranslatorOpen ? 'active' : ''}`}
                          onClick={() => { setSuttaTranslatorInitLang(''); setSuttaTranslatorOpen((v) => !v); }}
                          title="Abrir o cerrar el Traductor Local (15 idiomas)"
                        >
                          <Languages size={12} /> {suttaTranslatorOpen ? t(lang, 'closeTranslatorBtn') : t(lang, 'otherLangsBtn')}
                        </button>
                      </div>
                    </div>

                    {!suttaTranslatorOpen && readingLang === 'es' && activeSutta.summary && (
                      <div style={{ fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.54, marginTop: 10 }}>
                        {activeSutta.summary}
                      </div>
                    )}
                    {!suttaTranslatorOpen && readingLang === 'en' && (
                      <div style={{ fontSize: 11.8, color: 'var(--accent)', marginTop: 8, fontWeight: 600 }}>
                        {t(lang, 'sujatoCredit')}
                      </div>
                    )}
                    {!suttaTranslatorOpen && readingLang === 'pt' && (
                      <div style={{ fontSize: 11.8, color: 'var(--accent)', marginTop: 8, fontWeight: 600 }}>
                        {t(lang, 'ptCredit')}
                      </div>
                    )}
                    {!suttaTranslatorOpen && readingLang === 'zh' && (
                      <div style={{ fontSize: 11.8, color: 'var(--accent)', marginTop: 8, fontWeight: 600 }}>
                        {t(lang, 'zhCredit')}
                      </div>
                    )}
                    {!suttaTranslatorOpen && readingLang === 'parallel' && (
                      <div style={{ fontSize: 11.8, color: 'var(--accent)', marginTop: 8, fontWeight: 600 }}>
                        {t(lang, 'parallelCredit')}
                      </div>
                    )}
                    <div style={{ fontSize: 11.5, color: 'var(--gold)', marginTop: 6 }}>
                      {readingLang === 'es' && showInlineNotes && activeSutta.noteCount > 0
                        ? <>Tip de lectura: tocá cualquier numerito dorado <span className="inline-note-badge" style={{ pointerEvents: 'none', verticalAlign: 'middle' }}>1</span> para abrir la nota de Bhikkhu Bodhi / MA, o clic en un párrafo para abrir Diccionario Pāli, Bhikkhu Nandisena y Bhikkhu Bodhi.</>
                        : t(lang, 'translateTip')}
                    </div>
                  </div>

                  {/* MODE A: SPANISH (FULL VERBATIM WITH INLINE POP-UP NOTES & PERSONAL HIGHLIGHTS) */}
                  {!suttaTranslatorOpen && readingLang === 'es' && activeSutta.blocks.map((blk, i) => {
                    if (blk.type === 'subhead') return <div key={i} className="sutta-subhead">{blk.text}</div>;
                    const labelStr = String(blk.label);
                    const domId = `sutta-p-${activeSutta.num}-${labelStr}`;
                    const isSpeaking = speakingItemId === domId;
                    const pHls = highlightsByPara[`${activeSutta.num}:${labelStr}:es`] || [];
                    const pNotes = notesByPara[`${activeSutta.num}:${labelStr}`] || [];
                    const isBm = bookmarkedParas.has(`${activeSutta.num}:${labelStr}`);
                    const compKey = `${activeSutta.num}:${labelStr}:es`;
                    const hasMarks = isBm || pHls.length > 0 || pNotes.length > 0;
                    const isJumpFlash = jumpFlashKey === `${activeSutta.num}:${labelStr}`;
                    return (
                      <div
                        key={i}
                        id={domId}
                        className={`sutta-para ${isSpeaking ? 'speaking' : ''} ${inspectorSelection?.mn === activeSutta.num && inspectorSelection?.label === blk.label ? 'selected' : ''} ${isBm ? 'bookmarked' : ''} ${hasMarks ? 'has-user-marks' : ''} ${isJumpFlash ? 'jump-flash' : ''}`}
                        style={{ fontSize: `${15.8 * fontScale}px` }}
                        onMouseUp={() => handleParaMouseUp(activeSutta.num, blk, 'es')}
                        onClick={() => inspectParagraph(activeSutta.num, blk)}
                      >
                        {renderParaActions(activeSutta.num, blk, 'es')}
                        <span className="pnum">{blk.label}.</span>
                        {showInlineNotes && renderInlineVideoCue(activeSutta.num, labelStr)}
                        <RichParagraphText
                          text={blk.text}
                          richText={blk.richText}
                          mn={activeSutta.num}
                          showInlineNotes={showInlineNotes}
                          showHighlights={showMyMarks}
                          highlights={pHls}
                          glossaryMap={glossaryMap}
                          onClickNote={(mn, nNum, ev) => handleOpenNotePopup(mn, nNum, blk, ev)}
                          onClickGlossary={handleOpenGlossaryPopup}
                          onClickHighlight={handleOpenHighlightPopup}
                        />
                        {showMyMarks && (
                          <ParagraphMarginNotes
                            mn={activeSutta.num}
                            label={labelStr}
                            suttaTitle={`MN ${activeSutta.num} · ${activeSutta.pali}`}
                            notes={pNotes}
                            highlightNotes={pHls.filter((h) => h.note)}
                            composerOpen={openNoteComposerKey === compKey}
                            lang={lang}
                            onCloseComposer={() => setOpenNoteComposerKey(null)}
                            onAddNote={handleAddPersonalNote}
                            onUpdateNote={handleUpdatePersonalNote}
                            onDeleteNote={handleDeletePersonalNote}
                            onClickHighlight={handleOpenHighlightPopup}
                          />
                        )}
                      </div>
                    );
                  })}

                  {/* MODE B: ENGLISH FULL TEXT (BHIKKHU SUJATO · CC0 · 100% OFFLINE + PERSONAL HIGHLIGHTS) */}
                  {!suttaTranslatorOpen && readingLang === 'en' && (
                    enLoading || !activeEnSutta ? (
                      <div className="card-soft" style={{ textAlign: 'center', padding: 28 }}>{t(lang, 'loadingEn')}</div>
                    ) : (
                      <div>
                        {activeEnSutta.sections.map((sec) => {
                          const labelStr = String(sec.sec);
                          const domId = `sutta-en-${activeSutta.num}-${labelStr}`;
                          const isSpeaking = speakingItemId === domId;
                          const secNotes = (sec.notes || []).map((ni) => activeEnSutta.notes[ni - 1]).filter(Boolean);
                          const blkObj = { label: labelStr, nums: [sec.sec], text: sec.en };
                          const pHls = highlightsByPara[`${activeSutta.num}:${labelStr}:en`] || [];
                          const pNotes = notesByPara[`${activeSutta.num}:${labelStr}`] || [];
                          const isBm = bookmarkedParas.has(`${activeSutta.num}:${labelStr}`);
                          const compKey = `${activeSutta.num}:${labelStr}:en`;
                          const hasMarks = isBm || pHls.length > 0 || pNotes.length > 0;
                          const isJumpFlash = jumpFlashKey === `${activeSutta.num}:${labelStr}`;
                          return (
                            <div
                              key={sec.sec}
                              id={domId}
                              className={`sutta-para ${isSpeaking ? 'speaking' : ''} ${isBm ? 'bookmarked' : ''} ${hasMarks ? 'has-user-marks' : ''} ${isJumpFlash ? 'jump-flash' : ''}`}
                              style={{ fontSize: `${15.8 * fontScale}px` }}
                              onMouseUp={() => handleParaMouseUp(activeSutta.num, blkObj, 'en')}
                              onClick={() => inspectParagraph(activeSutta.num, blkObj)}
                            >
                              {renderParaActions(activeSutta.num, blkObj, 'en')}
                              <span className="pnum">{sec.sec}.</span>
                              {showInlineNotes && renderInlineVideoCue(activeSutta.num, labelStr)}
                              <RichParagraphText
                                text={sec.en}
                                mn={activeSutta.num}
                                showInlineNotes={false}
                                showHighlights={showMyMarks}
                                highlights={pHls}
                                onClickHighlight={handleOpenHighlightPopup}
                              />
                              {showInlineNotes && secNotes.length > 0 && (
                                <div style={{ marginTop: 8, padding: '8px 11px', borderRadius: 8, background: 'var(--bg-amber)', borderLeft: '3px solid var(--gold)', fontSize: 12.2, fontFamily: 'var(--font-sans)', lineHeight: 1.5, color: 'var(--ink-muted)' }}>
                                  {secNotes.map((sn) => (
                                    <div key={sn.num} style={{ marginBottom: 4 }}>
                                      <strong style={{ color: 'var(--gold)' }}>[Sujato n.{sn.num}]</strong> {renderSujatoNoteText(sn.text)}
                                    </div>
                                  ))}
                                </div>
                              )}
                              {showMyMarks && (
                                <ParagraphMarginNotes
                                  mn={activeSutta.num}
                                  label={labelStr}
                                  suttaTitle={`MN ${activeSutta.num} · ${activeSutta.pali}`}
                                  notes={pNotes}
                                  highlightNotes={pHls.filter((h) => h.note)}
                                  composerOpen={openNoteComposerKey === compKey}
                                  lang={lang}
                                  onCloseComposer={() => setOpenNoteComposerKey(null)}
                                  onAddNote={handleAddPersonalNote}
                                  onUpdateNote={handleUpdatePersonalNote}
                                  onDeleteNote={handleDeletePersonalNote}
                                  onClickHighlight={handleOpenHighlightPopup}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )
                  )}

                  {/* MODE B2: PORTUGUESE (PT-BR) & TRADITIONAL CHINESE (中文) NATIVE OFFLINE READER */}
                  {!suttaTranslatorOpen && (readingLang === 'pt' || readingLang === 'zh') && (() => {
                    const isZh = readingLang === 'zh';
                    const corpusObj = isZh ? zhCorpus : ptCorpus;
                    const cachedSecs = loadCachedSuttaTranslation(activeSutta.num, isZh ? 'zh-tw' : 'pt');
                    const corpusSecs = corpusObj?.[String(activeSutta.num)]?.sections || {};
                    const mergedSecs = { ...cachedSecs, ...corpusSecs };
                    const esParas = activeSutta.blocks.filter((b) => b.type === 'para');
                    const enSecs = activeEnSutta?.sections || [];
                    const rowSource = enSecs.length > 0
                      ? enSecs.map((enSec, idx) => ({
                          labelStr: String(enSec.sec ?? idx + 1),
                          nums: [Number(enSec.sec) || idx + 1],
                          fallbackSrc: enSec.en || enSec.pali || ''
                        }))
                      : esParas.map((esBlk, idx) => ({
                          labelStr: String(esBlk.label ?? idx + 1),
                          nums: esBlk.nums || [idx + 1],
                          fallbackSrc: esBlk.text || ''
                        }));
                    const totalSecs = rowSource.length;
                    const doneSecs = rowSource.filter((r) => Boolean(mergedSecs[r.labelStr])).length;
                    const langLabel = isZh ? '繁體中文 (Chino Tradicional)' : 'Português (PT-BR)';

                    if (doneSecs === 0) {
                      return (
                        <div className="card" style={{ textAlign: 'center', padding: 28 }}>
                          <Languages size={26} color="var(--gold)" style={{ marginBottom: 8 }} />
                          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, margin: '0 0 6px' }}>
                            MN {activeSutta.num} aún no está generado en {langLabel}
                          </h3>
                          <p style={{ margin: '0 auto 14px', maxWidth: 520, fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.56 }}>
                            Podés traducir <strong>solo este sutta ahora</strong> o lanzar el <strong>generador automático de los 152 suttas</strong> con nuestro Traductor Local Calibrado (Pāli raíz + 203 términos Pāli↔Sánscrito + guía cultural). Quedará guardado 100% offline.
                          </p>
                          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <button
                              className="btn btn-primary"
                              onClick={() => {
                                setSuttaTranslatorInitLang(isZh ? 'zh-tw' : 'pt');
                                setSuttaTranslatorOpen(true);
                              }}
                            >
                              <Sparkles size={14} /> Traducir MN {activeSutta.num} ahora → {isZh ? '中文' : 'PT'}
                            </button>
                            <button
                              className="btn"
                              onClick={() => setCorpusBatchModal({ open: true, lang: isZh ? 'zh' : 'pt' })}
                            >
                              <Languages size={14} /> Generar los 152 Suttas en {isZh ? '中文' : 'Português'}
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div>
                        {doneSecs < totalSecs && (
                          <div className="card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14, padding: '9px 14px' }}>
                            <span style={{ fontSize: 12.4, color: 'var(--ink-muted)' }}>
                              Mostrando <strong>{doneSecs} de {totalSecs} párrafos</strong> traducidos en {langLabel}.
                            </span>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="btn btn-primary"
                                style={{ padding: '4px 10px', fontSize: 11.6 }}
                                onClick={() => {
                                  setSuttaTranslatorInitLang(isZh ? 'zh-tw' : 'pt');
                                  setSuttaTranslatorOpen(true);
                                }}
                              >
                                Completar MN {activeSutta.num}
                              </button>
                              <button
                                className="btn"
                                style={{ padding: '4px 10px', fontSize: 11.6 }}
                                onClick={() => setCorpusBatchModal({ open: true, lang: isZh ? 'zh' : 'pt' })}
                              >
                                Generar 152 Suttas
                              </button>
                            </div>
                          </div>
                        )}
                        {rowSource.map((row) => {
                          const { labelStr, nums, fallbackSrc } = row;
                          const txt = mergedSecs[labelStr];
                          if (!txt) return null;
                          const blkObj = { label: labelStr, nums, text: txt };
                          const pHls = highlightsByPara[`${activeSutta.num}:${labelStr}:${readingLang}`] || [];
                          const pNotes = notesByPara[`${activeSutta.num}:${labelStr}`] || [];
                          const isBm = bookmarkedParas.has(`${activeSutta.num}:${labelStr}`);
                          const compKey = `${activeSutta.num}:${labelStr}:${readingLang}`;
                          const domId = `sutta-${readingLang}-${activeSutta.num}-${labelStr}`;
                          return (
                            <div
                              key={labelStr}
                              id={domId}
                              className={`sutta-para ${speakingItemId === domId ? 'speaking' : ''} ${isBm ? 'bookmarked' : ''} ${isBm || pHls.length || pNotes.length ? 'has-user-marks' : ''}`}
                              style={{ fontSize: `${15.8 * fontScale}px` }}
                              onMouseUp={() => handleParaMouseUp(activeSutta.num, blkObj, readingLang)}
                              onClick={() => inspectParagraph(activeSutta.num, { label: labelStr, nums: blkObj.nums, text: fallbackSrc || txt })}
                            >
                              {renderParaActions(activeSutta.num, blkObj, readingLang)}
                              <span className="pnum">{labelStr}.</span>
                              {showInlineNotes && renderInlineVideoCue(activeSutta.num, labelStr)}
                              <RichParagraphText
                                text={txt}
                                mn={activeSutta.num}
                                showInlineNotes={false}
                                showHighlights={showMyMarks}
                                highlights={pHls}
                                onClickHighlight={handleOpenHighlightPopup}
                              />
                              {showMyMarks && (
                                <ParagraphMarginNotes
                                  mn={activeSutta.num}
                                  label={labelStr}
                                  suttaTitle={`MN ${activeSutta.num} · ${activeSutta.pali}`}
                                  notes={pNotes}
                                  highlightNotes={pHls.filter((h) => h.note)}
                                  composerOpen={openNoteComposerKey === compKey}
                                  lang={lang}
                                  onCloseComposer={() => setOpenNoteComposerKey(null)}
                                  onAddNote={handleAddPersonalNote}
                                  onUpdateNote={handleUpdatePersonalNote}
                                  onDeleteNote={handleDeletePersonalNote}
                                  onClickHighlight={handleOpenHighlightPopup}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {/* MODE C: PARALLEL COMPARATIVE TRANSLATION VIEW (ES + EN + OPTIONAL ROOT PĀLI + PERSONAL HIGHLIGHTS) */}
                  {!suttaTranslatorOpen && readingLang === 'parallel' && (
                    enLoading || !activeEnSutta ? (
                      <div className="card-soft" style={{ textAlign: 'center', padding: 28 }}>{t(lang, 'loadingEn')}</div>
                    ) : (
                      <div className="parallel-list">
                        {(() => {
                          const esParas = activeSutta.blocks.filter((b) => b.type === 'para');
                          const enSecs = activeEnSutta.sections || [];
                          const maxLen = Math.max(esParas.length, enSecs.length);
                          return Array.from({ length: maxLen }, (_, idx) => {
                            const esBlk = esParas[idx];
                            const enSec = enSecs[idx];
                            const secLabel = esBlk?.label || String(enSec?.sec || idx + 1);
                            const enLabel = String(enSec?.sec || idx + 1);
                            const refText = esBlk?.text || enSec?.en || '';
                            const refNums = esBlk?.nums || (enSec ? [enSec.sec] : [idx + 1]);
                            const esHls = esBlk ? (highlightsByPara[`${activeSutta.num}:${esBlk.label}:es`] || []) : [];
                            const enHls = enSec ? (highlightsByPara[`${activeSutta.num}:${enLabel}:en`] || []) : [];
                            const isJumpFlash = jumpFlashKey === `${activeSutta.num}:${secLabel}` || jumpFlashKey === `${activeSutta.num}:${enLabel}`;
                            return (
                              <div
                                key={idx}
                                id={`sutta-par-${activeSutta.num}-${secLabel}`}
                                className={`parallel-card ${isJumpFlash ? 'jump-flash' : ''}`}
                                onClick={() => inspectParagraph(activeSutta.num, { label: secLabel, nums: refNums, text: refText })}
                              >
                                {showParallelPali && enSec?.pali && (
                                  <div className="parallel-pali-row">
                                    <span className="badge-mn" style={{ fontSize: 10, marginRight: 6 }}>PĀLI §{enSec.sec}</span>
                                    <span>{enSec.pali}</span>
                                  </div>
                                )}
                                <div className="parallel-cols" style={{ fontSize: `${14.6 * fontScale}px` }}>
                                  <div
                                    className="parallel-col"
                                    onMouseUp={() => esBlk && handleParaMouseUp(activeSutta.num, esBlk, 'es')}
                                  >
                                    <div className="parallel-col-head">
                                      ESPAÑOL · §{esBlk?.label || '—'}{' '}
                                      {esBlk && showInlineNotes && renderInlineVideoCue(activeSutta.num, String(esBlk.label))}
                                    </div>
                                    {esBlk ? (
                                      <RichParagraphText
                                        text={esBlk.text}
                                        richText={esBlk.richText}
                                        mn={activeSutta.num}
                                        showInlineNotes={showInlineNotes}
                                        showHighlights={showMyMarks}
                                        highlights={esHls}
                                        glossaryMap={glossaryMap}
                                        onClickNote={(mn, nNum, ev) => handleOpenNotePopup(mn, nNum, esBlk, ev)}
                                        onClickGlossary={handleOpenGlossaryPopup}
                                        onClickHighlight={handleOpenHighlightPopup}
                                      />
                                    ) : (
                                      <span style={{ color: 'var(--ink-subtle)', fontSize: 12 }}>—</span>
                                    )}
                                  </div>
                                  <div
                                    className="parallel-col"
                                    onMouseUp={() => enSec && handleParaMouseUp(activeSutta.num, { label: enLabel, nums: [enSec.sec], text: enSec.en }, 'en')}
                                  >
                                    <div className="parallel-col-head">ENGLISH (BHIKKHU SUJATO) · §{enSec?.sec || '—'}</div>
                                    {enSec?.en ? (
                                      <RichParagraphText
                                        text={enSec.en}
                                        mn={activeSutta.num}
                                        showInlineNotes={false}
                                        showHighlights={showMyMarks}
                                        highlights={enHls}
                                        onClickHighlight={handleOpenHighlightPopup}
                                      />
                                    ) : (
                                      <span style={{ color: 'var(--ink-subtle)', fontSize: 12 }}>—</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    )
                  )}

                  {/* MODE D: OPTIONAL COLLAPSIBLE LOCAL TRANSLATOR (OPENED ON DEMAND FOR ANY OF 15 LANGUAGES) */}
                  {suttaTranslatorOpen && (
                    <SuttaLocalTranslatorView
                      sutta={activeSutta}
                      enSutta={activeEnSutta}
                      enLoading={enLoading}
                      refDb={translationRefDb}
                      refDbLoading={translationRefLoading}
                      fontScale={fontScale}
                      initialOriginal={readingLang === 'en' ? 'en' : readingLang === 'es' ? 'es' : lang === 'es' ? 'es' : 'en'}
                      initialTargetLang={suttaTranslatorInitLang}
                      onCorpusUpdated={handleSingleSuttaCorpusSync}
                      onOpenBatchModal={(lk) => setCorpusBatchModal({ open: true, lang: lk })}
                      onOpenLab={(mnNum) => {
                        setTranslateLabSuttaNum(mnNum);
                        setView('translate');
                      }}
                      onClose={() => setSuttaTranslatorOpen(false)}
                      onInspectParagraph={inspectParagraph}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= VIEW 5: INTERACTIVE ATLAS ================= */}
          {view === 'atlas' && (
            <AtlasView
              places={placesData}
              suttasById={suttasById}
              initialPlaceId={atlasPlaceId}
              onOpenSutta={openSutta}
              hasModernIllustration={true}
            />
          )}

          {/* ================= VIEW 6: PAINTED ILLUSTRATIONS GALLERY ================= */}
          {view === 'gallery' && (
            <IllustrationsView lang={lang} onOpenSutta={openSutta} onOpenChapter={openChapter} />
          )}

          {/* ================= VIEW 7: GLOSSARY ================= */}
          {view === 'glossary' && (
            <GlossaryView
              lang={lang}
              glossary={glossaryData}
              refDb={translationRefDb}
              onSearchTerm={triggerSearch}
              onOpenSutta={openSutta}
              onOpenTranslateLab={() => setView('translate')}
            />
          )}

          {/* ================= VIEW 7B: MULTILINGUAL TRANSLATION LAB ================= */}
          {view === 'translate' && (
            <TranslationLabView
              suttasData={suttasData}
              enSuttasData={enSuttasMap}
              refDb={translationRefDb}
              refDbLoading={translationRefLoading || enLoading}
              initialSuttaNum={translateLabSuttaNum}
              onOpenSutta={openSutta}
              onOpenCorpusBatch={(lk) => setCorpusBatchModal({ open: true, lang: lk || 'pt' })}
            />
          )}

          {/* ================= VIEW 8: MY STUDY (PERSONAL BOOK NOTEBOOK + FIREBASE SYNC) ================= */}
          {view === 'study' && (
            <StudyCloudView
              user={firebaseUser}
              activeUserName={activeUserName}
              highlights={highlights}
              favorites={favorites}
              personalNotes={personalNotes}
              suttasData={suttasData}
              appVersion={updaterInfo.appVersion}
              lang={lang}
              onOpenSutta={openSutta}
              onOpenChapter={openChapter}
              onRemoveFavorite={handleRemoveFavorite}
              onAddPersonalNote={handleAddPersonalNote}
              onUpdatePersonalNote={handleUpdatePersonalNote}
              onDeletePersonalNote={handleDeletePersonalNote}
              onUpdateHighlight={handleUpdateHighlight}
              onDeleteHighlight={handleDeleteHighlight}
              onRenameProfile={handleRenameUserProfile}
              onSwitchProfile={handleSwitchUserProfile}
            />
          )}

          {/* ================= VIEW 9: INFO & USAGE GUIDE (i) ================= */}
          {view === 'info' && (
            <InfoGuideView
              lang={lang}
              appVersion={updaterInfo.appVersion}
              datasetCounts={datasetCounts}
              refDb={translationRefDb}
              onNavigate={setView}
              onTrySearch={triggerSearch}
              onOpenSutta={openSutta}
              onOpenWhatsNew={() => {
                setWhatsNewContentSummary(null);
                setWhatsNewOpen(true);
              }}
              onOpenUpdates={() => setUpdateModalOpen(true)}
            />
          )}

          {/* ================= RIGHT SCHOLARLY INSPECTOR ================= */}
          {inspectorSelection && (
            <PhraseInspector
              selection={inspectorSelection}
              notesBySutta={notesData}
              glossary={glossaryData}
              chapters={chaptersData}
              paraChapters={paraChaptersData}
              placesById={placesById}
              bodhiMedia={bodhiMedia}
              lang={lang}
              onClose={() => setInspectorSelection(null)}
              onOpenSutta={openSutta}
              onOpenChapter={openChapter}
              onOpenPlace={openPlace}
              onSearchTerm={triggerSearch}
              onOpenMediaLecture={(sess) => setMediaSession(sess)}
            />
          )}
        </div>

        {/* Bottom Audio Narration Dock */}
        <AudioReaderBar
          title={audioSession.title}
          items={audioSession.items}
          activeIndex={audioIndex}
          onActiveIndexChange={handleAudioIndexChange}
          isOpen={audioOpen && audioSession.items.length > 0}
          onClose={() => setAudioOpen(false)}
          speechLang={activeAudioLang}
        />
      </div>

      {/* ================= FLOATING INLINE COMMENT / GLOSSARY POP-UP ================= */}
      {popup && (
        <>
          <div className="comment-popup-backdrop" onClick={() => setPopup(null)} />
          <div className="comment-popup" style={{ left: popup.x, top: popup.y }}>
            {popup.kind === 'note' ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="badge-mn">MN {popup.mn} · Nota {popup.note.num}</span>
                    {popup.note.sources.map((src) => (
                      <span key={src} className="badge-gold" style={{ fontSize: 10 }}>{src}</span>
                    ))}
                  </div>
                  <button className="btn btn-ghost" style={{ padding: 3 }} onClick={() => setPopup(null)}>
                    <X size={15} />
                  </button>
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--ink)', marginBottom: 12 }}>
                  {popup.note.text}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                  <span style={{ fontSize: 11, color: 'var(--ink-subtle)' }}>Fuente: Ed. Bhikkhu Bodhi / MA</span>
                  <button
                    className="btn btn-primary"
                    style={{ padding: '4px 10px', fontSize: 11.5 }}
                    onClick={() => {
                      if (popup.paraBlk) inspectParagraph(popup.mn, popup.paraBlk);
                      setPopup(null);
                    }}
                  >
                    <Sparkles size={12} /> Abrir Pāli + Sujato + Maestros
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                    <span className="badge-mn">Glosario Pāli–Español</span>
                    {popup.entry.sanskrit && (
                      <span className="badge-gold" style={{ fontSize: 10 }}>Skt: {popup.entry.sanskrit}</span>
                    )}
                  </div>
                  <button className="btn btn-ghost" style={{ padding: 3 }} onClick={() => setPopup(null)}>
                    <X size={15} />
                  </button>
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 700, color: 'var(--accent)', marginBottom: 4 }}>
                  {popup.entry.term}
                </div>
                <div style={{ fontSize: 13.4, lineHeight: 1.52, color: 'var(--ink)', marginBottom: 8 }}>
                  {popup.entry.def}
                </div>
                {popup.entry.translations && (
                  <div style={{ fontSize: 11.6, color: 'var(--ink-muted)', background: 'var(--bg-soft)', padding: '6px 8px', borderRadius: 7, marginBottom: 8, lineHeight: 1.45 }}>
                    {popup.entry.translations.es?.nandisena && (
                      <div><strong>Nandisena:</strong> {popup.entry.translations.es.nandisena}</div>
                    )}
                    {popup.entry.translations.en?.bodhi && (
                      <div><strong>Bodhi (EN):</strong> {popup.entry.translations.en.bodhi}</div>
                    )}
                    {popup.entry.translations.zh?.trad && (
                      <div><strong>Chino:</strong> {popup.entry.translations.zh.trad} {popup.entry.translations.zh.pinyin ? `(${popup.entry.translations.zh.pinyin})` : ''}</div>
                    )}
                  </div>
                )}
                {popup.entry.trap && (
                  <div style={{ fontSize: 11.5, color: '#92400e', background: 'rgba(180,83,9,0.08)', padding: '6px 8px', borderRadius: 7, marginBottom: 8, lineHeight: 1.42 }}>
                    <strong>⚠ Cuidado:</strong> {popup.entry.trap.replace(/\*\*/g, '').replace(/\*/g, '')}
                  </div>
                )}
                {popup.entry.examples?.[0] && (
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', borderLeft: '2px solid var(--gold)', paddingLeft: 8, marginBottom: 10, lineHeight: 1.42 }}>
                    <strong>MN {popup.entry.examples[0].mn}{popup.entry.examples[0].sec ? `.§${popup.entry.examples[0].sec}` : ''}:</strong> «{popup.entry.examples[0].es}»
                  </div>
                )}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1, justifyContent: 'center', fontSize: 11.8 }}
                    onClick={() => triggerSearch(popup.entry.term.split('/')[0].trim())}
                  >
                    <Search size={12} /> Buscar pasajes
                  </button>
                  <button
                    className="btn"
                    style={{ fontSize: 11.8 }}
                    onClick={() => {
                      setPopup(null);
                      setView('glossary');
                    }}
                  >
                    Ver Glosario
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
      {/* ================= FLOATING SELECTION HIGHLIGHTER BAR & LOCAL STUDY ENGINE ================= */}
      <SelectionHighlighterBar
        selectionBar={selectionBar}
        lang={lang}
        onHighlight={handleCreateHighlightFromSelection}
        onStudyAction={(mode) => {
          if (!selectionBar) return;
          setSelectionStudyPopup({ ...selectionBar, mode });
          window.getSelection()?.removeAllRanges();
          setSelectionBar(null);
        }}
        onInspect={() => {
          if (!selectionBar) return;
          inspectParagraph(selectionBar.mn, selectionBar.blk, true, selectionBar.quote);
          window.getSelection()?.removeAllRanges();
          setSelectionBar(null);
        }}
        onClose={() => {
          window.getSelection()?.removeAllRanges();
          setSelectionBar(null);
        }}
      />

      <SelectionStudyPopup
        studyPopup={selectionStudyPopup}
        sutta={selectionStudyPopup ? suttasById[selectionStudyPopup.mn] : activeSutta}
        enSutta={selectionStudyPopup ? enSuttasMap?.[String(selectionStudyPopup.mn)] : activeEnSutta}
        ptSutta={selectionStudyPopup ? ptCorpus?.[String(selectionStudyPopup.mn)] : null}
        zhSutta={selectionStudyPopup ? zhCorpus?.[String(selectionStudyPopup.mn)] : null}
        notesBySutta={notesData}
        glossaryData={glossaryData}
        refDb={translationRefDb}
        paraIndex={paraIndex}
        onClose={() => setSelectionStudyPopup(null)}
        onOpenSutta={openSutta}
        onSearchTerm={triggerSearch}
      />

      <CorpusBatchModal
        isOpen={corpusBatchModal.open}
        initialLang={corpusBatchModal.lang}
        suttasData={suttasData}
        enSuttasMap={enSuttasMap}
        refDb={translationRefDb}
        ptCorpus={ptCorpus}
        zhCorpus={zhCorpus}
        onUpdateCorpus={handleUpdateTranslatedCorpus}
        onClose={() => setCorpusBatchModal((m) => ({ ...m, open: false }))}
      />

      <HighlightEditorPopup
        popup={highlightPopup}
        lang={lang}
        onUpdate={(hlId, patch) => {
          handleUpdateHighlight(hlId, patch);
          setHighlightPopup((prev) => (prev && prev.hl?.id === hlId ? { ...prev, hl: { ...prev.hl, ...patch } } : prev));
        }}
        onDelete={handleDeleteHighlight}
        onClose={() => setHighlightPopup(null)}
      />

      {/* ================= OPTION 1 DHAMMACAKKA SPLASH SCREEN ================= */}
      <SplashScreen
        visible={showSplash}
        version={updaterInfo.appVersion}
        statusText={splashStatus}
        onFinish={() => setShowSplash(false)}
      />

      {/* ================= UPDATES & EXTERNAL DB MODAL ================= */}
      <UpdateModal
        isOpen={updateModalOpen}
        onClose={() => setUpdateModalOpen(false)}
        updaterInfo={updaterInfo}
        checkResult={updateCheck}
        checking={checkingUpdates}
        applyingContent={applyingContent}
        downloadProgress={downloadProgress}
        statusMsg={updateStatusMsg}
        datasetCounts={datasetCounts}
        onCheckNow={handleCheckUpdatesNow}
        onApplyContent={handleApplyContentUpdate}
        onDownloadApp={handleDownloadAppUpdate}
        onQuitAndInstall={handleQuitAndInstall}
        onClearContentCache={handleClearContentCache}
        onSaveManifestUrl={handleSaveManifestUrl}
        onReplaySplash={() => {
          setSplashStatus('Enciclopedia al día');
          setShowSplash(true);
        }}
        onSimulateBanner={() => setPreviewBanner(true)}
        onOpenWhatsNew={() => {
          setWhatsNewContentSummary(null);
          setWhatsNewOpen(true);
        }}
      />

      {/* ================= BHIKKHU BODHI VIDEO / AUDIO LECTURE POP-UP ================= */}
      <MediaLectureModal
        session={mediaSession}
        lang={lang}
        onClose={() => setMediaSession(null)}
      />

      {/* ================= FIRST-TIME PASSWORDLESS USER PROFILE ONBOARDING ================= */}
      <UserOnboardingModal
        isOpen={onboardingOpen}
        lang={lang}
        onChangeLang={switchAppLanguage}
        onCreateProfile={handleCreateUserProfile}
        onSignedInExisting={(u) => {
          const name = u?.displayName || (u?.email ? u.email.split('@')[0] : 'Estudiante');
          const prof = { name, uid: u?.uid || null, createdAt: Date.now() };
          setUserProfile(prof);
          try { localStorage.setItem('mn_user_profile_v1', JSON.stringify(prof)); } catch (_) {}
          setOnboardingOpen(false);
        }}
      />

      {/* ================= WHAT'S NEW POST-UPDATE POP-UP ================= */}
      <WhatsNewModal
        isOpen={whatsNewOpen}
        onClose={handleCloseWhatsNew}
        appVersion={updaterInfo.appVersion}
        contentUpdateSummary={whatsNewContentSummary}
        lang={lang}
        onChangeLang={switchAppLanguage}
        onQuickAction={(act) => {
          if (act?.type === 'view' && act.view) setView(act.view);
        }}
      />
    </div>
  );
}
