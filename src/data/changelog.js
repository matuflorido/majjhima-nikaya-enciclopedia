// Structured release notes shown automatically in the "What's New" pop-up after every update

export const CHANGELOG = [
  {
    version: '2.6.0-beta.6',
    date: '2026-12-26',
    headlineEs: '4 Idiomas Offline (EN · ES · PT · 中文), Clases de Ven. Bhikkhu Bodhi, Traductor Calibrado y Audio Multilingüe',
    headlineEn: '4 Offline Languages (EN · ES · PT · 中文), Ven. Bhikkhu Bodhi Lectures, Calibrated Translator & Multilingual Audio',
    items: [
      {
        icon: 'languages',
        titleEs: '4 Idiomas Nativos Offline (English base · Español · Português 152/152 · 繁體中文 96/152)',
        titleEn: '4 Native Offline Languages (English Base · Spanish · Portuguese 152/152 · Traditional Chinese 96/152)',
        descEs: 'Cambiá toda la interfaz y la lectura entre Inglés, Español, Portugués (152 suttas completos) y Chino Tradicional (MN 1–96 + MN 121; los 55 restantes llegarán solos por OTA), con títulos traducidos y alineación 1-a-1 con el Pāli raíz.',
        descEn: 'Switch the full interface and reading mode across English, Spanish, Portuguese (all 152 suttas), and Traditional Chinese (96 suttas + 55 arriving automatically via OTA), aligned 1-to-1 with the Pāli root text.',
        actionLabelEs: 'Abrir Biblioteca',
        actionLabelEn: 'Open Library',
        action: { type: 'view', view: 'library' }
      },
      {
        icon: 'sparkles',
        titleEs: 'Traductor Local Calibrado (15 idiomas · 36 Traductores · 134 Obras · 203 Términos Pāli↔Sánscrito)',
        titleEn: 'Doctrinally Calibrated Translation Engine (15 Languages · 36 Translators · 134 Works · 203 Pāli↔Sanskrit Terms)',
        descEs: 'Traducí suttas enteros o párrafo a párrafo con Pāli raíz, equivalencias Pāli↔Sánscrito, 13 perfiles culturales (incluidas lenguas sin conjugación verbal como chino) y Laboratorio comparador con auditor doctrinal.',
        descEn: 'Translate full suttas or paragraph-by-paragraph anchored on Pāli root, Pāli↔Sanskrit cognates, 13 cultural/grammatical profiles, and a 3-column Translation Lab with automated doctrinal auditing.',
        actionLabelEs: 'Abrir Laboratorio',
        actionLabelEn: 'Open Translation Lab',
        action: { type: 'view', view: 'translate' }
      },
      {
        icon: 'masters',
        titleEs: '344 Videos BAUS Chuang Yen + 121 Audios MP3 de Ven. Bhikkhu Bodhi (1.286 timestamps inline)',
        titleEn: '344 BAUS Chuang Yen Videos + 121 Bodhi Monastery MP3s by Ven. Bhikkhu Bodhi (1,286 Inline Timestamps)',
        descEs: 'Reproductor pop-up integrado y marcas clicables directamente sobre cada párrafo para escuchar la explicación exacta de Ven. Bhikkhu Bodhi en 108 suttas.',
        descEn: 'Integrated pop-up player and clickable inline paragraph timestamps linking straight to Ven. Bhikkhu Bodhi’s exact explanation across 108 suttas.'
      },
      {
        icon: 'highlighter',
        titleEs: 'Audio Neural en los 4 Idiomas + Menú de Selección 100% Offline (Diccionario · Explicar · Traducir)',
        titleEn: 'Multilingual Neural Audio (EN/ES/PT/中文) + 100% Offline Selection Study Toolbar',
        descEs: 'Escuchá cualquier sutta en Inglés, Español, Portugués o Chino Tradicional con voces neurales nativas. Además, al seleccionar cualquier texto podés consultar Diccionario, Explicar o Traducir sin depender de IA.',
        descEn: 'Listen to suttas in English, Spanish, Portuguese, or Traditional Chinese with native neural voices, plus an offline-first selection pop-up (Dictionary · Explain · Translate).'
      },
      {
        icon: 'database',
        titleEs: 'Glosario Pāli Enriquecido (618 términos), Paneles tipo Botonera y Manual Completo',
        titleEn: 'Enriched Pāli Glossary (618 Terms), Slim Icon-Rail Panels & Complete Manual',
        descEs: 'Glosario depurado con 248 fichas en 7 idiomas + Sánscrito y 600 citas del MN, paneles izquierdos minimizables para máxima lectura en cualquier monitor y Manual Completo con explorador de las 36 fuentes y 134 obras.',
        descEn: 'Cleaned 618-term glossary with 248 7-language + Sanskrit entries, collapsible slim icon-rail panels for any screen size, and a Complete Manual with full source explorer.',
        actionLabelEs: 'Ver Glosario (618)',
        actionLabelEn: 'Open Glossary (618)',
        action: { type: 'view', view: 'glossary' }
      }
    ]
  },
  {
    version: '2.6.0-beta.5',
    date: '2026-12-25',
    headlineEs: 'Tu Espacio Personal por Usuario (sin contraseña) + Edición Bilingüe y Atlas HD',
    headlineEn: 'Private User Profile (No Password Needed) + Bilingual Edition & HD Atlas',
    items: [
      {
        icon: 'notebook',
        titleEs: 'Usuario personal sin contraseña — solo vos ves tus notas y subrayados',
        titleEn: 'Passwordless Personal Profile — Private Highlights, Notes & Bookmarks',
        descEs: 'Elegís tu nombre una sola vez y la app lo recuerda siempre. Todas tus notas, subrayados y marcadores quedan aislados y privados bajo tu usuario (con opción de vincular correo si cambiás de computadora).',
        descEn: 'Pick your name once and it is remembered automatically. Every highlight, margin note, and bookmark stays strictly private to your profile.',
        actionLabelEs: 'Ver Mi Estudio',
        actionLabelEn: 'Open My Study',
        action: { type: 'view', view: 'study' }
      },
      {
        icon: 'languages',
        titleEs: 'Edición Bilingüe 100% Auténtica (ES | EN | Paralelo + Pāli)',
        titleEn: '100% Authentic Bilingual Edition (ES | EN | Parallel + Pāli)',
        descEs: 'Los 152 suttas y 19 capítulos en Español e Inglés canónico de Ven. Bhikkhu Sujato (CC0 offline), vista paralela con texto raíz Pāli, buscador en inglés/Pāli y 4 voces neuronales en inglés.',
        descEn: 'All 152 suttas and 19 chapters in Spanish and canonical English by Ven. Bhikkhu Sujato (CC0 offline), side-by-side Parallel + Root Pāli view, EN/Pāli search, and 4 English neural voices.',
        actionLabelEs: 'Abrir Biblioteca',
        actionLabelEn: 'Open Library',
        action: { type: 'view', view: 'library' }
      },
      {
        icon: 'masters',
        titleEs: 'Diccionario Pāli en vivo y Referencias de Maestros («Traducir · Maestros»)',
        titleEn: 'Live Pāli Dictionary & Theravāda Masters References',
        descEs: 'Consulta en vivo al diccionario Pāli (PTS/DPD) más enlaces directos por sutta a Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu y SuttaCentral.',
        descEn: 'Live Pāli Dictionary lookup (PTS/DPD) plus direct sutta references to Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu, and SuttaCentral.'
      },
      {
        icon: 'highlighter',
        titleEs: 'Tu Libro Propio: Subrayado en 4 colores, Notas al margen y Señaladores',
        titleEn: 'Your Personal Book: 4-Color Highlights, Margin Notes & Bookmarks',
        descEs: 'Seleccioná cualquier palabra o frase para subrayar (Dorado, Verde, Terracota o Celeste), dejá notas personales pegadas al párrafo y marcá párrafos clave como en tu propio ejemplar.',
        descEn: 'Select any word or phrase to highlight in 4 colors, attach personal margin notes directly to paragraphs, and bookmark key passages like your own physical copy.'
      },
      {
        icon: 'map',
        titleEs: 'Atlas Histórico-Antropológico en Relieve HD (Físico Fértil y Satélite)',
        titleEn: 'HD Historical & Anthropological Atlas (Fertile Relief & Satellite)',
        descEs: 'Relieve fértil HD sin pixelación, rutas proporcionales a cualquier zoom, 12 Reinos y Repúblicas con fichas históricas y antropológicas, 11 ríos canónicos, 12 Monumentos arqueológicos (☸) y nueva lámina grabada offline.',
        descEn: 'Razor-sharp fertile relief maps, proportional routes at any zoom, 12 Kingdoms & Republics with historical/anthropological cards, 11 canonical rivers, 12 archaeological monuments (☸), and a new engraved offline map.',
        actionLabelEs: 'Explorar Atlas HD',
        actionLabelEn: 'Explore HD Atlas',
        action: { type: 'view', view: 'atlas' }
      },
      {
        icon: 'sparkles',
        titleEs: 'Inicio renovado con Widgets movibles y lectura reciente',
        titleEn: 'Redesigned Home Hub with Reorderable Widgets & Recent Reading',
        descEs: 'Sutta Ilustrado del Día, bloque «Continuar tu lectura», recorrido sugerido, galería de obras pintadas y modo «Ordenar widgets» para arrastrar, subir/bajar u ocultar bloques a gusto.',
        descEn: 'Illustrated Sutta of the Day, «Continue Reading» strip, starter path, painted gallery, and «Customize Home» mode to drag, reorder, or hide any widget.',
        actionLabelEs: 'Ir al Inicio',
        actionLabelEn: 'Go to Home',
        action: { type: 'view', view: 'home' }
      },
      {
        icon: 'database',
        titleEs: 'Nueva sección «Información y Guía (i)» y Buscador con (i) por Eje',
        titleEn: 'New «Info & Usage Guide (i)» & Guided Search with Axis Info',
        descEs: 'Explicación clara de cada sección y fuente, botón (i) en los 9 Ejes, 26 conceptos organizados en 4 categorías siempre desplegables y botón × para limpiar rápido.',
        descEn: 'Clear section guide, Info (i) button on all 9 Axes, 26 grouped concepts always toggleable, and quick clear × button.',
        actionLabelEs: 'Abrir Guía (i)',
        actionLabelEn: 'Open Guide (i)',
        action: { type: 'view', view: 'info' }
      }
    ]
  },
  {
    version: '2.6.0-beta.4',
    date: '2026-12-25',
    headlineEs: 'Edición Bilingüe Auténtica, Tu Libro Propio, Atlas Histórico HD e Inicio con Widgets',
    headlineEn: 'Authentic Bilingual Edition, Personal Annotated Book, HD Historical Atlas & Customizable Home',
    items: [
      {
        icon: 'languages',
        titleEs: 'Edición Bilingüe 100% Auténtica (ES | EN | Paralelo + Pāli)',
        titleEn: '100% Authentic Bilingual Edition (ES | EN | Parallel + Pāli)',
        descEs: 'Los 152 suttas y 19 capítulos en Español e Inglés canónico de Ven. Bhikkhu Sujato (CC0 offline), vista paralela con texto raíz Pāli, buscador en inglés/Pāli y 4 voces neuronales en inglés.',
        descEn: 'All 152 suttas and 19 chapters in Spanish and canonical English by Ven. Bhikkhu Sujato (CC0 offline), side-by-side Parallel + Root Pāli view, EN/Pāli search, and 4 English neural voices.',
        actionLabelEs: 'Abrir Biblioteca',
        actionLabelEn: 'Open Library',
        action: { type: 'view', view: 'library' }
      },
      {
        icon: 'masters',
        titleEs: 'Diccionario Pāli en vivo y Referencias de Maestros («Traducir · Maestros»)',
        titleEn: 'Live Pāli Dictionary & Theravāda Masters References',
        descEs: 'Consulta en vivo al diccionario Pāli (PTS/DPD) más enlaces directos por sutta a Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu y SuttaCentral.',
        descEn: 'Live Pāli Dictionary lookup (PTS/DPD) plus direct sutta references to Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu, and SuttaCentral.'
      },
      {
        icon: 'highlighter',
        titleEs: 'Tu Libro Propio: Subrayado en 4 colores, Notas al margen y Señaladores',
        titleEn: 'Your Personal Book: 4-Color Highlights, Margin Notes & Bookmarks',
        descEs: 'Seleccioná cualquier palabra o frase para subrayar (Dorado, Verde, Terracota o Celeste), dejá notas personales pegadas al párrafo y marcá párrafos clave como en tu propio ejemplar.',
        descEn: 'Select any word or phrase to highlight in 4 colors, attach personal margin notes directly to paragraphs, and bookmark key passages like your own physical copy.'
      },
      {
        icon: 'notebook',
        titleEs: 'Cuaderno «Mi Estudio» con retorno directo y exportación (.md)',
        titleEn: '«My Study» Notebook with Instant Jump & Export (.md)',
        descEs: 'Nueva pestaña de Subrayados con filtro por color, botón «Volver al pasaje» con destello visual, sincronización en Firebase y descarga de todo tu cuaderno en Markdown.',
        descEn: 'New Highlights tab with color filters, one-click «Go to passage» jump with visual flash, Firebase sync, and full Markdown notebook export.',
        actionLabelEs: 'Abrir Mi Estudio',
        actionLabelEn: 'Open My Study',
        action: { type: 'view', view: 'study' }
      },
      {
        icon: 'map',
        titleEs: 'Atlas Histórico-Antropológico en Relieve HD (Físico Fértil y Satélite)',
        titleEn: 'HD Historical & Anthropological Atlas (Fertile Relief & Satellite)',
        descEs: 'Relieve fértil HD sin pixelación, rutas proporcionales a cualquier zoom, 12 Reinos y Repúblicas con fichas históricas y antropológicas, 11 ríos canónicos, 12 Monumentos arqueológicos (☸) y nueva lámina grabada offline.',
        descEn: 'Razor-sharp fertile relief maps, proportional routes at any zoom, 12 Kingdoms & Republics with historical/anthropological cards, 11 canonical rivers, 12 archaeological monuments (☸), and a new engraved offline map.',
        actionLabelEs: 'Explorar Atlas HD',
        actionLabelEn: 'Explore HD Atlas',
        action: { type: 'view', view: 'atlas' }
      },
      {
        icon: 'sparkles',
        titleEs: 'Inicio renovado con Widgets movibles y lectura reciente',
        titleEn: 'Redesigned Home Hub with Reorderable Widgets & Recent Reading',
        descEs: 'Sutta Ilustrado del Día, bloque «Continuar tu lectura», recorrido sugerido, galería de obras pintadas y modo «Ordenar widgets» para arrastrar, subir/bajar u ocultar bloques a gusto.',
        descEn: 'Illustrated Sutta of the Day, «Continue Reading» strip, starter path, painted gallery, and «Customize Home» mode to drag, reorder, or hide any widget.',
        actionLabelEs: 'Ir al Inicio',
        actionLabelEn: 'Go to Home',
        action: { type: 'view', view: 'home' }
      },
      {
        icon: 'database',
        titleEs: 'Nueva sección «Información y Guía (i)»',
        titleEn: 'New «Info & Usage Guide (i)» Section',
        descEs: 'Explicación clara de cómo funciona cada sección, cómo aprovechar el buscador y de dónde provienen los textos, traducciones y cálculos.',
        descEn: 'Clear guide explaining every section, smart search tips, and the exact canonical sources behind every text, translation, and calculation.',
        actionLabelEs: 'Abrir Guía (i)',
        actionLabelEn: 'Open Guide (i)',
        action: { type: 'view', view: 'info' }
      },
      {
        icon: 'update',
        titleEs: 'Buscador Guiado mejorado (i por Eje + 26 Conceptos + borrado rápido ×)',
        titleEn: 'Upgraded Guided Search (Axis Info i + 26 Concepts + Quick Clear ×)',
        descEs: 'Botón (i) en cada uno de los 9 Ejes explicando su propósito, resultados inmediatos al filtrar por Eje, 26 conceptos organizados en 4 grupos siempre desplegables y botón × para limpiar rápido.',
        descEn: 'Info (i) button on all 9 Axes, instant sutta listing when filtering by Axis, 26 concepts grouped in 4 categories always toggleable, and quick clear × button.',
        actionLabelEs: 'Probar Buscador',
        actionLabelEn: 'Try Search',
        action: { type: 'view', view: 'search' }
      }
    ]
  },
  {
    version: '2.5.0-beta.1',
    date: '2026-12-25',
    headlineEs: 'Atlas Histórico Educativo Completo y Aviso Automático de Versiones',
    headlineEn: 'Full-Viewport Educational Atlas & Proactive Auto-Updates',
    items: [
      {
        icon: 'map',
        titleEs: 'Atlas interactivo ampliado con 20 rutas históricas y 4 pestañas',
        titleEn: 'Expanded Interactive Atlas with 20 Historical Routes & 4 Tabs',
        descEs: 'Mapa a pantalla completa con corredores comerciales (Uttarāpatha, Ganges/Yamunā), retiros monásticos, gobernantes, población, comercio y distancias a pie entre ciudades.',
        descEn: 'Full-viewport map with trade corridors (Uttarāpatha, Ganges/Yamunā), monastic retreats, rulers, population, trade, and walking distances between cities.',
        actionLabelEs: 'Abrir Atlas',
        actionLabelEn: 'Open Atlas',
        action: { type: 'view', view: 'atlas' }
      }
    ]
  },
  {
    version: '2.4.0-beta.1',
    date: '2026-12-25',
    headlineEs: 'Animación del Dhammacakka y Sincronización en Firebase',
    headlineEn: 'Dhammacakka Intro Animation & Firebase Cloud Sync',
    items: [
      {
        icon: 'sparkles',
        titleEs: 'Intro animada «Loto y Giro» + Cuenta en la Nube',
        titleEn: '«Lotus & Turning Wheel» Intro + Cloud Sync Account',
        descEs: 'Rueda del Dhamma girando sobre el loto al abrir, más sincronización opcional con Firebase para guardar favoritos, notas y enviar sugerencias.',
        descEn: 'Animated Dhammacakka splash screen plus optional Firebase account sync for favorites, personal notes, and reader feedback.'
      }
    ]
  }
];

export function getChangelogEntry(version) {
  if (!version) return CHANGELOG[0];
  const clean = String(version).replace(/^v/i, '').trim();
  return CHANGELOG.find((c) => c.version === clean) || CHANGELOG[0];
}
