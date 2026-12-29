import {
  MANGA_ART_IDS,
  getMangaArtAsset,
  type MangaArtAssetSpec,
} from './mangaArtRegistry';

/**
 * CRONOCOMIC MANGA — UNIFIED CANDIDATE ART REGISTRY (152 DATED ILLUSTRATIONS)
 *
 * - Keeps the 72 active v1.2.0 entries frozen in `mangaArtRegistry.ts` and preserves
 *   all 28 initial expansion exports intact for backward compatibility.
 * - Registers the 52 additional approved collector WebP q85 artworks across their
 *   separate public directories (1200x900 px, 4:3, sRGB, full-bleed):
 *     - `/assets/manga-cards/` (72 base)
 *     - `/assets/manga-expansion-candidate/` (28 initial expansion)
 *     - `/assets/manga-block1-15/` (15 Block 1.0 dated cards; excludes 3 pending Solo Leveling)
 *     - `/assets/manga-temporal-25/` (25 temporal expansion)
 *     - `/assets/manga-historical-12/` (12 historical expansion)
 * - ZERO catalog metadata, dates, titles, descriptions, or server imports.
 * - Does NOT activate any expansion card in live matches (controlled exclusively
 *   by the server-side active catalog in `server/data/catalogRegistry.ts`).
 */

export const MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH =
  '/assets/manga-expansion-candidate' as const;

export const MANGA_BLOCK1_15_PUBLIC_BASE_PATH = '/assets/manga-block1-15' as const;
export const MANGA_TEMPORAL_25_PUBLIC_BASE_PATH = '/assets/manga-temporal-25' as const;
export const MANGA_HISTORICAL_12_PUBLIC_BASE_PATH = '/assets/manga-historical-12' as const;

const MANGA_EXPANSION_CANDIDATE_IDS_ORDERED = [
  // Dragon Ball (4)
  'manga_db_bulma_meets_goku',
  'manga_db_tenshinhan_budokai_victory',
  'manga_db_raditz_arrives_earth',
  'manga_db_cell_games_climax',
  // One Piece (4)
  'manga_op_roger_execution',
  'manga_op_ace_sets_sail',
  'manga_op_luffy_sets_sail',
  'manga_op_enies_lobby_raid',
  // Attack on Titan (4)
  'manga_aot_fall_of_maria',
  'manga_aot_cadet_corps_training',
  'manga_aot_battle_of_trost',
  'manga_aot_rumbling_awakens',
  // Fullmetal Alchemist (3)
  'manga_fma_ishval_campaign',
  'manga_fma_elric_state_alchemist',
  'manga_fma_liore_arrival',
  // Code Geass (3)
  'manga_code_geass_britannia_invasion',
  'manga_code_geass_black_knights_founded',
  'manga_code_geass_zero_requiem',
  // Fairy Tail (3)
  'manga_fairy_tail_dragons_disappear',
  'manga_fairy_tail_lucy_joins_guild',
  'manga_fairy_tail_eclipse_gate',
  // Mobile Suit Gundam — Universal Century (3)
  'manga_gundam_space_migration_begins',
  'manga_gundam_one_year_war',
  'manga_gundam_char_rebellion_axis_finale',
  // Demon Slayer (1)
  'manga_demon_slayer_tanjiro_journey',
  // The Irregular at Magic High School (1)
  'manga_mahouka_scorched_halloween',
  // Space Battleship Yamato (1)
  'manga_yamato_return_new_crisis',
  // Vivy: Fluorite Eye's Song (1)
  'manga_vivy_ai_human_war',
] as const;

const MANGA_BLOCK1_15_IDS_ORDERED = [
  // Mushoku Tensei (5)
  'manga_mushoku_rudeus_born',
  'manga_mushoku_displacement_incident',
  'manga_mushoku_ruquag_mercenary_band',
  'manga_mushoku_magic_university_graduation',
  'manga_mushoku_biheiril_seventh_power',
  // Bleach (5)
  'manga_bleach_ichigo_shinigami_powers',
  'manga_bleach_rescue_rukia',
  'manga_bleach_aizen_defeat',
  'manga_bleach_fullbring_restored',
  'manga_bleach_wandenreich_invasion',
  // Black Clover (5)
  'manga_black_clover_five_leaf_grimoire',
  'manga_black_clover_joins_black_bulls',
  'manga_black_clover_dungeon_mars_defeat',
  'manga_black_clover_royal_knights_selection',
  'manga_black_clover_elf_reincarnation_crisis',
] as const;

const MANGA_TEMPORAL_25_IDS_ORDERED = [
  // Tanda 1 (7)
  'manga_op_void_century_begins',
  'manga_db_saiyans_defeat_tsufuru',
  'manga_db_planet_vegeta_destroyed',
  'manga_mt_laplace_unifies_demon_tribes',
  'manga_mt_laplace_central_continent_campaign',
  'manga_mt_seven_heroes_defeat_laplace',
  'manga_bleach_original_gotei_defeats_quincy',
  // Tanda 2 (6)
  'manga_bleach_urahara_becomes_captain',
  'manga_bleach_visored_incident',
  'manga_black_clover_elf_massacre',
  'manga_black_clover_first_wizard_king',
  'manga_demon_slayer_muzan_first_demon',
  'manga_jjk_sukuna_heian_era',
  // Tanda 3 (6)
  'manga_fma_xerxes_fall',
  'manga_aot_ymir_origin_of_titans',
  'manga_fairy_tail_400_year_plan_begins',
  'manga_baccano_advenna_avis_voyage',
  'manga_hellsing_warsaw_operation',
  'manga_cyberpunk_fourth_corporate_war',
  // Tanda 4 (6)
  'manga_cyberpunk_arasaka_tower_destroyed',
  'manga_mahouka_third_world_war_begins',
  'manga_mahouka_international_magic_association',
  'manga_mahouka_great_han_collapse',
  'manga_mahouka_third_world_war_ends',
  'manga_sao_yuna_first_live',
] as const;

const MANGA_HISTORICAL_12_IDS_ORDERED = [
  // Tanda 1 (6)
  'manga_fairy_tail_guild_founded',
  'manga_fairy_tail_trade_war_ends',
  'manga_aot_karl_fritz_walls',
  'manga_vinland_erik_red_greenland',
  'manga_vinland_leif_erikson_vinland',
  'manga_inuyasha_naraku_separates_kikyo',
  // Tanda 2 (6)
  'manga_vagabond_musashi_kojiro_duel',
  'manga_vagabond_five_rings_completed',
  'manga_20th_century_boys_osaka_expo',
  'manga_tokyo_revengers_toman_founded',
  'manga_evangelion_fuyutsuki_joins_gehirn',
  'manga_evangelion_yui_unit01_contact',
] as const;

export type MangaExpansionCandidateIllustrationId =
  (typeof MANGA_EXPANSION_CANDIDATE_IDS_ORDERED)[number];
export type MangaBlock1IllustrationId = (typeof MANGA_BLOCK1_15_IDS_ORDERED)[number];
export type MangaTemporal25IllustrationId = (typeof MANGA_TEMPORAL_25_IDS_ORDERED)[number];
export type MangaHistorical12IllustrationId = (typeof MANGA_HISTORICAL_12_IDS_ORDERED)[number];

function buildAssetMap<T extends string>(
  ids: readonly T[],
  basePath: string
): Readonly<Record<T, MangaArtAssetSpec>> {
  return Object.freeze(
    Object.fromEntries(
      ids.map((id) => [
        id,
        Object.freeze({
          src: `${basePath}/${id}.webp`,
          imgClass: 'object-cover object-center',
        }),
      ])
    ) as Record<T, MangaArtAssetSpec>
  );
}

export const MANGA_EXPANSION_CANDIDATE_ART_ASSETS: Readonly<
  Record<MangaExpansionCandidateIllustrationId, MangaArtAssetSpec>
> = buildAssetMap(
  MANGA_EXPANSION_CANDIDATE_IDS_ORDERED,
  MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH
);

export const MANGA_BLOCK1_15_ART_ASSETS: Readonly<
  Record<MangaBlock1IllustrationId, MangaArtAssetSpec>
> = buildAssetMap(MANGA_BLOCK1_15_IDS_ORDERED, MANGA_BLOCK1_15_PUBLIC_BASE_PATH);

export const MANGA_TEMPORAL_25_ART_ASSETS: Readonly<
  Record<MangaTemporal25IllustrationId, MangaArtAssetSpec>
> = buildAssetMap(MANGA_TEMPORAL_25_IDS_ORDERED, MANGA_TEMPORAL_25_PUBLIC_BASE_PATH);

export const MANGA_HISTORICAL_12_ART_ASSETS: Readonly<
  Record<MangaHistorical12IllustrationId, MangaArtAssetSpec>
> = buildAssetMap(MANGA_HISTORICAL_12_IDS_ORDERED, MANGA_HISTORICAL_12_PUBLIC_BASE_PATH);

export const MANGA_EXPANSION_CANDIDATE_ART_IDS: readonly MangaExpansionCandidateIllustrationId[] =
  MANGA_EXPANSION_CANDIDATE_IDS_ORDERED;

export const MANGA_BLOCK1_15_ART_IDS: readonly MangaBlock1IllustrationId[] =
  MANGA_BLOCK1_15_IDS_ORDERED;

export const MANGA_TEMPORAL_25_ART_IDS: readonly MangaTemporal25IllustrationId[] =
  MANGA_TEMPORAL_25_IDS_ORDERED;

export const MANGA_HISTORICAL_12_ART_IDS: readonly MangaHistorical12IllustrationId[] =
  MANGA_HISTORICAL_12_IDS_ORDERED;

export const MANGA_ALL_CANDIDATE_152_ART_IDS: readonly string[] = Object.freeze([
  ...MANGA_ART_IDS,
  ...MANGA_EXPANSION_CANDIDATE_IDS_ORDERED,
  ...MANGA_BLOCK1_15_IDS_ORDERED,
  ...MANGA_TEMPORAL_25_IDS_ORDERED,
  ...MANGA_HISTORICAL_12_IDS_ORDERED,
]);

function lookupAsset(
  map: Readonly<Record<string, MangaArtAssetSpec>>,
  illustrationId: string
): MangaArtAssetSpec | null {
  if (!Object.prototype.hasOwnProperty.call(map, illustrationId)) {
    return null;
  }
  return map[illustrationId] ?? null;
}

export function getMangaExpansionCandidateArtAsset(
  illustrationId: string
): MangaArtAssetSpec | null {
  return lookupAsset(MANGA_EXPANSION_CANDIDATE_ART_ASSETS, illustrationId);
}

export function getMangaBlock1ArtAsset(illustrationId: string): MangaArtAssetSpec | null {
  return lookupAsset(MANGA_BLOCK1_15_ART_ASSETS, illustrationId);
}

export function getMangaTemporal25ArtAsset(illustrationId: string): MangaArtAssetSpec | null {
  return lookupAsset(MANGA_TEMPORAL_25_ART_ASSETS, illustrationId);
}

export function getMangaHistorical12ArtAsset(illustrationId: string): MangaArtAssetSpec | null {
  return lookupAsset(MANGA_HISTORICAL_12_ART_ASSETS, illustrationId);
}

/**
 * Single unified resolver for all 152 MANGA illustrations across the 5 collections:
 * 72 base -> 28 initial expansion -> 15 Block 1.0 -> 25 temporal -> 12 historical.
 * Never alters active deck selection and returns `null` for Classic cards or pending entries.
 */
export function resolveMangaArtAsset(illustrationId: string): MangaArtAssetSpec | null {
  return (
    getMangaArtAsset(illustrationId) ??
    getMangaExpansionCandidateArtAsset(illustrationId) ??
    getMangaBlock1ArtAsset(illustrationId) ??
    getMangaTemporal25ArtAsset(illustrationId) ??
    getMangaHistorical12ArtAsset(illustrationId)
  );
}
