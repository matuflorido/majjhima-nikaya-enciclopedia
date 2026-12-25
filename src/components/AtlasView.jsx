import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin, Compass, Globe, ExternalLink, BookOpen, Clock,
  ZoomIn, ZoomOut, RotateCcw, Route, ChevronLeft, ChevronRight,
  Eye, EyeOff, Layers, Footprints, Tent, Navigation
} from 'lucide-react';

// Major hubs always labeled at 1x zoom; secondary sites reveal labels on hover or zoom >= 1.65x
const MAJOR_PLACE_IDS = new Set([
  'kuru', 'madhura', 'savatthi', 'kapilavatthu', 'kosambi', 'baranasi', 'vesali', 'rajagaha', 'gaya', 'campa', 'mithila'
]);

// Contemporary geographic reference anchors for the Modern Illustrated Atlas
const MODERN_REFS = [
  { name: 'NUEVA DELHI', sub: 'Capital de India', x: 14.5, y: 29.0, kind: 'capital' },
  { name: 'KATMANDÚ', sub: 'Capital de Nepal', x: 64.0, y: 23.5, kind: 'capital' },
  { name: 'LUCKNOW', sub: 'Cap. Uttar Pradesh', x: 35.5, y: 45.0, kind: 'city' },
  { name: 'PATNA', sub: 'Cap. Bihar', x: 65.5, y: 58.5, kind: 'city' },
  { name: 'VARANASI', sub: 'Benarés actual', x: 51.5, y: 65.8, kind: 'city' },
  { name: 'PRAYAGRAJ', sub: 'Confluencia Ganges–Yamunā', x: 40.5, y: 64.5, kind: 'city' },
  { name: 'NEPAL', sub: 'Cordillera del Himalaya', x: 52.0, y: 18.0, kind: 'country' },
  { name: 'INDIA (Uttar Pradesh · Bihar)', sub: 'Llanura Gangética', x: 32.0, y: 76.0, kind: 'country' }
];

// Historical intermediate rest stops (bosquecillos, cruces de ríos y aldeas de limosna del Canon Pāli)
const REST_STOPS = [
  {
    id: 'saketa',
    name: 'Sāketa (Parque de Añjana)',
    modern: 'Ayodhya / Faizabad, Uttar Pradesh',
    lat: 26.792, lon: 82.199, mapX: 43.2, mapY: 46.5,
    note: 'Parada obligada a 1–2 días al sur de Sāvatthī; destino de los siete carruajes de relevo (MN 24). Lugar de descanso en el Parque de Ciervos de Añjana.'
  },
  {
    id: 'pataligama',
    name: 'Pāṭaligāma (Cruce del Ganges)',
    modern: 'Patna, Bihar',
    lat: 25.612, lon: 85.137, mapX: 65.0, mapY: 59.5,
    note: 'Principal vado en barca para cruzar el río Ganges entre el reino de Magadha (Rājagaha) y la república Vajjī (Vesālī). Aquí había una sala pública de descanso (santhāgāra).'
  },
  {
    id: 'sankassa',
    name: 'Saṅkassa / Kannauj (Ruta Uttarāpatha)',
    modern: 'Sankisa / Farrukhabad, Uttar Pradesh',
    lat: 27.334, lon: 79.272, mapX: 28.0, mapY: 36.5,
    note: 'Etapa clave a mitad de camino en la larga caminata de ~25 días desde Sāvatthī hasta el país de los Kurus y Madhurā, con aldeas prósperas para la ronda matutina.'
  },
  {
    id: 'son_crossing',
    name: 'Vado del río Son y Gayā',
    modern: 'Dehri-on-Son / Sasaram, Bihar',
    lat: 24.920, lon: 84.180, mapX: 57.2, mapY: 69.2,
    note: 'Cruce fluvial y colinas boscosas a mitad de la caminata de 11 días que el Buda hizo solo tras su despertar desde Uruvelā (Bodh Gayā) hacia Isipatana (Benarés).'
  },
  {
    id: 'bhandagama',
    name: 'Bhaṇḍagāma / Hatthigāma',
    modern: 'Norte de Vaishali / Motihari, Bihar',
    lat: 26.350, lon: 84.550, mapX: 60.8, mapY: 50.8,
    note: 'Aldeas con bosquecillos de árboles sāla usadas como paradas de descanso entre Vesālī y Pāvā/Kusinārā durante los viajes del Saṅgha.'
  },
  {
    id: 'prayag_ford',
    name: 'Confluencia Ganges–Yamunā',
    modern: 'Prayagraj (Allahabad), Uttar Pradesh',
    lat: 25.435, lon: 81.846, mapX: 43.0, mapY: 61.5,
    note: 'Punto de descanso y cruce fluvial entre Kosambī y Benarés (Kāsi), con bosques ribereños donde los monjes pernoctaban al aire libre.'
  }
];

// Documented ancient walking routes of the Buddha in Majjhimadesa
const HISTORICAL_ROUTES = [
  {
    id: 'r_awakening',
    name: 'Uruvelā (Bodh Gayā) ↔ Benarés (Isipatana)',
    from: 'gaya',
    to: 'baranasi',
    stops: ['son_crossing'],
    km: 250,
    yojanas: 18,
    days: '10–12 días',
    hours: '~62 h de marcha',
    story: 'La célebre caminata solitaria del Buda recién iluminado (MN 26) para ir a enseñar el primer discurso a los cinco ascetas en el Parque de los Ciervos.'
  },
  {
    id: 'r_savatthi_rajagaha',
    name: 'Sāvatthī ↔ Rājagaha (Gran Ruta del Dhamma)',
    from: 'savatthi',
    to: 'rajagaha',
    stops: ['saketa', 'prayag_ford', 'baranasi', 'son_crossing'],
    km: 520,
    yojanas: 37,
    days: '22–25 días',
    hours: '~130 h de marcha',
    story: 'Conexión principal entre los dos grandes centros del Majjhima Nikāya (98 suttas entre ambos). El Saṅgha solía viajar fuera de la estación de lluvias descansando en bosquecillos y aldeas.'
  },
  {
    id: 'r_savatthi_kuru',
    name: 'Sāvatthī ↔ País de los Kurus (Ruta del Norte)',
    from: 'savatthi',
    to: 'kuru',
    stops: ['sankassa'],
    km: 585,
    yojanas: 42,
    days: '25–28 días',
    hours: '~145 h de marcha',
    story: 'Larga travesía por la gran arteria comercial Uttarāpatha hacia el noroeste, donde el Buda pronunció el Satipaṭṭhāna Sutta (MN 10) y el Āneñjasappāya Sutta (MN 106).'
  },
  {
    id: 'r_last_journey',
    name: 'Rājagaha → Vesālī → Kusinārā (Ruta hacia el Norte)',
    from: 'rajagaha',
    to: 'pava_malla',
    stops: ['nalanda', 'pataligama', 'vesali', 'bhandagama'],
    km: 290,
    yojanas: 21,
    days: '12–14 días',
    hours: '~72 h de marcha',
    story: 'Corredor clásico entre Magadha, la república Vajjī y territorio Malla, cruzando el Ganges en Pāṭaligāma y descansando en Vesālī y Bhaṇḍagāma.'
  },
  {
    id: 'r_savatthi_kapilavatthu',
    name: 'Sāvatthī ↔ Kapilavatthu (Tierra Sakya)',
    from: 'savatthi',
    to: 'kapilavatthu',
    stops: [],
    km: 135,
    yojanas: 10,
    days: '5–6 días',
    hours: '~34 h de marcha',
    story: 'Ruta bordeando las estribaciones del Himalaya (Terai) entre Kosala y el clan natal del Buda; recorrida con frecuencia en dirección a Kapilavatthu y Devadaha.'
  },
  {
    id: 'r_savatthi_kosambi',
    name: 'Sāvatthī ↔ Kosambī',
    from: 'savatthi',
    to: 'kosambi',
    stops: ['saketa', 'prayag_ford'],
    km: 285,
    yojanas: 20,
    days: '12–13 días',
    hours: '~71 h de marcha',
    story: 'Viaje hacia el sur cruzando Sāketa y el Ganges hasta el parque de Ghosita en Kosambī (escenario de MN 48).'
  },
  {
    id: 'r_rajagaha_campa',
    name: 'Rājagaha ↔ Campā (Reino de Aṅga)',
    from: 'rajagaha',
    to: 'campa',
    stops: [],
    km: 195,
    yojanas: 14,
    days: '8–9 días',
    hours: '~48 h de marcha',
    story: 'Camino oriental a lo largo de la ribera del Ganges hasta el estanque de Gaggarā en Campā (MN 51).'
  }
];

const BUDDHA_TOUR = [
  {
    placeId: 'kapilavatthu',
    stage: '1 · Nacimiento y juventud en Sakya',
    summary: 'Tierra natal del príncipe Siddhattha Gotama al pie del Himalaya. Tras su despertar regresó aquí para enseñar a su clan y ordenar a su hijo Rāhula (MN 61, MN 62, MN 147).'
  },
  {
    placeId: 'gaya',
    stage: '2 · Austeridades y Despertar en Uruvelā (Bodh Gayā)',
    summary: 'Junto al río Nerañjarā practicó austeridades extremas, descubrió el Camino Medio y alcanzó el despertar bajo el árbol Bodhi (relatado en MN 26 y MN 36).'
  },
  {
    placeId: 'baranasi',
    stage: '3 · Primer discurso en Isipatana (~11 días a pie desde Gayā)',
    summary: 'Tras caminar ~250 km en solitario, en el Parque de los Ciervos puso en movimiento la Rueda del Dhamma ante los cinco ascetas (MN 26, MN 141).'
  },
  {
    placeId: 'rajagaha',
    stage: '4 · Magadha: Veḷuvana y el Pico del Buitre',
    summary: 'El rey Bimbisāra donó el primer monasterio budista (Veḷuvana). En Rājagaha se pronunciaron 22 discursos clave del Majjhima Nikāya.'
  },
  {
    placeId: 'savatthi',
    stage: '5 · Sāvatthī: 25 retiros en Jetavana (~23 días desde Rājagaha)',
    summary: 'Centro neurálgico del Dhamma: 76 suttas (la mitad de todo el Majjhima Nikāya) nacieron aquí, incluyendo MN 2, MN 9, MN 22, MN 118 y MN 121.'
  },
  {
    placeId: 'kuru',
    stage: '6 · País de los Kurus (~26 días a pie desde Sāvatthī)',
    summary: 'Cerca de la actual Nueva Delhi, ante habitantes reconocidos por su claridad mental, el Buda expuso el célebre Satipaṭṭhāna Sutta (MN 10).'
  },
  {
    placeId: 'vesali',
    stage: '7 · Vesālī: Debates y últimos meses',
    summary: 'República de los Licchavīs y el Gran Bosque (Mahāvana), escenario de debates célebres (MN 35, MN 36) y paradas de camino al norte.'
  },
  {
    placeId: 'pava_malla',
    stage: '8 · Pāvā y Kusinārā: Legado y Parinibbāna',
    summary: 'En territorio Malla el Buda estableció las reglas de armonía del Saṅgha tras su partida (MN 104) y alcanzó el Parinibbāna final en Kusinārā.'
  }
];

const FREE_TILE_LAYERS = {
  voyager: {
    label: 'Calles (CARTO · Gratis)',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attr: '&copy; OpenStreetMap &copy; CARTO'
  },
  osm: {
    label: 'OpenStreetMap (Gratis)',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenStreetMap contributors'
  },
  topo: {
    label: 'Relieve Topográfico (Gratis)',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenStreetMap &copy; OpenTopoMap'
  }
};

// Haversine distance in km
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

// Compute realistic ancient walking estimate between any 2 places
// Method: geodesic distance * 1.22 (road winding factor in Gangetic plain)
// Monastic walking pace: ~22 km/day (~5.5 h walking at 4 km/h, respecting morning alms round + midday rest)
// 1 Pali yojana ≈ 14 km
function computeWalkStats(pA, pB) {
  if (!pA || !pB || pA.id === pB.id) return null;
  const straight = haversineKm(pA.lat, pA.lon, pB.lat, pB.lon);
  const roadKm = Math.round(straight * 1.22);
  const yojanas = Math.max(1, Math.round(roadKm / 14));
  const hours = Math.max(1, Math.round(roadKm / 4));
  const daysMin = Math.max(1, Math.floor(roadKm / 25));
  const daysMax = Math.max(daysMin, Math.ceil(roadKm / 20));
  const daysLabel = daysMin === daysMax ? `${daysMin} ${daysMin === 1 ? 'día' : 'días'}` : `${daysMin}–${daysMax} días`;

  // Find intermediate rest stops close to the corridor between A and B
  const suggestedStops = [];
  for (const st of REST_STOPS) {
    const dAS = haversineKm(pA.lat, pA.lon, st.lat, st.lon);
    const dSB = haversineKm(st.lat, st.lon, pB.lat, pB.lon);
    // If stop adds less than 22% detour and isn't too close to endpoints
    if (dAS > 25 && dSB > 25 && (dAS + dSB) <= straight * 1.22) {
      suggestedStops.push({ ...st, distFromStart: Math.round(dAS * 1.22) });
    }
  }
  suggestedStops.sort((a, b) => a.distFromStart - b.distFromStart);

  return { roadKm, yojanas, hours, daysLabel, daysAvg: Math.round(roadKm / 22), suggestedStops };
}

export default function AtlasView({ places, suttasById, initialPlaceId, onOpenSutta, hasModernIllustration }) {
  const [mode, setMode] = useState('ancient'); // 'ancient' | 'modern_art' | 'satellite'
  const [tileKey, setTileKey] = useState('voyager');
  const [selectedId, setSelectedId] = useState(initialPlaceId || 'savatthi');
  const [selectedStop, setSelectedStop] = useState(null);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showRestStops, setShowRestStops] = useState(true);
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  // Interactive Walking Calculator (From A -> To B)
  const [walkOpen, setWalkOpen] = useState(false);
  const [walkFromId, setWalkFromId] = useState('savatthi');
  const [walkToId, setWalkToId] = useState('rajagaha');

  // Zoom & Pan state for illustrated maps
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const stageRef = useRef(null);

  // Leaflet refs
  const mapDivRef = useRef(null);
  const leafletRef = useRef(null);
  const markersRef = useRef({});
  const overlayLayerRef = useRef(null);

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

  const walkFrom = placesById[walkFromId];
  const walkTo = placesById[walkToId];
  const customWalk = useMemo(() => computeWalkStats(walkFrom, walkTo), [walkFrom, walkTo]);

  useEffect(() => {
    if (initialPlaceId) {
      setSelectedId(initialPlaceId);
      setSelectedStop(null);
      focusPlaceOnCanvas(initialPlaceId, 1.8);
    }
  }, [initialPlaceId]);

  const activePlace = placesById[selectedId] || places[0];

  const clampPan = (nx, ny, z) => {
    if (z <= 1) return { x: 0, y: 0 };
    const maxPct = ((z - 1) / (2 * z)) * 100;
    return {
      x: Math.max(-maxPct, Math.min(maxPct, nx)),
      y: Math.max(-maxPct, Math.min(maxPct, ny))
    };
  };

  const focusPlaceOnCanvas = (pid, targetZoom = 2.0) => {
    const pl = placesById[pid];
    if (!pl) return;
    const z = Math.max(1.2, Math.min(3.5, targetZoom));
    setZoom(z);
    setPan(clampPan(50 - pl.mapX, 50 - pl.mapY, z));
  };

  const handleSelectPlace = (pid, autoZoom = false) => {
    setSelectedStop(null);
    setSelectedId(pid);
    if (autoZoom && mode !== 'satellite') {
      focusPlaceOnCanvas(pid, Math.max(zoom, 1.85));
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom((prev) => {
      const next = Math.max(1.0, Math.min(3.8, +(prev + delta).toFixed(2)));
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
    if (mode !== 'satellite') focusPlaceOnCanvas(pid, 1.9);
  };

  // Resolve SVG points for any historical route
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

  // Custom walk points
  const customWalkPoints = useMemo(() => {
    if (!walkOpen || !walkFrom || !walkTo || !customWalk) return [];
    const pts = [{ x: walkFrom.mapX, y: walkFrom.mapY, lat: walkFrom.lat, lon: walkFrom.lon }];
    for (const st of customWalk.suggestedStops) {
      pts.push({ x: st.mapX, y: st.mapY, lat: st.lat, lon: st.lon });
    }
    pts.push({ x: walkTo.mapX, y: walkTo.mapY, lat: walkTo.lat, lon: walkTo.lon });
    return pts;
  }, [walkOpen, walkFrom, walkTo, customWalk]);

  // Leaflet live GPS map (100% Free OpenStreetMap / CARTO / OpenTopoMap, zero API key!)
  useEffect(() => {
    if (mode !== 'satellite' || !mapDivRef.current) return;

    const map = L.map(mapDivRef.current, { center: [26.2, 82.8], zoom: 6, scrollWheelZoom: true });
    const tileCfg = FREE_TILE_LAYERS[tileKey] || FREE_TILE_LAYERS.voyager;
    L.tileLayer(tileCfg.url, { attribution: tileCfg.attr, maxZoom: 17 }).addTo(map);

    const overlay = L.layerGroup().addTo(map);
    overlayLayerRef.current = overlay;

    // Historical routes on GPS map
    if (showRoutes) {
      HISTORICAL_ROUTES.forEach((rt) => {
        const nodes = getRouteNodes(rt);
        if (nodes.length >= 2) {
          const line = L.polyline(
            nodes.map((n) => [n.lat, n.lon]),
            { color: '#8B4A16', weight: 2.5, dashArray: '6 6', opacity: 0.72 }
          ).addTo(overlay);
          line.bindTooltip(`<strong>${rt.name}</strong><br/>~${rt.km} km · ${rt.days} a pie (${rt.yojanas} yojanas)`, { sticky: true });
        }
      });
    }

    // Active custom walk route highlighted on GPS map
    if (walkOpen && customWalkPoints.length >= 2 && customWalk) {
      const wLine = L.polyline(
        customWalkPoints.map((n) => [n.lat, n.lon]),
        { color: '#1C4E3C', weight: 4.5, opacity: 0.95 }
      ).addTo(overlay);
      wLine.bindTooltip(`<strong>Caminata:</strong> ~${customWalk.roadKm} km · ${customWalk.daysLabel} a pie`, { sticky: true });
    }

    // Rest stops on GPS map
    if (showRestStops) {
      REST_STOPS.forEach((st) => {
        const mk = L.circleMarker([st.lat, st.lon], {
          radius: 5.5,
          color: '#FFFFFF',
          weight: 1.8,
          fillColor: '#2B6E8C',
          fillOpacity: 0.95
        }).addTo(overlay);
        mk.bindTooltip(`<strong>Zona de descanso: ${st.name}</strong><br/>Hoy: ${st.modern}`, { direction: 'top' });
        mk.on('click', () => setSelectedStop(st));
      });
    }

    // 17 Sutta sites
    places.forEach((pl) => {
      const marker = L.circleMarker([pl.lat, pl.lon], {
        radius: pl.id === selectedId ? 10 : 7,
        color: '#FFFFFF',
        weight: 2,
        fillColor: pl.id === selectedId ? '#1C4E3C' : '#8B4A16',
        fillOpacity: 0.94
      }).addTo(map);
      marker.bindTooltip(`<strong>${pl.pali}</strong><br/>Hoy: ${pl.modern} (${pl.suttas.length} suttas)`, { direction: 'top', offset: [0, -8] });
      marker.on('click', () => { setSelectedStop(null); setSelectedId(pl.id); });
      markersRef.current[pl.id] = marker;
    });

    leafletRef.current = map;

    return () => {
      map.remove();
      leafletRef.current = null;
      markersRef.current = {};
      overlayLayerRef.current = null;
    };
  }, [mode, tileKey, showRoutes, showRestStops, walkOpen, walkFromId, walkToId]);

  useEffect(() => {
    if (mode !== 'satellite' || !leafletRef.current || !activePlace) return;
    leafletRef.current.flyTo([activePlace.lat, activePlace.lon], 7, { duration: 0.65 });
    Object.entries(markersRef.current).forEach(([pid, mk]) => {
      const isAct = pid === activePlace.id;
      mk.setStyle({ radius: isAct ? 11 : 7, fillColor: isAct ? '#1C4E3C' : '#8B4A16' });
    });
  }, [selectedId, mode, activePlace]);

  const tourCoords = BUDDHA_TOUR.map((step) => {
    const p = placesById[step.placeId];
    return p ? { x: p.mapX, y: p.mapY } : null;
  }).filter(Boolean);

  const openGoogleMaps = () => {
    const target = selectedStop || activePlace;
    const url = `https://www.google.com/maps/search/?api=1&query=${target.lat},${target.lon}`;
    if (window.theravadaAPI) window.theravadaAPI.openExternal(url);
    else window.open(url, '_blank');
  };

  const bgImage = mode === 'modern_art' && hasModernIllustration
    ? './illustrations/map_modern_india.jpg'
    : './illustrations/map_ancient_india.jpg';

  // Routes touching the currently selected place
  const placeRoutes = HISTORICAL_ROUTES.filter((r) => r.from === activePlace.id || r.to === activePlace.id);

  return (
    <div className="content-scroll">
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header & Mode Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--gold)' }}>
              Geografía Sagrada de Majjhimadesa · Rutas a Pie, Descansos y Mapas Gratuitos
            </div>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 27, margin: '3px 0 0' }}>
              Atlas Histórico y Actual del Majjhima Nikāya
            </h1>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className={`btn ${mode === 'ancient' ? 'btn-primary' : ''}`} onClick={() => setMode('ancient')}>
              <Compass size={14} /> Época del Buda
            </button>
            <button className={`btn ${mode === 'modern_art' ? 'btn-primary' : ''}`} onClick={() => setMode('modern_art')}>
              <Layers size={14} /> Mapa Actual Ilustrado
            </button>
            <button className={`btn ${mode === 'satellite' ? 'btn-primary' : ''}`} onClick={() => setMode('satellite')}>
              <Globe size={14} /> Mapa GPS (Gratis)
            </button>
            <button
              className={`btn ${walkOpen ? 'btn-primary' : ''}`}
              onClick={() => {
                setWalkOpen((w) => !w);
                if (!walkOpen) setTourActive(false);
              }}
            >
              <Footprints size={14} /> Calcular Caminata
            </button>
          </div>
        </div>

        {/* Interactive Walking Distance & Rest Stops Calculator */}
        {walkOpen && (
          <div className="card" style={{ background: 'var(--bg-amber)', borderLeft: '4px solid var(--gold)', marginBottom: 14, padding: '14px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 12.5, color: 'var(--gold)', textTransform: 'uppercase' }}>
                  <Footprints size={14} style={{ verticalAlign: -2, marginRight: 4 }} />
                  Planificador de Caminata Monástica:
                </strong>
                <select
                  value={walkFromId}
                  onChange={(e) => setWalkFromId(e.target.value)}
                  style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elev)', color: 'var(--ink)', fontSize: 12.5 }}
                >
                  {places.map((p) => (
                    <option key={p.id} value={p.id}>Desde: {p.pali.split('(')[0].trim()}</option>
                  ))}
                </select>
                <span style={{ fontWeight: 700 }}>→</span>
                <select
                  value={walkToId}
                  onChange={(e) => setWalkToId(e.target.value)}
                  style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elev)', color: 'var(--ink)', fontSize: 12.5 }}
                >
                  {places.map((p) => (
                    <option key={p.id} value={p.id}>Hasta: {p.pali.split('(')[0].trim()}</option>
                  ))}
                </select>
              </div>
              <button className="btn btn-ghost" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={() => setWalkOpen(false)}>Cerrar</button>
            </div>

            {customWalk ? (
              <div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
                  <span className="badge-mn">Distancia aprox.: ~{customWalk.roadKm} km ({customWalk.yojanas} yojanas)</span>
                  <span className="badge-gold">Tiempo a pie: {customWalk.daysLabel} (~{customWalk.hours} h de marcha)</span>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    Cálculo: distancia geodésica × 1,22 (sinuosidad de caminos gangéticos) a ritmo monástico de 20–25 km/día (~4 km/h con ronda matutina y descanso al mediodía).
                  </span>
                </div>
                {customWalk.suggestedStops.length > 0 ? (
                  <div style={{ fontSize: 12.5 }}>
                    <strong><Tent size={13} style={{ verticalAlign: -2, marginRight: 4, color: '#2B6E8C' }} />Zonas de descanso intermedias en el trayecto:</strong>{' '}
                    {customWalk.suggestedStops.map((st, idx) => (
                      <button
                        key={st.id}
                        className="chip"
                        style={{ marginLeft: 5, marginTop: 4 }}
                        onClick={() => setSelectedStop(st)}
                      >
                        {idx + 1}. {st.name} (~km {st.distFromStart}, día {Math.max(1, Math.round(st.distFromStart / 22))})
                      </button>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: 12.2, color: 'var(--ink-muted)' }}>
                    Tramo directo con paradas de descanso nocturno cada ~22 km en bosquecillos de árboles <em>sāla</em>, parques de mangos y aldeas ribereñas.
                  </div>
                )}
              </div>
            ) : (
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>Elegí dos lugares distintos para calcular días de caminata y paradas de descanso.</div>
            )}
          </div>
        )}

        {/* Guided Tour Banner when active */}
        {tourActive && (
          <div className="card" style={{ background: 'var(--bg-tint)', borderLeft: '4px solid var(--accent)', marginBottom: 14, padding: '12px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 260 }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent)', letterSpacing: 0.7 }}>
                  Recorrido Educativo · Etapa {tourStep + 1} de {BUDDHA_TOUR.length}
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 700, margin: '2px 0 4px' }}>
                  {BUDDHA_TOUR[tourStep].stage}
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                  {BUDDHA_TOUR[tourStep].summary}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn" onClick={() => goTourStep(tourStep - 1)}><ChevronLeft size={14} /> Anterior</button>
                <button className="btn btn-primary" onClick={() => goTourStep(tourStep + 1)}>Siguiente <ChevronRight size={14} /></button>
                <button className="btn btn-ghost" onClick={() => setTourActive(false)}>Cerrar tour</button>
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 20, alignItems: 'start' }}>
          {/* Left: Interactive Map Stage */}
          <div>
            {mode !== 'satellite' ? (
              <div
                ref={stageRef}
                className="ancient-map-stage"
                style={{ cursor: dragging ? 'grabbing' : (zoom > 1 ? 'grab' : 'default'), userSelect: 'none' }}
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                {/* Floating Map Toolbar */}
                <div className="map-toolbar" style={{ flexWrap: 'wrap', maxWidth: '94%' }}>
                  <button className="btn" style={{ padding: '4px 7px' }} onClick={() => setZoom((z) => Math.min(3.8, +(z + 0.4).toFixed(2)))} title="Acercar">
                    <ZoomIn size={14} />
                  </button>
                  <button className="btn" style={{ padding: '4px 7px' }} onClick={() => setZoom((z) => { const n = Math.max(1.0, +(z - 0.4).toFixed(2)); setPan((p) => clampPan(p.x, p.y, n)); return n; })} title="Alejar">
                    <ZoomOut size={14} />
                  </button>
                  <button className="btn" style={{ padding: '4px 7px', fontSize: 11 }} onClick={resetView} title="Restablecer">
                    <RotateCcw size={12} /> {Math.round(zoom * 100)}%
                  </button>
                  <button className={`btn ${showRoutes ? 'btn-primary' : ''}`} style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => setShowRoutes((s) => !s)} title="Mostrar/ocultar caminos y días a pie">
                    <Footprints size={12} /> Rutas
                  </button>
                  <button className={`btn ${showRestStops ? 'btn-primary' : ''}`} style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => setShowRestStops((s) => !s)} title="Mostrar/ocultar zonas de descanso">
                    <Tent size={12} /> Descansos
                  </button>
                  <button className={`btn ${showAllLabels ? 'btn-primary' : ''}`} style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => setShowAllLabels((s) => !s)}>
                    {showAllLabels ? <EyeOff size={12} /> : <Eye size={12} />} Nombres
                  </button>
                  <button
                    className={`btn ${tourActive ? 'btn-primary' : ''}`}
                    style={{ padding: '4px 8px', fontSize: 11 }}
                    onClick={() => {
                      const next = !tourActive;
                      setTourActive(next);
                      if (next) { setWalkOpen(false); goTourStep(0); }
                    }}
                  >
                    <Route size={12} /> Tour
                  </button>
                </div>

                {/* Transformable Inner Canvas */}
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    transform: `scale(${zoom}) translate(${pan.x}%, ${pan.y}%)`,
                    transformOrigin: 'center center',
                    transition: dragging ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)'
                  }}
                >
                  <img src={bgImage} alt="Atlas cartográfico" draggable={false} />

                  {/* SVG Layer: Borders, Historical Walking Routes, Custom Walk Line & Tour Path */}
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                    {mode === 'modern_art' && (
                      <path
                        d="M 28 18 Q 39 27 48 31 Q 58 34 72 37 Q 81 36 88 33"
                        fill="none"
                        stroke="#B83B2A"
                        strokeWidth="0.45"
                        strokeDasharray="1.4 0.9"
                        opacity="0.82"
                      />
                    )}

                    {/* Documented historical walking paths */}
                    {showRoutes && HISTORICAL_ROUTES.map((rt) => {
                      const pts = getRouteNodes(rt);
                      if (pts.length < 2) return null;
                      const isLinked = rt.from === activePlace.id || rt.to === activePlace.id;
                      return (
                        <polyline
                          key={rt.id}
                          points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                          fill="none"
                          stroke={isLinked ? '#8B4A16' : '#7D5A38'}
                          strokeWidth={isLinked ? '0.62' : '0.36'}
                          strokeDasharray="1.1 0.8"
                          opacity={isLinked ? 0.92 : 0.45}
                        />
                      );
                    })}

                    {/* Highlighted custom walk A -> B */}
                    {walkOpen && customWalkPoints.length >= 2 && (
                      <polyline
                        points={customWalkPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                        fill="none"
                        stroke="#1C4E3C"
                        strokeWidth="0.85"
                        opacity="0.95"
                      />
                    )}

                    {/* Guided Tour Path */}
                    {tourActive && tourCoords.length > 1 && (
                      <polyline
                        points={tourCoords.map((c) => `${c.x},${c.y}`).join(' ')}
                        fill="none"
                        stroke="#1C4E3C"
                        strokeWidth="0.65"
                        strokeDasharray="1.3 0.7"
                        opacity="0.9"
                      />
                    )}
                  </svg>

                  {/* Midpoint walking-time pills for active place's historical routes (or custom walk!) */}
                  {showRoutes && !walkOpen && placeRoutes.map((rt) => {
                    const pts = getRouteNodes(rt);
                    if (pts.length < 2) return null;
                    const mid = pts[Math.floor(pts.length / 2)];
                    const prev = pts[Math.max(0, Math.floor(pts.length / 2) - 1)];
                    const lx = (mid.x + prev.x) / 2;
                    const ly = (mid.y + prev.y) / 2;
                    return (
                      <div
                        key={`lbl-${rt.id}`}
                        style={{
                          position: 'absolute', left: `${lx}%`, top: `${ly}%`,
                          transform: `translate(-50%, -50%) scale(${1 / zoom})`,
                          background: 'rgba(139, 74, 22, 0.92)', color: '#FFFDF8',
                          fontSize: 9.2, fontWeight: 700, padding: '1.5px 6px',
                          borderRadius: 10, whiteSpace: 'nowrap', pointerEvents: 'none',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.28)', zIndex: 9
                        }}
                      >
                        👣 {rt.days} · {rt.km} km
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
                        background: '#1C4E3C', color: '#FFF',
                        fontSize: 10.5, fontWeight: 700, padding: '3px 9px',
                        borderRadius: 12, whiteSpace: 'nowrap', pointerEvents: 'none',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.35)', zIndex: 18
                      }}
                    >
                      👣 {customWalk.daysLabel} · ~{customWalk.roadKm} km ({customWalk.yojanas} yojanas)
                    </div>
                  )}

                  {/* Ancient Kingdom Labels */}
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
                        fontSize: 10.5, fontWeight: 700, letterSpacing: 2.3,
                        color: 'rgba(62, 38, 16, 0.72)', pointerEvents: 'none', whiteSpace: 'nowrap'
                      }}
                    >
                      {k.t}
                    </div>
                  ))}

                  {/* Modern Contemporary Reference Anchors */}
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
                          color: '#FFF', fontSize: 8.8, fontWeight: 700, padding: '1.5px 5px',
                          borderRadius: 3, letterSpacing: 0.4, whiteSpace: 'nowrap',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.28)'
                        }}>
                          {ref.kind === 'capital' ? '★ ' : '▪ '}{ref.name}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Intermediate Rest Stop Markers (Blue/Teal diamonds) */}
                  {showRestStops && REST_STOPS.map((st) => {
                    const isSel = selectedStop?.id === st.id;
                    return (
                      <button
                        key={st.id}
                        className="map-pin"
                        style={{
                          left: `${st.mapX}%`,
                          top: `${st.mapY}%`,
                          zIndex: isSel ? 19 : 7,
                          transform: `translate(-50%, -50%) scale(${1 / zoom})`
                        }}
                        onClick={() => setSelectedStop(st)}
                        title={`Zona de descanso: ${st.name} (${st.modern})`}
                      >
                        <span style={{
                          width: 14, height: 14, borderRadius: 4,
                          background: isSel ? '#1C4E3C' : '#2B6E8C',
                          border: '2px solid #FFF',
                          boxShadow: '0 2px 5px rgba(0,0,0,0.4)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#FFF', fontSize: 8.5
                        }}>
                          ⛺
                        </span>
                        {(isSel || showAllLabels || zoom >= 1.85) && (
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
                    const tourIdx = tourActive ? BUDDHA_TOUR.findIndex((t) => t.placeId === pl.id) : -1;
                    const shortAncient = pl.pali.split('(')[0].split(' y ')[0].trim();
                    const shortModern = pl.modern.split(',')[0].split('(')[0].trim();
                    const showLabel = isAct || showAllLabels || zoom >= 1.65 || MAJOR_PLACE_IDS.has(pl.id) || tourIdx >= 0;

                    return (
                      <button
                        key={pl.id}
                        className={`map-pin ${isAct ? 'active' : ''}`}
                        style={{
                          left: `${pl.mapX}%`,
                          top: `${pl.mapY}%`,
                          zIndex: isAct ? 20 : (tourIdx >= 0 ? 12 : 8),
                          transform: `translate(-50%, -50%) scale(${1 / zoom})`
                        }}
                        onClick={() => handleSelectPlace(pl.id, true)}
                        title={`${pl.pali} · Hoy: ${pl.modern} (${pl.suttas.length} suttas)`}
                      >
                        <span className="map-pin-dot" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: '#FFF' }}>
                          {tourIdx >= 0 ? tourIdx + 1 : ''}
                        </span>
                        {showLabel && (
                          <span className="map-pin-label">
                            {mode === 'modern_art' ? `${shortModern} (${shortAncient})` : `${shortAncient}`}
                            <span style={{ opacity: 0.72, marginLeft: 3 }}>·{pl.suttas.length}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Bottom scale & legend */}
                <div style={{
                  position: 'absolute', bottom: 10, left: 12, zIndex: 15,
                  background: 'rgba(252,248,240,0.9)', padding: '3px 9px', borderRadius: 6,
                  fontSize: 10.5, color: '#3E3329', border: '1px solid rgba(139,74,22,0.25)',
                  pointerEvents: 'none'
                }}>
                  ● Ciudad de suttas · ⛺ Zona de descanso · ┄┄ Ruta a pie (~22 km/día) · Rueda = zoom
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>Capa gratuita ($0, sin API key):</span>
                  {Object.entries(FREE_TILE_LAYERS).map(([k, cfg]) => (
                    <button key={k} className={`chip ${tileKey === k ? 'active' : ''}`} onClick={() => setTileKey(k)}>
                      {cfg.label}
                    </button>
                  ))}
                  <button className={`chip ${showRoutes ? 'active' : ''}`} onClick={() => setShowRoutes((s) => !s)}>
                    <Footprints size={11} /> Rutas
                  </button>
                  <button className={`chip ${showRestStops ? 'active' : ''}`} onClick={() => setShowRestStops((s) => !s)}>
                    <Tent size={11} /> Descansos
                  </button>
                </div>
                <div ref={mapDivRef} className="leaflet-container" />
                <div style={{ fontSize: 11.5, color: 'var(--ink-subtle)', marginTop: 7 }}>
                  Mapa GPS real usando OpenStreetMap/CARTO/OpenTopoMap (100% gratuito y sin clave). Hacé clic en cualquier línea o marcador para ver días de caminata.
                </div>
              </div>
            )}

            {/* Quick selector strip of all 17 sites */}
            <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {places.map((pl) => (
                <button
                  key={pl.id}
                  className={`chip ${!selectedStop && pl.id === activePlace.id ? 'active' : ''}`}
                  onClick={() => handleSelectPlace(pl.id, true)}
                >
                  <MapPin size={11} />
                  {pl.pali.split('(')[0].trim()} ({pl.suttas.length})
                </button>
              ))}
            </div>
          </div>

          {/* Right Panel: Rest Stop Detail OR Historical Site Card + Walking Routes */}
          <div className="card" style={{ padding: 20 }}>
            {selectedStop ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className="badge-mn" style={{ background: '#E2F1F7', color: '#1F5A73' }}>
                    <Tent size={12} style={{ verticalAlign: -2, marginRight: 4 }} /> ZONA DE DESCANSO INTERMEDIA
                  </span>
                  <button className="btn btn-ghost" style={{ padding: '2px 7px', fontSize: 11.5 }} onClick={() => setSelectedStop(null)}>
                    Volver a {activePlace.pali.split('(')[0].trim()}
                  </button>
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '6px 0 8px' }}>{selectedStop.name}</h2>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', marginBottom: 10 }}>
                  Ubicación actual: {selectedStop.modern}
                </div>
                <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--ink)', marginBottom: 14 }}>
                  {selectedStop.note}
                </p>
                <div className="card-soft" style={{ fontSize: 12.2, color: 'var(--ink-muted)' }}>
                  <strong>¿Cómo descansaba el Saṅgha en viajes largos?</strong> Caminaban descalzos desde el amanecer, hacían la ronda de alimentos en las aldeas del camino antes del mediodía y descansaban bajo bosquecillos de árboles <em>sāla</em>, parques de mangos donados o salas comunales (<em>santhāgāra</em>), recorriendo unos 20–25 km diarios.
                </div>
                <button className="btn" style={{ marginTop: 8 }} onClick={openGoogleMaps}>
                  Ver ubicación actual en Google Maps <ExternalLink size={12} />
                </button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="badge-gold">{activePlace.kingdom}</span>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-subtle)' }}>
                    {activePlace.lat.toFixed(3)}° N, {activePlace.lon.toFixed(3)}° E
                  </span>
                </div>

                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '6px 0 12px', lineHeight: 1.25 }}>
                  {activePlace.pali}
                </h2>

                <div className="card-soft" style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 4 }}>
                    <Clock size={13} /> En la época del Buda (s. V a. C.)
                  </div>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>{activePlace.era_desc}</p>
                </div>

                <div className="card-soft" style={{ background: 'var(--bg-tint)', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase' }}>
                      <Globe size={13} /> Qué es hoy (referencia actual)
                    </span>
                    <button className="btn" style={{ padding: '3px 8px', fontSize: 11 }} onClick={openGoogleMaps}>
                      Google Maps <ExternalLink size={11} />
                    </button>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 4 }}>{activePlace.modern}</div>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>{activePlace.modern_desc}</p>
                </div>

                {/* Walking routes departing from / arriving at this site */}
                {placeRoutes.length > 0 && (
                  <div className="card-soft" style={{ background: 'var(--bg-amber)', marginBottom: 12 }}>
                    <div style={{ fontSize: 11.2, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 6 }}>
                      <Footprints size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                      Caminatas históricas desde/hacia este sitio
                    </div>
                    {placeRoutes.map((rt) => (
                      <div key={rt.id} style={{ padding: '6px 0', borderBottom: '0.5px solid var(--border)', fontSize: 12.2 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <strong>{rt.name}</strong>
                          <span className="badge-mn" style={{ fontSize: 10.5 }}>{rt.days}</span>
                        </div>
                        <div style={{ color: 'var(--ink-muted)', marginTop: 2 }}>
                          ~{rt.km} km ({rt.yojanas} yojanas · {rt.hours}). {rt.story}
                        </div>
                      </div>
                    ))}
                    <button
                      className="btn"
                      style={{ marginTop: 8, width: '100%', justifyContent: 'center', fontSize: 11.5 }}
                      onClick={() => { setWalkFromId(activePlace.id); setWalkOpen(true); }}
                    >
                      <Navigation size={12} /> Calcular caminata desde aquí a otro lugar
                    </button>
                  </div>
                )}

                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--ink-muted)', marginBottom: 8 }}>
                  <BookOpen size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                  Suttas pronunciados o vinculados ({activePlace.suttas.length})
                </div>
                <div style={{ maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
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
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
