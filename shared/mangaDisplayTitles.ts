import type { PublicCard } from './types.ts';

/**
 * Editorial display titles for CRONOCOMIC MANGA cards whose original archival titles
 * exceed the 2-line legibility budget of in-game <ComicCard /> layouts.
 *
 * Rules:
 * - Original `title` fields in the 5 MANGA catalog modules remain 100% untouched.
 * - Only cards that genuinely need a concise in-game editorial title are listed here.
 * - Cards absent from this registry automatically fall back to their original `title`.
 * - CRONOCOMIC Clásico 4.0 is never altered by this registry.
 */
export const MANGA_DISPLAY_TITLES: Readonly<Record<string, string>> = Object.freeze({
  // === Mazo original (72 cartas) ===
  manga_kingdom_inicio_campana: 'Shin se une a Ei Sei en Qin',
  manga_kingdom_coalicion_kankoku: 'Defensa del paso de Kankoku',
  manga_thermae_romae_termas: 'Lucius descubre baños modernos',
  manga_vinland_muerte_thors: 'Emboscada a Thors en Feroe',
  manga_vinland_invasion_inglaterra: 'El rey Svend invade Inglaterra',
  manga_vinland_canuto_rey: 'Canuto sube al trono danés',
  manga_elusive_samurai_kamakura: 'Tokiyuki escapa de Kamakura',
  manga_vagabond_sekigahara: 'Takezo sobrevive a Sekigahara',
  manga_vagabond_yoshioka: 'Musashi contra los Yoshioka',
  manga_rosa_versalles_bastilla: 'Oscar en la toma de la Bastilla',
  manga_kenshin_toba_fushimi: 'Battosai deja la espada',
  manga_kenshin_dojo_kamiya: 'Kenshin llega al dojo Kamiya',
  manga_black_butler_londres: 'Ciel ante Jack el Destripador',
  manga_jojo_phantom_blood: 'Jonathan enfrenta a Dio',
  manga_jojo_battle_tendency: 'Joseph y los Hombres del Pilar',
  manga_jojo_stardust_crusaders: 'Jotaro contra DIO en El Cairo',
  manga_jojo_stone_ocean: 'Jolyne lucha en Green Dolphin',
  manga_nadia_exposicion_paris: 'Jean conoce a Nadia en París',
  manga_moriarty_duelo_londres: 'Duelo de Holmes y Moriarty',
  manga_golden_kamuy_hokkaido: 'El tesoro ainu en Hokkaido',
  manga_viento_terremoto_kanto: 'Jiro y Nahoko en el terremoto',
  manga_porco_rosso_adriatico: 'Marco desafía a Donald Curtis',
  manga_baccano_flying_pussyfoot: 'Secuestro del Flying Pussyfoot',
  manga_rincon_mundo_kure: 'Suzu Urano se muda a Kure',
  manga_luciernagas_kobe: 'Seita y Setsuko luchan en Kobe',
  manga_barefoot_gen_hiroshima: 'Gen sobrevive a Hiroshima',
  manga_rainbow_shonan: 'La celda seis resiste en Shonan',
  manga_poppy_hill_yokohama: 'Defensa del Quartier Latin',
  manga_only_yesterday_recuerdos: 'Viaje de Taeko hacia Yamagata',
  manga_20cb_libro_profecias: 'Kenji y el Libro de Profecías',
  manga_20cb_nochevieja_sangrienta: 'Nochevieja Sangrienta',
  manga_20cb_regreso_kenji: 'Kenji regresa contra «Amigo»',
  manga_akira_destruccion_tokio: 'Destrucción de la antigua Tokio',
  manga_akira_neo_tokio: 'Despertar psíquico de Tetsuo',
  manga_csm_demonio_pistola: 'Aparición del Demonio Pistola',
  manga_csm_denji_pochita: 'Denji se fusiona con Pochita',
  manga_banana_fish_ny: 'Ash Lynx investiga Banana Fish',
  manga_monster_operacion_johan: 'El Dr. Tenma salva a Johan',
  manga_monster_persecucion_alemania: 'Tenma caza a Johan en Alemania',
  manga_5cm_estacion_iwafune: 'Reencuentro de Takaki y Akari',
  manga_erased_hokkaido_infancia: 'Satoru vuelve a salvar a Kayo',
  manga_fate_zero_cuarta_guerra: 'Cuarta Guerra del Santo Grial',
  manga_fate_stay_night_quinta_guerra: 'Shirou invoca a Saber',
  manga_macross_caida_ass1: 'Impacto de la nave ASS-1',
  manga_digimon_mundo_digital: 'Llegada al Mundo Digital',
  manga_eva_segundo_impacto: 'Segundo Impacto en Antártida',
  manga_eva_llegada_shinji: 'Shinji pilota la Unidad-01',
  manga_nana_tren_tokio: 'Dos Nanas en el tren a Tokio',
  manga_astro_boy_nacimiento: 'Nacimiento del robot Atom',
  manga_death_note_cuaderno: 'Light recoge el Death Note',
  manga_death_note_almacen_near: 'Near expone a Kira',
  manga_tokyo_revengers_pasado: 'Takemichi conoce a Mikey',
  manga_steins_gate_akihabara: 'Okabe descubre los D-Mails',
  manga_haikyuu_karasuno: 'Karasuno: Hinata y Kageyama',
  manga_your_name_cometa: 'Caída del cometa en Itomori',
  manga_jjk_incidente_shibuya: 'Shibuya y el sellado de Gojo',
  manga_blue_lock_proyecto: 'Inauguración de Blue Lock',
  manga_dr_stone_petrificacion: 'Petrificación de la humanidad',
  manga_dr_stone_despertar_senku: 'Despertar de Senku Ishigami',
  manga_weathering_tokio: 'Hodaka y Hina despejan Tokio',
  manga_sao_lanzamiento_aincrad: 'Atrapados en Aincrad',
  manga_cowboy_bebop_puerta_astral: 'Accidente de la Puerta Astral',
  manga_denno_coil_daikoku: 'Yuko investiga en Daikoku',
  manga_ghost_in_the_shell_titiritero: 'Sección 9 contra el Titiritero',
  manga_accel_world_brain_burst: 'Haruyuki recibe Brain Burst',
  manga_cowboy_bebop_tripulacion: 'El Bebop caza recompensas',
  manga_cyberpunk_edgerunners: 'David implanta el Sandevistan',
  manga_psycho_pass_sibyl: 'Akane entra en la División 1',
  manga_doraemon_nacimiento: 'Fabricación de Doraemon',
  manga_yamato_2199_iskandar: 'El Yamato zarpa hacia Iscandar',
  manga_gundam_00_celestial_being: 'Ofensiva de Celestial Being',
  manga_harlock_arcadia_mazone: 'Harlock zarpa ante las Mazone',

  // === Expansión inicial (28 cartas; 1 conserva título original) ===
  db_bulma_meets_goku: 'Bulma conoce a Goku',
  db_tenshinhan_budokai_victory: 'Tenshinhan gana el 22.º Torneo',
  db_raditz_arrives_earth: 'Raditz llega a la Tierra',
  db_cell_games_climax: 'Gohan vence en los Cell Games',
  op_roger_execution: 'Ejecución de Gol D. Roger',
  op_ace_sets_sail: 'Ace zarpa desde Isla Dawn',
  op_luffy_sets_sail: 'Luffy parte de Villa Foosha',
  op_enies_lobby_raid: 'Asalto a Enies Lobby',
  aot_fall_of_maria: 'Caída del Muro Maria',
  aot_cadet_corps_training: '104.ª promoción de cadetes',
  aot_battle_of_trost: 'Batalla del distrito de Trost',
  aot_rumbling_awakens: 'Comienzo del Retumbar',
  fma_ishval_campaign: 'Campaña de Ishval',
  fma_elric_state_alchemist: 'Edward, Alquimista Estatal',
  fma_liore_arrival: 'Los Elric llegan a Liore',
  code_geass_britannia_invasion: 'Britannia invade Japón',
  code_geass_black_knights_founded: 'Zero funda Caballeros Negros',
  code_geass_zero_requiem: 'Ejecución del Zero Requiem',
  fairy_tail_dragons_disappear: 'Desaparición de los dragones',
  fairy_tail_lucy_joins_guild: 'Lucy ingresa en Fairy Tail',
  fairy_tail_eclipse_gate: 'Apertura de la Puerta Eclipse',
  gundam_space_migration_begins: 'Inicio del Universal Century',
  gundam_one_year_war: 'Estalla la Guerra de un Año',
  demon_slayer_tanjiro_journey: 'El viaje de Tanjiro y Nezuko',
  mahouka_scorched_halloween: 'El Scorched Halloween',
  yamato_return_new_crisis: 'Regreso del acorazado Yamato',
  vivy_ai_human_war: 'Guerra de humanos contra IA',

  // === Bloque 1.0 fechado (15 cartas; 5 conservan título original) ===
  mushoku_displacement_incident: 'Teletransporte de Fittoa',
  mushoku_ruquag_mercenary_band: 'Mercenarios de Ruquag',
  mushoku_magic_university_graduation: 'Rudeus se gradúa en Ranoa',
  mushoku_biheiril_seventh_power: 'Rudeus, Séptima Gran Potencia',
  bleach_ichigo_shinigami_powers: 'Ichigo se vuelve Shinigami',
  bleach_rescue_rukia: 'Asalto para rescatar a Rukia',
  bleach_aizen_defeat: 'Derrota de Aizen en Karakura',
  bleach_fullbring_restored: 'Ichigo recupera sus poderes',
  black_clover_five_leaf_grimoire: 'El grimorio de cinco hojas',
  black_clover_royal_knights_selection: 'Torneo de Caballeros Reales',

  // === Expansión temporal (25 cartas; 2 conservan título original) ===
  db_saiyans_defeat_tsufuru: 'Saiyajin toman Plant, hoy Vegeta',
  mt_laplace_unifies_demon_tribes: 'Laplace unifica a los demonios',
  mt_laplace_central_continent_campaign: 'Laplace invade reinos humanos',
  mt_seven_heroes_defeat_laplace: 'Siete Héroes sellan a Laplace',
  bleach_original_gotei_defeats_quincy: 'El Gotei original gana a los Quincy',
  bleach_urahara_becomes_captain: 'Urahara asume como capitán',
  bleach_visored_incident: 'Exilio de Kisuke Urahara',
  black_clover_elf_massacre: 'La masacre de los elfos',
  black_clover_first_wizard_king: 'Lumiere, primer Rey Mago',
  demon_slayer_muzan_first_demon: 'Muzan, el primer demonio',
  jjk_sukuna_heian_era: 'Sukuna, Rey de las Maldiciones',
  fma_xerxes_fall: 'Destrucción de Xerxes',
  aot_ymir_origin_of_titans: 'Ymir obtiene el poder titán',
  fairy_tail_400_year_plan_begins: 'Plan Eclipse para Dragon Slayers',
  baccano_advenna_avis_voyage: 'Travesía del Advenna Avis',
  hellsing_warsaw_operation: 'Alucard y Walter en Varsovia',
  cyberpunk_fourth_corporate_war: 'Cuarta Guerra Corporativa',
  cyberpunk_arasaka_tower_destroyed: 'Caída de la torre de Arasaka',
  mahouka_third_world_war_begins: 'Inicio de la Tercera Guerra',
  mahouka_international_magic_association: 'Asociación Mágica Internacional',
  mahouka_great_han_collapse: 'Colapso y anexión del Gran Han',
  mahouka_third_world_war_ends: 'Fin de la Tercera Guerra',
  sao_yuna_first_live: 'Primer concierto de Yuna',

  // === Expansión histórica (12 cartas) ===
  fairy_tail_guild_founded: 'Mavis funda Fairy Tail',
  fairy_tail_trade_war_ends: 'Fin de la Guerra Comercial',
  aot_karl_fritz_walls: 'Karl Fritz alza las murallas',
  vinland_erik_red_greenland: 'Erik coloniza Groenlandia',
  vinland_leif_erikson_vinland: 'Leif Erikson llega a Vinland',
  inuyasha_naraku_separates_kikyo: 'Naraku separa a Inuyasha y Kikyo',
  vagabond_musashi_kojiro_duel: 'Musashi y Kojiro en Ganryujima',
  vagabond_five_rings_completed: 'El libro de los cinco anillos',
  '20th_century_boys_osaka_expo': 'Expo de Osaka y la mentira infantil',
  tokyo_revengers_toman_founded: 'Fundación de la Tokyo Manji',
  evangelion_fuyutsuki_joins_gehirn: 'Fuyutsuki descubre GEHIRN',
  evangelion_yui_unit01_contact: 'Desaparición de Yui Ikari',
});

export function isMangaCardIdentity(
  card: Pick<PublicCard, 'edition' | 'illustrationId'>
): boolean {
  return card.edition === 'manga' || card.illustrationId.startsWith('manga_');
}

export function hasMangaDisplayTitle(cardId: string): boolean {
  return Object.prototype.hasOwnProperty.call(MANGA_DISPLAY_TITLES, cardId);
}

/**
 * Single centralized source of truth for resolving the in-game visual title of any card.
 * - For CRONOCOMIC Clásico cards: always returns the original `card.title` unchanged.
 * - For CRONOCOMIC MANGA cards: returns the curated display title when registered,
 *   otherwise falls back cleanly to the original `card.title`.
 */
export function resolveCardDisplayTitle(
  card: Pick<PublicCard, 'id' | 'title' | 'edition' | 'illustrationId'>
): string {
  if (!isMangaCardIdentity(card)) {
    return card.title;
  }
  const override = MANGA_DISPLAY_TITLES[card.id];
  if (typeof override === 'string' && override.trim().length > 0) {
    return override;
  }
  return card.title;
}
