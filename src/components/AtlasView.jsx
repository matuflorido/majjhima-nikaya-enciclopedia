import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin, Compass, Globe, ExternalLink, BookOpen, Clock,
  ZoomIn, ZoomOut, RotateCcw, Route, ChevronLeft, ChevronRight,
  Eye, EyeOff, Layers, Footprints, Tent, Navigation, Maximize2, Minimize2,
  Crown, Users, Coins, Trees, ArrowRight, Shield, Waves, Landmark
} from 'lucide-react';
import {
  ANCIENT_RIVERS,
  ANCIENT_POLITIES,
  ANCIENT_MONUMENTS,
  ANCIENT_ECOLOGY_LABELS,
  smoothLatLngs
} from '../data/ancientGeo';

// Clean non-overlapping regional hubs at overview zoom (z <= 6); secondary sites reveal on zoom >= 7 or hover
const OVERVIEW_PLACE_IDS = new Set([
  'kuru', 'madhura', 'savatthi', 'kosambi', 'baranasi', 'vesali', 'rajagaha', 'campa'
]);
const MAJOR_PLACE_IDS = new Set([
  'kuru', 'madhura', 'savatthi', 'kapilavatthu', 'kosambi', 'baranasi', 'vesali', 'rajagaha', 'gaya', 'campa', 'mithila'
]);

const MODERN_REFS = [
  { name: 'NUEVA DELHI', x: 14.5, y: 29.0, kind: 'capital' },
  { name: 'KATMANDÚ', x: 64.0, y: 23.5, kind: 'capital' },
  { name: 'LUCKNOW', x: 35.5, y: 45.0, kind: 'city' },
  { name: 'PATNA', x: 65.5, y: 58.5, kind: 'city' },
  { name: 'VARANASI', x: 51.5, y: 65.8, kind: 'city' },
  { name: 'PRAYAGRAJ', x: 40.5, y: 64.5, kind: 'city' },
  { name: 'NEPAL', x: 52.0, y: 17.5, kind: 'country' },
  { name: 'INDIA (Uttar Pradesh · Bihar)', x: 32.0, y: 78.0, kind: 'country' }
];

// Intermediate rest stops (bosquecillos, cruces de ríos y aldeas del Canon Pāli)
const REST_STOPS = [
  {
    id: 'saketa',
    name: 'Sāketa (Parque de Añjana)',
    modern: 'Ayodhya / Faizabad, Uttar Pradesh',
    lat: 26.792, lon: 82.199, mapX: 43.2, mapY: 46.5,
    note: 'Una de las seis grandes ciudades nombradas en DN 16 y capital secundaria de Kosala, a 1–2 días al sur de Sāvatthī. Destino de los siete carruajes de relevo del rey Pasenadi (MN 24) y parada clave hacia Kosambī y la Dakkhināpatha.'
  },
  {
    id: 'pataligama',
    name: 'Pāṭaligāma (Cruce del Ganges)',
    modern: 'Patna, Bihar',
    lat: 25.612, lon: 85.137, mapX: 65.0, mapY: 59.5,
    note: 'Principal puerto de barcazas para cruzar el Ganges entre Magadha (Rājagaha) y la República Vajjī (Vesālī). Fortificado por el rey Ajātasattu; el Buda profetizó que se convertiría en la gran capital comercial Pāṭaliputta.'
  },
  {
    id: 'sankassa',
    name: 'Saṅkassa / Kannauj (Uttarāpatha)',
    modern: 'Sankisa / Farrukhabad, Uttar Pradesh',
    lat: 27.334, lon: 79.272, mapX: 28.0, mapY: 36.5,
    note: 'Etapa central de la gran calzada comercial Uttarāpatha entre Sāvatthī, Madhurā y el país de los Kurus; punto de abastecimiento de caravanas de 500 carros y ronda matutina de los monjes.'
  },
  {
    id: 'son_crossing',
    name: 'Vado del río Son y Gayā',
    modern: 'Dehri-on-Son / Sasaram, Bihar',
    lat: 24.920, lon: 84.180, mapX: 57.2, mapY: 69.2,
    note: 'Cruce fluvial a mitad de la célebre caminata solitaria de 10–12 días que el Buda hizo tras su despertar desde Uruvelā (Bodh Gayā) hacia Isipatana (Benarés).'
  },
  {
    id: 'bhandagama',
    name: 'Bhaṇḍagāma / Hatthigāma',
    modern: 'Norte de Vaishali / Motihari, Bihar',
    lat: 26.350, lon: 84.550, mapX: 60.8, mapY: 50.8,
    note: 'Aldeas comerciales con bosquecillos de árboles sāla usadas como etapas de descanso en el corredor norte entre Vesālī y Pāvā/Kusinārā.'
  },
  {
    id: 'prayag_ford',
    name: 'Confluencia Ganges–Yamunā (Payāga)',
    modern: 'Prayagraj (Allahabad), Uttar Pradesh',
    lat: 25.435, lon: 81.846, mapX: 43.0, mapY: 61.5,
    note: 'Gran cruce fluvial donde el Yamunā desemboca en el Ganges; nudo de barcazas entre Kosambī, Suṁsumāragira y Benarés.'
  }
];

// Route Corridor Visual Metadata
const CORRIDOR_STYLES = {
  trade: {
    label: 'Ruta Comercial (Uttarāpatha / Dakkhināpatha)',
    shortLabel: 'Comerciales',
    color: '#A85E18',
    activeColor: '#D47B1E',
    dashSvg: '',
    dashLeaflet: null
  },
  river: {
    label: 'Ruta Fluvial Comercial (Ganges / Yamunā)',
    shortLabel: 'Fluviales',
    color: '#1D6D8C',
    activeColor: '#1389B5',
    dashSvg: '1.2 0.7',
    dashLeaflet: '8 5'
  },
  monastic: {
    label: 'Caminos Monásticos y Retiros (Vihāras / Arañña)',
    shortLabel: 'Monásticas',
    color: '#1E6146',
    activeColor: '#1B8259',
    dashSvg: '0.5 0.6',
    dashLeaflet: '3 5'
  }
};

// Complete 20-segment interconnected historical network covering ALL 17 places!
// Distances: realistic Gangetic plain road km; 1 Pali yojana ≈ 11.5–14 km (using 12 km mid-estimate); ~22 km/day monastic pace
const ROUTE_NETWORK = [
  // === 1. UTTARĀPATHA & DAKKHINĀPATHA (GREAT COMMERCIAL ARTERIES) ===
  {
    id: 'net_kuru_madhura',
    corridor: 'trade',
    name: 'Uttarāpatha Noroeste (Kuru ↔ Madhurā)',
    from: 'kuru',
    to: 'madhura',
    stops: [],
    km: 185,
    days: '8–9 días',
    goods: 'Caballos del noroeste (Gandhāra/Taxila), lana, granos y viajeros hacia el oeste.'
  },
  {
    id: 'net_madhura_savatthi',
    corridor: 'trade',
    name: 'Gran Calzada Uttarāpatha (Madhurā ↔ Sāvatthī)',
    from: 'madhura',
    to: 'savatthi',
    stops: ['sankassa'],
    km: 470,
    days: '20–22 días',
    goods: 'Caravanas de 500 carros entre Sūrasena, Pañcāla y Kosala; especias, telas y metales.'
  },
  {
    id: 'net_savatthi_kosala',
    corridor: 'trade',
    name: 'Calzada Real de Kosala (Sāvatthī ↔ Aldeas de Kosala)',
    from: 'savatthi',
    to: 'kosala_towns',
    stops: [],
    km: 55,
    days: '2–3 días',
    goods: 'Ruta real hacia Sāketa (Ayodhya), famosa por los 7 carruajes de relevo del rey Pasenadi (MN 24).'
  },
  {
    id: 'net_kosala_veranja',
    corridor: 'trade',
    name: 'Corredor Sāketa–Ganges (Kosala ↔ Majjhimadesa)',
    from: 'kosala_towns',
    to: 'veranja_other',
    stops: ['saketa'],
    km: 110,
    days: '5 días',
    goods: 'Enlace sur de Kosala hacia la Dakkhināpatha; arroz, caña de azúcar y caravanas.'
  },
  {
    id: 'net_veranja_kosambi',
    corridor: 'trade',
    name: 'Enlace Dakkhināpatha (Majjhimadesa ↔ Kosambī)',
    from: 'veranja_other',
    to: 'kosambi',
    stops: [],
    km: 135,
    days: '6 días',
    goods: 'Llegada al gran nudo comercial de Kosambī rumbo a Ujjenī, Avanti y el sur (Decán).'
  },
  {
    id: 'net_savatthi_kapila',
    corridor: 'trade',
    name: 'Ramal Norte del Terai (Sāvatthī ↔ Kapilavatthu)',
    from: 'savatthi',
    to: 'kapilavatthu',
    stops: [],
    km: 135,
    days: '5–6 días',
    goods: 'Camino bordeando el Himalaya entre Kosala y el clan Sakya; arroz, maderas y peregrinaje.'
  },
  {
    id: 'net_kapila_pava',
    corridor: 'trade',
    name: 'Ruta Sakya–Malla (Kapilavatthu ↔ Pāvā / Kusinārā)',
    from: 'kapilavatthu',
    to: 'pava_malla',
    stops: [],
    km: 125,
    days: '5–6 días',
    goods: 'Tramo oriental del ramal norte de la Uttarāpatha entre repúblicas Sakya y Malla.'
  },
  {
    id: 'net_pava_vesali',
    corridor: 'trade',
    name: 'Corredor Malla–Vajjī (Pāvā / Kusinārā ↔ Vesālī)',
    from: 'pava_malla',
    to: 'vesali',
    stops: ['bhandagama'],
    km: 165,
    days: '7–8 días',
    goods: 'Ruta comercial y último recorrido del Buda (en sentido inverso en DN 16), con paradas en bosquecillos.'
  },
  {
    id: 'net_vesali_nalanda',
    corridor: 'trade',
    name: 'Cruce del Ganges en Pāṭaligāma (Vesālī ↔ Nālandā)',
    from: 'vesali',
    to: 'nalanda',
    stops: ['pataligama'],
    km: 115,
    days: '5 días',
    goods: 'Arteria principal entre la República Vajjī y el reino de Magadha cruzando el Ganges en barcaza.'
  },
  {
    id: 'net_nalanda_rajagaha',
    corridor: 'trade',
    name: 'Calzada Imperial de Magadha (Nālandā ↔ Rājagaha)',
    from: 'nalanda',
    to: 'rajagaha',
    stops: [],
    km: 15,
    days: '½–1 día',
    goods: 'Breve y muy transitada calzada de 1 yojana entre Nālandā y la capital amurallada Rājagaha.'
  },

  // === 2. RUTA FLUVIAL COMERCIAL (GANGES & YAMUNĀ) ===
  {
    id: 'net_kosambi_bhagga',
    corridor: 'river',
    name: 'Ruta Fluvial Yamunā–Ganges (Kosambī ↔ Suṁsumāragira)',
    from: 'kosambi',
    to: 'bhagga',
    stops: ['prayag_ford'],
    km: 175,
    days: '7–8 d a pie · 2–3 d en barca',
    goods: 'Barcazas mercantes bajando del Yamunā al Ganges por Payāga; textiles, piedra y granos.'
  },
  {
    id: 'net_bhagga_baranasi',
    corridor: 'river',
    name: 'Ribera de Kāsi (Suṁsumāragira ↔ Bārāṇasī)',
    from: 'bhagga',
    to: 'baranasi',
    stops: [],
    km: 38,
    days: '1–2 días',
    goods: 'Tramo corto junto al Ganges entre la colina de los Bhaggas y la gran metrópoli de Benarés.'
  },
  {
    id: 'net_baranasi_vesali',
    corridor: 'river',
    name: 'Corredor del Ganges Medio (Bārāṇasī ↔ Vesālī)',
    from: 'baranasi',
    to: 'vesali',
    stops: [],
    km: 245,
    days: '10–11 d a pie · 3–4 d en barca',
    goods: 'Comercio fluvial de sedas kāsika, sándalo, arroz y embarcaciones rumbo al este.'
  },
  {
    id: 'net_rajagaha_campa',
    corridor: 'river',
    name: 'Ruta Oriental a Aṅga (Rājagaha ↔ Campā)',
    from: 'rajagaha',
    to: 'campa',
    stops: [],
    km: 195,
    days: '8–9 días',
    goods: 'Conexión de Magadha con el gran puerto fluvial de Campā (salida hacia Bengala y el mar).'
  },
  {
    id: 'net_baranasi_gaya',
    corridor: 'river',
    name: 'Camino del Primer Sermón (Uruvelā / Gayā ↔ Bārāṇasī)',
    from: 'gaya',
    to: 'baranasi',
    stops: ['son_crossing'],
    km: 250,
    days: '10–12 días',
    goods: 'Ruta terrestre del sur del Ganges cruzando el río Son; recorrida a pie por el Buda tras despertar (MN 26).'
  },

  // === 3. CAMINOS MONÁSTICOS Y ZONAS DE RETIRO ===
  {
    id: 'net_gaya_rajagaha',
    corridor: 'monastic',
    name: 'Sendero Nerañjarā–Magadha (Uruvelā / Gayā ↔ Rājagaha)',
    from: 'gaya',
    to: 'rajagaha',
    stops: [],
    km: 68,
    days: '3 días',
    goods: 'Camino directo entre el sitio del Despertar y el Bosquecillo de Bambú (Veḷuvana) del rey Bimbisāra.'
  },
  {
    id: 'net_vesali_gosinga',
    corridor: 'monastic',
    name: 'Sendero al Bosque de Gosiṅga (Vesālī ↔ Gosiṅga / Ñātika)',
    from: 'vesali',
    to: 'gosinga',
    stops: [],
    km: 18,
    days: '½–1 día',
    goods: 'Retiro silencioso de árboles sāla a menos de una jornada de Vesālī (MN 31, MN 32).'
  },
  {
    id: 'net_vesali_mithila',
    corridor: 'monastic',
    name: 'Camino de Videha (Vesālī ↔ Mithilā)',
    from: 'vesali',
    to: 'mithila',
    stops: [],
    km: 125,
    days: '5–6 días',
    goods: 'Enlace septentrional dentro de la Confederación Vajjī hacia el parque de mangos de Makhādeva (MN 83).'
  },
  {
    id: 'net_kapila_kosala',
    corridor: 'monastic',
    name: 'Gira por Aldeas Brahmánicas (Kapilavatthu ↔ Kosala)',
    from: 'kapilavatthu',
    to: 'kosala_towns',
    stops: [],
    km: 115,
    days: '5 días',
    goods: 'Recorridos de enseñanza por Ukkaṭṭhā, Opasāda, Manasākaṭa y aldeas de Kosala.'
  },
  {
    id: 'net_veranja_baranasi',
    corridor: 'monastic',
    name: 'Travesía Interior Kāsi–Kosala (Majjhimadesa ↔ Bārāṇasī)',
    from: 'veranja_other',
    to: 'baranasi',
    stops: [],
    km: 170,
    days: '7–8 días',
    goods: 'Caminos rurales usados por monjes itinerantes entre los reinos de Kosala y Kāsi.'
  }
];

const BUDDHA_TOUR = [
  {
    placeId: 'kapilavatthu',
    stage: '1 · Nacimiento y juventud en Sakya',
    summary: 'Tierra natal de Siddhattha Gotama al pie del Himalaya. Tras su despertar regresó al Parque de Nigrodha para enseñar a su clan y ordenar a su hijo Rāhula.'
  },
  {
    placeId: 'gaya',
    stage: '2 · Austeridades y Despertar en Uruvelā (Bodh Gayā)',
    summary: 'Junto al río Nerañjarā descubrió el Camino Medio y alcanzó el despertar bajo el árbol Bodhi (relatado en MN 26 y MN 36).'
  },
  {
    placeId: 'baranasi',
    stage: '3 · Primer discurso en Isipatana (~11 días a pie desde Gayā)',
    summary: 'Tras caminar ~250 km, puso en movimiento la Rueda del Dhamma ante los cinco ascetas en el Parque de los Ciervos (MN 26, MN 141).'
  },
  {
    placeId: 'rajagaha',
    stage: '4 · Magadha: Veḷuvana y el Pico del Buitre',
    summary: 'El rey Bimbisāra donó Veḷuvana, el primer monasterio budista. Capital fortificada donde nacieron 22 suttas del Majjhima Nikāya.'
  },
  {
    placeId: 'savatthi',
    stage: '5 · Sāvatthī: 25 retiros en Jetavana y Pubbārāma',
    summary: 'Corazón del Dhamma: 76 suttas (la mitad del Majjhima Nikāya) fueron pronunciados aquí bajo el mecenazgo de Anāthapiṇḍika, Visākhā y el rey Pasenadi.'
  },
  {
    placeId: 'kuru',
    stage: '6 · País de los Kurus (~26 días por la Uttarāpatha)',
    summary: 'En el extremo noroeste (cerca de Delhi), ante habitantes notables por su claridad mental, el Buda expuso el Satipaṭṭhāna Sutta (MN 10).'
  },
  {
    placeId: 'vesali',
    stage: '7 · Vesālī: República Licchavī y Gran Bosque',
    summary: 'Próspera república oligárquica al norte del Ganges, escenario de grandes debates filosóficos (MN 35, MN 36) y del último retiro de lluvias.'
  },
  {
    placeId: 'pava_malla',
    stage: '8 · Pāvā y Kusinārā: Territorio Malla y Parinibbāna',
    summary: 'El Buda eligió este pueblito apartado —y no una de las 6 grandes metrópolis— para enseñar con su ejemplo el desapego final.'
  }
];

const FREE_TILE_LAYERS = {
  natgeo: {
    label: 'NatGeo HD',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}',
    attr: '&copy; National Geographic, Esri'
  },
  voyager: {
    label: 'Calles (CARTO)',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attr: '&copy; OpenStreetMap &copy; CARTO'
  },
  osm: {
    label: 'OpenStreetMap',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenStreetMap contributors'
  },
  topo: {
    label: 'Relieve (Topo)',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenStreetMap &copy; OpenTopoMap'
  }
};

const ANCIENT_BASE_LAYERS = {
  physical: {
    label: 'Físico Fértil',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}',
    attr: '&copy; Esri World Physical Map · Reinos y ríos: Rhys Davids, Schwartzberg, Allchin (Oxford/Cambridge)',
    maxNativeZoom: 8
  },
  satellite_clean: {
    label: 'Satélite Natural',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attr: '&copy; Esri World Imagery · Capas históricas Majjhima Nikāya (siglo V a. C.)',
    maxNativeZoom: 14
  }
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function computeWalkStats(pA, pB) {
  if (!pA || !pB || pA.id === pB.id) return null;
  const straight = haversineKm(pA.lat, pA.lon, pB.lat, pB.lon);
  const roadKm = Math.round(straight * 1.22);
  const yojanas = Math.max(1, Math.round(roadKm / 12));
  const hours = Math.max(1, Math.round(roadKm / 4));
  const daysMin = Math.max(1, Math.floor(roadKm / 25));
  const daysMax = Math.max(daysMin, Math.ceil(roadKm / 20));
  const daysLabel = daysMin === daysMax ? `${daysMin} ${daysMin === 1 ? 'día' : 'días'}` : `${daysMin}–${daysMax} días`;

  const suggestedStops = [];
  for (const st of REST_STOPS) {
    const dAS = haversineKm(pA.lat, pA.lon, st.lat, st.lon);
    const dSB = haversineKm(st.lat, st.lon, pB.lat, pB.lon);
    if (dAS > 25 && dSB > 25 && dAS + dSB <= straight * 1.24) {
      suggestedStops.push({ ...st, distFromStart: Math.round(dAS * 1.22) });
    }
  }
  suggestedStops.sort((a, b) => a.distFromStart - b.distFromStart);
  return { roadKm, yojanas, hours, daysLabel, suggestedStops };
}

export default function AtlasView({ places, suttasById, initialPlaceId, onOpenSutta, hasModernIllustration }) {
  const [mode, setMode] = useState('ancient_hd'); // 'ancient_hd' | 'satellite' | 'ancient'
  const [ancientBaseKey, setAncientBaseKey] = useState('physical'); // 'physical' | 'satellite_clean'
  const [tileKey, setTileKey] = useState('natgeo');
  const [selectedId, setSelectedId] = useState(initialPlaceId || 'savatthi');
  const [selectedStop, setSelectedStop] = useState(null);
  const [selectedPolity, setSelectedPolity] = useState(null);
  const [selectedMonument, setSelectedMonument] = useState(null);
  const [detailTab, setDetailTab] = useState('history'); // 'history' | 'monasteries' | 'routes' | 'suttas'
  const [mapExpanded, setMapExpanded] = useState(false);

  // Layer toggles
  const [showPolities, setShowPolities] = useState(true);
  const [showRivers, setShowRivers] = useState(true);
  const [showMonuments, setShowMonuments] = useState(true);
  const [showTradeRoutes, setShowTradeRoutes] = useState(true);
  const [showRiverRoutes, setShowRiverRoutes] = useState(true);
  const [showMonasticRoutes, setShowMonasticRoutes] = useState(true);
  const [showRestStops, setShowRestStops] = useState(true);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [mapZoom, setMapZoom] = useState(6);

  // Tour & Custom Walk Calculator
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [walkOpen, setWalkOpen] = useState(false);
  const [walkFromId, setWalkFromId] = useState('savatthi');
  const [walkToId, setWalkToId] = useState('rajagaha');

  // Zoom & Pan state (for 100% offline painted illustration mode)
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const stageRef = useRef(null);

  // Persistent Leaflet refs (no flicker on city selection!)
  const mapDivRef = useRef(null);
  const leafletRef = useRef(null);
  const tileLayerRef = useRef(null);
  const overlayGroupRef = useRef(null);
  const isLeafletMode = mode === 'ancient_hd' || mode === 'satellite';

  const placesById = useMemo(() => {
    const m = {};
    places.forEach((p) => { m[p.id] = p; });
    return m;
  }, [places]);

  const restById = useMemo(() => {
    const m = {};
    REST_STOPS.forEach((r) => { m[r.id] = r; });
    return m;
  }, []);

  const activePlace = placesById[selectedId] || places[0];
  const walkFrom = placesById[walkFromId];
  const walkTo = placesById[walkToId];
  const customWalk = useMemo(() => computeWalkStats(walkFrom, walkTo), [walkFrom, walkTo]);

  const clampPan = (nx, ny, z) => {
    if (z <= 1) return { x: 0, y: 0 };
    const maxPct = ((z - 1) / (2 * z)) * 100;
    return {
      x: Math.max(-maxPct, Math.min(maxPct, nx)),
      y: Math.max(-maxPct, Math.min(maxPct, ny))
    };
  };

  const focusPlaceOnCanvas = (pid, targetZoom = 1.65) => {
    const pl = placesById[pid];
    if (!pl) return;
    if (isLeafletMode && leafletRef.current) {
      leafletRef.current.flyTo([pl.lat, pl.lon], Math.max(leafletRef.current.getZoom(), 7), { duration: 0.65 });
      return;
    }
    const z = Math.max(1.0, Math.min(2.6, targetZoom));
    setZoom(z);
    setPan(clampPan(50 - pl.mapX, 50 - pl.mapY, z));
  };

  useEffect(() => {
    if (initialPlaceId && placesById[initialPlaceId]) {
      setSelectedId(initialPlaceId);
      setSelectedStop(null);
      focusPlaceOnCanvas(initialPlaceId, 1.65);
    }
  }, [initialPlaceId]);

  // Visible routes according to corridor toggles
  const visibleRoutes = useMemo(() => ROUTE_NETWORK.filter((r) => {
    if (r.corridor === 'trade') return showTradeRoutes;
    if (r.corridor === 'river') return showRiverRoutes;
    if (r.corridor === 'monastic') return showMonasticRoutes;
    return true;
  }), [showTradeRoutes, showRiverRoutes, showMonasticRoutes]);

  // Direct neighbor connections for activePlace (always includes all corridors for the educational panel)
  const directConnections = useMemo(() => {
    if (!activePlace) return [];
    return ROUTE_NETWORK
      .filter((r) => r.from === activePlace.id || r.to === activePlace.id)
      .map((r) => {
        const otherId = r.from === activePlace.id ? r.to : r.from;
        const other = placesById[otherId];
        return {
          ...r,
          otherId,
          other,
          yojanas: Math.max(1, Math.round(r.km / 12))
        };
      })
      .filter((x) => x.other)
      .sort((a, b) => a.km - b.km);
  }, [activePlace, placesById]);

  // Nearby cities by geodesic distance (even if not directly linked by a single segment)
  const nearestOtherCities = useMemo(() => {
    if (!activePlace) return [];
    const directIds = new Set(directConnections.map((d) => d.otherId));
    return places
      .filter((p) => p.id !== activePlace.id && !directIds.has(p.id))
      .map((p) => {
        const stats = computeWalkStats(activePlace, p);
        return { place: p, ...stats };
      })
      .sort((a, b) => a.roadKm - b.roadKm)
      .slice(0, 5);
  }, [activePlace, places, directConnections]);

  const getRouteNodes = (rt) => {
    const pts = [];
    const startP = placesById[rt.from];
    if (startP) pts.push({ x: startP.mapX, y: startP.mapY, lat: startP.lat, lon: startP.lon });
    for (const sid of rt.stops) {
      const node = restById[sid] || placesById[sid];
      if (node) pts.push({ x: node.mapX, y: node.mapY, lat: node.lat, lon: node.lon });
    }
    const endP = placesById[rt.to];
    if (endP) pts.push({ x: endP.mapX, y: endP.mapY, lat: endP.lat, lon: endP.lon });
    return pts;
  };

  const customWalkPoints = useMemo(() => {
    if (!walkOpen || !walkFrom || !walkTo || !customWalk) return [];
    const pts = [{ x: walkFrom.mapX, y: walkFrom.mapY, lat: walkFrom.lat, lon: walkFrom.lon }];
    for (const st of customWalk.suggestedStops) {
      pts.push({ x: st.mapX, y: st.mapY, lat: st.lat, lon: st.lon });
    }
    pts.push({ x: walkTo.mapX, y: walkTo.mapY, lat: walkTo.lat, lon: walkTo.lon });
    return pts;
  }, [walkOpen, walkFrom, walkTo, customWalk]);

  const handleSelectPlace = (pid, autoZoom = false) => {
    setSelectedStop(null);
    setSelectedPolity(null);
    setSelectedMonument(null);
    setSelectedId(pid);
    if (autoZoom) {
      focusPlaceOnCanvas(pid, Math.max(zoom, 1.55));
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setZoom((prev) => {
      const next = Math.max(1.0, Math.min(2.6, +(prev + delta).toFixed(2)));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleMouseDown = (e) => {
    if (e.target.closest('button')) return;
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handleMouseMove = (e) => {
    if (!dragging || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - dragStartRef.current.x) / rect.width) * (100 / zoom);
    const dyPct = ((e.clientY - dragStartRef.current.y) / rect.height) * (100 / zoom);
    setPan(clampPan(dragStartRef.current.panX + dxPct, dragStartRef.current.panY + dyPct, zoom));
  };

  const handleMouseUp = () => setDragging(false);

  const resetView = () => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  };

  const goTourStep = (nextIdx) => {
    const wrapped = (nextIdx + BUDDHA_TOUR.length) % BUDDHA_TOUR.length;
    setTourStep(wrapped);
    const pid = BUDDHA_TOUR[wrapped].placeId;
    setSelectedStop(null);
    setSelectedId(pid);
    focusPlaceOnCanvas(pid, 1.75);
  };

  // 1. Initialize persistent Leaflet map instance once when entering HD Relief or GPS mode
  useEffect(() => {
    if (!isLeafletMode || !mapDivRef.current) return;
    const map = L.map(mapDivRef.current, {
      center: [26.35, 82.6],
      zoom: 6,
      minZoom: 5,
      maxZoom: 13,
      scrollWheelZoom: true
    });
    map.on('zoomend', () => setMapZoom(map.getZoom()));
    leafletRef.current = map;
    overlayGroupRef.current = L.layerGroup().addTo(map);
    setMapZoom(map.getZoom());
    setTimeout(() => map.invalidateSize(), 120);

    return () => {
      map.remove();
      leafletRef.current = null;
      tileLayerRef.current = null;
      overlayGroupRef.current = null;
    };
  }, [isLeafletMode]);

  // 2. Swap HD Tile Layer cleanly without resetting zoom/pan
  useEffect(() => {
    const map = leafletRef.current;
    if (!isLeafletMode || !map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }
    const cfg = mode === 'ancient_hd'
      ? (ANCIENT_BASE_LAYERS[ancientBaseKey] || ANCIENT_BASE_LAYERS.physical)
      : (FREE_TILE_LAYERS[tileKey] || FREE_TILE_LAYERS.natgeo);
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attr,
      maxNativeZoom: cfg.maxNativeZoom || 13,
      maxZoom: 13
    }).addTo(map);
  }, [isLeafletMode, mode, tileKey, ancientBaseKey]);

  // 3. Re-invalidate map size smoothly when toggling Expand Map
  useEffect(() => {
    if (isLeafletMode && leafletRef.current) {
      setTimeout(() => leafletRef.current?.invalidateSize(), 120);
    }
  }, [mapExpanded, isLeafletMode]);

  // 4. Redraw Organic Historical Polities (12), Canonical Rivers (11), Monuments (12), 20 Routes, Rest Stops & 17 Cities
  useEffect(() => {
    const map = leafletRef.current;
    const overlay = overlayGroupRef.current;
    if (!isLeafletMode || !map || !overlay) return;
    overlay.clearLayers();

    const onDarkTile = ancientBaseKey === 'satellite_clean' && mode === 'ancient_hd';

    // A. Historical Kingdoms & Republics (smooth organic river-bounded polygons!)
    if (showPolities) {
      ANCIENT_POLITIES.forEach((pol) => {
        const isPolSel = selectedPolity?.id === pol.id;
        const smoothCoords = smoothLatLngs(pol.coords, true, 2);
        const poly = L.polygon(smoothCoords, {
          color: pol.stroke,
          weight: isPolSel ? 2.4 : 1.25,
          dashArray: pol.polityType.includes('República') ? '5 4' : '7 3',
          fillColor: pol.fill,
          fillOpacity: mode === 'ancient_hd' ? (isPolSel ? 0.34 : 0.20) : (isPolSel ? 0.24 : 0.12),
          smoothFactor: 1.5
        }).addTo(overlay);

        poly.bindTooltip(
          `<strong>${pol.fullName}</strong><br/><span style="color:#665A48">${pol.polityType}</span><br/>Capital: ${pol.capital}<br/><em>Clic para historia y antropología</em>`,
          { sticky: true, direction: 'top' }
        );
        poly.on('click', () => {
          setSelectedStop(null);
          setSelectedMonument(null);
          setSelectedPolity(pol);
          setMapExpanded(false);
        });

        // Subtle realm name in open center (skip tiny Koliya at zoom <= 6 so it never crowds Sakya)
        if (mapZoom >= 7 || pol.id !== 'koliya_republic') {
          L.marker(pol.labelAt, {
            interactive: false,
            icon: L.divIcon({
              className: `leaflet-kingdom-label ${onDarkTile ? 'on-dark' : ''}`,
              html: `<span style="color:${onDarkTile ? '#FFF8E7' : pol.stroke}">${pol.name}</span>`,
              iconSize: [140, 18],
              iconAnchor: [70, 9]
            })
          }).addTo(overlay);
        }
      });

      // Ecological / Geographic Macro-Labels (Himalaya, Terai Sāla forests, Vindhya, Chota Nagpur iron)
      if (mode === 'ancient_hd') {
        ANCIENT_ECOLOGY_LABELS.forEach((eco) => {
          L.marker([eco.lat, eco.lon], {
            interactive: false,
            icon: L.divIcon({
              className: `leaflet-eco-label ${onDarkTile ? 'on-dark' : ''}`,
              html: `<span>${eco.name}</span>`,
              iconSize: [210, 16],
              iconAnchor: [105, 8]
            })
          }).addTo(overlay);
        });
      }
    }

    // B. 11 Canonical Rivers of Majjhimadesa (smooth natural curves!)
    if (showRivers) {
      ANCIENT_RIVERS.forEach((rv) => {
        const smoothRiv = smoothLatLngs(rv.coords, false, 2);
        const rLine = L.polyline(smoothRiv, {
          color: onDarkTile ? '#68C2E8' : '#2C7DA0',
          weight: rv.weight,
          opacity: 0.78,
          smoothFactor: 1.5,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(overlay);
        rLine.bindTooltip(`<strong>💧 ${rv.name}</strong><br/>${rv.note}`, { sticky: true });

        if (rv.labelAt && (mapZoom >= 7 || rv.id === 'ganga' || rv.id === 'yamuna')) {
          L.marker(rv.labelAt, {
            interactive: false,
            icon: L.divIcon({
              className: 'leaflet-river-label',
              html: `<span>${rv.pali}</span>`,
              iconSize: [74, 14],
              iconAnchor: [37, 7]
            })
          }).addTo(overlay);
        }
      });
    }

    // C. All 20 interconnected historical routes (clean, zero cluttered boxes — hover any line for km & days!)
    visibleRoutes.forEach((rt) => {
      const nodes = getRouteNodes(rt);
      if (nodes.length < 2) return;
      const style = CORRIDOR_STYLES[rt.corridor] || CORRIDOR_STYLES.trade;
      const isLinked = !selectedStop && !selectedPolity && !selectedMonument && (rt.from === selectedId || rt.to === selectedId);
      const line = L.polyline(
        nodes.map((n) => [n.lat, n.lon]),
        {
          color: isLinked ? style.activeColor : style.color,
          weight: isLinked ? 2.8 : 1.5,
          dashArray: style.dashLeaflet,
          opacity: isLinked ? 0.94 : 0.42,
          lineCap: 'round',
          lineJoin: 'round'
        }
      ).addTo(overlay);
      line.bindTooltip(
        `<strong>${rt.name}</strong><br/>${style.label}<br/>~${rt.km} km · ${rt.days}<br/><em>${rt.goods}</em>`,
        { sticky: true }
      );
    });

    // D. Guided Tour polyline
    if (tourActive) {
      const tourLatLngs = BUDDHA_TOUR.map((s) => placesById[s.placeId]).filter(Boolean).map((p) => [p.lat, p.lon]);
      if (tourLatLngs.length > 1) {
        L.polyline(tourLatLngs, { color: '#1C4E3C', weight: 3, dashArray: '6 5', opacity: 0.92 }).addTo(overlay);
      }
    }

    // E. Custom Walk A -> B line (shows clean floating badge ONLY when user activates A -> B calculator)
    if (walkOpen && customWalkPoints.length >= 2 && customWalk) {
      const wLine = L.polyline(
        customWalkPoints.map((n) => [n.lat, n.lon]),
        { color: '#143B2D', weight: 4, opacity: 0.95 }
      ).addTo(overlay);
      wLine.bindTooltip(`<strong>Caminata calculada:</strong> ~${customWalk.roadKm} km · ${customWalk.daysLabel}`, { sticky: true });
    }

    // F. Intermediate Rest Stops
    if (showRestStops) {
      REST_STOPS.forEach((st) => {
        const isSel = selectedStop?.id === st.id;
        const mk = L.circleMarker([st.lat, st.lon], {
          radius: isSel ? 6.5 : 4.2,
          color: '#FFFFFF',
          weight: 1.5,
          fillColor: isSel ? '#1C4E3C' : '#2B6E8C',
          fillOpacity: 0.94
        }).addTo(overlay);
        mk.bindTooltip(`<strong>⛺ Parada: ${st.name}</strong><br/>Hoy: ${st.modern}`, { direction: 'top' });
        mk.on('click', () => { setSelectedPolity(null); setSelectedMonument(null); setSelectedStop(st); setMapExpanded(false); });
      });
    }

    // G. 12 Archaeological Monuments & Sacred Reference Landmarks (Pillar of Ashoka, Cyclopean Wall, Piprahwa, etc.)
    if (showMonuments) {
      ANCIENT_MONUMENTS.forEach((mon) => {
        const isMonSel = selectedMonument?.id === mon.id;
        const monMarker = L.marker([mon.lat, mon.lon], {
          zIndexOffset: isMonSel ? 500 : 120,
          icon: L.divIcon({
            className: `leaflet-monument-pin ${isMonSel ? 'active' : ''}`,
            html: `<span>☸</span>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          })
        }).addTo(overlay);
        monMarker.bindTooltip(
          `<strong>☸ ${mon.name}</strong><br/><span style="color:#8B5A16">${mon.category}</span><br/><em>${mon.era} · Clic para ficha arqueológica</em>`,
          { direction: 'top', offset: [0, -10] }
        );
        monMarker.on('click', () => {
          setSelectedStop(null);
          setSelectedPolity(null);
          setSelectedMonument(mon);
          setMapExpanded(false);
        });
      });
    }

    // H. 17 Historical Sutta Sites with clean zoom-aware non-overlapping labels!
    places.forEach((pl) => {
      const isAct = !selectedStop && !selectedPolity && !selectedMonument && pl.id === selectedId;
      const isMetro = pl.tier === 'metropolis';
      const tourIdx = tourActive ? BUDDHA_TOUR.findIndex((t) => t.placeId === pl.id) : -1;
      const showLbl = isAct
        || showAllLabels
        || tourIdx >= 0
        || (mapZoom >= 7 ? MAJOR_PLACE_IDS.has(pl.id) : OVERVIEW_PLACE_IDS.has(pl.id))
        || mapZoom >= 8;

      const marker = L.circleMarker([pl.lat, pl.lon], {
        radius: isAct ? 8.5 : (isMetro ? 6.5 : 4.8),
        color: '#FFFFFF',
        weight: isAct ? 2.4 : 1.6,
        fillColor: isAct ? '#1C4E3C' : (isMetro ? '#A85E18' : '#7D5A38'),
        fillOpacity: 0.96
      }).addTo(overlay);

      const cleanShort = pl.pali.split('(')[0].split(' y ')[0].trim();
      const modernShort = pl.modern.split(',')[0].split('(')[0].trim();
      if (showLbl) {
        marker.bindTooltip(
          `${tourIdx >= 0 ? `${tourIdx + 1}. ` : ''}${mode === 'satellite' ? `${cleanShort} (${modernShort})` : cleanShort} · ${pl.suttas.length}`,
          {
            permanent: true,
            direction: 'top',
            offset: [0, -8],
            className: isAct ? 'leaflet-city-label active' : 'leaflet-city-label'
          }
        );
      } else {
        marker.bindTooltip(
          `<strong>${pl.pali}</strong><br/>${pl.categoryLabel || pl.kingdom}<br/>Hoy: ${pl.modern} (${pl.suttas.length} suttas)`,
          { direction: 'top', offset: [0, -8] }
        );
      }
      marker.on('click', () => { setSelectedStop(null); setSelectedPolity(null); setSelectedMonument(null); setSelectedId(pl.id); setMapExpanded(false); });
    });
  }, [isLeafletMode, mode, ancientBaseKey, mapZoom, showPolities, showRivers, showMonuments, visibleRoutes, showRestStops, showAllLabels, walkOpen, walkFromId, walkToId, selectedId, selectedStop, selectedPolity, selectedMonument, tourActive]);

  const tourCoords = BUDDHA_TOUR.map((step) => {
    const p = placesById[step.placeId];
    return p ? { x: p.mapX, y: p.mapY } : null;
  }).filter(Boolean);

  const openGoogleMaps = () => {
    const target = selectedMonument || selectedStop || activePlace;
    const url = `https://www.google.com/maps/search/?api=1&query=${target.lat},${target.lon}`;
    if (window.theravadaAPI) window.theravadaAPI.openExternal(url);
    else window.open(url, '_blank');
  };

  const bgImage = mode === 'modern_art' && hasModernIllustration
    ? './illustrations/map_modern_india.jpg'
    : './illustrations/map_ancient_india.jpg';

  const shortName = (pl) => pl ? pl.pali.split('(')[0].split(' y ')[0].trim() : '';

  return (
    <div className="atlas-fullscreen-shell">
      {/* Compact Single-Row Control Ribbon */}
      <div className="atlas-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button className={`btn ${mode === 'ancient_hd' ? 'btn-primary' : ''}`} style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setMode('ancient_hd')}>
            <Compass size={13} /> Época del Buda (HD)
          </button>
          <button className={`btn ${mode === 'satellite' ? 'btn-primary' : ''}`} style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setMode('satellite')}>
            <Globe size={13} /> Mapa Actual (GPS HD)
          </button>
          <button className={`btn ${mode === 'ancient' ? 'btn-primary' : ''}`} style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setMode('ancient')}>
            <Layers size={13} /> Lámina Offline
          </button>

          <span style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />

          {/* Interactive Historical Polities, Rivers, Monuments & Corridor Toggles */}
          {isLeafletMode && (
            <>
              <button
                className={`chip ${showPolities ? 'active' : ''}`}
                onClick={() => setShowPolities((v) => !v)}
                title="Divisiones orgánicas de los 12 Reinos y Repúblicas (Mahājanapadas y Gaṇa-saṅghas, siglo V a. C.)"
              >
                <Shield size={11} /> Reinos (12)
              </button>
              <button
                className={`chip ${showRivers ? 'active' : ''}`}
                onClick={() => setShowRivers((v) => !v)}
                title="11 grandes ríos históricos y geopolíticos del Canon Pāli"
              >
                <Waves size={11} /> Ríos (11)
              </button>
              <button
                className={`chip ${showMonuments ? 'active' : ''}`}
                onClick={() => setShowMonuments((v) => !v)}
                title="12 monumentos, pilares de Aśoka, estupas y excavaciones arqueológicas (ASI / Durham / Oxford)"
              >
                <Landmark size={11} /> Monumentos (12)
              </button>
            </>
          )}
          <button
            className={`chip ${showTradeRoutes ? 'active' : ''}`}
            onClick={() => setShowTradeRoutes((v) => !v)}
            title="Gran Ruta Comercial del Norte (Uttarāpatha) y enlace al Sur (Dakkhināpatha)"
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: showTradeRoutes ? '#F6D889' : '#A85E18', display: 'inline-block' }} />
            Comerciales
          </button>
          <button
            className={`chip ${showRiverRoutes ? 'active' : ''}`}
            onClick={() => setShowRiverRoutes((v) => !v)}
            title="Rutas fluviales comerciales por el Ganges y el Yamunā"
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: showRiverRoutes ? '#9FE0F7' : '#1D6D8C', display: 'inline-block' }} />
            Fluviales
          </button>
          <button
            className={`chip ${showMonasticRoutes ? 'active' : ''}`}
            onClick={() => setShowMonasticRoutes((v) => !v)}
            title="Caminos de retiro hacia bosques sāla, ermitas y aldeas"
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: showMonasticRoutes ? '#A7E6C9' : '#1E6146', display: 'inline-block' }} />
            Monásticas
          </button>
          <button
            className={`chip ${showRestStops ? 'active' : ''}`}
            onClick={() => setShowRestStops((v) => !v)}
            title="Zonas de descanso, vados de ríos y aldeas intermedias"
          >
            <Tent size={11} /> Descansos
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            className={`btn ${tourActive ? 'btn-primary' : ''}`}
            style={{ padding: '5px 9px', fontSize: 11.5 }}
            onClick={() => {
              const next = !tourActive;
              setTourActive(next);
              if (next) { setWalkOpen(false); goTourStep(0); }
            }}
          >
            <Route size={13} /> Tour (8)
          </button>
          <button
            className={`btn ${walkOpen ? 'btn-primary' : ''}`}
            style={{ padding: '5px 9px', fontSize: 11.5 }}
            onClick={() => {
              setWalkOpen((w) => !w);
              if (!walkOpen) setTourActive(false);
            }}
          >
            <Footprints size={13} /> A → B
          </button>
          <button
            className={`btn ${mapExpanded ? 'btn-primary' : ''}`}
            style={{ padding: '5px 9px', fontSize: 11.5 }}
            onClick={() => setMapExpanded((v) => !v)}
            title={mapExpanded ? 'Mostrar ficha histórica lateral' : 'Expandir mapa al 100% de la pantalla'}
          >
            {mapExpanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            {mapExpanded ? 'Ver ficha' : 'Expandir mapa'}
          </button>
        </div>
      </div>

      {/* Optional Compact Banners (Tour or Custom Walk Calculator) */}
      {walkOpen && (
        <div className="atlas-subbar" style={{ background: 'var(--bg-amber)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 11.5, color: 'var(--gold)', textTransform: 'uppercase' }}>Caminata A → B:</strong>
            <select
              value={walkFromId}
              onChange={(e) => setWalkFromId(e.target.value)}
              style={{ padding: '3px 7px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elev)', color: 'var(--ink)', fontSize: 12 }}
            >
              {places.map((p) => <option key={p.id} value={p.id}>{shortName(p)}</option>)}
            </select>
            <span>→</span>
            <select
              value={walkToId}
              onChange={(e) => setWalkToId(e.target.value)}
              style={{ padding: '3px 7px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elev)', color: 'var(--ink)', fontSize: 12 }}
            >
              {places.map((p) => <option key={p.id} value={p.id}>{shortName(p)}</option>)}
            </select>
            {customWalk && (
              <>
                <span className="badge-mn">~{customWalk.roadKm} km ({customWalk.yojanas} yojanas)</span>
                <span className="badge-gold">{customWalk.daysLabel} a pie (~{customWalk.hours} h)</span>
                {customWalk.suggestedStops.map((st) => (
                  <button key={st.id} className="chip" style={{ fontSize: 11 }} onClick={() => { setSelectedStop(st); setMapExpanded(false); }}>
                    ⛺ {st.name.split('(')[0].trim()} (km {st.distFromStart})
                  </button>
                ))}
              </>
            )}
          </div>
          <button className="btn btn-ghost" style={{ padding: '2px 7px', fontSize: 11 }} onClick={() => setWalkOpen(false)}>Cerrar</button>
        </div>
      )}

      {tourActive && (
        <div className="atlas-subbar" style={{ background: 'var(--bg-tint)' }}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <span className="badge-mn" style={{ marginRight: 8 }}>Etapa {tourStep + 1} / {BUDDHA_TOUR.length}</span>
            <strong style={{ fontSize: 13 }}>{BUDDHA_TOUR[tourStep].stage}:</strong>{' '}
            <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{BUDDHA_TOUR[tourStep].summary}</span>
          </div>
          <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
            <button className="btn" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={() => goTourStep(tourStep - 1)}><ChevronLeft size={13} /> Anterior</button>
            <button className="btn btn-primary" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={() => goTourStep(tourStep + 1)}>Siguiente <ChevronRight size={13} /></button>
            <button className="btn btn-ghost" style={{ padding: '3px 7px', fontSize: 11.5 }} onClick={() => setTourActive(false)}>Cerrar</button>
          </div>
        </div>
      )}

      {/* MAIN FULL-HEIGHT SPLIT WORKSPACE */}
      <div className="atlas-main-split">
        {/* LEFT: HUGE INTERACTIVE MAP CANVAS */}
        <div className="atlas-map-column">
          {!isLeafletMode ? (
            <div
              ref={stageRef}
              className="atlas-stage-large atlas-offline-stage"
              style={{ cursor: dragging ? 'grabbing' : (zoom > 1 ? 'grab' : 'default') }}
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {/* Floating Zoom & Label Toolbar */}
              <div className="map-toolbar">
                <button className="btn" style={{ padding: '4px 7px' }} onClick={() => setZoom((z) => Math.min(2.6, +(z + 0.3).toFixed(2)))} title="Acercar">
                  <ZoomIn size={14} />
                </button>
                <button className="btn" style={{ padding: '4px 7px' }} onClick={() => setZoom((z) => { const n = Math.max(1.0, +(z - 0.3).toFixed(2)); setPan((p) => clampPan(p.x, p.y, n)); return n; })} title="Alejar">
                  <ZoomOut size={14} />
                </button>
                <button className="btn" style={{ padding: '4px 8px', fontSize: 11 }} onClick={resetView} title="Restablecer vista">
                  <RotateCcw size={12} /> {Math.round(zoom * 100)}%
                </button>
                <button className={`btn ${showAllLabels ? 'btn-primary' : ''}`} style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => setShowAllLabels((s) => !s)}>
                  {showAllLabels ? <EyeOff size={12} /> : <Eye size={12} />} Todos los nombres
                </button>
              </div>

              {/* Transformable Inner Canvas locked to exact 16:9 aspect ratio so lines & coordinates NEVER distort! */}
              <div
                className="atlas-aspect-canvas"
                style={{
                  transform: `scale(${zoom}) translate(${pan.x}%, ${pan.y}%)`,
                  transformOrigin: 'center center',
                  transition: dragging ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)'
                }}
              >
                <img src={bgImage} alt="Atlas histórico de Majjhimadesa" draggable={false} />

                {/* SVG Route Network Layer: exact 16:9 viewBox (1600x900) + non-scaling-stroke = 100% proportional lines at ANY zoom! */}
                <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                  {/* All 20 interconnected historical segments */}
                  {visibleRoutes.map((rt) => {
                    const pts = getRouteNodes(rt);
                    if (pts.length < 2) return null;
                    const style = CORRIDOR_STYLES[rt.corridor] || CORRIDOR_STYLES.trade;
                    const isLinked = !selectedStop && (rt.from === activePlace.id || rt.to === activePlace.id);
                    return (
                      <polyline
                        key={rt.id}
                        points={pts.map((p) => `${(p.x * 16).toFixed(1)},${(p.y * 9).toFixed(1)}`).join(' ')}
                        fill="none"
                        stroke={isLinked ? style.activeColor : style.color}
                        strokeWidth={isLinked ? 2.8 : 1.5}
                        vectorEffect="non-scaling-stroke"
                        strokeDasharray={style.dashLeaflet || undefined}
                        opacity={isLinked ? 0.96 : 0.48}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    );
                  })}

                  {/* Highlighted Custom Walk A -> B */}
                  {walkOpen && customWalkPoints.length >= 2 && (
                    <polyline
                      points={customWalkPoints.map((p) => `${(p.x * 16).toFixed(1)},${(p.y * 9).toFixed(1)}`).join(' ')}
                      fill="none"
                      stroke="#143B2D"
                      strokeWidth={3.5}
                      vectorEffect="non-scaling-stroke"
                      opacity="0.96"
                    />
                  )}

                  {/* Guided Tour Path */}
                  {tourActive && tourCoords.length > 1 && (
                    <polyline
                      points={tourCoords.map((c) => `${(c.x * 16).toFixed(1)},${(c.y * 9).toFixed(1)}`).join(' ')}
                      fill="none"
                      stroke="#1C4E3C"
                      strokeWidth={2.5}
                      vectorEffect="non-scaling-stroke"
                      strokeDasharray="6 4"
                      opacity="0.92"
                    />
                  )}
                </svg>

                {/* Distance pills on EVERY route touching the selected city! */}
                {!walkOpen && !selectedStop && visibleRoutes
                  .filter((rt) => rt.from === activePlace.id || rt.to === activePlace.id)
                  .map((rt) => {
                    const pts = getRouteNodes(rt);
                    if (pts.length < 2) return null;
                    const a = pts[0];
                    const b = pts[pts.length - 1];
                    const lx = (a.x + b.x) / 2;
                    const ly = (a.y + b.y) / 2;
                    const style = CORRIDOR_STYLES[rt.corridor] || CORRIDOR_STYLES.trade;
                    return (
                      <div
                        key={`dist-${rt.id}`}
                        style={{
                          position: 'absolute', left: `${lx}%`, top: `${ly}%`,
                          transform: `translate(-50%, -50%) scale(${1 / zoom})`,
                          background: style.activeColor, color: '#FFFDF8',
                          fontSize: 9.2, fontWeight: 700, padding: '1.5px 6px',
                          borderRadius: 10, whiteSpace: 'nowrap', pointerEvents: 'none',
                          boxShadow: '0 1px 5px rgba(0,0,0,0.32)', zIndex: 14
                        }}
                      >
                        {rt.km} km · {rt.days.split('·')[0].trim()}
                      </div>
                    );
                  })}

                {walkOpen && customWalk && customWalkPoints.length >= 2 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${(walkFrom.mapX + walkTo.mapX) / 2}%`,
                      top: `${(walkFrom.mapY + walkTo.mapY) / 2}%`,
                      transform: `translate(-50%, -50%) scale(${1 / zoom})`,
                      background: '#143B2D', color: '#FFF',
                      fontSize: 10.5, fontWeight: 700, padding: '3px 9px',
                      borderRadius: 12, whiteSpace: 'nowrap', pointerEvents: 'none',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.35)', zIndex: 18
                    }}
                  >
                    👣 {customWalk.daysLabel} · ~{customWalk.roadKm} km ({customWalk.yojanas} yojanas)
                  </div>
                )}

                {/* Ancient Kingdom Watermarks */}
                {mode === 'ancient' && [
                  { t: 'KURU', x: 14, y: 15 },
                  { t: 'KOSALA', x: 39, y: 31 },
                  { t: 'SAKYA', x: 52, y: 26 },
                  { t: 'VAJJĪ', x: 65, y: 47 },
                  { t: 'MAGADHA', x: 63, y: 80 },
                  { t: 'AṄGA', x: 82, y: 56 },
                  { t: 'KĀSI', x: 48, y: 55 },
                  { t: 'HIMALAYA', x: 62, y: 11 }
                ].map((k) => (
                  <div
                    key={k.t}
                    style={{
                      position: 'absolute', left: `${k.x}%`, top: `${k.y}%`,
                      transform: `translate(-50%, -50%) scale(${1 / Math.sqrt(zoom)})`,
                      fontSize: 11, fontWeight: 800, letterSpacing: 2.5,
                      color: 'rgba(62, 38, 16, 0.7)', pointerEvents: 'none', whiteSpace: 'nowrap'
                    }}
                  >
                    {k.t}
                  </div>
                ))}

                {/* Modern Reference Labels */}
                {mode === 'modern_art' && MODERN_REFS.map((ref) => (
                  <div
                    key={ref.name}
                    style={{
                      position: 'absolute', left: `${ref.x}%`, top: `${ref.y}%`,
                      transform: `translate(-50%, -50%) scale(${1 / Math.sqrt(zoom)})`,
                      pointerEvents: 'none', zIndex: 3, textAlign: 'center'
                    }}
                  >
                    {ref.kind === 'country' ? (
                      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.4, color: 'rgba(28, 60, 48, 0.65)', textShadow: '0 1px 2px rgba(255,255,255,0.85)' }}>
                        {ref.name}
                      </div>
                    ) : (
                      <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 3,
                        background: ref.kind === 'capital' ? 'rgba(184, 59, 42, 0.9)' : 'rgba(42, 54, 62, 0.85)',
                        color: '#FFF', fontSize: 9, fontWeight: 700, padding: '1.5px 5px',
                        borderRadius: 3, whiteSpace: 'nowrap', boxShadow: '0 1px 3px rgba(0,0,0,0.28)'
                      }}>
                        {ref.kind === 'capital' ? '★ ' : '▪ '}{ref.name}
                      </div>
                    )}
                  </div>
                ))}

                {/* Intermediate Rest Stop Markers */}
                {showRestStops && REST_STOPS.map((st) => {
                  const isSel = selectedStop?.id === st.id;
                  return (
                    <button
                      key={st.id}
                      className="map-pin"
                      style={{
                        left: `${st.mapX}%`, top: `${st.mapY}%`,
                        zIndex: isSel ? 19 : 7,
                        transform: `translate(-50%, -50%) scale(${1 / zoom})`
                      }}
                      onClick={() => { setSelectedStop(st); setMapExpanded(false); }}
                      title={`Parada intermedia: ${st.name}`}
                    >
                      <span style={{
                        width: 15, height: 15, borderRadius: 4,
                        background: isSel ? '#1C4E3C' : '#2B6E8C',
                        border: '2px solid #FFF',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.4)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#FFF', fontSize: 8.5
                      }}>⛺</span>
                      {(isSel || showAllLabels || zoom >= 1.75) && (
                        <span className="map-pin-label" style={{ borderColor: '#2B6E8C', color: '#1B4B61', fontSize: 9.5 }}>
                          {st.name.split('(')[0].trim()}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* 17 Sutta Site Pins */}
                {places.map((pl) => {
                  const isAct = !selectedStop && pl.id === activePlace.id;
                  const isMetro = pl.tier === 'metropolis';
                  const tourIdx = tourActive ? BUDDHA_TOUR.findIndex((t) => t.placeId === pl.id) : -1;
                  const isDirectNeighbor = directConnections.some((d) => d.otherId === pl.id);
                  const labelModern = pl.modern.split(',')[0].split('(')[0].trim();
                  const showLabel = isAct || isDirectNeighbor || showAllLabels || zoom >= 1.55 || MAJOR_PLACE_IDS.has(pl.id) || tourIdx >= 0;

                  return (
                    <button
                      key={pl.id}
                      className={`map-pin ${isAct ? 'active' : ''}`}
                      style={{
                        left: `${pl.mapX}%`, top: `${pl.mapY}%`,
                        zIndex: isAct ? 22 : (isDirectNeighbor ? 15 : (tourIdx >= 0 ? 12 : 8)),
                        transform: `translate(-50%, -50%) scale(${1 / zoom})`
                      }}
                      onClick={() => { handleSelectPlace(pl.id, false); setMapExpanded(false); }}
                      title={`${pl.pali} · ${pl.categoryLabel || pl.kingdom} (${pl.suttas.length} suttas)`}
                    >
                      <span
                        className="map-pin-dot"
                        style={{
                          width: isAct ? 18 : (isMetro ? 15 : 12),
                          height: isAct ? 18 : (isMetro ? 15 : 12),
                          background: isAct ? '#1C4E3C' : (isMetro ? '#A85E18' : '#6E5035'),
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 8.5, fontWeight: 800, color: '#FFF'
                        }}
                      >
                        {tourIdx >= 0 ? tourIdx + 1 : (isMetro ? '★' : '')}
                      </span>
                      {showLabel && (
                        <span className="map-pin-label" style={isDirectNeighbor && !isAct ? { borderColor: '#1C4E3C', fontWeight: 700 } : undefined}>
                          {mode === 'modern_art' ? `${labelModern} (${shortName(pl)})` : shortName(pl)}
                          <span style={{ opacity: 0.7, marginLeft: 3 }}>·{pl.suttas.length}</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Floating Legend Bottom-Left */}
              <div className="atlas-legend">
                <span><strong style={{ color: '#A85E18' }}>★</strong> Gran Metrópoli (DN 16)</span>
                <span><strong style={{ color: '#A85E18' }}>━━</strong> Comercial (Uttarāpatha)</span>
                <span><strong style={{ color: '#1D6D8C' }}>┄┄</strong> Fluvial (Ganges)</span>
                <span><strong style={{ color: '#1E6146' }}>····</strong> Monástica</span>
                <span>⛺ Descanso</span>
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, position: 'relative' }}>
              <div style={{ position: 'absolute', top: 10, right: 12, zIndex: 500, display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap', background: 'rgba(255,253,248,0.93)', padding: '5px 8px', borderRadius: 9, border: '1px solid var(--border)', boxShadow: '0 2px 10px rgba(0,0,0,0.14)' }}>
                {mode === 'ancient_hd' && Object.entries(ANCIENT_BASE_LAYERS).map(([k, cfg]) => (
                  <button key={k} className={`chip ${ancientBaseKey === k ? 'active' : ''}`} style={{ fontSize: 11 }} onClick={() => setAncientBaseKey(k)}>
                    {cfg.label}
                  </button>
                ))}
                {mode === 'satellite' && Object.entries(FREE_TILE_LAYERS).map(([k, cfg]) => (
                  <button key={k} className={`chip ${tileKey === k ? 'active' : ''}`} style={{ fontSize: 11 }} onClick={() => setTileKey(k)}>
                    {cfg.label}
                  </button>
                ))}
                <button
                  className={`chip ${showAllLabels ? 'active' : ''}`}
                  style={{ fontSize: 11 }}
                  onClick={() => setShowAllLabels((s) => !s)}
                >
                  {showAllLabels ? <EyeOff size={11} /> : <Eye size={11} />} Todos los nombres
                </button>
                <button
                  className="chip"
                  style={{ fontSize: 11 }}
                  onClick={() => leafletRef.current?.setView([26.35, 82.6], 6, { animate: true })}
                  title="Restablecer encuadre completo"
                >
                  <RotateCcw size={11} /> Centrar
                </button>
              </div>
              <div
                ref={mapDivRef}
                className="leaflet-container atlas-leaflet-fill"
              />
              {/* Floating Legend Bottom-Left on HD Maps */}
              <div className="atlas-legend" style={{ zIndex: 500 }}>
                <span><strong style={{ color: '#5B9B74' }}>▢</strong> Reinos / Repúblicas</span>
                <span><strong style={{ color: '#B4791B' }}>☸</strong> Monumentos / Arqueología</span>
                <span><strong style={{ color: '#2C7DA0' }}>━━</strong> Ríos Pāli</span>
                <span><strong style={{ color: '#A85E18' }}>━━</strong> Rutas (pasar mouse p/ km)</span>
              </div>
            </div>
          )}

          {/* Compact Scrollable City Quick-Bar under the Map */}
          <div className="atlas-city-strip">
            {places.map((pl) => {
              const isAct = !selectedStop && pl.id === activePlace.id;
              return (
                <button
                  key={pl.id}
                  className={`chip ${isAct ? 'active' : ''}`}
                  style={{ flexShrink: 0 }}
                  onClick={() => handleSelectPlace(pl.id, true)}
                >
                  {pl.tier === 'metropolis' ? '★ ' : ''}
                  {shortName(pl)} ({pl.suttas.length})
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: RICH EDUCATIONAL HISTORICAL ENCYCLOPEDIA PANEL */}
        {!mapExpanded && (
          <aside className="atlas-detail-pane">
            {selectedMonument ? (
              <div style={{ padding: '18px 20px', overflowY: 'auto', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 6 }}>
                  <span className="badge-gold">☸ Sitio Arqueológico / Monumento</span>
                  <button className="btn btn-ghost" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={() => setSelectedMonument(null)}>
                    Volver a {shortName(activePlace)}
                  </button>
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '4px 0 6px', lineHeight: 1.25 }}>
                  {selectedMonument.name}
                </h2>
                <div style={{ fontSize: 12.2, fontWeight: 700, color: 'var(--accent)', marginBottom: 12 }}>
                  {selectedMonument.category} · {selectedMonument.era}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="edu-fact-card">
                    <div className="edu-fact-title"><Landmark size={13} color="var(--gold)" /> Evidencia arqueológica y excavaciones</div>
                    <p>{selectedMonument.archaeology}</p>
                  </div>
                  <div className="edu-fact-card" style={{ background: 'var(--bg-tint)' }}>
                    <div className="edu-fact-title"><Users size={13} color="var(--accent)" /> Significado antropológico e histórico</div>
                    <p>{selectedMonument.anthropology}</p>
                  </div>
                  <div className="card-soft" style={{ fontSize: 11.5, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                    <strong>Fuentes:</strong> {selectedMonument.source} · GPS: {selectedMonument.lat.toFixed(4)}° N, {selectedMonument.lon.toFixed(4)}° E
                  </div>
                  <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginTop: 4 }}>
                    {selectedMonument.mnRef && (
                      <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: 12 }} onClick={() => onOpenSutta(selectedMonument.mnRef)}>
                        <BookOpen size={13} /> Leer MN {selectedMonument.mnRef}
                      </button>
                    )}
                    <button className="btn" style={{ flex: 1, justifyContent: 'center', fontSize: 12 }} onClick={openGoogleMaps}>
                      Google Maps <ExternalLink size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ) : selectedPolity ? (
              <div style={{ padding: '18px 20px', overflowY: 'auto', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="badge-gold" style={{ background: selectedPolity.fill, color: '#FFF' }}>
                    {selectedPolity.polityType}
                  </span>
                  <button className="btn btn-ghost" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={() => setSelectedPolity(null)}>
                    Volver a {shortName(activePlace)}
                  </button>
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, margin: '4px 0 8px' }}>{selectedPolity.fullName}</h2>
                <div style={{ fontSize: 12.8, fontWeight: 700, color: 'var(--accent)', marginBottom: 12 }}>
                  Capital(es): {selectedPolity.capital}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="edu-fact-card">
                    <div className="edu-fact-title"><Crown size={13} color="var(--gold)" /> Gobierno y liderazgo (siglo V a. C.)</div>
                    <p>{selectedPolity.ruler}</p>
                  </div>
                  <div className="edu-fact-card">
                    <div className="edu-fact-title"><Compass size={13} color="var(--accent)" /> Fronteras naturales y cuencas fluviales</div>
                    <p>{selectedPolity.frontiers}</p>
                  </div>
                  <div className="edu-fact-card" style={{ background: 'var(--bg-tint)' }}>
                    <div className="edu-fact-title"><BookOpen size={13} color="var(--accent)" /> Historia y peso en el Canon Pāli</div>
                    <p>{selectedPolity.summary}</p>
                  </div>
                  {selectedPolity.anthropology && (
                    <div className="edu-fact-card" style={{ background: 'var(--bg-amber)' }}>
                      <div className="edu-fact-title"><Users size={13} color="var(--gold)" /> Antropología, sociedad y cultura material (NBPW)</div>
                      <p>{selectedPolity.anthropology}</p>
                    </div>
                  )}
                  <div className="card-soft" style={{ fontSize: 11.5, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                    <strong>Fuentes universitarias:</strong> {selectedPolity.source}. <em>Nota metodológica (Schwartzberg / Allchin / Thapar): en el siglo V a. C. las fronteras eran zonas orgánicas definidas por ríos y bosques, en plena transición («Segunda Urbanización») entre clanes gaṇa-saṅgha y monarquías rājya.</em>
                  </div>
                </div>
              </div>
            ) : selectedStop ? (
              <div style={{ padding: '18px 20px', overflowY: 'auto', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="badge-mn" style={{ background: '#E2F1F7', color: '#1F5A73' }}>
                    ⛺ Parada Histórica / Descanso
                  </span>
                  <button className="btn btn-ghost" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={() => setSelectedStop(null)}>
                    Volver a {shortName(activePlace)}
                  </button>
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, margin: '4px 0 8px' }}>{selectedStop.name}</h2>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', marginBottom: 12 }}>
                  Ubicación actual: {selectedStop.modern}
                </div>
                <p style={{ fontSize: 13.8, lineHeight: 1.65, color: 'var(--ink)', marginBottom: 14 }}>
                  {selectedStop.note}
                </p>
                <div className="card-soft" style={{ fontSize: 12.5, color: 'var(--ink-muted)', lineHeight: 1.55, marginBottom: 14 }}>
                  <strong>Vida en el camino (siglo V a. C.):</strong> Los monjes y viajeros caminaban desde el alba (~20–25 km/día), realizaban la ronda matutina en aldeas del trayecto y pernoctaban en bosquecillos de árboles <em>sāla</em>, arboledas de mangos o salas públicas comunales (<em>santhāgāra</em>).
                </div>
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={openGoogleMaps}>
                  Abrir ubicación real en Google Maps <ExternalLink size={13} />
                </button>
              </div>
            ) : (
              <>
                {/* Sticky Place Header */}
                <div className="atlas-detail-header">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 5 }}>
                    <span className={activePlace.tier === 'metropolis' ? 'badge-gold' : 'badge-mn'}>
                      {activePlace.categoryLabel || activePlace.kingdom}
                    </span>
                    <button className="btn btn-ghost" style={{ padding: '2px 7px', fontSize: 11 }} onClick={openGoogleMaps}>
                      Google Maps <ExternalLink size={11} />
                    </button>
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '2px 0 4px', lineHeight: 1.22 }}>
                    {activePlace.pali}
                  </h2>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    <strong>{activePlace.kingdom}</strong> · Hoy: {activePlace.modern}
                  </div>
                </div>

                {/* 4 Clean Educational Tabs */}
                <div className="inspector-tabs">
                  <button className={`inspector-tab ${detailTab === 'history' ? 'active' : ''}`} onClick={() => setDetailTab('history')}>
                    Historia
                  </button>
                  <button className={`inspector-tab ${detailTab === 'monasteries' ? 'active' : ''}`} onClick={() => setDetailTab('monasteries')}>
                    Monasterios
                  </button>
                  <button className={`inspector-tab ${detailTab === 'routes' ? 'active' : ''}`} onClick={() => setDetailTab('routes')}>
                    Rutas ({directConnections.length})
                  </button>
                  <button className={`inspector-tab ${detailTab === 'suttas' ? 'active' : ''}`} onClick={() => setDetailTab('suttas')}>
                    Suttas ({activePlace.suttas.length})
                  </button>
                </div>

                {/* Scrollable Tab Body */}
                <div className="atlas-detail-body">
                  {/* TAB 1: HISTORY, RULER, POPULATION, TRADE */}
                  {detailTab === 'history' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                      <div className="edu-fact-card">
                        <div className="edu-fact-title"><Crown size={13} color="var(--gold)" /> Quién gobernaba</div>
                        <p>{activePlace.ruler || activePlace.kingdom}</p>
                      </div>

                      <div className="edu-fact-card">
                        <div className="edu-fact-title"><Users size={13} color="var(--accent)" /> Población y escala urbana</div>
                        <p>{activePlace.population}</p>
                      </div>

                      <div className="edu-fact-card" style={{ background: 'var(--bg-amber)' }}>
                        <div className="edu-fact-title"><Coins size={13} color="var(--gold)" /> Comercio, economía y caravanas</div>
                        <p>{activePlace.trade}</p>
                      </div>

                      <div className="edu-fact-card">
                        <div className="edu-fact-title"><Clock size={13} color="var(--accent)" /> Importancia en el Canon Pāli</div>
                        <p>{activePlace.era_desc}</p>
                      </div>

                      <div className="edu-fact-card" style={{ background: 'var(--bg-tint)' }}>
                        <div className="edu-fact-title"><Globe size={13} color="var(--accent)" /> Qué queda hoy ({activePlace.lat.toFixed(2)}° N, {activePlace.lon.toFixed(2)}° E)</div>
                        <p><strong>{activePlace.modern}:</strong> {activePlace.modern_desc}</p>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: MONASTERIES & MONASTIC DWELLING ZONES */}
                  {detailTab === 'monasteries' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                      {activePlace.vassas && (
                        <div className="edu-fact-card" style={{ background: 'var(--bg-tint)', borderColor: 'var(--accent)' }}>
                          <div className="edu-fact-title"><Trees size={13} color="var(--accent)" /> Retiros de lluvias (Vassas) registrados</div>
                          <p style={{ fontWeight: 600 }}>{activePlace.vassas}</p>
                        </div>
                      )}

                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                        Parques (<em>ārāmas</em>), monasterios (<em>vihāras</em>), cuevas y bosques nombrados en los textos donde residían o meditaban los monjes:
                      </div>

                      {(activePlace.monasteries || []).map((m, idx) => (
                        <div key={idx} className="edu-fact-card">
                          <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 15.5, color: 'var(--accent)', marginBottom: 3 }}>
                            {m.name}
                          </div>
                          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', marginBottom: 5 }}>
                            {m.role}
                          </div>
                          <p>{m.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB 3: INTERCONNECTED ROUTES & NEIGHBOR CITIES */}
                  {detailTab === 'routes' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                        Ciudades conectadas directamente a <strong>{shortName(activePlace)}</strong> por rutas comerciales, fluviales o monásticas documentadas (1 <em>yojana</em> ≈ 12 km · ritmo a pie ~22 km/día):
                      </div>

                      {directConnections.map((conn) => {
                        const style = CORRIDOR_STYLES[conn.corridor] || CORRIDOR_STYLES.trade;
                        return (
                          <div key={conn.id} className="edu-fact-card" style={{ borderLeft: `4px solid ${style.color}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                              <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
                                → {shortName(conn.other)}
                              </strong>
                              <span className="badge-mn" style={{ fontSize: 10.5 }}>{conn.km} km · {conn.days.split('·')[0].trim()}</span>
                            </div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: style.color, marginBottom: 4 }}>
                              {conn.name} ({conn.yojanas} yojanas)
                            </div>
                            <p style={{ marginBottom: 8 }}>{conn.goods}</p>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="btn btn-primary"
                                style={{ padding: '3px 9px', fontSize: 11 }}
                                onClick={() => handleSelectPlace(conn.otherId, true)}
                              >
                                Viajar a {shortName(conn.other)} <ArrowRight size={11} />
                              </button>
                              <button
                                className="btn"
                                style={{ padding: '3px 8px', fontSize: 11 }}
                                onClick={() => { setWalkFromId(activePlace.id); setWalkToId(conn.otherId); setWalkOpen(true); }}
                              >
                                Ver paradas
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {nearestOtherCities.length > 0 && (
                        <div style={{ marginTop: 6 }}>
                          <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--ink-subtle)', marginBottom: 7 }}>
                            Otras ciudades cercanas en Majjhimadesa
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            {nearestOtherCities.map((nb) => (
                              <button
                                key={nb.place.id}
                                className="list-row"
                                style={{ border: '1px solid var(--border)', background: 'var(--bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                onClick={() => { setWalkFromId(activePlace.id); setWalkToId(nb.place.id); setWalkOpen(true); }}
                              >
                                <span style={{ fontWeight: 600, fontSize: 12.5 }}>{shortName(nb.place)}</span>
                                <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>~{nb.roadKm} km · {nb.daysLabel}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 4: SUTTAS AT THIS SITE */}
                  {detailTab === 'suttas' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginBottom: 4 }}>
                        Hacé clic en cualquier discurso para abrirlo en el lector con sus notas y Pāli:
                      </div>
                      {activePlace.suttas.map((mn) => {
                        const s = suttasById[mn];
                        if (!s) return null;
                        return (
                          <button
                            key={mn}
                            className="list-row"
                            style={{ border: '1px solid var(--border)', background: 'var(--bg)' }}
                            onClick={() => onOpenSutta(mn)}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span className="badge-mn">MN {mn}</span>
                              <span style={{ fontWeight: 600, fontSize: 13 }}>{s.pali}</span>
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontStyle: 'italic', marginTop: 2 }}>
                              {s.es}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
