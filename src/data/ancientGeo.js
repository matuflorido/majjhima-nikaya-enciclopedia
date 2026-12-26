// Scholarly Historical, Anthropological & Archaeological Cartography of Majjhimadesa (c. 500–450 BCE)
// Primary academic authorities synthesized:
// - T.W. Rhys Davids, "Buddhist India" (London / Cambridge, 1903)
// - Joseph E. Schwartzberg, "A Historical Atlas of South Asia" (Oxford Univ. Press / Univ. of Chicago)
// - F.R. & Bridget Allchin, "The Archaeology of Early Historic South Asia" (Cambridge Univ. Press, 1995)
// - Romila Thapar, "From Lineage to State" & "Early India" (Oxford Univ. Press)
// - George Erdosy, "Urbanisation in Early Historic India" (BAR / Oxford, 1988)
// - Robin Coningham et al., "The earliest Buddhist shrine: excavating the birthplace of the Buddha, Lumbini" (Antiquity / Durham Univ., 2013)
// - Alexander Cunningham, "The Ancient Geography of India" (London, 1871) & Archaeological Survey of India (ASI)

// Smooth polygonal/river geometry via Chaikin corner-cutting so borders & rivers look organic (never boxy!)
export function smoothLatLngs(coords, closed = false, iterations = 2) {
  if (!coords || coords.length < 3) return coords || [];
  let pts = coords;
  for (let it = 0; it < iterations; it++) {
    const out = [];
    const len = pts.length;
    if (closed) {
      for (let i = 0; i < len; i++) {
        const p0 = pts[i];
        const p1 = pts[(i + 1) % len];
        out.push([0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]]);
        out.push([0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]]);
      }
    } else {
      out.push(pts[0]);
      for (let i = 0; i < len - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        out.push([0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]]);
        out.push([0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]]);
      }
      out.push(pts[len - 1]);
    }
    pts = out;
  }
  return pts;
}

// 11 High-Fidelity Canonical & Geopolitical Rivers (following actual Gangetic meanders!)
export const ANCIENT_RIVERS = [
  {
    id: 'ganga',
    name: 'Río Gaṅgā (Ganges)',
    pali: 'Gaṅgā',
    note: 'Eje vital de la Segunda Urbanización y frontera geopolítica entre el Reino de Magadha (sur) y la Confederación Vajjī (norte). Principal arteria de barcazas mercantes hacia el golfo de Bengala.',
    weight: 2.9,
    coords: [
      [30.10, 78.29], [29.94, 78.16], [29.55, 78.05], [29.15, 78.08],
      [28.78, 78.14], [28.35, 78.32], [28.02, 78.75], [27.72, 79.18],
      [27.40, 79.62], [27.05, 79.96], [26.75, 80.16], [26.47, 80.36],
      [26.15, 80.72], [25.88, 81.14], [25.62, 81.48], [25.43, 81.88],
      [25.24, 82.24], [25.15, 82.58], [25.18, 82.88], [25.31, 83.02],
      [25.52, 83.22], [25.58, 83.60], [25.57, 83.98], [25.74, 84.38],
      [25.73, 84.72], [25.63, 85.15], [25.52, 85.56], [25.43, 85.98],
      [25.38, 86.47], [25.26, 86.98], [25.28, 87.62], [24.95, 87.88], [24.60, 88.00]
    ],
    labelAt: [25.42, 83.65]
  },
  {
    id: 'yamuna',
    name: 'Río Yamunā',
    pali: 'Yamunā',
    note: 'Gran río occidental de Majjhimadesa: bañaba Indapatta (Kuru), Madhurā (Sūrasena) y Kosambī (Vatsa) hasta fundirse con el Gaṅgā en el cruce sagrado de Payāga (Prayagraj).',
    weight: 2.3,
    coords: [
      [30.12, 77.52], [29.65, 77.22], [29.12, 77.16], [28.65, 77.24],
      [28.20, 77.45], [27.78, 77.62], [27.50, 77.69], [27.18, 78.03],
      [26.96, 78.48], [26.76, 79.02], [26.45, 79.48], [26.14, 79.82],
      [25.92, 80.18], [25.78, 80.56], [25.56, 80.98], [25.34, 81.39],
      [25.38, 81.66], [25.43, 81.88]
    ],
    labelAt: [26.32, 79.55]
  },
  {
    id: 'sarabhu',
    name: 'Río Sarabhū / Sarayū (Ghāgharā)',
    pali: 'Sarabhū',
    note: 'Uno de los cinco grandes ríos del Canon Pāli. Articulaba el corazón agrícola arrocero de Kosala (Sāketa / Ayodhyā) hasta desembocar en el Gaṅgā.',
    weight: 2.2,
    coords: [
      [28.65, 81.25], [28.22, 81.14], [27.78, 81.26], [27.38, 81.38],
      [27.02, 81.68], [26.80, 82.20], [26.68, 82.65], [26.48, 83.12],
      [26.27, 83.52], [26.12, 83.92], [25.92, 84.36], [25.75, 84.70]
    ],
    labelAt: [26.52, 82.92]
  },
  {
    id: 'aciravati',
    name: 'Río Aciravatī (Raptī)',
    pali: 'Aciravatī',
    note: 'Corría directamente junto a las murallas de Sāvatthī, capital de Kosala. Escenario frecuente de los paseos y discursos del Buda en el Majjhima Nikāya.',
    weight: 1.9,
    coords: [
      [28.08, 81.75], [27.78, 81.88], [27.51, 82.05], [27.43, 82.28],
      [27.32, 82.62], [27.14, 82.95], [26.92, 83.22], [26.74, 83.38],
      [26.48, 83.56], [26.28, 83.68]
    ],
    labelAt: [27.18, 82.75]
  },
  {
    id: 'rohini',
    name: 'Río Rohiṇī (Frontera Sakya–Koliya)',
    pali: 'Rohiṇī',
    note: 'Pequeño río del Terai entre las repúblicas Sakya (Kapilavatthu) y Koliya (Devadaha). El Canon Pāli relata que el Buda intervino aquí para impedir una guerra entre ambos clanes por el agua de riego.',
    weight: 1.5,
    coords: [
      [27.74, 83.55], [27.56, 83.52], [27.38, 83.48], [27.16, 83.45],
      [26.94, 83.42], [26.76, 83.39]
    ]
  },
  {
    id: 'sadanira',
    name: 'Río Sadānīrā / Mahī (Gaṇḍakī)',
    pali: 'Sadānīrā',
    note: 'Célebre frontera sagrada e histórica (Śatapatha Brāhmaṇa y Canon Pāli): separaba la esfera de Kosala y Malla (oeste) de la Confederación Vajjī / Videha (este).',
    weight: 2.1,
    coords: [
      [27.75, 83.96], [27.44, 83.91], [27.12, 84.08], [26.86, 84.28],
      [26.62, 84.46], [26.36, 84.72], [26.12, 84.95], [25.88, 85.12],
      [25.68, 85.18]
    ],
    labelAt: [26.76, 84.42]
  },
  {
    id: 'sona',
    name: 'Río Soṇa (Son)',
    pali: 'Soṇa',
    note: 'Frontera occidental natural del núcleo de Magadha. En el siglo V a. C. desembocaba en el Gaṅgā muy cerca de Pāṭaligāma (Patna), creando un triángulo fluvial inexpugnable.',
    weight: 2.0,
    coords: [
      [24.30, 82.95], [24.52, 83.45], [24.72, 83.90], [24.90, 84.19],
      [25.18, 84.50], [25.44, 84.74], [25.66, 84.88]
    ],
    labelAt: [25.05, 84.35]
  },
  {
    id: 'gomati',
    name: 'Río Gomatī',
    pali: 'Gomatī',
    note: 'Límite occidental tradicional del corazón de Kosala frente a Pañcāla; recorre la llanura aluvial hasta desembocar en el Gaṅgā al este de Bārāṇasī.',
    weight: 1.7,
    coords: [
      [28.50, 80.12], [28.05, 80.32], [27.58, 80.52], [27.15, 80.76],
      [26.85, 80.95], [26.52, 81.48], [26.26, 82.06], [25.98, 82.42],
      [25.75, 82.68], [25.51, 83.17]
    ],
    labelAt: [26.52, 81.48]
  },
  {
    id: 'neranjara',
    name: 'Río Nerañjarā (Lilajan / Phalgu)',
    pali: 'Nerañjarā',
    note: 'Río de aguas serenas y bancos de arena clara junto a Uruvelā (Bodh Gayā), donde el Bodhisatta abandonó la mortificación extrema y alcanzó el despertar (MN 26, MN 36).',
    weight: 1.7,
    coords: [
      [24.22, 84.82], [24.48, 84.92], [24.695, 85.00], [24.80, 85.01],
      [25.08, 85.12], [25.36, 85.22]
    ]
  },
  {
    id: 'champa_river',
    name: 'Río Campā (Chandan)',
    pali: 'Campā',
    note: 'Frontera oriental histórica entre el Reino de Magadha y el Reino de Aṅga (documentada en el Canon Pāli y en Rhys Davids / Schwartzberg).',
    weight: 1.5,
    coords: [
      [24.48, 86.78], [24.78, 86.88], [25.05, 86.94], [25.26, 86.96]
    ]
  },
  {
    id: 'kosi',
    name: 'Río Kausikī (Kosī)',
    pali: 'Kausikī',
    note: 'Gran río caudaloso del Himalaya que marcaba el límite oriental de Videha y la Confederación Vajjī.',
    weight: 1.9,
    coords: [
      [27.15, 87.15], [26.75, 87.05], [26.35, 86.88], [25.95, 86.80],
      [25.60, 86.98], [25.41, 87.24]
    ]
  }
];

// 12 Organically Bounded Historical Polities (Mahājanapadas & Gaṇa-saṅghas, c. 500–480 BCE)
// Boundaries trace real river basins & Himalayan foothills (Schwartzberg Pl. III.B.2, Rhys Davids, Allchin, Thapar)
export const ANCIENT_POLITIES = [
  {
    id: 'kuru_realm',
    name: 'KURU',
    fullName: 'Reino de Kuru',
    polityType: 'Monarquía en transición oligárquica',
    capital: 'Indapatta · Kammāsadhamma',
    ruler: 'Linaje real Koravya (mencionado en MN 82)',
    frontiers: 'Cuenca alta entre el río Yamunā (oeste) y el alto Gaṅgā (este), al pie del Siwalik.',
    summary: 'Antiguo corazón védico célebre en el Canon Pāli por la madurez intelectual y ética de su gente. Aquí el Buda expuso el Satipaṭṭhāna Sutta (MN 10) y el Mahānidāna Sutta.',
    anthropology: 'Transición de sociedad pastoral-védica (cerámica Painted Grey Ware) a economía urbana mixta de trigo, cebada y comercio hacia Gandhāra/Taxila.',
    source: 'Rhys Davids (Buddhist India, cap. II) · Schwartzberg Pl. III.B.2 · Erdosy (Oxford)',
    fill: '#7E8F5B',
    stroke: '#47572A',
    labelAt: [29.22, 77.62],
    coords: [
      [29.95, 76.75], [30.08, 77.60], [29.95, 78.18], [29.45, 78.08],
      [28.95, 78.15], [28.45, 78.25], [28.12, 77.82], [28.05, 77.25],
      [28.18, 76.62], [28.80, 76.45], [29.40, 76.55]
    ]
  },
  {
    id: 'surasena_realm',
    name: 'SŪRASENA',
    fullName: 'Reino de Sūrasena',
    polityType: 'Monarquía (Mahājanapada)',
    capital: 'Madhurā (Mathura)',
    ruler: 'Rey Avantiputta (diálogo con Mahā Kaccāna en MN 84)',
    frontiers: 'Ribera occidental del Yamunā medio, al sur de Kuru y al oeste de Pañcāla.',
    summary: 'Nudo comercial vital donde la Uttarāpatha se bifurcaba hacia Avanti y el oeste. En MN 84, Mahā Kaccāna refutó ante su rey la superioridad por nacimiento de las castas.',
    anthropology: 'Sociedad comercial cosmopolita del Yamunā, con fuerte interacción entre mercaderes (vessa), brahmanes y clanes Yādava.',
    source: 'Schwartzberg Pl. III.B.2 · MN 84 · Allchin (Cambridge, 1995)',
    fill: '#C4945B',
    stroke: '#875A24',
    labelAt: [27.08, 77.28],
    coords: [
      [28.05, 76.65], [28.12, 77.62], [27.78, 77.68], [27.45, 77.82],
      [27.15, 78.18], [26.82, 78.42], [26.55, 77.90], [26.68, 77.05],
      [27.15, 76.62], [27.65, 76.58]
    ]
  },
  {
    id: 'pancala_realm',
    name: 'PAÑCĀLA',
    fullName: 'Reino de Pañcāla (Norte y Sur)',
    polityType: 'Monarquía / Confederación',
    capital: 'Ahicchatrā (norte) · Kampilla y Saṅkassa (sur)',
    ruler: 'Reyes de Pañcāla (tradición Brahmadatta)',
    frontiers: 'Entre el río Yamunā (suroeste), el Gaṅgā medio y el río Gomatī (este), hasta el piedemonte himalayo.',
    summary: 'Gran territorio bisagra atravesado por el Gaṅgā y la calzada comercial Uttarāpatha. Las caravanas de 500 carros cruzaban Saṅkassa y Kannauj en su viaje entre Madhurā y Sāvatthī.',
    anthropology: 'Puente ecológico entre la agricultura de secano occidental (trigo) y el arroz húmedo de la llanura media; grandes ciudades fortificadas con fosos y cerámica NBPW temprana.',
    source: 'Cambridge History of India Vol. I · Schwartzberg Pl. III.B.2 · Erdosy (Oxford)',
    fill: '#A3A876',
    stroke: '#5E6634',
    labelAt: [28.08, 79.18],
    coords: [
      [29.45, 78.08], [29.22, 78.95], [28.90, 79.75], [28.50, 80.12],
      [28.05, 80.32], [27.58, 80.52], [27.15, 80.76], [26.75, 80.45],
      [26.32, 80.02], [26.45, 79.48], [26.76, 79.02], [27.15, 78.18],
      [27.78, 77.68], [28.12, 77.82], [28.75, 78.16]
    ]
  },
  {
    id: 'kosala_realm',
    name: 'KOSALA',
    fullName: 'Gran Reino de Kosala',
    polityType: 'Gran Monarquía (Mahājanapada)',
    capital: 'Sāvatthī (norte) · Sāketa / Ayodhyā (sur)',
    ruler: 'Rey Pasenadi de Kosala (gran amigo y mecenas del Buda)',
    frontiers: 'Del río Gomatī al oeste hasta los clanes Sakya y Malla al este; del Himalaya al norte hasta el Gaṅgā y Kāsi al sur.',
    summary: 'La potencia hegemónica occidental durante la vida del Buda. Irrigada por el Aciravatī y el Sarabhū, concentra 76 discursos en Sāvatthī (la mitad de todo el Majjhima Nikāya).',
    anthropology: 'Monarquía burocrática en expansión: recaudación de impuestos sobre arrozales irrigados, comercio gremial (seṭṭhis como Anāthapiṇḍika), aldeas brahmánicas donadas por el rey (brahmadeyya) y extensos bosques de sāla aún vírgenes.',
    source: 'Rhys Davids (Buddhist India) · Allchin (Cambridge, 1995) · Romila Thapar (Oxford)',
    fill: '#5B9B74',
    stroke: '#1B5A38',
    labelAt: [26.82, 81.55],
    coords: [
      [28.50, 80.12], [28.45, 80.95], [28.15, 81.75], [27.85, 82.32],
      [27.48, 82.75], [27.14, 82.95], [26.80, 83.26], [26.35, 83.35],
      [26.05, 82.95], [25.88, 82.45], [25.68, 81.92], [25.88, 81.14],
      [26.25, 80.62], [26.75, 80.45], [27.15, 80.76], [27.58, 80.52],
      [28.05, 80.32]
    ]
  },
  {
    id: 'sakya_republic',
    name: 'SAKYA',
    fullName: 'República del Clan Sakya (Gaṇa-saṅgha)',
    polityType: 'República Oligárquica (autónoma bajo Kosala)',
    capital: 'Kapilavatthu (Piprahwa / Tilaurakot)',
    ruler: 'Asamblea de nobles Sakyas en el Santhāgāra (Suddhodana, Bhaddiya, Mahānāma)',
    frontiers: 'Piedemonte verde del Terai himalayo (sur de Nepal / norte de UP), hasta el río Rohiṇī al este.',
    summary: 'Tierra natal de Siddhattha Gotama (Lumbinī y Kapilavatthu). Sede de 16 suttas del Majjhima Nikāya en el Parque de Nigrodha.',
    anthropology: 'Organización no monárquica de linaje khattiya (gaṇa-saṅgha): decisiones por consenso en asamblea comunal, propiedad colectiva de arrozales irrigados con presas en el Rohiṇī. Modelo directo del funcionamiento democrático del Saṅgha budista.',
    source: 'Rhys Davids · Romila Thapar (Oxford) · Robin Coningham (Durham Univ., 2013)',
    fill: '#DCA44A',
    stroke: '#915E10',
    labelAt: [27.64, 83.05],
    coords: [
      [27.85, 82.32], [27.95, 82.88], [27.82, 83.48], [27.52, 83.52],
      [27.25, 83.46], [27.18, 82.98], [27.48, 82.75]
    ]
  },
  {
    id: 'koliya_republic',
    name: 'KOLIYA',
    fullName: 'República de los Koliyas (Gaṇa-saṅgha)',
    polityType: 'República Oligárquica emparentada con los Sakyas',
    capital: 'Rāmagāma y Devadaha',
    ruler: 'Asamblea de jefes Koliyas (clan materno del Buda — Reina Māyā)',
    frontiers: 'Entre el río Rohiṇī (oeste, límite con Sakya) y la cuenca alta del Sadānīrā / Malla (este).',
    summary: 'Clan aliado por matrimonio con los Sakyas. En Rāmagāma construyeron una de las ocho estupas originales con reliquias del Buda (la única que según la tradición nunca fue abierta por Aśoka).',
    anthropology: 'Ejemplo clásico de república agrícola del Terai: las disputas estacionales con los Sakyas por la presa del río Rohiṇī reflejan la creciente presión demográfica sobre tierras irrigadas en el siglo V a. C.',
    source: 'Rhys Davids (Buddhist India) · Cunningham · ASI / Dept. of Archaeology Nepal',
    fill: '#C7A959',
    stroke: '#7D631A',
    labelAt: [27.56, 83.75],
    coords: [
      [27.82, 83.48], [27.78, 83.95], [27.42, 83.92], [27.22, 83.78],
      [27.25, 83.46], [27.52, 83.52]
    ]
  },
  {
    id: 'malla_republic',
    name: 'MALLA',
    fullName: 'República de los Mallas (Gaṇa-saṅgha)',
    polityType: 'República Oligárquica (ramas de Pāvā y Kusinārā)',
    capital: 'Kusinārā y Pāvā',
    ruler: 'Asamblea de los jefes Mallas (sin monarca hereditario)',
    frontiers: 'Entre la confluencia Aciravatī–Sarabhū (oeste) y el río Sadānīrā / Gaṇḍakī (este).',
    summary: 'Pequeña y prestigiosa república sobre la ruta norte hacia Vesālī. En el bosquecillo de árboles sāla de Kusinārā el Buda entró en el Parinibbāna.',
    anthropology: 'Sociedad guerrera y asamblearia sin casta sacerdotal dominante; sus funerales reales al Buda (cremación en Makuṭabandhana y división de cenizas en 8 partes) inauguraron el culto monumental a las estupas.',
    source: 'Rhys Davids · Pali Text Society · Schwartzberg Pl. III.B.2',
    fill: '#C9826B',
    stroke: '#8A3E29',
    labelAt: [26.82, 83.88],
    coords: [
      [27.25, 83.46], [27.22, 83.95], [27.08, 84.12], [26.75, 84.38],
      [26.42, 84.62], [26.22, 84.18], [26.28, 83.68], [26.62, 83.38],
      [26.96, 83.42]
    ]
  },
  {
    id: 'vatsa_realm',
    name: 'VAMSA (VATSA)',
    fullName: 'Reino de Vamsa / Vatsa (y Territorio Bhagga)',
    polityType: 'Gran Monarquía (Mahājanapada)',
    capital: 'Kosambī (y Suṁsumāragira de los Bhaggas)',
    ruler: 'Rey Udena (su hijo el príncipe Bodhi gobernaba a los Bhaggas)',
    frontiers: 'Cuenca baja del Yamunā hasta su unión con el Gaṅgā en Payāga y ribera sur hacia los montes Vindhya.',
    summary: 'Una de las cuatro grandes potencias de la época. Kosambī conectaba la ruta norte (Uttarāpatha) con el sur (Dakkhināpatha) y los tejidos de algodón más finos.',
    anthropology: 'Fortificaciones urbanas gigantescas de tierra y ladrillo cocido (~6,5 km de muralla), fosos de agua, drenajes urbanos y moneda de plata punzonada (kāhāpaṇa) excavados por G.R. Sharma y analizados por Erdosy (Oxford).',
    source: 'G.R. Sharma (Univ. Allahabad) · Erdosy (Oxford, 1988) · Allchin (Cambridge)',
    fill: '#6796B8',
    stroke: '#245275',
    labelAt: [25.05, 80.98],
    coords: [
      [26.32, 80.02], [26.15, 80.72], [25.88, 81.14], [25.62, 81.48],
      [25.43, 81.88], [25.18, 82.48], [24.78, 82.62], [24.48, 81.85],
      [24.55, 80.65], [24.95, 79.92], [25.68, 79.82]
    ]
  },
  {
    id: 'kasi_realm',
    name: 'KĀSI',
    fullName: 'Territorio de Kāsi (Bārāṇasī)',
    polityType: 'Antiguo reino (integrado a Kosala / disputado con Magadha)',
    capital: 'Bārāṇasī (e Isipatana / Sārnāth)',
    ruler: 'Administrado por Kosala; sus rentas fueron dote matrimonial con Bimbisāra de Magadha',
    frontiers: 'En torno al recodo del Gaṅgā en Bārāṇasī, entre el Gomatī (norte), los montes Kaimur (sur) y el río Soṇa (este).',
    summary: 'Centro artesanal, espiritual y comercial de enorme prestigio (sedas kāsika y sándalo). En Isipatana el Buda pronunció su primer discurso (MN 26, MN 141).',
    anthropology: 'Una de las ciudades continuamente habitadas más antiguas del mundo: las excavaciones de Rajghat (Bārāṇasī) muestran terraplenes defensivos contra crecidas del Ganges y gremios textiles especializados desde c. 600 a. C.',
    source: 'Allchin (Cambridge, 1995) · Rhys Davids · Schwartzberg Pl. III.B.2',
    fill: '#DAB55C',
    stroke: '#8F6A16',
    labelAt: [25.04, 83.28],
    coords: [
      [25.88, 82.45], [26.05, 82.95], [25.95, 83.62], [25.74, 84.15],
      [25.35, 84.02], [24.90, 84.19], [24.65, 83.55], [24.78, 82.62],
      [25.18, 82.48]
    ]
  },
  {
    id: 'vajji_confederacy',
    name: 'VAJJĪ (LICCHAVĪ · VIDEHA)',
    fullName: 'Confederación Republicana de Vajjī',
    polityType: 'Gran República Oligárquica (Gaṇa-saṅgha de 8 clanes)',
    capital: 'Vesālī (Licchavī) · Mithilā (Videha)',
    ruler: 'Asamblea de los 7.707 rājas Licchavīs y clanes confederados (Videha, Ñātika, Vajjī)',
    frontiers: 'Al norte del río Gaṅgā, entre el Sadānīrā / Gaṇḍakī (oeste), el Kausikī / Kosī (este) y el Himalaya (norte).',
    summary: 'La república más poderosa de la India antigua y principal contrapeso democrático frente al expansionismo de Magadha. El Buda elogió sus siete principios de unidad cívica (DN 16).',
    anthropology: 'Sistema federal de 8 clanes que resolvía disputas mediante tribunales escalonados (aṭṭhakulaka) y asambleas abiertas. El bosque Mahāvana al norte de Vesālī conectaba la ciudad directamente con las selvas del Himalaya.',
    source: 'Rhys Davids · Romila Thapar (Oxford) · A.S. Altekar (ASI) · Schwartzberg',
    fill: '#549C96',
    stroke: '#195C56',
    labelAt: [26.42, 85.85],
    coords: [
      [27.25, 84.08], [27.18, 85.10], [27.08, 86.25], [27.02, 87.05],
      [26.35, 86.88], [25.75, 86.90], [25.41, 87.15], [25.38, 86.47],
      [25.52, 85.56], [25.68, 85.18], [26.05, 85.00], [26.42, 84.62],
      [26.86, 84.28]
    ]
  },
  {
    id: 'magadha_realm',
    name: 'MAGADHA',
    fullName: 'Gran Reino de Magadha',
    polityType: 'Gran Monarquía en expansión (Mahājanapada)',
    capital: 'Rājagaha (luego Pāṭaliputta)',
    ruler: 'Rey Seniya Bimbisāra y su hijo Ajātasattu (dinastía Haryaṅka)',
    frontiers: 'Al sur del Gaṅgā, limitado por el río Soṇa (oeste), el río Campā (este) y la meseta mineral de Chota Nagpur (sur).',
    summary: 'Motor del futuro Imperio Maurya. Alberga el sitio del Despertar (Uruvelā / Bodh Gayā), el primer monasterio budista (Veḷuvana), el Pico del Buitre y Nālandā (26 suttas en el MN).',
    anthropology: 'Ventaja estratégica única (Allchin / Thapar): acceso directo a los ricos yacimientos de mineral de hierro de Jharkhand/Chota Nagpur, manadas de elefantes selváticos, arrozales aluviales de doble cosecha y peajes fluviales sobre el Ganges.',
    source: 'Allchin (Cambridge, 1995) · Romila Thapar (Oxford) · Schwartzberg Pl. III.B.2',
    fill: '#C46E5A',
    stroke: '#7E2B1A',
    labelAt: [24.64, 85.62],
    coords: [
      [25.66, 84.88], [25.63, 85.15], [25.52, 85.56], [25.43, 85.98],
      [25.38, 86.47], [25.26, 86.88], [24.85, 86.85], [24.35, 86.65],
      [24.18, 85.65], [24.22, 84.65], [24.52, 84.08], [24.90, 84.19],
      [25.32, 84.62]
    ]
  },
  {
    id: 'anga_realm',
    name: 'AṄGA',
    fullName: 'Reino de Aṅga (anexionado por Magadha)',
    polityType: 'Antigua Monarquía (bajo control de Magadha)',
    capital: 'Campā (actual Bhagalpur)',
    ruler: 'Anexionado por el rey Bimbisāra antes de la madurez del Buda',
    frontiers: 'Al este del río Campā sobre la margen sur del Gaṅgā hasta las colinas de Rājmahal.',
    summary: 'Puerta comercial fluvial de Magadha hacia Bengala y el comercio marítimo hacia Suvaṇṇabhūmi (Sudeste Asiático). Campā era una de las seis grandes metrópolis del DN 16.',
    anthropology: 'Las excavaciones en Champanagar (Bhagalpur) revelaron grandes defensas de ladrillo, talleres de cuentas semipreciosas, marfil y cerámica NBPW de exportación fluvial.',
    source: 'Rhys Davids · Cunningham · ASI Excavations at Champa · Schwartzberg',
    fill: '#9C7EB8',
    stroke: '#553674',
    labelAt: [24.82, 87.34],
    coords: [
      [25.26, 86.88], [25.28, 87.62], [24.95, 87.88], [24.42, 87.82],
      [24.35, 86.65], [24.85, 86.85]
    ]
  }
];

// 12 Major Archaeological Monuments & Sacred Reference Landmarks (ASI, Durham, Oxford, Cambridge)
export const ANCIENT_MONUMENTS = [
  {
    id: 'mon_lumbini',
    name: 'Lumbinī · Pilar de Aśoka y Santuario de Madera',
    category: 'Nacimiento del Buda · UNESCO',
    era: 'Siglo VI a. C. (madera) · 249 a. C. (Pilar)',
    lat: 27.4698,
    lon: 83.2756,
    mnRef: 123,
    archaeology: 'En 1896 Alois Führer y el general Khadga Shumsher descubrieron el pilar monolítico con la inscripción Brāhmī de Aśoka: «Aquí nació el Buda Sakyamuni». En 2013 el equipo de Robin Coningham (Univ. de Durham / UNESCO) descubrió debajo un santuario de madera del siglo VI a. C. rodeando un árbol central — la estructura budista más antigua datada científicamente.',
    anthropology: 'Confirma la veneración temprana de árboles sagrados (chaitya) en el piedemonte del Terai antes de la arquitectura monumental en ladrillo.',
    source: 'Coningham et al., Antiquity (Durham Univ., 2013) · UNESCO'
  },
  {
    id: 'mon_piprahwa',
    name: 'Estupa de Piprahwa (Reliquias de los Sakyas)',
    category: 'Reliquias del Clan Sakya · Kapilavatthu',
    era: 'Siglo V–IV a. C. (núcleo original)',
    lat: 27.4426,
    lon: 83.1322,
    mnRef: 53,
    archaeology: 'Excavada por W.C. Peppé (1898) y re-excavada por K.M. Srivastava (ASI, 1971–77), quien halló sellos de terracota con la leyenda «Om Devaputra Vihāre Kapilavastu Bhikshu Saṅghasa» y cofres de esteatita más antiguos con las reliquias del Buda confiadas a sus parientes Sakyas.',
    anthropology: 'Evidencia directa de la transición desde túmulos funerarios de tierra (thūpa) de los clanes khattiya hacia estupas budistas de ladrillo.',
    source: 'K.M. Srivastava (ASI, 1977) · Allchin (Cambridge, 1995)'
  },
  {
    id: 'mon_jetavana',
    name: 'Monasterio de Jetavana (Sahet-Mahet, Sāvatthī)',
    category: 'Principal Monasterio del Buda (19 vassas)',
    era: 'Siglo V a. C. en adelante',
    lat: 27.5094,
    lon: 82.0405,
    mnRef: 22,
    archaeology: 'Identificado por Alexander Cunningham (1863) mediante una estatua inscrita en Śrāvastī. Se conservan los cimientos del Gandhakuṭī (la residencia perfumada del Buda), el Kosambakuṭī, celdas monásticas, pozos y el retoño del Árbol Ānandabodhi.',
    anthropology: 'Representa el nacimiento del vihāra permanente: donado por el banquero Anāthapiṇḍika, permitió que monjes itinerantes se asentaran durante el monzón y desarrollaran la transmisión oral estructurada de los Nikāyas.',
    source: 'Alexander Cunningham (ASI, 1863) · John Marshall · MN 143'
  },
  {
    id: 'mon_bodhgaya',
    name: 'Árbol Bodhi y Trono Vajrāsana (Uruvelā / Bodh Gayā)',
    category: 'Lugar del Despertar · UNESCO',
    era: 'Siglo V a. C. · Trono de Aśoka (~250 a. C.)',
    lat: 24.6959,
    lon: 84.9914,
    mnRef: 26,
    archaeology: 'Excavado por Alexander Cunningham y J.D. Beglar (1881): debajo del Templo Mahābodhi hallaron el Vajrāsana original (losa de arenisca pulida de estilo Maurya con friso de gansos y palmetas) erigido por Aśoka exactamente junto al árbol Ficus religiosa donde despertó el Buda.',
    anthropology: 'Punto cero de la peregrinación panasiática; combina la contemplación ascética solitaria junto al río Nerañjarā con el culto sagrado del árbol Bodhi.',
    source: 'Cunningham ("Mahābodhi", London, 1892) · MN 26 · MN 36'
  },
  {
    id: 'mon_sarnath',
    name: 'Estupa Dhāmekh y Pilar de Aśoka (Isipatana / Sārnāth)',
    category: 'Primer Discurso · Capitel de los Leones',
    era: 'Siglo V a. C. · Pilar c. 250 a. C.',
    lat: 25.3811,
    lon: 83.0243,
    mnRef: 141,
    archaeology: 'Excavado por F.O. Oertel (ASI, 1904–05), quien descubrió el famoso Capitel de los Cuatro Leones coronado por la Rueda del Dhamma (hoy emblema oficial de la India), el edicto anti-cisma de Aśoka y las bases de la estupa Dharmarājikā y Dhāmekh.',
    anthropology: 'Parque de los Ciervos (Migadāya), reserva protegida a las afueras de Bārāṇasī donde convergían ascetas samaṇas de distintas escuelas antes de la expansión monástica.',
    source: 'F.O. Oertel / John Marshall (ASI) · MN 26 · MN 141'
  },
  {
    id: 'mon_rajgir_wall',
    name: 'Muralla Ciclópea de Rājagaha y Pico del Buitre',
    category: 'Fortificación de Piedra más Antigua de la India',
    era: 'Siglo VI–V a. C. (Bimbisāra / Ajātasattu)',
    lat: 24.9915,
    lon: 85.4480,
    mnRef: 14,
    archaeology: 'Muralla de mampostería seca de piedra sin argamasa de más de 40 km coronando las cinco colinas de Rājgīr (hasta 5 m de espesor), junto al sendero empedrado de Bimbisāra hacia la cima del Gijjhakūṭa (Pico del Buitre) y la Cueva Sattapaṇṇi del Primer Concilio.',
    anthropology: 'Testimonio monumental del salto de escala estatal de Magadha: movilizó miles de trabajadores y marcó el nacimiento de las grandes capitales fortificadas del valle del Ganges.',
    source: 'John Marshall (ASI, 1906) · Allchin (Cambridge, 1995)'
  },
  {
    id: 'mon_vesali_stupa',
    name: 'Estupa de las Reliquias Licchavī y Pilar de Vesālī',
    category: 'Reliquias Originales · Segundo Concilio',
    era: 'Siglo V a. C. (estupa de tierra) · Pilar c. 250 a. C.',
    lat: 26.0145,
    lon: 85.1095,
    mnRef: 35,
    archaeology: 'Excavada por A.S. Altekar (1958): núcleo original de barro compactado del siglo V a. C. (ampliado luego en ladrillo) con un cofre de piedra que contenía cenizas, una pequeña lámina de oro y una moneda punzonada — identificada como la estupa original de los Licchavīs.',
    anthropology: 'Junto al tanque de coronación (Abhiṣeka Puṣkaraṇī) donde se consagraban los 7.707 rājas Licchavīs, documenta la arquitectura cívica de una república oligárquica antigua.',
    source: 'A.S. Altekar (K.P. Jayaswal Institute / ASI, 1958) · Allchin (Cambridge)'
  },
  {
    id: 'mon_kusinara',
    name: 'Estupa del Parinibbāna y Ramabhar (Kusinārā)',
    category: 'Parinibbāna y Cremación del Buda',
    era: 'Siglo V a. C. en adelante',
    lat: 26.7396,
    lon: 83.8888,
    mnRef: 103,
    archaeology: 'Identificada por Cunningham (1861) y excavada por A.C.L. Carlleyle (1876) y J.Ph. Vogel (ASI), quien halló sellos con la inscripción «Śrī Mahāparinirvāṇa Mahāvihārīya» y la gran estupa de ladrillo de Ramabhar (Makuṭabandhana, lugar de la cremación).',
    anthropology: 'El Buda eligió morir en un modesto pueblo de barro y selva (kuḍḍanagaraka) del clan Malla —y no en una gran metrópoli imperial— como enseñanza final de sencillez y desapego.',
    source: 'Cunningham / Carlleyle / Vogel (ASI) · DN 16'
  },
  {
    id: 'mon_ghositarama',
    name: 'Fortaleza y Monasterio de Ghositārāma (Kosambī)',
    category: 'Gran Capital Fortificada de Vamsa',
    era: 'Siglo VI–V a. C.',
    lat: 25.3388,
    lon: 81.3910,
    mnRef: 48,
    archaeology: 'Excavada por G.R. Sharma (Universidad de Allahabad, 1951–56): una inscripción hallada en el sitio confirmó el nombre «Ghositārāma» (donación del mercader Ghosita), dentro de un circuito amurallado colosal de 6,5 km con bastiones sobre el río Yamunā.',
    anthropology: 'En MN 48 (Kosambiya Sutta) se registra aquí un famoso cisma disciplinario entre monjes y los seis principios de armonía comunitaria enseñados por el Buda.',
    source: 'G.R. Sharma (Univ. Allahabad) · Erdosy (Oxford, 1988) · MN 48'
  },
  {
    id: 'mon_pataliputta',
    name: 'Fortificación de Pāṭaligāma / Pāṭaliputta (Kumrahar)',
    category: 'Cruce Estratégico del Ganges · Futura Capital Imperial',
    era: 'Siglo V a. C. (Ajātasattu) · Siglo IV–III a. C. (Maurya)',
    lat: 25.5998,
    lon: 85.1846,
    mnRef: 89,
    archaeology: 'D.B. Spooner (ASI, 1912–15) excavó las masivas empalizadas de madera de sāla (coincidentes con la descripción griega de Megástenes) y la gran sala hipóstila de 80 columnas de piedra pulida en Kumrahar.',
    anthropology: 'Fundada inicialmente como puesto militar de Magadha frente a la República Vajjī en el punto exacto donde confluían Gaṅgā, Soṇa y Gaṇḍakī: ejemplo paradigmático de geopolítica fluvial.',
    source: 'D.B. Spooner (ASI) · Allchin (Cambridge, 1995) · DN 16'
  },
  {
    id: 'mon_nalanda',
    name: 'Pāvārika Ambavana y Complejo de Nālandā',
    category: 'Arboleda de Mangos · Futura Universidad Monástica (UNESCO)',
    era: 'Siglo V a. C. (arboleda) · Siglo V–XII d. C. (universidad)',
    lat: 25.1357,
    lon: 85.4439,
    mnRef: 56,
    archaeology: 'A 1 yojana al norte de Rājagaha; aquí vivió el Ven. Sāriputta y el Buda debatió con Upāli (MN 56). Siglos después se levantó el gran complejo monástico de ladrillo excavado por el ASI desde 1915.',
    anthropology: 'Muestra la evolución desde los parques periurbanos donados por comerciantes (ambavana) hasta las grandes instituciones educativas internacionales de Asia.',
    source: 'H. Sastri / A. Ghosh (ASI) · MN 56 (Upāli Sutta)'
  },
  {
    id: 'mon_sankassa',
    name: 'Saṅkassa (Sankisa · Etapa de la Uttarāpatha)',
    category: 'Ciudad Fortificada de Pañcāla · Pilar del Elefante',
    era: 'Siglo VI–III a. C.',
    lat: 27.3340,
    lon: 79.2720,
    mnRef: 82,
    archaeology: 'Identificada por Alexander Cunningham (1862): gran montículo urbano fortificado de fase NBPW y célebre capitel monolítico de elefante de Aśoka conservado in situ.',
    anthropology: 'Estación comercial central de Pañcāla donde descansaban las caravanas que unían el oeste (Kuru/Madhurā) con Kosala.',
    source: 'Alexander Cunningham (ASI, 1862) · Schwartzberg Pl. III.B.2'
  }
];

// Ecological & Geographic Macro-Labels (giving anthropological context of 5th c. BCE landscape!)
export const ANCIENT_ECOLOGY_LABELS = [
  { name: 'H I M A V A N T A  ( H I M A L A Y A )', lat: 28.62, lon: 83.60 },
  { name: 'Selvas húmedas del Terai · Bosques de Sāla', lat: 27.95, lon: 82.05 },
  { name: 'Meseta de Vindhya y Kaimur', lat: 24.38, lon: 82.55 },
  { name: 'Yacimientos de hierro (Chota Nagpur)', lat: 23.95, lon: 85.45 }
];
