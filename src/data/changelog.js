// Structured release notes shown automatically in the "What's New" pop-up after every update

export function pickChangelogField(obj, baseKey, lang = 'en') {
  if (!obj) return '';
  if (lang === 'pt' && obj[`${baseKey}Pt`]) return obj[`${baseKey}Pt`];
  if (lang === 'zh' && obj[`${baseKey}Zh`]) return obj[`${baseKey}Zh`];
  if (lang === 'es' && obj[`${baseKey}Es`]) return obj[`${baseKey}Es`];
  return obj[`${baseKey}En`] || obj[`${baseKey}Es`] || '';
}

export const CHANGELOG = [
  {
    version: '2.6.0-beta.9',
    date: '2026-12-27',
    headlineEs: 'Subtítulos Calibrados en 4 Idiomas para las Clases de Ven. Bhikkhu Bodhi + Lector Interactivo y Bóveda Protegida',
    headlineEn: '4-Language Calibrated Subtitles for Ven. Bhikkhu Bodhi’s Lectures + Click-to-Seek Transcript & Protected Vault',
    headlinePt: 'Legendas Calibradas em 4 Idiomas para as Aulas de Ven. Bhikkhu Bodhi + Transcrição Interativa e Cofre Protegido',
    headlineZh: '菩提比丘講經影片四語精校字幕（ES・PT・繁體中文・巴利英文）+ 互動逐字稿與加密安全庫',
    items: [
      {
        icon: 'masters',
        titleEs: 'Barra de Subtítulos Calibrados en vivo (ES · PT · 中文 · EN Pāli · Dual) debajo de los videos',
        titleEn: 'Live Synced Calibrated Subtitle Bar (ES · PT · 中文 · EN Pāli · Dual) Under Every Lecture',
        titlePt: 'Barra de Legendas Calibradas ao vivo (ES · PT · 中文 · EN Pāli · Dual) abaixo dos vídeos',
        titleZh: '影片下方即時同步精校字幕列（西語・葡語・繁體中文・巴利校正英文・雙語）',
        descEs: 'Reemplaza la traducción automática imprecisa de YouTube por subtítulos calibrados al estilo y glosario Pāli del Ven. Bhikkhu Bodhi. Incluye transcripción completa con buscador interno: hacé clic en cualquier frase para saltar al segundo exacto del video. Nuevas charlas se cargan solas en vivo sin volver a actualizar la app.',
        descEn: 'Replaces YouTube’s rough auto-captions with doctrinally calibrated subtitles anchored to Ven. Bhikkhu Bodhi’s Pāli terminology. Includes a searchable full-lecture transcript—click any line to jump straight to that moment. Newly processed lectures stream in automatically without requiring an app update.',
        descPt: 'Substitui as legendas automáticas do YouTube por legendas calibradas com o glossário Pāli de Ven. Bhikkhu Bodhi. Inclui transcrição completa com busca: clique em qualquer trecho para ir direto ao segundo exato do vídeo. Novas aulas chegam automaticamente sem precisar reinstalar.',
        descZh: '以符合菩提比丘巴利詞彙與阿含經術語的精校字幕取代 YouTube 不精準的自動翻譯，附可全文搜尋的互動逐字稿——點擊任一句即可跳轉至影片對應秒數，後續新完成的講經字幕會自動線上載入。',
        actionLabelEs: 'Probar en MN 1',
        actionLabelEn: 'Try in MN 1',
        actionLabelPt: 'Testar no MN 1',
        actionLabelZh: '前往中部第 1 經體驗',
        action: { type: 'sutta', mn: 1 }
      },
      {
        icon: 'sparkles',
        titleEs: 'Protección de Contenidos y Datos Privados (Bóveda Cifrada AES-256 + Acceso Protegido)',
        titleEn: 'Content & Data Protection (AES-256 Encrypted Local Vault + Secure Access)',
        titlePt: 'Proteção de Conteúdo e Dados Privados (Cofre Local Criptografado AES-256)',
        titleZh: '經典資料庫與個人筆記安全升級（AES-256 本機加密保護庫）',
        descEs: 'El corpus completo de los 152 suttas en 4 idiomas ahora se guarda en una bóveda cifrada local (más liviana y segura) con caché offline automática y conservación íntegra de tu perfil, subrayados y notas.',
        descEn: 'All 152 suttas across 4 languages are now stored in a compact AES-256 encrypted local vault with seamless offline access while preserving your existing profile, highlights, and margin notes.',
        descPt: 'O corpus completo dos 152 suttas nos 4 idiomas agora fica protegido em um cofre local criptografado AES-256 (mais leve e seguro), preservando integralmente seu perfil, destaques e notas.',
        descZh: '四語全 152 部經典改以輕量安全的 AES-256 本機加密庫儲存，支援離線順暢閱讀並完整保留您原有的個人檔案、畫線與研讀筆記。'
      }
    ]
  },
  {
    version: '2.6.0-beta.8',
    date: '2026-12-27',
    headlineEs: 'Los 4 Idiomas 100 % Completos (152/152 en EN · ES · PT · 繁體中文) + Mejorador de Voz en Clases y Video 16:9',
    headlineEn: 'All 4 Languages 100% Complete (152/152 in EN · ES · PT · 繁體中文) + Lecture Voice Enhancer & 16:9 Video Fix',
    headlinePt: 'Todos os 4 Idiomas 100% Completos (152/152 em EN · ES · PT · 繁體中文) + Melhorador de Voz nas Aulas e Vídeo 16:9',
    headlineZh: '四種語言 100% 完整收錄（EN・ES・PT・繁體中文各全 152 部經）+ 講經音檔人聲增強與 16:9 影音修復',
    items: [
      {
        icon: 'languages',
        titleEs: 'Chino Tradicional (繁體中文) 152/152 suttas completos (3.771/3.771 secciones — 100 % offline)',
        titleEn: 'Traditional Chinese (繁體中文) 152/152 Suttas Complete (3,771/3,771 Sections — 100% Offline)',
        titlePt: 'Chinês Tradicional (繁體中文) 152/152 suttas completos (3.771/3.771 seções — 100% offline)',
        titleZh: '繁體中文全 152 部中部經典（3,771/3,771 段落 — 100% 離線完整收錄）',
        descEs: 'Completados los últimos 55 suttas de Chino Tradicional con nuestro Traductor Calibrado (Pāli raíz + Sánscrito + reglas aspectuales sin conjugación). Ahora los 4 idiomas (Inglés, Español, Portugués y Chino Tradicional) cuentan con los 152 suttas completos offline.',
        descEn: 'All remaining 55 Traditional Chinese suttas are now complete using our Pāli-anchored calibrated engine. English, Spanish, Portuguese, and Traditional Chinese all include the full 152-sutta Majjhima Nikāya 100% offline.',
        descPt: 'Os últimos 55 suttas em Chinês Tradicional foram concluídos com nosso Tradutor Calibrado. Agora todos os 4 idiomas (Inglês, Espanhol, Português e Chinês Tradicional) trazem os 152 suttas completos offline.',
        descZh: '已完成其餘 55 部繁體中文經典的巴利原典校準翻譯。英文、西班牙文、葡萄牙文與繁體中文四語均完整收錄全部 152 部中部經典並支援 100% 離線閱讀與同步畫線。',
        actionLabelEs: 'Abrir Biblioteca (152/152)',
        actionLabelEn: 'Open Library (152/152)',
        actionLabelPt: 'Abrir Biblioteca (152/152)',
        actionLabelZh: '開啟完整經典庫 (152/152)',
        action: { type: 'view', view: 'library' }
      },
      {
        icon: 'masters',
        titleEs: 'Video 16:9 estable, Subtítulos EN (CC) y Mejorador de Voz (EQ + Nivelador + Boost 185 %) en clases MP3',
        titleEn: 'Rock-Solid 16:9 Video, English Captions (CC) & Real-Time Voice Enhancer on MP3 Lectures',
        titlePt: 'Vídeo 16:9 estável, Legendas EN (CC) e Melhorador de Voz (EQ + Nivelador + Boost 185%) nos MP3',
        titleZh: '穩定 16:9 影音播放、英文字幕 (CC) 與菩提寺 MP3 即時人聲清晰增強',
        descEs: 'Corregido el recuadro 16:9 de los videos de Ven. Bhikkhu Bodhi, activados subtítulos CC opcionales y sumado filtro de claridad vocal + compresor nivelador + volumen hasta 185 % para las 121 grabaciones MP3 de Bodhi Monastery.',
        descEn: 'Fixed the 16:9 YouTube lecture container, added toggleable English captions (CC), and introduced a real-time Web Audio Voice Enhancer (vocal EQ + compressor + up to 185% boost) for the 121 Bodhi Monastery MP3 lectures.',
        descPt: 'Corrigido o quadro 16:9 dos vídeos de Ven. Bhikkhu Bodhi, adicionadas legendas CC e incluído Melhorador de Voz em tempo real (EQ vocal + nivelador + boost até 185%) para os 121 áudios MP3 de Bodhi Monastery.',
        descZh: '修復菩提比丘講經 16:9 影片顯示、新增可切換英文字幕 (CC)，並為 121 集菩提寺 MP3 音檔加入即時人聲清晰濾波與最高 185% 音量增強。'
      },
      {
        icon: 'highlighter',
        titleEs: 'Subrayados en la nube en los 4 idiomas (EN · ES · PT · 中文) y perfil único sin contraseña mejorado',
        titleEn: 'Cloud Highlights in All 4 Languages (EN · ES · PT · 中文) & Improved Passwordless Profile',
        titlePt: 'Destaques na nuvem nos 4 idiomas (EN · ES · PT · 中文) e perfil sem senha aprimorado',
        titleZh: '四語畫線雲端同步（EN・ES・PT・繁體中文）與免密碼個人檔案最佳化',
        descEs: 'Tus subrayados y notas en Portugués y Chino ahora también se guardan en Firebase junto a Inglés y Español, y cada instalación actualizada asegura su perfil personal único sin contraseña.',
        descEn: 'Highlights and margin notes in Portuguese and Chinese now sync to Firebase alongside English and Spanish, with improved passwordless profile registration and visual polish.',
        descPt: 'Seus destaques e notas em Português e Chinês agora também sincronizam na nuvem junto com Inglês e Espanhol, com cadastro sem senha aprimorado.',
        descZh: '葡萄牙文與繁體中文的畫線與眉批現已與英文、西班牙文同步備份至 Firebase 雲端，並修正首次歡迎視窗排版。',
        actionLabelEs: 'Abrir Mi Estudio',
        actionLabelEn: 'Open My Study',
        actionLabelPt: 'Abrir Meu Estudo',
        actionLabelZh: '開啟我的研讀',
        action: { type: 'view', view: 'study' }
      }
    ]
  },
  {
    version: '2.6.0-beta.7',
    date: '2026-12-26',
    headlineEs: 'Inicio Automático en el Idioma de tu Computadora + Pop-ups de Bienvenida y Novedades en 4 Idiomas',
    headlineEn: 'Automatic Computer Language Detection + 4-Language Welcome & What’s New Pop-ups',
    headlinePt: 'Detecção Automática do Idioma do Computador + Pop-ups de Boas-vindas e Novidades em 4 Idiomas',
    headlineZh: '自動偵測電腦系統語言 + 四語歡迎與更新亮點彈窗（EN・ES・PT・繁體中文）',
    items: [
      {
        icon: 'languages',
        titleEs: 'Detección automática del idioma del sistema operativo (EN · ES · PT · 中文)',
        titleEn: 'Automatic OS Language Detection (EN · ES · PT · 中文)',
        titlePt: 'Detecção automática do idioma do sistema operacional (EN · ES · PT · 中文)',
        titleZh: '自動偵測作業系統預設語言（EN・ES・PT・繁體中文）',
        descEs: 'Al abrir la app por primera vez (o tras actualizar si no habías cambiado el idioma manualmente), elige automáticamente el idioma configurado en tu Mac o PC (Inglés por defecto para otros idiomas).',
        descEn: 'On launch, the app automatically matches your computer’s OS language (English, Spanish, Portuguese, or Traditional Chinese — defaulting to English for other locales), while remembering any manual switch.',
        descPt: 'Ao abrir o app, ele detecta automaticamente o idioma do seu computador (Português, Espanhol, Inglês ou Chinês Tradicional), preservando qualquer escolha manual.',
        descZh: '啟動時自動偵測您的電腦作業系統語言（英文、西班牙文、葡萄牙文或繁體中文，其他語系預設英文），並保留您日後手動切換的偏好。'
      },
      {
        icon: 'sparkles',
        titleEs: 'Pop-ups de Novedades y Bienvenida en los 4 idiomas con selector rápido',
        titleEn: 'What’s New & First-Launch Onboarding Pop-ups in All 4 Languages',
        titlePt: 'Pop-ups de Novidades e Boas-vindas nos 4 idiomas com seletor rápido',
        titleZh: '歡迎介面與版本更新彈窗全面支援四語與即時切換',
        descEs: 'Tanto el resumen de novedades tras actualizar como la creación de perfil inicial se muestran en EN, ES, PT o 中文, con selector rápido integrado en la cabecera.',
        descEn: 'Both the post-update What’s New summary and the passwordless profile onboarding modal display natively in EN, ES, PT, or 中文 with an inline language switcher.',
        descPt: 'Tanto o resumo de novidades quanto a tela inicial de perfil aparecem nativamente em EN, ES, PT ou 中文 com seletor integrado no topo.',
        descZh: '版本更新亮點與首次免密碼個人檔案設定彈窗皆原生支援四語顯示，並於標題列提供即時語言切換按鈕。'
      },
      {
        icon: 'masters',
        titleEs: 'Incluye todo v2.6.0-beta.6: 4 Idiomas Offline, Traductor Calibrado, Audio 4 Idiomas y 344 Videos de Ven. Bhikkhu Bodhi',
        titleEn: 'Includes all v2.6.0-beta.6 upgrades: 4 Offline Languages, Calibrated Translator, 4-Language Audio & 344 Ven. Bhikkhu Bodhi Lectures',
        titlePt: 'Inclui tudo da v2.6.0-beta.6: 4 Idiomas Offline, Tradutor Calibrado, Áudio 4 Idiomas e 344 Vídeos de Ven. Bhikkhu Bodhi',
        titleZh: '完整包含 v2.6.0-beta.6：四語離線經典、校準巴利翻譯引擎、四語神經語音與 344 部菩提比丘講經影音',
        descEs: '152/152 suttas en Inglés, Español y Portugués, 96/152 en Chino Tradicional (los últimos 55 llegarán solos por OTA), Glosario de 618 términos, audio neural en los 4 idiomas y menú de selección 100% offline.',
        descEn: '152/152 suttas in English, Spanish, and Portuguese, 96/152 in Traditional Chinese (final 55 arriving via OTA), 618-term glossary, 4-language neural audio, and 100% offline selection toolbar.',
        descPt: '152/152 suttas em Inglês, Espanhol e Português, 96/152 em Chinês Tradicional (últimos 55 chegando via OTA), Glossário de 618 termos, áudio neural nos 4 idiomas e barra de seleção 100% offline.',
        descZh: '英、西、葡文全 152 部經與繁體中文 96/152 部經（其餘 55 部將透過 OTA 更新）、618 詞條巴利詞典、四語神經語音與 100% 離線選字研讀工具。',
        actionLabelEs: 'Abrir Biblioteca',
        actionLabelEn: 'Open Library',
        actionLabelPt: 'Abrir Biblioteca',
        actionLabelZh: '開啟完整經典庫',
        action: { type: 'view', view: 'library' }
      }
    ]
  },
  {
    version: '2.6.0-beta.6',
    date: '2026-12-26',
    headlineEs: '4 Idiomas Offline (EN · ES · PT · 中文), Clases de Ven. Bhikkhu Bodhi, Traductor Calibrado y Audio Multilingüe',
    headlineEn: '4 Offline Languages (EN · ES · PT · 中文), Ven. Bhikkhu Bodhi Lectures, Calibrated Translator & Multilingual Audio',
    headlinePt: '4 Idiomas Offline (EN · ES · PT · 中文), Aulas de Ven. Bhikkhu Bodhi, Tradutor Calibrado e Áudio Multilíngue',
    headlineZh: '四語離線版（EN・ES・PT・繁體中文）、菩提比丘講經連結、校準翻譯引擎與四語神經語音朗讀',
    items: [
      {
        icon: 'languages',
        titleEs: '4 Idiomas Nativos Offline (English base · Español · Português 152/152 · 繁體中文 96/152)',
        titleEn: '4 Native Offline Languages (English Base · Spanish · Portuguese 152/152 · Traditional Chinese 96/152)',
        titlePt: '4 Idiomas Nativos Offline (Inglês · Espanhol · Português 152/152 · Chinês Tradicional 96/152)',
        titleZh: '四種原生離線語言（英文・西班牙文・葡萄牙文 152/152・繁體中文 96/152）',
        descEs: 'Cambiá toda la interfaz y la lectura entre Inglés, Español, Portugués (152 suttas completos) y Chino Tradicional (MN 1–96 + MN 121; los 55 restantes llegarán solos por OTA), con títulos traducidos y alineación 1-a-1 con el Pāli raíz.',
        descEn: 'Switch the full interface and reading mode across English, Spanish, Portuguese (all 152 suttas), and Traditional Chinese (96 suttas + 55 arriving automatically via OTA), aligned 1-to-1 with the Pāli root text.',
        descPt: 'Alterne toda a interface e leitura entre Inglês, Espanhol, Português (152 suttas completos) e Chinês Tradicional (96 suttas + 55 chegando automaticamente via OTA), com títulos traduzidos e alinhamento 1-para-1 com o Pāli raiz.',
        descZh: '可於英文、西班牙文、葡萄牙文（全 152 部經）與繁體中文（已收錄 96 部經，其餘 55 部將透過 OTA 自動更新）間自由切換介面與閱讀，並與巴利原文一對一對齊。',
        actionLabelEs: 'Abrir Biblioteca',
        actionLabelEn: 'Open Library',
        actionLabelPt: 'Abrir Biblioteca',
        actionLabelZh: '開啟完整經典庫',
        action: { type: 'view', view: 'library' }
      },
      {
        icon: 'sparkles',
        titleEs: 'Traductor Local Calibrado (15 idiomas · 36 Traductores · 134 Obras · 203 Términos Pāli↔Sánscrito)',
        titleEn: 'Doctrinally Calibrated Translation Engine (15 Languages · 36 Translators · 134 Works · 203 Pāli↔Sanskrit Terms)',
        titlePt: 'Tradutor Local Calibrado (15 idiomas · 36 Tradutores · 134 Obras · 203 Termos Pāli↔Sânscrito)',
        titleZh: '教義校準巴利翻譯引擎（15 種語言・36 位譯者・134 部文獻・203 個巴利↔梵文術語）',
        descEs: 'Traducí suttas enteros o párrafo a párrafo con Pāli raíz, equivalencias Pāli↔Sánscrito, 13 perfiles culturales (incluidas lenguas sin conjugación verbal como chino) y Laboratorio comparador con auditor doctrinal.',
        descEn: 'Translate full suttas or paragraph-by-paragraph anchored on Pāli root, Pāli↔Sanskrit cognates, 13 cultural/grammatical profiles, and a 3-column Translation Lab with automated doctrinal auditing.',
        descPt: 'Traduza suttas inteiros ou parágrafo por parágrafo ancorado no Pāli raiz, equivalências Pāli↔Sânscrito, 13 perfis culturais/gramaticais e Laboratório comparador com auditor doutrinário.',
        descZh: '以巴利原典為主軸，結合巴利↔梵文對應、13 種語法文化配置（含漢語無動詞變位規則）及三欄式教義審核實驗室，支援全經或逐段翻譯對照。',
        actionLabelEs: 'Abrir Laboratorio',
        actionLabelEn: 'Open Translation Lab',
        actionLabelPt: 'Abrir Laboratório',
        actionLabelZh: '開啟翻譯實驗室',
        action: { type: 'view', view: 'translate' }
      },
      {
        icon: 'masters',
        titleEs: '344 Videos BAUS Chuang Yen + 121 Audios MP3 de Ven. Bhikkhu Bodhi (1.286 timestamps inline)',
        titleEn: '344 BAUS Chuang Yen Videos + 121 Bodhi Monastery MP3s by Ven. Bhikkhu Bodhi (1,286 Inline Timestamps)',
        titlePt: '344 Vídeos BAUS Chuang Yen + 121 Áudios MP3 de Ven. Bhikkhu Bodhi (1.286 marcas inline)',
        titleZh: '菩提比丘莊嚴寺 344 部影音 + 菩提寺 121 集音檔（1,286 處段落時間軸）',
        descEs: 'Reproductor pop-up integrado y marcas clicables directamente sobre cada párrafo para escuchar la explicación exacta de Ven. Bhikkhu Bodhi en 108 suttas.',
        descEn: 'Integrated pop-up player and clickable inline paragraph timestamps linking straight to Ven. Bhikkhu Bodhi’s exact explanation across 108 suttas.',
        descPt: 'Reprodutor pop-up integrado e marcadores clicáveis direto em cada parágrafo para ouvir a explicação exata de Ven. Bhikkhu Bodhi em 108 suttas.',
        descZh: '內建彈出式播放器與段落時間軸標記，點擊即可在 108 部經中直接跳至菩提比丘講解該段落的確切分鐘。'
      },
      {
        icon: 'highlighter',
        titleEs: 'Audio Neural en los 4 Idiomas + Menú de Selección 100% Offline (Diccionario · Explicar · Traducir)',
        titleEn: 'Multilingual Neural Audio (EN/ES/PT/中文) + 100% Offline Selection Study Toolbar',
        titlePt: 'Áudio Neural nos 4 Idiomas + Menu de Seleção 100% Offline (Dicionário · Explicar · Traduzir)',
        titleZh: '四語神經語音朗讀（EN/ES/PT/中文）+ 100% 離線選字研讀工具列',
        descEs: 'Escuchá cualquier sutta en Inglés, Español, Portugués o Chino Tradicional con voces neurales nativas. Además, al seleccionar cualquier texto podés consultar Diccionario, Explicar o Traducir sin depender de IA.',
        descEn: 'Listen to suttas in English, Spanish, Portuguese, or Traditional Chinese with native neural voices, plus an offline-first selection pop-up (Dictionary · Explain · Translate).',
        descPt: 'Ouça qualquer sutta em Inglês, Espanhol, Português ou Chinês Tradicional com vozes neurais nativas, além da barra de seleção offline (Dicionário · Explicar · Traduzir).',
        descZh: '支援以英文、西班牙文、葡萄牙文與繁體中文原生神經語音朗讀經文；選取任意文句即可離線查詢詞典、註釋解說或平行譯文。'
      },
      {
        icon: 'database',
        titleEs: 'Glosario Pāli Enriquecido (618 términos), Paneles tipo Botonera y Manual Completo',
        titleEn: 'Enriched Pāli Glossary (618 Terms), Slim Icon-Rail Panels & Complete Manual',
        titlePt: 'Glossário Pāli Enriquecido (618 termos), Painéis Recolhíveis e Manual Completo',
        titleZh: '擴充巴利詞典（618 詞條）、可收合精簡側欄與完整說明手冊',
        descEs: 'Glosario depurado con 248 fichas en 7 idiomas + Sánscrito y 600 citas del MN, paneles izquierdos minimizables para máxima lectura en cualquier monitor y Manual Completo con explorador de las 36 fuentes y 134 obras.',
        descEn: 'Cleaned 618-term glossary with 248 7-language + Sanskrit entries, collapsible slim icon-rail panels for any screen size, and a Complete Manual with full source explorer.',
        descPt: 'Glossário revisado com 248 fichas em 7 idiomas + Sânscrito e 600 citações do MN, painéis laterais recolhíveis para qualquer tela e Manual Completo com explorador das 36 fontes e 134 obras.',
        descZh: '精校 618 個巴利詞條（含 248 條七語與梵文對照及 600 處中部經證）、可收合側欄以適配各式螢幕，並內建 36 位譯者與 134 部文獻完整瀏覽器。',
        actionLabelEs: 'Ver Glosario (618)',
        actionLabelEn: 'Open Glossary (618)',
        actionLabelPt: 'Abrir Glossário (618)',
        actionLabelZh: '開啟巴利詞典 (618)',
        action: { type: 'view', view: 'glossary' }
      }
    ]
  },
  {
    version: '2.6.0-beta.5',
    date: '2026-12-25',
    headlineEs: 'Tu Espacio Personal por Usuario (sin contraseña) + Edición Bilingüe y Atlas HD',
    headlineEn: 'Private User Profile (No Password Needed) + Bilingual Edition & HD Atlas',
    items: [
      {
        icon: 'notebook',
        titleEs: 'Usuario personal sin contraseña — solo vos ves tus notas y subrayados',
        titleEn: 'Passwordless Personal Profile — Private Highlights, Notes & Bookmarks',
        descEs: 'Elegís tu nombre una sola vez y la app lo recuerda siempre. Todas tus notas, subrayados y marcadores quedan aislados y privados bajo tu usuario (con opción de vincular correo si cambiás de computadora).',
        descEn: 'Pick your name once and it is remembered automatically. Every highlight, margin note, and bookmark stays strictly private to your profile.',
        actionLabelEs: 'Ver Mi Estudio',
        actionLabelEn: 'Open My Study',
        action: { type: 'view', view: 'study' }
      },
      {
        icon: 'languages',
        titleEs: 'Edición Bilingüe 100% Auténtica (ES | EN | Paralelo + Pāli)',
        titleEn: '100% Authentic Bilingual Edition (ES | EN | Parallel + Pāli)',
        descEs: 'Los 152 suttas y 19 capítulos en Español e Inglés canónico de Ven. Bhikkhu Sujato (CC0 offline), vista paralela con texto raíz Pāli, buscador en inglés/Pāli y 4 voces neuronales en inglés.',
        descEn: 'All 152 suttas and 19 chapters in Spanish and canonical English by Ven. Bhikkhu Sujato (CC0 offline), side-by-side Parallel + Root Pāli view, EN/Pāli search, and 4 English neural voices.',
        actionLabelEs: 'Abrir Biblioteca',
        actionLabelEn: 'Open Library',
        action: { type: 'view', view: 'library' }
      },
      {
        icon: 'masters',
        titleEs: 'Diccionario Pāli en vivo y Referencias de Maestros («Traducir · Maestros»)',
        titleEn: 'Live Pāli Dictionary & Theravāda Masters References',
        descEs: 'Consulta en vivo al diccionario Pāli (PTS/DPD) más enlaces directos por sutta a Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu y SuttaCentral.',
        descEn: 'Live Pāli Dictionary lookup (PTS/DPD) plus direct sutta references to Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu, and SuttaCentral.'
      },
      {
        icon: 'highlighter',
        titleEs: 'Tu Libro Propio: Subrayado en 4 colores, Notas al margen y Señaladores',
        titleEn: 'Your Personal Book: 4-Color Highlights, Margin Notes & Bookmarks',
        descEs: 'Seleccioná cualquier palabra o frase para subrayar (Dorado, Verde, Terracota o Celeste), dejá notas personales pegadas al párrafo y marcá párrafos clave como en tu propio ejemplar.',
        descEn: 'Select any word or phrase to highlight in 4 colors, attach personal margin notes directly to paragraphs, and bookmark key passages like your own physical copy.'
      },
      {
        icon: 'map',
        titleEs: 'Atlas Histórico-Antropológico en Relieve HD (Físico Fértil y Satélite)',
        titleEn: 'HD Historical & Anthropological Atlas (Fertile Relief & Satellite)',
        descEs: 'Relieve fértil HD sin pixelación, rutas proporcionales a cualquier zoom, 12 Reinos y Repúblicas con fichas históricas y antropológicas, 11 ríos canónicos, 12 Monumentos arqueológicos (☸) y nueva lámina grabada offline.',
        descEn: 'Razor-sharp fertile relief maps, proportional routes at any zoom, 12 Kingdoms & Republics with historical/anthropological cards, 11 canonical rivers, 12 archaeological monuments (☸), and a new engraved offline map.',
        actionLabelEs: 'Explorar Atlas HD',
        actionLabelEn: 'Explore HD Atlas',
        action: { type: 'view', view: 'atlas' }
      },
      {
        icon: 'sparkles',
        titleEs: 'Inicio renovado con Widgets movibles y lectura reciente',
        titleEn: 'Redesigned Home Hub with Reorderable Widgets & Recent Reading',
        descEs: 'Sutta Ilustrado del Día, bloque «Continuar tu lectura», recorrido sugerido, galería de obras pintadas y modo «Ordenar widgets» para arrastrar, subir/bajar u ocultar bloques a gusto.',
        descEn: 'Illustrated Sutta of the Day, «Continue Reading» strip, starter path, painted gallery, and «Customize Home» mode to drag, reorder, or hide any widget.',
        actionLabelEs: 'Ir al Inicio',
        actionLabelEn: 'Go to Home',
        action: { type: 'view', view: 'home' }
      },
      {
        icon: 'database',
        titleEs: 'Nueva sección «Información y Guía (i)» y Buscador con (i) por Eje',
        titleEn: 'New «Info & Usage Guide (i)» & Guided Search with Axis Info',
        descEs: 'Explicación clara de cada sección y fuente, botón (i) en los 9 Ejes, 26 conceptos organizados en 4 categorías siempre desplegables y botón × para limpiar rápido.',
        descEn: 'Clear section guide, Info (i) button on all 9 Axes, 26 grouped concepts always toggleable, and quick clear × button.',
        actionLabelEs: 'Abrir Guía (i)',
        actionLabelEn: 'Open Guide (i)',
        action: { type: 'view', view: 'info' }
      }
    ]
  },
  {
    version: '2.6.0-beta.4',
    date: '2026-12-25',
    headlineEs: 'Edición Bilingüe Auténtica, Tu Libro Propio, Atlas Histórico HD e Inicio con Widgets',
    headlineEn: 'Authentic Bilingual Edition, Personal Annotated Book, HD Historical Atlas & Customizable Home',
    items: [
      {
        icon: 'languages',
        titleEs: 'Edición Bilingüe 100% Auténtica (ES | EN | Paralelo + Pāli)',
        titleEn: '100% Authentic Bilingual Edition (ES | EN | Parallel + Pāli)',
        descEs: 'Los 152 suttas y 19 capítulos en Español e Inglés canónico de Ven. Bhikkhu Sujato (CC0 offline), vista paralela con texto raíz Pāli, buscador en inglés/Pāli y 4 voces neuronales en inglés.',
        descEn: 'All 152 suttas and 19 chapters in Spanish and canonical English by Ven. Bhikkhu Sujato (CC0 offline), side-by-side Parallel + Root Pāli view, EN/Pāli search, and 4 English neural voices.',
        actionLabelEs: 'Abrir Biblioteca',
        actionLabelEn: 'Open Library',
        action: { type: 'view', view: 'library' }
      },
      {
        icon: 'masters',
        titleEs: 'Diccionario Pāli en vivo y Referencias de Maestros («Traducir · Maestros»)',
        titleEn: 'Live Pāli Dictionary & Theravāda Masters References',
        descEs: 'Consulta en vivo al diccionario Pāli (PTS/DPD) más enlaces directos por sutta a Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu y SuttaCentral.',
        descEn: 'Live Pāli Dictionary lookup (PTS/DPD) plus direct sutta references to Ven. Bhikkhu Bodhi, Ven. Bhikkhu Nandisena, Ṭhānissaro Bhikkhu, and SuttaCentral.'
      },
      {
        icon: 'highlighter',
        titleEs: 'Tu Libro Propio: Subrayado en 4 colores, Notas al margen y Señaladores',
        titleEn: 'Your Personal Book: 4-Color Highlights, Margin Notes & Bookmarks',
        descEs: 'Seleccioná cualquier palabra o frase para subrayar (Dorado, Verde, Terracota o Celeste), dejá notas personales pegadas al párrafo y marcá párrafos clave como en tu propio ejemplar.',
        descEn: 'Select any word or phrase to highlight in 4 colors, attach personal margin notes directly to paragraphs, and bookmark key passages like your own physical copy.'
      },
      {
        icon: 'notebook',
        titleEs: 'Cuaderno «Mi Estudio» con retorno directo y exportación (.md)',
        titleEn: '«My Study» Notebook with Instant Jump & Export (.md)',
        descEs: 'Nueva pestaña de Subrayados con filtro por color, botón «Volver al pasaje» con destello visual, sincronización en Firebase y descarga de todo tu cuaderno en Markdown.',
        descEn: 'New Highlights tab with color filters, one-click «Go to passage» jump with visual flash, Firebase sync, and full Markdown notebook export.',
        actionLabelEs: 'Abrir Mi Estudio',
        actionLabelEn: 'Open My Study',
        action: { type: 'view', view: 'study' }
      },
      {
        icon: 'map',
        titleEs: 'Atlas Histórico-Antropológico en Relieve HD (Físico Fértil y Satélite)',
        titleEn: 'HD Historical & Anthropological Atlas (Fertile Relief & Satellite)',
        descEs: 'Relieve fértil HD sin pixelación, rutas proporcionales a cualquier zoom, 12 Reinos y Repúblicas con fichas históricas y antropológicas, 11 ríos canónicos, 12 Monumentos arqueológicos (☸) y nueva lámina grabada offline.',
        descEn: 'Razor-sharp fertile relief maps, proportional routes at any zoom, 12 Kingdoms & Republics with historical/anthropological cards, 11 canonical rivers, 12 archaeological monuments (☸), and a new engraved offline map.',
        actionLabelEs: 'Explorar Atlas HD',
        actionLabelEn: 'Explore HD Atlas',
        action: { type: 'view', view: 'atlas' }
      },
      {
        icon: 'sparkles',
        titleEs: 'Inicio renovado con Widgets movibles y lectura reciente',
        titleEn: 'Redesigned Home Hub with Reorderable Widgets & Recent Reading',
        descEs: 'Sutta Ilustrado del Día, bloque «Continuar tu lectura», recorrido sugerido, galería de obras pintadas y modo «Ordenar widgets» para arrastrar, subir/bajar u ocultar bloques a gusto.',
        descEn: 'Illustrated Sutta of the Day, «Continue Reading» strip, starter path, painted gallery, and «Customize Home» mode to drag, reorder, or hide any widget.',
        actionLabelEs: 'Ir al Inicio',
        actionLabelEn: 'Go to Home',
        action: { type: 'view', view: 'home' }
      },
      {
        icon: 'database',
        titleEs: 'Nueva sección «Información y Guía (i)»',
        titleEn: 'New «Info & Usage Guide (i)» Section',
        descEs: 'Explicación clara de cómo funciona cada sección, cómo aprovechar el buscador y de dónde provienen los textos, traducciones y cálculos.',
        descEn: 'Clear guide explaining every section, smart search tips, and the exact canonical sources behind every text, translation, and calculation.',
        actionLabelEs: 'Abrir Guía (i)',
        actionLabelEn: 'Open Guide (i)',
        action: { type: 'view', view: 'info' }
      },
      {
        icon: 'update',
        titleEs: 'Buscador Guiado mejorado (i por Eje + 26 Conceptos + borrado rápido ×)',
        titleEn: 'Upgraded Guided Search (Axis Info i + 26 Concepts + Quick Clear ×)',
        descEs: 'Botón (i) en cada uno de los 9 Ejes explicando su propósito, resultados inmediatos al filtrar por Eje, 26 conceptos organizados en 4 grupos siempre desplegables y botón × para limpiar rápido.',
        descEn: 'Info (i) button on all 9 Axes, instant sutta listing when filtering by Axis, 26 concepts grouped in 4 categories always toggleable, and quick clear × button.',
        actionLabelEs: 'Probar Buscador',
        actionLabelEn: 'Try Search',
        action: { type: 'view', view: 'search' }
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
