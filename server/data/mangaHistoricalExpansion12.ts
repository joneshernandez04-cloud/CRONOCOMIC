import type { MangaCardRecord } from './mangaCards.ts';

/**
 * CRONOCOMIC MANGA — EXPANSIÓN HISTÓRICA DE 12 CARTAS (STAGING AISLADO · NO ACTIVO)
 *
 * REGLAS DE AISLAMIENTO, CRONOLOGÍA Y PREPARACIÓN PARA INTEGRACIÓN CONJUNTA:
 * - Contiene EXCLUSIVAMENTE los 12 acontecimientos históricos aprobados.
 * - Permanece totalmente aislado del mazo activo congelado de 72 cartas (`server/data/mangaCards.ts`,
 *   `server/data/catalogRegistry.ts`), del catálogo candidato integrado de 100 cartas
 *   (`server/data/mangaCardsExpansion28.ts`, `server/data/mangaCardsCandidate100.ts`), del
 *   Bloque 1.0 de 18 cartas (`mangaExpansionBlock1Dated15.ts`, `mangaExpansionBlock1Pending3.ts`)
 *   y de la Expansión Temporal de 25 cartas (`mangaTemporalExpansion25.ts`).
 * - Regla cronológica definitiva 1.0: `year` es la única fuente numérica de verdad cronológica.
 *   Sin `gameYear`, sin anclas artificiales ni conversión de calendarios ficticios.
 * - Las 12 ilustraciones finales WebP q85 (1200×900 px, sRGB, full-bleed) están consolidadas
 *   en `/assets/manga-historical-12/` (Lote 3; staging intacto y mazo inactivo en juego).
 */

export type HistoricalDateClassification = 'confirmada' | 'aproximada' | 'reconstruida';

export interface MangaHistoricalCardRecord extends MangaCardRecord {
  /** Orden editorial dentro de la expansión histórica (1..12). */
  order: number;
  /** Tanda de producción artística (T1: 6, T2: 6). */
  tanda: 1 | 2;
  /** Expresión legible de la fecha en el calendario original o histórico. */
  nativeDateLabel: string;
  /** Clasificación documental: Confirmada / Aproximada / Reconstruida. */
  dateClassification: HistoricalDateClassification;
  /** Año propuesto inicialmente antes de la auditoría documental. */
  proposedYear: number;
  /** Indica si el año fue corregido tras la verificación documental. */
  yearCorrected: boolean;
  /** Año de referencia empleado en reconstrucciones (null si es fecha directa). */
  referenceYear: number | null;
  /** Operación matemática cuando procede (null si es fecha directa). */
  calculationFormula: string | null;
  /** Segunda fuente documental de contraste. */
  secondarySourceUrl: string;
  /** Ruta relativa del WebP q85 definitivo dentro de `manga_historical_expansion_12/`. */
  stagingWebpPath: string;
  /** Estado explícito de recurso visual consolidado en public/assets (inactivo en juego). */
  artworkStatus: 'candidate_art_integrated';
}

export const MANGA_HISTORICAL_EXPANSION_12_RECORDS: readonly MangaHistoricalCardRecord[] = [
  // ─── TANDA 1 (6 cartas: #01–#06) ────────────────────────────────────────────
  {
    order: 1,
    tanda: 1,
    id: 'fairy_tail_guild_founded',
    edition: 'manga',
    calendarSystem: 'fairy_tail_x',
    franchise: 'Fairy Tail',
    workOrContinuity: 'Fairy Tail Zerø (manga precuela oficial de Hiro Mashima · Calendario X de Earth Land)',
    title: 'Mavis Vermillion funda el gremio Fairy Tail',
    description:
      'En la ciudad de Magnolia, Mavis Vermillion se reúne con Yuri Dreyar, Precht Gaebolg y Warrod Sequen para levantar el gremio Fairy Tail y asumir el cargo de primera maestra.',
    category: 'manga_historia',
    illustrationId: 'manga_fairy_tail_guild_founded',
    artworkPath: '/assets/manga-historical-12/manga_fairy_tail_guild_founded.webp',
    stagingWebpPath: 'tanda_01/manga_fairy_tail_guild_founded.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 686,
    proposedYear: 686,
    yearCorrected: false,
    nativeDateLabel: 'Abril de X686',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Fairy Tail Zerø, Cap. 13 «Eternal Adventures» (Hiro Mashima · Kodansha, abril de X686)',
    source: 'Hiro Mashima — Fairy Tail Zerø (Kodansha) · Cronología oficial Calendario X',
    sourceUrl: 'https://fairytail.fandom.com/wiki/Fairy_Tail_(Guild)',
    secondarySourceUrl: 'https://fairytail.fandom.com/wiki/Timeline',
    referenceYearRationale:
      'Fecha oficial explícita del manga precuela Fairy Tail Zerø: Mavis Vermillion, Yuri, Precht y Warrod fundan el gremio Fairy Tail en abril del año X686 en Magnolia.',
    continuityNotes:
      'Coherente con los registros existentes de Fairy Tail (X377 plan de Eclipse, X777 desaparición de dragones, X784 llegada de Lucy y X791 Puerta Eclipse).',
  },
  {
    order: 2,
    tanda: 1,
    id: 'fairy_tail_trade_war_ends',
    edition: 'manga',
    calendarSystem: 'fairy_tail_x',
    franchise: 'Fairy Tail',
    workOrContinuity: 'Fairy Tail Zerø / Fairy Tail (manga original de Hiro Mashima · Calendario X de Earth Land)',
    title: 'Finaliza la Segunda Guerra Comercial y se firma el Tratado entre Gremios',
    description:
      'Tras la intervención estratégica de los magos en el conflicto de Fiore, concluye la Segunda Guerra Comercial y se promulga el tratado que prohíbe los enfrentamientos armados entre gremios.',
    category: 'manga_guerra',
    illustrationId: 'manga_fairy_tail_trade_war_ends',
    artworkPath: '/assets/manga-historical-12/manga_fairy_tail_trade_war_ends.webp',
    stagingWebpPath: 'tanda_01/manga_fairy_tail_trade_war_ends.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 690,
    proposedYear: 690,
    yearCorrected: false,
    nativeDateLabel: 'Mayo de X690',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Fairy Tail Zerø / Fairy Tail (cronología oficial de la Segunda Guerra Comercial, julio de X686 – mayo de X690, y Tratado de Prohibición de Disputas entre Gremios)',
    source: 'Hiro Mashima — Fairy Tail / Fairy Tail Zerø (Kodansha) · Cronología oficial Calendario X',
    sourceUrl: 'https://fairytail.fandom.com/wiki/Second_Trade_War',
    secondarySourceUrl: 'https://fairytail.fandom.com/wiki/Timeline',
    referenceYearRationale:
      'La cronología oficial de Fairy Tail fija el fin de la Segunda Guerra Comercial y la firma del Tratado de Prohibición de Disputas entre Gremios (Inter-Guild Dispute Interdiction Treaty) en mayo de X690.',
    continuityNotes:
      'Acontecimiento geopolítico y diplomático posterior en cuatro años a la fundación de Fairy Tail (X686), sin solapamiento con las cartas existentes.',
  },
  {
    order: 3,
    tanda: 1,
    id: 'aot_karl_fritz_walls',
    edition: 'manga',
    calendarSystem: 'aot_paradis',
    franchise: 'Attack on Titan',
    workOrContinuity: 'Attack on Titan / Shingeki no Kyojin (manga original de Hajime Isayama — calendario interno de Paradis/Marley)',
    title: 'Karl Fritz levanta las tres murallas de la isla Paradis',
    description:
      'Poniendo fin a la Gran Guerra de los Titanes, el rey Karl Fritz conduce a su pueblo hasta la isla Paradis y ordena a millones de Titanes Colosales alzarse para formar los tres muros concéntricos.',
    category: 'manga_historia',
    illustrationId: 'manga_aot_karl_fritz_walls',
    artworkPath: '/assets/manga-historical-12/manga_aot_karl_fritz_walls.webp',
    stagingWebpPath: 'tanda_01/manga_aot_karl_fritz_walls.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 743,
    proposedYear: 743,
    yearCorrected: false,
    nativeDateLabel: 'c. Año 743 (reconstrucción secundaria de calendario interno)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 850,
    calculationFormula: '850 - 107 = 743 (ciento siete años de paz detrás de las murallas referidos en Año 850)',
    primaryReference:
      'Attack on Titan (manga cap. 1, cap. 18 y caps. 99–100 discurso de Willy Tybur sobre el éxodo del rey Karl Fritz; Attack on Titan Character Encyclopedia)',
    source: 'Hajime Isayama — Attack on Titan · Reconstrucción cronológica (Character Encyclopedia / Attack on Titan Wiki)',
    sourceUrl: 'https://attackontitan.fandom.com/wiki/Timeline',
    secondarySourceUrl: 'https://attackontitan.fandom.com/wiki/Karl_Fritz',
    referenceYearRationale:
      'El manga no imprime directamente el número «743», pero indica en el año 850 que la humanidad ha vivido 107 años tras las murallas (850 - 107 = 743), consolidado como c. Año 743 en guías oficiales y cronologías secundarias. Se clasifica expresamente como fecha reconstruida.',
    continuityNotes:
      'Puente histórico entre el origen de Ymir (-1150, expansión temporal) y la caída de la Muralla María (845, expansión de 28 cartas).',
  },
  {
    order: 4,
    tanda: 1,
    id: 'vinland_erik_red_greenland',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Vinland Saga',
    workOrContinuity: 'Vinland Saga (manga histórico de Makoto Yukimura — trasfondo histórico de las sagas islandesas)',
    title: 'Erik el Rojo establece una colonia nórdica en Groenlandia',
    description:
      'Desterrado de Islandia, el navegante Erik el Rojo encabeza una flota de colonos hacia las costas heladas de Groenlandia y funda el primer asentamiento nórdico permanente en la isla.',
    category: 'manga_historia',
    illustrationId: 'manga_vinland_erik_red_greenland',
    artworkPath: '/assets/manga-historical-12/manga_vinland_erik_red_greenland.webp',
    stagingWebpPath: 'tanda_01/manga_vinland_erik_red_greenland.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 986,
    proposedYear: 986,
    yearCorrected: false,
    nativeDateLabel: 'c. 986 (estimación histórica sagas islandesas)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'aproximada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Saga de Erik el Rojo y Saga de los Groenlandeses (c. 985–986) · Marco histórico previo a Vinland Saga (Makoto Yukimura)',
    source: 'Encyclopædia Britannica — Erik the Red · Sagas islandesas (trasfondo de Vinland Saga)',
    sourceUrl: 'https://www.britannica.com/biography/Erik-the-Red',
    secondarySourceUrl: 'https://en.wikipedia.org/wiki/Erik_the_Red',
    referenceYearRationale:
      'Las fuentes históricas medievales (Íslendingabók y sagas islandesas) sitúan la expedición colonizadora de Erik el Rojo a Groenlandia hacia 985–986. Se conserva 986 documentado expresamente como fecha histórica aproximada.',
    continuityNotes:
      'Antecedente directo del viaje de su hijo Leif Erikson a Vinland (c. 1000) y de los hechos de Thorfinn en 1002, 1013 y 1018.',
  },
  {
    order: 5,
    tanda: 1,
    id: 'vinland_leif_erikson_vinland',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Vinland Saga',
    workOrContinuity: 'Vinland Saga (manga histórico de Makoto Yukimura — prólogo y relatos de Leif Erikson)',
    title: 'Leif Erikson alcanza las costas de Vinland',
    description:
      'Siguiendo las corrientes del Atlántico norte en su drakkar, el explorador Leif Erikson avista bosques vírgenes y desembarca en las tierras occidentales que bautiza como Vinland.',
    category: 'manga_historia',
    illustrationId: 'manga_vinland_leif_erikson_vinland',
    artworkPath: '/assets/manga-historical-12/manga_vinland_leif_erikson_vinland.webp',
    stagingWebpPath: 'tanda_01/manga_vinland_leif_erikson_vinland.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1000,
    proposedYear: 1000,
    yearCorrected: false,
    nativeDateLabel: 'c. 1000 (estimación histórica sagas islandesas)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'aproximada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Vinland Saga (Vol. 1, relatos de Leif Erikson en Islandia) · Saga de los Groenlandeses y Encyclopædia Britannica (c. 1000)',
    source: 'Encyclopædia Britannica — Leif Erikson · Vinland Saga (Makoto Yukimura)',
    sourceUrl: 'https://www.britannica.com/biography/Leif-Erikson',
    secondarySourceUrl: 'https://www.britannica.com/place/Vinland',
    referenceYearRationale:
      'Tanto la historiografía académica como el marco narrativo de Vinland Saga fechan el arribo de Leif Erikson a Vinland alrededor del año 1000 d. C. Se conserva 1000 etiquetado expresamente como fecha histórica aproximada.',
    continuityNotes:
      'Escena de exploración y descubrimiento marítimo, diferenciada de la fundación colonial de Groenlandia (c. 986) y dos años anterior a la emboscada a Thors (1002).',
  },
  {
    order: 6,
    tanda: 1,
    id: 'inuyasha_naraku_separates_kikyo',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'InuYasha',
    workOrContinuity: 'InuYasha (manga original de Rumiko Takahashi — período Sengoku de Japón)',
    title: 'La traición de Naraku enfrenta y separa a Inuyasha y Kikyo',
    description:
      'Suplantando sus apariencias mediante un engaño despiadado, el medio demonio Naraku siembra el odio entre Inuyasha y la sacerdotisa Kikyo, precipitando la herida mortal y el sello en el Árbol Sagrado.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_inuyasha_naraku_separates_kikyo',
    artworkPath: '/assets/manga-historical-12/manga_inuyasha_naraku_separates_kikyo.webp',
    stagingWebpPath: 'tanda_01/manga_inuyasha_naraku_separates_kikyo.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1515,
    proposedYear: 1515,
    yearCorrected: false,
    nativeDateLabel: 'c. 1515 (reconstrucción aproximada del período Sengoku)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateClassification: 'reconstruida',
    referenceYear: 1565,
    calculationFormula: '1565 - 50 = 1515 (cincuenta años antes de la trama principal situada hacia mediados de la década de 1560)',
    primaryReference:
      'InuYasha, Vol. 1, Cap. 1 y flashbacks del arco de Naraku/Kikyo (Rumiko Takahashi · Weekly Shōnen Sunday, cincuenta años antes del despertar de Inuyasha)',
    source: 'Rumiko Takahashi — InuYasha (Shogakukan) · Reconstrucción cronológica relativa Sengoku',
    sourceUrl: 'https://en.wikipedia.org/wiki/Inuyasha',
    secondarySourceUrl: 'https://inuyasha.fandom.com/wiki/Timeline',
    referenceYearRationale:
      'Rumiko Takahashi sitúa la trama principal en el período Sengoku sin imprimir un año gregoriano exacto, y establece de forma inequívoca que el engaño de Naraku y el sellado de Inuyasha sucedieron exactamente cincuenta años antes. Usando la referencia de trabajo 1565: 1565 - 50 = 1515. Clasificada como reconstrucción aproximada, nunca fecha oficial impresa.',
    continuityNotes:
      'Primera carta de la franquicia InuYasha en el ecosistema CRONOCOMIC MANGA; verificar continuidad si se añaden futuras cartas del período Sengoku principal.',
  },

  // ─── TANDA 2 (6 cartas: #07–#12) ────────────────────────────────────────────
  {
    order: 7,
    tanda: 2,
    id: 'vagabond_musashi_kojiro_duel',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Vagabond',
    workOrContinuity: 'Vagabond (manga histórico de Takehiko Inoue / ciclo histórico de Miyamoto Musashi)',
    title: 'Miyamoto Musashi y Sasaki Kojiro se enfrentan en Ganryujima',
    description:
      'Sobre la orilla azotada por la marea de la isla Ganryujima, Miyamoto Musashi empuña un remo tallado en madera frente a la larga espada de Sasaki Kojiro en el duelo más célebre de Japón.',
    category: 'manga_accion',
    illustrationId: 'manga_vagabond_musashi_kojiro_duel',
    artworkPath: '/assets/manga-historical-12/manga_vagabond_musashi_kojiro_duel.webp',
    stagingWebpPath: 'tanda_02/manga_vagabond_musashi_kojiro_duel.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1612,
    proposedYear: 1612,
    yearCorrected: false,
    nativeDateLabel: '13 de abril de 1612 (Keichō 17)',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Crónicas históricas Nitenki y Bushū Denraiki (duelo de Ganryūjima, 13 de abril de 1612) · Horizonte narrativo de Vagabond (Takehiko Inoue)',
    source: 'Encyclopædia Britannica — Miyamoto Musashi · Crónicas históricas del duelo de Ganryūjima',
    sourceUrl: 'https://www.britannica.com/biography/Miyamoto-Musashi',
    secondarySourceUrl: 'https://en.wikipedia.org/wiki/Miyamoto_Musashi',
    referenceYearRationale:
      'Fecha histórica confirmada: el duelo de Ganryūjima entre Miyamoto Musashi y Sasaki Kojirō tuvo lugar el 13 de abril de 1612 (decimotercer día del cuarto mes del año Keichō 17).',
    continuityNotes:
      'Nota documental: el manga Vagabond de Takehiko Inoue entró en pausa indefinida antes de dibujar este duelo, pero toda su estructura histórica converge hacia Ganryūjima (1612). Totalmente distinto de Sekigahara (1600) y Yoshioka (1604).',
  },
  {
    order: 8,
    tanda: 2,
    id: 'vagabond_five_rings_completed',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Vagabond',
    workOrContinuity: 'Vagabond (marco histórico y epílogo temático de Miyamoto Musashi)',
    title: 'Miyamoto Musashi concluye El libro de los cinco anillos',
    description:
      'Retirado en la solitaria cueva de Reigandō durante el ocaso de su vida, un anciano Miyamoto Musashi da las últimas pinceladas a su tratado definitivo sobre la estrategia y el camino de la espada.',
    category: 'manga_historia',
    illustrationId: 'manga_vagabond_five_rings_completed',
    artworkPath: '/assets/manga-historical-12/manga_vagabond_five_rings_completed.webp',
    stagingWebpPath: 'tanda_02/manga_vagabond_five_rings_completed.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1645,
    proposedYear: 1645,
    yearCorrected: false,
    nativeDateLabel: 'Mayo de 1645',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Miyamoto Musashi — Go Rin no Sho (El libro de los cinco anillos, redactado en la cueva Reigandō entre 1643 y mayo de 1645, entregado a Terao Magonojō poco antes de su muerte)',
    source: 'Encyclopædia Britannica — The Book of Five Rings / Miyamoto Musashi',
    sourceUrl: 'https://www.britannica.com/topic/The-Book-of-Five-Rings',
    secondarySourceUrl: 'https://en.wikipedia.org/wiki/The_Book_of_Five_Rings',
    referenceYearRationale:
      'Año histórico confirmado de culminación del manuscrito Go Rin no Sho (mayo de 1645, semanas antes del fallecimiento de Musashi en junio de 1645).',
    continuityNotes:
      'Contraste visual y narrativo absoluto frente a Ganryūjima (1612): serenidad contemplativa y legado filosófico en Reigandō.',
  },
  {
    order: 9,
    tanda: 2,
    id: '20th_century_boys_osaka_expo',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: '20th Century Boys',
    workOrContinuity: '20th Century Boys / 21st Century Boys (manga original de Naoki Urasawa)',
    title: 'La Exposición Universal de Osaka y la gran mentira infantil',
    description:
      'Mientras la futurista Torre del Sol deslumbra en la Exposición de Osaka, las mentiras y envidias de infancia entre Kenji y sus compañeros siembran el rencor que dará origen a la secta de Amigo.',
    category: 'manga_misterio',
    illustrationId: 'manga_20th_century_boys_osaka_expo',
    artworkPath: '/assets/manga-historical-12/manga_20th_century_boys_osaka_expo.webp',
    stagingWebpPath: 'tanda_02/manga_20th_century_boys_osaka_expo.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1970,
    proposedYear: 1970,
    yearCorrected: false,
    nativeDateLabel: '1970 (Expo ’70 de Osaka)',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      '20th Century Boys (manga de Naoki Urasawa — flashbacks de la Expo ’70 de Osaka y «la gran mentira» de Fukubei) · Exposición Universal de Osaka (marzo–septiembre de 1970)',
    source: 'Naoki Urasawa — 20th Century Boys (Shogakukan) · Exposición Universal de Osaka 1970',
    sourceUrl: 'https://en.wikipedia.org/wiki/20th_Century_Boys',
    secondarySourceUrl: 'https://en.wikipedia.org/wiki/Expo_%2770',
    referenceYearRationale:
      'Año histórico y narrativo explícitamente confirmado: la Expo ’70 de Osaka tuvo lugar en 1970 y constituye el eje simbólico de la infancia de Kenji y de la mentira fundacional de Fukubei.',
    continuityNotes:
      'Verificado contra las tres cartas existentes de 20th Century Boys en mangaCards.ts (1969 Libro de las Profecías, 2000 Nochevieja Sangrienta, 2017 regreso de Kenji): cero duplicación.',
  },
  {
    order: 10,
    tanda: 2,
    id: 'tokyo_revengers_toman_founded',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Tokyo Revengers',
    workOrContinuity: 'Tokyo Revengers (manga original de Ken Wakui — Kodansha)',
    title: 'Se funda la pandilla Tokyo Manji (Toman)',
    description:
      'En un santuario tokiota, seis amigos liderados por Mikey y Draken sellan su pacto de lealtad y fundan la Tokyo Manji Gang con la promesa de protegerse mutuamente y marcar una nueva era.',
    category: 'manga_accion',
    illustrationId: 'manga_tokyo_revengers_toman_founded',
    artworkPath: '/assets/manga-historical-12/manga_tokyo_revengers_toman_founded.webp',
    stagingWebpPath: 'tanda_02/manga_tokyo_revengers_toman_founded.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2003,
    proposedYear: 2003,
    yearCorrected: false,
    nativeDateLabel: '19 de junio de 2003',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Tokyo Revengers (manga de Ken Wakui, flashbacks de la fundación de Toman en arco Black Dragons y Cap. 242 — 19 de junio de 2003)',
    source: 'Ken Wakui — Tokyo Revengers (Kodansha) · Cronología oficial del manga',
    sourceUrl: 'https://tokyorevengers.fandom.com/wiki/Tokyo_Manji_Gang',
    secondarySourceUrl: 'https://en.wikipedia.org/wiki/Tokyo_Revengers',
    referenceYearRationale:
      'Fecha explícita confirmada en los flashbacks del manga (incluyendo el capítulo 242 y el arco Black Dragons): Mikey, Draken, Baji, Mitsuya, Pah-chin y Kazutora fundan la Tokyo Manji Gang el 19 de junio de 2003.',
    continuityNotes:
      'Antecedente directo en dos años de la carta existente `manga_tokyo_revengers_pasado` (2005, cuando Takemichi conoce a Mikey y Draken).',
  },
  {
    order: 11,
    tanda: 2,
    id: 'evangelion_fuyutsuki_joins_gehirn',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Neon Genesis Evangelion',
    workOrContinuity: 'Neon Genesis Evangelion (serie anime original de Gainax — Episodio 21)',
    title: 'Fuyutsuki descubre GEHIRN y el proyecto Evangelion',
    description:
      'Al confrontar a Gendo por los secretos del Segundo Impacto, el profesor Kozo Fuyutsuki desciende a las instalaciones subterráneas de Hakone, conoce a GEHIRN y contempla el colosal proyecto Evangelion.',
    category: 'manga_scifi',
    illustrationId: 'manga_evangelion_fuyutsuki_joins_gehirn',
    artworkPath: '/assets/manga-historical-12/manga_evangelion_fuyutsuki_joins_gehirn.webp',
    stagingWebpPath: 'tanda_02/manga_evangelion_fuyutsuki_joins_gehirn.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2003,
    proposedYear: 2003,
    yearCorrected: false,
    nativeDateLabel: '2003 (Episodio 21)',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Neon Genesis Evangelion, Episodio 21 «He Was Aware That He Was Still a Child» / «The Birth of NERV» (Gainax, 1996 — rótulo en pantalla «2003»)',
    source: 'Gainax — Neon Genesis Evangelion (Episodio 21) · Cronología oficial (EvaGeeks / Evangelion Chronicle)',
    sourceUrl: 'https://wiki.evageeks.org/Episode_21',
    secondarySourceUrl: 'https://en.wikipedia.org/wiki/He_Was_Aware_That_He_Was_Still_a_Child',
    referenceYearRationale:
      'El año 2003 aparece expresamente rotulado en pantalla durante los flashbacks de Fuyutsuki en el Episodio 21 del anime original y se confirma en los materiales suplementarios oficiales (Evangelion Chronicle / Red Cross Book). Empate cronológico válido en 2003 con la fundación de Toman.',
    continuityNotes:
      'Secuencia histórica exacta entre el Segundo Impacto (2000), el experimento de contacto de Yui (2004) y la llegada de Shinji a Tokio-3 (2015).',
  },
  {
    order: 12,
    tanda: 2,
    id: 'evangelion_yui_unit01_contact',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Neon Genesis Evangelion',
    workOrContinuity: 'Neon Genesis Evangelion (serie anime original de Gainax — Episodio 21)',
    title: 'Yui Ikari desaparece en el experimento de contacto con la Unidad Evangelion',
    description:
      'Durante una prueba de sincronización en el laboratorio subterráneo de GEHIRN, Yui Ikari se somete al experimento de contacto con el prototipo biomecánico y su cuerpo se desvanece ante la mirada de Gendo, Fuyutsuki y el pequeño Shinji.',
    category: 'manga_scifi',
    illustrationId: 'manga_evangelion_yui_unit01_contact',
    artworkPath: '/assets/manga-historical-12/manga_evangelion_yui_unit01_contact.webp',
    stagingWebpPath: 'tanda_02/manga_evangelion_yui_unit01_contact.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2004,
    proposedYear: 2004,
    yearCorrected: false,
    nativeDateLabel: '2004 (Episodio 21)',
    dateApproximate: false,
    dateCertainty: 'exacta',
    dateClassification: 'confirmada',
    referenceYear: null,
    calculationFormula: null,
    primaryReference:
      'Neon Genesis Evangelion, Episodio 21 «He Was Aware That He Was Still a Child» (Gainax, 1996 — rótulo en pantalla «2004», Laboratorio Subterráneo de Hakone)',
    source: 'Gainax — Neon Genesis Evangelion (Episodio 21) · Cronología oficial (EvaGeeks / Evangelion Chronicle)',
    sourceUrl: 'https://wiki.evageeks.org/Episode_21',
    secondarySourceUrl: 'https://evangelion.fandom.com/wiki/Contact_Experiment',
    referenceYearRationale:
      'Fecha oficial confirmada explícitamente mediante rótulo cronológico en pantalla («2004») en el Episodio 21 de la serie original y corroborada en las cronologías complementarias oficiales.',
    continuityNotes:
      'Acontecimiento experimental y científico estrictamente diferenciado del descubrimiento de GEHIRN (2003) y del combate contra Sachiel (2015). El título evita el dígito «01» para mantener higiene absoluta sin cifras visibles en la carta oculta.',
  },
] as const;

export const MANGA_HISTORICAL_EXPANSION_12_PACK = {
  id: 'manga_historical_expansion_12_staged',
  name: 'CRONOCOMIC MANGA — Expansión Histórica de 12 Cartas (Staging independiente)',
  version: '1.0-historical-12-staged',
  edition: 'manga' as const,
  status: 'isolated_staging_pending_joint_integration' as const,
  activeInGame: false as const,
  integratedInCandidate100: false as const,
  stagingDir: 'manga_historical_expansion_12',
  totalCards: MANGA_HISTORICAL_EXPANSION_12_RECORDS.length,
  cards: MANGA_HISTORICAL_EXPANSION_12_RECORDS,
} as const;
