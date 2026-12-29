/**
 * Isolated visual asset registry for CRONOCOMIC MANGA v1.2.0 (72 approved WebP q85 illustrations).
 * Completely decoupled from CRONOCOMIC 4.0 Classic assets (src/assets/images + public/assets/cards)
 * and free of any server-only chronological metadata (years, dates, or continuity notes).
 */

export interface MangaArtAssetSpec {
  readonly src: string;
  readonly imgClass: string;
}

export const MANGA_ART_PUBLIC_BASE_PATH = '/assets/manga-cards' as const;

export const MANGA_ART_ASSETS: Readonly<Record<string, MangaArtAssetSpec>> = Object.freeze({
  manga_porco_rosso_adriatico: Object.freeze({ src: '/assets/manga-cards/manga_porco_rosso_adriatico.webp', imgClass: 'object-cover object-center' }),
  manga_only_yesterday_recuerdos: Object.freeze({ src: '/assets/manga-cards/manga_only_yesterday_recuerdos.webp', imgClass: 'object-cover object-center' }),
  manga_digimon_mundo_digital: Object.freeze({ src: '/assets/manga-cards/manga_digimon_mundo_digital.webp', imgClass: 'object-cover object-center' }),
  manga_nana_tren_tokio: Object.freeze({ src: '/assets/manga-cards/manga_nana_tren_tokio.webp', imgClass: 'object-cover object-center' }),
  manga_gundam_00_celestial_being: Object.freeze({ src: '/assets/manga-cards/manga_gundam_00_celestial_being.webp', imgClass: 'object-cover object-center' }),
  manga_harlock_arcadia_mazone: Object.freeze({ src: '/assets/manga-cards/manga_harlock_arcadia_mazone.webp', imgClass: 'object-cover object-center' }),
  manga_kingdom_inicio_campana: Object.freeze({ src: '/assets/manga-cards/manga_kingdom_inicio_campana.webp', imgClass: 'object-cover object-center' }),
  manga_kingdom_coalicion_kankoku: Object.freeze({ src: '/assets/manga-cards/manga_kingdom_coalicion_kankoku.webp', imgClass: 'object-cover object-center' }),
  manga_thermae_romae_termas: Object.freeze({ src: '/assets/manga-cards/manga_thermae_romae_termas.webp', imgClass: 'object-cover object-center' }),
  manga_vinland_muerte_thors: Object.freeze({ src: '/assets/manga-cards/manga_vinland_muerte_thors.webp', imgClass: 'object-cover object-center' }),
  manga_vinland_invasion_inglaterra: Object.freeze({ src: '/assets/manga-cards/manga_vinland_invasion_inglaterra.webp', imgClass: 'object-cover object-center' }),
  manga_vinland_canuto_rey: Object.freeze({ src: '/assets/manga-cards/manga_vinland_canuto_rey.webp', imgClass: 'object-cover object-center' }),
  manga_elusive_samurai_kamakura: Object.freeze({ src: '/assets/manga-cards/manga_elusive_samurai_kamakura.webp', imgClass: 'object-cover object-center' }),
  manga_vagabond_sekigahara: Object.freeze({ src: '/assets/manga-cards/manga_vagabond_sekigahara.webp', imgClass: 'object-cover object-center' }),
  manga_vagabond_yoshioka: Object.freeze({ src: '/assets/manga-cards/manga_vagabond_yoshioka.webp', imgClass: 'object-cover object-center' }),
  manga_rosa_versalles_bastilla: Object.freeze({ src: '/assets/manga-cards/manga_rosa_versalles_bastilla.webp', imgClass: 'object-cover object-center' }),
  manga_kenshin_toba_fushimi: Object.freeze({ src: '/assets/manga-cards/manga_kenshin_toba_fushimi.webp', imgClass: 'object-cover object-center' }),
  manga_kenshin_dojo_kamiya: Object.freeze({ src: '/assets/manga-cards/manga_kenshin_dojo_kamiya.webp', imgClass: 'object-cover object-center' }),
  manga_black_butler_londres: Object.freeze({ src: '/assets/manga-cards/manga_black_butler_londres.webp', imgClass: 'object-cover object-center' }),
  manga_jojo_phantom_blood: Object.freeze({ src: '/assets/manga-cards/manga_jojo_phantom_blood.webp', imgClass: 'object-cover object-center' }),
  manga_nadia_exposicion_paris: Object.freeze({ src: '/assets/manga-cards/manga_nadia_exposicion_paris.webp', imgClass: 'object-cover object-center' }),
  manga_moriarty_duelo_londres: Object.freeze({ src: '/assets/manga-cards/manga_moriarty_duelo_londres.webp', imgClass: 'object-cover object-center' }),
  manga_golden_kamuy_hokkaido: Object.freeze({ src: '/assets/manga-cards/manga_golden_kamuy_hokkaido.webp', imgClass: 'object-cover object-center' }),
  manga_viento_terremoto_kanto: Object.freeze({ src: '/assets/manga-cards/manga_viento_terremoto_kanto.webp', imgClass: 'object-cover object-center' }),
  manga_baccano_flying_pussyfoot: Object.freeze({ src: '/assets/manga-cards/manga_baccano_flying_pussyfoot.webp', imgClass: 'object-cover object-center' }),
  manga_jojo_battle_tendency: Object.freeze({ src: '/assets/manga-cards/manga_jojo_battle_tendency.webp', imgClass: 'object-cover object-center' }),
  manga_jojo_stardust_crusaders: Object.freeze({ src: '/assets/manga-cards/manga_jojo_stardust_crusaders.webp', imgClass: 'object-cover object-center' }),
  manga_jojo_stone_ocean: Object.freeze({ src: '/assets/manga-cards/manga_jojo_stone_ocean.webp', imgClass: 'object-cover object-center' }),
  manga_rincon_mundo_kure: Object.freeze({ src: '/assets/manga-cards/manga_rincon_mundo_kure.webp', imgClass: 'object-cover object-center' }),
  manga_barefoot_gen_hiroshima: Object.freeze({ src: '/assets/manga-cards/manga_barefoot_gen_hiroshima.webp', imgClass: 'object-cover object-center' }),
  manga_luciernagas_kobe: Object.freeze({ src: '/assets/manga-cards/manga_luciernagas_kobe.webp', imgClass: 'object-cover object-center' }),
  manga_rainbow_shonan: Object.freeze({ src: '/assets/manga-cards/manga_rainbow_shonan.webp', imgClass: 'object-cover object-center' }),
  manga_poppy_hill_yokohama: Object.freeze({ src: '/assets/manga-cards/manga_poppy_hill_yokohama.webp', imgClass: 'object-cover object-center' }),
  manga_20cb_libro_profecias: Object.freeze({ src: '/assets/manga-cards/manga_20cb_libro_profecias.webp', imgClass: 'object-cover object-center' }),
  manga_akira_destruccion_tokio: Object.freeze({ src: '/assets/manga-cards/manga_akira_destruccion_tokio.webp', imgClass: 'object-cover object-center' }),
  manga_csm_demonio_pistola: Object.freeze({ src: '/assets/manga-cards/manga_csm_demonio_pistola.webp', imgClass: 'object-cover object-center' }),
  manga_20cb_nochevieja_sangrienta: Object.freeze({ src: '/assets/manga-cards/manga_20cb_nochevieja_sangrienta.webp', imgClass: 'object-cover object-center' }),
  manga_20cb_regreso_kenji: Object.freeze({ src: '/assets/manga-cards/manga_20cb_regreso_kenji.webp', imgClass: 'object-cover object-center' }),
  manga_akira_neo_tokio: Object.freeze({ src: '/assets/manga-cards/manga_akira_neo_tokio.webp', imgClass: 'object-cover object-center' }),
  manga_banana_fish_ny: Object.freeze({ src: '/assets/manga-cards/manga_banana_fish_ny.webp', imgClass: 'object-cover object-center' }),
  manga_monster_operacion_johan: Object.freeze({ src: '/assets/manga-cards/manga_monster_operacion_johan.webp', imgClass: 'object-cover object-center' }),
  manga_erased_hokkaido_infancia: Object.freeze({ src: '/assets/manga-cards/manga_erased_hokkaido_infancia.webp', imgClass: 'object-cover object-center' }),
  manga_fate_zero_cuarta_guerra: Object.freeze({ src: '/assets/manga-cards/manga_fate_zero_cuarta_guerra.webp', imgClass: 'object-cover object-center' }),
  manga_5cm_estacion_iwafune: Object.freeze({ src: '/assets/manga-cards/manga_5cm_estacion_iwafune.webp', imgClass: 'object-cover object-center' }),
  manga_monster_persecucion_alemania: Object.freeze({ src: '/assets/manga-cards/manga_monster_persecucion_alemania.webp', imgClass: 'object-cover object-center' }),
  manga_csm_denji_pochita: Object.freeze({ src: '/assets/manga-cards/manga_csm_denji_pochita.webp', imgClass: 'object-cover object-center' }),
  manga_macross_caida_ass1: Object.freeze({ src: '/assets/manga-cards/manga_macross_caida_ass1.webp', imgClass: 'object-cover object-center' }),
  manga_eva_segundo_impacto: Object.freeze({ src: '/assets/manga-cards/manga_eva_segundo_impacto.webp', imgClass: 'object-cover object-center' }),
  manga_fate_stay_night_quinta_guerra: Object.freeze({ src: '/assets/manga-cards/manga_fate_stay_night_quinta_guerra.webp', imgClass: 'object-cover object-center' }),
  manga_eva_llegada_shinji: Object.freeze({ src: '/assets/manga-cards/manga_eva_llegada_shinji.webp', imgClass: 'object-cover object-center' }),
  manga_astro_boy_nacimiento: Object.freeze({ src: '/assets/manga-cards/manga_astro_boy_nacimiento.webp', imgClass: 'object-cover object-center' }),
  manga_death_note_cuaderno: Object.freeze({ src: '/assets/manga-cards/manga_death_note_cuaderno.webp', imgClass: 'object-cover object-center' }),
  manga_tokyo_revengers_pasado: Object.freeze({ src: '/assets/manga-cards/manga_tokyo_revengers_pasado.webp', imgClass: 'object-cover object-center' }),
  manga_death_note_almacen_near: Object.freeze({ src: '/assets/manga-cards/manga_death_note_almacen_near.webp', imgClass: 'object-cover object-center' }),
  manga_steins_gate_akihabara: Object.freeze({ src: '/assets/manga-cards/manga_steins_gate_akihabara.webp', imgClass: 'object-cover object-center' }),
  manga_haikyuu_karasuno: Object.freeze({ src: '/assets/manga-cards/manga_haikyuu_karasuno.webp', imgClass: 'object-cover object-center' }),
  manga_your_name_cometa: Object.freeze({ src: '/assets/manga-cards/manga_your_name_cometa.webp', imgClass: 'object-cover object-center' }),
  manga_blue_lock_proyecto: Object.freeze({ src: '/assets/manga-cards/manga_blue_lock_proyecto.webp', imgClass: 'object-cover object-center' }),
  manga_jjk_incidente_shibuya: Object.freeze({ src: '/assets/manga-cards/manga_jjk_incidente_shibuya.webp', imgClass: 'object-cover object-center' }),
  manga_dr_stone_petrificacion: Object.freeze({ src: '/assets/manga-cards/manga_dr_stone_petrificacion.webp', imgClass: 'object-cover object-center' }),
  manga_dr_stone_despertar_senku: Object.freeze({ src: '/assets/manga-cards/manga_dr_stone_despertar_senku.webp', imgClass: 'object-cover object-center' }),
  manga_weathering_tokio: Object.freeze({ src: '/assets/manga-cards/manga_weathering_tokio.webp', imgClass: 'object-cover object-center' }),
  manga_cowboy_bebop_puerta_astral: Object.freeze({ src: '/assets/manga-cards/manga_cowboy_bebop_puerta_astral.webp', imgClass: 'object-cover object-center' }),
  manga_sao_lanzamiento_aincrad: Object.freeze({ src: '/assets/manga-cards/manga_sao_lanzamiento_aincrad.webp', imgClass: 'object-cover object-center' }),
  manga_denno_coil_daikoku: Object.freeze({ src: '/assets/manga-cards/manga_denno_coil_daikoku.webp', imgClass: 'object-cover object-center' }),
  manga_ghost_in_the_shell_titiritero: Object.freeze({ src: '/assets/manga-cards/manga_ghost_in_the_shell_titiritero.webp', imgClass: 'object-cover object-center' }),
  manga_accel_world_brain_burst: Object.freeze({ src: '/assets/manga-cards/manga_accel_world_brain_burst.webp', imgClass: 'object-cover object-center' }),
  manga_cowboy_bebop_tripulacion: Object.freeze({ src: '/assets/manga-cards/manga_cowboy_bebop_tripulacion.webp', imgClass: 'object-cover object-center' }),
  manga_cyberpunk_edgerunners: Object.freeze({ src: '/assets/manga-cards/manga_cyberpunk_edgerunners.webp', imgClass: 'object-cover object-center' }),
  manga_doraemon_nacimiento: Object.freeze({ src: '/assets/manga-cards/manga_doraemon_nacimiento.webp', imgClass: 'object-cover object-center' }),
  manga_psycho_pass_sibyl: Object.freeze({ src: '/assets/manga-cards/manga_psycho_pass_sibyl.webp', imgClass: 'object-cover object-center' }),
  manga_yamato_2199_iskandar: Object.freeze({ src: '/assets/manga-cards/manga_yamato_2199_iskandar.webp', imgClass: 'object-cover object-center' }),
});

export const MANGA_ART_IDS: readonly string[] = Object.freeze(Object.keys(MANGA_ART_ASSETS));

export function getMangaArtAsset(illustrationId: string): MangaArtAssetSpec | null {
  if (!Object.prototype.hasOwnProperty.call(MANGA_ART_ASSETS, illustrationId)) {
    return null;
  }
  return MANGA_ART_ASSETS[illustrationId] ?? null;
}
