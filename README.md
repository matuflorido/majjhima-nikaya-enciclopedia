# Majjhima Nikāya — Enciclopedia Theravāda (Beta)

Aplicación de escritorio interactiva (**macOS** y **Windows**) para estudiar los **152 discursos de extensión media del Buda** (*Majjhima Nikāya*, Sutta Piṭaka) con herramientas de investigación doctrinal Theravāda, atlas histórico/actual con rutas a pie, galería ilustrada y lectura en voz alta.

> **Estado actual:** `v2.2.0-beta.1` (Pre-release Beta)

## Funcionalidades principales

- **Biblioteca Completa (152 Suttas · 3.545 párrafos):** navegable por **9 Ejes Temáticos**, por **Orden Canónico (MN 1–152)** o por **Ubicación Geográfica**.
- **Enciclopedia por Temas (19 Capítulos · 488 pasajes íntegros):** bloques textuales depurados (*Exposiciones centrales `★`* y *Pasajes complementarios*) con referencia exacta `MN X.§Y`.
- **Buscador Temático Profundo:** búsqueda instantánea por párrafos o por suttas, tolerante a acentos y diacríticos pāli, con expansión semántica (*suññatā ↔ vacuidad*, *anicca ↔ impermanencia ↔ transitoriedad*, *origen dependiente*, *bases sensoriales*).
- **Inspector Erudito Theravāda (por párrafo o frase seleccionada):**
  - **1.422 notas eruditas offline** de Bhikkhu Bodhi, Bhikkhu Ñāṇamoli y los Comentarios clásicos (*MA* de Buddhaghosa, *MṬ*).
  - **Texto Pāli *Mahāsaṅgīti* + Bhikkhu Sujato + notas críticas + paralelos antiguos** en vivo vía API oficial de **SuttaCentral**.
  - **Ṭhānissaro Bhikkhu (*Dhammatalks.org*)** en vivo + accesos verificados a **Access to Insight** y **BPS**.
  - **Glosario Pāli–Español (580 términos)** detectado automáticamente por párrafo.
- **Atlas Interactivo Histórico y Actual (sin API paga · \$0):**
  - **Época del Buda (s. V a. C.)** con zoom, arrastre, Tour Guiado de 8 etapas, **7 rutas documentadas a pie** (km, *yojanas* y días a ritmo monástico de ~22 km/día) y **6 zonas históricas de descanso**.
  - **Mapa Actual Ilustrado** con referencias modernas (*Nueva Delhi, Katmandú, Lucknow, Patna, Varanasi, frontera India–Nepal*).
  - **Mapa GPS gratuito** con Leaflet (CARTO Voyager, OpenStreetMap y OpenTopoMap) + calculadora interactiva **«Caminar de A → B»**.
- **Galería de 12 Ilustraciones Pintadas** (acuarela y tinta sepia) vinculadas a los suttas y capítulos clave.
- **Lector de Voz Integrado:**
  - **Voces Neurales en español gratuitas e ilimitadas** (Argentina, España, México y Colombia) con caché local.
  - **Voz del sistema (100% offline)** en macOS y Windows.
  - **ElevenLabs opcional** (con tu propia API key, visor de créditos restantes y selector de tus voces propias).

## Descarga e instalación (Beta)

En la sección **Releases** de GitHub:
- **macOS (Apple Silicon):** descargá `Majjhima Nikaya Enciclopedia-2.2.0-beta.1-mac-arm64.dmg` y arrastrá la app a `Aplicaciones`.
- **Windows (64-bit):** descargá `Majjhima Nikaya Enciclopedia-2.2.0-beta.1-win-x64.exe` y ejecutá el instalador.

## Desarrollo local y compilación

```bash
npm install
npm run dev       # Modo desarrollo web
npm run dist:mac  # Genera instalador macOS (.dmg)
npm run dist:win  # Genera instalador Windows (.exe)
```

## Publicar una nueva Release Beta en GitHub

```bash
git tag v2.2.0-beta.1
git push origin main --tags
```

GitHub Actions compilará automáticamente el `.dmg` (macOS) y el `.exe` (Windows) y publicará la pre-release etiquetada como **Beta**.

## Fuentes y créditos

- Texto base en español: *Majjhima Nikāya. Los discursos de extensión media del Buda* (Pariyatti Press, trad. Miguel A. Romero sobre Bhikkhu Ñāṇamoli y Bhikkhu Bodhi).
- Consultas en vivo: [SuttaCentral.net](https://suttacentral.net), [Dhammatalks.org](https://www.dhammatalks.org) y [Access to Insight](https://www.accesstoinsight.org).
