import React from 'react';
import {
  Info, Search, Layers, BookOpen, MapPin, Image as ImageIcon, BookA,
  Bookmark, Highlighter, Volume2, Languages, Sparkles, Cloud, RefreshCw,
  ArrowRight, ShieldCheck, Compass, StickyNote
} from 'lucide-react';

export default function InfoGuideView({
  lang = 'es',
  appVersion,
  datasetCounts,
  onNavigate,
  onTrySearch,
  onOpenWhatsNew,
  onOpenUpdates
}) {
  const isEn = lang === 'en';

  const sections = [
    {
      view: 'search',
      icon: Search,
      badge: isEn ? 'Smart Search' : 'Buscador Guiado',
      title: isEn ? 'Intelligent Doctrinal Search' : 'Buscador Inteligente y Guía',
      desc: isEn
        ? 'Search by topic, question, or Pāli word (e.g. "not-self", "emptiness", "anattā"). Expands synonyms automatically, suggests doctrinal study angles, and searches across paragraphs, scholarly notes, and full suttas.'
        : 'Buscá por concepto, pregunta o término Pāli (ej. «no yo», «suññatā», «origen dependiente», «miedo»). Amplía sinónimos automáticamente, sugiere ángulos de estudio y busca en 3 capas: párrafos exactos, comentarios de Bhikkhu Bodhi/MA y suttas completos.'
    },
    {
      view: 'chapters',
      icon: Layers,
      badge: isEn ? '19 Chapters · 488 Passages' : '19 Temas · 488 Pasajes',
      title: isEn ? 'Thematic Encyclopedia' : 'Enciclopedia por Temas',
      desc: isEn
        ? 'All teachings organized into 4 pillars and 19 thematic chapters. Extracts only the relevant sections from each sutta (keeping exact MN X.§Y references) so you can study a single subject without reading all 152 suttas.'
        : 'Ordena las enseñanzas en 4 grandes pilares y 19 capítulos temáticos. Extrae de cada sutta solo las secciones que tratan ese tema (manteniendo siempre la referencia MN X.§Y) para estudiar un tema a fondo sin tener que recorrer todo el libro.'
    },
    {
      view: 'library',
      icon: BookOpen,
      badge: isEn ? '152 Full Discourses' : '152 Suttas Completos',
      title: isEn ? 'Complete Bilingual Library' : 'Biblioteca Completa (ES / EN / Paralelo)',
      desc: isEn
        ? 'Read all 152 suttas ordered by Theme, Canonical Number (1–152), or Place. Switch anytime between Spanish, authentic English (Bhikkhu Sujato), or Parallel ES + EN + Root Pāli view.'
        : 'Los 152 discursos íntegros ordenables por Tema, número canónico (1–152) o Lugar. Podés alternar en un clic entre Español, Inglés canónico (Ven. Bhikkhu Sujato) o vista Paralela comparada con el texto raíz en Pāli.'
    },
    {
      view: 'atlas',
      icon: MapPin,
      badge: isEn ? '17 Sites · 20 Routes' : '17 Lugares · 20 Rutas',
      title: isEn ? 'Historical & Modern HD Atlas' : 'Atlas Histórico y Actual en HD',
      desc: isEn
        ? 'Explore where the Buddha taught across Northern India & Nepal on sharp HD relief and GPS maps. Inspect rulers, population, trade routes (Uttarāpatha, Ganges), monasteries, walking distances, and rest stops.'
        : 'Ubicá cada pueblo donde se pronunciaron los suttas en mapas de relieve HD y GPS actual. Consultá gobernantes, población, comercio, monasterios, las 20 rutas históricas (comerciales, fluviales y monásticas), días de caminata y zonas de descanso.'
    },
    {
      view: 'gallery',
      icon: ImageIcon,
      badge: isEn ? '12 Painted Artworks' : '12 Obras Pintadas',
      title: isEn ? 'Similes & Illustrated Gallery' : 'Galería de Símiles e Ilustraciones',
      desc: isEn
        ? 'Twelve hand-curated watercolor & sepia illustrations of iconic similes (the Raft, Elephant’s Footprint, Poisoned Arrow, Extinguished Fire, Oil Lamp) linked directly to their suttas and chapters.'
        : 'Doce ilustraciones pintadas en tinta sepia y acuarela de los grandes símiles (la Balsa, la Huella del Elefante, la Flecha Envenenada, el Fuego Extinguido, la Lámpara) enlazadas directo a sus suttas y capítulos.'
    },
    {
      view: 'glossary',
      icon: BookA,
      badge: isEn ? '580 Pāli Terms' : '580 Términos Pāli',
      title: isEn ? 'Pāli–Spanish Doctrinal Glossary' : 'Glosario Pāli–Español',
      desc: isEn
        ? 'Browse 580 canonical Pāli terms offline. Inside Spanish suttas, recognized Pāli terms also show a subtle dotted underline so you can click them for an instant pop-up definition.'
        : 'Consultá 580 términos técnicos del Canon Pāli sin internet. Además, mientras leés los suttas, las palabras Pāli clave aparecen suavemente subrayadas para abrir su definición en un pop-up instantáneo.'
    },
    {
      view: 'study',
      icon: Bookmark,
      badge: isEn ? 'Your Personal Book' : 'Tu Libro Propio',
      title: isEn ? 'My Study (Highlights, Bookmarks & Notes)' : 'Mi Estudio (Subrayados, Marcadores y Notas)',
      desc: isEn
        ? 'Highlight any word or sentence in 4 colors, write margin notes on any paragraph, bookmark key passages, jump straight back in one click, export to Markdown (.md), and sync optionally across devices via Firebase.'
        : 'Subrayá palabras o frases en 4 colores, dejá notas personales en el margen de cada párrafo, marcá pasajes clave, volvé al lugar exacto en un clic, exportá tu cuaderno (.md) y sincronizalo opcionalmente en Firebase.'
    }
  ];

  const searchExamples = isEn
    ? ['not-self', 'emptiness', 'dependent origination', 'mindfulness', 'kamma', 'nibbana']
    : ['no yo', 'suññatā', 'origen dependiente', 'impermanencia', 'esfera de los sentidos', 'miedo'];

  return (
    <div className="content-scroll">
      <div style={{ maxWidth: 1060, margin: '0 auto' }}>
        {/* Header Hero */}
        <div className="sutta-hero" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 700 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, fontWeight: 700, letterSpacing: 1.3, textTransform: 'uppercase', color: 'var(--gold)' }}>
              <Info size={14} /> {isEn ? 'User Guide & Sources' : 'Centro de Información y Guía de Uso'}
            </div>
            <h1 style={{ fontSize: 28, margin: '6px 0 6px' }}>
              {isEn ? 'How the Majjhima Nikāya Encyclopedia Works' : 'Cómo funciona esta Enciclopedia'}
            </h1>
            <p style={{ margin: 0, fontSize: 13.8, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
              {isEn
                ? 'A clear guide to every section, how the guided search thinks, how to annotate the book as your own, and the exact canonical sources behind every text and calculation.'
                : 'Guía clara y directa de cada sección, cómo aprovechar el buscador guiado, cómo usarla como tu propio libro anotado y de dónde proviene exactamente cada texto, nota y dato.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={onOpenWhatsNew}>
              <Sparkles size={14} /> {isEn ? `What’s new (v${appVersion})` : `Qué hay de nuevo (v${appVersion})`}
            </button>
            <button className="btn" onClick={onOpenUpdates}>
              <RefreshCw size={14} /> {isEn ? 'Updates' : 'Actualizaciones'}
            </button>
          </div>
        </div>

        {/* 1. SECTION-BY-SECTION DIRECTORY */}
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 21, margin: '6px 0 12px' }}>
          {isEn ? '1. Guide to Every Section' : '1. Qué hace cada sección de la Enciclopedia'}
        </h2>
        <div className="grid-2" style={{ gap: 13, marginBottom: 24 }}>
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <div key={sec.view} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 7 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="whats-new-icon" style={{ width: 32, height: 32 }}>
                        <Icon size={16} color="var(--accent)" />
                      </span>
                      <strong style={{ fontSize: 15 }}>{sec.title}</strong>
                    </div>
                    <span className="badge-gold" style={{ fontSize: 10 }}>{sec.badge}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.56 }}>
                    {sec.desc}
                  </p>
                </div>
                <div>
                  <button className="btn" style={{ padding: '4px 10px', fontSize: 11.8 }} onClick={() => onNavigate(sec.view)}>
                    {isEn ? 'Open section' : 'Ir a esta sección'} <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 2. HOW THE SEARCH & PERSONAL BOOK WORK */}
        <div className="grid-2" style={{ gap: 16, marginBottom: 24 }}>
          {/* Smart Search Guide */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Search size={17} color="var(--accent)" />
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, margin: 0 }}>
                {isEn ? '2. How to Use the Smart Search' : '2. Cómo sacarle el jugo al Buscador'}
              </h3>
            </div>
            <ul style={{ margin: '0 0 12px', paddingLeft: 18, fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.62 }}>
              <li>
                <strong style={{ color: 'var(--ink)' }}>{isEn ? 'Concept & synonym expansion:' : 'Búsqueda por idea (no solo palabra exacta):'}</strong>{' '}
                {isEn
                  ? 'Typing "not-self" also finds anattā, identity view, and "this is not mine".'
                  : 'Si escribís «no yo», también busca anattā, identidad, sakkāyadiṭṭhi y «esto no es mío».'}
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>{isEn ? '3 result layers:' : '3 pestañas de resultados:'}</strong>{' '}
                {isEn
                  ? 'Switch between exact Paragraphs, Scholarly Notes (Bhikkhu Bodhi / MA), and Full Suttas ranked by relevance.'
                  : 'Alterná entre Párrafos exactos, Comentarios de Bhikkhu Bodhi/MA y Suttas ordenados por relevancia.'}
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>{isEn ? 'Doctrinal guidance card:' : 'Orientación doctrinal automática:'}</strong>{' '}
                {isEn
                  ? 'On major topics, a guide card suggests focused angles and recommended reading paths.'
                  : 'En temas profundos te ofrece ángulos de estudio (práctico, analítico, suttas clave) para que no te pierdas.'}
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>{isEn ? 'Filter by Axis:' : 'Filtro por Eje doctrinal:'}</strong>{' '}
                {isEn
                  ? 'Narrow matches to meditation, emptiness, kamma, or sense bases in one click.'
                  : 'Podés acotar los resultados a uno de los 9 ejes doctrinales con un clic.'}
              </li>
            </ul>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent)', marginBottom: 6 }}>
              {isEn ? 'Try a live search now:' : 'Probá una búsqueda ahora:'}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {searchExamples.map((ex) => (
                <button key={ex} className="chip" onClick={() => onTrySearch(ex)}>
                  <Search size={11} /> {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Personal Book & Reading Tools Guide */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Highlighter size={17} color="var(--gold)" />
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, margin: 0 }}>
                {isEn ? '3. Reading, Highlighting & Voice Tools' : '3. Tu Libro Propio, Notas y Voz'}
              </h3>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.62 }}>
              <li>
                <strong style={{ color: 'var(--ink)' }}>{isEn ? 'Highlight in 4 colors:' : 'Subrayar palabras o frases:'}</strong>{' '}
                {isEn
                  ? 'Drag your mouse over any text to open the floating bar (Gold, Sage, Rose, Sky + Note + Pāli Inspector).'
                  : 'Seleccioná cualquier texto con el mouse y elegí color (Dorado, Verde, Terracota o Celeste) o tocá «Nota».'}
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>{isEn ? 'Margin notes & bookmarks:' : 'Notas al margen y señaladores:'}</strong>{' '}
                {isEn
                  ? 'Hover any paragraph to bookmark it or write a personal margin note right underneath.'
                  : 'Al pasar el mouse por un párrafo aparecen los botones de Señalador (doblar página) y Nota al margen.'}
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>{isEn ? 'Inline scholarly pop-ups:' : 'Comentarios [1][2] y Maestros:'}</strong>{' '}
                {isEn
                  ? 'Click gold footnote numbers for Bhikkhu Bodhi/MA notes, or click a paragraph for the live Pāli Dictionary + Bhikkhu Nandisena / Bodhi / Ṭhānissaro.'
                  : 'Tocá los numeritos dorados [1] para abrir notas de Bhikkhu Bodhi/MA, o hacé clic en el párrafo para el Diccionario Pāli y referencias de Bhikkhu Nandisena, Bodhi y Ṭhānissaro.'}
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>{isEn ? 'Free Neural Voice Reader:' : 'Lector en Voz Alta gratuito:'}</strong>{' '}
                {isEn
                  ? 'Click «Listen» in any sutta or chapter — automatically switches between Spanish and English neural voices.'
                  : 'Tocá «Escuchar» en cualquier sutta o capítulo: usa voces neuronales gratuitas e ilimitadas en Español o Inglés.'}
              </li>
            </ul>
          </div>
        </div>

        {/* 3. TRANSPARENT ORIGIN OF TEXTS, TRANSLATIONS & DATA */}
        <div className="card" style={{ borderLeft: '4px solid var(--accent)', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <ShieldCheck size={18} color="var(--accent)" />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, margin: 0 }}>
              {isEn ? '4. Origin & Fidelity of Texts, Translations and Data' : '4. De dónde sale cada texto, traducción y cálculo'}
            </h3>
          </div>
          <div className="grid-2" style={{ gap: 14, fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.58 }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 3 }}>
                <Languages size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                {isEn ? 'Canonical Texts (Zero Machine Translation)' : 'Textos Canónicos (0% traducción automática)'}
              </div>
              <p style={{ margin: '0 0 10px' }}>
                <strong>Español:</strong> {datasetCounts.suttas} suttas íntegros de la edición <em>Pariyatti Press</em> (Miguel A. Romero sobre Bhikkhu Ñāṇamoli y Ven. Bhikkhu Bodhi) + <strong>{datasetCounts.notes.toLocaleString('es-AR')} notas académicas</strong> de Bhikkhu Bodhi y del comentario clásico <em>Papañcasūdanī (MA)</em>.<br />
                <strong>English + Pāli:</strong> Los 152 suttas completos de <strong>Ven. Bhikkhu Sujato</strong> y texto raíz Pāli <em>Mahāsaṅgīti</em> (SuttaCentral, licencia CC0 Dominio Público), empaquetados 100% offline.
              </p>

              <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 3 }}>
                <Compass size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                {isEn ? 'Atlas Distances & Historical Calculations' : 'Cálculo de distancias y caminatas en el Atlas'}
              </div>
              <p style={{ margin: 0 }}>
                Las distancias entre las {datasetCounts.places} ciudades se calculan a partir de sus coordenadas arqueológicas reales aplicando un factor de camino terrestre (×1,22 sobre línea recta), convertidas a <strong>yojanas</strong> (~12 km por yojana) y días de marcha monástica (~20–25 km/día).
              </p>
            </div>

            <div>
              <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 3 }}>
                <Cloud size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                {isEn ? 'Privacy, Offline Storage & Firebase Sync' : 'Privacidad, modo Offline y sincronización Firebase'}
              </div>
              <p style={{ margin: '0 0 10px' }}>
                Toda la enciclopedia funciona <strong>100% sin internet</strong>. Tus subrayados, marcadores y notas se guardan primero en tu computadora y, si creás una cuenta en <em>Mi Estudio</em>, se sincronizan de forma privada solo para tu usuario en <strong>Cloud Firestore</strong>.
              </p>

              <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 3 }}>
                <Volume2 size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                {isEn ? 'Keyboard & Reading Shortcuts' : 'Atajos útiles'}
              </div>
              <p style={{ margin: 0 }}>
                <code>Esc</code> cierra cualquier pop-up o barra flotante · <code>A-</code> / <code>A+</code> ajusta el tamaño de letra en la barra lateral · el ícono de Luna/Sol alterna modo claro y nocturno · el botón de versión abre el centro de actualizaciones.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
