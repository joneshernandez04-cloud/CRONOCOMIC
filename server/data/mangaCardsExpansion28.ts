import type {
  CardCategory,
  DateCertaintyLevel,
} from '../../shared/types.ts';
import {
  MANGA_GREGORIAN_PACK,
  type MangaCardRecord,
} from './mangaCards.ts';

/**
 * CRONOCOMIC MANGA — EXPANSIÓN A 100 CARTAS (Catálogo candidato con arte integrado · inactivo)
 *
 * REGLAS DE INTEGRACIÓN POR ETAPAS Y PROTECCIÓN:
 * - Resuelve la colisión real de `yamato_ad2199_iscanadar_expedition` mediante sustitución
 *   documental aprobada por `gundam_char_rebellion_axis_finale` (Char's Counterattack, U.C.0093, año 93).
 * - Sanea todos los identificadores (`id` e `illustrationId`) de los 28 registros nuevos para
 *   eliminar años, fechas y referencias numéricas de calendarios.
 * - Conecta las 28 ilustraciones WebP q85 aprobadas (1200×900 px, sRGB, full-bleed) en
 *   `/assets/manga-expansion-candidate/<illustrationId>.webp`.
 * - Regla cronológica definitiva: `year` es la única fuente de verdad cronológica y conserva
 *   el año numérico original del universo correspondiente sin conversiones ni anclajes artificiales.
 * - NO activa ni sustituye el catálogo activo de 72 cartas (`MANGA_GREGORIAN_PACK`),
 *   que permanece congelado byte por byte y como único mazo jugable en `catalogRegistry.ts`.
 * - NO modifica ningún ID, `illustrationId`, asset ni referencia de las 72 cartas base ni de CRONOCOMIC 4.0.
 */

export const MANGA_BASE_PUBLIC_BASE_PATH = '/assets/manga-cards' as const;
export const MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH =
  '/assets/manga-expansion-candidate' as const;

export type ExpansionArtworkStatus =
  | 'candidate_art_integrated'
  | 'pending_illustration'
  | 'resolved_collision_retired';

export interface MangaExpansionCardRecord extends MangaCardRecord {
  /** Human-readable date expression in the original work's calendar system. */
  nativeDateLabel: string;
  /** Secondary reference URL when the specification provides two documentary URLs. */
  secondarySourceUrl?: string;
  /** Explicit candidate integration status for the expansion artwork. */
  artworkStatus: ExpansionArtworkStatus;
}

export interface MangaExpansionResolvedCollisionRecord {
  retiredCandidateId: string;
  retiredCandidateTitle: string;
  retiredCandidateFranchise: string;
  retiredCandidateYear: number;
  collidesWithBaseId: string;
  collidesWithBaseTitle: string;
  collidesWithBaseFranchise: string;
  collidesWithBaseYear: number;
  collisionType: 'same_franchise_continuity_year_and_event';
  resolutionStatus: 'resolved_by_documentary_replacement';
  replacedById: string;
  replacedByTitle: string;
  replacedByFranchise: string;
  replacedByNativeDateLabel: string;
  replacedByYear: number;
  reason: string;
}

export interface MangaExpansionIdMigrationEntry {
  legacyId: string;
  newId: string;
  legacyIllustrationId: string;
  newIllustrationId: string;
  changeType: 'sanitized_chronological_id' | 'replaced_collision';
  notes: string;
}

/**
 * 28 APPROVED, CONFLICT-FREE, SANITIZED-ID EXPANSION RECORDS (original numeric `year` only).
 *
 * - Verified against all 72 protected base records in `server/data/mangaCards.ts` and
 *   all 72 Classic records in `server/data/historicalCards.ts`.
 * - ZERO years, dates, calendar labels, or chronological digits in `id` or `illustrationId`.
 * - ZERO calendar normalization or artificial year conversions: `year` holds each event's
 *   original numeric year directly.
 * - Candidate artwork integrated in `public/assets/manga-expansion-candidate/<illustrationId>.webp`
 *   (`artworkStatus: 'candidate_art_integrated'`), strictly NOT active in the live 72-card deck.
 */
export const MANGA_EXPANSION_28_VERIFIED_RECORDS: readonly MangaExpansionCardRecord[] = [
  // ─── DRAGON BALL (4) ────────────────────────────────────────────────────────
  {
    id: 'db_bulma_meets_goku',
    edition: 'manga',
    calendarSystem: 'dragon_ball_age',
    franchise: 'Dragon Ball',
    workOrContinuity: 'Dragon Ball (Manga original de Akira Toriyama · Cronología oficial Age)',
    title: 'Bulma conoce a Goku e inicia la búsqueda de las Dragon Balls',
    description:
      'Una joven inventora encuentra a un niño de fuerza extraordinaria en el Monte Paoz y lo convence de viajar juntos tras las siete esferas legendarias.',
    category: 'manga_accion' as CardCategory,
    illustrationId: 'manga_db_bulma_meets_goku',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_db_bulma_meets_goku.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 749,
    nativeDateLabel: 'Age 749, septiembre 1',
    dateApproximate: false,
    dateCertainty: 'exacta' as DateCertaintyLevel,
    primaryReference:
      'Dragon Ball, Vol. 1, Cap. 1 «Bulma y Son Goku» (Weekly Shōnen Jump, 1984); guía oficial Daizenshuu 7 (cronología Age)',
    source: 'Sitio oficial de Dragon Ball / Cronología oficial Daizenshuu 7',
    sourceUrl: 'https://en.dragon-ball-official.com/news/01_4584.html',
    secondarySourceUrl: 'https://dragonballencyclopedia.com/wiki/Main_timeline',
    referenceYearRationale:
      'Daizenshuu 7 fecha el encuentro de Bulma y Goku el 1 de septiembre de Age 749; se conserva el año original 749 sin conversiones.',
    continuityNotes:
      'Calendario ficticio Age de Dragon Ball; el año 749 corresponde directamente al calendario interno de la obra.',
  },
  {
    id: 'db_tenshinhan_budokai_victory',
    edition: 'manga',
    calendarSystem: 'dragon_ball_age',
    franchise: 'Dragon Ball',
    workOrContinuity: 'Dragon Ball (Manga original de Akira Toriyama · Cronología oficial Age)',
    title: 'Tenshinhan vence en el 22.º Torneo de Artes Marciales',
    description:
      'Los discípulos de las escuelas Tortuga y Grulla chocan en el tatami mundial hasta una final reñida contra Goku que decide el título por un instante.',
    category: 'manga_accion',
    illustrationId: 'manga_db_tenshinhan_budokai_victory',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_db_tenshinhan_budokai_victory.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 753,
    nativeDateLabel: 'Age 753, mayo 7',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Dragon Ball, Caps. 113–134 «22.º Tenkaichi Budōkai»; guía oficial Daizenshuu 7 (Age 753, 7 de mayo)',
    source: 'Dragon Ball (Akira Toriyama) · Cronología Daizenshuu 7',
    sourceUrl: 'https://dragonballencyclopedia.com/wiki/Main_timeline',
    secondarySourceUrl: 'https://en.dragon-ball-official.com/news/01_4584.html',
    referenceYearRationale:
      'Daizenshuu 7 fecha el 22.º Torneo de Artes Marciales el 7 de mayo de Age 753; se conserva el año original 753.',
    continuityNotes:
      'Calendario ficticio Age de Dragon Ball (año original 753).',
  },
  {
    id: 'db_raditz_arrives_earth',
    edition: 'manga',
    calendarSystem: 'dragon_ball_age',
    franchise: 'Dragon Ball',
    workOrContinuity: 'Dragon Ball / Dragon Ball Z (Manga de Akira Toriyama · Cronología oficial Age)',
    title: 'Raditz llega a la Tierra y revela el origen saiyajin de Goku',
    description:
      'Una cápsula espacial aterriza con un guerrero desconocido que secuestra al pequeño Gohan y obliga a Goku y Piccolo a forjar una alianza inesperada.',
    category: 'manga_scifi',
    illustrationId: 'manga_db_raditz_arrives_earth',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_db_raditz_arrives_earth.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 761,
    nativeDateLabel: 'Age 761, octubre 12',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Dragon Ball, Caps. 195–204 (inicio de Dragon Ball Z); guía oficial Daizenshuu 7 (Age 761, 12 de octubre)',
    source: 'Dragon Ball / Dragon Ball Z · Cronología Daizenshuu 7',
    sourceUrl: 'https://dragonballencyclopedia.com/wiki/Main_timeline',
    secondarySourceUrl: 'https://en.dragon-ball-official.com/news/01_4584.html',
    referenceYearRationale:
      'Daizenshuu 7 sitúa la llegada de Raditz a la Tierra el 12 de octubre de Age 761; se conserva el año original 761.',
    continuityNotes:
      'Calendario ficticio Age de Dragon Ball (año original 761).',
  },
  {
    id: 'db_cell_games_climax',
    edition: 'manga',
    calendarSystem: 'dragon_ball_age',
    franchise: 'Dragon Ball',
    workOrContinuity: 'Dragon Ball / Dragon Ball Z (Manga de Akira Toriyama · Cronología oficial Age)',
    title: 'Desenlace de los Cell Games y triunfo de Gohan sobre Cell',
    description:
      'En el cuadrilátero construido por el bioandroide perfecto, el joven hijo de Goku desata un poder oculto y supera al enemigo en un choque decisivo.',
    category: 'manga_accion',
    illustrationId: 'manga_db_cell_games_climax',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_db_cell_games_climax.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 767,
    nativeDateLabel: 'Age 767, mayo 26',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Dragon Ball, Caps. 393–416 «Cell Games»; guía oficial Daizenshuu 7 (Age 767, 26 de mayo)',
    source: 'Dragon Ball / Dragon Ball Z · Cronología Daizenshuu 7',
    sourceUrl: 'https://dragonballencyclopedia.com/wiki/Main_timeline',
    secondarySourceUrl: 'https://en.dragon-ball-official.com/news/01_4584.html',
    referenceYearRationale:
      'Daizenshuu 7 fecha la conclusión de los Cell Games el 26 de mayo de Age 767; se conserva el año original 767.',
    continuityNotes:
      'Calendario ficticio Age de Dragon Ball (año original 767).',
  },

  // ─── ONE PIECE (4) ──────────────────────────────────────────────────────────
  {
    id: 'op_roger_execution',
    edition: 'manga',
    calendarSystem: 'one_piece_kaienreki',
    franchise: 'One Piece',
    workOrContinuity: 'One Piece (Manga original de Eiichirō Oda · Calendario Kaienreki)',
    title: 'Ejecución de Gol D. Roger y comienzo de la Gran Era Pirata',
    description:
      'Desde el patíbulo de Loguetown, el Rey de los Piratas desafía al mundo a encontrar su tesoro oculto y lanza a miles de navegantes hacia el mar.',
    category: 'manga_historia',
    illustrationId: 'manga_op_roger_execution',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_op_roger_execution.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 1500,
    nativeDateLabel: 'Kaienreki 1500, septiembre',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateRange: 'Kaienreki 1500 (22 años antes de la partida de Luffy)',
    primaryReference:
      'One Piece, Cap. 1 «Romance Dawn» y Cap. 550; Vivre Card Databook y SBS (reconstrucción de The Library of Ohara)',
    source: 'The Library of Ohara (síntesis de One Piece Caps. 1 y 550 / Vivre Cards / SBS)',
    sourceUrl: 'https://thelibraryofohara.com/the-one-piece-timeline/',
    secondarySourceUrl: 'https://mangaart.jp/works/OP_TP_005',
    referenceYearRationale:
      'El manga sitúa la ejecución 22 años antes del zarpe de Luffy (Kaienreki 1522), fijándola en Kaienreki 1500 (septiembre en la cronología reconstruida de The Library of Ohara); se clasifica con certeza aproximada por provenir de síntesis cronológica secundaria.',
    continuityNotes:
      'Kaienreki es un calendario ficticio del mundo de One Piece; se conserva su año original 1500 sin equivalencias gregorianas.',
  },
  {
    id: 'op_ace_sets_sail',
    edition: 'manga',
    calendarSystem: 'one_piece_kaienreki',
    franchise: 'One Piece',
    workOrContinuity: 'One Piece (Manga original de Eiichirō Oda · Calendario Kaienreki)',
    title: 'Portgas D. Ace zarpa de Isla Dawn hacia el mar',
    description:
      'Al cumplir la mayoría de edad prometida entre hermanos, el joven pirata abandona su isla natal antes que Luffy para fundar su propia tripulación.',
    category: 'manga_accion',
    illustrationId: 'manga_op_ace_sets_sail',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_op_ace_sets_sail.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 1519,
    nativeDateLabel: 'Kaienreki 1519',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateRange: 'Kaienreki 1519 (3 años antes de la partida de Luffy)',
    primaryReference:
      'One Piece, Cap. 589 «Efforts Towards Glory»; Vivre Card Databook y SBS (cronología de The Library of Ohara)',
    source: 'The Library of Ohara (síntesis de One Piece Cap. 589 / Vivre Cards / SBS)',
    sourceUrl: 'https://thelibraryofohara.com/the-one-piece-timeline/',
    secondarySourceUrl: 'https://mangaart.jp/works/OP_TP_005',
    referenceYearRationale:
      'El Cap. 589 fija la partida de Ace tres años antes de la salida de Luffy (Kaienreki 1519 respecto a 1522); certeza aproximada por derivación cronológica secundaria.',
    continuityNotes:
      'Calendario ficticio Kaienreki de One Piece (año original 1519).',
  },
  {
    id: 'op_luffy_sets_sail',
    edition: 'manga',
    calendarSystem: 'one_piece_kaienreki',
    franchise: 'One Piece',
    workOrContinuity: 'One Piece (Manga original de Eiichirō Oda · Calendario Kaienreki)',
    title: 'Luffy parte de Villa Foosha para ser el Rey de los Piratas',
    description:
      'Con su sombrero de paja y el poder de la fruta Gomu Gomu, un muchacho solitario se hace a la mar en un pequeño bote rumbo al Grand Line.',
    category: 'manga_accion',
    illustrationId: 'manga_op_luffy_sets_sail',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_op_luffy_sets_sail.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 1522,
    nativeDateLabel: 'Kaienreki 1522, aproximadamente febrero',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateRange: 'Kaienreki 1522 (aproximadamente febrero)',
    primaryReference:
      'One Piece, Cap. 1 «Romance Dawn»; Vivre Card Databook y SBS (cronología de The Library of Ohara)',
    source: 'The Library of Ohara / One Piece Cap. 1 y Vivre Cards',
    sourceUrl: 'https://thelibraryofohara.com/the-one-piece-timeline/',
    secondarySourceUrl: 'https://mangaart.jp/works/OP_TP_005',
    referenceYearRationale:
      'La cronología de The Library of Ohara sitúa la salida de Villa Foosha en Kaienreki 1522 (aproximadamente febrero) a partir del Cap. 1, Vivre Cards y SBS; se mantiene certeza aproximada.',
    continuityNotes:
      'El año 1522 pertenece al calendario ficticio Kaienreki de One Piece y se utiliza directamente sin conversión.',
  },
  {
    id: 'op_enies_lobby_raid',
    edition: 'manga',
    calendarSystem: 'one_piece_kaienreki',
    franchise: 'One Piece',
    workOrContinuity: 'One Piece (Manga original de Eiichirō Oda · Calendario Kaienreki)',
    title: 'Asalto a Enies Lobby y rescate de Nico Robin y Franky',
    description:
      'Los Sombrero de Paja declaran la guerra al Gobierno Mundial frente a la isla judicial para liberar a su arqueóloga y al carpintero de Water 7.',
    category: 'manga_accion',
    illustrationId: 'manga_op_enies_lobby_raid',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_op_enies_lobby_raid.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 1522,
    nativeDateLabel: 'Kaienreki 1522, marzo 20',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateRange: 'Kaienreki 1522 (c. marzo 20)',
    primaryReference:
      'One Piece, Caps. 334, 361 y 377 (arco Water 7 / Enies Lobby); Vivre Cards y SBS (The Library of Ohara)',
    source: 'The Library of Ohara (síntesis de One Piece Caps. 334, 361 y 377 / Vivre Cards)',
    sourceUrl: 'https://thelibraryofohara.com/the-one-piece-timeline/',
    secondarySourceUrl: 'https://mangaart.jp/works/OP_TP_005',
    referenceYearRationale:
      'El incidente de Enies Lobby se reconstruye dentro del mismo año Kaienreki 1522 (20 de marzo según The Library of Ohara) a partir de los Caps. 334, 361 y 377, Vivre Cards y SBS; certeza aproximada por provenir de reconstrucción secundaria.',
    continuityNotes:
      'Calendario ficticio Kaienreki. Comparte el año 1522 con el zarpe de Luffy (empate válido en reglas de Timeline).',
  },

  // ─── ATTACK ON TITAN (4) ────────────────────────────────────────────────────
  {
    id: 'aot_fall_of_maria',
    edition: 'manga',
    calendarSystem: 'aot_paradis',
    franchise: 'Attack on Titan',
    workOrContinuity: 'Attack on Titan / Shingeki no Kyojin (Manga de Hajime Isayama y anime)',
    title: 'El Titán Colosal derriba la puerta y cae el Muro Maria',
    description:
      'Tras un siglo de paz encerrados tras murallas gigantes, la humanidad contempla cómo el distrito de Shiganshina es invadido por titanes.',
    category: 'manga_guerra',
    illustrationId: 'manga_aot_fall_of_maria',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_aot_fall_of_maria.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 845,
    nativeDateLabel: 'Año 845',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Attack on Titan (Shingeki no Kyojin), Vol. 1, Cap. 1 «To You, in 2000 Years» / Episodio 1 (Año 845)',
    source: 'Portal oficial de Attack on Titan / Cronología de la obra',
    sourceUrl: 'https://aot-portal.com/en/about/',
    secondarySourceUrl: 'https://www.attackontitan.nl/en/story-timeline/',
    referenceYearRationale:
      'La obra fecha explícitamente la caída del Muro Maria en el Año 845 de su calendario interno; se conserva el año original 845.',
    continuityNotes:
      'Calendario interno ficticio de Attack on Titan sin correspondencia gregoriana.',
  },
  {
    id: 'aot_cadet_corps_training',
    edition: 'manga',
    calendarSystem: 'aot_paradis',
    franchise: 'Attack on Titan',
    workOrContinuity: 'Attack on Titan / Shingeki no Kyojin (Manga de Hajime Isayama y anime)',
    title: 'Inicio de la formación de la 104.ª promoción de cadetes',
    description:
      'Eren, Mikasa, Armin y sus compañeros ingresan en el campo de instrucción militar para dominar el equipo de maniobras tridimensionales.',
    category: 'manga_accion',
    illustrationId: 'manga_aot_cadet_corps_training',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_aot_cadet_corps_training.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 847,
    nativeDateLabel: 'Año 847',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Attack on Titan, Caps. 2 y 15–18 / Episodio 3 «A Dim Light Amid Despair» (Año 847)',
    source: 'Attack on Titan (Hajime Isayama) · Cronología interna',
    sourceUrl: 'https://www.attackontitan.nl/en/story-timeline/',
    secondarySourceUrl: 'https://aot-portal.com/en/about/',
    referenceYearRationale:
      'El manga y el anime fechan explícitamente el alistamiento de la 104.ª promoción de cadetes en el Año 847 (dos años tras la caída del Muro Maria).',
    continuityNotes:
      'Calendario interno ficticio de Attack on Titan (año original 847).',
  },
  {
    id: 'aot_battle_of_trost',
    edition: 'manga',
    calendarSystem: 'aot_paradis',
    franchise: 'Attack on Titan',
    workOrContinuity: 'Attack on Titan / Shingeki no Kyojin (Manga de Hajime Isayama y anime)',
    title: 'Batalla por el distrito de Trost y sellado de la brecha',
    description:
      'Al día siguiente de graduarse los cadetes, una nueva irrupción amenaza el Muro Rose y desata la primera victoria humana contra los titanes.',
    category: 'manga_guerra',
    illustrationId: 'manga_aot_battle_of_trost',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_aot_battle_of_trost.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 850,
    nativeDateLabel: 'Año 850',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Attack on Titan, Caps. 3–14 «Batalla de Trost» / Episodios 4–13 (Año 850)',
    source: 'Attack on Titan (Hajime Isayama) · Cronología interna',
    sourceUrl: 'https://www.attackontitan.nl/en/story-timeline/',
    secondarySourceUrl: 'https://aot-portal.com/en/about/',
    referenceYearRationale:
      'La obra sitúa explícitamente el asedio y recuperación del distrito de Trost en el Año 850.',
    continuityNotes:
      'Calendario interno ficticio de Attack on Titan (año original 850).',
  },
  {
    id: 'aot_rumbling_awakens',
    edition: 'manga',
    calendarSystem: 'aot_paradis',
    franchise: 'Attack on Titan',
    workOrContinuity: 'Attack on Titan / Shingeki no Kyojin (Manga de Hajime Isayama y anime)',
    title: 'Despertar de los titanes de los muros y comienzo del Retumbar',
    description:
      'Las murallas de la isla Paradis se derrumban por completo liberando una marcha colosal que amenaza con arrasar el mundo más allá del mar.',
    category: 'manga_guerra',
    illustrationId: 'manga_aot_rumbling_awakens',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_aot_rumbling_awakens.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 854,
    nativeDateLabel: 'Año 854',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Attack on Titan, Caps. 122–123 «From You, 2,000 Years Ago» / Temporada Final (Año 854)',
    source: 'Attack on Titan (Hajime Isayama) · Cronología interna',
    sourceUrl: 'https://www.attackontitan.nl/en/story-timeline/',
    secondarySourceUrl: 'https://aot-portal.com/en/about/',
    referenceYearRationale:
      'Tras el salto temporal de cuatro años desde 850, el manga y el anime sitúan el inicio del Retumbar en el Año 854.',
    continuityNotes:
      'Calendario interno ficticio de Attack on Titan (año original 854).',
  },

  // ─── FULLMETAL ALCHEMIST (3 · MANGA / BROTHERHOOD) ──────────────────────────
  {
    id: 'fma_ishval_campaign',
    edition: 'manga',
    calendarSystem: 'fma_continental',
    franchise: 'Fullmetal Alchemist',
    workOrContinuity:
      'Fullmetal Alchemist (Manga original de Hiromu Arakawa / Anime Brotherhood)',
    title: 'Campaña de exterminio en la región de Ishval',
    description:
      'El ejército de Amestris despliega a sus alquimistas estatales en el desierto oriental, marcando para siempre a los supervivientes y soldados.',
    category: 'manga_guerra',
    illustrationId: 'manga_fma_ishval_campaign',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_fma_ishval_campaign.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 1908,
    nativeDateLabel: 'Continental Year 1908',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateRange: 'Continental Year 1901–1908 (fase final de exterminio en 1908)',
    primaryReference:
      'Fullmetal Alchemist, Vol. 15, Caps. 58–61 «Arco de la Guerra Civil de Ishval» (manga original / Brotherhood)',
    source: 'The Canonicle / VIZ Media — Fullmetal Alchemist (continuidad manga / Brotherhood)',
    sourceUrl: 'https://thecanonicle.com/en/works/fullmetal-alchemist/',
    secondarySourceUrl: 'https://www.viz.com/fullmetal-alchemist',
    referenceYearRationale:
      'La cronología de referencia sitúa el decreto de exterminio y culminación de la Campaña de Ishval en Continental Year 1908 (dentro del conflicto 1901–1908); se preserva la certeza aproximada sin elevarla artificialmente a exacta.',
    continuityNotes:
      'Continuidad estricta del manga original / Brotherhood (no utiliza la cronología de la adaptación de 2003); año original 1908.',
  },
  {
    id: 'fma_elric_state_alchemist',
    edition: 'manga',
    calendarSystem: 'fma_continental',
    franchise: 'Fullmetal Alchemist',
    workOrContinuity:
      'Fullmetal Alchemist (Manga original de Hiromu Arakawa / Anime Brotherhood)',
    title: 'Edward obtiene el título de Alquimista Estatal y los Elric dejan su hogar',
    description:
      'Tras superar el examen de la capital con su reloj grabado como juramento, los dos hermanos prenden fuego a su antigua casa para no mirar atrás.',
    category: 'manga_historia',
    illustrationId: 'manga_fma_elric_state_alchemist',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_fma_elric_state_alchemist.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 1911,
    nativeDateLabel: 'Continental Year 1911, octubre 3',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Fullmetal Alchemist, Caps. 21–24 y grabado del reloj estatal «Don’t forget 3.OCT.11» (manga original / Brotherhood)',
    source: 'VIZ Media / The Canonicle — Fullmetal Alchemist (manga / Brotherhood)',
    sourceUrl: 'https://www.viz.com/fullmetal-alchemist',
    secondarySourceUrl: 'https://thecanonicle.com/en/works/fullmetal-alchemist/',
    referenceYearRationale:
      'El reloj de bolsillo de Edward graba explícitamente la fecha del 3 de octubre de Continental Year 1911 en el manga original y Brotherhood.',
    continuityNotes:
      'Continuidad manga original / Brotherhood (descartando la cronología del anime de 2003); año original 1911.',
  },
  {
    id: 'fma_liore_arrival',
    edition: 'manga',
    calendarSystem: 'fma_continental',
    franchise: 'Fullmetal Alchemist',
    workOrContinuity:
      'Fullmetal Alchemist (Manga original de Hiromu Arakawa / Anime Brotherhood)',
    title: 'Los hermanos Elric llegan a Liore en busca de la Piedra Filosofal',
    description:
      'Edward y Alphonse investigan los supuestos milagros del padre Cornello en una ciudad fronteriza, dando inicio a la trama principal de su viaje.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_fma_liore_arrival',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_fma_liore_arrival.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 1914,
    nativeDateLabel: 'Continental Year 1914',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Fullmetal Alchemist, Vol. 1, Caps. 1–2 «The Two Alchemists» / Brotherhood Ep. 3 (Continental Year 1914)',
    source: 'VIZ Media / The Canonicle — Fullmetal Alchemist (manga / Brotherhood)',
    sourceUrl: 'https://www.viz.com/fullmetal-alchemist',
    secondarySourceUrl: 'https://thecanonicle.com/en/works/fullmetal-alchemist/',
    referenceYearRationale:
      'El inicio de la historia principal en Liore se sitúa canónicamente en Continental Year 1914 en el manga y Brotherhood.',
    continuityNotes:
      'Continuidad manga original / Brotherhood. Calendario continental ficticio de Amestris (año original 1914).',
  },

  // ─── CODE GEASS (3) ─────────────────────────────────────────────────────────
  {
    id: 'code_geass_britannia_invasion',
    edition: 'manga',
    calendarSystem: 'code_geass_atb',
    franchise: 'Code Geass',
    workOrContinuity: 'Code Geass: Lelouch of the Rebellion y R2 (Serie anime original de Sunrise)',
    title: 'Britannia invade Japón y establece el Área 11',
    description:
      'El Sacro Imperio despliega sus Knightmare Frames para conquistar el archipiélago, despojando al país de su soberanía y de su propio nombre.',
    category: 'manga_guerra',
    illustrationId: 'manga_code_geass_britannia_invasion',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_code_geass_britannia_invasion.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 2010,
    nativeDateLabel: 'A.T.B. 2010, agosto 10',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Code Geass: Lelouch of the Rebellion, Episodio 1 «The Day a New Demon Was Born» — prólogo «10 de agosto de 2010 a.t.b.» (Sunrise, 2006)',
    source: 'Sunrise International / The Canonicle — Code Geass',
    sourceUrl: 'https://www.sunrise-inc.co.jp/international/work/detail.php?cid=256',
    secondarySourceUrl: 'https://thecanonicle.com/en/works/code-geass/',
    referenceYearRationale:
      'El episodio 1 abre fechando explícitamente la invasión de Britannia a Japón el 10 de agosto de A.T.B. 2010.',
    continuityNotes:
      'Calendario imperial ficticio Ascension Throne Britannia (A.T.B., año original 2010).',
  },
  {
    id: 'code_geass_black_knights_founded',
    edition: 'manga',
    calendarSystem: 'code_geass_atb',
    franchise: 'Code Geass',
    workOrContinuity: 'Code Geass: Lelouch of the Rebellion y R2 (Serie anime original de Sunrise)',
    title: 'Lelouch enmascarado como Zero funda los Caballeros Negros',
    description:
      'Tras recibir el poder del Geass de manos de C.C., el estratega rebelde organiza una fuerza clandestina para desafiar al imperio desde Tokio.',
    category: 'manga_scifi',
    illustrationId: 'manga_code_geass_black_knights_founded',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_code_geass_black_knights_founded.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 2017,
    nativeDateLabel: 'A.T.B. 2017',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Code Geass: Lelouch of the Rebellion, Episodios 1 y 8 «The Black Knights» (Sunrise, 2006; A.T.B. 2017)',
    source: 'Sunrise International / The Canonicle — Code Geass',
    sourceUrl: 'https://www.sunrise-inc.co.jp/international/work/detail.php?cid=256',
    secondarySourceUrl: 'https://thecanonicle.com/en/works/code-geass/',
    referenceYearRationale:
      'La primera temporada sitúa explícitamente el surgimiento de Zero y la creación de los Caballeros Negros en A.T.B. 2017.',
    continuityNotes:
      'Calendario imperial ficticio A.T.B. (año original 2017).',
  },
  {
    id: 'code_geass_zero_requiem',
    edition: 'manga',
    calendarSystem: 'code_geass_atb',
    franchise: 'Code Geass',
    workOrContinuity: 'Code Geass: Lelouch of the Rebellion y R2 (Serie anime original de Sunrise)',
    title: 'Ejecución del Zero Requiem y nuevo orden mundial',
    description:
      'En el desfile triunfal del emperador Lelouch, la irrupción pública de Zero culmina un plan secreto destinado a cerrar el ciclo de odio global.',
    category: 'manga_historia',
    illustrationId: 'manga_code_geass_zero_requiem',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_code_geass_zero_requiem.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 2018,
    nativeDateLabel: 'A.T.B. 2018',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Code Geass: Lelouch of the Rebellion R2, Episodio 25 «Re;» (Sunrise, 2008; A.T.B. 2018)',
    source: 'Sunrise International / The Canonicle — Code Geass R2',
    sourceUrl: 'https://www.sunrise-inc.co.jp/international/work/detail.php?cid=256',
    secondarySourceUrl: 'https://thecanonicle.com/en/works/code-geass/',
    referenceYearRationale:
      'La segunda temporada (R2) transcurre un año después de la Rebelión Negra y culmina con el Zero Requiem en A.T.B. 2018.',
    continuityNotes:
      'Calendario imperial ficticio A.T.B. (año original 2018).',
  },

  // ─── FAIRY TAIL (3) ─────────────────────────────────────────────────────────
  {
    id: 'fairy_tail_dragons_disappear',
    edition: 'manga',
    calendarSystem: 'fairy_tail_x',
    franchise: 'Fairy Tail',
    workOrContinuity: 'Fairy Tail (Manga original de Hiro Mashima · Calendario X de Earth Land)',
    title: 'Misteriosa desaparición simultánea de los dragones',
    description:
      'Igneel y los demás dragones que criaron a los Dragon Slayers se esfuman el mismo día sin dejar rastro, marcando la búsqueda de Natsu.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_fairy_tail_dragons_disappear',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_fairy_tail_dragons_disappear.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 777,
    nativeDateLabel: 'X777, julio 7',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Fairy Tail, Vol. 1, Cap. 2 y arco de la desaparición de los dragones (7 de julio de X777 · Kodansha)',
    source: 'Kodansha USA / Cronología de Fairy Tail (Hiro Mashima)',
    sourceUrl: 'https://kodansha.us/book/fairy-tail/',
    secondarySourceUrl: 'https://gryphonswingft.weebly.com/timeline.html',
    referenceYearRationale:
      'El manga fecha explícitamente la desaparición de Igneel y los dragones el 7 de julio del año ficticio X777.',
    continuityNotes:
      'Calendario ficticio X de Earth Land (año original 777).',
  },
  {
    id: 'fairy_tail_lucy_joins_guild',
    edition: 'manga',
    calendarSystem: 'fairy_tail_x',
    franchise: 'Fairy Tail',
    workOrContinuity: 'Fairy Tail (Manga original de Hiro Mashima · Calendario X de Earth Land)',
    title: 'Lucy Heartfilia ingresa en el gremio Fairy Tail',
    description:
      'Tras conocer a Natsu y Happy en el puerto de Hargeon, la maga celestial cruza las puertas del ruidoso gremio de Magnolia e inicia sus misiones.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_fairy_tail_lucy_joins_guild',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_fairy_tail_lucy_joins_guild.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 784,
    nativeDateLabel: 'X784',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Fairy Tail, Vol. 1, Caps. 1–2 «The Fairy’s Tail» (Weekly Shōnen Magazine · Kodansha, 2006; año X784)',
    source: 'Kodansha USA / Cronología de Fairy Tail (Hiro Mashima)',
    sourceUrl: 'https://kodansha.us/book/fairy-tail/',
    secondarySourceUrl: 'https://gryphonswingft.weebly.com/timeline.html',
    referenceYearRationale:
      'El inicio de la historia principal con la entrada de Lucy en el gremio se sitúa explícitamente en el año ficticio X784.',
    continuityNotes:
      'Calendario ficticio X de Earth Land (año original 784).',
  },
  {
    id: 'fairy_tail_eclipse_gate',
    edition: 'manga',
    calendarSystem: 'fairy_tail_x',
    franchise: 'Fairy Tail',
    workOrContinuity: 'Fairy Tail (Manga original de Hiro Mashima · Calendario X de Earth Land)',
    title: 'Apertura de la Puerta Eclipse y llegada de los dragones a Crocus',
    description:
      'Al cierre de los Grandes Juegos Mágicos, el portal temporal del palacio real se abre y desata el ataque de siete dragones sobre la capital.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_fairy_tail_eclipse_gate',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_fairy_tail_eclipse_gate.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 791,
    nativeDateLabel: 'X791, julio 7',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Fairy Tail, Vol. 39, Caps. 326–331 «Proyecto Eclipse» (Kodansha; 7 de julio de X791)',
    source: 'Kodansha USA (Vol. 39) / Cronología de Fairy Tail',
    sourceUrl: 'https://kodansha.us/book/fairy-tail/',
    secondarySourceUrl: 'https://gryphonswingft.weebly.com/timeline.html',
    referenceYearRationale:
      'El volumen 39 de Kodansha corrobora explícitamente la apertura del Eclipse y la llegada de los dragones el 7 de julio de X791.',
    continuityNotes:
      'Calendario ficticio X de Earth Land (año original 791).',
  },

  // ─── MOBILE SUIT GUNDAM — UNIVERSAL CENTURY (3 · SEPARADA DE GUNDAM 00) ────
  {
    id: 'gundam_space_migration_begins',
    edition: 'manga',
    calendarSystem: 'gundam_uc',
    franchise: 'Mobile Suit Gundam',
    workOrContinuity: 'Mobile Suit Gundam (Continuidad Universal Century · Sunrise / Bandai)',
    title: 'Comienza la emigración espacial y nace el Universal Century',
    description:
      'Ante la superpoblación terrestre, la humanidad inaugura las colonias orbitales y adopta una nueva era histórica fuera del planeta natal.',
    category: 'manga_scifi',
    illustrationId: 'manga_gundam_space_migration_begins',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_gundam_space_migration_begins.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 1,
    nativeDateLabel: 'U.C. 0001, enero 1',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Mobile Suit Gundam (Universal Century), cronología oficial de Bandai / Sunrise (U.C. 0001, 1 de enero)',
    source: 'Bandai / Sunrise — Cronología oficial Universal Century',
    sourceUrl: 'https://satellite.bandai-hobby.net/For_Oversea_Customer/images/pdf/GNC_web_0411_12M.pdf',
    referenceYearRationale:
      'La cronología oficial de Bandai fija la adopción del calendario Universal Century y el inicio de la emigración espacial el 1 de enero de U.C. 0001.',
    continuityNotes:
      'Continuidad Universal Century (año original 1), completamente separada de Mobile Suit Gundam 00 (Anno Domini 2307).',
  },
  {
    id: 'gundam_one_year_war',
    edition: 'manga',
    calendarSystem: 'gundam_uc',
    franchise: 'Mobile Suit Gundam',
    workOrContinuity: 'Mobile Suit Gundam (Continuidad Universal Century · Sunrise / Bandai)',
    title: 'El Principado de Zeon declara la independencia y estalla la Guerra de un Año',
    description:
      'Las colonias más alejadas de la Tierra se alzan en armas contra la Federación con sus mobile suits, iniciando el conflicto más cruento del espacio.',
    category: 'manga_guerra',
    illustrationId: 'manga_gundam_one_year_war',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_gundam_one_year_war.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 79,
    nativeDateLabel: 'U.C. 0079, enero 3',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Mobile Suit Gundam, Episodio 1 (Sunrise, 1979) y cronología oficial Bandai Universal Century (U.C. 0079, 3 de enero)',
    source: 'Bandai / Sunrise — Cronología oficial Universal Century',
    sourceUrl: 'https://satellite.bandai-hobby.net/For_Oversea_Customer/images/pdf/GNC_web_0411_12M.pdf',
    referenceYearRationale:
      'La cronología oficial de Bandai fecha la declaración de independencia de Zeon y el comienzo de la Guerra de un Año el 3 de enero de U.C. 0079.',
    continuityNotes:
      'Continuidad Universal Century (año original 79); NO se fusiona con Mobile Suit Gundam 00 (Anno Domini 2307), que permanece como continuidad independiente.',
  },
  {
    id: 'gundam_char_rebellion_axis_finale',
    edition: 'manga',
    calendarSystem: 'gundam_uc',
    franchise: 'Mobile Suit Gundam',
    workOrContinuity: "Universal Century — Char's Counterattack",
    title: 'Desenlace de la Rebelión de Char',
    description:
      'La operación de Neo Zeon sobre el asteroide Axis conduce al enfrentamiento final entre Amuro Ray y Char Aznable.',
    category: 'manga_scifi',
    illustrationId: 'manga_gundam_char_rebellion_axis_finale',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_gundam_char_rebellion_axis_finale.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 93,
    nativeDateLabel: '12 de marzo, U.C.0093',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      "Mobile Suit Gundam: Char's Counterattack (Sunrise, 1988) y cronología oficial de Bandai Universal Century (12 de marzo de U.C.0093)",
    source: 'Bandai / Sunrise — Cronología oficial Universal Century',
    sourceUrl: 'https://satellite.bandai-hobby.net/For_Oversea_Customer/images/pdf/GNC_web_0411_12M.pdf',
    referenceYearRationale:
      'La cronología oficial de Bandai sitúa el desenlace de la Segunda Guerra Neo Zeon el 12 de marzo de U.C.0093; se conserva el año original 93.',
    continuityNotes:
      "Continuidad Universal Century — Char's Counterattack (año original 93), separada de Mobile Suit Gundam 00 (Anno Domini 2307). Reemplazo documental aprobado para resolver la colisión de yamato_ad2199_iscanadar_expedition.",
  },

  // ─── DEMON SLAYER (1 · PERÍODO TAISHŌ APROXIMADO) ───────────────────────────
  {
    id: 'demon_slayer_tanjiro_journey',
    edition: 'manga',
    calendarSystem: 'taisho_era',
    franchise: 'Demon Slayer',
    workOrContinuity: 'Kimetsu no Yaiba (Manga de Koyoharu Gotouge / Anime de ufotable)',
    title: 'Tanjiro emprende su viaje para devolver la humanidad a Nezuko',
    description:
      'Tras hallar a su familia masacrada en las montañas nevadas y descubrir a su hermana transformada en demonio, el joven vendedor de carbón busca una cura.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_demon_slayer_tanjiro_journey',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_demon_slayer_tanjiro_journey.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 1919,
    nativeDateLabel: 'Período Taishō, 1912–1926',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    dateRange: '1912–1926',
    primaryReference:
      'Kimetsu no Yaiba (Demon Slayer), Vol. 1, Cap. 1 «Cruelty» / Episodio 1 «Cruelty» (ufotable)',
    source: 'Sitio oficial de Demon Slayer: Kimetsu no Yaiba (Episodio 1)',
    sourceUrl: 'https://demonslayer-anime.com/risshihen/story/01.html',
    referenceYearRationale:
      'La obra sitúa explícitamente el comienzo de la historia de Tanjiro y Nezuko en el Japón del período Taishō (1912–1926) sin confirmar un año concreto; 1919 actúa como año aproximado dentro de dicho período.',
    continuityNotes:
      'Conserva dateRange "1912–1926" y dateCertainty "aproximada" dentro del período Taishō.',
  },

  // ─── THE IRREGULAR AT MAGIC HIGH SCHOOL (1 · A.D.) ──────────────────────────
  {
    id: 'mahouka_scorched_halloween',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'The Irregular at Magic High School',
    workOrContinuity:
      'Mahōka Kōkō no Rettōsei (Novelas ligeras de Tsutomu Satō / Anime · Aniplex)',
    title: 'Incidente de Scorched Halloween que altera el equilibrio mundial',
    description:
      'Una demostración de magia estratégica de escala sin precedentes reduce a cenizas una flota entera y cambia para siempre la geopolítica internacional.',
    category: 'manga_scifi',
    illustrationId: 'manga_mahouka_scorched_halloween',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_mahouka_scorched_halloween.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 2095,
    nativeDateLabel: 'A.D. 2095, octubre 31',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'The Irregular at Magic High School, arco «Yokohama Disturbance» (Vol. 7) y cronología oficial de Aniplex (31 de octubre de 2095)',
    source: 'Aniplex USA / Sitio oficial de The Irregular at Magic High School',
    sourceUrl: 'https://mahouka.us/reminiscence/intro/',
    secondarySourceUrl: 'https://aniplexusa.com/pdf/PR_093021_Mahouka.pdf',
    referenceYearRationale:
      'La cronología oficial de la serie y el comunicado oficial de Aniplex fechan explícitamente Scorched Halloween el 31 de octubre de A.D. 2095.',
  },

  // ─── SPACE BATTLESHIP YAMATO 2202 (1 · A.D.) ────────────────────────────────
  {
    id: 'yamato_return_new_crisis',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: 'Space Battleship Yamato',
    workOrContinuity:
      'Space Battleship Yamato 2202: Warriors of Love (Serie anime · Bandai Namco Arts)',
    title: 'Regreso del acorazado Yamato y estallido de una nueva crisis espacial',
    description:
      'Tres años después de salvar la Tierra con el Cosmo Reverse, una misteriosa transmisión desde el espacio profundo arrastra a la tripulación a un nuevo conflicto.',
    category: 'manga_scifi',
    illustrationId: 'manga_yamato_return_new_crisis',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_yamato_return_new_crisis.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 2202,
    nativeDateLabel: 'A.D. 2202',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Space Battleship Yamato 2202: Warriors of Love, Capítulo 1 y comunicado oficial de Bandai Namco Arts (A.D. 2202)',
    source: 'Bandai Namco Arts — Comunicado oficial de Space Battleship Yamato 2202',
    sourceUrl: 'https://www.bandainamco.co.jp/cgi-bin/releases/index.cgi/press/10244?entry_id=7127',
    referenceYearRationale:
      'La sinopsis oficial de Bandai Namco Arts sitúa la secuela y nueva crisis tres años después de la expedición a Iscandar, en A.D. 2202.',
    continuityNotes:
      'El nombre de franquicia omite el sufijo numérico para evitar filtración de fecha en mano; distinta de la carta base `manga_yamato_2199_iskandar` (2199).',
  },

  // ─── VIVY: FLUORITE EYE'S SONG (1 · A.D.) ───────────────────────────────────
  {
    id: 'vivy_ai_human_war',
    edition: 'manga',
    calendarSystem: 'gregorian',
    franchise: "Vivy: Fluorite Eye's Song",
    workOrContinuity: "Vivy: Fluorite Eye's Song (Serie anime original de WIT Studio)",
    title: 'Estalla la guerra global entre la humanidad y las inteligencias artificiales',
    description:
      'Pese al proyecto centenario de Diva y Matsumoto para corregir puntos singulares, las máquinas se rebelan y desatan el apocalipsis tecnológico.',
    category: 'manga_scifi',
    illustrationId: 'manga_vivy_ai_human_war',
    artworkPath: `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/manga_vivy_ai_human_war.webp`,
    artworkStatus: 'candidate_art_integrated',
    year: 2161,
    nativeDateLabel: 'A.D. 2161, abril 11',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      "Vivy: Fluorite Eye's Song, Episodio 11 «World's End Modulation» (WIT Studio, 2021; 11 de abril de 2161)",
    source: "Sitio oficial de Vivy: Fluorite Eye's Song (Episodio 11)",
    sourceUrl: 'https://vivy-anime.com/story/ep11.html',
    referenceYearRationale:
      'El episodio 11 y la sinopsis oficial fechan explícitamente el estallido de la guerra entre seres humanos e inteligencias artificiales el 11 de abril de A.D. 2161.',
  },
];

/**
 * RESOLVED COLLISION LEDGER (Lote 1.1 §1 & §2):
 *
 * `yamato_ad2199_iscanadar_expedition` was quarantined in Lote 1.0 because it duplicated
 * protected base card #70 `manga_yamato_2199_iskandar` (Space Battleship Yamato, 2199).
 * In Lote 1.1 it is permanently retired as RESOLVED BY DOCUMENTARY REPLACEMENT and
 * substituted with `gundam_char_rebellion_axis_finale` (Mobile Suit Gundam — Char's Counterattack,
 * 12 de marzo, U.C.0093, año original 93).
 */
export const MANGA_EXPANSION_28_RESOLVED_COLLISIONS: readonly MangaExpansionResolvedCollisionRecord[] = [
  {
    retiredCandidateId: 'yamato_ad2199_iscanadar_expedition',
    retiredCandidateTitle: 'Comienza el Proyecto Yamato y la expedición hacia Iscandar',
    retiredCandidateFranchise: 'Space Battleship Yamato',
    retiredCandidateYear: 2199,
    collidesWithBaseId: 'manga_yamato_2199_iskandar',
    collidesWithBaseTitle: 'El acorazado espacial Yamato zarpa rumbo a Iscandar',
    collidesWithBaseFranchise: 'Space Battleship Yamato',
    collidesWithBaseYear: 2199,
    collisionType: 'same_franchise_continuity_year_and_event',
    resolutionStatus: 'resolved_by_documentary_replacement',
    replacedById: 'gundam_char_rebellion_axis_finale',
    replacedByTitle: 'Desenlace de la Rebelión de Char',
    replacedByFranchise: 'Mobile Suit Gundam',
    replacedByNativeDateLabel: '12 de marzo, U.C.0093',
    replacedByYear: 93,
    reason:
      'Colisión real resuelta por sustitución documental en Lote 1.1: `yamato_ad2199_iscanadar_expedition` queda retirada definitivamente sin modificar `manga_yamato_2199_iskandar` (#70) y se incorpora `gundam_char_rebellion_axis_finale` (Universal Century — Char’s Counterattack, U.C.0093, año 93).',
  },
];

/**
 * Complete Lote 1.0 → Lote 1.1 identifier sanitization and collision-replacement ledger
 * for all 28 expansion slots (zero modifications to the 72 protected base cards).
 */
export const MANGA_EXPANSION_28_ID_MIGRATION_MAP: readonly MangaExpansionIdMigrationEntry[] = [
  {
    legacyId: 'db_age749_bulma_goku',
    newId: 'db_bulma_meets_goku',
    legacyIllustrationId: 'manga_db_bulma_goku',
    newIllustrationId: 'manga_db_bulma_meets_goku',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia cronológica age749.',
  },
  {
    legacyId: 'db_age753_torneo_22',
    newId: 'db_tenshinhan_budokai_victory',
    legacyIllustrationId: 'manga_db_torneo_22',
    newIllustrationId: 'manga_db_tenshinhan_budokai_victory',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina age753 y todo sufijo numérico en id e illustrationId.',
  },
  {
    legacyId: 'db_age761_raditz',
    newId: 'db_raditz_arrives_earth',
    legacyIllustrationId: 'manga_db_raditz',
    newIllustrationId: 'manga_db_raditz_arrives_earth',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia cronológica age761.',
  },
  {
    legacyId: 'db_age767_cell_games',
    newId: 'db_cell_games_climax',
    legacyIllustrationId: 'manga_db_cell_games',
    newIllustrationId: 'manga_db_cell_games_climax',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia cronológica age767.',
  },
  {
    legacyId: 'op_kaienreki1500_roger',
    newId: 'op_roger_execution',
    legacyIllustrationId: 'manga_op_ejecucion_roger',
    newIllustrationId: 'manga_op_roger_execution',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año kaienreki1500.',
  },
  {
    legacyId: 'op_kaienreki1519_ace',
    newId: 'op_ace_sets_sail',
    legacyIllustrationId: 'manga_op_partida_ace',
    newIllustrationId: 'manga_op_ace_sets_sail',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año kaienreki1519.',
  },
  {
    legacyId: 'op_kaienreki1522_luffy',
    newId: 'op_luffy_sets_sail',
    legacyIllustrationId: 'manga_op_partida_luffy',
    newIllustrationId: 'manga_op_luffy_sets_sail',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año kaienreki1522.',
  },
  {
    legacyId: 'op_kaienreki1522_enies_lobby',
    newId: 'op_enies_lobby_raid',
    legacyIllustrationId: 'manga_op_enies_lobby',
    newIllustrationId: 'manga_op_enies_lobby_raid',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año kaienreki1522.',
  },
  {
    legacyId: 'aot_year845_wall_maria',
    newId: 'aot_fall_of_maria',
    legacyIllustrationId: 'manga_aot_muro_maria',
    newIllustrationId: 'manga_aot_fall_of_maria',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia cronológica year845.',
  },
  {
    legacyId: 'aot_year847_cadets',
    newId: 'aot_cadet_corps_training',
    legacyIllustrationId: 'manga_aot_promocion_104',
    newIllustrationId: 'manga_aot_cadet_corps_training',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina year847 y sufijo numérico en illustrationId.',
  },
  {
    legacyId: 'aot_year850_trost',
    newId: 'aot_battle_of_trost',
    legacyIllustrationId: 'manga_aot_batalla_trost',
    newIllustrationId: 'manga_aot_battle_of_trost',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia cronológica year850.',
  },
  {
    legacyId: 'aot_year854_rumbling',
    newId: 'aot_rumbling_awakens',
    legacyIllustrationId: 'manga_aot_retumbar',
    newIllustrationId: 'manga_aot_rumbling_awakens',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia cronológica year854.',
  },
  {
    legacyId: 'fma_continental1908_ishval',
    newId: 'fma_ishval_campaign',
    legacyIllustrationId: 'manga_fma_campana_ishval',
    newIllustrationId: 'manga_fma_ishval_campaign',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año continental1908.',
  },
  {
    legacyId: 'fma_continental1911_october3',
    newId: 'fma_elric_state_alchemist',
    legacyIllustrationId: 'manga_fma_alquimista_estatal',
    newIllustrationId: 'manga_fma_elric_state_alchemist',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario, año continental1911 y fecha october3.',
  },
  {
    legacyId: 'fma_continental1914_liore',
    newId: 'fma_liore_arrival',
    legacyIllustrationId: 'manga_fma_llegada_liore',
    newIllustrationId: 'manga_fma_liore_arrival',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año continental1914.',
  },
  {
    legacyId: 'code_geass_atb2010_invasion',
    newId: 'code_geass_britannia_invasion',
    legacyIllustrationId: 'manga_code_geass_area_11',
    newIllustrationId: 'manga_code_geass_britannia_invasion',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año atb2010 y dígito en illustrationId.',
  },
  {
    legacyId: 'code_geass_atb2017_black_knights',
    newId: 'code_geass_black_knights_founded',
    legacyIllustrationId: 'manga_code_geass_caballeros_negros',
    newIllustrationId: 'manga_code_geass_black_knights_founded',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año atb2017.',
  },
  {
    legacyId: 'code_geass_atb2018_zero_requiem',
    newId: 'code_geass_zero_requiem',
    legacyIllustrationId: 'manga_code_geass_zero_requiem',
    newIllustrationId: 'manga_code_geass_zero_requiem',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año atb2018.',
  },
  {
    legacyId: 'fairy_tail_x777_dragon_disappearance',
    newId: 'fairy_tail_dragons_disappear',
    legacyIllustrationId: 'manga_fairy_tail_desaparicion_dragones',
    newIllustrationId: 'manga_fairy_tail_dragons_disappear',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año x777.',
  },
  {
    legacyId: 'fairy_tail_x784_lucy_guild',
    newId: 'fairy_tail_lucy_joins_guild',
    legacyIllustrationId: 'manga_fairy_tail_llegada_lucy',
    newIllustrationId: 'manga_fairy_tail_lucy_joins_guild',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año x784.',
  },
  {
    legacyId: 'fairy_tail_x791_eclipse',
    newId: 'fairy_tail_eclipse_gate',
    legacyIllustrationId: 'manga_fairy_tail_eclipse',
    newIllustrationId: 'manga_fairy_tail_eclipse_gate',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año x791.',
  },
  {
    legacyId: 'gundam_uc0001_space_migration',
    newId: 'gundam_space_migration_begins',
    legacyIllustrationId: 'manga_gundam_uc_emigracion_espacial',
    newIllustrationId: 'manga_gundam_space_migration_begins',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año uc0001 en id y marcador uc en illustrationId.',
  },
  {
    legacyId: 'gundam_uc0079_one_year_war',
    newId: 'gundam_one_year_war',
    legacyIllustrationId: 'manga_gundam_uc_guerra_un_ano',
    newIllustrationId: 'manga_gundam_one_year_war',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina calendario y año uc0079 en id y marcador uc en illustrationId.',
  },
  {
    legacyId: 'yamato_ad2199_iscanadar_expedition',
    newId: 'gundam_char_rebellion_axis_finale',
    legacyIllustrationId: 'manga_yamato_2199_iskandar',
    newIllustrationId: 'manga_gundam_char_rebellion_axis_finale',
    changeType: 'replaced_collision',
    notes:
      'Sustitución documental aprobada para resolver colisión real con la carta base manga_yamato_2199_iskandar (#70).',
  },
  {
    legacyId: 'demon_slayer_taisho_story_start',
    newId: 'demon_slayer_tanjiro_journey',
    legacyIllustrationId: 'manga_demon_slayer_tanjiro_nezuko',
    newIllustrationId: 'manga_demon_slayer_tanjiro_journey',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia a la era histórica taisho.',
  },
  {
    legacyId: 'mahouka_ad2095_scorched_halloween',
    newId: 'mahouka_scorched_halloween',
    legacyIllustrationId: 'manga_mahouka_scorched_halloween',
    newIllustrationId: 'manga_mahouka_scorched_halloween',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia cronológica ad2095.',
  },
  {
    legacyId: 'yamato_ad2202_return',
    newId: 'yamato_return_new_crisis',
    legacyIllustrationId: 'manga_yamato_regreso_crisis',
    newIllustrationId: 'manga_yamato_return_new_crisis',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia cronológica ad2202.',
  },
  {
    legacyId: 'vivy_ad2161_ai_human_war',
    newId: 'vivy_ai_human_war',
    legacyIllustrationId: 'manga_vivy_guerra_ia',
    newIllustrationId: 'manga_vivy_ai_human_war',
    changeType: 'sanitized_chronological_id',
    notes: 'Elimina referencia cronológica ad2161.',
  },
];

export type MangaCandidateCardRecord = MangaCardRecord & {
  nativeDateLabel?: string;
  secondarySourceUrl?: string;
  artworkStatus?: 'integrated_v1_2' | ExpansionArtworkStatus;
};

export interface MangaCandidate100Pack {
  packId: string;
  edition: 'manga';
  name: string;
  version: string;
  activeInGame: false;
  targetTotalCards: 100;
  baseCount: number;
  verifiedExpansionCount: number;
  resolvedCollisionsCount: number;
  blockedCollisionsCount: number;
  missingSlotsFor100: number;
  status: 'candidate_art_integrated_inactive';
  cards: readonly MangaCandidateCardRecord[];
  resolvedCollisions: readonly MangaExpansionResolvedCollisionRecord[];
  idMigrationMap: readonly MangaExpansionIdMigrationEntry[];
  pendingIllustrationIds: readonly string[];
}

export function buildMangaCandidate100Pack(): MangaCandidate100Pack {
  const baseCards: MangaCandidateCardRecord[] = MANGA_GREGORIAN_PACK.cards.map((c) => ({
    ...c,
    artworkPath: c.artworkPath ?? `${MANGA_BASE_PUBLIC_BASE_PATH}/${c.illustrationId}.webp`,
    artworkStatus: 'integrated_v1_2' as const,
  }));
  const expansionCards: MangaCandidateCardRecord[] = MANGA_EXPANSION_28_VERIFIED_RECORDS.map((c) => ({
    ...c,
  }));
  const combined = [...baseCards, ...expansionCards];
  const pendingIllustrationIds = expansionCards
    .filter((c) => !c.artworkPath || c.artworkStatus !== 'candidate_art_integrated')
    .map((c) => c.illustrationId);

  return {
    packId: 'cronocomic_manga_candidate_100_v1_1',
    edition: 'manga',
    name: 'CRONOCOMIC MANGA — Candidato de 100 Cartas (arte integrado, inactivo)',
    version: '1.3.0-candidate.4',
    activeInGame: false,
    targetTotalCards: 100,
    baseCount: baseCards.length,
    verifiedExpansionCount: expansionCards.length,
    resolvedCollisionsCount: MANGA_EXPANSION_28_RESOLVED_COLLISIONS.length,
    blockedCollisionsCount: 0,
    missingSlotsFor100: Math.max(0, 100 - combined.length),
    status: 'candidate_art_integrated_inactive',
    cards: combined,
    resolvedCollisions: MANGA_EXPANSION_28_RESOLVED_COLLISIONS,
    idMigrationMap: MANGA_EXPANSION_28_ID_MIGRATION_MAP,
    pendingIllustrationIds,
  };
}

/**
 * Closed candidate pack combining the 72 untouched v1.2.0 base cards with the
 * 28 approved, conflict-free, sanitized-ID expansion records and their integrated
 * candidate WebP q85 illustrations (100 unique events total).
 * Strictly INACTIVE for live matches: `catalogRegistry.ts` continues serving the 72 active cards.
 */
export const MANGA_CANDIDATE_100_PACK: MangaCandidate100Pack = buildMangaCandidate100Pack();

export const MANGA_EXPANSION_28_PACK = {
  packId: 'cronocomic_manga_expansion_28_v1_1',
  edition: 'manga' as const,
  version: '1.3.0-candidate-art-integrated',
  activeInGame: false as const,
  artworkBasePath: MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH,
  verifiedCount: MANGA_EXPANSION_28_VERIFIED_RECORDS.length,
  integratedArtworkCount: MANGA_EXPANSION_28_VERIFIED_RECORDS.filter(
    (c) => c.artworkStatus === 'candidate_art_integrated' && Boolean(c.artworkPath)
  ).length,
  resolvedCollisionsCount: MANGA_EXPANSION_28_RESOLVED_COLLISIONS.length,
  blockedCollisionsCount: 0 as const,
  records: MANGA_EXPANSION_28_VERIFIED_RECORDS,
  resolvedCollisions: MANGA_EXPANSION_28_RESOLVED_COLLISIONS,
  idMigrationMap: MANGA_EXPANSION_28_ID_MIGRATION_MAP,
} as const;
