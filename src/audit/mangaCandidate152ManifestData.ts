import type { MangaCardRecord } from '../../server/data/mangaCards';
import { MANGA_GREGORIAN_PACK } from '../../server/data/mangaCards';
import { MANGA_EXPANSION_28_VERIFIED_RECORDS } from '../../server/data/mangaCardsExpansion28';
import { MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS } from '../../server/data/mangaExpansionBlock1Dated15';
import { MANGA_TEMPORAL_EXPANSION_25_RECORDS } from '../../server/data/mangaTemporalExpansion25';
import { MANGA_HISTORICAL_EXPANSION_12_RECORDS } from '../../server/data/mangaHistoricalExpansion12';
import { MANGA_ART_MANIFEST_BY_ID } from './mangaArtManifestData';
import { MANGA_EXPANSION_28_MANIFEST_BY_ID } from './mangaExpansion28ManifestData';

/**
 * DEV-ONLY independent audit manifest for the full 152-card CRONOCOMIC MANGA candidate catalog
 * (72 Base + 28 Expansión inicial + 15 Bloque 1.0 + 25 Temporal + 12 Histórica).
 *
 * - Strictly excludes the 3 pending Solo Leveling cards (year: null).
 * - Preserves the frozen 72-card `src/audit/mangaArtManifestData.ts` and 28-card
 *   `src/audit/mangaExpansion28ManifestData.ts` untouched.
 * - Imported exclusively by DEV-only `src/audit/VisualAuditPage.tsx` (tree-shaken out of production).
 * - Does NOT activate any expansion in live matches (`getDeckCardsForEdition("manga")` stays at 72).
 */

export type MangaAuditCollectionKey =
  | 'Base72'
  | 'Expansión28'
  | 'Bloque1_15'
  | 'Temporal25'
  | 'Historical12';

export interface MangaAuditCollectionMeta {
  readonly key: MangaAuditCollectionKey;
  readonly label: string;
  readonly shortLabel: string;
  readonly publicBasePath: string;
  readonly activeInGame: boolean;
  readonly expectedCount: number;
}

export const MANGA_AUDIT_COLLECTIONS: readonly MangaAuditCollectionMeta[] = Object.freeze([
  {
    key: 'Base72',
    label: 'Base 72 (Activas)',
    shortLabel: 'Base72',
    publicBasePath: '/assets/manga-cards',
    activeInGame: true,
    expectedCount: 72,
  },
  {
    key: 'Expansión28',
    label: 'Expansión 28',
    shortLabel: 'Expansión28',
    publicBasePath: '/assets/manga-expansion-candidate',
    activeInGame: false,
    expectedCount: 28,
  },
  {
    key: 'Bloque1_15',
    label: 'Bloque 1.0 (15)',
    shortLabel: 'Bloque1_15',
    publicBasePath: '/assets/manga-block1-15',
    activeInGame: false,
    expectedCount: 15,
  },
  {
    key: 'Temporal25',
    label: 'Temporal 25',
    shortLabel: 'Temporal25',
    publicBasePath: '/assets/manga-temporal-25',
    activeInGame: false,
    expectedCount: 25,
  },
  {
    key: 'Historical12',
    label: 'Histórica 12',
    shortLabel: 'Historical12',
    publicBasePath: '/assets/manga-historical-12',
    activeInGame: false,
    expectedCount: 12,
  },
]);

export interface MangaCandidate152ArtMeta {
  readonly collection: MangaAuditCollectionKey;
  readonly batch: string;
  readonly score: string;
  readonly dims: string;
  readonly webpDims: string;
  readonly masterKB: number;
  readonly webpKB: number;
  readonly inkDensityPct: number;
  readonly goldPct: number;
  readonly masterSha256: string;
  readonly webpSha256: string;
  readonly publicPath: string;
  readonly isFinalBatch7?: boolean;
  readonly verified: boolean;
}

export interface MangaCandidate152AuditCard extends MangaCardRecord {
  readonly collection: MangaAuditCollectionKey;
  readonly activeInGame: boolean;
  readonly publicArtworkPath: string;
  readonly nativeDateLabel?: string;
}

export const MANGA_NEW_52_ART_MANIFEST_BY_ID: Readonly<
  Record<string, MangaCandidate152ArtMeta>
> = {
  "mushoku_rudeus_born": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 1/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 629.3,
    "webpKB": 398,
    "inkDensityPct": 27.8,
    "goldPct": 0.09,
    "masterSha256": "06db51d31c463e10dada92a6df39d4840e0cd6e8b2986e6ddac95709853be5c5",
    "webpSha256": "608c3c29f5ead5b0a0a2d6be7a930f40a859d078c5c1b6181f3c5c4f92f5addc",
    "publicPath": "/assets/manga-block1-15/manga_mushoku_rudeus_born.webp",
    "verified": true
  },
  "mushoku_displacement_incident": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 1/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 658.7,
    "webpKB": 406,
    "inkDensityPct": 33.6,
    "goldPct": 0.07,
    "masterSha256": "71ad56d7c6bc585e0f9f43e9c7539b5d72a78fa6a92fc22297bec5799e2b1074",
    "webpSha256": "dcab16e1a25da480c4f56a94b3daeb83736ac0c7c849256da026fd0c4a080cc6",
    "publicPath": "/assets/manga-block1-15/manga_mushoku_displacement_incident.webp",
    "verified": true
  },
  "mushoku_ruquag_mercenary_band": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 1/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 655.3,
    "webpKB": 405.9,
    "inkDensityPct": 37.7,
    "goldPct": 0.41,
    "masterSha256": "ca37442f9a6369efb377000cf6b1e29dc8b3d0859d0e14251684c5ba4584a713",
    "webpSha256": "4bc280dc5880549bf8aa2393e94969e7e9c32020397aa4194cf2cd115b96c517",
    "publicPath": "/assets/manga-block1-15/manga_mushoku_ruquag_mercenary_band.webp",
    "verified": true
  },
  "mushoku_magic_university_graduation": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 1/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 562.3,
    "webpKB": 329.2,
    "inkDensityPct": 27.1,
    "goldPct": 0.13,
    "masterSha256": "56b38cb7af11d2729c9b5a37f636f8dcdfdfa44d040b8b60b663a2741de56367",
    "webpSha256": "5975f1989fad15d597c894b86cc03d8b2b3b2f18b7a7dcc1225fcaddb806e2dc",
    "publicPath": "/assets/manga-block1-15/manga_mushoku_magic_university_graduation.webp",
    "verified": true
  },
  "mushoku_biheiril_seventh_power": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 1/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 621.9,
    "webpKB": 358.8,
    "inkDensityPct": 30.2,
    "goldPct": 0.06,
    "masterSha256": "2beacd7f2ac760ef5b0653e576b01f060bf8177a98e9684366267f7f2ddfbc73",
    "webpSha256": "8f8b8f968710d88e3576150ff728fe1974775082bfa485b9f861704877fb0242",
    "publicPath": "/assets/manga-block1-15/manga_mushoku_biheiril_seventh_power.webp",
    "verified": true
  },
  "bleach_ichigo_shinigami_powers": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 2/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 574.9,
    "webpKB": 339.7,
    "inkDensityPct": 49.7,
    "goldPct": 0.24,
    "masterSha256": "f71eb16ca8fbee96303b7df3308da7561b2c59ea048e5502c8fe09c323fe2815",
    "webpSha256": "a07af4146f6621925f165f9b868fc4a2256138fd26b3868e083b381f115b65d5",
    "publicPath": "/assets/manga-block1-15/manga_bleach_ichigo_shinigami_powers.webp",
    "verified": true
  },
  "bleach_rescue_rukia": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 2/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 569.1,
    "webpKB": 321.3,
    "inkDensityPct": 37.7,
    "goldPct": 0.2,
    "masterSha256": "311a1e960ad68b1046198af4d24adb650a2fd61126415ac507bbc881b91f8ef3",
    "webpSha256": "82339a13d3acb57dfab05ca655f3c2470e528832cf61da41e49f58ca54eafa3f",
    "publicPath": "/assets/manga-block1-15/manga_bleach_rescue_rukia.webp",
    "verified": true
  },
  "bleach_aizen_defeat": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 2/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 523.2,
    "webpKB": 267.4,
    "inkDensityPct": 44.5,
    "goldPct": 0.57,
    "masterSha256": "5537e9ccbeb4ad73d584e5a1005bdb29580f04dfb5ebfe1ec12bf3567243edca",
    "webpSha256": "04c95b607d9dbd2d1705839a0a11a2eece69536b3d68d3b2a6f9cfa99392d312",
    "publicPath": "/assets/manga-block1-15/manga_bleach_aizen_defeat.webp",
    "verified": true
  },
  "bleach_fullbring_restored": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 2/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 606.7,
    "webpKB": 363.3,
    "inkDensityPct": 53.8,
    "goldPct": 0.35,
    "masterSha256": "ddd4bb883e32c7fea4b610b6ef9701b9773ed6d57b42efda1d0eabdb49a3feac",
    "webpSha256": "675890446d96d581601bea994df4d6debc893790b8d7dbdc4131e7489b5cd2ba",
    "publicPath": "/assets/manga-block1-15/manga_bleach_fullbring_restored.webp",
    "verified": true
  },
  "bleach_wandenreich_invasion": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 2/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 626.4,
    "webpKB": 361.7,
    "inkDensityPct": 44.5,
    "goldPct": 0.44,
    "masterSha256": "ff167eb719f73c2422fe60cc2c74d1a6acefac197b2fce6f43f201ab3f9b2741",
    "webpSha256": "743fcb68d2b0b39f92eb145906048c8ea977773419be7fe2cb1c25dbe2ee9782",
    "publicPath": "/assets/manga-block1-15/manga_bleach_wandenreich_invasion.webp",
    "verified": true
  },
  "black_clover_five_leaf_grimoire": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 3/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 583.2,
    "webpKB": 322.3,
    "inkDensityPct": 41,
    "goldPct": 0.07,
    "masterSha256": "d134ab2f7b287d41a62fb3385597eb35ab9313efd1867d46e7777762358ee539",
    "webpSha256": "eeafe1a6098f3e6858ccdd2671ae32390dfe7edcdd90c0a0d3613a25e5692ea9",
    "publicPath": "/assets/manga-block1-15/manga_black_clover_five_leaf_grimoire.webp",
    "verified": true
  },
  "black_clover_joins_black_bulls": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 3/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 570.5,
    "webpKB": 299.7,
    "inkDensityPct": 34.2,
    "goldPct": 0.41,
    "masterSha256": "a5e58b95f5be2ab268a07534b4302c63facc6fba29b528094ba7d8b196403d41",
    "webpSha256": "5bb1abe8bf1df437f8aca23feaacc92641ba55fd6ebaf0219984a0fa91d2ecff",
    "publicPath": "/assets/manga-block1-15/manga_black_clover_joins_black_bulls.webp",
    "verified": true
  },
  "black_clover_dungeon_mars_defeat": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 3/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 676.3,
    "webpKB": 398.2,
    "inkDensityPct": 31.9,
    "goldPct": 0.21,
    "masterSha256": "282dbce5f437d40874b8e82b711061d7f4dc2756fc61716af408d3f0e7f95b01",
    "webpSha256": "551261c98d19ede8de08cbde08852ff208904edc526936dc3b621ec300b966b3",
    "publicPath": "/assets/manga-block1-15/manga_black_clover_dungeon_mars_defeat.webp",
    "verified": true
  },
  "black_clover_royal_knights_selection": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 3/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 596.3,
    "webpKB": 328.1,
    "inkDensityPct": 27.3,
    "goldPct": 1.37,
    "masterSha256": "1d99fe68920395ea531c9db09fed52c1be754660ce6d77cd01966df57c7aac50",
    "webpSha256": "849488822138f3ef765010734eeca249ec4881e0120a13bfe8f35a1cf7a22ed6",
    "publicPath": "/assets/manga-block1-15/manga_black_clover_royal_knights_selection.webp",
    "verified": true
  },
  "black_clover_elf_reincarnation_crisis": {
    "collection": "Bloque1_15",
    "batch": "Bloque 1.0 · Tanda 3/3",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 590.8,
    "webpKB": 337.6,
    "inkDensityPct": 30.8,
    "goldPct": 0.1,
    "masterSha256": "ac84cf14dcaa8768c47d7cfa4d1ec9f91bbfba8acc0f2b6abbe314f4716355c8",
    "webpSha256": "502adcfd909c70fddc685b7b5fb063b6863df63285d559069459c9671aca435f",
    "publicPath": "/assets/manga-block1-15/manga_black_clover_elf_reincarnation_crisis.webp",
    "verified": true
  },
  "op_void_century_begins": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 1/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 470,
    "webpKB": 231,
    "inkDensityPct": 47.1,
    "goldPct": 0.19,
    "masterSha256": "9ca450d64e8ea51f3ebefa6503c2f60d8bd69875ce8a573fa0cd5a83f37a4046",
    "webpSha256": "cc131608df9a859ae86a787d82aad209741b5cf49632d4f851c49b8a28ab45ca",
    "publicPath": "/assets/manga-temporal-25/manga_op_void_century_begins.webp",
    "verified": true
  },
  "db_saiyans_defeat_tsufuru": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 1/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 595.1,
    "webpKB": 335.2,
    "inkDensityPct": 55.2,
    "goldPct": 0.35,
    "masterSha256": "2d87cbacdd60dedd80ce8d1735c6b999575148f585e573279d13efa4696a3b39",
    "webpSha256": "c5e7d6a051c418fb30abae66d406dbd0e6e90a74235b67a2b29f19ba1f525736",
    "publicPath": "/assets/manga-temporal-25/manga_db_saiyans_defeat_tsufuru.webp",
    "verified": true
  },
  "db_planet_vegeta_destroyed": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 1/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 410.4,
    "webpKB": 207.4,
    "inkDensityPct": 69,
    "goldPct": 0.66,
    "masterSha256": "bc78aae0b5ae8a2d39778075e7845ad3b0a3c596f0cd325a29d098b271092562",
    "webpSha256": "3cce77c6cc7182f16c5d333ada3dbaf4eecea7c8cb197451fb02e77ff65af173",
    "publicPath": "/assets/manga-temporal-25/manga_db_planet_vegeta_destroyed.webp",
    "verified": true
  },
  "mt_laplace_unifies_demon_tribes": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 1/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 580.4,
    "webpKB": 330.5,
    "inkDensityPct": 42.8,
    "goldPct": 0.04,
    "masterSha256": "cf21a63afe05548e6de6a688a377380046c3832de35ac05e0e305478e56e48ad",
    "webpSha256": "f1ceb120dd6608f0ca993ea61526b2947ad9d062f1fa159993a91b710a3e31ee",
    "publicPath": "/assets/manga-temporal-25/manga_mt_laplace_unifies_demon_tribes.webp",
    "verified": true
  },
  "mt_laplace_central_continent_campaign": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 1/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 706.3,
    "webpKB": 426.4,
    "inkDensityPct": 41.9,
    "goldPct": 1.98,
    "masterSha256": "424ab93d9c2b7dbffeb443879d0d939f3b371c84a3f77d52499912c3ab19d81d",
    "webpSha256": "be5ba19f0419c6c25e530a355c16eb5f7eeee9a35b204bbe462954ce10ef6ae5",
    "publicPath": "/assets/manga-temporal-25/manga_mt_laplace_central_continent_campaign.webp",
    "verified": true
  },
  "mt_seven_heroes_defeat_laplace": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 1/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 623.7,
    "webpKB": 342.4,
    "inkDensityPct": 41.7,
    "goldPct": 0.23,
    "masterSha256": "1edbb839a341ddfd1ccdfe28615e5b2191d6d7faeade9d5e21eae9a6af45462a",
    "webpSha256": "856552cec8b3c5df0e1d351cde1c01b2b4c02c051987df26df2c81bcc6321f76",
    "publicPath": "/assets/manga-temporal-25/manga_mt_seven_heroes_defeat_laplace.webp",
    "verified": true
  },
  "bleach_original_gotei_defeats_quincy": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 1/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 509.3,
    "webpKB": 244.3,
    "inkDensityPct": 44.7,
    "goldPct": 0.64,
    "masterSha256": "060ddf14175d703032203e4a2f3c3b5010da20d7acab1c45d7a706d4befdceee",
    "webpSha256": "00486d815041f5accfb4ffc0aad78435ac2d667e9cd9f184a9f2c95a744f6071",
    "publicPath": "/assets/manga-temporal-25/manga_bleach_original_gotei_defeats_quincy.webp",
    "verified": true
  },
  "bleach_urahara_becomes_captain": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 2/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 548.4,
    "webpKB": 301.4,
    "inkDensityPct": 49.4,
    "goldPct": 0.33,
    "masterSha256": "676b9d8d7f0ba6043f3737a3fb720b5de008bd0f5bfd2e4136ce7f669d11de60",
    "webpSha256": "894cbe6d7f7105e3fafa4bdd409e8acf14619260d52c73c9e866f5e5d0b26a12",
    "publicPath": "/assets/manga-temporal-25/manga_bleach_urahara_becomes_captain.webp",
    "verified": true
  },
  "bleach_visored_incident": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 2/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 440.7,
    "webpKB": 187.6,
    "inkDensityPct": 75,
    "goldPct": 0.1,
    "masterSha256": "3d96f7d9c29dc5f6be7d31aeeabd84b749842c14e8a855761e426cc50aa56abd",
    "webpSha256": "e3645ea9cd6b7a5d14d7a491ed9115b2f0ea91ff89d9e8bab4e8df6055d1e669",
    "publicPath": "/assets/manga-temporal-25/manga_bleach_visored_incident.webp",
    "verified": true
  },
  "black_clover_elf_massacre": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 2/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 717.5,
    "webpKB": 425.2,
    "inkDensityPct": 60.7,
    "goldPct": 0.33,
    "masterSha256": "574867565938dcf2bb7020f5490be7ff25a2b95eaa552b052439c21a99b81ca7",
    "webpSha256": "5ea875713d2b3301c67266cdaf761db35a3daae9977f4b7f22061ece7a1d7378",
    "publicPath": "/assets/manga-temporal-25/manga_black_clover_elf_massacre.webp",
    "verified": true
  },
  "black_clover_first_wizard_king": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 2/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 434.8,
    "webpKB": 189.1,
    "inkDensityPct": 68.2,
    "goldPct": 0.28,
    "masterSha256": "e45023ee97e11738a48644fbbf40c32738005c1c97621b1ab25d6ca8d0bd5e9b",
    "webpSha256": "a5df6bda27766087536825cb71989dcc788cc8659660e67fa95e13066d2e13db",
    "publicPath": "/assets/manga-temporal-25/manga_black_clover_first_wizard_king.webp",
    "verified": true
  },
  "demon_slayer_muzan_first_demon": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 2/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 540.4,
    "webpKB": 298.7,
    "inkDensityPct": 62.5,
    "goldPct": 0.04,
    "masterSha256": "1a8349b737fa822767eb1bf9bc42896b1beee92dfddf19e7119876951f64641a",
    "webpSha256": "34cc0cd2e52e90b694220427fd178dddbf6eeb14ca138c1421da9e9906319f0c",
    "publicPath": "/assets/manga-temporal-25/manga_demon_slayer_muzan_first_demon.webp",
    "verified": true
  },
  "jjk_sukuna_heian_era": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 2/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 603.9,
    "webpKB": 324.9,
    "inkDensityPct": 50.5,
    "goldPct": 0.27,
    "masterSha256": "5eaa133936803995499cef587d7949e38a0073542fa9ab862b33c1ba98dc48eb",
    "webpSha256": "8e7e76c3bac89903e79b3956d06626feea1cdf42f22dbf8bc59a3bc125e852ec",
    "publicPath": "/assets/manga-temporal-25/manga_jjk_sukuna_heian_era.webp",
    "verified": true
  },
  "fma_xerxes_fall": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 3/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 561.7,
    "webpKB": 296.5,
    "inkDensityPct": 48.1,
    "goldPct": 1.98,
    "masterSha256": "7a19a958cc535c272e659d7172f3bccae34919144d5a3350bdff01ebee090ae9",
    "webpSha256": "192f0fb9d8e2bbf04a1dc05b0399002c35293eeb42a200ec4056dd3e9e0e522c",
    "publicPath": "/assets/manga-temporal-25/manga_fma_xerxes_fall.webp",
    "verified": true
  },
  "aot_ymir_origin_of_titans": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 3/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 577.6,
    "webpKB": 328,
    "inkDensityPct": 73.1,
    "goldPct": 0.07,
    "masterSha256": "1afb9f54be25fed2dd83b59dd9870b4bfb953fe9374cc8f6e03cc4f0fc5a8dab",
    "webpSha256": "ca8bd0cfc2605eafc92317503639546dd8ed45f0f98c7f4a52ff4e7534dcaecc",
    "publicPath": "/assets/manga-temporal-25/manga_aot_ymir_origin_of_titans.webp",
    "verified": true
  },
  "fairy_tail_400_year_plan_begins": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 3/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 563.4,
    "webpKB": 297.9,
    "inkDensityPct": 40.3,
    "goldPct": 0.01,
    "masterSha256": "3f88621bbc933d82c685dd0ef4f3fe8a3a80f0bcff97a2cf30161e812194afe6",
    "webpSha256": "8ed829225d1bf4dfd33af5db50e1f88bc771530e87056e768a1e69484806eb52",
    "publicPath": "/assets/manga-temporal-25/manga_fairy_tail_400_year_plan_begins.webp",
    "verified": true
  },
  "baccano_advenna_avis_voyage": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 3/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 628,
    "webpKB": 359,
    "inkDensityPct": 54.6,
    "goldPct": 0.45,
    "masterSha256": "5e72c86db515113c8af60cf99311445e56c844a6bc5f93cd766f091d0f2a98b9",
    "webpSha256": "875f57a3577e1260045971b6199cc972af056cdb5bb95c296a1235a38df72d0a",
    "publicPath": "/assets/manga-temporal-25/manga_baccano_advenna_avis_voyage.webp",
    "verified": true
  },
  "hellsing_warsaw_operation": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 3/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 513.4,
    "webpKB": 244.7,
    "inkDensityPct": 63.2,
    "goldPct": 0.21,
    "masterSha256": "2648528ed2344d05f122d56a3ddf6805d071882424b8ae0b86a1fd0c22280f1b",
    "webpSha256": "c0b464e04014ac20f5709d8c895f2a7648813489a07c70eb54a6e96001f95612",
    "publicPath": "/assets/manga-temporal-25/manga_hellsing_warsaw_operation.webp",
    "verified": true
  },
  "cyberpunk_fourth_corporate_war": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 3/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 591.2,
    "webpKB": 318.9,
    "inkDensityPct": 59.5,
    "goldPct": 0.79,
    "masterSha256": "471035f9335915a71c32c4d84e2279a2481555534804e2179b42b74e6b0cb67d",
    "webpSha256": "6b2879377289bf27764c9c959558713f9490686d1e28109c2bc94ebffa38fe8a",
    "publicPath": "/assets/manga-temporal-25/manga_cyberpunk_fourth_corporate_war.webp",
    "verified": true
  },
  "cyberpunk_arasaka_tower_destroyed": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 4/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 603.1,
    "webpKB": 336.9,
    "inkDensityPct": 60.5,
    "goldPct": 0.45,
    "masterSha256": "2df66202881565f6be04496c1c23b4ec17008b8a2687661ddcd8f22446a57811",
    "webpSha256": "019718d7dc1d793b86696a8b3f7e1018672434d1c1cd3d7b114cc3a55881091a",
    "publicPath": "/assets/manga-temporal-25/manga_cyberpunk_arasaka_tower_destroyed.webp",
    "verified": true
  },
  "mahouka_third_world_war_begins": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 4/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 535.4,
    "webpKB": 294,
    "inkDensityPct": 43.2,
    "goldPct": 0.07,
    "masterSha256": "00c0c34fbe1435fa9dc516109367fc3086c4a9dd22bfef6bd2ea7499a20ae4ff",
    "webpSha256": "13bd0122ea68b6951e0dd33a12fae355c21691252f829306016530cd2a680d6d",
    "publicPath": "/assets/manga-temporal-25/manga_mahouka_third_world_war_begins.webp",
    "verified": true
  },
  "mahouka_international_magic_association": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 4/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 577.2,
    "webpKB": 322.8,
    "inkDensityPct": 49.3,
    "goldPct": 0.41,
    "masterSha256": "7e87a01147176a89473cb1cf779005a6e72e9f148b1c7eff05c6f1885bb02f30",
    "webpSha256": "38b1ddc29408d35e97dc6993d8a0dfb5e89565c8ebbf9b6ef2aef1ae7b3d7aca",
    "publicPath": "/assets/manga-temporal-25/manga_mahouka_international_magic_association.webp",
    "verified": true
  },
  "mahouka_great_han_collapse": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 4/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 608.7,
    "webpKB": 339.3,
    "inkDensityPct": 41.8,
    "goldPct": 0.3,
    "masterSha256": "d59a4af4e4becf0b0587f7ca2f4f5c800921f55f7a7dce7d6ac255fbd23ec7e1",
    "webpSha256": "4ed4efc97f05bde66e711dc6fe95fa91b9e84ef3defdfc23b8a77652bca82df0",
    "publicPath": "/assets/manga-temporal-25/manga_mahouka_great_han_collapse.webp",
    "verified": true
  },
  "mahouka_third_world_war_ends": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 4/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 569.7,
    "webpKB": 317.1,
    "inkDensityPct": 44.8,
    "goldPct": 0.46,
    "masterSha256": "b8a0d47787f69d3e7fd8f0a199c5c079dcdb23093ed79cd705d28522bacf1d7f",
    "webpSha256": "92799ccf556064c3bb074cf26b72ede59b4e573072bc80dfa97ff7521dba1185",
    "publicPath": "/assets/manga-temporal-25/manga_mahouka_third_world_war_ends.webp",
    "verified": true
  },
  "sao_yuna_first_live": {
    "collection": "Temporal25",
    "batch": "Temporal 25 · Tanda 4/4",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 540.4,
    "webpKB": 307.9,
    "inkDensityPct": 36.9,
    "goldPct": 0.48,
    "masterSha256": "6e9f3613cd7d67730398000f44da2a1a9b0a083d86ce3323c3c4feefe1cd4062",
    "webpSha256": "3e5b6a3d6837936ca08d403c79c652f34b48b098eda7fa804bfca5ff502ffac5",
    "publicPath": "/assets/manga-temporal-25/manga_sao_yuna_first_live.webp",
    "verified": true
  },
  "fairy_tail_guild_founded": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 1/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 510.7,
    "webpKB": 265.9,
    "inkDensityPct": 27.3,
    "goldPct": 0.62,
    "masterSha256": "1716ff023bf64b1c47a07f0ec58a22883566784caf0c029889de1ba5543ff361",
    "webpSha256": "0a18426c5e312185e03900a72dc4c2d5b63586c6572001b05b298fd04d720c03",
    "publicPath": "/assets/manga-historical-12/manga_fairy_tail_guild_founded.webp",
    "verified": true
  },
  "fairy_tail_trade_war_ends": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 1/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 669.4,
    "webpKB": 410.1,
    "inkDensityPct": 48,
    "goldPct": 0.17,
    "masterSha256": "b8bb1d31871d3712de4e0528c4808a5ec201e5867ecd021b5ed072989af73ad7",
    "webpSha256": "ef466186946660bf13a7ef8b65dcd90c395ead7c4dc0fc71bcebafff9701abb2",
    "publicPath": "/assets/manga-historical-12/manga_fairy_tail_trade_war_ends.webp",
    "verified": true
  },
  "aot_karl_fritz_walls": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 1/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 533.2,
    "webpKB": 286.7,
    "inkDensityPct": 29.4,
    "goldPct": 0.01,
    "masterSha256": "4dc076f37cc39bba24a82cf6aade27a22c665aaf2d0758b6ac833edb85b1f10b",
    "webpSha256": "81abe97c5ef9a6a331ea5c3c2d2df22d331b21b15bf2ffd971845a13780ef201",
    "publicPath": "/assets/manga-historical-12/manga_aot_karl_fritz_walls.webp",
    "verified": true
  },
  "vinland_erik_red_greenland": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 1/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 680.5,
    "webpKB": 429.2,
    "inkDensityPct": 44.9,
    "goldPct": 0.06,
    "masterSha256": "8b9ddaa7bd4a1329acf71986424c41750175605fb005852ccbb94d7a3c720a22",
    "webpSha256": "415e333fbe09910bd4e3cbcc3fe62d91724855b6730c067ecff7f7d3286e8627",
    "publicPath": "/assets/manga-historical-12/manga_vinland_erik_red_greenland.webp",
    "verified": true
  },
  "vinland_leif_erikson_vinland": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 1/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 654.4,
    "webpKB": 405.6,
    "inkDensityPct": 45.6,
    "goldPct": 0.53,
    "masterSha256": "766af5282b7153096ca2f849fc03d0c0c928526c134632fa44f11e114bc4490d",
    "webpSha256": "fa8702d9461391bcbc4d097b456a0002a4cb371688a5220e976f346e5c089d4e",
    "publicPath": "/assets/manga-historical-12/manga_vinland_leif_erikson_vinland.webp",
    "verified": true
  },
  "inuyasha_naraku_separates_kikyo": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 1/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 558.6,
    "webpKB": 299.6,
    "inkDensityPct": 51.6,
    "goldPct": 0.04,
    "masterSha256": "db9e9ad44e61671abfb705c74afa643a9781b0ae0fbc50795a2937c8a6fa1524",
    "webpSha256": "6b742125d258697d99857aecf850336f8f3c8e1de5501f685bd8dd70d10a57d8",
    "publicPath": "/assets/manga-historical-12/manga_inuyasha_naraku_separates_kikyo.webp",
    "verified": true
  },
  "vagabond_musashi_kojiro_duel": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 2/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 563.2,
    "webpKB": 316.8,
    "inkDensityPct": 34.4,
    "goldPct": 0.14,
    "masterSha256": "accc36d1abb05e4f07dd5b58755090f7515609adad420f101377188235005f09",
    "webpSha256": "4c96767d6f95d9439df0b377b3073fb662f5e8ae0c82de8f49927285a78c9304",
    "publicPath": "/assets/manga-historical-12/manga_vagabond_musashi_kojiro_duel.webp",
    "verified": true
  },
  "vagabond_five_rings_completed": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 2/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 645.2,
    "webpKB": 382.3,
    "inkDensityPct": 47,
    "goldPct": 0,
    "masterSha256": "dc6cbb10a003e85ad06b1b15c5f378b68f115f350bdcc0e78213095c92b1fc76",
    "webpSha256": "c3405753760dd13819d83dead8128a933f1f2540252dd0ad0faa95d4c153dc74",
    "publicPath": "/assets/manga-historical-12/manga_vagabond_five_rings_completed.webp",
    "verified": true
  },
  "20th_century_boys_osaka_expo": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 2/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 606.6,
    "webpKB": 358.5,
    "inkDensityPct": 29.1,
    "goldPct": 0.42,
    "masterSha256": "bb9ec989dc2d718f1301f2cab2dc5986456961e3d86e608fb765e2157de69883",
    "webpSha256": "394dbf647bddd62fa8dd5e6af560258d8604b053b296274ed178409c11197a4c",
    "publicPath": "/assets/manga-historical-12/manga_20th_century_boys_osaka_expo.webp",
    "verified": true
  },
  "tokyo_revengers_toman_founded": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 2/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 542.1,
    "webpKB": 289.8,
    "inkDensityPct": 63.6,
    "goldPct": 0.4,
    "masterSha256": "4c65f06a62e6f055a6ff0f0355804fc118f69e7a9c6088a8f82a9d9202054b13",
    "webpSha256": "c5405cb7933231601dd3d8413122ff15038ec070cf0c72a3fce2b2e269b7f7e2",
    "publicPath": "/assets/manga-historical-12/manga_tokyo_revengers_toman_founded.webp",
    "verified": true
  },
  "evangelion_fuyutsuki_joins_gehirn": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 2/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 621.2,
    "webpKB": 364.4,
    "inkDensityPct": 51.7,
    "goldPct": 0.26,
    "masterSha256": "89a531670fd9d698b3955b6a7642612521a4ec7e5afc3d3740cfc1f78d2ec694",
    "webpSha256": "0a973d424cae6290742a35592b697aa3ae4248145bf8951edbe196876300cc64",
    "publicPath": "/assets/manga-historical-12/manga_evangelion_fuyutsuki_joins_gehirn.webp",
    "verified": true
  },
  "evangelion_yui_unit01_contact": {
    "collection": "Historical12",
    "batch": "Histórica 12 · Tanda 2/2",
    "score": "5,00/5",
    "dims": "1200x900 sRGB",
    "webpDims": "1200x900",
    "masterKB": 568.2,
    "webpKB": 322.2,
    "inkDensityPct": 53.6,
    "goldPct": 0.24,
    "masterSha256": "22c4c680ada63857722a7de802f56107e699192e8d70cd6ff283844f65f1af83",
    "webpSha256": "3d3329cd59196c50ecfda9889a22f52213eb7e8dcd85dff5e83abca966e544b7",
    "publicPath": "/assets/manga-historical-12/manga_evangelion_yui_unit01_contact.webp",
    "verified": true
  }
};

export function getCandidate152ArtMeta(
  cardId: string,
  illustrationId?: string
): MangaCandidate152ArtMeta | undefined {
  const base = MANGA_ART_MANIFEST_BY_ID[cardId];
  if (base) {
    return {
      collection: 'Base72',
      batch: base.batch,
      score: base.score,
      dims: base.dims,
      webpDims: base.webpDims,
      masterKB: base.masterKB,
      webpKB: base.webpKB,
      inkDensityPct: base.inkDensityPct,
      goldPct: base.goldPct,
      masterSha256: base.masterSha256,
      webpSha256: base.webpSha256,
      publicPath: `/assets/manga-cards/${illustrationId ?? cardId}.webp`,
      isFinalBatch7: base.isFinalBatch7,
      verified: base.verified,
    };
  }
  const exp28 = MANGA_EXPANSION_28_MANIFEST_BY_ID[cardId];
  if (exp28) {
    return {
      collection: 'Expansión28',
      batch: exp28.batch,
      score: exp28.score,
      dims: exp28.dims,
      webpDims: exp28.webpDims,
      masterKB: exp28.masterKB,
      webpKB: exp28.webpKB,
      inkDensityPct: exp28.inkDensityPct,
      goldPct: exp28.goldPct,
      masterSha256: exp28.masterSha256,
      webpSha256: exp28.webpSha256,
      publicPath: `/assets/manga-expansion-candidate/${illustrationId ?? cardId}.webp`,
      verified: exp28.verified,
    };
  }
  return MANGA_NEW_52_ART_MANIFEST_BY_ID[cardId];
}

export const MANGA_CANDIDATE_152_AUDIT_CARDS: readonly MangaCandidate152AuditCard[] = Object.freeze([
  ...MANGA_GREGORIAN_PACK.cards.map((card) => ({
    ...card,
    collection: 'Base72' as const,
    activeInGame: true,
    publicArtworkPath: `/assets/manga-cards/${card.illustrationId}.webp`,
  })),
  ...MANGA_EXPANSION_28_VERIFIED_RECORDS.map((card) => ({
    ...card,
    collection: 'Expansión28' as const,
    activeInGame: false,
    publicArtworkPath: `/assets/manga-expansion-candidate/${card.illustrationId}.webp`,
  })),
  ...MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.map((card) => ({
    ...card,
    collection: 'Bloque1_15' as const,
    activeInGame: false,
    publicArtworkPath: `/assets/manga-block1-15/${card.illustrationId}.webp`,
  })),
  ...MANGA_TEMPORAL_EXPANSION_25_RECORDS.map((card) => ({
    ...card,
    collection: 'Temporal25' as const,
    activeInGame: false,
    publicArtworkPath: `/assets/manga-temporal-25/${card.illustrationId}.webp`,
  })),
  ...MANGA_HISTORICAL_EXPANSION_12_RECORDS.map((card) => ({
    ...card,
    collection: 'Historical12' as const,
    activeInGame: false,
    publicArtworkPath: `/assets/manga-historical-12/${card.illustrationId}.webp`,
  })),
]);

export const MANGA_CANDIDATE_152_AUDIT_SUMMARY = Object.freeze({
  totalDatedIllustratedCards: MANGA_CANDIDATE_152_AUDIT_CARDS.length,
  activeGameCards: MANGA_GREGORIAN_PACK.cards.length,
  excludedPendingSoloLevelingCount: 3,
  countsByCollection: Object.freeze({
    Base72: MANGA_GREGORIAN_PACK.cards.length,
    'Expansión28': MANGA_EXPANSION_28_VERIFIED_RECORDS.length,
    Bloque1_15: MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.length,
    Temporal25: MANGA_TEMPORAL_EXPANSION_25_RECORDS.length,
    Historical12: MANGA_HISTORICAL_EXPANSION_12_RECORDS.length,
  }),
});
