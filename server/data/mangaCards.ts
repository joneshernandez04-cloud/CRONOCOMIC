import type { CalendarSystem, CardCategory, DateCertaintyLevel } from '../../shared/types.ts';
import type { HistoricalCardRecord } from './historicalCards.ts';

export interface MangaCardRecord extends HistoricalCardRecord {
  edition: 'manga';
  calendarSystem: CalendarSystem;
  franchise: string;
  workOrContinuity: string;
  dateApproximate: boolean;
  dateCertainty: DateCertaintyLevel;
  /** Canonical interval or disputed span when dateCertainty is aproximada, intervalo, or atribucion_discutida. */
  dateRange?: string;
  /** Specific primary chapter, volume, episode, film, or official guidebook reference. */
  primaryReference: string;
  sourceUrl: string;
  referenceYearRationale: string;
  /** Explicit notes on adaptation shifts, parallel continuities, or secondary interpretations. */
  continuityNotes?: string;
  /** Prepared artwork slot for future final Manga illustration assets (null in v1.x plate phase). */
  artworkPath: string | null;
}

export type ExclusionReasonCategory =
  | 'fictional_calendar'
  | 'broad_historical_period'
  | 'insufficient_documentation';

export interface ExcludedMangaFranchise {
  id: string;
  franchise: string;
  reasonCategory: ExclusionReasonCategory;
  calendarOrPeriod: string;
  reasonDetail: string;
  futureEditionCandidate: string;
}

export interface MangaCardPack {
  packId: string;
  edition: 'manga';
  calendarSystem: CalendarSystem;
  name: string;
  version: string;
  cards: MangaCardRecord[];
}

export interface MangaChangelogRemovedEntry {
  id: string;
  franchise: string;
  previousYear: number;
  reason: string;
}

export interface MangaChangelogAddedEntry {
  id: string;
  franchise: string;
  year: number;
  targetPeriod: string;
  justification: string;
}

export interface MangaChangelogModifiedEntry {
  id: string;
  franchise: string;
  changeType: 'date_correction' | 'certainty_reclassification' | 'franchise_unification' | 'continuity_precision';
  previousValue: string;
  newValue: string;
  reason: string;
}

export interface MangaCatalogChangelog {
  fromVersion: string;
  toVersion: string;
  preservedCount: number;
  removed: MangaChangelogRemovedEntry[];
  added: MangaChangelogAddedEntry[];
  modified: MangaChangelogModifiedEntry[];
}

/**
 * Structured documentary inventory of popular anime/manga franchises researched and excluded
 * from the Gregorian catalog because they rely on fictional calendars, broad eras without
 * a canonical year, or lack verifiable Gregorian dating.
 */
export const MANGA_EXCLUDED_FRANCHISES: ExcludedMangaFranchise[] = [
  {
    id: 'excl_dragon_ball',
    franchise: 'Dragon Ball',
    reasonCategory: 'fictional_calendar',
    calendarOrPeriod: 'Calendario ficticio «Age» (Age 749–784)',
    reasonDetail:
      'La cronología oficial utiliza la era ficticia Age en la Tierra de Dragon Ball, sin equivalencia canónica con el calendario gregoriano.',
    futureEditionCandidate: 'Edición temática o cronología interna Dragon Ball (Age)',
  },
  {
    id: 'excl_one_piece',
    franchise: 'One Piece',
    reasonCategory: 'fictional_calendar',
    calendarOrPeriod: 'Calendario ficticio «Kaienreki» (c. 1522–1524)',
    reasonDetail:
      'Su línea temporal se basa en la Era de los Mares (Kaienreki) dentro de un mundo oceánico propio.',
    futureEditionCandidate: 'Edición exclusiva universo One Piece (Kaienreki)',
  },
  {
    id: 'excl_attack_on_titan',
    franchise: 'Attack on Titan (Shingeki no Kyojin)',
    reasonCategory: 'fictional_calendar',
    calendarOrPeriod: 'Calendario propio de Paradis/Marley (años 845–854)',
    reasonDetail:
      'La caída del Muro María ocurre en el año 845 de un calendario ficticio sin correspondencia gregoriana.',
    futureEditionCandidate: 'Edición cronología interna Attack on Titan',
  },
  {
    id: 'excl_fullmetal_alchemist',
    franchise: 'Fullmetal Alchemist',
    reasonCategory: 'fictional_calendar',
    calendarOrPeriod: 'Calendario amestriano (1914–1915)',
    reasonDetail:
      'Aunque usa números de apariencia moderna en Amestris, pertenece a un continente y calendario ficticios.',
    futureEditionCandidate: 'Edición universos alternativos con calendario propio',
  },
  {
    id: 'excl_gundam_uc',
    franchise: 'Mobile Suit Gundam (Universal Century)',
    reasonCategory: 'fictional_calendar',
    calendarOrPeriod: 'Siglo Universal (U.C. 0079)',
    reasonDetail:
      'La Guerra de un Año y los sucesos del tronco clásico se datan en Universal Century, con inicio no fijado a un año gregoriano único. Solo la continuidad independiente Anno Domini (Mobile Suit Gundam 00) emplea calendario gregoriano verificable.',
    futureEditionCandidate: 'Edición mecha / Universal Century',
  },
  {
    id: 'excl_code_geass',
    franchise: 'Code Geass',
    reasonCategory: 'fictional_calendar',
    calendarOrPeriod: 'Ascension Throne Britannia (2017 a.t.b.)',
    reasonDetail:
      'El calendario imperial a.t.b. está desplazado 55 años respecto al gregoriano y forma parte de una historia alternativa con cómputo propio.',
    futureEditionCandidate: 'Edición universos alternativos / calendarios propios',
  },
  {
    id: 'excl_demon_slayer',
    franchise: 'Demon Slayer (Kimetsu no Yaiba)',
    reasonCategory: 'broad_historical_period',
    calendarOrPeriod: 'Era Taishō (1912–1926)',
    reasonDetail:
      'Se ambienta en el Japón de la era Taishō, pero el manga no fija un año gregoriano exacto e inequívoco para la selección final ni la batalla contra Muzan.',
    futureEditionCandidate: 'Edición por eras históricas japonesas',
  },
  {
    id: 'excl_showa_rakugo',
    franchise: 'Shōwa Genroku Rakugo Shinjū',
    reasonCategory: 'broad_historical_period',
    calendarOrPeriod: 'Era Shōwa tardía (años 1930–1970, sin año único fijado)',
    reasonDetail:
      'Evaluada en v1.1 para cubrir la década de 1970, pero el manga de Haruko Kumota evita fechar el inicio de Yotaro en un año gregoriano exacto y verificable.',
    futureEditionCandidate: 'Edición por eras históricas japonesas',
  },
  {
    id: 'excl_hellsing',
    franchise: 'Hellsing',
    reasonCategory: 'insufficient_documentation',
    calendarOrPeriod: 'Finales del siglo XX (sin año gregoriano impreso en el manga)',
    reasonDetail:
      'Retirada en v1.1 tras auditoría documental: el manga de Kouta Hirano no imprime explícitamente el año «1999» para el ataque de Millennium; la cifra procede de deducciones secundarias.',
    futureEditionCandidate: 'Pendiente de confirmación oficial primaria de fecha',
  },
  {
    id: 'excl_naruto',
    franchise: 'Naruto',
    reasonCategory: 'insufficient_documentation',
    calendarOrPeriod: 'Mundo shinobi sin calendario gregoriano',
    reasonDetail:
      'Transcurre en las Cinco Grandes Naciones Ninja con cronología relativa basada en la fundación de Konoha, sin años gregorianos.',
    futureEditionCandidate: 'Edición cronología interna Naruto',
  },
  {
    id: 'excl_bleach',
    franchise: 'Bleach',
    reasonCategory: 'insufficient_documentation',
    calendarOrPeriod: 'Japón contemporáneo sin año canónico fijado',
    reasonDetail:
      'A pesar de situarse en la ciudad de Karakura contemporánea, la obra evita fijar un año gregoriano canónico oficial para los arcos principales.',
    futureEditionCandidate: 'Pendiente de confirmación editorial canónica',
  },
  {
    id: 'excl_hunter_x_hunter',
    franchise: 'Hunter × Hunter',
    reasonCategory: 'fictional_calendar',
    calendarOrPeriod: 'Calendario propio del mundo Hunter (año 1999 ficticio)',
    reasonDetail:
      'Utiliza un calendario propio en un planeta distinto con continentes ficticios y el Continente Oscuro.',
    futureEditionCandidate: 'Edición fantasía y mundos propios',
  },
  {
    id: 'excl_my_hero_academia',
    franchise: 'My Hero Academia (Boku no Hero Academia)',
    reasonCategory: 'insufficient_documentation',
    calendarOrPeriod: 'Futuro indeterminado tras la aparición de los Dones',
    reasonDetail:
      'Se sitúa varias generaciones en el futuro tras el surgimiento de los Quirks, sin especificar un año gregoriano oficial.',
    futureEditionCandidate: 'Edición futuros indeterminados / superhéroes manga',
  },
  {
    id: 'excl_berserk',
    franchise: 'Berserk',
    reasonCategory: 'insufficient_documentation',
    calendarOrPeriod: 'Fantasía oscura medieval (Midland)',
    reasonDetail:
      'Ambientada en reinos ficticios de inspiración europea medieval sin calendario gregoriano.',
    futureEditionCandidate: 'Edición fantasía oscura',
  },
  {
    id: 'excl_fairy_tail',
    franchise: 'Fairy Tail',
    reasonCategory: 'fictional_calendar',
    calendarOrPeriod: 'Calendario ficticio de Earth Land (X777–X792)',
    reasonDetail:
      'Emplea la numeración X777/X784 perteneciente exclusivamente a la cronología de Earth Land.',
    futureEditionCandidate: 'Edición fantasía y gremios',
  },
  {
    id: 'excl_frieren',
    franchise: 'Frieren: Beyond Journey’s End',
    reasonCategory: 'fictional_calendar',
    calendarOrPeriod: 'Cronología relativa a la muerte del héroe Himmel',
    reasonDetail:
      'Los capítulos miden el tiempo en años transcurridos tras el fallecimiento de Himmel, sin calendario gregoriano.',
    futureEditionCandidate: 'Edición fantasía épica',
  },
  {
    id: 'excl_one_punch_man',
    franchise: 'One-Punch Man',
    reasonCategory: 'insufficient_documentation',
    calendarOrPeriod: 'Supercontinente ficticio (Ciudades A–Z)',
    reasonDetail:
      'Ocurre en una Tierra ficticia dividida en ciudades alfabéticas sin años gregorianos establecidos.',
    futureEditionCandidate: 'Edición acción y parodia manga',
  },
  {
    id: 'excl_trigun',
    franchise: 'Trigun',
    reasonCategory: 'insufficient_documentation',
    calendarOrPeriod: 'Planeta No Man’s Land (siglo XXXII aprox., sin año exacto)',
    reasonDetail:
      'Aunque es ciencia ficción espacial, la trama en el planeta Gunsmoke no fija años gregorianos inequívocos para sus hitos principales.',
    futureEditionCandidate: 'Edición space western anime',
  },
  {
    id: 'excl_pokemon',
    franchise: 'Pokémon',
    reasonCategory: 'insufficient_documentation',
    calendarOrPeriod: 'Cronología flotante sin año gregoriano canónico',
    reasonDetail:
      'Tanto el anime principal (donde Ash Ketchum permanece con diez años) como los videojuegos evitan fijar años gregorianos oficiales; incluso los diarios de la Mansión Pokémon sobre Mewtwo solo citan mes y día («6 de febrero») sin año.',
    futureEditionCandidate: 'Edición cronología interna por regiones Pokémon',
  },
  {
    id: 'excl_sailor_moon',
    franchise: 'Sailor Moon',
    reasonCategory: 'broad_historical_period',
    calendarOrPeriod: 'Tokio contemporáneo flotante (años 90) y futuro genérico (siglo XXX)',
    reasonDetail:
      'La obra original de Naoko Takeuchi transcurre en un Tokio contemporáneo de cronología flotante y proyecta Tokio de Cristal a un «siglo XXX» genérico sin fijar un año gregoriano específico y verificable.',
    futureEditionCandidate: 'Edición mahō shōjo / cronologías por eras',
  },
  {
    id: 'excl_yugioh',
    franchise: 'Yu-Gi-Oh!',
    reasonCategory: 'broad_historical_period',
    calendarOrPeriod: 'Presente flotante y Egipto antiguo genérico («hace 3.000/5.000 años»)',
    reasonDetail:
      'El manga de Kazuki Takahashi no asigna un año gregoriano oficial a Domino City ni establece una fecha gregoriana exacta para el reinado del Faraón Atem, referido de forma genérica como hace tres mil (o cinco mil en el doblaje) años.',
    futureEditionCandidate: 'Edición duelos, fantasía y mitología manga',
  },
];

/**
 * Verifiable v1.0.0 -> v1.1.0 documentary and chronological rebalancing changelog.
 * 61 original v1.0 cards preserved with stable IDs; 11 removed; 11 canonically verified additions.
 */
export const MANGA_V1_1_CHANGELOG: MangaCatalogChangelog = {
  fromVersion: '1.0.0',
  toVersion: '1.1.0',
  preservedCount: 61,
  removed: [
    {
      id: 'manga_jojo_steel_ball_run',
      franchise: "JoJo's Bizarre Adventure",
      previousYear: 1890,
      reason:
        'Reducción de cuota máxima de franquicia (7 → 4) y separación de continuidad alterna (Parte 7) para mantener una sola continuidad JoJo (Partes 1, 2, 3 y 6).',
    },
    {
      id: 'manga_jojo_diamond_unbreakable',
      franchise: "JoJo's Bizarre Adventure",
      previousYear: 1999,
      reason:
        'Reducción de cuota máxima de franquicia (7 → 4) y eliminación de congestión en el triple empate del año 1999.',
    },
    {
      id: 'manga_jojo_golden_wind',
      franchise: "JoJo's Bizarre Adventure",
      previousYear: 2001,
      reason:
        'Reducción de cuota máxima de franquicia (7 → 4) y descongestión del bloque saturado 2000–2025.',
    },
    {
      id: 'manga_hellsing_asedio_londres',
      franchise: 'Hellsing',
      previousYear: 1999,
      reason:
        'Auditoría documental Fase 1 (clase C): el manga original de Kouta Hirano no fija explícitamente el año 1999 en página; la fecha deriva de cálculos secundarios.',
    },
    {
      id: 'manga_death_note_caida_l',
      franchise: 'Death Note',
      previousYear: 2004,
      reason:
        'Reequilibrio de franquicia (3 → 2 cartas) y descongestión de 2000–2025; se conservan el inicio (2003) y el desenlace (2010).',
    },
    {
      id: 'manga_erased_revival_adulto',
      franchise: 'Erased',
      previousYear: 2006,
      reason:
        'Descongestión de 2000–2025; se conserva el arco central del viaje temporal a 1988.',
    },
    {
      id: 'manga_macross_guerra_espacial',
      franchise: 'Macross',
      previousYear: 2009,
      reason:
        'Descongestión de 2000–2025; se conserva el hito fundacional de la caída de la nave ASS-1 en 1999.',
    },
    {
      id: 'manga_your_name_tokio',
      franchise: 'Your Name',
      previousYear: 2016,
      reason:
        'Descongestión de la década 2010–2019; se conserva el hito icónico del cometa Tiamat en Itomori (2013).',
    },
    {
      id: 'manga_jjk0_desfile_nocturno',
      franchise: 'Jujutsu Kaisen',
      previousYear: 2017,
      reason:
        'Descongestión de 2010–2019 (separada solo un año de Shibuya 2018); se conserva el Incidente de Shibuya (2018).',
    },
    {
      id: 'manga_tokyo_revengers_estacion',
      franchise: 'Tokyo Revengers',
      previousYear: 2017,
      reason:
        'Descongestión del pico 2017–2019; se conserva el primer viaje temporal a la Tokyo Manji de 2005.',
    },
    {
      id: 'manga_sao_liberacion_aincrad',
      franchise: 'Sword Art Online',
      previousYear: 2024,
      reason:
        'Descongestión de 2000–2025 (separada solo dos años de 2022); se conserva el encierro en Aincrad (2022).',
    },
  ],
  added: [
    {
      id: 'manga_thermae_romae_termas',
      franchise: 'Thermae Romae',
      year: 128,
      targetPeriod: 'Antigüedad d. C. (1–499)',
      justification:
        'Cubre el vacío total en Antigüedad d. C. con fecha explícita en el Cap. 1 (año 128 d. C., reinado de Adriano).',
    },
    {
      id: 'manga_elusive_samurai_kamakura',
      franchise: 'The Elusive Samurai',
      year: 1333,
      targetPeriod: 'Baja Edad Media (1300–1499)',
      justification:
        'Cubre el vacío de Baja Edad Media con el Cap. 1 titulado literalmente «1333» (caída del shogunato Kamakura).',
    },
    {
      id: 'manga_cesare_pisa',
      franchise: 'Cesare',
      year: 1491,
      targetPeriod: 'Baja Edad Media (1300–1499)',
      justification:
        'Refuerza la transición medieval-renacentista en Europa con datación explícita del Cap. 1 en Pisa, 1491.',
    },
    {
      id: 'manga_nobunaga_concerto_tenbun',
      franchise: 'Nobunaga Concerto',
      year: 1549,
      targetPeriod: 'Edad Moderna — Siglo XVI',
      justification:
        'Abre el siglo XVI en el catálogo con el Cap. 1 fechado en el año 18 de la era Tenbun (1549).',
    },
    {
      id: 'manga_basilisk_pergamino',
      franchise: 'Basilisk',
      year: 1614,
      targetPeriod: 'Edad Moderna — Siglo XVII',
      justification:
        'Amplía el siglo XVII japonés con fecha explícita en Keichō 19 (1614) en el Cap. 1.',
    },
    {
      id: 'manga_nadia_exposicion_paris',
      franchise: 'Nadia: The Secret of Blue Water',
      year: 1889,
      targetPeriod: 'Siglo XIX (1800–1899)',
      justification:
        'Sustituye la carta retirada de Steel Ball Run (1890) con una franquicia clásica distinta fechada explícitamente en la Exposición Universal de París de 1889.',
    },
    {
      id: 'manga_rainbow_shonan',
      franchise: 'Rainbow',
      year: 1955,
      targetPeriod: 'Segunda mitad s. XX — Década de 1950',
      justification:
        'Cubre el vacío total de la década de 1950 con el Cap. 1 ambientado en el verano de Shōwa 30 (1955).',
    },
    {
      id: 'manga_poppy_hill_yokohama',
      franchise: 'From Up on Poppy Hill',
      year: 1963,
      targetPeriod: 'Segunda mitad s. XX — Década de 1960',
      justification:
        'Refuerza la escasa década de 1960 con la película de Studio Ghibli ambientada explícitamente en el Yokohama de 1963.',
    },
    {
      id: 'manga_denno_coil_daikoku',
      franchise: 'Dennō Coil',
      year: 2026,
      targetPeriod: 'Futuro próximo (2026–2050)',
      justification:
        'Amplía el futuro próximo inmediato con el Ep. 1 fechado explícitamente en el año 2026.',
    },
    {
      id: 'manga_accel_world_brain_burst',
      franchise: 'Accel World',
      year: 2046,
      targetPeriod: 'Futuro próximo (2026–2050)',
      justification:
        'Puente intermedio entre Ghost in the Shell (2029) y Cowboy Bebop (2071), con el Vol. 1 fechado explícitamente en 2046.',
    },
    {
      id: 'manga_yamato_2199_iskandar',
      franchise: 'Space Battleship Yamato',
      year: 2199,
      targetPeriod: 'Futuro lejano — Siglo XXII',
      justification:
        'Añade un clásico histórico del anime espacial en el año canónico 2199 (Ep. 1 tanto en 1974 como en 2199) sin filtrar el año en el nombre de franquicia.',
    },
  ],
  modified: [
    {
      id: 'manga_20cb_regreso_kenji',
      franchise: '20th Century Boys',
      changeType: 'date_correction',
      previousValue: '2015 (exacta)',
      newValue: '2017 (exacta · 3FE)',
      reason:
        'Corrección de error documental v1.0: 2015 corresponde al año 1FE (inicio de la Era Amigo); el cruce de la muralla y regreso de Kenji a la Expo sucede en 3FE = 2017.',
    },
    {
      id: 'manga_akira_destruccion_tokio',
      franchise: 'Akira',
      changeType: 'date_correction',
      previousValue: '1988 (continuidad película)',
      newValue: '1982 (continuidad manga original, 6 dic. 1982)',
      reason:
        'Alineación con el estándar manga-primario del catálogo (Vol. 1 de Katsuhiro Otomo, 37 años antes de 2019), manteniendo constancia de la variante fílmica (1988) en notas.',
    },
    {
      id: 'manga_moriarty_duelo_londres',
      franchise: 'Moriarty the Patriot',
      changeType: 'date_correction',
      previousValue: '1889 (aproximada)',
      newValue: '1891 (aproximada · rango 1889–1891)',
      reason:
        'Ajuste al clímax del arco «The Final Problem» (Cap. 48–56), alineado con el duelo canónico de 1891 en la cronología de Conan Doyle.',
    },
    {
      id: 'manga_csm_demonio_pistola',
      franchise: 'Chainsaw Man',
      changeType: 'certainty_reclassification',
      previousValue: '1984 (exacta)',
      newValue: '1984 (intervalo 1983–1984, aproximada)',
      reason:
        'El Cap. 75 fija la Parte 1 en septiembre de 1997 y el Cap. 13 señala «hace trece años en noviembre», generando ambigüedad canónica entre noviembre de 1983 y noviembre de 1984.',
    },
    {
      id: 'manga_cowboy_bebop_puerta_astral',
      franchise: 'Cowboy Bebop',
      changeType: 'certainty_reclassification',
      previousValue: '2022 (exacta)',
      newValue: '2022 (atribución discutida · rango 2021–2022)',
      reason:
        'La Sesión 18 sitúa el incidente «50 años antes» de 2071 (2021), mientras las guías oficiales de Sunrise citan 2022; se documenta la discrepancia sin forzar certeza exacta.',
    },
    {
      id: 'manga_fate_zero_cuarta_guerra',
      franchise: 'Fate',
      changeType: 'franchise_unification',
      previousValue: 'franchise: "Fate/Zero"',
      newValue: 'franchise: "Fate" (workOrContinuity: Fate/Zero)',
      reason:
        'Unificación taxonómica de la franquicia Fate para evitar inflación artificial del conteo de franquicias; se documenta la nota de mundo paralelo de Kinoko Nasu.',
    },
    {
      id: 'manga_fate_stay_night_quinta_guerra',
      franchise: 'Fate',
      changeType: 'franchise_unification',
      previousValue: 'franchise: "Fate/stay night"',
      newValue: 'franchise: "Fate" (workOrContinuity: Fate/stay night)',
      reason:
        'Unificación taxonómica bajo la franquicia Fate, diferenciando obra y continuidad en workOrContinuity.',
    },
    {
      id: 'manga_jojo_stardust_crusaders',
      franchise: "JoJo's Bizarre Adventure",
      changeType: 'continuity_precision',
      previousValue: '1989 sin nota de adaptación',
      newValue: '1989 (canon manga JoJo 6251 / JOJO A-GO!GO! · anime 1987–1988 en notas)',
      reason:
        'Precisión de continuidad para aclarar la diferencia de un año respecto a la adaptación animada de David Production (1987–1988).',
    },
  ],
};

/**
 * Verifiable v1.1.0 -> v1.2.0 Scenario A editorial rebalancing changelog.
 * 65 v1.1.0 cards preserved with stable IDs; 7 removed (lower-recognition / duplicate-franchise / 2010 tie-heavy);
 * 7 internationally iconic Gregorian additions verified by documentary review.
 */
export const MANGA_V1_2_CHANGELOG: MangaCatalogChangelog = {
  fromVersion: '1.1.0',
  toVersion: '1.2.0',
  preservedCount: 65,
  removed: [
    {
      id: 'manga_cesare_pisa',
      franchise: 'Cesare',
      previousYear: 1491,
      reason:
        'Retirada en el Escenario A de v1.2 para dar paso a franquicias de mayor reconocimiento internacional manteniendo el mazo en 72 cartas.',
    },
    {
      id: 'manga_nobunaga_concerto_tenbun',
      franchise: 'Nobunaga Concerto',
      previousYear: 1549,
      reason:
        'Retirada en el Escenario A de v1.2 en favor de incorporaciones de mayor impacto cultural y diversidad cronológica moderna/futurista.',
    },
    {
      id: 'manga_basilisk_pergamino',
      franchise: 'Basilisk',
      previousYear: 1614,
      reason:
        'Retirada en el Escenario A de v1.2 para reasignar su plaza a franquicias icónicas con documentación gregoriana verificada.',
    },
    {
      id: 'manga_viento_prototipo_avion',
      franchise: 'The Wind Rises',
      previousYear: 1935,
      reason:
        'Segunda carta de The Wind Rises (se conserva 1923); su salida abre espacio a una nueva obra icónica de Studio Ghibli (Porco Rosso) y mejora la diversidad de franquicias.',
    },
    {
      id: 'manga_91_days_venganza',
      franchise: '91 Days',
      previousYear: 1928,
      reason:
        'Retirada en el Escenario A de v1.2 por menor reconocimiento global frente a las siete franquicias icónicas incorporadas.',
    },
    {
      id: 'manga_baccano_elixir_manhattan',
      franchise: 'Baccano!',
      previousYear: 1930,
      reason:
        'Segunda carta de Baccano! (se conserva el tren Flying Pussyfoot de 1931); su salida evita duplicidad de franquicia en 1930 al entrar Porco Rosso.',
    },
    {
      id: 'manga_summer_wars_oz',
      franchise: 'Summer Wars',
      previousYear: 2010,
      reason:
        'Elimina el único triple empate exacto del catálogo (2010 pasa de 3 a 2 cartas) y compensa la entrada de NANA (2001) para no incrementar la franja 2000–2025.',
    },
  ],
  added: [
    {
      id: 'manga_porco_rosso_adriatico',
      franchise: 'Porco Rosso',
      year: 1930,
      targetPeriod: 'Primera mitad del siglo XX (c. 1930 · intervalo 1929–1930)',
      justification:
        'Película de Studio Ghibli (1992) diferenciada del manga Hikōtei Jidai (1989); clasificada como intervalo aproximado 1929–1930 con 1930 como año de referencia según Studio Ghibli y entrevista de Hayao Miyazaki (Animerica, 1993).',
    },
    {
      id: 'manga_only_yesterday_recuerdos',
      franchise: 'Only Yesterday',
      year: 1966,
      targetPeriod: 'Segunda mitad del siglo XX (década de 1960)',
      justification:
        'Película de Isao Takahata / Studio Ghibli (1991); refuerza la escasa década de 1960 con los recuerdos de quinto grado de Taeko en 1966, corroborados por la ficha oficial de Studio Ghibli Collection junto al presente adulto de 1982 (GKIDS).',
    },
    {
      id: 'manga_5cm_estacion_iwafune',
      franchise: '5 Centimeters per Second',
      year: 1995,
      targetPeriod: 'Segunda mitad del siglo XX (década de 1990)',
      justification:
        'Película anime original de Makoto Shinkai (2007, Parte 1 Ōukasho); viaje de Takaki a Iwafune fechado el 4 de marzo de 1995 con nota de continuidad sobre la discrepancia de día de la semana.',
    },
    {
      id: 'manga_digimon_mundo_digital',
      franchise: 'Digimon Adventure',
      year: 1999,
      targetPeriod: 'Segunda mitad del siglo XX (década de 1990)',
      justification:
        'Serie anime original de Toei Animation (1999, distinta del reinicio de 2020); llegada al Mundo Digital el 1 de agosto de 1999 confirmada narrativamente por el calendario en pantalla del Episodio 21.',
    },
    {
      id: 'manga_nana_tren_tokio',
      franchise: 'NANA',
      year: 2001,
      targetPeriod: 'Siglo XXI contemporáneo (2001)',
      justification:
        'Continuidad explícita de la serie anime de Madhouse (2006–2007, Episodios 1 y 30), que fija el encuentro de Nana Osaki y Nana Komatsu en el tren hacia Tokio el 5 de marzo de 2001.',
    },
    {
      id: 'manga_gundam_00_celestial_being',
      franchise: 'Mobile Suit Gundam 00',
      year: 2307,
      targetPeriod: 'Futuro lejano (siglo XXIV · Anno Domini)',
      justification:
        'Continuidad Anno Domini de Sunrise (separada del Universal Century excluido); debut de Celestial Being fechado explícitamente en el año 2307 d. C. en el Episodio 1 y la sinopsis oficial.',
    },
    {
      id: 'manga_harlock_arcadia_mazone',
      franchise: 'Space Pirate Captain Harlock',
      year: 2977,
      targetPeriod: 'Futuro lejano (siglo XXX)',
      justification:
        'Serie anime clásica de Toei Animation (1978, basada en el manga de Leiji Matsumoto de 1977); narración inicial del Episodio 1 fija literalmente el comienzo de la historia en el año 2977 d. C.',
    },
  ],
  modified: [],
};

export const MANGA_CATALOG_CHANGELOGS: MangaCatalogChangelog[] = [
  MANGA_V1_2_CHANGELOG,
  MANGA_V1_1_CHANGELOG,
];

/**
 * CRONOCOMIC MANGA — Master Catalog (v1.2.0 Gregorian)
 * 72 unique canonical in-universe anime/manga events spanning 54 verified franchises.
 * Strictly Gregorian calendar (negative BCE without year 0 through canonical future years).
 * ZERO year digits, BCE/CE markers, or numeric era hints in `title`, `description`, or `franchise`.
 */
export const MANGA_GREGORIAN_PACK: MangaCardPack = {
  packId: 'cronocomic_manga_gregorian_v1',
  edition: 'manga',
  calendarSystem: 'gregorian',
  name: 'CRONOCOMIC MANGA — Cronología Gregoriana v1.2',
  version: '1.2.0',
  cards: [
    // 1–2: Kingdom (Antigüedad a. C.)
    {
      id: 'manga_kingdom_inicio_campana',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Kingdom',
      workOrContinuity: 'Kingdom (Manga de Yasuhisa Hara)',
      title: 'Shin se une a la rebelión de Ei Sei en Qin',
      description:
        'Un joven huérfano de guerra ayuda al rey depuesto de Qin a recuperar el trono y emprender el sueño de unificar los Estados Combatientes.',
      category: 'manga_historia' as CardCategory,
      illustrationId: 'manga_kingdom_inicio_campana',
      artworkPath: null,
      year: -245,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Kingdom, Vol. 1, Cap. 1–10 (Weekly Young Jump · Shueisha, 2006)',
      source: 'Kingdom (Yasuhisa Hara) · Cronología de los Reinos Combatientes',
      sourceUrl: 'https://en.wikipedia.org/wiki/Kingdom_(manga)',
      referenceYearRationale:
        'El manga abre su arco principal en el año 245 a. C. con el golpe de Estado de Seikyou contra Ei Sei, siguiendo el Shiji de Sima Qian.',
      continuityNotes:
        'Sigue la cronología dinástica histórica del Estado de Qin (2.º año de reinado de Ying Zheng / Ei Sei).',
    },
    {
      id: 'manga_kingdom_coalicion_kankoku',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Kingdom',
      workOrContinuity: 'Kingdom (Manga de Yasuhisa Hara)',
      title: 'Defensa del paso de Kankoku ante la Coalición',
      description:
        'Los ejércitos aliados de cinco reinos marchan para aniquilar a Qin, desatando un asedio desesperado en la puerta estratégica del imperio.',
      category: 'manga_guerra',
      illustrationId: 'manga_kingdom_coalicion_kankoku',
      artworkPath: null,
      year: -241,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Kingdom, Vol. 25–33, Cap. 261–356 «Arco de la Invasión de la Coalición»',
      source: 'Kingdom · Arco de la Guerra de la Coalición (Yasuhisa Hara)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Kingdom_(manga)',
      referenceYearRationale:
        'La invasión conjunta de cinco estados contra el paso de Hangu / Kankoku corresponde explícitamente al año canónico e histórico 241 a. C.',
    },

    // 3: Thermae Romae (Antigüedad d. C.) — NUEVA v1.1
    {
      id: 'manga_thermae_romae_termas',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Thermae Romae',
      workOrContinuity: 'Thermae Romae (Manga original de Mari Yamazaki)',
      title: 'Lucius Modestus descubre los baños modernos desde Roma',
      description:
        'Un arquitecto de termas del Imperio romano bajo Adriano es absorbido por un desagüe y viaja al Japón actual para inspirar sus obras.',
      category: 'manga_historia',
      illustrationId: 'manga_thermae_romae_termas',
      artworkPath: null,
      year: 128,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Thermae Romae, Vol. 1, Cap. 1 (Comic Beam · Enterbrain, 2008)',
      source: 'Thermae Romae (Mari Yamazaki) · Capítulo 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/Thermae_Romae',
      referenceYearRationale:
        'El primer capítulo sitúa explícitamente el comienzo de la historia de Lucius Modestus en la Roma del año 128 d. C., durante el reinado del emperador Adriano.',
      continuityNotes:
        'Se toma la fecha de origen romano de Lucius (128 d. C.), eje cronológico principal de la obra, y no los saltos puntuales al Japón contemporáneo.',
    },

    // 4–6: Vinland Saga (Alta y plena Edad Media)
    {
      id: 'manga_vinland_muerte_thors',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Vinland Saga',
      workOrContinuity: 'Vinland Saga (Manga de Makoto Yukimura)',
      title: 'Emboscada a Thors en las islas Feroe',
      description:
        'El antiguo guerrero jomsvikingo cae en una trampa tendida por la banda de Askeladd, empujando a su hijo Thorfinn a una vida de venganza.',
      category: 'manga_historia',
      illustrationId: 'manga_vinland_muerte_thors',
      artworkPath: null,
      year: 1002,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Vinland Saga, Vol. 1–2, Cap. 2–16 (Weekly Shōnen Magazine / Afternoon)',
      source: 'Vinland Saga · Prólogo oficial (Makoto Yukimura)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Vinland_Saga_(manga)',
      referenceYearRationale:
        'El prólogo del manga vincula explícitamente la convocatoria guerrera de Floki a Thors y su emboscada al año 1002, año de la masacre del Día de San Bricio.',
    },
    {
      id: 'manga_vinland_invasion_inglaterra',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Vinland Saga',
      workOrContinuity: 'Vinland Saga (Manga de Makoto Yukimura)',
      title: 'Invasión danesa de Inglaterra por el rey Svend',
      description:
        'La flota del rey Svend Barba de Horquilla desembarca en tierras inglesas mientras Askeladd escolta al joven príncipe Canuto.',
      category: 'manga_guerra',
      illustrationId: 'manga_vinland_invasion_inglaterra',
      artworkPath: null,
      year: 1013,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Vinland Saga, Vol. 3–8, Cap. 17–54 «Arco de la Guerra en Inglaterra»',
      source: 'Vinland Saga · Campaña de Svend en Inglaterra (Makoto Yukimura)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Vinland_Saga_(manga)',
      referenceYearRationale:
        'Los subtítulos cronológicos del manga fechan explícitamente el asedio de Londres y la campaña de Svend en el año 1013.',
    },
    {
      id: 'manga_vinland_canuto_rey',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Vinland Saga',
      workOrContinuity: 'Vinland Saga (Manga de Makoto Yukimura)',
      title: 'Ascenso de Canuto al trono de Dinamarca',
      description:
        'Ya dueño de Inglaterra, el joven monarca asume también la corona danesa mientras Thorfinn busca redención trabajando en una granja.',
      category: 'manga_historia',
      illustrationId: 'manga_vinland_canuto_rey',
      artworkPath: null,
      year: 1018,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Vinland Saga, Vol. 9–11, Cap. 55–74 «Arco de la Granja»',
      source: 'Vinland Saga · Arco de la Granja (Makoto Yukimura)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Vinland_Saga_(manga)',
      referenceYearRationale:
        'El arco de la granja de Ketil sitúa explícitamente la coronación de Canuto como rey de Dinamarca tras la muerte de Harald II en el año 1018.',
    },

    // 7: The Elusive Samurai (Baja Edad Media) — NUEVA v1.1
    {
      id: 'manga_elusive_samurai_kamakura',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'The Elusive Samurai',
      workOrContinuity: 'Nige Jōzu no Wakagimi (Manga de Yūsei Matsui)',
      title: 'Hojo Tokiyuki escapa de la caída del shogunato Kamakura',
      description:
        'Tras la traición de Ashikaga Takauji y el incendio de su clan, el joven heredero sobrevive gracias a su extraordinario talento para huir.',
      category: 'manga_historia',
      illustrationId: 'manga_elusive_samurai_kamakura',
      artworkPath: null,
      year: 1333,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'The Elusive Samurai (Nige Jōzu no Wakagimi), Vol. 1, Cap. 1 «1333» (Weekly Shōnen Jump, 2021)',
      source: 'The Elusive Samurai (Yūsei Matsui) · Capítulo 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/The_Elusive_Samurai',
      referenceYearRationale:
        'El primer capítulo lleva por título explícito el año «1333» y retrata la caída histórica de Kamakura en mayo de 1333.',
    },

    // Vagabond (Edad Moderna · Siglo XVII)
    {
      id: 'manga_vagabond_sekigahara',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Vagabond',
      workOrContinuity: 'Vagabond (Manga de Takehiko Inoue)',
      title: 'Takezo sobrevive a la batalla de Sekigahara',
      description:
        'Dos jóvenes fugitivos despiertan entre los restos de la gran batalla que decidió el destino de Japón y deciden forjar su propio camino con la espada.',
      category: 'manga_historia',
      illustrationId: 'manga_vagabond_sekigahara',
      artworkPath: null,
      year: 1600,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Vagabond, Vol. 1, Cap. 1 «Shinmen Takezo» (Morning · Kodansha, 1998)',
      source: 'Vagabond (Takehiko Inoue) · Capítulo 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/Vagabond_(manga)',
      referenceYearRationale:
        'El manga comienza directamente en el campo de batalla de Sekigahara en octubre del año 1600 (Keichō 5).',
    },
    {
      id: 'manga_vagabond_yoshioka',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Vagabond',
      workOrContinuity: 'Vagabond (Manga de Takehiko Inoue)',
      title: 'Duelo de Miyamoto Musashi contra la escuela Yoshioka',
      description:
        'El espadachín errante llega a Kioto para retar a los maestros del prestigioso dojo Yoshioka en una serie de combates decisivos.',
      category: 'manga_accion',
      illustrationId: 'manga_vagabond_yoshioka',
      artworkPath: null,
      year: 1604,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Vagabond, Vol. 3–4, Cap. 22–36 «Primer Arco Yoshioka en Kioto»',
      source: 'Vagabond · Arco Yoshioka (Takehiko Inoue)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Vagabond_(manga)',
      referenceYearRationale:
        'La llegada de Miyamoto Musashi a Kioto tras su cambio de nombre y sus primeros duelos contra la escuela Yoshioka se fechan canónicamente en 1604 (cuatro años tras Sekigahara).',
      continuityNotes:
        'La batalla final de Ichijōji contra los 70 discípulos Yoshioka sucede posteriormente (1605 en la continuidad de la obra); esta carta refiere al reto inicial de 1604.',
    },

    // The Rose of Versailles (Edad Moderna · Siglo XVIII)
    {
      id: 'manga_rosa_versalles_bastilla',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'The Rose of Versailles',
      workOrContinuity: 'La Rosa de Versalles (Manga original de Riyoko Ikeda)',
      title: 'Oscar lidera a la Guardia en la toma de la Bastilla',
      description:
        'La comandante de la guardia real elige ponerse del lado del pueblo de París durante el asalto decisivo a la fortaleza real.',
      category: 'manga_historia',
      illustrationId: 'manga_rosa_versalles_bastilla',
      artworkPath: null,
      year: 1789,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'The Rose of Versailles (Versailles no Bara), Vol. 8, Cap. 67–68 (Margaret · Shueisha, 1973)',
      source: 'The Rose of Versailles (Riyoko Ikeda) · Arco de la Bastilla',
      sourceUrl: 'https://en.wikipedia.org/wiki/The_Rose_of_Versailles',
      referenceYearRationale:
        'El clímax de Oscar François de Jarjay acontece explícitamente el 14 de julio de 1789 durante la toma de la Bastilla.',
    },

    // 14–15: Rurouni Kenshin (Siglo XIX)
    {
      id: 'manga_kenshin_toba_fushimi',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Rurouni Kenshin',
      workOrContinuity: 'Rurouni Kenshin (Manga original de Nobuhiro Watsuki)',
      title: 'Battosai abandona la espada tras Toba-Fushimi',
      description:
        'Con la victoria de los partidarios imperiales en el fin del shogunato, el célebre asesino jura no volver a matar jamás.',
      category: 'manga_historia',
      illustrationId: 'manga_kenshin_toba_fushimi',
      artworkPath: null,
      year: 1868,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Rurouni Kenshin, Vol. 1, Cap. 1 y Vol. 24 (Weekly Shōnen Jump · Shueisha)',
      source: 'Rurouni Kenshin · Cronología del Bakumatsu (Nobuhiro Watsuki)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Rurouni_Kenshin',
      referenceYearRationale:
        'La batalla de Toba-Fushimi (enero de 1868) marca la desaparición canónica de Hitokiri Battosai al inicio de la Restauración Meiji.',
    },
    {
      id: 'manga_kenshin_dojo_kamiya',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Rurouni Kenshin',
      workOrContinuity: 'Rurouni Kenshin (Manga original de Nobuhiro Watsuki)',
      title: 'Llegada de Kenshin Himura al dojo Kamiya en Tokio',
      description:
        'Un espadachín vagabundo con espada de filo invertido protege a Kaoru Kamiya y desata una nueva etapa en la capital moderna.',
      category: 'manga_accion',
      illustrationId: 'manga_kenshin_dojo_kamiya',
      artworkPath: null,
      year: 1878,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Rurouni Kenshin, Vol. 1, Cap. 1 «Kenshin · Himura Battosai» (Meiji 11)',
      source: 'Rurouni Kenshin · Capítulo 1 (Nobuhiro Watsuki)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Rurouni_Kenshin',
      referenceYearRationale:
        'El capítulo 1 se sitúa explícitamente en el año 11 de la era Meiji, correspondiente al año gregoriano 1878.',
    },

    // 16: Black Butler (Siglo XIX)
    {
      id: 'manga_black_butler_londres',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Black Butler',
      workOrContinuity: 'Kuroshitsuji (Manga original de Yana Toboso)',
      title: 'Ciel Phantomhive investiga a Jack el Destripador',
      description:
        'El joven conde y su mayordomo demoníaco Sebastian siguen el rastro de una oleada de crímenes nocturnos en el distrito londinense de Whitechapel.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_black_butler_londres',
      artworkPath: null,
      year: 1888,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Black Butler (Kuroshitsuji), Vol. 2–3, Cap. 6–13 «Arco de Jack el Destripador»',
      source: 'Black Butler (Yana Toboso) · Arco de Whitechapel',
      sourceUrl: 'https://en.wikipedia.org/wiki/Black_Butler',
      referenceYearRationale:
        'Los expedientes de Scotland Yard y fechas impresas en el manga sitúan los asesinatos de Whitechapel exactamente en el otoño de 1888.',
    },

    // 17–20: JoJo's Bizarre Adventure (4 cartas, ÚNICA continuidad original: Partes 1, 2, 3 y 6)
    {
      id: 'manga_jojo_phantom_blood',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: "JoJo's Bizarre Adventure",
      workOrContinuity: "JoJo's Bizarre Adventure (Manga · Continuidad original, Parte 1: Phantom Blood)",
      title: 'Jonathan Joestar enfrenta a Dio y la Máscara de Piedra',
      description:
        'En Inglaterra, el heredero de la familia Joestar domina la energía Hamon para detener la ambición vampírica de su hermano adoptivo.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_jojo_phantom_blood',
      artworkPath: null,
      year: 1888,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: "JoJo's Bizarre Adventure, Vol. 2–5, Cap. 12–44 «Phantom Blood»",
      source: "JoJo's Bizarre Adventure: Phantom Blood (Hirohiko Araki)",
      sourceUrl: 'https://en.wikipedia.org/wiki/Phantom_Blood',
      referenceYearRationale:
        'El despertar de Dio Brando con la Máscara de Piedra, el incendio de la mansión Joestar y el entrenamiento de Hamon ocurren explícitamente en 1888 (culminando en febrero de 1889 en el barco).',
      continuityNotes:
        'Pertenece a la continuidad principal JoJo (Partes 1–6). Se fija 1888 como año central del conflicto y el enfrentamiento de Windknight’s Lot.',
    },
    {
      id: 'manga_jojo_battle_tendency',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: "JoJo's Bizarre Adventure",
      workOrContinuity: "JoJo's Bizarre Adventure (Manga · Continuidad original, Parte 2: Battle Tendency)",
      title: 'Joseph Joestar desafía a los Hombres del Pilar',
      description:
        'Un joven astuto viaja entre Nueva York, México e Italia para impedir que antiguos seres inmortales consigan la Piedra Roja de Aja.',
      category: 'manga_accion',
      illustrationId: 'manga_jojo_battle_tendency',
      artworkPath: null,
      year: 1938,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: "JoJo's Bizarre Adventure, Vol. 5–12, Cap. 45–113 «Battle Tendency»",
      source: 'Battle Tendency (Hirohiko Araki)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Battle_Tendency',
      referenceYearRationale:
        'La historia de Battle Tendency se abre con la cartela explícita «Nueva York, 1938» y el despertar de Santana y los Hombres del Pilar.',
      continuityNotes:
        'El clímax final contra Kars tiene lugar en febrero de 1939; 1938 es la fecha canónica de inicio y núcleo del arco.',
    },
    {
      id: 'manga_jojo_stardust_crusaders',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: "JoJo's Bizarre Adventure",
      workOrContinuity:
        "JoJo's Bizarre Adventure (Manga · Continuidad original, Parte 3: Stardust Crusaders)",
      title: 'Batalla final de Jotaro Kujo contra DIO en El Cairo',
      description:
        'Tras una travesía contrarreloj desde Japón hasta Egipto, los usuarios de Stand se juegan la vida de Holly en las calles nocturnas cairota.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_jojo_stardust_crusaders',
      artworkPath: null,
      year: 1989,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        "JoJo's Bizarre Adventure, Vol. 13–28 «Stardust Crusaders»; guías oficiales JoJo 6251 y JOJO A-GO!GO!",
      source: 'Stardust Crusaders (Hirohiko Araki · Canon del manga)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Stardust_Crusaders',
      referenceYearRationale:
        'En el canon original del manga y los artbooks oficiales (JoJo 6251, JOJO A-GO!GO!), la travesía de cincuenta días (nov. 1988 – ene. 1989) culmina con la batalla de El Cairo el 16 de enero de 1989.',
      continuityNotes:
        'La adaptación animada de David Production (2014–2015) desplazó la cronología de la Parte 3 a 1987–1988; este catálogo sigue el estándar manga-primario (1989).',
    },
    {
      id: 'manga_jojo_stone_ocean',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: "JoJo's Bizarre Adventure",
      workOrContinuity: "JoJo's Bizarre Adventure (Manga · Continuidad original, Parte 6: Stone Ocean)",
      title: 'Jolyne Cujoh lucha en la prisión Green Dolphin Street',
      description:
        'Injustamente encarcelada en Florida, la hija de Jotaro despierta su Stand para frenar el plan celestial del padre Enrico Pucci.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_jojo_stone_ocean',
      artworkPath: null,
      year: 2011,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Stone Ocean, Vol. 1–17, Cap. 1–158 (Weekly Shōnen Jump, 2000–2003)',
      source: 'Stone Ocean (Hirohiko Araki)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Stone_Ocean',
      referenceYearRationale:
        'Los registros penitenciarios mostrados en el Cap. 1 fechan explícitamente el ingreso de Jolyne Cujoh en Green Dolphin Street en octubre de 2011.',
      continuityNotes:
        'El desenlace en Cabo Cañaveral ocurre en marzo de 2012; 2011 es el año canónico de inicio y núcleo penitenciario de la Parte 6.',
    },

    // 21: Nadia: The Secret of Blue Water (Siglo XIX) — NUEVA v1.1
    {
      id: 'manga_nadia_exposicion_paris',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Nadia: The Secret of Blue Water',
      workOrContinuity: 'Fushigi no Umi no Nadia (Serie anime original de Gainax / Hideaki Anno)',
      title: 'Jean conoce a Nadia en la Exposición Universal de París',
      description:
        'Un joven inventor francés ayuda a una enigmática acróbata perseguida por ladrones que codician su joya azul junto a la recién inaugurada Torre Eiffel.',
      category: 'manga_scifi',
      illustrationId: 'manga_nadia_exposicion_paris',
      artworkPath: null,
      year: 1889,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Nadia: The Secret of Blue Water, Episodio 1 «The Girl at the Eiffel Tower» (NHK / Gainax, 1990)',
      source: 'Nadia: The Secret of Blue Water (Gainax · Episodio 1)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Nadia:_The_Secret_of_Blue_Water',
      referenceYearRationale:
        'El episodio 1 abre con el rótulo explícito «París, 1889» durante la Exposición Universal que inauguró la Torre Eiffel.',
    },

    // 22: Moriarty the Patriot (Siglo XIX · CORREGIDA v1.1: 1889 → 1891 aprox.)
    {
      id: 'manga_moriarty_duelo_londres',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Moriarty the Patriot',
      workOrContinuity: 'Moriarty the Patriot (Manga de Ryōsuke Takeuchi y Hikaru Miyoshi)',
      title: 'Duelo intelectual de Sherlock Holmes y William Moriarty',
      description:
        'El consultor criminal y el detective de Baker Street chocan en el Londres victoriano mientras el plan final del Señor del Crimen se aproxima.',
      category: 'manga_misterio',
      illustrationId: 'manga_moriarty_duelo_londres',
      artworkPath: null,
      year: 1891,
      dateApproximate: true,
      dateCertainty: 'aproximada',
      dateRange: '1889–1891',
      primaryReference:
        'Moriarty the Patriot, Vol. 13–14, Cap. 48–56 «The Final Problem» (Jump SQ · Shueisha)',
      source: 'Moriarty the Patriot · Arco «The Final Problem» (Takeuchi / Miyoshi)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Moriarty_the_Patriot',
      referenceYearRationale:
        'Aunque el duelo de ingenios entre Holmes y Moriarty se extiende desde c. 1889, el clímax de «The Final Problem» (Cap. 48–56) se alinea canónicamente con 1891, seguido de un salto de tres años.',
      continuityNotes:
        'Corregida en v1.1 de 1889 a c. 1891 (rango 1889–1891) porque el manga evita imprimir el año exacto en cada capítulo pero adopta la cronología de Conan Doyle para el clímax de 1891.',
    },

    // 23: Golden Kamuy (Primera mitad s. XX)
    {
      id: 'manga_golden_kamuy_hokkaido',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Golden Kamuy',
      workOrContinuity: 'Golden Kamuy (Manga original de Satoru Noda)',
      title: 'Búsqueda del tesoro ainu tatuado en Hokkaido',
      description:
        'Un veterano de guerra y una joven cazadora ainu recorren la frontera nevada tras un mapa dividido entre prisioneros fugados.',
      category: 'manga_historia',
      illustrationId: 'manga_golden_kamuy_hokkaido',
      artworkPath: null,
      year: 1907,
      dateApproximate: true,
      dateCertainty: 'aproximada',
      dateRange: '1907–1908',
      primaryReference:
        'Golden Kamuy, Vol. 1, Cap. 1–2 «Immortal Sugimoto» (Weekly Young Jump · Shueisha, 2014)',
      source: 'Golden Kamuy (Satoru Noda) · Ambientación posguerra ruso-japonesa',
      sourceUrl: 'https://en.wikipedia.org/wiki/Golden_Kamuy',
      referenceYearRationale:
        'La aventura de Sugimoto y Asirpa comienza poco después del fin de la guerra ruso-japonesa (1904–1905), en torno a 1907–1908 en Hokkaido.',
      continuityNotes:
        'Se mantiene como aproximada (c. 1907, rango 1907–1908) porque el manga fija referencias históricas de posguerra sin un único sello anual explícito en el capítulo 1.',
    },

    // 24–25: The Wind Rises (Primera mitad s. XX)
    {
      id: 'manga_viento_terremoto_kanto',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'The Wind Rises',
      workOrContinuity: 'Se levanta el viento (Película de Hayao Miyazaki · Studio Ghibli)',
      title: 'Jiro Horikoshi auxilia a Nahoko en el gran terremoto',
      description:
        'Cuando un violento sismo sacude la región de Kantō y hace descarrilar su tren, un estudiante de ingeniería aeronáutica rescata a una joven pasajera.',
      category: 'manga_historia',
      illustrationId: 'manga_viento_terremoto_kanto',
      artworkPath: null,
      year: 1923,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'The Wind Rises (Kaze Tachinu), escena del tren en Kantō (Studio Ghibli, 2013)',
      source: 'The Wind Rises (Hayao Miyazaki · Studio Ghibli)',
      sourceUrl: 'https://en.wikipedia.org/wiki/The_Wind_Rises',
      referenceYearRationale:
        'El encuentro de Jiro Horikoshi y Nahoko Satomi en el tren ocurre exactamente el 1 de septiembre de 1923, durante el Gran Terremoto de Kantō.',
    },

    // Porco Rosso (Primera mitad s. XX · intervalo aproximado 1929–1930) — NUEVA v1.2
    {
      id: 'manga_porco_rosso_adriatico',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Porco Rosso',
      workOrContinuity: 'Porco Rosso (Película de Hayao Miyazaki · Studio Ghibli, 1992)',
      title: 'Marco Pagot desafía al piloto Donald Curtis en el Adriático',
      description:
        'Un aviador veterano transformado por una maldición en un cerdo antropomorfo combate piratas aéreos y protege el hotel de Gina sobre las islas dálmatas.',
      category: 'manga_historia',
      illustrationId: 'manga_porco_rosso_adriatico',
      artworkPath: null,
      year: 1930,
      dateApproximate: true,
      dateCertainty: 'intervalo',
      dateRange: '1929–1930',
      primaryReference:
        'Porco Rosso (Kurenai no Buta), película de Studio Ghibli (1992); entrevista de Hayao Miyazaki en Animerica Vol. 1, n.º 5 (1993)',
      source: 'Studio Ghibli / Entrevista a Hayao Miyazaki (Animerica, 1993)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Porco_Rosso',
      referenceYearRationale:
        'Studio Ghibli sitúa la película a finales de los años veinte y Hayao Miyazaki indicó en entrevista (Animerica, 1993) que la ambientación fílmica terminó fijándose alrededor de 1930 con tratamiento flexible de fechas; se registra 1930 como año de referencia aproximado dentro del intervalo 1929–1930.',
      continuityNotes:
        'Debe distinguirse expresamente la película de Studio Ghibli (1992) del manga original en acuarela Hikōtei Jidai («La era de los hidroaviones», publicado en Model Graphix en 1989), que fijaba el año 1929. En la película de 1992 no se traslada automáticamente 1929 como fecha exacta: los materiales oficiales de Ghibli hablan de finales de los años veinte y Miyazaki explicó en Animerica (1993) que la película se desplazó hacia 1930 con licencia histórica, por lo que se clasifica como intervalo aproximado (1929–1930).',
    },

    // Baccano! (Primera mitad s. XX · 1 carta conservada)
    {
      id: 'manga_baccano_flying_pussyfoot',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Baccano!',
      workOrContinuity: 'Baccano! (Novelas ligeras de Ryohgo Narita · Anime de Brain’s Base)',
      title: 'Secuestro del tren expreso Flying Pussyfoot',
      description:
        'Varias facciones criminales, un asesino vestido de blanco y la leyenda del Rail Tracer coinciden a bordo de un tren nocturno de Chicago a Nueva York.',
      category: 'manga_accion',
      illustrationId: 'manga_baccano_flying_pussyfoot',
      artworkPath: null,
      year: 1931,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Baccano!, Vol. 2–3 «Grand Punk Railroad» (Dengeki Bunko, 2003; 30–31 dic. 1931)',
      source: 'Baccano! · Arco del tren Flying Pussyfoot (Ryohgo Narita)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Baccano!',
      referenceYearRationale:
        'El viaje nocturno del Flying Pussyfoot transcurre explícitamente entre el 30 y el 31 de diciembre de 1931 (con llegada a Nueva York la mañana del 1 de enero de 1932).',
    },

    // 29: In This Corner of the World (Primera mitad s. XX)
    {
      id: 'manga_rincon_mundo_kure',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'In This Corner of the World',
      workOrContinuity: 'En este rincón del mundo (Manga de Fumiyo Kōno · Película de MAPPA)',
      title: 'Suzu Urano se muda a la ciudad portuaria de Kure',
      description:
        'Una joven dibujante se casa y se traslada junto a la base naval de Kure, afrontando el racionamiento diario con ternura e ingenio.',
      category: 'manga_guerra',
      illustrationId: 'manga_rincon_mundo_kure',
      artworkPath: null,
      year: 1944,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Kono Sekai no Katasumi ni (In This Corner of the World), Vol. 1, Cap. 6 «Febrero de Shōwa 19»',
      source: 'In This Corner of the World (Fumiyo Kōno)',
      sourceUrl: 'https://en.wikipedia.org/wiki/In_This_Corner_of_the_World_(film)',
      referenceYearRationale:
        'Cada capítulo del manga lleva encabezado de mes y año: la boda de Suzu y su traslado a la casa de los Hojo en Kure ocurren explícitamente en febrero de 1944 (Shōwa 19).',
    },

    // 30: Grave of the Fireflies (Primera mitad s. XX)
    {
      id: 'manga_luciernagas_kobe',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Grave of the Fireflies',
      workOrContinuity: 'La tumba de las luciérnagas (Película de Isao Takahata · Studio Ghibli)',
      title: 'Seita y Setsuko luchan por sobrevivir en Kobe',
      description:
        'Tras los bombardeos incendiarios sobre la ciudad portuaria, dos hermanos huérfanos buscan refugio junto a un estanque iluminado por luciérnagas.',
      category: 'manga_guerra',
      illustrationId: 'manga_luciernagas_kobe',
      artworkPath: null,
      year: 1945,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Grave of the Fireflies (Hotaru no Haka), escena inicial «21 de septiembre de 1945» (Studio Ghibli, 1988)',
      source: 'Grave of the Fireflies (Isao Takahata · Studio Ghibli)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Grave_of_the_Fireflies',
      referenceYearRationale:
        'La película abre narrando el 21 de septiembre de 1945 y sitúa el bombardeo incendiario de Kobe y la lucha de los hermanos en el verano de 1945.',
    },

    // 31: Barefoot Gen (Primera mitad s. XX)
    {
      id: 'manga_barefoot_gen_hiroshima',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Barefoot Gen',
      workOrContinuity: 'Hiroshima / Hadashi no Gen (Manga original de Keiji Nakazawa)',
      title: 'Gen Nakaoka sobrevive a la devastación de Hiroshima',
      description:
        'Un niño decidido protege a su madre embarazada entre las ruinas de su ciudad y se aferra a la esperanza de volver a levantarse.',
      category: 'manga_guerra',
      illustrationId: 'manga_barefoot_gen_hiroshima',
      artworkPath: null,
      year: 1945,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Barefoot Gen (Hadashi no Gen), Vol. 1 (Weekly Shōnen Jump · Shueisha, 1973)',
      source: 'Barefoot Gen (Keiji Nakazawa)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Barefoot_Gen',
      referenceYearRationale:
        'El volumen 1 retrata explícitamente el bombardeo atómico de Hiroshima del 6 de agosto de 1945 vivido por el propio autor.',
    },

    // 32: Rainbow (Segunda mitad s. XX · Década de 1950) — NUEVA v1.1
    {
      id: 'manga_rainbow_shonan',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Rainbow',
      workOrContinuity: 'Rainbow: Nisha Rokubō no Shichinin (Manga de George Abe y Masasumi Kakizaki)',
      title: 'Los siete jóvenes de la celda seis resisten en Shonan',
      description:
        'Seis delincuentes juveniles enviados a un brutal reformatorio de posguerra forjan un juramento de hermandad bajo la guía de su compañero mayor Anchan.',
      category: 'manga_historia',
      illustrationId: 'manga_rainbow_shonan',
      artworkPath: null,
      year: 1955,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Rainbow: Nisha Rokubō no Shichinin, Vol. 1, Cap. 1 (Weekly Young Sunday · Shogakukan, 2002; verano de Shōwa 30)',
      source: 'Rainbow (George Abe y Masasumi Kakizaki) · Capítulo 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/Rainbow:_Nisha_Rokub%C5%8D_no_Shichinin',
      referenceYearRationale:
        'El manga fija explícitamente la llegada de los seis muchachos al Reformatorio Especial de Shōnan en el verano del año 30 de la era Shōwa (1955).',
    },

    // 33: From Up on Poppy Hill (Segunda mitad s. XX · Década de 1960) — NUEVA v1.1
    {
      id: 'manga_poppy_hill_yokohama',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'From Up on Poppy Hill',
      workOrContinuity: 'Kokuriko-zaka kara (Película de Gorō Miyazaki · Studio Ghibli)',
      title: 'Umi y Shun defienden la casa club Quartier Latin en Yokohama',
      description:
        'Mientras la ciudad portuaria se prepara para recibir los Juegos Olímpicos de Tokio, los estudiantes se movilizan para salvar su antiguo edificio de clubes.',
      category: 'manga_historia',
      illustrationId: 'manga_poppy_hill_yokohama',
      artworkPath: null,
      year: 1963,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'From Up on Poppy Hill (Kokuriko-zaka kara), película de Studio Ghibli (2011; Yokohama, 1963)',
      source: 'From Up on Poppy Hill (Gorō Miyazaki / Hayao Miyazaki · Studio Ghibli)',
      sourceUrl: 'https://en.wikipedia.org/wiki/From_Up_on_Poppy_Hill',
      referenceYearRationale:
        'La película de Studio Ghibli sitúa explícitamente su acción en Yokohama durante la primavera de 1963, el año previo a los Juegos Olímpicos de Tokio.',
      continuityNotes:
        'El manga original de Tetsurō Sayama y Chizuru Takahashi (1980) transcurría en su presente; se adopta la continuidad fílmica de Studio Ghibli (1963), explícitamente fechada y mundialmente reconocida.',
    },

    // Only Yesterday (Segunda mitad s. XX · Década de 1960) — NUEVA v1.2
    {
      id: 'manga_only_yesterday_recuerdos',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Only Yesterday',
      workOrContinuity: 'Only Yesterday / Omohide Poro Poro (Película de Isao Takahata · Studio Ghibli, 1991)',
      title: 'Los recuerdos de infancia escolar acompañan a Taeko hacia Yamagata',
      description:
        'Durante un viaje en tren nocturno hacia el campo, una oficinista de Tokio revive las vivencias de su quinto grado: la primera piña, el teatro escolar y el primer amor.',
      category: 'manga_historia',
      illustrationId: 'manga_only_yesterday_recuerdos',
      artworkPath: null,
      year: 1966,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Only Yesterday (Omohide Poro Poro), película de Isao Takahata / Studio Ghibli (1991; segmentos de recuerdos de quinto grado en Tokio)',
      source: 'Studio Ghibli Collection (Madman) / GKIDS — Only Yesterday',
      sourceUrl: 'https://www.studioghibli.com.au/onlyyesterday/',
      referenceYearRationale:
        'La ficha oficial de Studio Ghibli Collection sitúa los recuerdos escolares de Taeko (con 10 años, quinto curso en Tokio) en 1966, en coherencia con el presente adulto de 1982 (corroborado por GKIDS) y los hitos culturales mostrados en pantalla.',
      continuityNotes:
        'La sinopsis oficial de GKIDS corrobora explícitamente el presente adulto de 1982, mientras la página oficial de Studio Ghibli Collection (studioghibli.com.au) consigna tanto 1982 como 1966 para la infancia de Taeko en quinto grado; los recuerdos incluyen referencias culturales contemporáneas inequívocas como la fiebre de The Beatles en Japón y la emisión de Hyokkori Hyōtanjima. No se afirma la existencia de una cartela literal «1966» en pantalla. El manga original de Hotaru Okamoto y Yuko Tone (1982) recogía solo los recuerdos escolares y fue adaptado por Takahata añadiendo el marco adulto.',
    },

    // 34–36: 20th Century Boys (Segunda mitad s. XX y Siglo XXI · CORREGIDA v1.1: 2015 → 2017)
    {
      id: 'manga_20cb_libro_profecias',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: '20th Century Boys',
      workOrContinuity: '20th Century Boys (Manga original de Naoki Urasawa)',
      title: 'Kenji y sus amigos escriben el Libro de las Profecías',
      description:
        'En una base secreta de hierba alta, una pandilla de niños inventa una historia de héroes contra villanos que años después cobrará vida.',
      category: 'manga_misterio',
      illustrationId: 'manga_20cb_libro_profecias',
      artworkPath: null,
      year: 1969,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: '20th Century Boys, Vol. 1, Cap. 1–6 (Big Comic Spirits · Shogakukan, 1999)',
      source: '20th Century Boys (Naoki Urasawa)',
      sourceUrl: 'https://en.wikipedia.org/wiki/20th_Century_Boys',
      referenceYearRationale:
        'La infancia en el descampado, la llegada del hombre a la Luna y la redacción del Libro de las Profecías se fechan explícitamente en el verano de 1969.',
    },
    {
      id: 'manga_20cb_nochevieja_sangrienta',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: '20th Century Boys',
      workOrContinuity: '20th Century Boys (Manga original de Naoki Urasawa)',
      title: 'Nochevieja Sangrienta y ataque del robot gigante en Tokio',
      description:
        'La secta de «Amigo» cumple las páginas del cuaderno infantil liberando un virus y un coloso metálico en el corazón de la capital.',
      category: 'manga_misterio',
      illustrationId: 'manga_20cb_nochevieja_sangrienta',
      artworkPath: null,
      year: 2000,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: '20th Century Boys, Vol. 5–6, Cap. 49–58 «Nochevieja Sangrienta»',
      source: '20th Century Boys · Arco Nochevieja Sangrienta (Naoki Urasawa)',
      sourceUrl: 'https://en.wikipedia.org/wiki/20th_Century_Boys',
      referenceYearRationale:
        'El ataque conocido como Nochevieja Sangrienta acontece explícitamente la noche del 31 de diciembre de 2000.',
    },
    {
      id: 'manga_20cb_regreso_kenji',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: '20th Century Boys',
      workOrContinuity: '20th Century Boys / 21st Century Boys (Manga original de Naoki Urasawa)',
      title: 'Kenji regresa a Tokio para desenmascarar a «Amigo»',
      description:
        'Mientras su sobrina Kanna lidera la resistencia clandestina, el músico errante recupera la memoria y cruza las murallas rumbo a la Expo.',
      category: 'manga_scifi',
      illustrationId: 'manga_20cb_regreso_kenji',
      artworkPath: null,
      year: 2017,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        '20th Century Boys, Vol. 18–22, Cap. 191–249 (Año 3FE = 2017) y 21st Century Boys',
      source: '20th Century Boys · Arco final 3FE (Naoki Urasawa)',
      sourceUrl: 'https://en.wikipedia.org/wiki/20th_Century_Boys',
      referenceYearRationale:
        'Tras proclamarse la Era Amigo en 2015 (1FE), el cruce de la muralla de cuarentena por Kenji y el clímax en la Expo suceden explícitamente en 3FE, equivalente canónico al año gregoriano 2017.',
      continuityNotes:
        'Corregida en v1.1 de 2015 a 2017: 2015 corresponde al inicio del régimen de Amigo (1FE) y la resistencia inicial de Kanna, mientras el regreso de Kenji ocurre dos años después (3FE = 2017).',
    },

    // 37–38: Akira (Segunda mitad s. XX y Siglo XXI · CORREGIDA v1.1: 1988 película → 1982 manga)
    {
      id: 'manga_akira_destruccion_tokio',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Akira',
      workOrContinuity: 'Akira (Manga original de Katsuhiro Otomo)',
      title: 'Explosión singular que destruye la antigua Tokio',
      description:
        'Una cúpula de luz arrasa la metrópoli japonesa y desencadena un conflicto global, dejando un cráter junto a la bahía.',
      category: 'manga_scifi',
      illustrationId: 'manga_akira_destruccion_tokio',
      artworkPath: null,
      year: 1982,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Akira, Vol. 1, páginas iniciales «6 de diciembre de 1982, región de Kantō» (Young Magazine · Kodansha, 1982)',
      source: 'Akira (Katsuhiro Otomo · Manga original, Vol. 1)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Akira_(manga)',
      referenceYearRationale:
        'Las páginas de apertura del manga original de Katsuhiro Otomo fechan la explosión de la antigua Tokio exactamente el 6 de diciembre de 1982 (37 años antes de 2019).',
      continuityNotes:
        'Alineada en v1.1 al estándar manga-primario del catálogo (1982). La película anime de 1988 desplazó la explosión al 16 de julio de 1988 (31 años antes de 2019).',
    },
    {
      id: 'manga_akira_neo_tokio',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Akira',
      workOrContinuity: 'Akira (Manga original y película de Katsuhiro Otomo)',
      title: 'Despertar psíquico de Tetsuo Shima en Neo-Tokio',
      description:
        'Tras un accidente en motocicleta con un niño esper, el amigo de Kaneda adquiere un poder incontrolable que amenaza la ciudad reconstruida.',
      category: 'manga_scifi',
      illustrationId: 'manga_akira_neo_tokio',
      artworkPath: null,
      year: 2019,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Akira, Vol. 1, Cap. 1 «Neo-Tokio, 2019» (Kodansha) / Película (1988)',
      source: 'Akira (Katsuhiro Otomo) · Cronología de Neo-Tokio',
      sourceUrl: 'https://en.wikipedia.org/wiki/Akira_(manga)',
      referenceYearRationale:
        'Tanto el manga original como la película sitúan explícitamente los sucesos de Kaneda y Tetsuo en Neo-Tokio en el año 2019.',
    },

    // 39–40: Chainsaw Man (RECLASIFICADA v1.1: 1984 exacta → intervalo 1983–1984 aprox.)
    {
      id: 'manga_csm_demonio_pistola',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Chainsaw Man',
      workOrContinuity: 'Chainsaw Man (Manga original de Tatsuki Fujimoto · Parte 1)',
      title: 'Aparición devastadora del Demonio Pistola',
      description:
        'Nacido del terror global a las armas de fuego, un demonio colosal arrasa ciudades enteras en apenas cinco minutos antes de desvanecerse.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_csm_demonio_pistola',
      artworkPath: null,
      year: 1984,
      dateApproximate: true,
      dateCertainty: 'intervalo',
      dateRange: '1983–1984',
      primaryReference:
        'Chainsaw Man, Vol. 2, Cap. 13 «Gun Devil» y Vol. 9, Cap. 75 (Weekly Shōnen Jump · Shueisha)',
      source: 'Chainsaw Man (Tatsuki Fujimoto) · Capítulos 13 y 75',
      sourceUrl: 'https://en.wikipedia.org/wiki/Chainsaw_Man',
      referenceYearRationale:
        'El Cap. 75 confirma explícitamente que la Parte 1 transcurre en septiembre de 1997, mientras el Cap. 13 señala que la masacre del Demonio Pistola ocurrió un 18 de noviembre «hace trece años», situándola en el intervalo canónico 1983–1984 (1984 como valor de referencia aproximado).',
      continuityNotes:
        'Reclasificada en v1.1 de exacta a intervalo aproximado (1983–1984): contar 13 años exactos desde septiembre de 1997 apunta a noviembre de 1983, mientras la resta anual simple da 1984.',
    },
    {
      id: 'manga_csm_denji_pochita',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Chainsaw Man',
      workOrContinuity: 'Chainsaw Man (Manga original de Tatsuki Fujimoto · Parte 1)',
      title: 'Denji se fusiona con Pochita y entra en Seguridad Pública',
      description:
        'Tras ser traicionado por la yakuza, un cazador de demonios endeudado renace con motosierras y es reclutado por Makima en Tokio.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_csm_denji_pochita',
      artworkPath: null,
      year: 1997,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Chainsaw Man, Vol. 1, Cap. 1–2 y confirmación de fecha en Vol. 9, Cap. 75 (12 sept. 1997)',
      source: 'Chainsaw Man (Tatsuki Fujimoto) · Cronología canónica de Parte 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/Chainsaw_Man',
      referenceYearRationale:
        'El registro del ataque del Demonio Pistola en el Cap. 75 fecha explícitamente la Parte 1 de Chainsaw Man en 1997.',
    },

    // 41: Banana Fish
    {
      id: 'manga_banana_fish_ny',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Banana Fish',
      workOrContinuity: 'Banana Fish (Manga original de Akimi Yoshida)',
      title: 'Ash Lynx investiga el misterio de Banana Fish en Nueva York',
      description:
        'El joven líder de una pandilla neoyorquina y un fotógrafo japonés desentrañan una conspiración criminal ligada a una misteriosa sustancia.',
      category: 'manga_misterio',
      illustrationId: 'manga_banana_fish_ny',
      artworkPath: null,
      year: 1985,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Banana Fish, Vol. 1, Cap. 1 (Bessatsu Shōjo Comic · Shogakukan, 1985)',
      source: 'Banana Fish (Akimi Yoshida · Manga original)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Banana_Fish',
      referenceYearRationale:
        'El manga original de Akimi Yoshida fecha explícitamente el inicio de la trama en Nueva York en 1985 (doce años después del prólogo de Vietnam de 1973).',
      continuityNotes:
        'La adaptación animada de MAPPA (2018) modernizó la ambientación a finales de la década de 2010; este catálogo sigue el canon original del manga (1985).',
    },

    // 42–43: Monster
    {
      id: 'manga_monster_operacion_johan',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Monster',
      workOrContinuity: 'Monster (Manga original de Naoki Urasawa)',
      title: 'El Dr. Kenzo Tenma salva la vida del niño Johan Liebert',
      description:
        'Un brillante neurocirujano en Düsseldorf desobedece a la dirección de su hospital para operar a un niño herido en lugar del alcalde.',
      category: 'manga_misterio',
      illustrationId: 'manga_monster_operacion_johan',
      artworkPath: null,
      year: 1986,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Monster, Vol. 1, Cap. 1–2 «Herr Dr. Tenma» (Big Comic Original, 1994)',
      source: 'Monster (Naoki Urasawa) · Capítulo 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/Monster_(manga)',
      referenceYearRationale:
        'El capítulo 1 abre explícitamente en Düsseldorf en 1986, año de la operación decisiva de Kenzo Tenma en el Eisler Memorial Hospital.',
    },
    {
      id: 'manga_monster_persecucion_alemania',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Monster',
      workOrContinuity: 'Monster (Manga original de Naoki Urasawa)',
      title: 'Kenzo Tenma emprende la caza de Johan por Alemania',
      description:
        'Al descubrir que el niño al que salvó se ha convertido en un manipulador despiadado, el médico abandona su carrera para detenerlo.',
      category: 'manga_misterio',
      illustrationId: 'manga_monster_persecucion_alemania',
      artworkPath: null,
      year: 1995,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Monster, Vol. 1, Cap. 4–8 «Nueve años después» (1995)',
      source: 'Monster · Salto temporal principal (Naoki Urasawa)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Monster_(manga)',
      referenceYearRationale:
        'El manga indica explícitamente un salto de nueve años desde 1986 hasta 1995, cuando Tenma se reencuentra con Johan adulto e inicia su persecución.',
    },

    // 5 Centimeters per Second (Segunda mitad s. XX · 1995) — NUEVA v1.2
    {
      id: 'manga_5cm_estacion_iwafune',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: '5 Centimeters per Second',
      workOrContinuity:
        '5 Centimeters per Second / Byōsoku 5 Senchimētoru (Película anime original de Makoto Shinkai · CoMix Wave, 2007)',
      title: 'Takaki viaja bajo la nevada para reencontrarse con Akari en Iwafune',
      description:
        'Separados tras terminar la escuela primaria, un estudiante recorre en tren varias horas entre retrasos ferroviarios para ver a su amiga de la infancia bajo un cerezo solitario.',
      category: 'manga_historia',
      illustrationId: 'manga_5cm_estacion_iwafune',
      artworkPath: null,
      year: 1995,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        '5 Centimeters per Second (Byōsoku 5 Senchimētoru), Parte 1 «Ōukasho» («Extracto de flor de cerezo»), película anime de Makoto Shinkai (2007)',
      source: '5 Centimeters per Second (Makoto Shinkai · CoMix Wave Films, 2007)',
      sourceUrl: 'https://en.wikipedia.org/wiki/5_Centimeters_per_Second',
      referenceYearRationale:
        'En la Parte 1 (Ōukasho) de la película original de 2007, las cartas y el diario de Takaki fechan explícitamente su viaje invernal en tren hasta la estación de Iwafune el 4 de marzo de 1995.',
      continuityNotes:
        'Se toma estrictamente la continuidad de la película anime original de 2007 (donde la Parte 1 culmina el 4 de marzo de 1995 y el epílogo se sitúa en 2008). Nota de calendario: el 4 de marzo de 1995 aparece rotulado como viernes en los materiales de la película pese a haber sido sábado en el calendario real, detalle interno que no altera el año canónico 1995. Diferenciar de la novela derivada One More Side (2011) y la película live-action de 2025, donde figuran fechas posteriores como 2009.',
    },

    // 44: Erased (1 carta icónica de los años 80)
    {
      id: 'manga_erased_hokkaido_infancia',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Erased',
      workOrContinuity: 'Boku dake ga Inai Machi (Manga original de Kei Sanbe)',
      title: 'Satoru regresa a su niñez para salvar a Kayo Hinazuki',
      description:
        'Atrapado de nuevo en su cuerpo infantil en una nevada ciudad de Hokkaido, el protagonista intenta cambiar el destino de su compañera de clase.',
      category: 'manga_misterio',
      illustrationId: 'manga_erased_hokkaido_infancia',
      artworkPath: null,
      year: 1988,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Erased (Boku dake ga Inai Machi), Vol. 1, Cap. 2–6 (Young Ace · Kadokawa)',
      source: 'Erased (Kei Sanbe) · Arco de febrero de 1988',
      sourceUrl: 'https://en.wikipedia.org/wiki/Erased_(manga)',
      referenceYearRationale:
        'El Revival de dieciocho años desde mayo de 2006 lleva a Satoru Fujinuma explícitamente a febrero de 1988 en Hokkaido.',
    },

    // 45–46: Fate (UNIFICADA v1.1 bajo franquicia 'Fate')
    {
      id: 'manga_fate_zero_cuarta_guerra',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Fate',
      workOrContinuity: 'Fate/Zero (Novela ligera de Gen Urobuchi · Type-Moon · Continuidad paralela)',
      title: 'Cuarta Guerra del Santo Grial e incendio de Fuyuki',
      description:
        'Siete magos convocan espíritus heroicos para disputar un artefacto omnipotente, desatando una catástrofe que marca a un niño superviviente.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_fate_zero_cuarta_guerra',
      artworkPath: null,
      year: 1994,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Fate/Zero, Vol. 1–4 (Type-Moon, 2006–2007; Cuarta Guerra, 1994)',
      source: 'Fate/Zero (Gen Urobuchi / Type-Moon)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Fate/Zero',
      referenceYearRationale:
        'La Cuarta Guerra del Santo Grial y el incendio de Fuyuki acontecen canónicamente diez años antes de Fate/stay night, en noviembre de 1994.',
      continuityNotes:
        'Unificada en v1.1 bajo la franquicia «Fate». Kinoko Nasu aclaró posteriormente que Fate/Zero pertenece a una línea temporal paralela muy cercana a Fate/stay night, compartiendo las fechas canónicas de 1994 y 2004.',
    },
    {
      id: 'manga_fate_stay_night_quinta_guerra',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Fate',
      workOrContinuity: 'Fate/stay night (Novela visual / Manga / Anime · Type-Moon)',
      title: 'Shirou Emiya invoca a Saber en la Quinta Guerra',
      description:
        'Tras presenciar un duelo nocturno en su instituto, un joven aprendiz de mago queda atrapado en el ritual secreto de la ciudad de Fuyuki.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_fate_stay_night_quinta_guerra',
      artworkPath: null,
      year: 2004,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Fate/stay night, Prólogo y Día 3 (Novela visual Type-Moon, 2004)',
      source: 'Fate/stay night (Kinoko Nasu · Type-Moon)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Fate/stay_night',
      referenceYearRationale:
        'El calendario diario de la novela visual y sus adaptaciones sitúa explícitamente la invocación de Saber y la Quinta Guerra del Santo Grial en febrero de 2004.',
      continuityNotes:
        'Unificada en v1.1 bajo la franquicia «Fate», diferenciando obra y continuidad respecto a Fate/Zero.',
    },

    // 47: Macross (1 carta fundacional en 1999)
    {
      id: 'manga_macross_caida_ass1',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Macross',
      workOrContinuity: 'The Super Dimension Fortress Macross (Serie anime original de Studio Nue)',
      title: 'Impacto de la nave alienígena ASS-1 en el Pacífico',
      description:
        'Una gigantesca fortaleza espacial desconocida se estrella en la isla South Ataria, revelando a la humanidad que no está sola en el universo.',
      category: 'manga_scifi',
      illustrationId: 'manga_macross_caida_ass1',
      artworkPath: null,
      year: 1999,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'The Super Dimension Fortress Macross, Episodio 1 «Boobytrap» — narración inicial (1982)',
      source: 'The Super Dimension Fortress Macross · Cronología oficial',
      sourceUrl: 'https://en.wikipedia.org/wiki/The_Super_Dimension_Fortress_Macross',
      referenceYearRationale:
        'La narración de apertura del episodio 1 fija explícitamente la caída de la fortaleza alienígena ASS-1 en la isla South Ataria en julio de 1999.',
    },

    // Digimon Adventure (Segunda mitad s. XX · 1999) — NUEVA v1.2
    {
      id: 'manga_digimon_mundo_digital',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Digimon Adventure',
      workOrContinuity: 'Digimon Adventure (Serie anime original de Toei Animation, 1999)',
      title: 'Los Niños Elegidos son transportados al Mundo Digital',
      description:
        'Durante un campamento de verano interrumpido por una extraña nevada, siete niños reciben sus Digivices y caen en la Isla File junto a sus compañeros digitales.',
      category: 'manga_accion',
      illustrationId: 'manga_digimon_mundo_digital',
      artworkPath: null,
      year: 1999,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Digimon Adventure, Episodio 1 «And so it begins...» y Episodio 21 «Home Away from Home» (Toei Animation, 1999)',
      source: 'Digimon Adventure (Toei Animation, 1999) · Episodios 1 y 21',
      sourceUrl: 'https://en.wikipedia.org/wiki/Digimon_Adventure',
      referenceYearRationale:
        'La propia narrativa de la serie original fija la partida al Mundo Digital el 1 de agosto de 1999, fecha corroborada explícitamente en pantalla dentro del Episodio 21 mediante el calendario del apartamento de Taichi en Odaiba (sin apoyarse únicamente en el año de emisión televisiva).',
      continuityNotes:
        'Corresponde exclusivamente a la continuidad clásica de Digimon Adventure (1999) y su secuela 02, celebrada como el «Odaiba Memorial Day» (1 de agosto de 1999). No debe confundirse con el reinicio Digimon Adventure: (2020), que traslada la ambientación a una continuidad contemporánea distinta.',
    },

    // 48–49: Neon Genesis Evangelion (Siglo XXI)
    {
      id: 'manga_eva_segundo_impacto',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Neon Genesis Evangelion',
      workOrContinuity: 'Neon Genesis Evangelion (Serie anime original de Gainax)',
      title: 'El Segundo Impacto devasta la Antártida',
      description:
        'Un experimento con el primer Ángel desata una catástrofe planetaria que derrite los polos, inunda costas y altera el clima de la Tierra.',
      category: 'manga_scifi',
      illustrationId: 'manga_eva_segundo_impacto',
      artworkPath: null,
      year: 2000,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Neon Genesis Evangelion, Episodio 7 y Episodio 21 «He Was Aware That He Was Still a Child» (Gainax, 1995–1996)',
      source: 'Neon Genesis Evangelion (Gainax) · Cronología oficial',
      sourceUrl: 'https://en.wikipedia.org/wiki/Neon_Genesis_Evangelion',
      referenceYearRationale:
        'La serie fecha explícitamente la catástrofe del Segundo Impacto en la Antártida el 13 de septiembre de 2000.',
    },
    {
      id: 'manga_eva_llegada_shinji',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Neon Genesis Evangelion',
      workOrContinuity: 'Neon Genesis Evangelion (Serie anime original de Gainax)',
      title: 'Shinji Ikari llega a Tokio-3 y pilota la Unidad-01',
      description:
        'Convocado por su padre en el cuartel de NERV, un adolescente debe subir a un coloso biomecánico para detener el ataque de Sachiel.',
      category: 'manga_scifi',
      illustrationId: 'manga_eva_llegada_shinji',
      artworkPath: null,
      year: 2015,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Neon Genesis Evangelion, Episodio 1 «Angel Attack» (Gainax, 1995)',
      source: 'Neon Genesis Evangelion · Episodio 1 (Gainax)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Neon_Genesis_Evangelion',
      referenceYearRationale:
        'El episodio 1 abre con la cartela explícita «2015 A.D.», quince años después del Segundo Impacto.',
    },

    // NANA (Siglo XXI · 2001 · Continuidad anime Madhouse) — NUEVA v1.2
    {
      id: 'manga_nana_tren_tokio',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'NANA',
      workOrContinuity: 'NANA (Serie anime de Madhouse, 2006–2007 · basada en el manga de Ai Yazawa)',
      title: 'Nana Osaki y Nana Komatsu coinciden en el tren hacia Tokio',
      description:
        'Dos jóvenes veinteañeras con el mismo nombre pero personalidades opuestas comparten asiento en un tren detenido por la nieve rumbo a su nueva vida en la capital.',
      category: 'manga_historia',
      illustrationId: 'manga_nana_tren_tokio',
      artworkPath: null,
      year: 2001,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'NANA (Madhouse, 2006–2007), Episodio 1 «Prologue: Nana and NANA» y Episodio 30 «Breakdown, Nana’s Heart» (5 de marzo de 2001)',
      source: 'NANA (Anime de Madhouse, Episodios 1 y 30 · basado en Ai Yazawa)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Nana_(manga)',
      referenceYearRationale:
        'En la continuidad del anime de Madhouse (Episodios 1 y 30), el encuentro fortuito de Nana Osaki y Nana Komatsu en el tren hacia Tokio durante la nevada queda fijado explícitamente el 5 de marzo de 2001.',
      continuityNotes:
        'Se adopta de forma explícita la continuidad de la serie anime de Madhouse (2006–2007), donde los episodios 1 y 30 respaldan el 5 de marzo de 2001. En el manga original de Ai Yazawa, el encuentro en el tren se relata en el Volumen 2 (tras los capítulos prólogo dedicados por separado a cada protagonista) sin un sello editorial «2001» verificado directamente en esta auditoría, por lo que no se atribuye la fecha a los capítulos 1–2 del manga.',
    },

    // 50: Astro Boy
    {
      id: 'manga_astro_boy_nacimiento',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Astro Boy',
      workOrContinuity: 'Tetsuwan Atom (Manga original de Osamu Tezuka)',
      title: 'Nacimiento del niño robot Atom creado por el Dr. Tenma',
      description:
        'Tras perder a su hijo en un accidente, el director del Ministerio de Ciencia construye un androide con corazón humano y energía atómica.',
      category: 'manga_scifi',
      illustrationId: 'manga_astro_boy_nacimiento',
      artworkPath: null,
      year: 2003,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Tetsuwan Atom (Astro Boy), historia de origen «The Birth of Astro Boy» (Osamu Tezuka · Tezuka Productions)',
      source: 'Astro Boy (Osamu Tezuka) · Fecha oficial de nacimiento de Atom',
      sourceUrl: 'https://en.wikipedia.org/wiki/Astro_Boy',
      referenceYearRationale:
        'Osamu Tezuka y Tezuka Productions fijaron oficialmente el nacimiento de Atom (Astro Boy) el 7 de abril de 2003.',
      continuityNotes:
        'Algunas adaptaciones de los años 60 y 80 mencionaron variantes menores, pero el 7 de abril de 2003 es la fecha canónica oficial consagrada por Tezuka y celebrada editorialmente.',
    },

    // 51–52: Death Note (2 cartas icónicas, canon manga)
    {
      id: 'manga_death_note_cuaderno',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Death Note',
      workOrContinuity: 'Death Note (Manga original de Ohba y Obata · Guía How to Read 13)',
      title: 'Light Yagami recoge el cuaderno Death Note',
      description:
        'Un estudiante sobresaliente encuentra una libreta negra caída en el patio del instituto y descubre el poder letal del shinigami Ryuk.',
      category: 'manga_misterio',
      illustrationId: 'manga_death_note_cuaderno',
      artworkPath: null,
      year: 2003,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Death Note, Vol. 1, Cap. 1 «Boredom» y guía oficial Death Note 13: How to Read (Shueisha)',
      source: 'Death Note 13: How to Read · Cronología oficial del manga',
      sourceUrl: 'https://en.wikipedia.org/wiki/Death_Note',
      referenceYearRationale:
        'En el canon del manga (confirmado en Death Note 13: How to Read), Light recoge el cuaderno el 28 de noviembre de 2003.',
      continuityNotes:
        'El anime de Madhouse (2006) desplazó toda la cronología tres años adelante (2006–2013); este catálogo sigue el estándar manga-primario (2003).',
    },
    {
      id: 'manga_death_note_almacen_near',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Death Note',
      workOrContinuity: 'Death Note (Manga original de Ohba y Obata · Guía How to Read 13)',
      title: 'Near desenmascara a Kira en el almacén Yellow Box',
      description:
        'El sucesor de L reúne al equipo de investigación japonesa y demuestra ante todos el intercambio secreto de los cuadernos.',
      category: 'manga_misterio',
      illustrationId: 'manga_death_note_almacen_near',
      artworkPath: null,
      year: 2010,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Death Note, Vol. 12, Cap. 103–107 «Yellow Box» (Weekly Shōnen Jump, 2006)',
      source: 'Death Note (Tsugumi Ohba y Takeshi Obata) · Cronología final del manga',
      sourceUrl: 'https://en.wikipedia.org/wiki/Death_Note',
      referenceYearRationale:
        'El encuentro en el almacén Yellow Box y la muerte de Light Yagami se fechan explícitamente el 28 de enero de 2010 en el manga original.',
      continuityNotes:
        'En el anime de Madhouse el enfrentamiento en el almacén sucede el 28 de enero de 2013; aquí se mantiene el canon original del manga (2010).',
    },

    // 53: Tokyo Revengers (1 carta)
    {
      id: 'manga_tokyo_revengers_pasado',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Tokyo Revengers',
      workOrContinuity: 'Tokyo Revengers (Manga original de Ken Wakui)',
      title: 'Takemichi conoce a Mikey y Draken en la Tokyo Manji',
      description:
        'Tras retroceder doce años hasta la secundaria, un joven se acerca a los líderes de una pandilla juvenil para evitar que se corrompa.',
      category: 'manga_accion',
      illustrationId: 'manga_tokyo_revengers_pasado',
      artworkPath: null,
      year: 2005,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Tokyo Revengers, Vol. 1, Cap. 1–4 (Weekly Shōnen Magazine · Kodansha, 2017)',
      source: 'Tokyo Revengers (Ken Wakui) · Capítulos 1–4',
      sourceUrl: 'https://en.wikipedia.org/wiki/Tokyo_Revengers',
      referenceYearRationale:
        'El primer salto temporal de doce años desde julio de 2017 lleva a Takemichi Hanagaki exactamente a julio de 2005.',
    },

    // 54: Steins;Gate
    {
      id: 'manga_steins_gate_akihabara',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Steins;Gate',
      workOrContinuity: 'Steins;Gate (Novela visual de 5pb./Nitroplus · Anime de White Fox)',
      title: 'Okabe Rintaro descubre los D-Mails en Akihabara',
      description:
        'Un autoproclamado científico loco comprueba que su Teléfono Microondas envía mensajes de texto al pasado y altera la línea del mundo.',
      category: 'manga_scifi',
      illustrationId: 'manga_steins_gate_akihabara',
      artworkPath: null,
      year: 2010,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Steins;Gate, Prólogo y Episodio 1 «Turning Point» (28 de julio de 2010)',
      source: 'Steins;Gate (5pb. / Nitroplus)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Steins;Gate',
      referenceYearRationale:
        'El calendario de pantalla de la novela visual y el anime fecha explícitamente la conferencia de Radio Kaikan y el primer D-Mail el 28 de julio de 2010.',
    },

    // Haikyuu!!
    {
      id: 'manga_haikyuu_karasuno',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Haikyuu!!',
      workOrContinuity: 'Haikyuu!! (Manga original de Haruichi Furudate)',
      title: 'Hinata y Kageyama ingresan al club de voleibol Karasuno',
      description:
        'Dos rivales de secundaria se reencuentran en el mismo instituto y combinan un remate veloz para devolver la gloria a los cuervos sin alas.',
      category: 'manga_accion',
      illustrationId: 'manga_haikyuu_karasuno',
      artworkPath: null,
      year: 2012,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Haikyu!!, Vol. 1, Cap. 1–2 y confirmación del calendario de los Nacionales 2013 (Cap. 232 / guía oficial)',
      source: 'Haikyu!! (Haruichi Furudate) · Calendario escolar del manga',
      sourceUrl: 'https://en.wikipedia.org/wiki/Haikyu!!',
      referenceYearRationale:
        'El primer año escolar de Hinata y Kageyama en Karasuno se sitúa canónicamente a partir de abril de 2012, enlazando con el torneo de primavera de enero de 2013 y el salto temporal posterior.',
    },

    // 57: Your Name (1 carta)
    {
      id: 'manga_your_name_cometa',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Your Name',
      workOrContinuity: 'Kimi no Na wa (Película anime de Makoto Shinkai · CoMix Wave Films)',
      title: 'Caída del fragmento del cometa Tiamat en Itomori',
      description:
        'Durante el festival de otoño, un cometa milenario se divide en el cielo nocturno y amenaza con destruir un tranquilo pueblo de montaña.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_your_name_cometa',
      artworkPath: null,
      year: 2013,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Your Name (Kimi no Na wa), registro de víctimas de Itomori «4 de octubre de 2013» (2016)',
      source: 'Your Name (Makoto Shinkai)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Your_Name',
      referenceYearRationale:
        'Los registros de biblioteca y calendario del teléfono muestran explícitamente que el impacto del fragmento de Tiamat en Itomori ocurre el 4 de octubre de 2013.',
    },

    // 58: Jujutsu Kaisen (1 carta)
    {
      id: 'manga_jjk_incidente_shibuya',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Jujutsu Kaisen',
      workOrContinuity: 'Jujutsu Kaisen (Manga original de Gege Akutami)',
      title: 'El Incidente de Shibuya y el sellado de Satoru Gojo',
      description:
        'En la noche de Halloween, una barrera encierra la estación de Shibuya para tender una trampa al hechicero más poderoso del mundo.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_jjk_incidente_shibuya',
      artworkPath: null,
      year: 2018,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Jujutsu Kaisen, Vol. 10–16, Cap. 83–136 «Arco del Incidente de Shibuya» (31 oct. 2018)',
      source: 'Jujutsu Kaisen · Arco del Incidente de Shibuya (Gege Akutami)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Jujutsu_Kaisen',
      referenceYearRationale:
        'El manga marca con sellos de fecha y hora cada fase del Incidente de Shibuya en la noche del 31 de octubre de 2018.',
    },

    // 59: Blue Lock
    {
      id: 'manga_blue_lock_proyecto',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Blue Lock',
      workOrContinuity: 'Blue Lock (Manga original de Muneyuki Kaneshiro y Yusuke Nomura)',
      title: 'Jinpachi Ego inaugura la prisión futbolística Blue Lock',
      description:
        'Tras la eliminación de Japón en octavos de final del Mundial, trescientos delanteros juveniles compiten para forjar al goleador más egoísta.',
      category: 'manga_accion',
      illustrationId: 'manga_blue_lock_proyecto',
      artworkPath: null,
      year: 2018,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Blue Lock, Vol. 1, Cap. 1 «Dream» (Weekly Shōnen Magazine · Kodansha, 2018)',
      source: 'Blue Lock (Muneyuki Kaneshiro y Yusuke Nomura) · Capítulo 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/Blue_Lock',
      referenceYearRationale:
        'El capítulo 1 abre explícitamente tras la eliminación de Japón en el Mundial de 2018 y la creación inmediata del proyecto Blue Lock ese mismo otoño (noviembre de 2018).',
    },

    // 60–61: Dr. Stone (2019 y 5738)
    {
      id: 'manga_dr_stone_petrificacion',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Dr. Stone',
      workOrContinuity: 'Dr. Stone (Manga original de Riichiro Inagaki y Boichi)',
      title: 'Un destello verde petrifica a toda la humanidad',
      description:
        'En cuestión de segundos, una luz misteriosa envuelve el planeta y convierte a miles de millones de personas en estatuas de piedra.',
      category: 'manga_scifi',
      illustrationId: 'manga_dr_stone_petrificacion',
      artworkPath: null,
      year: 2019,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference: 'Dr. Stone, Vol. 1, Cap. 1 «Stone World» y Cap. 43–44 (Weekly Shōnen Jump)',
      source: 'Dr. Stone (Riichiro Inagaki y Boichi)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Dr._Stone',
      referenceYearRationale:
        'El cálculo astronómico de Senku y los registros de la ISS confirman que el rayo de petrificación global ocurrió en junio de 2019.',
    },
    {
      id: 'manga_dr_stone_despertar_senku',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Dr. Stone',
      workOrContinuity: 'Dr. Stone (Manga original de Riichiro Inagaki y Boichi)',
      title: 'Senku Ishigami despierta en el Mundo de Piedra',
      description:
        'Tras contar los segundos durante milenios en la oscuridad, un joven genio rompe la piedra y jura reconstruir la civilización con ciencia.',
      category: 'manga_scifi',
      illustrationId: 'manga_dr_stone_despertar_senku',
      artworkPath: null,
      year: 5738,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Dr. Stone, Vol. 1, Cap. 1 «Stone World» (talla en el árbol: 1 de abril de 5738)',
      source: 'Dr. Stone · Capítulo 1 (Riichiro Inagaki y Boichi)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Dr._Stone',
      referenceYearRationale:
        'Senku cuenta los segundos exactos de su petrificación y talla en un árbol la fecha canónica de su despertar: 1 de abril del año 5738.',
    },

    // 62: Weathering with You
    {
      id: 'manga_weathering_tokio',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Weathering with You',
      workOrContinuity: 'Tenki no Ko (Película anime de Makoto Shinkai · CoMix Wave Films)',
      title: 'Hodaka y Hina despejan las lluvias eternas de Tokio',
      description:
        'Un chico fugado a la capital conoce a una joven capaz de abrir claros de sol entre las nubes mediante plegarias en un santuario en ruinas.',
      category: 'manga_sobrenatural',
      illustrationId: 'manga_weathering_tokio',
      artworkPath: null,
      year: 2021,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Weathering with You (Tenki no Ko), registros meteorológicos y calendario de pantalla (2019; acción principal en 2021)',
      source: 'Weathering with You (Makoto Shinkai)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Weathering_with_You',
      referenceYearRationale:
        'Las fechas visibles en pantalla, certificados y diarios sitúan explícitamente la fuga de Hodaka a Tokio y las lluvias extraordinarias en el verano de 2021.',
    },

    // 63: Sword Art Online (1 carta)
    {
      id: 'manga_sao_lanzamiento_aincrad',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Sword Art Online',
      workOrContinuity: 'Sword Art Online (Novela ligera de Reki Kawahara · Arco Aincrad)',
      title: 'Diez mil jugadores quedan atrapados en Aincrad',
      description:
        'El creador del casco NerveGear elimina el botón de desconexión y anuncia que morir dentro del castillo flotante significa morir en la realidad.',
      category: 'manga_scifi',
      illustrationId: 'manga_sao_lanzamiento_aincrad',
      artworkPath: null,
      year: 2022,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Sword Art Online, Vol. 1 «Aincrad», Cap. 1–2 (Dengeki Bunko, 2009; 6 nov. 2022)',
      source: 'Sword Art Online (Reki Kawahara)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Sword_Art_Online',
      referenceYearRationale:
        'El lanzamiento oficial de Sword Art Online y el discurso de Akihiko Kayaba ocurren explícitamente el 6 de noviembre de 2022.',
    },

    // 64: Cowboy Bebop — Puerta Astral (RECLASIFICADA v1.1: atribucion_discutida 2021–2022)
    {
      id: 'manga_cowboy_bebop_puerta_astral',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Cowboy Bebop',
      workOrContinuity: 'Cowboy Bebop (Serie anime original de Sunrise)',
      title: 'Accidente de la Puerta Astral que fractura la Luna',
      description:
        'Una falla catastrófica en una puerta hiperespacial destruye parte del satélite terrestre y obliga a la humanidad a colonizar el sistema solar.',
      category: 'manga_scifi',
      illustrationId: 'manga_cowboy_bebop_puerta_astral',
      artworkPath: null,
      year: 2022,
      dateApproximate: true,
      dateCertainty: 'atribucion_discutida',
      dateRange: '2021–2022',
      primaryReference:
        'Cowboy Bebop, Sesión 18 «Speak Like a Child» (1998) y guías oficiales de cronología Sunrise',
      source: 'Cowboy Bebop (Sunrise) · Sesión 18 y cronología oficial',
      sourceUrl: 'https://en.wikipedia.org/wiki/Cowboy_Bebop',
      referenceYearRationale:
        'Las guías oficiales y sinopsis de Sunrise fechan el accidente de la Puerta Astral en 2022, mientras que en la Sesión 18 se menciona «hace 50 años» respecto a 2071 (2021) junto a la pérdida de registros anteriores a 2022.',
      continuityNotes:
        'Reclasificada en v1.1 como «atribucion_discutida» (c. 2022, rango 2021–2022) para reflejar con rigor la discrepancia menor entre diálogo en pantalla y materiales oficiales de Sunrise.',
    },

    // 65: Dennō Coil (Futuro próximo) — NUEVA v1.1
    {
      id: 'manga_denno_coil_daikoku',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Dennō Coil',
      workOrContinuity: 'Dennō Coil (Serie anime original de Mitsuo Iso · Madhouse)',
      title: 'Yuko Okonogi investiga misterios de realidad aumentada en Daikoku',
      description:
        'En una ciudad donde los niños usan gafas de realidad mixta y cuidan mascotas virtuales, un club escolar rastrea anomalías digitales prohibidas.',
      category: 'manga_scifi',
      illustrationId: 'manga_denno_coil_daikoku',
      artworkPath: null,
      year: 2026,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Dennō Coil, Episodio 1 «The Kids with Glasses» — prólogo «Año 2026» (NHK / Madhouse, 2007)',
      source: 'Dennō Coil (Mitsuo Iso · Madhouse) · Episodio 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/Denn%C5%8D_Coil',
      referenceYearRationale:
        'La introducción del episodio 1 fija explícitamente la acción en el año 2026, once años después de la popularización de las gafas de realidad aumentada.',
    },

    // 66: Ghost in the Shell (Futuro próximo)
    {
      id: 'manga_ghost_in_the_shell_titiritero',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Ghost in the Shell',
      workOrContinuity: 'Ghost in the Shell (Manga de Masamune Shirow · Película de Mamoru Oshii)',
      title: 'La Sección 9 persigue al Titiritero en la red',
      description:
        'La mayor cíborg Motoko Kusanagi investiga a un misterioso pirata informático capaz de invadir cerebros cibernéticos y cuestionar qué significa estar vivo.',
      category: 'manga_scifi',
      illustrationId: 'manga_ghost_in_the_shell_titiritero',
      artworkPath: null,
      year: 2029,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Ghost in the Shell, Manga Cap. 1 (Kodansha, 1989) y Película de Mamoru Oshii — cartela «2029» (1995)',
      source: 'Ghost in the Shell (Masamune Shirow / Mamoru Oshii)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Ghost_in_the_Shell_(1995_film)',
      referenceYearRationale:
        'Tanto el manga original como la película de 1995 establecen explícitamente el caso del Titiritero (Proyecto 2501) en el año 2029.',
    },

    // 67: Accel World (Futuro próximo) — NUEVA v1.1
    {
      id: 'manga_accel_world_brain_burst',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Accel World',
      workOrContinuity: 'Accel World (Novelas ligeras de Reki Kawahara · Anime de Sunrise)',
      title: 'Haruyuki recibe el programa Brain Burst de Kuroyukihime',
      description:
        'En un Japón conectado por collares neuronales Neuro Linker, un estudiante retraído descubre una aplicación secreta capaz de acelerar el tiempo percibido.',
      category: 'manga_scifi',
      illustrationId: 'manga_accel_world_brain_burst',
      artworkPath: null,
      year: 2046,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Accel World, Vol. 1 «Kuroyukihime’s Return», Cap. 1 (Dengeki Bunko, 2009) / Episodio 1 (Sunrise, 2012)',
      source: 'Accel World (Reki Kawahara) · Volumen 1 / Episodio 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/Accel_World',
      referenceYearRationale:
        'El primer capítulo de la novela ligera y el episodio 1 sitúan explícitamente el inicio de la historia de Haruyuki Arita en el otoño de 2046.',
    },

    // 68: Cowboy Bebop (Futuro lejano)
    {
      id: 'manga_cowboy_bebop_tripulacion',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Cowboy Bebop',
      workOrContinuity: 'Cowboy Bebop (Serie anime original de Sunrise)',
      title: 'Spike Spiegel y el Bebop cazan recompensas por el sistema',
      description:
        'Un equipo variopinto de cazarrecompensas surca las rutas espaciales entre Marte, Ganímedes y asteroides en busca de fugitivos.',
      category: 'manga_scifi',
      illustrationId: 'manga_cowboy_bebop_tripulacion',
      artworkPath: null,
      year: 2071,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Cowboy Bebop, Sesión 1 «Asteroid Blues» y guía oficial de producción (Sunrise, 1998)',
      source: 'Cowboy Bebop (Sunrise)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Cowboy_Bebop',
      referenceYearRationale:
        'La serie y su película establecen explícitamente que las aventuras de la tripulación del Bebop acontecen en el año 2071.',
    },

    // 69: Cyberpunk: Edgerunners (Futuro lejano)
    {
      id: 'manga_cyberpunk_edgerunners',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Cyberpunk: Edgerunners',
      workOrContinuity: 'Cyberpunk: Edgerunners (Anime de Studio Trigger · Universo Cyberpunk)',
      title: 'David Martinez implanta el Sandevistan en Night City',
      description:
        'Un joven de la megaciudad adopta cibernética militar prohibida y se une a una banda de mercenarios al límite de la ciberpsicosis.',
      category: 'manga_scifi',
      illustrationId: 'manga_cyberpunk_edgerunners',
      artworkPath: null,
      year: 2076,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Cyberpunk: Edgerunners, Episodio 1–2 (Studio Trigger / CD Projekt, 2022; precuela canónica 2076)',
      source: 'Cyberpunk: Edgerunners (Studio Trigger / CD Projekt)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Cyberpunk:_Edgerunners',
      referenceYearRationale:
        'La serie está fechada oficialmente como precuela un año antes de los hechos de 2077, situando el arco de David Martinez en 2076.',
    },

    // 70: Psycho-Pass (Futuro lejano · Siglo XXII)
    {
      id: 'manga_psycho_pass_sibyl',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Psycho-Pass',
      workOrContinuity: 'Psycho-Pass (Serie anime original de Production I.G)',
      title: 'Akane Tsunemori entra en la División 1 bajo el Sistema Sibyl',
      description:
        'Una inspectora novata debuta en un Japón futurista donde una red omnipresente mide en tiempo real la probabilidad criminal de cada ciudadano.',
      category: 'manga_scifi',
      illustrationId: 'manga_psycho_pass_sibyl',
      artworkPath: null,
      year: 2112,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Psycho-Pass, Episodio 1 «Crime Coefficient» (Production I.G, 2012; octubre de 2112)',
      source: 'Psycho-Pass (Production I.G) · Temporada 1',
      sourceUrl: 'https://en.wikipedia.org/wiki/Psycho-Pass',
      referenceYearRationale:
        'Los expedientes de la Oficina de Seguridad Pública fechan explícitamente el debut de Akane Tsunemori en el otoño de 2112.',
    },

    // 71: Doraemon (Futuro lejano · Siglo XXII)
    {
      id: 'manga_doraemon_nacimiento',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Doraemon',
      workOrContinuity: 'Doraemon (Manga original de Fujiko F. Fujio)',
      title: 'Fabricación del gato cósmico Doraemon en Matsushiba',
      description:
        'Un robot niñera con bolsillo mágico sale de la línea de montaje del futuro antes de viajar atrás en el tiempo para ayudar a Nobita.',
      category: 'manga_scifi',
      illustrationId: 'manga_doraemon_nacimiento',
      artworkPath: null,
      year: 2112,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Doraemon, ficha canónica de Fujiko F. Fujio y cortometraje oficial «2112: The Birth of Doraemon» (1995)',
      source: 'Doraemon (Fujiko F. Fujio) · Fecha oficial de nacimiento',
      sourceUrl: 'https://en.wikipedia.org/wiki/Doraemon',
      referenceYearRationale:
        'Fujiko F. Fujio estableció oficialmente la fabricación de Doraemon en la fábrica Matsushiba el 3 de septiembre de 2112.',
    },

    // 72: Space Battleship Yamato (Futuro lejano · Siglo XXII) — NUEVA v1.1
    {
      id: 'manga_yamato_2199_iskandar',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Space Battleship Yamato',
      workOrContinuity: 'Space Battleship Yamato (Serie original 1974 / Remake 2199 · Xebec)',
      title: 'El acorazado espacial Yamato zarpa rumbo a Iscandar',
      description:
        'Con la superficie terrestre irradiada por los ataques de Gamilas, una tripulación parte en un viaje interestelar contrarreloj para recuperar el Cosmo Reverse.',
      category: 'manga_scifi',
      illustrationId: 'manga_yamato_2199_iskandar',
      artworkPath: null,
      year: 2199,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Space Battleship Yamato, Episodio 1 (Academy Productions, 1974) y Space Battleship Yamato 2199, Episodio 1 «Messenger from Iscandar» (Xebec / AIC, 2012)',
      source: 'Space Battleship Yamato · Episodio 1 (1974 / 2012)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Space_Battleship_Yamato_2199',
      referenceYearRationale:
        'Tanto la serie clásica de 1974 como su remake oficial sitúan explícitamente la misión de la Tierra hacia Iscandar en el año 2199.',
      continuityNotes:
        'El nombre de franquicia se presenta sin el sufijo numérico para no filtrar la fecha en las cartas ocultas en mano; la obra exacta se detalla tras revelar la carta.',
    },

    // Mobile Suit Gundam 00 (Futuro lejano · Siglo XXIV · Anno Domini) — NUEVA v1.2
    {
      id: 'manga_gundam_00_celestial_being',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Mobile Suit Gundam 00',
      workOrContinuity: 'Mobile Suit Gundam 00 (Serie anime de Sunrise · Continuidad Anno Domini)',
      title: 'Celestial Being inicia sus intervenciones armadas con los Gundam',
      description:
        'Cuatro pilotos conocidos como Gundam Meisters despliegan unidades de energía solar para irrumpir en conflictos bélicos de los grandes bloques terrestres y erradicar la guerra.',
      category: 'manga_scifi',
      illustrationId: 'manga_gundam_00_celestial_being',
      artworkPath: null,
      year: 2307,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Mobile Suit Gundam 00, Episodio 1 «Celestial Being» y sinopsis oficial de Sunrise (2007; Anno Domini 2307)',
      source: 'Mobile Suit Gundam 00 (Sunrise · Continuidad Anno Domini)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Mobile_Suit_Gundam_00',
      referenceYearRationale:
        'Tanto la narración de apertura del Episodio 1 como la sinopsis oficial de Sunrise sitúan el debut público de Celestial Being y los cuatro Gundam en el año 2307 de nuestra era (Anno Domini 2307).',
      continuityNotes:
        'A diferencia de Mobile Suit Gundam (Universal Century, U.C. 0079), excluido de este catálogo por utilizar un calendario ficticio, Mobile Suit Gundam 00 transcurre en una continuidad independiente expresamente fechada en el calendario gregoriano (Anno Domini).',
    },

    // Space Pirate Captain Harlock (Futuro lejano · Siglo XXX) — NUEVA v1.2
    {
      id: 'manga_harlock_arcadia_mazone',
      edition: 'manga',
      calendarSystem: 'gregorian',
      franchise: 'Space Pirate Captain Harlock',
      workOrContinuity:
        'Space Pirate Captain Harlock / Uchū Kaizoku Kyaputen Hārokku (Serie anime clásica de Toei Animation, 1978)',
      title: 'El capitán Harlock zarpa a bordo del Arcadia frente a las Mazone',
      description:
        'Ante una humanidad sumida en la apatía y amenazada por un misterioso orbe caído en la Tierra, el corsario espacial y su tripulación rebelde defienden el planeta desde su acorazado.',
      category: 'manga_scifi',
      illustrationId: 'manga_harlock_arcadia_mazone',
      artworkPath: null,
      year: 2977,
      dateApproximate: false,
      dateCertainty: 'exacta',
      primaryReference:
        'Space Pirate Captain Harlock, Episodio 1 «Flag of Freedom in Space» — narración de apertura (Toei Animation, 1978; manga original de Leiji Matsumoto, 1977)',
      source: 'Space Pirate Captain Harlock (Toei Animation, 1978 · Leiji Matsumoto)',
      sourceUrl: 'https://en.wikipedia.org/wiki/Space_Pirate_Captain_Harlock',
      referenceYearRationale:
        'La narración inicial del Episodio 1 de la serie clásica de 1978 abre literalmente proclamando el año 2977 d. C. («The year was 2977 A.D.») como inicio de la lucha del Arcadia contra la invasión Mazone.',
      continuityNotes:
        'Se sigue la continuidad clásica de la serie de Toei Animation (1978, basada en el manga de Leiji Matsumoto de 1977). Debe diferenciarse de la precuela fílmica Arcadia of My Youth (1982) y de la película CGI Harlock: Space Pirate (2013), que manejan continuidades propias.',
    },
  ],
};

export function getMangaDeckCards(): MangaCardRecord[] {
  return MANGA_GREGORIAN_PACK.cards.map((c) => ({ ...c }));
}
