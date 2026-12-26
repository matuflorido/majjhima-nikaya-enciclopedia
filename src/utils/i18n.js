// Multilingual UI dictionary (Base: English 'en', plus Spanish 'es', Portuguese 'pt', Traditional Chinese 'zh')
// + full 4-language metadata for the 19 thematic chapters, 4 pillars, 9 doctrinal axes, quick topics & glossary helper.

export const SUPPORTED_UI_LANGS = [
  { code: 'en', short: 'EN', label: 'English (Base)' },
  { code: 'es', short: 'ES', label: 'Español' },
  { code: 'pt', short: 'PT', label: 'Português' },
  { code: 'zh', short: '中文', label: '繁體中文' }
];

export function detectSystemLocaleLang() {
  try {
    const candidates = [];
    if (Array.isArray(navigator?.languages)) candidates.push(...navigator.languages);
    if (navigator?.language) candidates.push(navigator.language);
    const intlLocale = Intl?.DateTimeFormat?.().resolvedOptions?.().locale;
    if (intlLocale) candidates.push(intlLocale);

    for (const raw of candidates) {
      const code = String(raw || '').toLowerCase();
      if (code.startsWith('es')) return 'es';
      if (code.startsWith('pt')) return 'pt';
      if (code.startsWith('zh')) return 'zh';
      if (code.startsWith('en')) return 'en';
    }
  } catch (_) {}
  return 'en'; // English is the canonical base fallback for other locales
}

export function detectDefaultAppLang() {
  try {
    const isManual = localStorage.getItem('mn_lang_manual') === '1';
    const saved = localStorage.getItem('mn_lang');
    if (isManual && saved && ['en', 'es', 'pt', 'zh'].includes(saved)) return saved;
  } catch (_) {}
  return detectSystemLocaleLang();
}

export const UI_TEXT = {
  en: {
    brandSub: 'Theravāda Encyclopedia',
    navHome: 'Home',
    navSearch: 'Guided Search',
    navSearchBadge: 'Guide',
    navChapters: 'Topics Encyclopedia',
    navLibrary: 'Complete Library',
    navAtlas: 'Historical & Modern Atlas',
    navGallery: 'Similes & Artwork',
    navGlossary: 'Pāli Glossary',
    navTranslate: 'Translation Lab',
    navTranslateBadge: 'LAB',
    navStudy: 'My Study',
    navInfo: 'Info & Guide',
    searchPlaceholder: 'Search topic, sutta, or Pāli term (e.g. anattā, suññatā, impermanence, kamma)…',
    inlineCommentsBtn: 'Inline Notes',
    myMarksBtn: 'My Highlights',
    listenBtn: 'Listen',
    hideVoiceBtn: 'Hide Voice',
    heroKicker: 'Pāli Canon · Sutta Piṭaka · Theravāda Tradition',
    heroTitle: 'Interactive Majjhima Nikāya Encyclopedia',
    heroBody: 'Study or listen to all 152 complete Middle Length Discourses in English (Bhikkhu Sujato, CC0 offline), Spanish (Ñāṇamoli–Bodhi / Romero), Portuguese, Chinese, or Parallel view with Root Pāli — with scholarly commentary pop-ups, enriched 618-term glossary, Bhikkhu Bodhi lectures, and an interactive Historical Atlas.',
    btnGuidedSearch: 'Guided Search',
    btnTopics: '19 Thematic Chapters',
    btnAtlas: 'Historical Atlas',
    btnHowItWorks: 'Usage Guide',
    quickExploreTitle: 'Guided doctrinal exploration (search in English, Spanish, Portuguese, Chinese, or Pāli)',
    similesTitle: 'Painted Illustrations of Great Similes',
    viewAll12: 'View all 12 artworks',
    readModeEn: 'English',
    readModeEs: 'Español',
    readModePt: 'Português',
    readModeZh: '中文',
    readModeParallel: 'Parallel',
    otherLangsBtn: 'Other languages',
    closeTranslatorBtn: 'Close translator',
    sortAxis: 'By Theme',
    sortCanonical: '1–152',
    sortPlace: 'By Place',
    filterPlaceholder: 'Filter MN, Pāli or title…',
    favSave: 'Bookmark',
    favSaved: 'Saved',
    notesPaliBtn: 'Notes / Pāli',
    loadingEn: 'Loading all 152 English & Root Pāli suttas (Bhikkhu Sujato, CC0)…',
    sujatoCredit: 'English translation: Ven. Bhikkhu Sujato (SuttaCentral · CC0 Public Domain · 100% Offline)',
    ptCredit: 'Portuguese (PT-BR): Calibrated Local Translator (Root Pāli + 203 Pāli↔Sanskrit matrix + Beisert/Theravāda reference)',
    zhCredit: 'Traditional Chinese (繁體中文): Calibrated Local Translator (Root Pāli + 203 Pāli↔Sanskrit/Āgama matrix + non-inflected grammar guide)',
    parallelCredit: 'Comparative Translation View: English (Bhikkhu Sujato) ↔ Spanish (Romero / Ñāṇamoli–Bodhi) + Root Pāli (Mahāsaṅgīti)',
    showPaliRow: 'Show Root Pāli',
    translateTip: 'Tip: select any word or phrase to Highlight, Add Note, Dictionary, Explain (local offline), or Translate.',
    selNote: 'Note',
    selDict: 'Dictionary',
    selExplain: 'Explain',
    selTranslate: 'Translate',
    selPali: 'Pāli',
    // Home Hub
    homeFeaturedBadge: 'Illustrated Sutta of the Day',
    homeReadNow: 'Read now →',
    homeContinueTitle: 'Continue Reading & Your Book Marks',
    homeOpenStudy: 'Open My Study',
    homeLastOpened: 'Last opened',
    homeRecent: 'Recent',
    homeStarterKicker: 'New here? Three essential doors to begin',
    homeStarterTitle: 'Recommended First Readings',
    homeFullGuide: 'Full usage guide',
    homeOpenSearch: 'Open full search',
    homeGlanceKicker: 'Everything at a glance',
    homeKeyTopics: 'Key Topics',
    homeAtlasCities: 'Great Cities (Atlas HD)',
    homeGlossaryDay: 'Pāli Terms of the Day',
    homeTodayPrefix: 'Today:',
    homeSuttasWord: 'suttas',
    homeTipWidgets: 'Tip: you can reorder or hide any Home section like widgets.',
    homeCustomizeBtn: 'Customize Home',
    homeCustomizeDone: 'Done',
    homeResetOrder: 'Reset',
    homeHiddenWidgets: 'Hidden widgets:',
    homeEditingTitle: 'Customize Home Widgets:',
    homeEditingHint: 'Drag any block or use ↑ / ↓ and hide/show buttons. Saved automatically.',
    // Glossary
    glossKicker: 'Multilingual Doctrinal Dictionary · Pāli ↔ Sanskrit ↔ 7 Languages',
    glossTitle: 'Expanded Majjhima Nikāya Glossary',
    glossSub: 'Combines the classical vocabulary of all 152 discourses with our 7-language monastic matrix (Bodhi, Nandisena, Ñāṇamoli, Ṭhānissaro, Sujato, Beisert, 莊春江, Wijayaratna, Nyanatiloka), exact Sanskrit cognates, translation traps, and real Majjhima Nikāya citations.',
    glossSearchPh: 'Search in Pāli, Sanskrit (sūtra, dharma, smṛti), EN, ES, PT, or Chinese (涅槃, 念處)…',
    glossOpenLab: 'Open Translation Lab',
    glossTabDict: 'Full Dictionary',
    glossTabFormulas: 'Canonical Stock Formulas',
    glossTabSanskrit: 'Pāli ↔ Sanskrit Bridge',
    glossAll: 'All',
    glossEnriched: 'Full Card · 7 Languages',
    glossCritical: 'Critical Risk',
    glossWithExamples: 'With Sutta Examples',
    glossShowAllCards: 'Show expanded cards',
    glossShowing: 'Showing',
    glossOf: 'of',
    glossTerms: 'terms',
    glossViewCard: '7 languages & examples',
    glossHideCard: 'Hide details',
    glossViewPassages: 'Passages'
  },
  es: {
    brandSub: 'Enciclopedia Theravāda',
    navHome: 'Inicio',
    navSearch: 'Buscador Guiado',
    navSearchBadge: 'Guía',
    navChapters: 'Enciclopedia por Temas',
    navLibrary: 'Biblioteca Completa',
    navAtlas: 'Atlas Histórico / Actual',
    navGallery: 'Ilustraciones y Símiles',
    navGlossary: 'Glosario Pāli',
    navTranslate: 'Laboratorio Traducción',
    navTranslateBadge: 'LAB',
    navStudy: 'Mi Estudio',
    navInfo: 'Información y Guía',
    searchPlaceholder: 'Buscar tema, pregunta o término (ej. no yo, vacuidad, impermanencia, karma)…',
    inlineCommentsBtn: 'Comentarios en texto',
    myMarksBtn: 'Mis subrayados',
    listenBtn: 'Escuchar',
    hideVoiceBtn: 'Ocultar voz',
    heroKicker: 'Canon Pāli · Sutta Piṭaka · Escuela Theravāda',
    heroTitle: 'Enciclopedia Interactiva del Majjhima Nikāya',
    heroBody: 'Estudiá o escuchá en voz alta los 152 suttas completos en Inglés, Español, Portugués, Chino o vista Paralela con Pāli raíz, con notas pop-up de Bhikkhu Bodhi y Buddhaghosa (MA), glosario ampliado de 618 términos, buscador guiado y Atlas interactivo.',
    btnGuidedSearch: 'Buscador Guiado',
    btnTopics: '19 Temas Ordenados',
    btnAtlas: 'Atlas y Rutas',
    btnHowItWorks: 'Guía de uso',
    quickExploreTitle: 'Exploración inteligente guiada (orienta por ángulos doctrinales y rutas de lectura)',
    similesTitle: 'Ilustraciones pintadas de grandes símiles',
    viewAll12: 'Ver las 12 obras',
    readModeEn: 'English',
    readModeEs: 'Español',
    readModePt: 'Português',
    readModeZh: '中文',
    readModeParallel: 'Paralelo',
    otherLangsBtn: 'Otros idiomas',
    closeTranslatorBtn: 'Cerrar traductor',
    sortAxis: 'Por Tema',
    sortCanonical: '1–152',
    sortPlace: 'Por Lugar',
    filterPlaceholder: 'Filtrar MN, título o tema…',
    favSave: 'Favorito',
    favSaved: 'Guardado',
    notesPaliBtn: 'Notas / Pāli',
    loadingEn: 'Cargando los 152 suttas en inglés y Pāli raíz (Bhikkhu Sujato, CC0)…',
    sujatoCredit: 'Traducción al inglés: Ven. Bhikkhu Sujato (SuttaCentral · CC0 Dominio Público · 100% Offline)',
    ptCredit: 'Portugués (PT-BR): Traductor Local Calibrado (Pāli raíz + matriz 203 términos Pāli↔Sánscrito + referencia Beisert)',
    zhCredit: 'Chino Tradicional (繁體中文): Traductor Local Calibrado (Pāli raíz + puente Pāli↔Sánscrito/Āgama + guía sin conjugación verbal)',
    parallelCredit: 'Vista Comparativa de Traducción: Español (Romero / Ñāṇamoli–Bodhi) ↔ English (Bhikkhu Sujato) + Pāli (Mahāsaṅgīti)',
    showPaliRow: 'Mostrar Pāli raíz',
    translateTip: 'Tip: seleccioná cualquier frase para Subrayar, dejar Nota, buscar en el Diccionario, Explicar (motor local) o Traducir.',
    selNote: 'Nota',
    selDict: 'Diccionario',
    selExplain: 'Explicar',
    selTranslate: 'Traducir',
    selPali: 'Pāli',
    // Home Hub
    homeFeaturedBadge: 'Sutta Ilustrado del Día',
    homeReadNow: 'Leer ahora →',
    homeContinueTitle: 'Continuar tu lectura y Tu Libro Propio',
    homeOpenStudy: 'Ir a Mi Estudio',
    homeLastOpened: 'Último leído',
    homeRecent: 'Reciente',
    homeStarterKicker: '¿Recién arrancás? Tres puertas esenciales para empezar',
    homeStarterTitle: 'Recorrido sugerido para comenzar',
    homeFullGuide: 'Ver guía completa',
    homeOpenSearch: 'Abrir buscador avanzado',
    homeGlanceKicker: 'Un vistazo a toda la Enciclopedia',
    homeKeyTopics: 'Temas Esenciales',
    homeAtlasCities: 'Ciudades del Atlas HD',
    homeGlossaryDay: 'Glosario Pāli del Día',
    homeTodayPrefix: 'Hoy:',
    homeSuttasWord: 'suttas',
    homeTipWidgets: 'Podés ordenar o ocultar cada bloque de esta portada a tu gusto como widgets.',
    homeCustomizeBtn: 'Ordenar widgets',
    homeCustomizeDone: 'Listo',
    homeResetOrder: 'Restablecer',
    homeHiddenWidgets: 'Bloques ocultos:',
    homeEditingTitle: 'Ordenar bloques del Inicio:',
    homeEditingHint: 'Arrastrá cualquier bloque o usá las flechas ↑ / ↓ y el ojo para ocultar o mostrar. Se guarda automáticamente.',
    // Glossary
    glossKicker: 'Diccionario Doctrinal Multilingüe · Pāli ↔ Sánscrito ↔ 7 Idiomas',
    glossTitle: 'Glosario Ampliado del Majjhima Nikāya',
    glossSub: 'Unifica el vocabulario clásico de los 152 suttas con la matriz de maestros Theravāda en 7 idiomas (Nandisena, Bodhi, Ñāṇamoli, Ṭhānissaro, Sujato, Beisert, 莊春江, Wijayaratna, Nyanatiloka), cognados exactos en Sánscrito, alertas de trampas y ejemplos reales del MN.',
    glossSearchPh: 'Buscar en Pāli, Sánscrito (sūtra, dharma, smṛti), ES, EN, PT o Chino (涅槃, 念處)…',
    glossOpenLab: 'Abrir Laboratorio Traductor',
    glossTabDict: 'Diccionario Completo',
    glossTabFormulas: 'Fórmulas Canónicas Fijas',
    glossTabSanskrit: 'Puente Pāli ↔ Sánscrito',
    glossAll: 'Todos',
    glossEnriched: 'Ficha Completa · 7 Idiomas',
    glossCritical: 'Riesgo Crítico',
    glossWithExamples: 'Con Ejemplos en Suttas',
    glossShowAllCards: 'Mostrar fichas desplegadas',
    glossShowing: 'Mostrando',
    glossOf: 'de',
    glossTerms: 'términos',
    glossViewCard: 'Ver 7 idiomas y ejemplos',
    glossHideCard: 'Ocultar ficha',
    glossViewPassages: 'Ver pasajes'
  },
  pt: {
    brandSub: 'Enciclopédia Theravāda',
    navHome: 'Início',
    navSearch: 'Busca Guiada',
    navSearchBadge: 'Guia',
    navChapters: 'Enciclopédia por Temas',
    navLibrary: 'Biblioteca Completa',
    navAtlas: 'Atlas Histórico / Atual',
    navGallery: 'Símiles e Ilustrações',
    navGlossary: 'Glossário Pāli',
    navTranslate: 'Laboratório Tradução',
    navTranslateBadge: 'LAB',
    navStudy: 'Meu Estudo',
    navInfo: 'Manual e Fontes',
    searchPlaceholder: 'Buscar tema, sutta ou termo Pāli (ex. anattā, suññatā, impermanência, kamma)…',
    inlineCommentsBtn: 'Notas no texto',
    myMarksBtn: 'Meus destaques',
    listenBtn: 'Ouvir',
    hideVoiceBtn: 'Ocultar voz',
    heroKicker: 'Cânone Pāli · Sutta Piṭaka · Tradição Theravāda',
    heroTitle: 'Enciclopédia Interativa do Majjhima Nikāya',
    heroBody: 'Estude todos os 152 discursos completos em Inglês, Português, Espanhol, Chinês ou vista Paralela com Pāli raiz, com notas acadêmicas de Bhikkhu Bodhi e Buddhaghosa (MA), glossário ampliado de 618 termos, busca guiada e Atlas histórico.',
    btnGuidedSearch: 'Busca Guiada',
    btnTopics: '19 Temas Organizados',
    btnAtlas: 'Atlas Histórico',
    btnHowItWorks: 'Guia de uso',
    quickExploreTitle: 'Exploração doutrinal guiada (busque por conceito ou termo Pāli)',
    similesTitle: 'Ilustrações pintadas dos grandes símiles',
    viewAll12: 'Ver as 12 obras',
    readModeEn: 'English',
    readModeEs: 'Español',
    readModePt: 'Português',
    readModeZh: '中文',
    readModeParallel: 'Paralelo',
    otherLangsBtn: 'Outros idiomas',
    closeTranslatorBtn: 'Fechar tradutor',
    sortAxis: 'Por Tema',
    sortCanonical: '1–152',
    sortPlace: 'Por Local',
    filterPlaceholder: 'Filtrar MN, Pāli ou título…',
    favSave: 'Favorito',
    favSaved: 'Salvo',
    notesPaliBtn: 'Notas / Pāli',
    loadingEn: 'Carregando os 152 suttas em inglês e Pāli raiz…',
    sujatoCredit: 'Tradução em inglês: Ven. Bhikkhu Sujato (SuttaCentral · CC0 Domínio Público · 100% Offline)',
    ptCredit: 'Português (PT-BR): Tradutor Local Calibrado (Pāli raiz + matriz de 203 termos Pāli↔Sânscrito + referência Acesso ao Insight)',
    zhCredit: 'Chinês Tradicional (繁體中文): Tradutor Local Calibrado (Pāli raiz + ponte Pāli↔Sânscrito/Āgama + guia gramatical-cultural)',
    parallelCredit: 'Vista Comparativa: Espanhol (Romero / Ñāṇamoli–Bodhi) ↔ English (Bhikkhu Sujato) + Pāli raiz (Mahāsaṅgīti)',
    showPaliRow: 'Mostrar Pāli raiz',
    translateTip: 'Dica: selecione qualquer palavra ou frase para Destacar, Anotar, Dicionário, Explicar (motor local) ou Traduzir.',
    selNote: 'Nota',
    selDict: 'Dicionário',
    selExplain: 'Explicar',
    selTranslate: 'Traduzir',
    selPali: 'Pāli',
    // Home Hub
    homeFeaturedBadge: 'Sutta Ilustrado do Dia',
    homeReadNow: 'Ler agora →',
    homeContinueTitle: 'Continuar leitura e Meu Livro',
    homeOpenStudy: 'Ir para Meu Estudo',
    homeLastOpened: 'Último lido',
    homeRecent: 'Recente',
    homeStarterKicker: 'Começando agora? Três portas essenciais',
    homeStarterTitle: 'Leituras recomendadas para iniciar',
    homeFullGuide: 'Ver guia completo',
    homeOpenSearch: 'Abrir busca avançada',
    homeGlanceKicker: 'Um panorama de toda a Enciclopédia',
    homeKeyTopics: 'Temas Essenciais',
    homeAtlasCities: 'Cidades do Atlas HD',
    homeGlossaryDay: 'Glossário Pāli do Dia',
    homeTodayPrefix: 'Hoje:',
    homeSuttasWord: 'suttas',
    homeTipWidgets: 'Dica: você pode reordenar ou ocultar qualquer bloco desta tela inicial.',
    homeCustomizeBtn: 'Ordenar widgets',
    homeCustomizeDone: 'Concluído',
    homeResetOrder: 'Restaurar',
    homeHiddenWidgets: 'Blocos ocultos:',
    homeEditingTitle: 'Personalizar blocos do Início:',
    homeEditingHint: 'Arraste qualquer bloco ou use as setas ↑ / ↓ para organizar. Salvo automaticamente.',
    // Glossary
    glossKicker: 'Dicionário Doutrinal Multilíngue · Pāli ↔ Sânscrito ↔ 7 Idiomas',
    glossTitle: 'Glossário Ampliado do Majjhima Nikāya',
    glossSub: 'Reúne o vocabulário clássico dos 152 suttas com nossa matriz de mestres Theravāda em 7 idiomas (Beisert, Bodhi, Nandisena, Ñāṇamoli, Sujato, 莊春江), cognatos em Sânscrito, alertas de tradução e exemplos reais dos suttas.',
    glossSearchPh: 'Buscar em Pāli, Sânscrito (sūtra, dharma), PT, EN, ES ou Chinês (涅槃, 念處)…',
    glossOpenLab: 'Abrir Laboratório Tradutor',
    glossTabDict: 'Dicionário Completo',
    glossTabFormulas: 'Fórmulas Canônicas Fixas',
    glossTabSanskrit: 'Ponte Pāli ↔ Sânscrito',
    glossAll: 'Todos',
    glossEnriched: 'Ficha Completa · 7 Idiomas',
    glossCritical: 'Risco Crítico',
    glossWithExamples: 'Com Exemplos nos Suttas',
    glossShowAllCards: 'Mostrar fichas expandidas',
    glossShowing: 'Mostrando',
    glossOf: 'de',
    glossTerms: 'termos',
    glossViewCard: 'Ver 7 idiomas e exemplos',
    glossHideCard: 'Ocultar ficha',
    glossViewPassages: 'Ver passagens'
  },
  zh: {
    brandSub: '上座部佛教百科全書',
    navHome: '首頁',
    navSearch: '義理導覽搜尋',
    navSearchBadge: '導覽',
    navChapters: '主題百科 (19章)',
    navLibrary: '完整經藏 (152經)',
    navAtlas: '歷史與現代地圖',
    navGallery: '譬喻插畫集',
    navGlossary: '巴利語辭典',
    navTranslate: '多語翻譯實驗室',
    navTranslateBadge: 'LAB',
    navStudy: '我的筆記',
    navInfo: '使用手冊與來源',
    searchPlaceholder: '搜尋法義、經名或巴利語（例：無我、空性、anattā、suññatā、念處）…',
    inlineCommentsBtn: '經文註釋',
    myMarksBtn: '我的標記',
    listenBtn: '朗讀',
    hideVoiceBtn: '關閉語音',
    heroKicker: '巴利聖典 · 經藏 · 上座部傳統 (Theravāda)',
    heroTitle: '中部經典互動百科全書 (Majjhima Nikāya)',
    heroBody: '完整研讀全部 152 部《中部》經典：支援英文（蘇嘉托尊者）、繁體中文、西班牙文、葡萄牙文與巴利原文對照，內建菩提尊者與義註（MA）評註、618 詞巴利↔梵文對照辭典與歷史地圖。',
    btnGuidedSearch: '義理搜尋',
    btnTopics: '19 大主題',
    btnAtlas: '歷史地圖',
    btnHowItWorks: '使用指南',
    quickExploreTitle: '佛法主題導覽（支援中文、英文、巴利語與梵文檢索）',
    similesTitle: '經典大譬喻原創手繪插畫',
    viewAll12: '瀏覽全部 12 幅',
    readModeEn: 'English',
    readModeEs: 'Español',
    readModePt: 'Português',
    readModeZh: '中文',
    readModeParallel: '雙語對照',
    otherLangsBtn: '其他語言',
    closeTranslatorBtn: '關閉翻譯器',
    sortAxis: '依主題',
    sortCanonical: '1–152',
    sortPlace: '依地點',
    filterPlaceholder: '篩選經號、巴利經名或標題…',
    favSave: '收藏',
    favSaved: '已收藏',
    notesPaliBtn: '註釋 / 巴利',
    loadingEn: '正在載入 152 部巴利原文與英文經藏…',
    sujatoCredit: '英文譯本：蘇嘉托尊者 Ven. Bhikkhu Sujato（SuttaCentral · CC0 公有領域 · 離線）',
    ptCredit: '葡萄牙文（PT-BR）：本地校準翻譯引擎（以巴利原文為本 + 203 核心術語對照）',
    zhCredit: '繁體中文：本地校準翻譯引擎（以巴利原文為本 + 203 巴利↔梵文/阿含術語矩陣 + 漢語無時態語法指南）',
    parallelCredit: '經文對照閱讀：英文（蘇嘉托尊者）↔ 西班牙文（菩提尊者譯系）+ 巴利原文',
    showPaliRow: '顯示巴利原文',
    translateTip: '提示：選取任意字句即可畫線標記、寫筆記、查辭典、本地義理解釋或即時翻譯。',
    selNote: '筆記',
    selDict: '辭典',
    selExplain: '解釋',
    selTranslate: '翻譯',
    selPali: '巴利',
    // Home Hub
    homeFeaturedBadge: '每日精選插畫經典',
    homeReadNow: '立即閱讀 →',
    homeContinueTitle: '繼續閱讀與個人筆記',
    homeOpenStudy: '前往我的筆記',
    homeLastOpened: '最近閱讀',
    homeRecent: '近期瀏覽',
    homeStarterKicker: '初次閱讀？從這三部核心經典入門',
    homeStarterTitle: '推薦入門閱讀路線',
    homeFullGuide: '完整使用手冊',
    homeOpenSearch: '開啟進階搜尋',
    homeGlanceKicker: '百科全書全覽',
    homeKeyTopics: '核心法義主題',
    homeAtlasCities: '佛陀弘法聖地地圖',
    homeGlossaryDay: '每日巴利術語',
    homeTodayPrefix: '今址：',
    homeSuttasWord: '部經',
    homeTipWidgets: '提示：您可以自由拖曳排序或隱藏首頁的各個區塊。',
    homeCustomizeBtn: '自訂首頁區塊',
    homeCustomizeDone: '完成',
    homeResetOrder: '重設順序',
    homeHiddenWidgets: '已隱藏區塊：',
    homeEditingTitle: '排列首頁區塊：',
    homeEditingHint: '拖曳區塊或點擊 ↑ / ↓ 與隱藏按鈕，系統會自動儲存。',
    // Glossary
    glossKicker: '多語佛學義理辭典 · 巴利語 ↔ 梵語 ↔ 7 種語言',
    glossTitle: '《中部經典》擴充巴利語辭典',
    glossSub: '整合 152 部經典核心詞彙與 7 語種大德譯法對照（菩提尊者、蘇嘉托尊者、莊春江、尋法比丘、瑪欣德尊者、Nandisena、Beisert），含梵文對照、翻譯陷阱警示與真實經文用例。',
    glossSearchPh: '以巴利語、梵語（sūtra, dharma, smṛti）、中文（涅槃、念處）、英文或西文搜尋…',
    glossOpenLab: '開啟多語翻譯實驗室',
    glossTabDict: '完整辭典',
    glossTabFormulas: '固定聖典套語',
    glossTabSanskrit: '巴利語 ↔ 梵語對照',
    glossAll: '全部',
    glossEnriched: '完整七語詞條',
    glossCritical: '極高風險術語',
    glossWithExamples: '附經典實例',
    glossShowAllCards: '展開全部詳細詞條',
    glossShowing: '顯示',
    glossOf: '/',
    glossTerms: '個詞條',
    glossViewCard: '查看七語對照與經例',
    glossHideCard: '收起詳情',
    glossViewPassages: '查看經文'
  }
};

export const QUICK_TOPICS_I18N = {
  en: ['anattā (not-self)', 'suññatā (emptiness)', 'impermanence', 'dependent origination', 'sense bases', 'meditation', 'suffering (dukkha)', 'kamma', 'nibbāna', 'mindfulness', 'death'],
  es: ['no yo', 'suññatā', 'impermanencia', 'origen dependiente', 'esfera de los sentidos', 'meditación', 'sufrimiento', 'kamma', 'nibbāna', 'pensamientos', 'muerte'],
  pt: ['não-eu (anattā)', 'vazio (suññatā)', 'impermanência', 'origem dependente', 'bases dos sentidos', 'meditação', 'sofrimento', 'kamma', 'nibbāna', 'atenção plena', 'morte'],
  zh: ['無我 (anattā)', '空性 (suññatā)', '無常 (anicca)', '緣起', '六處', '禪修', '苦 (dukkha)', '業 (kamma)', '涅槃 (nibbāna)', '四念處', '念死']
};

export const CHAPTER_GROUPS_I18N = {
  en: {
    'Fundamentos de la Realidad': 'Foundations of Reality',
    'Anatomía de la Experiencia': 'Anatomy of Experience',
    'Entrenamiento y Meditación': 'Training & Meditation',
    'Ética, Sabiduría y Vida Santa': 'Ethics, Wisdom & Holy Life'
  },
  es: {
    'Fundamentos de la Realidad': 'Fundamentos de la Realidad',
    'Anatomía de la Experiencia': 'Anatomía de la Experiencia',
    'Entrenamiento y Meditación': 'Entrenamiento y Meditación',
    'Ética, Sabiduría y Vida Santa': 'Ética, Sabiduría y Vida Santa'
  },
  pt: {
    'Fundamentos de la Realidad': 'Fundamentos da Realidade',
    'Anatomía de la Experiencia': 'Anatomia da Experiência',
    'Entrenamiento y Meditación': 'Treinamento e Meditação',
    'Ética, Sabiduría y Vida Santa': 'Ética, Sabedoria e Vida Santa'
  },
  zh: {
    'Fundamentos de la Realidad': '實相的根基',
    'Anatomía de la Experiencia': '經驗與身心解剖',
    'Entrenamiento y Meditación': '禪修與止觀訓練',
    'Ética, Sabiduría y Vida Santa': '戒行、智慧與梵行'
  }
};

export const CHAPTER_GROUPS_EN = CHAPTER_GROUPS_I18N.en;

export const CHAPTER_TITLES_I18N = {
  en: {
    1: { title: 'The Four Noble Truths & Suffering (Dukkha)', sub: 'Diagnosis of existence, origin, cessation & the path' },
    2: { title: 'Dependent Origination (Paṭicca Samuppāda)', sub: 'Conditionality, twelve links & craving (taṇhā)' },
    3: { title: 'Impermanence (Anicca)', sub: 'Transience, rise and fall of all conditioned phenomena' },
    4: { title: 'Non-Self (Anattā) & Identity View', sub: 'Deconstructing self-making (ahaṅkāra) & sakkāyadiṭṭhi' },
    5: { title: 'Emptiness (Suññatā), Signless & Wishless', sub: 'Progressive descent into emptiness & liberation' },
    6: { title: 'The Five Aggregates (Khandha) & Elements', sub: 'Form, feeling, perception, formations, consciousness & dhātu' },
    7: { title: 'The Six Sense Bases (Saḷāyatana)', sub: 'Sense contact, restraint & mental proliferation (papañca)' },
    8: { title: 'Feelings (Vedanā) & Sensual Pleasures', sub: 'Pleasant, painful, neutral feelings & danger in kāma' },
    9: { title: 'Noble Eightfold Path & Right View', sub: 'Gradual training & Seven Factors of Awakening' },
    10: { title: 'Mindfulness (Satipaṭṭhāna) & Breathing', sub: 'Four foundations of mindfulness & Ānāpānassati' },
    11: { title: 'Concentration (Samādhi), Jhānas & Cessation', sub: 'Meditative absorptions, formless attainments & Nirodha' },
    12: { title: 'The Four Sublime Abodes (Brahmavihāras)', sub: 'Loving-kindness, compassion, joy & equanimity' },
    13: { title: 'Unwholesome Roots & Mental Hindrances', sub: 'Overcoming greed, hate, delusion & the five hindrances' },
    14: { title: 'Kamma, Rebirth & Action', sub: 'Intention as kamma, moral fruit & realms of existence' },
    15: { title: 'Nibbāna, Arahantship & Liberation', sub: 'Unconditioned peace, extinguishing the fire & four stages' },
    16: { title: 'The Raft, Right Speech & Non-Attachment', sub: 'Holding the Dhamma rightly & avoiding dogmatic views' },
    17: { title: 'Ethics (Sīla), Generosity & Lay Life', sub: 'Precepts, giving, household harmony & true brahminhood' },
    18: { title: 'Monastic Discipline & Harmonious Saṅgha', sub: 'Living in concord, forest retreat & spiritual friendship' },
    19: { title: 'The Buddha, Great Disciples & Debates', sub: 'Life of the Tathāgata, dialogues with kings & ascetics' }
  },
  pt: {
    1: { title: 'Quatro Nobres Verdades e Sofrimento (Dukkha)', sub: 'Diagnóstico da existência, origem, cessação e caminho' },
    2: { title: 'Origem Dependente (Paṭiccasamuppāda)', sub: 'Condicionalidade, doze elos e desejo (taṇhā)' },
    3: { title: 'Impermanência (Anicca)', sub: 'Transitoriedade, surgimento e cessação dos fenômenos' },
    4: { title: 'Não-Eu (Anattā) e Ideia de Identidade', sub: 'Desconstrução do «eu» (ahaṅkāra) e sakkāyadiṭṭhi' },
    5: { title: 'Vazio (Suññatā), Sem Sinais e Sem Desejos', sub: 'Entrada gradual no vazio e liberação' },
    6: { title: 'Os Cinco Agregados (Khandha) e Elementos', sub: 'Forma, sensação, percepção, formações, consciência' },
    7: { title: 'As Seis Bases dos Sentidos (Saḷāyatana)', sub: 'Contato sensorial, contenção e proliferação (papañca)' },
    8: { title: 'Sensações (Vedanā) e Prazeres Sensuais', sub: 'Sensações agradáveis, dolorosas e neutras' },
    9: { title: 'Nobre Caminho Óctuplo e Entendimento Correto', sub: 'Treinamento gradual e Sete Fatores da Iluminação' },
    10: { title: 'Atenção Plena (Satipaṭṭhāna) e Respiração', sub: 'Quatro fundamentos da atenção plena e Ānāpānassati' },
    11: { title: 'Concentração (Samādhi), Jhānas e Cessação', sub: 'Absorções meditativas, realizações imateriais e Nirodha' },
    12: { title: 'As Quatro Moradas Sublimes (Brahmavihāras)', sub: 'Amor bondoso, compaixão, alegria altruísta e equanimidade' },
    13: { title: 'Raízes Prejudiciais e Cinco Obstáculos', sub: 'Superação da cobiça, aversão, delusão e obstáculos' },
    14: { title: 'Kamma, Renascimento e Ação Volitiva', sub: 'Intenção como kamma, fruto moral e reinos' },
    15: { title: 'Nibbāna, Arahant e Liberação', sub: 'Paz incondicionada, extinção do fogo e quatro estágios' },
    16: { title: 'A Balsa, Linguagem Correta e Desapego', sub: 'Aprender o Dhamma corretamente sem apego dogmático' },
    17: { title: 'Ética (Sīla), Generosidade e Vida Leiga', sub: 'Preceitos, dádiva, harmonia e o verdadeiro brâmane' },
    18: { title: 'Disciplina Monástica e Saṅgha Harmoniosa', sub: 'Concórdia, retiro na floresta e amizade espiritual' },
    19: { title: 'O Buda, Grandes Discípulos e Debates', sub: 'Vida do Tathāgata, diálogos com reis e ascetas' }
  },
  zh: {
    1: { title: '四聖諦與苦（Dukkha）', sub: '苦、集、滅、道與生命的真實診斷' },
    2: { title: '緣起（Paṭiccasamuppāda）', sub: '十二因緣、條件法則與渴愛（taṇhā）' },
    3: { title: '無常（Anicca）', sub: '一切有為法的生滅與遷流' },
    4: { title: '無我（Anattā）與身見', sub: '破除「我執」（ahaṅkāra）與薩迦耶見' },
    5: { title: '空性（Suññatā）、無相與無願', sub: '漸次入空與三解脫門' },
    6: { title: '五蘊（Khandha）與諸界', sub: '色、受、想、行、識與四大界' },
    7: { title: '六處（Saḷāyatana）與戲論', sub: '根塵觸、守護諸根與心念戲論（papañca）' },
    8: { title: '感受（Vedanā）與欲樂過患', sub: '樂受、苦受、不苦不樂受與欲愛' },
    9: { title: '八正道與正見', sub: '漸次修學與七覺支' },
    10: { title: '四念處（Satipaṭṭhāna）與入出息念', sub: '身受心法四念住與安般念禪修' },
    11: { title: '三摩地（Samādhi）、禪那與滅盡定', sub: '四禪、無色界定與想受滅定' },
    12: { title: '四梵住（四無量心）', sub: '慈、悲、喜、捨無量心修習' },
    13: { title: '不善根與五蓋', sub: '對治貪瞋癡與五蓋障礙' },
    14: { title: '業（Kamma）與輪迴再生', sub: '以思為業、因果報應與諸趣' },
    15: { title: '涅槃（Nibbāna）、阿羅漢與解脫', sub: '無為寂靜、煩惱息滅與四果聖者' },
    16: { title: '筏喻、正語與不執取', sub: '善持正法、離於教條爭執' },
    17: { title: '戒行（Sīla）、布施與在家修行', sub: '持戒、捨施、家庭和樂與真婆羅門' },
    18: { title: '僧團律儀與和合僧伽', sub: '和合共住、林野獨居與善知識' },
    19: { title: '佛陀本行、大弟子與對辯', sub: '如來行誼、與國王及外道論道' }
  }
};

export const CHAPTER_TITLES_EN = CHAPTER_TITLES_I18N.en;

export const AXES_I18N = {
  en: {
    1: 'Core Doctrinal Foundations',
    2: 'Mindfulness, Breathing & Concentration',
    3: 'Emptiness, Non-Self & Ultimate Wisdom',
    4: 'Mind, Unwholesome Thoughts & Purification',
    5: 'Kamma, Ethics & Spiritual Progress',
    6: 'Sense Bases, Feelings & Aggregates',
    7: 'Dialogues with Brahmins, Kings & Ascetics',
    8: 'Monastic Discipline & Saṅgha Harmony',
    9: 'Similes, Liberation & the Path of the Buddha'
  },
  pt: {
    1: 'Núcleo Doutrinal',
    2: 'Meditação, Atenção Plena e Concentração',
    3: 'Vazio, Não-Eu e Sabedoria Suprema',
    4: 'Mente, Pensamentos e Purificação',
    5: 'Kamma, Ética e Progresso Espiritual',
    6: 'Bases dos Sentidos, Sensações e Agregados',
    7: 'Diálogos com Brâmanes, Reis e Ascetas',
    8: 'Disciplina Monástica e Harmonia da Saṅgha',
    9: 'Símiles, Liberação e Caminho do Buda'
  },
  zh: {
    1: '核心教義根基',
    2: '正念、入出息念與禪定',
    3: '空性、無我與究竟智慧',
    4: '心念、不善尋與清淨之道',
    5: '業報、戒行與修行次第',
    6: '六處、感受與五蘊',
    7: '與婆羅門、國王及沙門對話',
    8: '僧團律儀與和合共住',
    9: '經典譬喻、解脫與佛道'
  }
};

export const AXES_EN = AXES_I18N.en;

export function getChapterLocalized(ch, lang) {
  const entry = CHAPTER_TITLES_I18N[lang]?.[ch.num];
  if (entry) return entry;
  if (lang !== 'es') {
    const enFallback = CHAPTER_TITLES_I18N.en[ch.num];
    if (enFallback) return enFallback;
  }
  return { title: ch.shortTitle || ch.title, sub: ch.subtitle };
}

export function getChapterGroupLocalized(grpName, lang) {
  return CHAPTER_GROUPS_I18N[lang]?.[grpName] || CHAPTER_GROUPS_I18N.en[grpName] || grpName;
}

export function getAxisLocalized(ax, lang) {
  if (lang === 'es') return ax.title.split(':')[0];
  return AXES_I18N[lang]?.[ax.id] || AXES_I18N.en[ax.id] || ax.title.split(':')[0];
}

// Return the best localized definition for any glossary entry in EN, ES, PT, or ZH!
export function getGlossaryDefForLang(g, lang) {
  if (!g) return '';
  if (lang === 'zh' && g.translations?.zh?.trad) {
    return `${g.translations.zh.trad}${g.translations.zh.pinyin ? ` (${g.translations.zh.pinyin})` : ''}`;
  }
  if (lang === 'pt' && g.translations?.pt) {
    return g.translations.pt.replace(/\s*\([^)]*\)\s*$/, '');
  }
  if (lang === 'en' && (g.translations?.en?.bodhi || g.translations?.en?.sujato)) {
    return g.translations.en.bodhi || g.translations.en.sujato;
  }
  return g.def || '';
}

// English is the primary fallback base!
export function t(lang, key) {
  return UI_TEXT[lang]?.[key] || UI_TEXT.en[key] || UI_TEXT.es[key] || key;
}
