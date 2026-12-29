import type { MangaCardRecord } from './mangaCards.ts';

/**
 * CRONOCOMIC MANGA — EXPANSIÓN TEMPORAL DE 25 CARTAS (STAGING AISLADO · NO ACTIVO)
 *
 * REGLAS DE AISLAMIENTO, CRONOLOGÍA Y PROTECCIÓN:
 * - Contiene EXCLUSIVAMENTE los 25 acontecimientos históricos/temporales aprobados.
 * - Permanece totalmente aislado del mazo activo congelado de 72 cartas (`server/data/mangaCards.ts`,
 *   `server/data/catalogRegistry.ts`), del catálogo candidato integrado de 100 cartas
 *   (`server/data/mangaCardsExpansion28.ts`, `server/data/mangaCardsCandidate100.ts`) y del
 *   Bloque 1.0 de 18 cartas normales (`mangaExpansionBlock1Dated15.ts`, `mangaExpansionBlock1Pending3.ts`).
 * - Regla cronológica definitiva 1.0: `year` es la única fuente de verdad numérica directa
 *   (admite enteros negativos como -1150, -593 y -93 sin conversión ni normalización).
 *   Sin `gameYear`, sin anclas artificiales de normalización entre calendarios.
 * - Correcciones documentales aplicadas respecto a las propuestas iniciales:
 *   1. `mt_seven_heroes_defeat_laplace`: `7` → `1` (Armored Dragon Era K1 se define oficialmente
 *      por la derrota y sellado del Dios Demonio Laplace).
 *   2. `cyberpunk_fourth_corporate_war`: `2022` → `2021` (en la cronología oficial de R. Talsorian
 *      Games, la Cuarta Guerra Corporativa estalla a finales de 2021 entre CINO/OTEC y escala a
 *      guerra global Militech vs. Arasaka en 2022–2023).
 * - Las 25 ilustraciones finales WebP q85 (1200×900 px, sRGB, full-bleed) están consolidadas
 *   en `/assets/manga-temporal-25/` (Lote 3; staging intacto y mazo inactivo en juego).
 */

export type TemporalDateClassification = 'confirmada' | 'aproximada' | 'reconstruida';

export interface MangaTemporalCardRecord extends MangaCardRecord {
  /** Orden editorial dentro de la expansión temporal (1..25). */
  order: number;
  /** Tanda de producción artística (T1: 7, T2: 6, T3: 6, T4: 6). */
  tanda: 1 | 2 | 3 | 4;
  /** Expresión legible de la fecha en el calendario original de la obra. */
  nativeDateLabel: string;
  /** Clasificación documental solicitada: Confirmada / Aproximada / Reconstruida. */
  dateClassification: TemporalDateClassification;
  /** Año propuesto inicialmente antes de la auditoría documental. */
  proposedYear: number;
  /** Indica si el año fue corregido tras la verificación documental. */
  yearCorrected: boolean;
  /** Año de referencia empleado para calcular fechas relativas (null si es fecha explícita directa). */
  referenceYear: number | null;
  /** Operación matemática completa cuando procede (null si es fecha explícita directa). */
  calculationFormula: string | null;
  /** Segunda fuente documental verificada (obligatoria en fechas aproximadas o reconstruidas). */
  secondarySourceUrl?: string;
  /** Ruta relativa del WebP q85 definitivo dentro de `manga_temporal_expansion_25/`. */
  stagingWebpPath: string;
  /** Estado explícito de recurso visual consolidado en public/assets (inactivo en juego). */
  artworkStatus: 'candidate_art_integrated';
}

export const MANGA_TEMPORAL_EXPANSION_25_RECORDS: readonly MangaTemporalCardRecord[] = [
  // ─── TANDA 1 (7 cartas: #01–#07) ────────────────────────────────────────────
  {
    order: 1,
    tanda: 1,
    id: 'op_void_century_begins',
    edition: 'manga',
    calendarSystem: 'one_piece_kaienreki',
    franchise: 'One Piece',
    workOrContinuity: 'One Piece (manga original de Eiichirō Oda — reconstrucción cronológica Kaienreki)',
    title: 'Comienza el Siglo Vacío',
    description:
      'Se abre la centuria prohibida de la historia mundial cuyos registros, reinos y alianzas fueron borrados por completo, dejando únicamente los Poneglyph como testimonio indestructible.',
    category: 'manga_historia',
    illustrationId: 'manga_op_void_century_begins',
    artworkPath: '/assets/manga-temporal-25/manga_op_void_century_begins.webp',
    stagingWebpPath: 'tanda_01/manga_op_void_century_begins.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 600,
    proposedYear: 600,
    yearCorrected: false,
    nativeDateLabel: 'c. Kaienreki 600 (reconstrucción secundaria)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 1500,
    calculationFormula: '1500 - 900 = 600 (convención secundaria del bloque Kaienreki 600–700; frente a 1522 - 900 = 622)',
    primaryReference:
      'One Piece, arcos de Skypiea (diario de Mont Blanc Noland, Kaienreki 1122) y Ohara (profesor Clover sobre la brecha de hace 900 a 800 años)',
    source:
      'Eiichirō Oda — One Piece · Reconstrucción cronológica secundaria Kaienreki (The Library of Ohara)',
    sourceUrl: 'https://thelibraryofohara.com/the-one-piece-timeline/',
    secondarySourceUrl: 'https://onepiece.fandom.com/wiki/World_Timeline',
    referenceYearRationale:
      'Eiichirō Oda no ha revelado explícitamente el año exacto de inicio del Siglo Vacío en Kaienreki. La convención secundaria más extendida lo sitúa en el umbral del año Kaienreki 600 (bloque 600–700), mientras que la resta aritmética desde la época actual (1522–1524 menos 900 años) arroja 622–624. Se conserva 600 claramente etiquetado como reconstrucción secundaria aproximada.',
    continuityNotes:
      'No debe presentarse como fecha oficial revelada por Oda. Coherente con los registros previos de One Piece (Kaienreki 1500, 1519 y 1522).',
  },
  {
    order: 2,
    tanda: 1,
    id: 'db_saiyans_defeat_tsufuru',
    edition: 'manga',
    calendarSystem: 'dragon_ball_age',
    franchise: 'Dragon Ball',
    workOrContinuity: 'Dragon Ball — Cronología oficial Daizenshuu 7 / Chōzenshū 4 (continuidad manga original)',
    title: 'Los Saiyajin conquistan Planeta Plant y lo renombran Vegeta',
    description:
      'Bajo la luz de la luna llena, la ofensiva final de los guerreros Saiyajin doblega a la avanzada civilización Tsufur y culmina con el establecimiento del reino del rey Vegeta.',
    category: 'manga_guerra',
    illustrationId: 'manga_db_saiyans_defeat_tsufuru',
    artworkPath: '/assets/manga-temporal-25/manga_db_saiyans_defeat_tsufuru.webp',
    stagingWebpPath: 'tanda_01/manga_db_saiyans_defeat_tsufuru.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 730,
    proposedYear: 730,
    yearCorrected: false,
    nativeDateLabel: 'Age 730',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Dragon Ball Daizenshuu 7: Dragon Ball Large Encyclopedia (Shueisha, cronología oficial Age 720–730)',
    source:
      'Shueisha — Dragon Ball Daizenshuu 7 / Kanzenshuu (Guía cronológica oficial)',
    sourceUrl: 'https://www.kanzenshuu.com/tidbits/timeline/',
    secondarySourceUrl: 'https://dragonball.fandom.com/wiki/Saiyan-Tuffle_war',
    referenceYearRationale:
      'Daizenshuu 7 fija la guerra Saiyajin–Tsufur entre Age 720 y Age 730, culminando en Age 730 con la aniquilación de los Tsufur y el cambio de nombre de Planeta Plant a Planeta Vegeta.',
    continuityNotes:
      'Totalmente coherente con la continuidad Daizenshuu 7 empleada en las cartas existentes de Dragon Ball (Age 749, 753, 761 y 767).',
  },
  {
    order: 3,
    tanda: 1,
    id: 'db_planet_vegeta_destroyed',
    edition: 'manga',
    calendarSystem: 'dragon_ball_age',
    franchise: 'Dragon Ball',
    workOrContinuity: 'Dragon Ball — Cronología oficial Daizenshuu 7 / Chōzenshū 4 (continuidad manga original)',
    title: 'Freezer destruye el planeta Vegeta',
    description:
      'Temiendo la leyenda del Super Saiyajin, el emperador Freezer concentra una esfera de energía colosal desde su nave orbital y reduce a cenizas el planeta natal de los Saiyajin.',
    category: 'manga_scifi',
    illustrationId: 'manga_db_planet_vegeta_destroyed',
    artworkPath: '/assets/manga-temporal-25/manga_db_planet_vegeta_destroyed.webp',
    stagingWebpPath: 'tanda_01/manga_db_planet_vegeta_destroyed.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 737,
    proposedYear: 737,
    yearCorrected: false,
    nativeDateLabel: 'Age 737',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Dragon Ball Daizenshuu 7: Dragon Ball Large Encyclopedia (Shueisha, entrada Age 737)',
    source:
      'Shueisha — Dragon Ball Daizenshuu 7 / Kanzenshuu (análisis de continuidades Age 737 vs. Age 739)',
    sourceUrl: 'https://www.kanzenshuu.com/tidbits/timeline/',
    secondarySourceUrl: 'https://www.kanzenshuu.com/manga/spin-offs/jaco/dragon-ball-minus/',
    referenceYearRationale:
      'Se selecciona Age 737 (Daizenshuu 7 y continuidad clásica de Dragon Ball Z) para mantener estricta coherencia interna con los registros ya integrados en el catálogo (Age 749, cuando Goku tiene 12 años; Age 753; Age 761; Age 767). En Dragon Ball Minus / DBS: Broly existe la alternativa posterior Age 739 (con Goku de 3 años), documentada pero no adoptada aquí para evitar incoherencia de edades.',
    continuityNotes:
      'Divergencia entre continuidades documentada explícitamente: Daizenshuu 7 / DBZ = Age 737 (adoptada); Dragon Ball Minus / DBS: Broly = Age 739.',
  },
  {
    order: 4,
    tanda: 1,
    id: 'mt_laplace_unifies_demon_tribes',
    edition: 'manga',
    calendarSystem: 'mushoku_armored_dragon_era',
    franchise: 'Mushoku Tensei',
    workOrContinuity: 'Mushoku Tensei: Jobless Reincarnation (novela ligera original de Rifujin na Magonote)',
    title: 'Laplace unifica las tribus del Continente Demoníaco',
    description:
      'El Dios Demonio Laplace somete y congrega bajo un solo estandarte a los clanes dispersos del Continente Demoníaco, forjando la vasta coalición que sacudirá al mundo entero.',
    category: 'manga_historia',
    illustrationId: 'manga_mt_laplace_unifies_demon_tribes',
    artworkPath: '/assets/manga-temporal-25/manga_mt_laplace_unifies_demon_tribes.webp',
    stagingWebpPath: 'tanda_01/manga_mt_laplace_unifies_demon_tribes.webp',
    artworkStatus: 'candidate_art_integrated',
    year: -593,
    proposedYear: -593,
    yearCorrected: false,
    nativeDateLabel: 'c. Armored Dragon Era K-593 (estimación relativa)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 407,
    calculationFormula: 'K407 - 1000 = -593',
    primaryReference:
      'Mushoku Tensei: Jobless Reincarnation (novela ligera — referencias históricas al ascenso de Laplace y cronología Vol. 26 K407)',
    source:
      'Rifujin na Magonote — Mushoku Tensei (novela ligera, Vol. 26 K407) · Reconstrucción relativa histórica',
    sourceUrl: 'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    secondarySourceUrl: 'https://mushokutensei.fandom.com/wiki/Laplace_Campaign',
    referenceYearRationale:
      'Estimación relativa construida restando el lapso divulgado de mil años al año oficial de nacimiento de Rudeus (K407 - 1000 = K-593). Se conserva como reconstrucción aproximada en calendario Armored Dragon Era sin convertirla a fecha oficial.',
    continuityNotes:
      'Año negativo en Armored Dragon Era (`-593`). El motor cronológico soporta directamente enteros negativos sin normalización.',
  },
  {
    order: 5,
    tanda: 1,
    id: 'mt_laplace_central_continent_campaign',
    edition: 'manga',
    calendarSystem: 'mushoku_armored_dragon_era',
    franchise: 'Mushoku Tensei',
    workOrContinuity: 'Mushoku Tensei: Jobless Reincarnation (novela ligera original de Rifujin na Magonote)',
    title: 'Laplace lanza su campaña sobre el Continente Central',
    description:
      'Al frente de sus huestes demoníacas, Laplace invade el Continente Central y desencadena una guerra continental devastadora contra los reinos humanos.',
    category: 'manga_guerra',
    illustrationId: 'manga_mt_laplace_central_continent_campaign',
    artworkPath: '/assets/manga-temporal-25/manga_mt_laplace_central_continent_campaign.webp',
    stagingWebpPath: 'tanda_01/manga_mt_laplace_central_continent_campaign.webp',
    artworkStatus: 'candidate_art_integrated',
    year: -93,
    proposedYear: -93,
    yearCorrected: false,
    nativeDateLabel: 'c. Armored Dragon Era K-93 (estimación relativa)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 407,
    calculationFormula: 'K407 - 500 = -93',
    primaryReference:
      'Mushoku Tensei: Jobless Reincarnation (novela ligera — Guerra de Laplace y referencias de quinientos años antes de Rudeus)',
    source:
      'Rifujin na Magonote — Mushoku Tensei (novela ligera, Vol. 26 K407) · Reconstrucción relativa histórica',
    sourceUrl: 'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    secondarySourceUrl: 'https://mushokutensei.fandom.com/wiki/Laplace_Campaign',
    referenceYearRationale:
      'Estimación relativa calculada a partir del año de nacimiento de Rudeus menos el intervalo histórico divulgado de quinientos años (K407 - 500 = K-93), situando el arranque de la campaña aproximadamente un siglo antes del fin de la guerra en K1.',
    continuityNotes:
      'Año negativo en Armored Dragon Era (`-93`). Estimación relativa reconstruida, no fecha impresa explícita.',
  },
  {
    order: 6,
    tanda: 1,
    id: 'mt_seven_heroes_defeat_laplace',
    edition: 'manga',
    calendarSystem: 'mushoku_armored_dragon_era',
    franchise: 'Mushoku Tensei',
    workOrContinuity: 'Mushoku Tensei: Jobless Reincarnation (novela ligera original de Rifujin na Magonote)',
    title: 'Los Siete Héroes derrotan y sellan a Laplace',
    description:
      'Perugius y los héroes legendarios enfrentan al Dios Demonio Laplace en un cataclismo arcano que parte el continente, sella al enemigo e inaugura la Era del Dragón Acorazado.',
    category: 'manga_accion',
    illustrationId: 'manga_mt_seven_heroes_defeat_laplace',
    artworkPath: '/assets/manga-temporal-25/manga_mt_seven_heroes_defeat_laplace.webp',
    stagingWebpPath: 'tanda_01/manga_mt_seven_heroes_defeat_laplace.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1,
    proposedYear: 7,
    yearCorrected: true,
    nativeDateLabel: 'Armored Dragon Era K1',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: 'Corrección de K407 - 400 = K7 → K1 (época fundacional oficial del calendario Armored Dragon Era)',
    primaryReference:
      'Mushoku Tensei: Jobless Reincarnation (novela ligera — definición oficial de la Armored Dragon Era, Año K1)',
    source:
      'Rifujin na Magonote — Mushoku Tensei (novela ligera, definición de la Era del Dragón Acorazado K1)',
    sourceUrl: 'https://mushokutensei.fandom.com/wiki/Laplace_Campaign',
    secondarySourceUrl: 'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    referenceYearRationale:
      'Corrección documental respecto al año propuesto 7: en Mushoku Tensei el calendario Armored Dragon Era (K) comienza precisamente en el año K1 para conmemorar la derrota y sellado de Laplace por Perugius y sus compañeros. La resta K407 - 400 = K7 procedía de una aproximación coloquial («hace unos 400 años»), mientras que el hito histórico define literalmente el año K1.',
    continuityNotes:
      'Corrección crítica verificada (7 → 1). Mantiene el calendario Armored Dragon Era y sirve de punto cero/origen canónico frente a K407.',
  },
  {
    order: 7,
    tanda: 1,
    id: 'bleach_original_gotei_defeats_quincy',
    edition: 'manga',
    calendarSystem: 'gregorian_reconstructed',
    franchise: 'Bleach',
    workOrContinuity: 'Bleach (manga original de Tite Kubo — Thousand-Year Blood War, ancla de trabajo 2001)',
    title: 'Yamamoto y el Gotei original derrotan a Yhwach y los Quincy',
    description:
      'Genryūsai Shigekuni Yamamoto lidera a los despiadados capitanes fundadores del Gotei en una batalla abrasadora que aplasta la primera gran ofensiva de Yhwach y el ejército Quincy.',
    category: 'manga_guerra',
    illustrationId: 'manga_bleach_original_gotei_defeats_quincy',
    artworkPath: '/assets/manga-temporal-25/manga_bleach_original_gotei_defeats_quincy.webp',
    stagingWebpPath: 'tanda_01/manga_bleach_original_gotei_defeats_quincy.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1001,
    proposedYear: 1001,
    yearCorrected: false,
    nativeDateLabel: 'c. 1001 (gregoriano reconstruido)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 2001,
    calculationFormula: '2001 - 1000 = 1001',
    primaryReference:
      'Bleach: Thousand-Year Blood War (manga cap. 511 / episodio 7 «Born in the Dark») · Cronología reconstruida',
    source:
      'Sitio oficial de Bleach: Thousand-Year Blood War · Reconstrucción secundaria (Specter Scans / Fiction Horizon)',
    sourceUrl: 'https://bleach-anime.com/en/story/story.html',
    secondarySourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    referenceYearRationale:
      'Calculado desde el ancla provisional de trabajo 2001 menos el milenio canónico mencionado en la Guerra Sangrienta (2001 - 1000 = 1001). Si se anclase respecto al inicio de TYBW en 2003 daría c. 1003; se conserva 1001 para coherencia con el ancla provisional 2001 del bloque.',
    continuityNotes:
      'Reconstrucción secundaria aproximada (`gregorian_reconstructed`). Tite Kubo no imprime el año 1001 en el manga.',
  },

  // ─── TANDA 2 (6 cartas: #08–#13) ────────────────────────────────────────────
  {
    order: 8,
    tanda: 2,
    id: 'bleach_urahara_becomes_captain',
    edition: 'manga',
    calendarSystem: 'gregorian_reconstructed',
    franchise: 'Bleach',
    workOrContinuity: 'Bleach (manga original de Tite Kubo — arco Turn Back the Pendulum, ancla 2001)',
    title: 'Kisuke Urahara asume la capitanía de la Duodécima División',
    description:
      'Recomendado por Yoruichi Shihōin tras el ascenso de Kirio Hikifune, Kisuke Urahara viste el haori de capitán de la Duodécima División y sienta las bases del Instituto de Investigación.',
    category: 'manga_historia',
    illustrationId: 'manga_bleach_urahara_becomes_captain',
    artworkPath: '/assets/manga-temporal-25/manga_bleach_urahara_becomes_captain.webp',
    stagingWebpPath: 'tanda_02/manga_bleach_urahara_becomes_captain.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1891,
    proposedYear: 1891,
    yearCorrected: false,
    nativeDateLabel: 'c. 1891 (gregoriano reconstruido)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 2001,
    calculationFormula: '2001 - 110 = 1891',
    primaryReference:
      'Bleach, arco Turn Back the Pendulum (capítulo -108, «110 años atrás») · Cronología reconstruida',
    source:
      'Tite Kubo — Bleach (Turn Back the Pendulum) · Reconstrucción secundaria (Specter Scans / Fiction Horizon)',
    sourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    secondarySourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    referenceYearRationale:
      'El arco Turn Back the Pendulum comienza explícitamente ciento diez años antes de la línea principal. Aplicando el ancla provisional 2001: 2001 - 110 = 1891. Acontecimiento estrictamente distinto y nueve años anterior al incidente de Hollowficación.',
    continuityNotes:
      'Reconstrucción secundaria basada en el intervalo interno oficial (-110 años) sobre el ancla 2001.',
  },
  {
    order: 9,
    tanda: 2,
    id: 'bleach_visored_incident',
    edition: 'manga',
    calendarSystem: 'gregorian_reconstructed',
    franchise: 'Bleach',
    workOrContinuity: 'Bleach (manga original de Tite Kubo — arco Turn Back the Pendulum, ancla 2001)',
    title: 'Conspiración de Hollowficación y exilio de Urahara',
    description:
      'La trampa experimental de Sōsuke Aizen corrompe con poderes Hollow a capitanes y tenientes del Seireitei, incrimina a Kisuke Urahara y obliga a los supervivientes a huir al mundo humano.',
    category: 'manga_misterio',
    illustrationId: 'manga_bleach_visored_incident',
    artworkPath: '/assets/manga-temporal-25/manga_bleach_visored_incident.webp',
    stagingWebpPath: 'tanda_02/manga_bleach_visored_incident.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1900,
    proposedYear: 1900,
    yearCorrected: false,
    nativeDateLabel: 'c. 1900 (gregoriano reconstruido)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 2001,
    calculationFormula: '2001 - 101 = 1900',
    primaryReference:
      'Bleach, arco Turn Back the Pendulum (capítulos -103 a -97, nueve años después del nombramiento de Urahara, «101 años atrás»)',
    source:
      'Tite Kubo — Bleach (Turn Back the Pendulum) · Reconstrucción secundaria (Specter Scans / Fiction Horizon)',
    sourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    secondarySourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    referenceYearRationale:
      'Nueve años después del ascenso de Urahara (-110 años), la conspiración de Aizen y el juicio de la Cámara Central ocurren exactamente ciento un años antes de la trama principal: 2001 - 101 = 1900.',
    continuityNotes:
      'Claramente separado cronológica y narrativamente del nombramiento de Urahara (1891 vs. 1900).',
  },
  {
    order: 10,
    tanda: 2,
    id: 'black_clover_elf_massacre',
    edition: 'manga',
    calendarSystem: 'black_clover_reconstructed',
    franchise: 'Black Clover',
    workOrContinuity: 'Black Clover (manga original de Yūki Tabata — reconstrucción comunitaria no oficial)',
    title: 'La masacre de los elfos y la caída de Licht',
    description:
      'Durante la boda que prometía unir a humanos y elfos, una lluvia de magia luminosa aniquila a la tribu entera y sumerge a Licht en una desesperación que transforma su grimorio.',
    category: 'manga_guerra',
    illustrationId: 'manga_black_clover_elf_massacre',
    artworkPath: '/assets/manga-temporal-25/manga_black_clover_elf_massacre.webp',
    stagingWebpPath: 'tanda_02/manga_black_clover_elf_massacre.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1132,
    proposedYear: 1132,
    yearCorrected: false,
    nativeDateLabel: 'c. 1132 (cronología interna reconstruida, no oficial)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 1632,
    calculationFormula: '1632 - 500 = 1132',
    primaryReference:
      'Black Clover (manga original — flashbacks del arco de la Reencarnación de los Elfos, «hace 500 años») · Reconstrucción r/BlackClover',
    source:
      'Yūki Tabata — Black Clover · Reconstrucción cronológica interna comunitaria (r/BlackClover)',
    sourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    secondarySourceUrl: 'https://blackclover.fandom.com/wiki/Elf_Tribe',
    referenceYearRationale:
      'Calculado restando la distancia canónica de quinientos años al ancla comunitaria no oficial de la historia de Asta (1632 - 500 = 1132). Ni 1632 ni 1132 son fechas oficiales impresas por Yūki Tabata ni corresponden al calendario gregoriano.',
    continuityNotes:
      'Comparte año reconstruido 1132 con la victoria de Lumiere (`black_clover_first_wizard_king`), representando dos sucesos diferenciados: la tragedia en la aldea elfa y el combate final contra el demonio.',
  },
  {
    order: 11,
    tanda: 2,
    id: 'black_clover_first_wizard_king',
    edition: 'manga',
    calendarSystem: 'black_clover_reconstructed',
    franchise: 'Black Clover',
    workOrContinuity: 'Black Clover (manga original de Yūki Tabata — reconstrucción comunitaria no oficial)',
    title: 'Lumiere derrota al demonio y es proclamado primer Rey Mago',
    description:
      'Entre el cielo tormentoso y la colosal silueta del demonio antiguo, el príncipe Lumiere Silvamillion Clover desata su magia de luz para salvar al Reino del Trébol y forjar la leyenda del Rey Mago.',
    category: 'manga_accion',
    illustrationId: 'manga_black_clover_first_wizard_king',
    artworkPath: '/assets/manga-temporal-25/manga_black_clover_first_wizard_king.webp',
    stagingWebpPath: 'tanda_02/manga_black_clover_first_wizard_king.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1132,
    proposedYear: 1132,
    yearCorrected: false,
    nativeDateLabel: 'c. 1132 (cronología interna reconstruida, no oficial)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 1632,
    calculationFormula: '1632 - 500 = 1132',
    primaryReference:
      'Black Clover (manga original, prólogo cap. 1 y arco de los Elfos, «hace 500 años») · Reconstrucción r/BlackClover',
    source:
      'Yūki Tabata — Black Clover · Reconstrucción cronológica interna comunitaria (r/BlackClover)',
    sourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    secondarySourceUrl: 'https://blackclover.fandom.com/wiki/Lumiere_Silvamillion_Clover',
    referenceYearRationale:
      'Desenlace inmediato de la tragedia de hace quinientos años (1632 - 500 = 1132) en la cronología interna comunitaria no oficial. Empate numérico válido en 1132 con `black_clover_elf_massacre`.',
    continuityNotes:
      'Escena claramente diferenciada de la masacre elfa: batalla aérea de Lumiere contra el demonio gigante sobre el cráneo monumental de Hage.',
  },
  {
    order: 12,
    tanda: 2,
    id: 'demon_slayer_muzan_first_demon',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Demon Slayer',
    workOrContinuity: 'Demon Slayer: Kimetsu no Yaiba (manga original de Koyoharu Gotōge — Japón histórico Heian)',
    title: 'Muzan Kibutsuji se convierte en el primer demonio',
    description:
      'En una alcoba noble del Japón clásico, tras asesinar al médico que le administró un remedio experimental de lirio araña azul, Muzan Kibutsuji despierta inmortal y condenado a la oscuridad.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_demon_slayer_muzan_first_demon',
    artworkPath: '/assets/manga-temporal-25/manga_demon_slayer_muzan_first_demon.webp',
    stagingWebpPath: 'tanda_02/manga_demon_slayer_muzan_first_demon.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 919,
    proposedYear: 919,
    yearCorrected: false,
    nativeDateLabel: 'c. 919 (período Heian, aproximado)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'aproximada',
    referenceYear: 1919,
    calculationFormula: '1919 - 1000 = 919',
    primaryReference:
      'Demon Slayer: Kimetsu no Yaiba (manga cap. 127 — origen de Muzan en el período Heian, «hace más de mil años»)',
    source:
      'Koyoharu Gotōge — Demon Slayer: Kimetsu no Yaiba (cap. 127) · Referencia histórica período Heian (794–1185)',
    sourceUrl: 'https://kimetsu-no-yaiba.fandom.com/wiki/Muzan_Kibutsuji/History',
    secondarySourceUrl: 'https://www.britannica.com/event/Heian-period',
    referenceYearRationale:
      'La obra sitúa la transformación de Muzan en el período Heian (794–1185), aproximadamente mil años antes de la era Taishō del relato principal (1919 - 1000 = 919). El resultado cae plenamente en el período Heian, pero 919 es un valor aproximado y nunca una fecha oficial exacta.',
    continuityNotes:
      'Coherente con la carta existente `demon_slayer_tanjiro_journey` (1919, período Taishō).',
  },
  {
    order: 13,
    tanda: 2,
    id: 'jjk_sukuna_heian_era',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Jujutsu Kaisen',
    workOrContinuity: 'Jujutsu Kaisen (manga original de Gege Akutami — Japón histórico Heian)',
    title: 'Sukuna alcanza su apogeo como Rey de las Maldiciones',
    description:
      'Durante la Edad de Oro de la hechicería japonesa, el temible hechicero de cuatro brazos Ryōmen Sukuna doblega a los clanes reunidos contra él y consagra su reinado de terror.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_jjk_sukuna_heian_era',
    artworkPath: '/assets/manga-temporal-25/manga_jjk_sukuna_heian_era.webp',
    stagingWebpPath: 'tanda_02/manga_jjk_sukuna_heian_era.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1017,
    proposedYear: 1017,
    yearCorrected: false,
    nativeDateLabel: 'c. 1017 (período Heian, aproximado)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'aproximada',
    referenceYear: 2018,
    calculationFormula: '2018 - 1001 = 1017',
    primaryReference:
      'Jujutsu Kaisen (manga cap. 2 y arco Shinjuku — Edad de Oro de la hechicería en el período Heian, «hace mil años»)',
    source:
      'Gege Akutami — Jujutsu Kaisen · Referencia histórica período Heian (794–1185)',
    sourceUrl: 'https://jujutsu-kaisen.fandom.com/wiki/Sukuna/History',
    secondarySourceUrl: 'https://www.britannica.com/event/Heian-period',
    referenceYearRationale:
      'Calculado desde el año canónico principal de la serie (2018, Incidente de Shibuya) menos aproximadamente un milenio (2018 - 1001 = 1017), situando el apogeo de Sukuna plenamente dentro del período Heian (794–1185). No constituye una fecha exacta de nacimiento sino una reconstrucción aproximada.',
    continuityNotes:
      'Coherente con la carta base `manga_jjk_incidente_shibuya` (2018).',
  },

  // ─── TANDA 3 (6 cartas: #14–#19) ────────────────────────────────────────────
  {
    order: 14,
    tanda: 3,
    id: 'fma_xerxes_fall',
    edition: 'manga',
    calendarSystem: 'fma_continental',
    franchise: 'Fullmetal Alchemist',
    workOrContinuity: 'Fullmetal Alchemist (manga original de Hiromu Arakawa / Brotherhood)',
    title: 'Destrucción de Xerxes por transmutación humana masiva',
    description:
      'Un círculo de transmutación trazado alrededor de toda la ciudad del desierto consume en una sola noche a los habitantes de Xerxes y transforma a Hohenheim y al Homúnculo del Frasco.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_fma_xerxes_fall',
    artworkPath: '/assets/manga-temporal-25/manga_fma_xerxes_fall.webp',
    stagingWebpPath: 'tanda_03/manga_fma_xerxes_fall.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1514,
    proposedYear: 1514,
    yearCorrected: false,
    nativeDateLabel: 'c. Continental Year 1514 (aproximado)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'aproximada',
    referenceYear: 1914,
    calculationFormula: '1914 - 400 = 1514',
    primaryReference:
      'Fullmetal Alchemist (manga cap. 74–75 — caída de Xerxes «hace unos 400 años», anterior a la expansión de Amestris en 1558)',
    source:
      'Hiromu Arakawa — Fullmetal Alchemist (manga original) · Cronología Continental Year',
    sourceUrl: 'https://fma.fandom.com/wiki/Xerxes',
    secondarySourceUrl: 'https://fma.fandom.com/wiki/Timeline',
    referenceYearRationale:
      'El manga no imprime el año exacto de la destrucción de Xerxes, pero establece reiteradamente que ocurrió unos cuatrocientos años antes de la trama principal en 1914 (1914 - 400 = 1514), décadas antes del primer conflicto registrado de Amestris en 1558. Se clasifica como aproximada.',
    continuityNotes:
      'Diferenciada con precisión de la fundación/expansión militar de Amestris (1558) y coherente con las cartas de FMA en 1908, 1911 y 1914.',
  },
  {
    order: 15,
    tanda: 3,
    id: 'aot_ymir_origin_of_titans',
    edition: 'manga',
    calendarSystem: 'aot_paradis',
    franchise: 'Attack on Titan',
    workOrContinuity: 'Attack on Titan (manga original de Hajime Isayama — calendario interno de Paradis/Marley)',
    title: 'Ymir Fritz obtiene el poder de los titanes',
    description:
      'Perseguida por los perros de caza de Eldia, la joven esclava Ymir cae en el abismo bajo un árbol colosal, entra en contacto con la fuente de la vida orgánica y despierta como el primer Titán.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_aot_ymir_origin_of_titans',
    artworkPath: '/assets/manga-temporal-25/manga_aot_ymir_origin_of_titans.webp',
    stagingWebpPath: 'tanda_03/manga_aot_ymir_origin_of_titans.webp',
    artworkStatus: 'candidate_art_integrated',
    year: -1150,
    proposedYear: -1150,
    yearCorrected: false,
    nativeDateLabel: 'c. Año -1150 (reconstrucción de 2.000 años en calendario de Paradis/Marley)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 850,
    calculationFormula: '850 - 2000 = -1150',
    primaryReference:
      'Attack on Titan (manga cap. 1 «A ti, dentro de 2.000 años» y cap. 122 «De ti, hace 2.000 años»)',
    source:
      'Hajime Isayama — Attack on Titan (caps. 1, 86 y 122) · Reconstrucción cronológica interna',
    sourceUrl: 'https://attackontitan.fandom.com/wiki/Ymir_Fritz',
    secondarySourceUrl: 'https://attackontitan.fandom.com/wiki/Timeline',
    referenceYearRationale:
      'Reconstrucción numérica derivada del marco temático-cronológico de dos mil años respecto a la era principal (850 - 2000 = -1150). Nota documental: en el cap. 86 los registros marleyanos citan 1.820 años antes del año 817 (lo que produciría -1003); se conserva -1150 siguiendo el cálculo autorizado y dejando constancia de la divergencia.',
    continuityNotes:
      'Valor negativo `-1150` almacenado y ordenado directamente como entero en `year`, nunca convertido a positivo ni reescalado.',
  },
  {
    order: 16,
    tanda: 3,
    id: 'fairy_tail_400_year_plan_begins',
    edition: 'manga',
    calendarSystem: 'fairy_tail_x',
    franchise: 'Fairy Tail',
    workOrContinuity: 'Fairy Tail (manga original de Hiro Mashima — calendario X de Earth Land)',
    title: 'Nace el plan secular de Eclipse para los Dragon Slayers',
    description:
      'Zeref, la maga celestial Anna Heartfilia e Igneel sellan su pacto ante la antigua Puerta Eclipse para enviar a los jóvenes Dragon Slayers hacia una era futura capaz de vencer a Acnologia.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_fairy_tail_400_year_plan_begins',
    artworkPath: '/assets/manga-temporal-25/manga_fairy_tail_400_year_plan_begins.webp',
    stagingWebpPath: 'tanda_03/manga_fairy_tail_400_year_plan_begins.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 377,
    proposedYear: 377,
    yearCorrected: false,
    nativeDateLabel: 'c. X377 (aproximado)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'aproximada',
    referenceYear: 777,
    calculationFormula: 'X777 - 400 = X377',
    primaryReference:
      'Fairy Tail (manga arco Imperio Alvarez — explicación de Anna Heartfilia sobre el viaje de 400 años hasta el 7 de julio de X777)',
    source:
      'Hiro Mashima — Fairy Tail (manga original) · Cronología calendario X de Earth Land',
    sourceUrl: 'https://fairytail.fandom.com/wiki/Timeline',
    secondarySourceUrl: 'https://fairytail.fandom.com/wiki/Anna_Heartfilia',
    referenceYearRationale:
      'La obra indica que el plan de Anna Heartfilia, Zeref y los dragones envió a los Dragon Slayers exactamente cuatro siglos hacia el futuro hasta el 7 de julio de X777 (X777 - 400 = X377). Se clasifica como aproximada por derivarse de la referencia redonda «400 años atrás».',
    continuityNotes:
      'Representa el origen del plan en la antigüedad (X377), totalmente distinto de la desaparición/llegada en X777 ya incluida en la expansión de 28 cartas.',
  },
  {
    order: 17,
    tanda: 3,
    id: 'baccano_advenna_avis_voyage',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Baccano!',
    workOrContinuity: 'Baccano! (novela ligera original de Ryōgo Narita — Vol. 17 «1711 Whitesmile» y adaptación anime)',
    title: 'El Advenna Avis zarpa hacia el Nuevo Mundo',
    description:
      'En plena travesía atlántica a bordo del velero Advenna Avis, un grupo de alquimistas invoca a una entidad demoníaca y recibe el elixir de la inmortalidad que marcará siglos de conspiraciones.',
    category: 'manga_misterio',
    illustrationId: 'manga_baccano_advenna_avis_voyage',
    artworkPath: '/assets/manga-temporal-25/manga_baccano_advenna_avis_voyage.webp',
    stagingWebpPath: 'tanda_03/manga_baccano_advenna_avis_voyage.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1711,
    proposedYear: 1711,
    yearCorrected: false,
    nativeDateLabel: '1711',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Baccano! (novela ligera de Ryōgo Narita, Vol. 17 «1711 Whitesmile», Dengeki Bunko; episodios del arco 1711)',
    source:
      'Ryōgo Narita — Baccano! (Dengeki Bunko) · Cronología oficial del arco 1711',
    sourceUrl: 'https://en.wikipedia.org/wiki/Baccano!',
    secondarySourceUrl: 'https://baccano.fandom.com/wiki/1711',
    referenceYearRationale:
      'Año explícitamente confirmado tanto en los títulos de la serie de novelas ligeras de Ryōgo Narita (1711 Whitesmile) como en el arco fundacional del Advenna Avis en el anime.',
    continuityNotes:
      'Punto de origen histórico de los inmortales, doscientos veinte años antes del secuestro del Flying Pussyfoot (1931) en el mazo base.',
  },
  {
    order: 18,
    tanda: 3,
    id: 'hellsing_warsaw_operation',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Hellsing',
    workOrContinuity: 'Hellsing: The Dawn (manga precuela oficial de Kouta Hirano y OVAs)',
    title: 'Alucard y Walter irrumpen en Varsovia contra Millennium',
    description:
      'Entre las ruinas bombardeadas de Varsovia, un joven Walter C. Dornez y el vampiro Alucard se infiltran en la base secreta de Millennium para desbaratar su proyecto de ejército no muerto.',
    category: 'manga_guerra',
    illustrationId: 'manga_hellsing_warsaw_operation',
    artworkPath: '/assets/manga-temporal-25/manga_hellsing_warsaw_operation.webp',
    stagingWebpPath: 'tanda_03/manga_hellsing_warsaw_operation.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1944,
    proposedYear: 1944,
    yearCorrected: false,
    nativeDateLabel: 'Septiembre de 1944',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Hellsing: The Dawn (manga precuela de Kouta Hirano, Young King OURs / OVAs Hellsing Ultimate, septiembre de 1944, Varsovia)',
    source:
      'Kouta Hirano — Hellsing: The Dawn (Shōnen Gahōsha) · Referencia cronológica de la operación en Varsovia',
    sourceUrl: 'https://en.wikipedia.org/wiki/Hellsing#The_Dawn',
    secondarySourceUrl: 'https://hellsing.fandom.com/wiki/Hellsing:_The_Dawn',
    referenceYearRationale:
      'Kouta Hirano ambienta explícitamente la precuela Hellsing: The Dawn en septiembre de 1944 en la Varsovia ocupada durante la Segunda Guerra Mundial.',
    continuityNotes:
      'Nota documental: el manga precuela quedó inconcluso tras seis capítulos, pero el año 1944 y la localización en Varsovia son explícitos en la obra y en las OVAs oficiales.',
  },
  {
    order: 19,
    tanda: 3,
    id: 'cyberpunk_fourth_corporate_war',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Cyberpunk: Edgerunners',
    workOrContinuity: 'Universo oficial Cyberpunk (R. Talsorian Games: Firestorm / Cyberpunk RED / Cyberpunk 2077 & Edgerunners)',
    title: 'Estalla la Cuarta Guerra Corporativa',
    description:
      'Una disputa oceánica por el control marítimo escala en guerra abierta entre las megacorporaciones Militech y Arasaka, sumiendo mares, ciudades y redes globales en un conflicto total.',
    category: 'manga_scifi',
    illustrationId: 'manga_cyberpunk_fourth_corporate_war',
    artworkPath: '/assets/manga-temporal-25/manga_cyberpunk_fourth_corporate_war.webp',
    stagingWebpPath: 'tanda_03/manga_cyberpunk_fourth_corporate_war.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2021,
    proposedYear: 2022,
    yearCorrected: true,
    nativeDateLabel: '2021 (escalada global 2021–2023)',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: 'Corrección de 2022 → 2021 (inicio oficial de la Cuarta Guerra Corporativa según R. Talsorian Games)',
    primaryReference:
      'R. Talsorian Games — Cyberpunk 2020: Firestorm Stormfront / Cyberpunk RED Core Rulebook (cronología oficial, inicio de la Cuarta Guerra Corporativa en 2021)',
    source:
      'R. Talsorian Games — Cyberpunk RED / Firestorm (cronología oficial del universo Cyberpunk)',
    sourceUrl: 'https://rtalsoriangames.com/cyberpunk/',
    secondarySourceUrl: 'https://cyberpunk.fandom.com/wiki/Fourth_Corporate_War',
    referenceYearRationale:
      'Corrección documental respecto al año propuesto 2022: la cronología oficial de Mike Pondsmith y R. Talsorian Games (Firestorm / Cyberpunk RED) fecha el estallido formal de la Cuarta Guerra Corporativa a finales de 2021 con la guerra encubierta CINO/OTEC por IHAG y la entrada de Militech y Arasaka, aunque la «guerra caliente» abierta se generaliza en 2022.',
    continuityNotes:
      'Corrección verificada (2022 → 2021). Claramente diferenciada de la destrucción nuclear de la torre de Arasaka en 2023 y de la historia de David Martinez en 2076.',
  },

  // ─── TANDA 4 (6 cartas: #20–#25) ────────────────────────────────────────────
  {
    order: 20,
    tanda: 4,
    id: 'cyberpunk_arasaka_tower_destroyed',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Cyberpunk: Edgerunners',
    workOrContinuity: 'Universo oficial Cyberpunk (R. Talsorian Games: Cyberpunk RED / Cyberpunk 2077 & Edgerunners)',
    title: 'Destrucción de la torre de Arasaka en Night City',
    description:
      'Durante el asalto encubierto al cuartel general de Arasaka en Night City, una detonación nuclear arrasa el rascacielos corporativo y tiñe de rojo el cielo de la ciudad.',
    category: 'manga_scifi',
    illustrationId: 'manga_cyberpunk_arasaka_tower_destroyed',
    artworkPath: '/assets/manga-temporal-25/manga_cyberpunk_arasaka_tower_destroyed.webp',
    stagingWebpPath: 'tanda_04/manga_cyberpunk_arasaka_tower_destroyed.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2023,
    proposedYear: 2023,
    yearCorrected: false,
    nativeDateLabel: '20 de agosto de 2023',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'R. Talsorian Games — Cyberpunk RED Core Rulebook («Fall of the Towers», 20 de agosto de 2023) / Cyberpunk 2077',
    source:
      'R. Talsorian Games — Cyberpunk RED / CD Projekt RED — Cyberpunk 2077',
    sourceUrl: 'https://rtalsoriangames.com/cyberpunk/',
    secondarySourceUrl: 'https://cyberpunk.fandom.com/wiki/Night_City_Holocaust',
    referenceYearRationale:
      'Fecha oficial exacta del canon Cyberpunk: el 20 de agosto de 2023 se produce el Holocausto de Night City y la destrucción nuclear de la torre de Arasaka, dando inicio al «Tiempo del Rojo».',
    continuityNotes:
      'Acontecimiento histórico emblemático distinto del estallido de la guerra en 2021 y cincuenta y tres años anterior a Edgerunners (2076).',
  },
  {
    order: 21,
    tanda: 4,
    id: 'mahouka_third_world_war_begins',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'The Irregular at Magic High School',
    workOrContinuity: 'The Irregular at Magic High School (novela ligera oficial de Tsutomu Satō — Dengeki Bunko)',
    title: 'Comienza la Tercera Guerra Mundial',
    description:
      'Tras décadas de enfriamiento climático y escasez global de recursos, el estallido militar entre grandes potencias precipita al planeta en un conflicto mundial de escala sin precedentes.',
    category: 'manga_guerra',
    illustrationId: 'manga_mahouka_third_world_war_begins',
    artworkPath: '/assets/manga-temporal-25/manga_mahouka_third_world_war_begins.webp',
    stagingWebpPath: 'tanda_04/manga_mahouka_third_world_war_begins.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2045,
    proposedYear: 2045,
    yearCorrected: false,
    nativeDateLabel: '2045',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'The Irregular at Magic High School (novela ligera de Tsutomu Satō, Dengeki Bunko — trasfondo histórico oficial, 2045)',
    source:
      'Tsutomu Satō / Dengeki Bunko — The Irregular at Magic High School (cronología oficial)',
    sourceUrl: 'https://en.wikipedia.org/wiki/The_Irregular_at_Magic_High_School',
    secondarySourceUrl: 'https://mahouka-koukou-no-rettousei.fandom.com/wiki/World_War_III',
    referenceYearRationale:
      'La cronología oficial de Dengeki Bunko fija en 2045 el inicio de la Tercera Guerra Mundial, conflicto de veinte años que reconfiguró el orden político previo a 2095.',
    continuityNotes:
      'Hito diferenciado de la fundación de la Asociación Internacional de Magia (2046), el colapso del Gran Han (2064) y el fin de la guerra (2065).',
  },
  {
    order: 22,
    tanda: 4,
    id: 'mahouka_international_magic_association',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'The Irregular at Magic High School',
    workOrContinuity: 'The Irregular at Magic High School (novela ligera oficial de Tsutomu Satō — Dengeki Bunko)',
    title: 'Se funda la Asociación Internacional de Magia',
    description:
      'Representantes mágicos del mundo establecen en Londres un organismo supranacional comprometido a neutralizar armas nucleares, consagrando a los magos como poder estratégico decisivo.',
    category: 'manga_historia',
    illustrationId: 'manga_mahouka_international_magic_association',
    artworkPath: '/assets/manga-temporal-25/manga_mahouka_international_magic_association.webp',
    stagingWebpPath: 'tanda_04/manga_mahouka_international_magic_association.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2046,
    proposedYear: 2046,
    yearCorrected: false,
    nativeDateLabel: '2046',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'The Irregular at Magic High School (novela ligera de Tsutomu Satō, Dengeki Bunko — fundación en Londres en 2046)',
    source:
      'Tsutomu Satō / Dengeki Bunko — The Irregular at Magic High School (cronología oficial)',
    sourceUrl: 'https://mahouka-koukou-no-rettousei.fandom.com/wiki/International_Magic_Association',
    secondarySourceUrl: 'https://mahouka-koukou-no-rettousei.fandom.com/wiki/World_War_III',
    referenceYearRationale:
      'Documentada en los materiales oficiales de Dengeki Bunko en el año 2046, un año después del estallido de la Tercera Guerra Mundial, para frenar la escalada nuclear.',
    continuityNotes:
      'Hito institucional y diplomático completamente distinto de los acontecimientos bélicos de 2045, 2064 y 2065.',
  },
  {
    order: 23,
    tanda: 4,
    id: 'mahouka_great_han_collapse',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'The Irregular at Magic High School',
    workOrContinuity: 'The Irregular at Magic High School (novela ligera oficial de Tsutomu Satō — Dengeki Bunko)',
    title: 'Colapsa el Gran Han y es anexionado por la Gran Alianza Asiática',
    description:
      'Tras años de asedio y derrumbe interno, el estado meridional del Gran Han sucumbe y queda absorbido bajo el dominio continental de la emergente Gran Alianza Asiática.',
    category: 'manga_guerra',
    illustrationId: 'manga_mahouka_great_han_collapse',
    artworkPath: '/assets/manga-temporal-25/manga_mahouka_great_han_collapse.webp',
    stagingWebpPath: 'tanda_04/manga_mahouka_great_han_collapse.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2064,
    proposedYear: 2064,
    yearCorrected: false,
    nativeDateLabel: '2064',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'The Irregular at Magic High School (novela ligera de Tsutomu Satō, Dengeki Bunko — anexión de Dahan en 2064)',
    source:
      'Tsutomu Satō / Dengeki Bunko — The Irregular at Magic High School (cronología oficial)',
    sourceUrl: 'https://mahouka-koukou-no-rettousei.fandom.com/wiki/Great_Asian_Alliance',
    secondarySourceUrl: 'https://mahouka-koukou-no-rettousei.fandom.com/wiki/World_War_III',
    referenceYearRationale:
      'La cronología oficial de la obra ubica en 2064 la caída del Gran Han (Dahan) y su absorción por la Gran Alianza Asiática, acontecimiento decisivo del tramo final de la Tercera Guerra Mundial.',
    continuityNotes:
      'Precede en un año al armisticio definitivo de 2065 y configura el bloque asiático antagonista de 2095.',
  },
  {
    order: 24,
    tanda: 4,
    id: 'mahouka_third_world_war_ends',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'The Irregular at Magic High School',
    workOrContinuity: 'The Irregular at Magic High School (novela ligera oficial de Tsutomu Satō — Dengeki Bunko)',
    title: 'Finaliza la Tercera Guerra Mundial',
    description:
      'Exhaustas tras veinte años de devastación que reducen drásticamente la población terrestre, las grandes potencias firman el fin de las hostilidades y consolidan las fronteras de la nueva era mágica.',
    category: 'manga_historia',
    illustrationId: 'manga_mahouka_third_world_war_ends',
    artworkPath: '/assets/manga-temporal-25/manga_mahouka_third_world_war_ends.webp',
    stagingWebpPath: 'tanda_04/manga_mahouka_third_world_war_ends.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2065,
    proposedYear: 2065,
    yearCorrected: false,
    nativeDateLabel: '2065',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'The Irregular at Magic High School (novela ligera de Tsutomu Satō, Dengeki Bunko — fin de la Tercera Guerra Mundial en 2065)',
    source:
      'Tsutomu Satō / Dengeki Bunko — The Irregular at Magic High School (cronología oficial)',
    sourceUrl: 'https://en.wikipedia.org/wiki/The_Irregular_at_Magic_High_School',
    secondarySourceUrl: 'https://mahouka-koukou-no-rettousei.fandom.com/wiki/World_War_III',
    referenceYearRationale:
      'La cronología oficial de Dengeki Bunko establece el cierre de la Tercera Guerra Mundial en 2065, treinta años antes de la entrada de Tatsuya y Miyuki en la Primera Preparatoria (2095).',
    continuityNotes:
      'Cierra la secuencia geopolítica de cuatro cartas diferenciadas (2045, 2046, 2064, 2065) coherentes con Scorched Halloween (2095).',
  },
  {
    order: 25,
    tanda: 4,
    id: 'sao_yuna_first_live',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Sword Art Online',
    workOrContinuity: 'Sword Art Online The Movie: Ordinal Scale (Aniplex / A-1 Pictures — canon oficial de Reki Kawahara)',
    title: 'Yuna celebra su primer concierto en el mundo real',
    description:
      'Bajo la cúpula luminosa del estadio repleto de espectadores con dispositivos Augma, la diva de realidad aumentada Yuna despliega su primer concierto en vivo en el mundo real.',
    category: 'manga_scifi',
    illustrationId: 'manga_sao_yuna_first_live',
    artworkPath: '/assets/manga-temporal-25/manga_sao_yuna_first_live.webp',
    stagingWebpPath: 'tanda_04/manga_sao_yuna_first_live.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2026,
    proposedYear: 2026,
    yearCorrected: false,
    nativeDateLabel: '29 de abril de 2026',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Sword Art Online The Movie: Ordinal Scale (Aniplex, 2017 — concierto oficial «Yuna First Live» el 29 de abril de 2026)',
    source:
      'Aniplex / Reki Kawahara — Sword Art Online The Movie: Ordinal Scale (Anime News Network / Mantan Web)',
    sourceUrl: 'https://www.animenewsnetwork.com/',
    secondarySourceUrl: 'https://swordartonline.fandom.com/wiki/Yuna_First_Live',
    referenceYearRationale:
      'Fecha oficial exacta de la película canónica Sword Art Online: Ordinal Scale: el primer concierto de Yuna en el estadio real (Yuna First Live) tiene lugar el 29 de abril de 2026, cuatro años después del incidente de Aincrad (2022).',
    continuityNotes:
      'Totalmente coherente con la carta base `manga_sao_lanzamiento_aincrad` (2022).',
  },
] as const;

export const MANGA_TEMPORAL_EXPANSION_25_PACK = {
  id: 'manga_temporal_expansion_25_staged',
  name: 'CRONOCOMIC MANGA — Expansión Temporal de 25 Cartas (Staging independiente)',
  version: '1.0-temporal-25-staged',
  edition: 'manga' as const,
  status: 'isolated_staging_pending_review' as const,
  activeInGame: false as const,
  integratedInCandidate100: false as const,
  stagingDir: 'manga_temporal_expansion_25',
  totalCards: MANGA_TEMPORAL_EXPANSION_25_RECORDS.length,
  cards: MANGA_TEMPORAL_EXPANSION_25_RECORDS,
} as const;
