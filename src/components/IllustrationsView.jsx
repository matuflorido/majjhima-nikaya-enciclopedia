import React, { useState } from 'react';
import { BookOpen, Layers, Maximize2, X } from 'lucide-react';

export const SUTTA_ILLUSTRATIONS = {
  7: {
    id: 'cloth',
    title: 'El símil del paño limpio y el agua pura',
    mn: 7,
    chapter: 13,
    img: './illustrations/ill_cloth_mn7.jpg',
    theme: 'Purificación mental y las cuatro moradas divinas',
    quote: '«Así como un paño puro y limpio, al ser sumergido por un tintorero en cualquier tinte, tomaría bien el color puro, así también cuando la mente no está contaminada cabe esperar un buen destino.» (MN 7.2–4)'
  },
  21: {
    id: 'ganges',
    title: 'Una mente vasta como el Ganges y el cielo abierto',
    mn: 21,
    chapter: 12,
    img: './illustrations/ill_ganges_mn21.jpg',
    theme: 'Benevolencia amorosa (Mettā) y paciencia inquebrantable',
    quote: '«Debemos entrenarnos así: nuestras mentes permanecerán inalteradas, no pronunciaremos malas palabras, permaneceremos compasivos, con una mente vasta, exaltada e inmensurable como el río Ganges y el espacio abierto.» (MN 21.14–20)'
  },
  22: {
    id: 'raft',
    title: 'El símil de la balsa en la otra orilla',
    mn: 22,
    chapter: 16,
    img: './illustrations/ill_raft_mn22.jpg',
    theme: 'Desapego incluso respecto a las doctrinas',
    quote: '«El Dhamma es similar a una balsa: tiene el propósito de cruzar, no el propósito de aferrarse a ella. Incluso los estados buenos deben abandonarse, cuánto más los malos.» (MN 22.13–14)'
  },
  28: {
    id: 'elephant',
    title: 'La gran huella del elefante y las Cuatro Verdades',
    mn: 28,
    chapter: 1,
    img: './illustrations/ill_elephant_mn28.jpg',
    theme: 'Las Cuatro Nobles Verdades y los cuatro elementos',
    quote: '«Así como dentro de la huella de un elefante cabe la huella de cualquier ser viviente que camina, así también todos los estados saludables pueden incluirse en las Cuatro Nobles Verdades.» (MN 28.2)'
  },
  29: {
    id: 'heartwood',
    title: 'El duramen del árbol: la meta de la vida santa',
    mn: 29,
    chapter: 17,
    img: './illustrations/ill_heartwood_mn29.jpg',
    theme: 'Liberación inquebrantable de la mente',
    quote: '«Esta vida santa no tiene por beneficio las ganancias, el honor ni la fama, ni siquiera la virtud o la concentración por sí solas. Es la inquebrantable liberación de la mente la meta de esta vida santa, su duramen y su fin.» (MN 29.7)'
  },
  38: {
    id: 'dependent',
    title: 'El Origen Dependiente (Paṭicca Samuppāda)',
    mn: 38,
    chapter: 2,
    img: './illustrations/ill_dependent_mn38.jpg',
    theme: 'Condicionalidad universal de todo fenómeno',
    quote: '«Cuando esto existe, aquello llega a ser; con el surgimiento de esto, aquello surge. Cuando esto no existe, aquello no llega a ser; con el cese de esto, aquello cesa.» (MN 38.17)'
  },
  63: {
    id: 'arrow',
    title: 'El símil de la flecha envenenada',
    mn: 63,
    chapter: 16,
    img: './illustrations/ill_arrow_mn63.jpg',
    theme: 'Urgencia práctica frente a especulaciones metafísicas',
    quote: '«¿Por qué no he declarado si el mundo es eterno o no eterno? Porque no es beneficioso ni conduce a la paz ni al Nibbāna. Lo que sí he declarado es el sufrimiento, su origen, su cese y el camino que conduce a su cese.» (MN 63.5–10)'
  },
  72: {
    id: 'fire',
    title: 'El fuego extinguido ante Vacchagotta',
    mn: 72,
    chapter: 17,
    img: './illustrations/ill_fire_mn72.jpg',
    theme: 'Nibbāna más allá de las categorías del ser y el no-ser',
    quote: '«Cuando el fuego delante de ti se extingue por falta de combustible, si alguien preguntara: "¿hacia qué dirección ha ido ese fuego: este, oeste, norte o sur?", esa pregunta no se aplica.» (MN 72.19)'
  },
  86: {
    id: 'angulimala',
    title: 'El encuentro con Aṅgulimāla en el bosque',
    mn: 86,
    chapter: 18,
    img: './illustrations/ill_angulimala_mn86.jpg',
    theme: 'Transformación radical y compasión del Buda',
    quote: '«Yo me he detenido, Aṅgulimāla, para siempre, habiendo depuesto la violencia hacia todos los seres; pero tú no tienes moderación con los seres vivos. Por eso yo estoy detenido y tú no te has detenido.» (MN 86.6)'
  },
  118: {
    id: 'breath',
    title: 'Atención plena en la respiración bajo el árbol',
    mn: 118,
    chapter: 10,
    img: './illustrations/ill_breath_mn118.jpg',
    theme: 'Ānāpānassati y los cuatro fundamentos de la atención plena',
    quote: '«Un bhikkhu, habiendo ido al bosque o a la raíz de un árbol o a una choza vacía, se sienta con las piernas cruzadas, el cuerpo erguido… Entrena así: inhalaré contemplando la transitoriedad.» (MN 118.17–21)'
  },
  121: {
    id: 'emptiness',
    title: 'El descenso puro y progresivo a la vacuidad',
    mn: 121,
    chapter: 5,
    img: './illustrations/ill_emptiness_mn121.jpg',
    theme: 'Suññatā: vacío de perturbaciones y claridad presente',
    quote: '«Lo considera vacío de lo que no está allí, pero en cuanto a lo que permanece allí, entiende aquello que está presente así: "Esto está presente". Este es su descenso puro, genuino y sin distorsiones a la vacuidad.» (MN 121.4)'
  },
  146: {
    id: 'lamp',
    title: 'La lámpara de aceite y la transitoriedad',
    mn: 146,
    chapter: 3,
    img: './illustrations/ill_lamp_mn146.jpg',
    theme: 'Anicca en las sensaciones y las seis bases sensoriales',
    quote: '«Mientras esta lámpara de aceite arde, su aceite, mecha y llama son transitorios y están sujetos a cambios y, por ende, su resplandor debe ser transitorio… Con el cese de su condición correspondiente, la sensación cesa.» (MN 146.9)'
  }
};

export const CHAPTER_ILLUSTRATIONS = {
  1: SUTTA_ILLUSTRATIONS[28],
  2: SUTTA_ILLUSTRATIONS[38],
  3: SUTTA_ILLUSTRATIONS[146],
  5: SUTTA_ILLUSTRATIONS[121],
  10: SUTTA_ILLUSTRATIONS[118],
  12: SUTTA_ILLUSTRATIONS[21],
  13: SUTTA_ILLUSTRATIONS[7],
  16: SUTTA_ILLUSTRATIONS[22],
  17: SUTTA_ILLUSTRATIONS[29],
  18: SUTTA_ILLUSTRATIONS[86]
};

const GALLERY_COPY = {
  en: {
    kicker: 'Sepia Ink & Watercolor Collection · Original Artworks',
    title: 'Illustrated Gallery of the Majjhima Nikāya',
    sub: 'Canonical similes and scenes painted specifically for this encyclopedia. Click any artwork to enlarge or open its discourse and chapter.',
    zoom: 'Enlarge',
    read: 'Read MN',
    chapter: 'Chapter'
  },
  es: {
    kicker: 'Colección Pintada en Tinta Sepia y Acuarela · Obras Originales',
    title: 'Galería Ilustrada del Majjhima Nikāya',
    sub: 'Símiles y escenas canónicas pintadas especialmente para esta enciclopedia. Hacé clic en cualquier obra para ampliarla o abrí directamente el discurso y capítulo asociados.',
    zoom: 'Ampliar',
    read: 'Leer MN',
    chapter: 'Ver Capítulo'
  },
  pt: {
    kicker: 'Coleção Pintada em Tinta Sépia e Aquarela · Obras Originais',
    title: 'Galeria Ilustrada do Majjhima Nikāya',
    sub: 'Símiles e cenas canônicas pintadas especialmente para esta enciclopédia. Clique em qualquer obra para ampliar ou abra diretamente o discurso e capítulo.',
    zoom: 'Ampliar',
    read: 'Ler MN',
    chapter: 'Ver Capítulo'
  },
  zh: {
    kicker: '手繪水彩與墨韻典藏 · 原創插畫集',
    title: '《中部經典》大譬喻插畫館',
    sub: '專為本百科繪製的經典譬喻與佛陀說法場景。點擊畫作可放大欣賞，或直接開啟對應經典與主題章節。',
    zoom: '放大',
    read: '閱讀 MN',
    chapter: '查看第'
  }
};

export default function IllustrationsView({ lang = 'en', onOpenSutta, onOpenChapter }) {
  const [lightbox, setLightbox] = useState(null);
  const items = Object.values(SUTTA_ILLUSTRATIONS);
  const c = GALLERY_COPY[lang] || GALLERY_COPY.en;

  return (
    <div className="content-scroll">
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--gold)' }}>
          {c.kicker} ({items.length})
        </div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, margin: '4px 0 6px' }}>
          {c.title}
        </h1>
        <p style={{ color: 'var(--ink-muted)', fontSize: 14, marginBottom: 22 }}>
          {c.sub}
        </p>

        <div className="grid-2" style={{ gap: 18 }}>
          {items.map((item) => (
            <div key={item.id} className="ill-card">
              <div style={{ position: 'relative', cursor: 'zoom-in' }} onClick={() => setLightbox(item)}>
                <img src={item.img} alt={item.title} className="ill-media" />
                <span style={{
                  position: 'absolute', bottom: 8, right: 8,
                  background: 'rgba(20,24,20,0.68)', color: '#FFF',
                  padding: '3px 8px', borderRadius: 6, fontSize: 11,
                  display: 'inline-flex', alignItems: 'center', gap: 4
                }}>
                  <Maximize2 size={11} /> {c.zoom}
                </span>
              </div>
              <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                  <span className="badge-mn">MN {item.mn}</span>
                  <span className="badge-gold">#{item.chapter}</span>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-subtle)' }}>{item.theme}</span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18.5, margin: '2px 0 8px' }}>
                  {item.title}
                </h3>
                <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 13.5, lineHeight: 1.56, color: 'var(--ink-muted)', margin: '0 0 14px', flex: 1 }}>
                  {item.quote}
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" onClick={() => onOpenSutta(item.mn)}>
                    <BookOpen size={13} /> {c.read} {item.mn}
                  </button>
                  <button className="btn" onClick={() => onOpenChapter(item.chapter)}>
                    <Layers size={13} /> {c.chapter} {item.chapter}{lang === 'zh' ? '章' : ''}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox modal */}
        {lightbox && (
          <div
            onClick={() => setLightbox(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 100,
              background: 'rgba(18, 16, 13, 0.86)', backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 28
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: 960, width: '100%', background: 'var(--bg-elev)',
                borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.55)'
              }}
            >
              <div style={{ position: 'relative' }}>
                <img src={lightbox.img} alt={lightbox.title} style={{ width: '100%', display: 'block', maxHeight: '62vh', objectFit: 'cover' }} />
                <button
                  className="btn"
                  style={{ position: 'absolute', top: 12, right: 12, padding: 6 }}
                  onClick={() => setLightbox(null)}
                >
                  <X size={16} />
                </button>
              </div>
              <div style={{ padding: '18px 22px' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                  <span className="badge-mn">MN {lightbox.mn}</span>
                  <span className="badge-gold">Capítulo {lightbox.chapter}</span>
                  <span style={{ fontSize: 12, color: 'var(--ink-subtle)' }}>{lightbox.theme}</span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '2px 0 8px' }}>{lightbox.title}</h2>
                <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 14.5, lineHeight: 1.6, color: 'var(--ink-muted)', margin: '0 0 14px' }}>
                  {lightbox.quote}
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" onClick={() => { setLightbox(null); onOpenSutta(lightbox.mn); }}>
                    <BookOpen size={13} /> Leer MN {lightbox.mn}
                  </button>
                  <button className="btn" onClick={() => { setLightbox(null); onOpenChapter(lightbox.chapter); }}>
                    <Layers size={13} /> Ir al Capítulo {lightbox.chapter}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
