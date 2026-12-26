// Historical Cartography of Majjhimadesa (5th–6th Century BCE)
// Synthesized from standard British & academic historical-geography sources:
// - T.W. Rhys Davids, "Buddhist India" (London / Cambridge, 1903)
// - Joseph E. Schwartzberg, "A Historical Atlas of South Asia" (Oxford Univ. Press / Univ. of Chicago)
// - F.R. & Bridget Allchin, "The Archaeology of Early Historic South Asia" (Cambridge Univ. Press, 1995)
// - Alexander Cunningham, "The Ancient Geography of India" (London, 1871)
// - Pali Text Society / Anguttara Nikaya (Soḷasa Mahājanapadas) & Satapatha Brahmana river frontiers

export const ANCIENT_RIVERS = [
  {
    id: 'ganga',
    name: 'Río Gaṅgā (Ganges)',
    pali: 'Gaṅgā',
    note: 'Eje fluvial de Majjhimadesa y frontera natural entre el Reino de Magadha (sur) y la Confederación Vajjī (norte). Principal vía de barcazas comerciales y de cruce entre reinos.',
    weight: 3.1,
    coords: [
      [30.00, 78.16], [29.15, 78.08], [28.35, 78.32], [27.52, 79.48],
      [27.05, 79.96], [26.47, 80.36], [25.88, 81.12], [25.43, 81.88],
      [25.15, 82.58], [25.31, 83.02], [25.56, 83.98], [25.73, 84.68],
      [25.63, 85.15], [25.45, 85.85], [25.37, 86.47], [25.26, 86.98],
      [25.28, 87.62], [24.85, 87.92]
    ],
    labelAt: [25.56, 84.30]
  },
  {
    id: 'yamuna',
    name: 'Río Yamunā',
    pali: 'Yamunā',
    note: 'Gran río occidental que bañaba Indapatta (Kuru), Madhurā (Sūrasena) y Kosambī (Vatsa) hasta su confluencia con el Gaṅgā en Payāga (Prayagraj).',
    weight: 2.5,
    coords: [
      [29.85, 77.38], [29.10, 77.18], [28.65, 77.24], [28.05, 77.52],
      [27.50, 77.69], [27.18, 78.03], [26.78, 79.02], [26.15, 79.75],
      [25.78, 80.52], [25.34, 81.39], [25.43, 81.88]
    ],
    labelAt: [26.62, 79.15]
  },
  {
    id: 'sarabhu',
    name: 'Río Sarabhū / Sarayū (Ghāgharā)',
    pali: 'Sarabhū',
    note: 'Uno de los cinco grandes ríos del Canon Pāli. Dividía Kosala en Norte y Sur y corría junto a Sāketa y Ayodhyā hasta desembocar en el Gaṅgā.',
    weight: 2.3,
    coords: [
      [28.55, 81.18], [27.78, 81.24], [27.12, 81.55], [26.80, 82.20],
      [26.55, 82.88], [26.27, 83.52], [26.05, 84.08], [25.75, 84.70]
    ],
    labelAt: [26.62, 82.75]
  },
  {
    id: 'aciravati',
    name: 'Río Aciravatī (Raptī)',
    pali: 'Aciravatī',
    note: 'Río a cuyas orillas se levantaba Sāvatthī, capital de Kosala. Nombrado decenas de veces en el Majjhima Nikāya por los paseos del Buda y los monjes.',
    weight: 2.0,
    coords: [
      [27.98, 81.85], [27.62, 81.98], [27.51, 82.05], [27.43, 82.22],
      [27.20, 82.72], [26.92, 83.22], [26.74, 83.38], [26.28, 83.68]
    ],
    labelAt: [27.16, 82.80]
  },
  {
    id: 'sadanira',
    name: 'Río Sadānīrā / Mahī (Gaṇḍakī)',
    pali: 'Sadānīrā',
    note: 'Célebre frontera fluvial oriental documentada desde el Śatapatha Brāhmaṇa y los textos Pāli: separaba la esfera de Kosala y Malla (oeste) de la Confederación Vajjī / Videha (este).',
    weight: 2.2,
    coords: [
      [27.72, 83.96], [27.44, 83.91], [27.08, 84.08], [26.65, 84.42],
      [26.25, 84.82], [25.95, 85.08], [25.68, 85.18]
    ],
    labelAt: [26.68, 84.48]
  },
  {
    id: 'sona',
    name: 'Río Soṇa (Son)',
    pali: 'Soṇa',
    note: 'Frontera occidental del núcleo de Magadha. El Buda cruzó su cuenca en su caminata solitaria tras el despertar desde Uruvelā (Bodh Gayā) hacia Isipatana (Benarés).',
    weight: 2.1,
    coords: [
      [24.25, 82.85], [24.55, 83.55], [24.90, 84.19], [25.32, 84.62], [25.66, 84.88]
    ],
    labelAt: [25.02, 84.32]
  },
  {
    id: 'gomati',
    name: 'Río Gomatī',
    pali: 'Gomatī',
    note: 'Límite occidental tradicional del corazón de Kosala (entre Pañcāla y Kosala), desembocando en el Gaṅgā al este de Bārāṇasī.',
    weight: 1.7,
    coords: [
      [28.45, 80.12], [27.60, 80.52], [26.85, 80.95], [26.26, 82.06],
      [25.75, 82.68], [25.51, 83.17]
    ]
  },
  {
    id: 'neranjara',
    name: 'Río Nerañjarā (Phalgu / Lilajan)',
    pali: 'Nerañjarā',
    note: 'Río de arenas claras en Uruvelā (Bodh Gayā) donde el Bodhisatta se bañó tras abandonar las austeridades extremas antes de alcanzar el despertar bajo el árbol Bodhi (MN 26, MN 36).',
    weight: 1.8,
    coords: [
      [24.22, 84.85], [24.55, 84.96], [24.695, 85.00], [24.80, 85.01], [25.25, 85.18]
    ]
  },
  {
    id: 'kosi',
    name: 'Río Kosī (Kausikī)',
    pali: 'Kausikī',
    note: 'Frontera oriental de Videha y la Confederación Vajjī en la llanura al norte del Gaṅgā.',
    weight: 1.9,
    coords: [
      [27.05, 87.15], [26.55, 86.95], [26.05, 86.78], [25.62, 86.96], [25.41, 87.24]
    ]
  }
];

// Historical Polities (Mahājanapadas & Gaṇa-saṅghas, c. 500–480 BCE)
// Boundaries represent scholarly zones of influence bounded by rivers (Schwartzberg / Rhys Davids / Allchin)
export const ANCIENT_POLITIES = [
  {
    id: 'kuru_realm',
    name: 'Kuru',
    fullName: 'Reino de Kuru',
    polityType: 'Monarquía / Transición republicana',
    capital: 'Indapatta · Kammāsadhamma',
    ruler: 'Linaje real Koravya (mencionado en MN 82)',
    frontiers: 'Entre el alto Yamunā y el alto Gaṅgā (actual Delhi, Haryana y oeste de Uttar Pradesh).',
    summary: 'Antigua tierra védica célebre por el bienestar, la disciplina y la claridad intelectual de sus habitantes. Aquí el Buda pronunció el célebre Satipaṭṭhāna Sutta (MN 10) y el Mahānidāna Sutta.',
    source: 'Rhys Davids (Buddhist India, cap. II) · Schwartzberg Pl. III.B.2',
    fill: '#7E8F5B',
    stroke: '#4B5A2E',
    labelAt: [29.05, 77.55],
    coords: [
      [29.85, 76.45], [29.95, 78.15], [28.75, 78.30], [28.08, 77.75],
      [28.18, 76.55]
    ]
  },
  {
    id: 'surasena_realm',
    name: 'Sūrasena',
    fullName: 'Reino de Sūrasena',
    polityType: 'Monarquía',
    capital: 'Madhurā (Mathura)',
    ruler: 'Rey Avantiputta (diálogo en MN 84)',
    frontiers: 'Cuenca media-alta del río Yamunā, al sur de Kuru y al oeste de Pañcāla.',
    summary: 'Nudo comercial clave de la gran ruta Uttarāpatha hacia el oeste y hacia Avanti. En Madhurā el Ven. Mahā Kaccāna expuso la igualdad fundamental de las cuatro castas (MN 84).',
    source: 'Schwartzberg Pl. III.B.2 · MN 84 (Madhura Sutta)',
    fill: '#C2935B',
    stroke: '#8A5D28',
    labelAt: [27.32, 77.50],
    coords: [
      [28.08, 76.55], [28.08, 77.75], [27.22, 78.42], [26.62, 77.88],
      [26.78, 76.72]
    ]
  },
  {
    id: 'pancala_realm',
    name: 'Pañcāla',
    fullName: 'Reino de Pañcāla',
    polityType: 'Monarquía (Norte y Sur)',
    capital: 'Ahicchatrā · Kampilla (Saṅkassa)',
    ruler: 'Reyes de Pañcāla (confederación norte/sur del Gaṅgā)',
    frontiers: 'Entre el Yamunā/Gaṅgā al oeste y el río Gomatī al este, conectando Kuru/Sūrasena con Kosala.',
    summary: 'Territorio bisagra fértil atravesado por la gran calzada comercial Uttarāpatha; las caravanas de 500 carros y los monjes itinerantes cruzaban Saṅkassa entre Sāvatthī y Madhurā.',
    source: 'Cambridge History of India Vol. I · Schwartzberg Pl. III.B.2',
    fill: '#A3A876',
    stroke: '#61683A',
    labelAt: [27.78, 79.35],
    coords: [
      [29.15, 78.15], [28.88, 80.12], [27.55, 80.52], [26.45, 80.32],
      [26.68, 79.02], [27.22, 78.42], [28.08, 77.75], [28.75, 78.30]
    ]
  },
  {
    id: 'kosala_realm',
    name: 'KOSALA',
    fullName: 'Gran Reino de Kosala',
    polityType: 'Gran Monarquía (Mahājanapada)',
    capital: 'Sāvatthī · Sāketa (Ayodhyā)',
    ruler: 'Rey Pasenadi de Kosala (gran mecenas del Buda)',
    frontiers: 'Desde el río Gomatī al oeste hasta los límites de Sakya/Malla al este; desde el piedemonte del Himalaya al norte hasta el Gaṅgā al sur (incorporó a Kāsi).',
    summary: 'La potencia hegemónica occidental en tiempos del Buda. Fértil llanura irrigada por el Aciravatī y el Sarabhū; aquí se pronunció más de la mitad del Majjhima Nikāya (76 suttas en Sāvatthī + aldeas de Kosala).',
    source: 'Rhys Davids (Buddhist India) · Allchin (Cambridge, 1995) · Schwartzberg',
    fill: '#5D9C76',
    stroke: '#1E5B3A',
    labelAt: [27.18, 81.65],
    coords: [
      [28.55, 80.22], [28.05, 81.95], [27.42, 82.68], [26.82, 83.25],
      [26.15, 83.32], [25.68, 82.58], [25.88, 81.15], [26.45, 80.32],
      [27.55, 80.52]
    ]
  },
  {
    id: 'sakya_republic',
    name: 'SAKYA',
    fullName: 'República del Clan Sakya (Gaṇa-saṅgha)',
    polityType: 'República Oligárquica (autónoma bajo Kosala)',
    capital: 'Kapilavatthu (Piprahwa / Tilaurakot)',
    ruler: 'Asamblea de nobles Sakyas (Santhāgāra) · clan natal del Buda',
    frontiers: 'Piedemonte verde del Terai himalayo (actual frontera sur de Nepal / norte de Uttar Pradesh), a orillas del Rohiṇī.',
    summary: 'Tierra natal de Siddhattha Gotama. Gobernada por asamblea de jefes de clan sin rey absoluto, aunque reconocía soberanía nominal a Kosala. Sede de 16 suttas del Majjhima Nikāya.',
    source: 'Rhys Davids (Buddhist India, cap. II) · Allchin (Cambridge, 1995)',
    fill: '#D8A24A',
    stroke: '#946212',
    labelAt: [27.62, 83.12],
    coords: [
      [27.95, 82.45], [27.85, 83.82], [27.26, 83.82], [27.18, 82.78],
      [27.42, 82.58]
    ]
  },
  {
    id: 'malla_republic',
    name: 'MALLA',
    fullName: 'República de los Mallas (Gaṇa-saṅgha)',
    polityType: 'República Oligárquica (dos ramas)',
    capital: 'Kusinārā y Pāvā',
    ruler: 'Asamblea de los jefes Mallas (sin monarca)',
    frontiers: 'Entre el territorio Sakya / Kosala al oeste y el río Sadānīrā (Gaṇḍakī) al este.',
    summary: 'Pequeña y valiente república en la ruta del norte hacia Vesālī. En Kusinārā, entre dos árboles sāla en flor, el Buda alcanzó el Parinibbāna.',
    source: 'Rhys Davids · Pali Text Society · Schwartzberg Pl. III.B.2',
    fill: '#C7806A',
    stroke: '#8B3F2B',
    labelAt: [26.78, 83.88],
    coords: [
      [27.26, 83.25], [27.25, 84.08], [26.45, 84.52], [26.18, 83.62],
      [26.74, 83.28]
    ]
  },
  {
    id: 'vatsa_realm',
    name: 'VAMSA (VATSA)',
    fullName: 'Reino de Vamsa / Vatsa',
    polityType: 'Gran Monarquía (Mahājanapada)',
    capital: 'Kosambī (a orillas del Yamunā)',
    ruler: 'Rey Udena (su hijo el príncipe Bodhi gobernaba a los Bhaggas)',
    frontiers: 'Cuenca baja del Yamunā hasta la confluencia de Payāga y la ribera sur hacia las colinas Vindhya (incluía el territorio Bhagga).',
    summary: 'Una de las cuatro grandes monarquías de la época. Kosambī era el gran puerto fluvial que unía el norte (Uttarāpatha) con el sur (Dakkhināpatha) y el algodón fino.',
    source: 'Rhys Davids · Cunningham (Ancient Geography of India) · Schwartzberg',
    fill: '#6B99B8',
    stroke: '#255678',
    labelAt: [25.25, 81.25],
    coords: [
      [26.28, 79.85], [25.88, 81.15], [25.43, 81.88], [25.15, 82.58],
      [24.55, 82.38], [24.65, 80.25]
    ]
  },
  {
    id: 'kasi_realm',
    name: 'KĀSI',
    fullName: 'Territorio de Kāsi (Benarés)',
    polityType: 'Antiguo reino (anexionado por Kosala / dote a Magadha)',
    capital: 'Bārāṇasī (Isipatana / Sarnath)',
    ruler: 'Administrado por Kosala; sus rentas fueron dote entre Pasenadi y Bimbisāra',
    frontiers: 'Alrededor de Bārāṇasī entre los ríos Varuṇā, Asī, Gomatī y el Gaṅgā.',
    summary: 'Famosa por sus sedas kāsika, sándalo y comercio fluvial. En Isipatana (Parque de los Ciervos) el Buda puso en marcha la Rueda del Dhamma ante los cinco ascetas (MN 26, MN 141).',
    source: 'Rhys Davids · Allchin (Cambridge, 1995) · MN 26',
    fill: '#D9B45C',
    stroke: '#946F19',
    labelAt: [25.45, 83.25],
    coords: [
      [26.05, 82.62], [25.98, 83.88], [25.10, 83.82], [24.95, 82.62],
      [25.45, 82.42]
    ]
  },
  {
    id: 'vajji_confederacy',
    name: 'VAJJĪ (LICCHAVĪ)',
    fullName: 'Confederación Republicana de Vajjī',
    polityType: 'Gran República Oligárquica (Gaṇa-saṅgha de 8 clanes)',
    capital: 'Vesālī (Licchavī) · Mithilā (Videha)',
    ruler: 'Asamblea de los 7.707 rājas Licchavīs y clanes confederados (Videha, Ñātika, Vajjī)',
    frontiers: 'Al norte del río Gaṅgā, entre el Sadānīrā (Gaṇḍakī) al oeste, el Kosī al este y el Himalaya al norte.',
    summary: 'La república más poderosa y próspera de la India antigua. El Buda elogió sus siete principios de cohesión social (DN 16) como modelo para la armonía del Saṅgha monástico.',
    source: 'Rhys Davids · Romila Thapar (Oxford) · Schwartzberg Pl. III.B.2',
    fill: '#569E98',
    stroke: '#1B5E58',
    labelAt: [26.32, 85.65],
    coords: [
      [27.20, 84.15], [27.08, 86.95], [25.48, 87.10], [25.42, 86.10],
      [25.66, 85.18], [25.95, 85.05], [26.48, 84.55]
    ]
  },
  {
    id: 'magadha_realm',
    name: 'MAGADHA',
    fullName: 'Gran Reino de Magadha',
    polityType: 'Gran Monarquía en expansión (Mahājanapada)',
    capital: 'Rājagaha (luego Pāṭaliputta)',
    ruler: 'Rey Seniya Bimbisāra y su hijo Ajātasattu (dinastía Haryaṅka)',
    frontiers: 'Al sur del río Gaṅgā, limitado al oeste por el río Soṇa (Son), al este por el río Campā y al sur por las colinas de Gayā y Vindhya.',
    summary: 'Rica en hierro, elefantes de guerra y arrozales aluviales, se convirtió en el núcleo del futuro Imperio Maurya. Alberga Bodh Gayā (el Despertar), Veḷuvana, el Pico del Buitre y Nālandā (26 suttas en el MN).',
    source: 'Rhys Davids · Allchin (Cambridge, 1995) · Schwartzberg Pl. III.B.2',
    fill: '#C46E5A',
    stroke: '#822E1D',
    labelAt: [24.92, 85.45],
    coords: [
      [25.66, 84.88], [25.62, 85.20], [25.42, 86.15], [25.22, 86.65],
      [24.30, 86.35], [24.25, 84.42], [24.90, 84.19]
    ]
  },
  {
    id: 'anga_realm',
    name: 'AṄGA',
    fullName: 'Reino de Aṅga (anexionado por Magadha)',
    polityType: 'Antigua Monarquía (bajo control de Magadha)',
    capital: 'Campā (actual Bhagalpur)',
    ruler: 'Anexionado por el rey Bimbisāra de Magadha',
    frontiers: 'Al este del río Campā sobre la margen sur del Gaṅgā (este de Bihar / frontera de Bengala).',
    summary: 'Gran puerto comercial fluvial hacia Bengala y el golfo de Bengala; Campā era una de las seis grandes metrópolis nombradas por Ānanda en el DN 16 (6 suttas en el MN).',
    source: 'Rhys Davids · Cunningham · Schwartzberg Pl. III.B.2',
    fill: '#9C7EB8',
    stroke: '#593A78',
    labelAt: [24.95, 87.22],
    coords: [
      [25.26, 86.65], [25.32, 87.75], [24.42, 87.85], [24.30, 86.35]
    ]
  }
];
