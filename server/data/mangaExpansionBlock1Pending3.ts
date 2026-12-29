import type { CardCategory } from '../../shared/types.ts';

/**
 * CRONOCOMIC MANGA — NUEVA EXPANSIÓN · BLOQUE 1.0 (3 REGISTROS PENDIENTES DE DATACIÓN)
 *
 * REGLAS DE AISLAMIENTO ESTRICTO:
 * - Este módulo contiene EXCLUSIVAMENTE los 3 acontecimientos de Solo Leveling cuyo año
 *   absoluto interno no dispone todavía de respaldo documental defendible.
 * - NO implementa `MangaCardRecord` ni entra en el catálogo tipado de juego.
 * - `year` es estrictamente `null` aquí y el campo `year: number` de producción permanece
 *   intacto y no nullable.
 * - PROHIBIDO asignar años de estreno/publicación (2018, 2020, 2024, etc.) o inventar un
 *   calendario ficticio para completar el bloque.
 * - Solo podrán promoverse a un catálogo tipado de juego cuando exista documentación
 *   canónica o secundaria rigurosamente verificable que establezca un año absoluto defendible.
 */

export interface PendingDatingMangaResearchRecord {
  id: string;
  illustrationId: string;
  edition: 'manga';
  franchise: 'Solo Leveling';
  workOrContinuity: string;
  title: string;
  description: string;
  category: CardCategory;
  artworkPath: null;
  artworkStatus: 'pending_illustration';
  year: null;
  calendarSystem: null;
  datingStatus: 'pending_absolute_year';
  certaintyStatus: 'año_absoluto_no_disponible';
  eligibleForTypedGameCatalog: false;
  primaryReference: string;
  source: string;
  sourceUrl: string;
  secondarySourceUrl: string;
  tertiarySourceUrl?: string;
  datingRationale: string;
  blockingReason: string;
  ambiguitiesAndContradictions: string;
}

export const MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING: readonly PendingDatingMangaResearchRecord[] = [
  {
    id: 'solo_leveling_double_dungeon',
    illustrationId: 'manga_solo_leveling_double_dungeon',
    edition: 'manga',
    franchise: 'Solo Leveling',
    workOrContinuity:
      'Solo Leveling (novela web original de Chugong, webtoon y adaptación principal)',
    title: 'Supervivencia en la Doble Mazmorra',
    description:
      'Atrapado en el templo oculto tras una mazmorra de bajo rango, Sung Jinwoo descifra los mandamientos de las estatuas colosales, sobrevive al sacrificio final y obtiene acceso al Sistema.',
    category: 'manga_sobrenatural',
    artworkPath: null,
    artworkStatus: 'pending_illustration',
    year: null,
    calendarSystem: null,
    datingStatus: 'pending_absolute_year',
    certaintyStatus: 'año_absoluto_no_disponible',
    eligibleForTypedGameCatalog: false,
    primaryReference:
      'Solo Leveling — Arco de la Doble Mazmorra (novela web original de Chugong, webtoon y adaptación principal)',
    source:
      'D&C Webtoon (sinopsis promocional oficial) · Chugong — Solo Leveling',
    sourceUrl: 'https://www.youtube.com/watch?v=JRXcbcEnqEs',
    secondarySourceUrl: 'https://ch.netmarble.com/Eng/Games/Detail?bbs_code=1018&post_seq=5430',
    tertiarySourceUrl: 'https://www.oricon-group.com/news/3678/',
    datingRationale:
      'Sin año asignado (`year: null`). Las fuentes oficiales confirman la secuencia narrativa del despertar en la Doble Mazmorra como inicio de la historia, pero no fijan un año absoluto canónico.',
    blockingReason:
      'Bloqueado para entrada en catálogo tipado de juego hasta disponer de un año absoluto defendible y documentado; se prohíbe sustituirlo por años de publicación o estreno (2018, 2020, 2024).',
    ambiguitiesAndContradictions:
      'La obra describe que los portales aparecieron aproximadamente una década antes del inicio, pero no fija un año de calendario concreto para el incidente de la Doble Mazmorra ni un calendario numérico propio.',
  },
  {
    id: 'solo_leveling_shadow_monarch_class',
    illustrationId: 'manga_solo_leveling_shadow_monarch_class',
    edition: 'manga',
    franchise: 'Solo Leveling',
    workOrContinuity:
      'Solo Leveling (novela web original de Chugong, webtoon y adaptación principal)',
    title: 'Ascenso como Monarca de las Sombras',
    description:
      'Tras superar una oleada implacable de caballeros y derrotar al comandante Igris en la misión de cambio de clase, Sung Jinwoo obtiene los poderes de nigromante y Monarca de las Sombras.',
    category: 'manga_sobrenatural',
    artworkPath: null,
    artworkStatus: 'pending_illustration',
    year: null,
    calendarSystem: null,
    datingStatus: 'pending_absolute_year',
    certaintyStatus: 'año_absoluto_no_disponible',
    eligibleForTypedGameCatalog: false,
    primaryReference:
      'Solo Leveling — Arco de la Misión de Cambio de Clase (novela web original de Chugong, webtoon y adaptación principal)',
    source:
      'D&C Webtoon (sinopsis promocional oficial) · Chugong — Solo Leveling',
    sourceUrl: 'https://www.youtube.com/watch?v=JRXcbcEnqEs',
    secondarySourceUrl: 'https://ch.netmarble.com/Eng/Games/Detail?bbs_code=1018&post_seq=5430',
    tertiarySourceUrl: 'https://www.oricon-group.com/news/3678/',
    datingRationale:
      'Sin año asignado (`year: null`). Cronológicamente posterior a la Doble Mazmorra y anterior a la cuarta incursión de Jeju, pero sin año absoluto documentado en la obra ni en fuentes oficiales.',
    blockingReason:
      'Bloqueado para entrada en catálogo tipado de juego mientras no exista una fecha absoluta canónica verificable; se prohíbe asignar años editoriales o inventados.',
    ambiguitiesAndContradictions:
      'El orden relativo respecto a los demás hitos de Jinwoo es inequívoco, pero el año interno exacto permanece indefinido en la novela web, el webtoon y las adaptaciones oficiales.',
  },
  {
    id: 'solo_leveling_jeju_ant_king',
    illustrationId: 'manga_solo_leveling_jeju_ant_king',
    edition: 'manga',
    franchise: 'Solo Leveling',
    workOrContinuity:
      'Solo Leveling (novela web original de Chugong, webtoon y adaptación principal)',
    title: 'Derrota del Rey Hormiga en la isla de Jeju',
    description:
      'Cuando la cuarta incursión sobre la isla de Jeju queda al borde del colapso, Sung Jinwoo irrumpe en el nido y derrota en combate singular al temible Rey Hormiga.',
    category: 'manga_accion',
    artworkPath: null,
    artworkStatus: 'pending_illustration',
    year: null,
    calendarSystem: null,
    datingStatus: 'pending_absolute_year',
    certaintyStatus: 'año_absoluto_no_disponible',
    eligibleForTypedGameCatalog: false,
    primaryReference:
      'Solo Leveling — Cuarta incursión de la isla de Jeju (Netmarble comunicado oficial / ORICON / D&C Webtoon)',
    source:
      'Netmarble (comunicado oficial de la incursión de Jeju) · ORICON · D&C Webtoon',
    sourceUrl: 'https://ch.netmarble.com/Eng/Games/Detail?bbs_code=1018&post_seq=5430',
    secondarySourceUrl: 'https://www.oricon-group.com/news/3678/',
    tertiarySourceUrl: 'https://www.youtube.com/watch?v=JRXcbcEnqEs',
    datingRationale:
      'Sin año asignado (`year: null`). Las fuentes oficiales confirman la cuarta incursión de la isla de Jeju y la victoria de Jinwoo frente al Rey Hormiga, pero no proporcionan un año absoluto interno.',
    blockingReason:
      'Bloqueado para entrada en catálogo tipado de juego hasta contar con respaldo documental de un año absoluto defendible; prohibido recurrir a fechas de estreno del anime o publicación del manhwa.',
    ambiguitiesAndContradictions:
      'Aunque se mencionan años transcurridos desde la caída previa de la isla de Jeju, ni la novela web ni el webtoon ni las notas de Netmarble/ORICON fijan un año absoluto de calendario.',
  },
] as const;

export const MANGA_EXPANSION_BLOCK1_PENDING_3_PACK = {
  id: 'manga_expansion_block1_pending_3_solo_leveling',
  name: 'CRONOCOMIC MANGA — Nueva Expansión · Bloque 1.0 (3 propuestas de Solo Leveling pendientes de datación)',
  version: '1.0-pending-dating-manifest',
  edition: 'manga' as const,
  status: 'pending_absolute_year' as const,
  activeInGame: false as const,
  eligibleForTypedGameCatalog: false as const,
  artworkReady: false as const,
  pendingCount: MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING.length,
  records: MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING,
} as const;
