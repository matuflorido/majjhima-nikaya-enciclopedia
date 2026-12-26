import React, { useState } from 'react';
import {
  Info, Search, Layers, BookOpen, MapPin, Image as ImageIcon, BookA,
  Bookmark, Highlighter, Volume2, Languages, Sparkles, Cloud, RefreshCw,
  ArrowRight, ShieldCheck, Compass, Scale, Globe, FileText, Cpu,
  CheckCircle2, AlertTriangle, Home, Video, Users
} from 'lucide-react';
import SourcesExplorerModal from './SourcesExplorerModal';

export default function InfoGuideView({
  lang = 'es',
  appVersion,
  datasetCounts,
  refDb = null,
  onNavigate,
  onTrySearch,
  onOpenSutta,
  onOpenWhatsNew,
  onOpenUpdates
}) {
  const isEn = lang === 'en';
  const [manualTab, setManualTab] = useState('sections'); // 'sections' | 'translator' | 'glossary' | 'sources'
  const [sourcesModal, setSourcesModal] = useState({ open: false, tab: 'translators' });

  const refCounts = refDb?.meta?.counts || {
    translators: 36,
    monasticTranslators: 20,
    works: 134,
    terms: 203,
    stockFormulas: 12,
    languageProfiles: 13
  };

  const allSections = [
    {
      view: 'home',
      icon: Home,
      badge: isEn ? 'Dashboard' : 'Portada Customizable',
      title: isEn ? '1. Home Hub' : '1. Inicio (Centro de Lectura)',
      what: isEn
        ? 'Your daily starting desk: Illustrated Sutta of the Day, Resume Reading card, guided reading paths, and quick jump to the gallery.'
        : 'Tu escritorio diario de estudio: Sutta Ilustrado del Día, tarjeta «Continuar lectura» (recuerda tu último sutta y párrafo), recorridos iniciales y galería rápida.',
      how: isEn
        ? 'Use "Arrange widgets" in the top-right to drag, reorder, or hide any card.'
        : 'Usá «Ordenar widgets» arriba a la derecha para arrastrar, subir/bajar u ocultar bloques según cómo prefieras estudiar.'
    },
    {
      view: 'search',
      icon: Search,
      badge: isEn ? 'Smart Engine' : 'Buscador Guiado',
      title: isEn ? '2. Intelligent Doctrinal Search' : '2. Buscador Inteligente y Guía',
      what: isEn
        ? 'Searches by idea, question, or Pāli term across 3 simultaneous layers: exact paragraphs, Bhikkhu Bodhi/MA scholarly notes, and ranked suttas.'
        : 'Busca por idea, pregunta o palabra Pāli (ej. «no yo», «suññatā», «origen dependiente») en 3 capas a la vez: párrafos exactos, notas de Bhikkhu Bodhi/MA y suttas ordenados por relevancia.',
      how: isEn
        ? 'Expands synonyms automatically and shows a Doctrinal Guide card for 26 major concepts plus 9 Axis filters.'
        : 'Amplía sinónimos automáticamente, despliega tarjetas de orientación en 26 conceptos centrales y te deja filtrar por cualquiera de los 9 Ejes doctrinales.'
    },
    {
      view: 'chapters',
      icon: Layers,
      badge: isEn ? '19 Chapters · 488 Passages' : '19 Capítulos · 488 Pasajes',
      title: isEn ? '3. Thematic Encyclopedia' : '3. Enciclopedia por Temas',
      what: isEn
        ? 'Organizes the entire Majjhima Nikāya into 4 pillars and 19 thematic chapters, extracting only the passages relevant to each subject.'
        : 'Ordena las enseñanzas del Majjhima Nikāya en 4 pilares y 19 capítulos temáticos. Extrae de cada sutta solo las secciones sobre ese tema conservando la cita MN X.§Y.',
      how: isEn
        ? 'Ideal for studying one topic deeply (e.g. Anicca, Suññatā, Jhāna, Kamma) without reading all 152 suttas sequentially.'
        : 'Ideal para estudiar un tema a fondo sin tener que recorrer los 152 discursos uno por uno. Permite subrayar, escuchar en voz alta y saltar al sutta completo.'
    },
    {
      view: 'library',
      icon: BookOpen,
      badge: isEn ? '152 Suttas · ES / EN / Pāli' : '152 Suttas · ES / EN / Paralelo',
      title: isEn ? '4. Complete Bilingual Library & Bodhi Lectures' : '4. Biblioteca Completa y Clases de Bhikkhu Bodhi',
      what: isEn
        ? 'All 152 discourses ordered by Theme, Canonical Number (1–152), or Place. Includes ES (Ñāṇamoli/Bodhi), EN (Sujato), Parallel + Root Pāli, 1,353 footnotes, and Ven. Bhikkhu Bodhi video/audio lectures.'
        : 'Los 152 suttas íntegros ordenables por Tema, número (1–152) o Lugar. Alterná en 1 clic entre Español, Inglés (Bhikkhu Sujato) o Paralelo + Pāli raíz, con 1.353 notas [1][2], el Inspector de Frases y clases en video/audio de Ven. Bhikkhu Bodhi con minuto exacto (▶).',
      how: isEn
        ? 'Click any paragraph to open the Scholarly Inspector, or click "Traducir Sutta" to translate the whole discourse or paragraph-by-paragraph into 15 languages alongside Pāli, Spanish, or English.'
        : 'Tocá cualquier párrafo para el Inspector Erudito, subrayá arrastrando el mouse, o tocá «Traducir Sutta» / «Traductor Local (15 idiomas)» para leerlo traducido entero o párrafo a párrafo manteniendo Pāli, Español o Inglés.'
    },
    {
      view: 'atlas',
      icon: MapPin,
      badge: isEn ? '17 Sites · 20 Routes · 12 Kingdoms' : '17 Sitios · 20 Rutas · 12 Reinos',
      title: isEn ? '5. Historical & Modern HD Atlas' : '5. Atlas Histórico y Actual en HD',
      what: isEn
        ? 'Interactive Leaflet map of Ancient India & Nepal (HD relief, satellite, offline maps) linking every sutta to where the Buddha spoke it, with kingdoms, rivers, monuments, and walking calculator.'
        : 'Mapa interactivo HD del norte de India y Nepal (relieve, satélite y láminas offline) que ubica dónde se pronunció cada sutta, con 12 reinos, 11 ríos, 12 monumentos arqueológicos y calculadora de caminatas A → B.',
      how: isEn
        ? 'Distances multiply geodesic km by ×1.22 overland factor, converted into yojanas (~12 km) and monastic walking days (~22 km/day).'
        : 'Las distancias aplican factor de camino terrestre (×1,22 sobre línea recta), convertidas a yojanas (~12 km) y días de marcha monástica (~20–25 km/día).'
    },
    {
      view: 'gallery',
      icon: ImageIcon,
      badge: isEn ? '12 Painted Artworks' : '12 Ilustraciones Originales',
      title: isEn ? '6. Similes & Illustrated Gallery' : '6. Galería de Símiles e Ilustraciones',
      what: isEn
        ? 'Twelve original watercolor and sepia-ink illustrations of iconic Majjhima Nikāya similes (the Raft, Elephant’s Footprint, Poisoned Arrow, Extinguished Fire, Oil Lamp).'
        : 'Doce ilustraciones originales en acuarela y tinta sepia que visualizan los grandes símiles pedagógicos del Buda (la Balsa, la Huella del Elefante, la Flecha Envenenada, el Fuego Extinguido, la Lámpara).',
      how: isEn
        ? 'Each artwork links directly to its exact sutta and thematic chapter.'
        : 'Cada lámina se abre en detalle y enlaza directo al sutta y al capítulo temático donde aparece el símil.'
    },
    {
      view: 'glossary',
      icon: BookA,
      badge: `${datasetCounts.glossary} Términos · 7 Idiomas`,
      title: isEn ? '7. Enriched Pāli–Sanskrit–Multilingual Glossary' : '7. Glosario Ampliado (Pāli ↔ Sánscrito · 7 Idiomas)',
      what: isEn
        ? `${datasetCounts.glossary} clean Pāli entries (248 deep doctrinal cards with Sanskrit cognates, 7-language master comparisons, AI/translation traps, and 600 real Majjhima Nikāya citations) plus 12 canonical stock formulas and 15 Pāli↔Sanskrit phonetic laws.`
        : `${datasetCounts.glossary} términos Pāli depurados (248 fichas completas con cognado Sánscrito, comparativa de maestros en 7 idiomas, etimología, alertas de trampas y 600 citas reales con extractos del MN), más 12 fórmulas canónicas fijas y 15 leyes Pāli↔Sánscrito.`,
      how: isEn
        ? 'Search in Pāli, Sanskrit (sūtra, dharma, smṛti), Spanish, English, Portuguese, or Chinese (涅槃, 念處), and click any MN example to open the discourse.'
        : 'Buscá en Pāli, Sánscrito (sūtra, dharma, smṛti), Español, Inglés, Portugués o Chino (涅槃, 念處). Además, al leer suttas las palabras Pāli subrayadas abren esta ficha ampliada en pop-up.'
    },
    {
      view: 'translate',
      icon: Languages,
      badge: '15 Idiomas · LAB',
      title: isEn ? '8. Multilingual Translation Lab (Testing Bench)' : '8. Laboratorio Traductor Multilingüe (Modo Pruebas)',
      what: isEn
        ? 'A dedicated testing bench to translate sutta sections into 15 languages anchored in Root Pāli + 203 Pāli↔Sanskrit terms + 13 linguistic-cultural profiles (including languages without European verb conjugation), comparing Generic MT vs. Calibrated AI (gemini-helium) vs. Real Human Translators (SuttaCentral).'
        : 'Banco de pruebas para traducir secciones de cualquier sutta a 15 idiomas partiendo del Pāli raíz + 203 términos Pāli↔Sánscrito + 13 guías gramaticales y culturales (con sección especial para lenguas sin conjugación verbal europea), comparando traductor genérico, IA calibrada (gemini-helium) y maestros humanos reales.',
      how: isEn
        ? 'Open the dedicated "Laboratorio Traductor" tab right above for the full architecture, every button, sources, and real efficiency benchmark.'
        : 'Abrí la pestaña «Laboratorio Traductor (Todo)» aquí arriba para ver su arquitectura completa, cada botón, sus 134 fuentes y los resultados de eficiencia.'
    },
    {
      view: 'study',
      icon: Bookmark,
      badge: isEn ? 'Personal Book + Cloud' : 'Libro Propio + Nube',
      title: isEn ? '9. My Study (Highlights, Notes & Firebase)' : '9. Mi Estudio (Subrayados, Notas y Sincronización)',
      what: isEn
        ? 'Centralizes all your 4-color highlights, margin notes, and bookmarked passages with instant jump-back, Markdown (.md) export, and optional private Firebase sync.'
        : 'Centraliza todos tus subrayados en 4 colores, notas al margen y pasajes marcados, con salto exacto con destello, exportación a Markdown (.md) y respaldo privado opcional en Firebase.',
      how: isEn
        ? 'Works 100% offline first; if you create a profile or sign in, your study notebook stays private to your account.'
        : 'Funciona 100% offline primero. Si activás tu perfil en la nube, tus apuntes quedan aislados solo para tu cuenta en Cloud Firestore.'
    },
    {
      view: 'info',
      icon: Info,
      badge: `v${appVersion}`,
      title: isEn ? '10. Manual, Sources & Updates' : '10. Manual Completo, Fuentes y Actualizaciones',
      what: isEn
        ? 'This interactive manual, transparent calculation methodology, release notes ("What’s New"), and the dual offline updater (App + Hot Content Bundle).'
        : 'Este manual interactivo por pestañas, la documentación transparente de cada fuente y cálculo, el historial de novedades y el centro de actualizaciones (App + Contenidos).',
      how: isEn
        ? 'Also saved as a complete printable Markdown manual in docs/MANUAL_COMPLETO_ENCICLOPEDIA_Y_TRADUCTOR.md.'
        : 'También tenés el manual completo imprimible en el archivo docs/MANUAL_COMPLETO_ENCICLOPEDIA_Y_TRADUCTOR.md dentro del proyecto.'
    }
  ];

  const searchExamples = isEn
    ? ['not-self', 'emptiness', 'dependent origination', 'mindfulness', 'kamma', 'nibbana']
    : ['no yo', 'suññatā', 'origen dependiente', 'impermanencia', 'vedanā', 'miedo'];

  return (
    <div className="content-scroll">
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        {/* Header Hero */}
        <div className="sutta-hero" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 18, flexWrap: 'wrap', marginBottom: 16 }}>
          <div style={{ maxWidth: 740 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, fontWeight: 700, letterSpacing: 1.3, textTransform: 'uppercase', color: 'var(--gold)' }}>
              <Info size={14} /> {isEn ? 'Complete User Manual, Architecture & Sources' : 'Manual Completo, Arquitectura y Fuentes Verificadas'}
            </div>
            <h1 style={{ fontSize: 28, margin: '6px 0 6px' }}>
              {isEn ? 'Complete Guide to the Encyclopedia & Translator' : 'Manual Explicativo de Cada Sección y del Traductor'}
            </h1>
            <p style={{ margin: 0, fontSize: 13.6, color: 'var(--ink-muted)', lineHeight: 1.58 }}>
              {isEn
                ? 'Step-by-step explanation of all 10 sections, the complete architecture and sources of the Multilingual Translation Lab, how the enriched Glossary works, and exactly where every text and calculation comes from.'
                : 'Explicación clara y directa de las 10 secciones del programa, la arquitectura completa y fuentes del Laboratorio Traductor Multilingüe, cómo aprovechar el Glosario Ampliado y el origen exacto de cada dato y cálculo.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={onOpenWhatsNew}>
              <Sparkles size={14} /> {isEn ? `What’s new (v${appVersion})` : `Novedades (v${appVersion})`}
            </button>
            <button className="btn" onClick={onOpenUpdates}>
              <RefreshCw size={14} /> {isEn ? 'Updates' : 'Actualizaciones'}
            </button>
          </div>
        </div>

        {/* Manual Navigation Tabs */}
        <div className="tlab-tabs" style={{ marginBottom: 16 }}>
          <button className={manualTab === 'sections' ? 'active' : ''} onClick={() => setManualTab('sections')}>
            <Layers size={14} /> Las 10 Secciones del Programa
          </button>
          <button className={manualTab === 'translator' ? 'active' : ''} onClick={() => setManualTab('translator')}>
            <Languages size={14} /> Laboratorio Traductor (Estructura y Fuentes)
          </button>
          <button className={manualTab === 'glossary' ? 'active' : ''} onClick={() => setManualTab('glossary')}>
            <BookA size={14} /> Glosario Ampliado y Lectura
          </button>
          <button className={manualTab === 'sources' ? 'active' : ''} onClick={() => setManualTab('sources')}>
            <ShieldCheck size={14} /> Origen de Datos, Cálculos y Privacidad
          </button>
        </div>

        {/* =====================================================================
            TAB 1: ALL 10 SECTIONS OF THE PROGRAM
        ===================================================================== */}
        {manualTab === 'sections' && (
          <>
            <div className="grid-2" style={{ gap: 13, marginBottom: 22 }}>
              {allSections.map((sec) => {
                const Icon = sec.icon;
                return (
                  <div key={sec.view} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10, marginBottom: 0 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 7, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="whats-new-icon" style={{ width: 32, height: 32 }}>
                            <Icon size={16} color="var(--accent)" />
                          </span>
                          <strong style={{ fontSize: 15 }}>{sec.title}</strong>
                        </div>
                        <span className="badge-gold" style={{ fontSize: 10 }}>{sec.badge}</span>
                      </div>
                      <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--ink)', lineHeight: 1.54 }}>
                        {sec.what}
                      </p>
                      <p style={{ margin: 0, fontSize: 12.2, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                        <strong>Cómo aprovecharla:</strong> {sec.how}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                      {sec.view !== 'info' && (
                        <button className="btn" style={{ padding: '4px 10px', fontSize: 11.8 }} onClick={() => onNavigate(sec.view)}>
                          Ir a esta sección <ArrowRight size={12} />
                        </button>
                      )}
                      {sec.view === 'translate' && (
                        <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: 11.8 }} onClick={() => setManualTab('translator')}>
                          Leer manual del Traductor <ArrowRight size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Interactive Search + Reading Tools */}
            <div className="grid-2" style={{ gap: 14, marginBottom: 20 }}>
              <div className="card" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Search size={17} color="var(--accent)" />
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, margin: 0 }}>
                    Probá el Buscador Inteligente
                  </h3>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.54 }}>
                  No busca solo palabras literales: expande sinónimos doctrinales (ej. «no yo» → <em>anattā, sakkāyadiṭṭhi, identidad</em>) y cruza párrafos, notas de Bhikkhu Bodhi/MA y capítulos.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {searchExamples.map((ex) => (
                    <button key={ex} className="chip" onClick={() => onTrySearch(ex)}>
                      <Search size={11} /> {ex}
                    </button>
                  ))}
                </div>
              </div>

              <div className="card" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Highlighter size={17} color="var(--gold)" />
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, margin: 0 }}>
                    Herramientas de Estudio Dentro del Texto
                  </h3>
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.6, color: 'var(--ink-muted)', lineHeight: 1.58 }}>
                  <li><strong>Subrayar (4 colores):</strong> arrastrá el mouse sobre cualquier frase → Dorado, Verde, Terracota o Celeste.</li>
                  <li><strong>Notas [1][2] y Glosario:</strong> tocá los números dorados para notas de Bhikkhu Bodhi/MA, o cualquier palabra Pāli subrayada para abrir su ficha multilingüe.</li>
                  <li><strong>Clases de Ven. Bhikkhu Bodhi (<Video size={11} style={{ verticalAlign: -1 }} /> ▶):</strong> tocá el ícono azul inline para abrir la clase en el minuto exacto.</li>
                  <li><strong>Voz Neural Gratuita (<Volume2 size={11} style={{ verticalAlign: -1 }} />):</strong> botón «Escuchar» con voces naturales en Español e Inglés.</li>
                </ul>
              </div>
            </div>
          </>
        )}

        {/* =====================================================================
            TAB 2: DEEP-DIVE MANUAL OF THE MULTILINGUAL TRANSLATION LAB
        ===================================================================== */}
        {manualTab === 'translator' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 15, marginBottom: 24 }}>
            {/* Mission & Purpose */}
            <div className="card" style={{ borderLeft: '4px solid var(--accent)', marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ maxWidth: 760 }}>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 21, margin: '0 0 6px' }}>
                    ¿Qué es el Laboratorio Traductor y por qué existe?
                  </h2>
                  <p style={{ margin: 0, fontSize: 13.3, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                    Aunque las IA actuales traducen muy bien textos cotidianos, el Canon Pāli tiene 2.500 años y cada término técnico (<em>dukkha, dhamma, vedanā, sati, saṅkhāra, suññatā</em>) encierra capas filosóficas y psicológicas precisas. Además, idiomas como el <strong>chino, vietnamita, tailandés o birmano</strong> no usan conjugaciones verbales europeas sino partículas de aspecto, orden serial y honoríficos estrictos. El Laboratorio es nuestro <strong>banco de pruebas calibrado</strong> para validar la fidelidad de cada idioma antes de incorporarlo al selector principal de arriba (junto a Español e Inglés).
                  </p>
                </div>
                <button className="btn btn-primary" onClick={() => onNavigate('translate')}>
                  <Languages size={14} /> Abrir Laboratorio ahora
                </button>
              </div>
            </div>

            {/* Architecture Pipeline (Visual 5-Step Flow) */}
            <div className="card" style={{ marginBottom: 0 }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18.5, margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 7 }}>
                <Cpu size={17} color="var(--accent)" /> Arquitectura paso a paso (Cómo viaja un pasaje)
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 10 }}>
                {[
                  {
                    step: 'PASO 1 · ANCLA PĀLI',
                    title: 'Extracción del Pasaje',
                    body: 'Elegís un rango de secciones (ej. MN 10 §1–3) o texto libre. El sistema toma el Pāli raíz (Mahāsaṅgīti) como ancla primaria y usa EN (Sujato) + ES (Romero/Bodhi) solo como triangulación.'
                  },
                  {
                    step: 'PASO 2 · DETECTOR',
                    title: 'Escaneo Pāli ↔ Sánscrito',
                    body: 'Detecta automáticamente por frontera de palabra (0 falsos positivos) qué términos de los 203 de la matriz y qué fórmulas canónicas aparecen en ese fragmento exacto.'
                  },
                  {
                    step: 'PASO 3 · CULTURA',
                    title: 'Lente Gramatical-Cultural',
                    body: 'Inyecta el perfil del idioma destino (13 familias), indicando cómo traducir optativo, aoristo, absolutivos, plurales y honoríficos — con reglas especiales para lenguas sin conjugación verbal.'
                  },
                  {
                    step: 'PASO 4 · EJECUCIÓN',
                    title: 'Comparación A / B / C',
                    body: 'Ejecuta Benchmark Genérico (0 API), IA Calibrada (gemini-helium u otra) o Prueba A/B paralela, y permite traer un traductor humano real en vivo desde SuttaCentral al Slot C.'
                  },
                  {
                    step: 'PASO 5 · AUDITORÍA',
                    title: 'Auditor Doctrinal Automático',
                    body: 'Comprueba término por término si la traducción respetó el glosario de maestros (incluyendo plurales y variantes CJK) y enciende alertas ⚠ ante trampas clásicas (ej. vedanā → «sentimiento»).'
                  }
                ].map((box) => (
                  <div key={box.step} style={{ background: 'var(--bg-soft)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--gold)', letterSpacing: 0.6 }}>{box.step}</div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--accent)', margin: '3px 0 4px' }}>{box.title}</div>
                    <div style={{ fontSize: 12.2, color: 'var(--ink-muted)', lineHeight: 1.48 }}>{box.body}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Every Tab, Button and Slot Explained */}
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="card" style={{ marginBottom: 0 }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 17.5, margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Scale size={16} color="var(--accent)" /> Qué hace cada Pestaña del Panel Derecho
                </h3>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.62 }}>
                  <li><strong style={{ color: 'var(--ink)' }}>Comparador (3 Traductores):</strong> mesa principal con Slots A, B y C editables (podés usar los botones automáticos o pegar salidas de DeepL, ChatGPT o Claude a mano).</li>
                  <li><strong style={{ color: 'var(--ink)' }}>Humanos en Vivo (SuttaCentral):</strong> consulta en directo a la API oficial de SuttaCentral todos los traductores humanos reales del sutta seleccionado en ese idioma y los envía al Slot C.</li>
                  <li><strong style={{ color: 'var(--ink)' }}>Gramática y Cultura:</strong> muestra el mapeo completo de las 11 categorías gramaticales del Pāli al idioma destino, trampas culturales prohibidas y las 15 leyes fonéticas Pāli ↔ Sánscrito.</li>
                  <li><strong style={{ color: 'var(--ink)' }}>Prompt IA y Scribd:</strong> genera el <em>prompt</em> calibrado completo listo para copiar (sin API key) + lista las obras verificadas en Scribd y bibliotecas abiertas para ese idioma.</li>
                </ul>
              </div>

              <div className="card" style={{ marginBottom: 0 }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 17.5, margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Sparkles size={16} color="var(--gold)" /> Qué hace cada Botón y cómo se calcula el Puntaje
                </h3>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.62 }}>
                  <li><strong style={{ color: 'var(--ink)' }}>Benchmark Genérico (0 API):</strong> traduce sin índice doctrinal usando cascada gratuita (MyMemory → Lingva → Google) para ver qué errores comete un traductor automático crudo.</li>
                  <li><strong style={{ color: 'var(--ink)' }}>Traductor Local → [IDIOMA]:</strong> ejecuta nuestro sistema calibrado (Pāli raíz + 203 términos Pāli↔Sánscrito + guía cultural) usando por defecto el modelo económico <code>gemini-helium</code> (u otro en <em>Configurar IA</em>: Gemini, OpenAI, Anthropic u Ollama local). Tu API key se guarda <strong>solo en tu Mac</strong>.</li>
                  <li><strong style={{ color: 'var(--ink)' }}>Prueba A/B (gemini-helium):</strong> corre en paralelo la misma IA <em>sin índice</em> (Slot A) frente a <em>con índice + cultura</em> (Slot B) para ver la diferencia real al instante.</li>
                  <li><strong style={{ color: 'var(--ink)' }}>Fórmula del Auditor Doctrinal:</strong> <code>(términos respetados ÷ términos técnicos verificables del pasaje) × 100</code>. Verde ≥ 70%, Amarillo 40–69%, Rojo &lt; 40%. Reconoce plurales y variantes chinas modernas (白話).</li>
                </ul>
              </div>
            </div>

            {/* Special Section: Non-European Verb Conjugation + Pāli-Sanskrit */}
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="card" style={{ marginBottom: 0, background: 'rgba(180, 83, 9, 0.04)', borderColor: 'rgba(180, 83, 9, 0.25)' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 17.5, margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Globe size={16} color="#b45309" /> Lenguas sin Conjugación Verbal Europea
                </h3>
                <p style={{ margin: '0 0 8px', fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.56 }}>
                  En <strong>Chino (ZH), Vietnamita (VI), Tailandés (TH) y Birmano (MY)</strong> los verbos no cambian de terminación según pasado/presente/subjuntivo. Traducirlos palabra por palabra desde el español destruye el sentido doctrinal. Nuestra guía cultural enseña a la IA a resolverlo con su gramática auténtica:
                </p>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.4, color: 'var(--ink-muted)', lineHeight: 1.55 }}>
                  <li><strong>Aoristo narrativo Pāli:</strong> anclar el marco al inicio (<code>一時</code> / <code>Một thời</code>) en vez de recargar cada verbo con <code>了</code>.</li>
                  <li><strong>Optativo Pāli (<em>-eyya</em>):</strong> desambiguar explícitamente instrucción (<code>應 / 當 / nên</code>), hipótesis (<code>若…則</code>) o deseo (<code>願</code>).</li>
                  <li><strong>Plurales y Honoríficos:</strong> usar <code>諸法</code> para distinguir <em>dhammā</em> plural de <em>Dhamma</em> singular, y preservar estrictamente el trato respetuoso (<code>世尊</code>, <code>尊者</code>, <code>Bạch Thế Tôn</code>; jamás pronombres coloquiales como <code>Ông ta</code> hacia un monje).</li>
                </ul>
              </div>

              <div className="card" style={{ marginBottom: 0 }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 17.5, margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <FileText size={16} color="var(--accent)" /> Puente Pāli ↔ Sánscrito (sutta ↔ sūtra)
                </h3>
                <p style={{ margin: '0 0 8px', fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.56 }}>
                  Muchas tradiciones asiáticas (China, Japón, Corea, Tíbet) y gran parte de la bibliografía académica usan el <strong>Sánscrito</strong> como idioma puente (<em>Āgamas</em> y diccionarios como Soothill–Hodous o Monier-Williams), no el Pāli.
                </p>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.4, color: 'var(--ink-muted)', lineHeight: 1.55 }}>
                  <li>Los <strong>{refCounts.terms} términos</strong> de nuestra matriz y las <strong>{refCounts.stockFormulas} fórmulas fijas</strong> llevan su cognado exacto en Sánscrito (<code>sutta ↔ sūtra</code>, <code>dhamma ↔ dharma</code>, <code>sati ↔ smṛti</code>, <code>suññatā ↔ śūnyatā</code>, <code>paṭiccasamuppāda ↔ pratītyasamutpāda</code>).</li>
                  <li><strong>Regla editorial:</strong> mantener ortografía Pāli coherente en textos Theravāda, pero usar el equivalente Sánscrito para buscar y contrastar fuentes chinas, japonesas o indológicas.</li>
                </ul>
              </div>
            </div>

            {/* Complete Verified Sources Inventory */}
            <div className="card" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18.5, margin: 0, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <ShieldCheck size={17} color="var(--accent)" /> Fuentes Verificadas que Alimentan el Traductor ({refCounts.translators} Traductores · {refCounts.works} Obras)
                </h3>
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-primary"
                    style={{ padding: '5px 11px', fontSize: 12 }}
                    onClick={() => setSourcesModal({ open: true, tab: 'translators' })}
                  >
                    <Users size={13} /> Ver los {refCounts.translators} Traductores y por qué están
                  </button>
                  <button
                    className="btn"
                    style={{ padding: '5px 11px', fontSize: 12 }}
                    onClick={() => setSourcesModal({ open: true, tab: 'works' })}
                  >
                    <BookOpen size={13} /> Ver las {refCounts.works} Obras Verificadas
                  </button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10, fontSize: 12.5, lineHeight: 1.54 }}>
                <div style={{ background: 'var(--bg-soft)', padding: '10px 12px', borderRadius: 9 }}>
                  <strong style={{ color: 'var(--accent)' }}>1. Traductores Ancla (36 perfiles · 20 monjes/monjas)</strong>
                  <p style={{ margin: '4px 0 0', color: 'var(--ink-muted)' }}>
                    <strong>EN:</strong> Ven. Bhikkhu Bodhi, Ven. Bhikkhu Ñāṇamoli (Osbert Moore), Ven. Ṭhānissaro, Ven. Bhikkhu Sujato, Ven. Bhikkhu Anālayo.<br />
                    <strong>ES:</strong> Ven. Bhikkhu Nandisena, Miguel A. Romero, Amadeo Solé-Leris, Bosque Theravāda.<br />
                    <strong>PT:</strong> Michael Beisert (<em>Acesso ao Insight</em>), Gabriel Laera.<br />
                    <strong>ZH:</strong> 莊春江 (Zhuāng Chūnjiāng), Ven. Xunfa (尋法比丘), Ven. Mahendra (瑪欣德尊者).<br />
                    <strong>FR / DE / IT / VI:</strong> Môhan Wijayaratna, Christian Maës, Ven. Nyanatiloka, Ven. Mettiko, Ayya Sabbamitta, Ven. Thích Minh Châu.
                  </p>
                </div>

                <div style={{ background: 'var(--bg-soft)', padding: '10px 12px', borderRadius: 9 }}>
                  <strong style={{ color: 'var(--accent)' }}>2. Obras Verificadas en Scribd (120 libros)</strong>
                  <p style={{ margin: '4px 0 0', color: 'var(--ink-muted)' }}>
                    Catálogo relevado en 3 olas de investigación autenticada: textos Theravāda en EN, ES, PT, ZH, FR, DE, IT + diccionarios Pāli/Sánscrito (<em>Cone</em>, <em>Monier-Williams</em>, <em>Soothill–Hodous</em>, <em>Edgerton BHS</em>, <em>BDK Madhyama Āgama</em>, <em>Ven. Thích Minh Châu MA vs. MN</em>). <strong>8 obras primarias fueron inspeccionadas página por página</strong> (incluyendo alertas críticas como distinguir a Bhikkhu Ninoslav Ñāṇamoli de Bhikkhu Ñāṇamoli de 1905 y marcar un <em>Visuddhimagga</em> traducido por Google como Tier 3 no confiable).
                  </p>
                </div>

                <div style={{ background: 'var(--bg-soft)', padding: '10px 12px', borderRadius: 9 }}>
                  <strong style={{ color: 'var(--accent)' }}>3. Bibliotecas Abiertas y Corpora Locales (14 fuentes)</strong>
                  <p style={{ margin: '4px 0 0', color: 'var(--ink-muted)' }}>
                    <strong>SuttaCentral</strong> (API en vivo + corpus Pāli <em>Mahāsaṅgīti</em> + Sujato CC0), <strong>Dhammatalks.org</strong>, <strong>Access to Insight</strong>, <strong>Acesso ao Insight</strong>, <strong>Bosque Theravāda</strong>, <strong>CBETA / Āgama Research</strong>, <strong>Digital Pāli Dictionary (DPD)</strong> y <strong>Pali Text Society (PTS)</strong>.
                  </p>
                </div>
              </div>
            </div>

            {/* Real Efficiency Proof (MN 10) */}
            <div className="card" style={{ marginBottom: 0, borderLeft: '4px solid var(--gold)' }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 7 }}>
                <CheckCircle2 size={17} color="var(--accent)" /> Resultados Comprobados — Prueba Real en MN 10 (§§1–3, 4 Idiomas)
              </h3>
              <p style={{ margin: '0 0 10px', fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.55 }}>
                Evaluado sobre una rúbrica transparente de <strong>12 puntos doctrinales y culturales</strong> contrastando traductor genérico en vivo (MyMemory), nuestro sistema calibrado y los traductores humanos reales de SuttaCentral (informe completo en <code>referencias-traduccion/benchmark_MN10_eficiencia.md</code>):
              </p>
              <table className="tlab-table">
                <thead>
                  <tr>
                    <th>Idioma</th>
                    <th>Tipo Lingüístico</th>
                    <th>Genérico Crudo</th>
                    <th>Sistema Calibrado</th>
                    <th>Referencia Humana (SuttaCentral)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Portugués (PT-BR)</strong></td>
                    <td>Romance (con conjugación)</td>
                    <td>33% (EN) / 67% (ES)</td>
                    <td><strong>100% (12/12)</strong></td>
                    <td>Michael Beisert (12/12)</td>
                  </tr>
                  <tr>
                    <td><strong>Chino Trad. (ZH-TW)</strong></td>
                    <td>Sin conjugación verbal europea</td>
                    <td>33% (EN) / 42% (ES)</td>
                    <td><strong>100% (12/12)</strong></td>
                    <td>莊春江 Zhuāng Chūnjiāng (12/12)</td>
                  </tr>
                  <tr>
                    <td><strong>Alemán (DE)</strong></td>
                    <td>Germánica (compuestos/casos)</td>
                    <td>58% (ES)</td>
                    <td><strong>100% (12/12)</strong></td>
                    <td>Ven. Mettiko Bhikkhu (12/12)</td>
                  </tr>
                  <tr>
                    <td><strong>Vietnamita (VI)</strong></td>
                    <td>Sin conjugación + honoríficos</td>
                    <td>33% (ES)</td>
                    <td><strong>100% (12/12)</strong></td>
                    <td>Ven. Thích Minh Châu (12/12)</td>
                  </tr>
                </tbody>
              </table>
              <div style={{ marginTop: 10, fontSize: 12.3, color: 'var(--ink-muted)' }}>
                <strong>Hoja de ruta hacia la barra superior:</strong> una vez validados los idiomas en este Laboratorio, el siguiente paso es generar por lotes el corpus validado (ej. <code>suttas_pt.json</code>, <code>suttas_zh.json</code>) o importar traducciones humanas abiertas de SuttaCentral y conectarlas directo al selector principal de idioma arriba (junto a <code>ES</code> y <code>EN</code>).
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 3: ENRICHED GLOSSARY & READING GUIDE
        ===================================================================== */}
        {manualTab === 'glossary' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
            <div className="card" style={{ borderLeft: '4px solid var(--accent)', marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ maxWidth: 740 }}>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 21, margin: '0 0 6px' }}>
                    Cómo funciona el nuevo Glosario Ampliado ({datasetCounts.glossary} Términos)
                  </h2>
                  <p style={{ margin: 0, fontSize: 13.2, color: 'var(--ink-muted)', lineHeight: 1.58 }}>
                    Depuramos los 28 errores de extracción y erratas del glosario original (como <em>nirāmisa</em>, que decía «ser mundano» cuando significa exactamente lo contrario: «no mundano / espiritual»), sumamos <strong>38 términos fundamentales nuevos</strong> (como <em>sutta, āgama, nikāya, ekāyana magga, Tathāgata, abhijjhādomanassa</em>) y conectamos cada entrada con ejemplos reales extraídos de los 152 suttas.
                  </p>
                </div>
                <button className="btn btn-primary" onClick={() => onNavigate('glossary')}>
                  <BookA size={14} /> Abrir Glosario ahora
                </button>
              </div>
            </div>

            <div className="grid-2" style={{ gap: 14 }}>
              <div className="card" style={{ marginBottom: 0 }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 17.5, margin: '0 0 8px' }}>
                  Qué trae cada ficha enriquecida
                </h3>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.62 }}>
                  <li><strong>Equivalente Sánscrito (IAST):</strong> 248 entradas llevan su cognado exacto (<em>sutta → sūtra, sati → smṛti, suññatā → śūnyatā</em>), y podés buscar directamente por el término en Sánscrito.</li>
                  <li><strong>Nivel de riesgo doctrinal:</strong> etiquetas <code>CRÍTICO</code> (25), <code>ALTO</code> y <code>MEDIO</code> para saber qué palabras cambian el sentido entero de un sutta si se traducen mal.</li>
                  <li><strong>Comparativa de maestros en 7 idiomas:</strong> ES (Nandisena · Romero/Bodhi · Bosque), EN (Bodhi · Sujato · Ñāṇamoli · Ṭhānissaro), PT (Beisert), ZH (Trad/Simp + Pinyin), FR, DE e IT.</li>
                  <li><strong>Etimología, matices y alerta de trampas:</strong> advierte contra falsos amigos clásicos (como traducir <em>vedanā</em> por «sentimiento»).</li>
                  <li><strong>Ejemplos reales del Majjhima Nikāya:</strong> 600 de los {datasetCounts.glossary} términos (97,1%) muestran citas auténticas en Pāli y Español con botón directo <strong>Abrir MN X</strong>.</li>
                </ul>
              </div>

              <div className="card" style={{ marginBottom: 0 }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 17.5, margin: '0 0 8px' }}>
                  3 herramientas extra dentro del Glosario
                </h3>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.8, color: 'var(--ink-muted)', lineHeight: 1.62 }}>
                  <li><strong>Pop-up enriquecido mientras leés:</strong> al hacer clic en una palabra Pāli subrayada dentro de cualquier sutta, ahora el pop-up muestra el Sánscrito, la equivalencia de Nandisena/Bodhi/Chino, la alerta de trampa y una cita MN real.</li>
                  <li><strong>Pestaña «Fórmulas Canónicas Fijas»:</strong> las 12 frases que se repiten en todo el Canon (<em>Evaṃ me sutaṃ</em>, <em>Tiratana</em>, <em>Imasmiṃ sati idaṃ hoti</em>, etc.) comparadas en Pāli, Sánscrito y 7 idiomas.</li>
                  <li><strong>Pestaña «Puente Pāli ↔ Sánscrito»:</strong> las 15 leyes fonéticas regulares que te permiten reconocer al instante cualquier palabra entre tradiciones Theravāda y Mahāyāna/Āgama.</li>
                </ul>
                {onOpenSutta && (
                  <div style={{ marginTop: 10 }}>
                    <button className="btn" style={{ fontSize: 12 }} onClick={() => onOpenSutta(10)}>
                      <BookOpen size={13} /> Probar pop-ups en MN 10 (Satipaṭṭhāna)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 4: TRANSPARENT ORIGIN OF DATA, CALCULATIONS & PRIVACY
        ===================================================================== */}
        {manualTab === 'sources' && (
          <div className="card" style={{ borderLeft: '4px solid var(--accent)', marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <ShieldCheck size={18} color="var(--accent)" />
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, margin: 0 }}>
                De dónde sale cada texto, número y cálculo de la Enciclopedia
              </h2>
            </div>

            <div className="grid-2" style={{ gap: 16, fontSize: 12.9, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>
                  <BookOpen size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                  Textos Canónicos (0% traducción automática en lectura)
                </div>
                <p style={{ margin: '0 0 12px' }}>
                  <strong>Español:</strong> {datasetCounts.suttas} suttas íntegros de la edición <em>Pariyatti Press</em> (Miguel A. Romero sobre Bhikkhu Ñāṇamoli y Ven. Bhikkhu Bodhi) + <strong>{datasetCounts.notes.toLocaleString('es-AR')} notas eruditas</strong> de Bhikkhu Bodhi y del comentario <em>Papañcasūdanī (MA)</em>.<br />
                  <strong>Inglés + Pāli raíz:</strong> Los 152 suttas completos de <strong>Ven. Bhikkhu Sujato</strong> y el texto Pāli <em>Mahāsaṅgīti</em> (SuttaCentral, licencia CC0 Dominio Público), empaquetados 100% offline.
                </p>

                <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>
                  <Compass size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                  Cómo se calculan las distancias en el Atlas
                </div>
                <p style={{ margin: '0 0 12px' }}>
                  Cada una de las {datasetCounts.places} ciudades tiene coordenadas GPS arqueológicas verificadas. La calculadora <code>A → B</code> obtiene primero la distancia geodésica real (fórmula de Haversine), la multiplica por <strong>×1,22</strong> (factor promedio de ruta terrestre antigua), la divide por <strong>12 km</strong> para obtener <strong>yojanas</strong>, y la divide por <strong>22 km/día</strong> para estimar días de caminata monástica.
                </p>

                <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>
                  <BookA size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                  Cómo se armó el Glosario Ampliado ({datasetCounts.glossary} términos)
                </div>
                <p style={{ margin: 0 }}>
                  Combina automáticamente el glosario clásico del Majjhima Nikāya (depurado de 28 errores de extracción PDF) + los 203 términos de <code>matriz_terminologia_multilingue.json</code> + búsqueda automática de oraciones reales sobre los 152 suttas Pāli/ES de la propia app (600 términos con citas verificadas MN X.§Y).
                </p>
              </div>

              <div>
                <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>
                  <Languages size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                  Cómo se calcula el puntaje del Laboratorio Traductor
                </div>
                <p style={{ margin: '0 0 12px' }}>
                  Al seleccionar un pasaje, el detector escanea el Pāli raíz por frontera de palabra (excluyendo nombres propios como <em>Kammāsadhamma</em> o fórmulas marco para evitar falsos positivos). Luego el auditor verifica cada término esperado en el idioma destino (incluyendo plurales y sinónimos chinos modernos) y calcula <code>encontrados ÷ verificables × 100</code>. Las alertas <code>⚠</code> marcan trampas doctrinales conocidas.
                </p>

                <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>
                  <Cloud size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                  Privacidad, Modo Offline, API Keys y Firebase
                </div>
                <p style={{ margin: '0 0 12px' }}>
                  La Enciclopedia entera funciona <strong>100% sin internet</strong>. Si ingresás una API Key en el Laboratorio Traductor (Gemini, OpenAI o Anthropic), se guarda <strong>únicamente en el almacenamiento local de tu computadora</strong> y jamás sube a la nube. Tus subrayados y notas solo se sincronizan en <strong>Cloud Firestore</strong> si activás tu perfil personal en <em>Mi Estudio</em>.
                </p>

                <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>
                  <Volume2 size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                  Atajos de teclado útiles
                </div>
                <p style={{ margin: 0 }}>
                  <code>Esc</code> cierra cualquier pop-up o barra flotante · <code>A-</code> / <code>A+</code> ajusta el tamaño de lectura · el botón Luna/Sol cambia entre modo papel cálido y modo nocturno · el número de versión abajo a la izquierda abre el gestor de actualizaciones.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <SourcesExplorerModal
        isOpen={sourcesModal.open}
        initialTab={sourcesModal.tab}
        refDb={refDb}
        onClose={() => setSourcesModal((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
