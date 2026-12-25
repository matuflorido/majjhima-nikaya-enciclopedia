// Structured release notes shown automatically in the "What's New" pop-up after every update

export const CHANGELOG = [
  {
    version: '2.6.0-beta.4',
    date: '2026-12-25',
    headlineEs: 'Atlas en Relieve HD, Centro de Inicio Renovado, Guía (i) y Tu Libro Propio',
    headlineEn: 'HD Relief Atlas, Redesigned Home Hub, Info Guide (i) & Personal Annotated Book',
    items: [
      {
        icon: 'map',
        titleEs: 'Atlas Histórico en Relieve HD con líneas 100% proporcionales',
        titleEn: 'HD Relief Historical Atlas with Crisp Proportional Routes',
        descEs: 'Nuevo mapa «Época del Buda (HD)» nítido a cualquier zoom con relieve real del Himalaya y el Ganges, rutas vectoriales proporcionales, más nueva lámina ilustrada grabada sin distorsión para modo offline.',
        descEn: 'New razor-sharp «Buddha’s Era (HD)» relief map with proportional vector routes at every zoom level, plus an upgraded copperplate offline map.',
        actionLabelEs: 'Explorar Atlas HD',
        actionLabelEn: 'Explore HD Atlas',
        action: { type: 'view', view: 'atlas' }
      },
      {
        icon: 'sparkles',
        titleEs: 'Inicio renovado como Centro de Información y Lectura Reciente',
        titleEn: 'Redesigned Home Hub with Recent Reading & Illustrated Spotlight',
        descEs: 'Reúne un recorrido sugerido para empezar, el Sutta Ilustrado del Día, galería de obras pintadas, un vistazo a Temas/Atlas/Glosario y tu bloque dinámico «Continuar donde dejaste» con tus últimos suttas y subrayados.',
        descEn: 'Features a starter path, Illustrated Sutta of the Day, artwork gallery, Topics/Atlas/Glossary snapshots, and a dynamic «Continue Reading» strip.',
        actionLabelEs: 'Ver Inicio',
        actionLabelEn: 'Go to Home',
        action: { type: 'view', view: 'home' }
      },
      {
        icon: 'masters',
        titleEs: 'Nueva sección «Información y Guía (i)»',
        titleEn: 'New «Info & Usage Guide (i)» Section',
        descEs: 'Explica paso a paso cómo funciona cada sección, cómo aprovechar el buscador guiado, cómo usar subrayados/notas y de dónde proviene cada traducción y cálculo.',
        descEn: 'Clear guide explaining every section, smart search tips, personal book tools, and the exact canonical sources behind every text.',
        actionLabelEs: 'Abrir Guía (i)',
        actionLabelEn: 'Open Guide (i)',
        action: { type: 'view', view: 'info' }
      },
      {
        icon: 'highlighter',
        titleEs: 'Tu Libro Propio (Subrayado en 4 colores + Notas al margen) y Bilingüe ES/EN',
        titleEn: 'Personal Book (4-Color Highlights + Margin Notes) & Authentic ES/EN Bilingual',
        descEs: 'Subrayá palabras o frases, dejá notas pegadas al párrafo, marcá pasajes, exportá tu cuaderno (.md), leé los 152 suttas y 19 temas en Español o Inglés auténtico (Bhikkhu Sujato) y consultá el Diccionario Pāli en vivo.',
        descEn: 'Highlight phrases in 4 colors, write margin notes, export your notebook (.md), read all 152 suttas & 19 topics in Spanish or Bhikkhu Sujato English, and query the live Pāli Dictionary.',
        actionLabelEs: 'Abrir Mi Estudio',
        actionLabelEn: 'Open My Study',
        action: { type: 'view', view: 'study' }
      }
    ]
  },
  {
    version: '2.6.0-beta.3',
    date: '2026-12-25',
    headlineEs: 'Tu Libro Propio, Edición Bilingüe Auténtica y Novedades al Actualizar',
    headlineEn: 'Your Personal Annotated Book, Authentic Bilingual Edition & Update Summaries',
    items: [
      {
        icon: 'highlighter',
        titleEs: 'Subrayado en 4 colores + Notas en el margen',
        titleEn: '4-Color Highlighter + Inline Margin Notes',
        descEs: 'Seleccioná cualquier palabra o frase en Biblioteca o Capítulos para subrayar (Dorado, Verde, Terracota o Celeste), dejar notas pegadas al párrafo y marcar párrafos enteros como si fuera tu libro físico.',
        descEn: 'Select any word or phrase in Library or Chapters to highlight in 4 colors, attach margin notes, and bookmark individual paragraphs like your own study copy.',
        actionLabelEs: 'Probar en un sutta',
        actionLabelEn: 'Try in a sutta',
        action: { type: 'view', view: 'library' }
      },
      {
        icon: 'notebook',
        titleEs: 'Cuaderno «Mi Estudio» con retorno directo y exportación',
        titleEn: '«My Study» Notebook with Instant Jump & Export',
        descEs: 'Reuní todos tus subrayados filtrados por color, volvé al pasaje exacto con un clic (destello visual incluido), sincronizá en Firebase y exportá tu cuaderno completo en Markdown (.md).',
        descEn: 'Browse all your highlights by color, jump straight back to the exact passage with a visual flash, sync via Firebase, and export your full study notebook (.md).',
        actionLabelEs: 'Abrir Mi Estudio',
        actionLabelEn: 'Open My Study',
        action: { type: 'view', view: 'study' }
      },
      {
        icon: 'languages',
        titleEs: 'Edición Bilingüe 100% Auténtica (ES | EN | Paralelo + Pāli)',
        titleEn: '100% Authentic Bilingual Edition (ES | EN | Parallel + Pāli)',
        descEs: 'Los 152 suttas y los 19 capítulos temáticos disponibles en Español (Ñāṇamoli–Bodhi / Romero) e Inglés canónico de Ven. Bhikkhu Sujato (CC0 offline), más vista Paralela con texto raíz Pāli, buscador EN/Pāli y 4 voces neuronales en inglés.',
        descEn: 'All 152 suttas and 19 thematic chapters in English (Ven. Bhikkhu Sujato, CC0 offline) and Spanish, plus side-by-side Parallel + Root Pāli view, EN/Pāli search, and 4 English neural voices.',
        actionLabelEs: 'Ver capítulos',
        actionLabelEn: 'Explore topics',
        action: { type: 'view', view: 'chapters' }
      },
      {
        icon: 'masters',
        titleEs: 'Pestaña «Traducir · Maestros» y Diccionario Pāli en vivo',
        titleEn: '«Translate · Masters» Tab & Live Pāli Dictionary',
        descEs: 'Al tocar un párrafo o seleccionar un término, consultá el Diccionario Pāli en vivo (PTS/DPD) y referencias directas de Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu y SuttaCentral.',
        descEn: 'Click any paragraph or term to query the live Pāli Dictionary (PTS/DPD) plus direct references from Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu & SuttaCentral.'
      },
      {
        icon: 'sparkles',
        titleEs: 'Pop-up automático de novedades tras cada actualización',
        titleEn: 'Automatic «What’s New» Summary After Every Update',
        descEs: 'Cada vez que se actualiza la aplicación o la base de contenidos en caliente, aparece este resumen claro con todo lo nuevo que se sumó.',
        descEn: 'Every time the app or its live content database updates, this concise summary highlights everything new.'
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
      },
      {
        icon: 'update',
        titleEs: 'Actualización OTA proactiva con descarga dentro de la app',
        titleEn: 'Proactive OTA Updates with In-App Download',
        descEs: 'Banner automático al detectar una nueva versión, barra de descarga en vivo y sincronización silenciosa de contenidos desde Firebase Hosting.',
        descEn: 'Automatic update banner, live download progress bar, and silent hot content updates from Firebase Hosting.'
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
