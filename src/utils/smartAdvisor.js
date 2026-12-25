import { normalizeText } from './searchEngine';

// Curated Theravada doctrinal guidance guides for the Intelligent Search Assistant.
// Each guide offers disambiguation questions ("¿Qué ángulo estás buscando?"),
// progressive reading paths, and direct links to exact suttas/paragraphs & chapters.

export const CONCEPT_GUIDES = [
  {
    id: 'anatta',
    triggers: ['no yo', 'anatta', 'yo', 'identidad', 'ego', 'sakkaya', 'ser', 'alma'],
    title: 'No-yo (Anattā) e Ilusión de Identidad',
    chapterNum: 4,
    overview: 'En el Majjhima Nikāya, anattā no es un dogma teórico sino una investigación directa: todo fenómeno condicionado surge y cesa, por lo que no puede controlarse a voluntad ni considerarse «mío, yo, mi ser».',
    question: '¿Desde qué ángulo querés explorar «No-yo»?',
    angles: [
      { label: 'Argumento clásico (Anicca → Dukkha → Anattā)', desc: 'El diálogo paso a paso sobre los 5 agregados', sutta: 22, para: '26', query: 'esto no es mio' },
      { label: 'Los 20 modos de la ilusión de identidad (sakkāyadiṭṭhi)', desc: 'Cómo la mente fabrica un «yo» en cada agregado', sutta: 44, para: '7', query: 'identidad' },
      { label: 'No-yo en los seis sentidos (Chachakka)', desc: 'Por qué ojo, oído, mente y conciencia no son un yo', sutta: 148, para: '10', query: 'es no yo' },
      { label: 'Paradoja: «Si no hay yo, ¿a quién afecta el karma?»', desc: 'Respuesta directa del Buda en la noche de luna llena', sutta: 109, para: '14', query: 'acciones realizadas por el no yo' },
      { label: 'Práctica: cómo soltar la presunción «yo soy»', desc: 'Contemplando transitoriedad y surgimiento/cese', sutta: 62, para: '23', query: 'presuncion' },
      { label: 'Relación entre No-yo y Vacuidad (Suññatā)', desc: '«Esto está vacío de un yo o de lo que pertenece a un yo»', sutta: 43, para: '33', query: 'vacio de un yo' }
    ],
    readingPath: [
      { level: '1 · Entrada clara', mn: 147, note: 'Cūḷarāhulovāda (corto y directo)' },
      { level: '2 · Profundización', mn: 22, note: 'Alagaddūpama (la balsa y no-yo)' },
      { level: '3 · Avanzado', mn: 148, note: 'Chachakka (los seis conjuntos de seis)' }
    ],
    related: ['impermanencia', 'vacuidad', 'cinco agregados', 'kamma', 'origen dependiente']
  },
  {
    id: 'sunnata',
    triggers: ['sunyata', 'sunnata', 'vacuidad', 'vacio', 'sin signo', 'animitta'],
    title: 'Vacuidad (Suññatā) y Concentración sin Signo',
    chapterNum: 5,
    overview: 'El Majjhima Nikāya presenta la vacuidad como práctica meditativa lúcida: vaciar progresivamente la percepción de perturbaciones (y de la noción de un yo) sabiendo siempre con claridad «esto está presente».',
    question: '¿Qué dimensión de la Vacuidad querés estudiar?',
    angles: [
      { label: 'Descenso paso a paso a la vacuidad (8 peldaños)', desc: 'Desde la percepción del bosque hasta la vacuidad suprema', sutta: 121, para: '4', query: 'descenso' },
      { label: 'Cómo entrar y sostener la vacuidad día a día', desc: 'Reclusión, jhānas, postura, habla y revisión mental', sutta: 122, para: '6', query: 'vacuidad internamente' },
      { label: 'Liberación de la mente por la vacuidad', desc: 'Definición de Sāriputta: vacío de yo y vacío de lujuria/odio/ofuscación', sutta: 43, para: '33', query: 'liberacion de la mente a traves de la vacuidad' },
      { label: 'Puente exacto entre Vacuidad e Impermanencia', desc: 'Ver la concentración sin signo como condicionada y transitoria', sutta: 121, para: '11', query: 'concentracion sin signo' },
      { label: 'Morar en el vacío en la vida cotidiana', desc: 'Diálogo del Buda con Sāriputta sobre la ronda diaria', sutta: 151, para: '2', query: 'morada de un gran hombre' }
    ],
    readingPath: [
      { level: '1 · Entrada clara', mn: 121, note: 'Cūḷasuññata (método paso a paso)' },
      { level: '2 · Práctica diaria', mn: 122, note: 'Mahāsuññata (sostenerla en el día)' },
      { level: '3 · Precisión técnica', mn: 43, note: 'Mahāvedalla (§§30–37)' }
    ],
    related: ['no yo', 'impermanencia', 'jhana', 'nibbana']
  },
  {
    id: 'anicca',
    triggers: ['impermanencia', 'transitoriedad', 'transitorio', 'anicca', 'cambio', 'temporal'],
    title: 'Impermanencia / Transitoriedad (Anicca)',
    chapterNum: 3,
    overview: 'En esta traducción española, anicca suele traducirse como «transitoriedad». Es la llave operativa para soltar el aferramiento al observar que cuerpo, sensaciones, sentidos y hasta los jhānas surgen y cesan.',
    question: '¿Cómo querés abordar la Impermanencia?',
    angles: [
      { label: 'Los símiles de la lámpara de aceite y el gran árbol', desc: 'Explicación clarísima de por qué las sensaciones no pueden ser permanentes', sutta: 146, para: '9', query: 'lampara de aceite' },
      { label: 'Impermanencia en el cuerpo y los 4 elementos', desc: 'Si hasta océanos y montañas cambian, ¿qué queda del cuerpo?', sutta: 28, para: '7', query: 'elemento tierra externo' },
      { label: 'Respiración contemplando la transitoriedad', desc: 'La 4.ª tétrada de Ānāpānassati que lleva al desapego', sutta: 118, para: '21', query: 'contemplando la transitoriedad' },
      { label: 'Aplicar anicca incluso a los jhānas (11 puertas)', desc: 'Todo logro meditativo es condicionado y sujeto al cese', sutta: 52, para: '4', query: 'condicionado y producido volitivamente' },
      { label: 'Contemplar anicca en las 3 sensaciones', desc: 'Agradable, dolorosa y neutra surgen dependientes del contacto', sutta: 74, para: '11', query: 'sensacion placentera' }
    ],
    readingPath: [
      { level: '1 · Símiles claros', mn: 146, note: 'Nandakovāda (lámpara y árbol)' },
      { level: '2 · Meditación', mn: 118, note: 'Ānāpānassati (§21 y §27)' },
      { level: '3 · Sobre jhānas', mn: 52, note: 'Aṭṭhakanāgara (11 puertas)' }
    ],
    related: ['no yo', 'sensaciones', 'vacuidad', 'origen dependiente']
  },
  {
    id: 'paticca',
    triggers: ['origen dependiente', 'surgimiento condicionado', 'origen condicionado', 'paticca', 'condicionalidad', 'eslabones', 'dependiente'],
    title: 'Origen Dependiente (Paṭicca Samuppāda)',
    chapterNum: 2,
    overview: 'Explica cómo surge y cesa toda la masa del sufrimiento a través de 12 eslabones condicionados (sin un alma inmutable ni un creador externo). «Quien ve el origen dependiente ve el Dhamma» (MN 28.28).',
    question: '¿Qué parte del Origen Dependiente querés explorar?',
    angles: [
      { label: 'La fórmula breve universal («Cuando esto existe…»)', desc: 'El principio general de condicionalidad en 2 líneas', sutta: 38, para: '17', query: 'cuando esto existe' },
      { label: 'Los 12 eslabones explicados uno por uno', desc: 'Exposición exhaustiva de Sāriputta sobre cada eslabón', sutta: 9, para: '21', query: 'origen dependiente' },
      { label: 'Conciencia condicionada (refutación a Sāti)', desc: 'Por qué la conciencia no es un alma fija que viaja de vida en vida', sutta: 38, para: '7', query: 'conciencia depende de' },
      { label: 'Los cuatro nutrimentos y el anhelo (taṇhā)', desc: 'Qué alimenta la existencia y cómo cortar la cadena', sutta: 38, para: '14', query: 'nutrimentos' }
    ],
    readingPath: [
      { level: '1 · Fórmula central', mn: 115, note: 'Bahudhātuka (§11)' },
      { level: '2 · Relato y refutación', mn: 38, note: 'Mahātaṇhāsaṅkhaya' },
      { level: '3 · Análisis eslabón a eslabón', mn: 9, note: 'Sammādiṭṭhi (§§21–68)' }
    ],
    related: ['cuatro nobles verdades', 'sensaciones', 'bases sensoriales', 'no yo']
  },
  {
    id: 'salayatana',
    triggers: ['sentidos', 'bases sensoriales', 'esfera de los sentidos', 'salayatana', 'contacto', 'papanca', 'proliferacion', 'ojo'],
    title: 'Las Seis Bases Sensoriales (Saḷāyatana) y Proliferación',
    chapterNum: 7,
    overview: 'Analiza cómo el encuentro entre órgano (ojo… mente), objeto y conciencia produce contacto, sensación, percepción y proliferación conceptual (papañca), y cómo entrenar las facultades sensoriales.',
    question: '¿Qué aspecto de los sentidos querés investigar?',
    angles: [
      { label: 'Cómo nace la proliferación mental (Papañca)', desc: 'El célebre encadenamiento de La Bola de Miel', sutta: 18, para: '16', query: 'proliferacion' },
      { label: 'Los 6 conjuntos de 6 (órgano, objeto, conciencia, contacto, sensación, deseo)', desc: 'Mapa completo de la experiencia sensorial', sutta: 148, para: '4', query: 'seis conjuntos' },
      { label: 'Las 36 posiciones de los seres (alegría, dolor, ecuanimidad)', desc: 'Diferencia entre vida hogareña y renuncia en los sentidos', sutta: 137, para: '8', query: 'basados en la renuncia' },
      { label: 'Desarrollo supremo de las facultades sensoriales', desc: 'Cómo el arahant transforma instantáneamente lo agradable/desagradable', sutta: 152, para: '4', query: 'desarrollo de las facultades' }
    ],
    readingPath: [
      { level: '1 · Mecánica mental', mn: 18, note: 'Madhupiṇḍika (Bola de miel)' },
      { level: '2 · Mapa completo', mn: 148, note: 'Chachakka' },
      { level: '3 · Maestría sensorial', mn: 152, note: 'Indriyabhāvanā' }
    ],
    related: ['sensaciones', 'no yo', 'impermanencia', 'origen dependiente']
  },
  {
    id: 'meditacion',
    triggers: ['meditacion', 'atencion plena', 'satipatthana', 'respiracion', 'anapanassati', 'mindfulness', 'jhana', 'concentracion', 'samadhi'],
    title: 'Meditación, Atención Plena, Respiración y Jhānas',
    chapterNum: 10,
    overview: 'El Majjhima Nikāya contiene los manuales de meditación más importantes de todo el budismo: los 4 fundamentos de la atención plena, los 16 pasos de la respiración, los 4 jhānas y el manejo de pensamientos.',
    question: '¿Qué práctica meditativa estás buscando?',
    angles: [
      { label: 'Los 4 Fundamentos de la Atención Plena (Satipaṭṭhāna)', desc: 'Cuerpo, sensaciones, mente y fenómenos de la experiencia', sutta: 10, para: '2', query: 'fundamentos de la atencion plena' },
      { label: '16 pasos de la Respiración (Ānāpānassati)', desc: 'Cómo la respiración cumple Satipaṭṭhāna y los 7 factores', sutta: 118, para: '15', query: 'inhalare' },
      { label: '5 técnicas para aquietar pensamientos distractores', desc: 'Manual práctico de emergencia para la mente agitada', sutta: 20, para: '3', query: 'pensamientos' },
      { label: 'Los 4 Jhānas y absorciones inmateriales', desc: 'Descripción paso a paso y cómo ir más allá de ellos', sutta: 111, para: '3', query: 'primer jhana' },
      { label: 'Vivir lúcido en el momento presente (Una noche excelente)', desc: 'No perseguir el pasado ni esperar el futuro', sutta: 131, para: '3', query: 'pasado' }
    ],
    readingPath: [
      { level: '1 · Base diaria', mn: 118, note: 'Ānāpānassati (respiración)' },
      { level: '2 · Mapa integral', mn: 10, note: 'Satipaṭṭhāna' },
      { level: '3 · Profundidad', mn: 111, note: 'Anupada (análisis de Sāriputta)' }
    ],
    related: ['vacuidad', 'impermanencia', 'pensamientos', 'moradas divinas']
  },
  {
    id: 'kamma',
    triggers: ['karma', 'kamma', 'accion', 'renacimiento', 'etica', 'preceptos', 'sila', 'habla'],
    title: 'Kamma (Acción), Ética y Renacimiento',
    chapterNum: 15,
    overview: 'El Buda refuta tanto el fatalismo («todo está determinado por karma pasado») como el nihilismo, mostrando la ley sutil de la intención, la acción y sus frutos presentes y futuros.',
    question: '¿Qué aspecto de Kamma y Ética querés consultar?',
    angles: [
      { label: 'Por qué el kamma no es simplista (Exposición mayor)', desc: 'El Buda desarma 4 generalizaciones erróneas sobre el karma', sutta: 136, para: '8', query: 'kamma' },
      { label: 'Cómo las acciones moldean los destinos (Exposición menor)', desc: 'Diálogo con el joven Subha sobre longevidad, salud y sabiduría', sutta: 135, para: '4', query: 'herederos de sus acciones' },
      { label: '4 tipos de kamma (oscuro, luminoso, mixto y el que termina el kamma)', desc: 'Enseñanza a los ascetas del perro y el buey', sutta: 57, para: '7', query: 'kamma oscuro' },
      { label: 'Criterios del habla correcta (¿cuándo hablar o callar?)', desc: 'Verdadero, beneficioso, oportuno y agradable/desagradable', sutta: 58, para: '7', query: 'lenguaje' },
      { label: 'Autoexamen de intenciones (el espejo de Rāhula)', desc: 'Revisar cada acto físico, verbal y mental antes, durante y después', sutta: 61, para: '8', query: 'espejo' }
    ],
    readingPath: [
      { level: '1 · Práctica diaria', mn: 61, note: 'Consejo a Rāhula (el espejo)' },
      { level: '2 · Ley de acción', mn: 135, note: 'Cūḷakammavibhaṅga' },
      { level: '3 · Matices profundos', mn: 136, note: 'Mahākammavibhaṅga' }
    ],
    related: ['no yo', 'virtud', 'cuatro nobles verdades']
  },
  {
    id: 'nibbana',
    triggers: ['nibbana', 'nirvana', 'liberacion', 'arahant', 'iluminacion', 'despertar', 'inmortal', 'cese'],
    title: 'Nibbāna, Liberación y el Arahant',
    chapterNum: 17,
    overview: 'La meta suprema de la vida santa (el «duramen»): extinción de la codicia, el odio y la ofuscación, más allá de las categorías conceptuales de existencia o aniquilación.',
    question: '¿Qué querés comprender sobre Nibbāna y la Liberación?',
    angles: [
      { label: 'El símil del fuego apagado (¿a dónde va un arahant?)', desc: 'Por qué las categorías «existe / no existe» no aplican', sutta: 72, para: '15', query: 'fuego' },
      { label: 'El duramen: distinguir la meta real de logros intermedios', desc: 'Ni fama, ni virtud ni jhānas por sí solos son la meta final', sutta: 29, para: '2', query: 'duramen' },
      { label: 'Las 7 clases de discípulos nobles', desc: 'Desde quien sigue por fe hasta el liberado de ambas formas', sutta: 70, para: '14', query: 'liberado' },
      { label: 'Nibbāna como la salud suprema (símil del ciego de nacimiento)', desc: 'Diálogo con el hedonista Māgandiya', sutta: 75, para: '19', query: 'salud' }
    ],
    readingPath: [
      { level: '1 · Meta clara', mn: 29, note: 'Mahāsāropama (el duramen)' },
      { level: '2 · Símil clásico', mn: 72, note: 'Aggivacchagotta (el fuego)' },
      { level: '3 · Verificación', mn: 112, note: 'Chabbisodhana (pureza séxtuple)' }
    ],
    related: ['vacuidad', 'impermanencia', 'cuatro nobles verdades', 'no yo']
  },
  {
    id: 'sufrimiento',
    triggers: ['sufrimiento', 'dukkha', 'cuatro nobles verdades', 'verdades', 'dolor', 'angustia', 'tristeza', 'pesar'],
    title: 'Las Cuatro Nobles Verdades y el Sufrimiento (Dukkha)',
    chapterNum: 1,
    overview: 'El marco médico del Buda: diagnosticar el sufrimiento, identificar su causa (el anhelo), confirmar su cese y recorrer el Noble Óctuple Sendero.',
    question: '¿Por dónde querés explorar el Sufrimiento y las Cuatro Verdades?',
    angles: [
      { label: 'Definición completa de las Cuatro Nobles Verdades', desc: 'Análisis detallado de Sāriputta sobre cada verdad y el sendero', sutta: 141, para: '10', query: 'noble verdad del sufrimiento' },
      { label: 'Por qué el dolor nace de lo que amamos', desc: 'El conmovedor diálogo del rey Pasenadi y la reina Mallikā', sutta: 87, para: '3', query: 'queridos' },
      { label: 'Gratificación, peligro y escape en placeres y sensaciones', desc: 'Análisis completo de la «masa del sufrimiento»', sutta: 13, para: '7', query: 'peligro' },
      { label: 'La huella del elefante: cómo todo cabe en las 4 Verdades', desc: 'Exposición de Sāriputta uniendo 4 verdades y 4 elementos', sutta: 28, para: '2', query: 'huella de un elefante' }
    ],
    readingPath: [
      { level: '1 · Definición clara', mn: 141, note: 'Saccavibhaṅga' },
      { level: '2 · Corazón humano', mn: 87, note: 'Piyajātika' },
      { level: '3 · Síntesis profunda', mn: 28, note: 'Mahāhatthipadopama' }
    ],
    related: ['origen dependiente', 'sensaciones', 'impermanencia', 'nibbana']
  },
  {
    id: 'mente_emociones',
    triggers: ['pensamientos', 'ira', 'enojo', 'miedo', 'deseo', 'obstaculos', 'impedimentos', 'corrupciones', 'asava', 'mente', 'calma', 'metta', 'compasion'],
    title: 'Mente, Pensamientos, Emociones y Moradas Divinas',
    chapterNum: 13,
    overview: 'Herramientas psicológicas concretas del Buda para transformar pensamientos nocivos, superar el miedo, disolver el rencor y cultivar benevolencia amorosa (mettā) y ecuanimidad.',
    question: '¿Qué herramienta mental estás buscando?',
    angles: [
      { label: '7 métodos para disolver todas las corrupciones (āsavas)', desc: 'Visión, restricción, uso adecuado, paciencia, evitar, remover, cultivar', sutta: 2, para: '3', query: 'corrupciones' },
      { label: '5 tácticas ante pensamientos obsesivos o distractores', desc: 'Desde cambiar de signo hasta relajar la formación del pensamiento', sutta: 20, para: '3', query: 'pensamientos nocivos' },
      { label: 'Cómo venció el Buda el miedo y el pavor en el bosque', desc: 'Enfrentar el miedo en la postura exacta en que surge', sutta: 4, para: '20', query: 'miedo y pavor' },
      { label: 'Paciencia y benevolencia inquebrantable (El símil de la sierra)', desc: 'Mantener una mente vasta como el Ganges ante ofensas', sutta: 21, para: '10', query: 'sierra' },
      { label: 'Limpiar las 16 impurezas del corazón (El símil del paño)', desc: 'Purificación interior y las 4 moradas divinas', sutta: 7, para: '3', query: 'impurezas de la mente' }
    ],
    readingPath: [
      { level: '1 · Práctico inmediato', mn: 20, note: 'Vitakkasaṇṭhāna (5 métodos)' },
      { level: '2 · Mapa completo', mn: 2, note: 'Sabbāsava (7 métodos)' },
      { level: '3 · Corazón inquebrantable', mn: 21, note: 'Kakacūpama (la sierra)' }
    ],
    related: ['meditacion', 'kamma', 'sufrimiento', 'sensaciones']
  },
  {
    id: 'muerte',
    triggers: ['muerte', 'enfermedad', 'morir', 'duelo', 'desapego', 'lecho', 'dolor fisico'],
    title: 'Enfermedad, Muerte y Desapego Final',
    chapterNum: 19,
    overview: 'Algunos de los discursos más conmovedores del Canon: consejos de Sāriputta al lecho de muerte y enseñanzas sobre cómo enfrentar el dolor físico extremo sin aferramiento.',
    question: '¿Qué enseñanza sobre la enfermedad o la muerte buscás?',
    angles: [
      { label: 'Consejo en el lecho de muerte de Anāthapiṇḍika', desc: 'El célebre entrenamiento gradual del desapego enseñado a un laico', sutta: 143, para: '5', query: 'no me aferrare' },
      { label: 'Enfermedad grave y visión directa del cese (Channa)', desc: 'No aferrarse a las seis bases sensoriales ante el dolor extremo', sutta: 144, para: '9', query: 'Channa' },
      { label: 'Sensación dolorosa sin sufrimiento mental (Dīghanakha)', desc: 'Ver las sensaciones físicas como transitorias y dependientes', sutta: 74, para: '10', query: 'sensacion dolorosa' },
      { label: 'El dolor que nace del apego a los seres queridos', desc: 'Reflexión del Buda sobre la pérdida y el apego', sutta: 87, para: '3', query: 'tristeza, lamentacion' }
    ],
    readingPath: [
      { level: '1 · Conmovedor y claro', mn: 143, note: 'Anāthapiṇḍikovāda' },
      { level: '2 · Ante el dolor', mn: 74, note: 'Dīghanakha' },
      { level: '3 · Desapego radical', mn: 144, note: 'Channovāda' }
    ],
    related: ['impermanencia', 'no yo', 'sufrimiento']
  }
];

export function findConceptGuide(rawQuery) {
  const nq = normalizeText(rawQuery).trim();
  if (nq.length < 2) return null;
  // Exact trigger match first, then substring match
  for (const g of CONCEPT_GUIDES) {
    if (g.triggers.some((t) => nq === t)) return g;
  }
  for (const g of CONCEPT_GUIDES) {
    if (g.triggers.some((t) => (t.length >= 4 && (nq.includes(t) || t.includes(nq))))) return g;
  }
  return null;
}

// Search directly across the 1,422 Bhikkhu Bodhi / MA / MT scholarly notes!
export function searchScholarlyNotes(notesBySutta, suttasById, terms, limit = 60) {
  if (!terms || !terms.length) return [];
  const hits = [];
  for (const [mnStr, nList] of Object.entries(notesBySutta)) {
    const mn = parseInt(mnStr, 10);
    const s = suttasById[mn];
    if (!s) continue;
    for (const n of nList) {
      const norm = normalizeText(n.text);
      let score = 0;
      for (const t of terms) {
        if (norm.includes(t)) score += 6;
      }
      if (score > 0) {
        hits.push({ mn, sutta: s, note: n, score });
      }
    }
  }
  hits.sort((a, b) => b.score - a.score || a.mn - b.mn || a.note.num - b.note.num);
  return hits.slice(0, limit);
}
