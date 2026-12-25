// Bilingual UI dictionary (Spanish & English) + English metadata for the 19 thematic chapters & 9 axes

export const UI_TEXT = {
  es: {
    brandSub: 'Enciclopedia Theravāda',
    navHome: 'Inicio',
    navSearch: 'Buscador Guiado',
    navSearchBadge: 'Guía',
    navChapters: 'Enciclopedia por Temas',
    navLibrary: 'Biblioteca Completa',
    navAtlas: 'Atlas Histórico / Actual',
    navGallery: 'Ilustraciones y Símiles',
    navGlossary: 'Glosario Pāli–Español',
    navStudy: 'Mi Estudio',
    searchPlaceholder: 'Buscar tema, pregunta o término (ej. no yo, vacuidad, impermanencia, karma)…',
    inlineCommentsBtn: 'Comentarios en texto',
    listenBtn: 'Escuchar',
    hideVoiceBtn: 'Ocultar voz',
    heroKicker: 'Canon Pāli · Sutta Piṭaka · Escuela Theravāda',
    heroTitle: 'Enciclopedia Interactiva del Majjhima Nikāya',
    heroBody: 'Estudiá o escuchá en voz alta los 152 suttas completos en Español, Inglés (Bhikkhu Sujato) o vista Paralela con Pāli raíz, con 1.371 notas pop-up de Bhikkhu Bodhi y Buddhaghosa (MA), buscador guiado, referencias de Bhikkhu Nandisena y Atlas interactivo.',
    btnGuidedSearch: 'Buscador Guiado',
    btnTopics: '19 Temas Ordenados',
    btnAtlas: 'Atlas y Rutas',
    quickExploreTitle: 'Exploración inteligente guiada (orienta por ángulos doctrinales y rutas de lectura)',
    similesTitle: 'Ilustraciones pintadas de grandes símiles',
    viewAll12: 'Ver las 12 obras',
    readModeEs: 'Español',
    readModeEn: 'English (Sujato)',
    readModeParallel: 'Paralelo (ES + EN + Pāli)',
    sortAxis: 'Por Tema',
    sortCanonical: '1–152',
    sortPlace: 'Por Lugar',
    filterPlaceholder: 'Filtrar MN, título o tema…',
    favSave: 'Favorito',
    favSaved: 'Guardado',
    notesPaliBtn: 'Notas / Traducir',
    loadingEn: 'Cargando los 152 suttas en inglés (Bhikkhu Sujato, CC0)…',
    sujatoCredit: 'Traducción al inglés: Ven. Bhikkhu Sujato (SuttaCentral · CC0 Dominio Público · 100% Offline)',
    parallelCredit: 'Vista Comparativa de Traducción: Español (Romero / Ñāṇamoli–Bodhi) ↔ English (Bhikkhu Sujato) + Pāli (Mahāsaṅgīti)',
    showPaliRow: 'Mostrar Pāli raíz',
    translateTip: 'Tip de traducción: tocá cualquier párrafo para abrir el Diccionario Pāli en vivo, Bhikkhu Nandisena, Bhikkhu Bodhi y Ṭhānissaro Bhikkhu.'
  },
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
    navStudy: 'My Study',
    searchPlaceholder: 'Search topic, sutta, or Pāli term (e.g. anattā, suññatā, impermanence, kamma)…',
    inlineCommentsBtn: 'Inline Notes',
    listenBtn: 'Listen',
    hideVoiceBtn: 'Hide Voice',
    heroKicker: 'Pāli Canon · Sutta Piṭaka · Theravāda Tradition',
    heroTitle: 'Interactive Majjhima Nikāya Encyclopedia',
    heroBody: 'Study or listen to all 152 complete Middle Length Discourses in English (Bhikkhu Sujato, CC0 offline), Spanish (Ñāṇamoli–Bodhi / Romero), or Parallel ES + EN + Pāli view — with scholarly commentary pop-ups, live Pāli Dictionary, Bhikkhu Bodhi & Bhikkhu Nandisena references, and an interactive Historical Atlas.',
    btnGuidedSearch: 'Guided Search',
    btnTopics: '19 Thematic Chapters',
    btnAtlas: 'Historical Atlas',
    quickExploreTitle: 'Guided doctrinal exploration (search in Spanish, English, or Pāli terms)',
    similesTitle: 'Painted Illustrations of Great Similes',
    viewAll12: 'View all 12 artworks',
    readModeEs: 'Español',
    readModeEn: 'English (Sujato)',
    readModeParallel: 'Parallel (ES + EN + Pāli)',
    sortAxis: 'By Theme',
    sortCanonical: '1–152',
    sortPlace: 'By Place',
    filterPlaceholder: 'Filter MN, Pāli or title…',
    favSave: 'Bookmark',
    favSaved: 'Saved',
    notesPaliBtn: 'Notes / Translate',
    loadingEn: 'Loading all 152 English suttas (Bhikkhu Sujato, CC0)…',
    sujatoCredit: 'English translation: Ven. Bhikkhu Sujato (SuttaCentral · CC0 Public Domain · 100% Offline)',
    parallelCredit: 'Comparative Translation View: Spanish (Romero / Ñāṇamoli–Bodhi) ↔ English (Bhikkhu Sujato) + Root Pāli (Mahāsaṅgīti)',
    showPaliRow: 'Show Root Pāli',
    translateTip: 'Translation tip: click any paragraph to open the live Pāli Dictionary (PTS/DPD) plus references from Bhikkhu Bodhi, Bhikkhu Nandisena & Ṭhānissaro Bhikkhu.'
  }
};

export const CHAPTER_GROUPS_EN = {
  'Fundamentos de la Realidad': 'Foundations of Reality',
  'Anatomía de la Experiencia': 'Anatomy of Experience',
  'Entrenamiento y Meditación': 'Training & Meditation',
  'Ética, Sabiduría y Vida Santa': 'Ethics, Wisdom & Holy Life'
};

export const CHAPTER_TITLES_EN = {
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
};

export const AXES_EN = {
  1: 'Core Doctrinal Foundations',
  2: 'Mindfulness, Breathing & Concentration',
  3: 'Emptiness, Non-Self & Ultimate Wisdom',
  4: 'Mind, Unwholesome Thoughts & Purification',
  5: 'Kamma, Ethics & Spiritual Progress',
  6: 'Sense Bases, Feelings & Aggregates',
  7: 'Dialogues with Brahmins, Kings & Ascetics',
  8: 'Monastic Discipline & Saṅgha Harmony',
  9: 'Similes, Liberation & the Path of the Buddha'
};

export function t(lang, key) {
  return UI_TEXT[lang]?.[key] || UI_TEXT.es[key] || key;
}
