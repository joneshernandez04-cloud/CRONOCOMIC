import React, { useEffect, useState } from 'react';
import type { AvatarId, CardCategory, GameEdition } from '../../shared/types';
import { resolveMangaArtAsset } from '../lib/mangaExpansionCandidateArtRegistry';
import { CLASSIC_OPTIMIZED_ART } from '../lib/classicOptimizedArt';

export const ASSET_IMAGES = {
  tableSurface: '/assets/ui/table_surface_2.svg',
};

interface CardArtSpec {
  src: string;
  imgClass: string;
  isPilot: boolean;
}

const RASTER_CARD_ART: Record<string, { src: string; imgClass: string }> = {
  // Lote Piloto v2.0 (6 cartas)
  piramide_guiza: {
    src: '/src/assets/images/pilot_piramide_guiza_1797296130176.jpg',
    imgClass: 'object-cover object-center scale-[1.09]',
  },
  imprenta_gutenberg: {
    src: '/src/assets/images/pilot_imprenta_gutenberg_1797296134955.jpg',
    imgClass: 'object-cover object-center',
  },
  gioconda: {
    src: '/src/assets/images/pilot_gioconda_1797296134176.jpg',
    imgClass: 'object-cover object-center',
  },
  torre_eiffel: {
    src: '/src/assets/images/pilot_torre_eiffel_1797296134142.jpg',
    imgClass: 'object-cover object-center',
  },
  penicilina: {
    src: '/src/assets/images/pilot_penicilina_1797296136529.jpg',
    imgClass: 'object-cover object-[68%_60%] scale-[1.09]',
  },
  apolo_11: {
    src: '/src/assets/images/pilot_apolo_11_1797296138341.jpg',
    imgClass: 'object-cover object-center scale-[1.10]',
  },
  // Lote R2 v2.4 — Objeto Protagonista (4 sustituciones finales aprobadas)
  guernica_picasso: {
    src: '/src/assets/images/r2_guernica_picasso_v2_1797455651981.jpg',
    imgClass: 'object-cover object-center',
  },
  world_wide_web: {
    src: '/src/assets/images/r2_world_wide_web_final.jpg',
    imgClass: 'object-cover object-center',
  },
  pila_volta: {
    src: '/src/assets/images/r2_pila_volta_1797455611132.jpg',
    imgClass: 'object-cover object-center',
  },
  estructura_adn: {
    src: '/src/assets/images/r2_estructura_adn_v2_1797455697177.jpg',
    imgClass: 'object-cover object-center',
  },
  // Lote Producción Artística P0.1 / P0.2 conservadas (Mantener protegidas)
  tabla_periodica: {
    src: '/src/assets/images/p0_tabla_periodica_1797299221415.jpg',
    imgClass: 'object-cover object-center',
  },
  sputnik_1: {
    src: '/src/assets/images/p02_sputnik_1_v2.jpg',
    imgClass: 'object-cover object-center',
  },
  // Lote R1 / R1.1 v2.3 — Objeto Protagonista (3 R1 aprobadas protegidas + 3 correcciones selectivas R1.1)
  don_quijote: {
    src: '/src/assets/images/r11_don_quijote_final.jpg',
    imgClass: 'object-cover object-center',
  },
  rayos_x: {
    src: '/src/assets/images/r1_rayos_x_1797349279831.jpg',
    imgClass: 'object-cover object-center',
  },
  piedra_rosetta: {
    src: '/src/assets/images/r1_piedra_rosetta_1797349280022.jpg',
    imgClass: 'object-cover object-center',
  },
  vacuna_jenner: {
    src: '/src/assets/images/r11_vacuna_jenner_1797351200548.jpg',
    imgClass: 'object-cover object-center',
  },
  arpanet_mensaje: {
    src: '/src/assets/images/r11_arpanet_mensaje_v2.jpg',
    imgClass: 'object-cover object-center',
  },
  bombilla_edison: {
    src: '/src/assets/images/r1_bombilla_edison_1797349290426.jpg',
    imgClass: 'object-cover object-center',
  },
  // Lote R3 v2.6 — Homogeneización P1 (6 sustituciones raster Objeto Protagonista aprobadas)
  telefono_bell: {
    src: '/src/assets/images/r3_telefono_bell_1797461805745.jpg',
    imgClass: 'object-cover object-center',
  },
  origen_especies: {
    src: '/src/assets/images/r3_origen_especies_final.jpg',
    imgClass: 'object-cover object-center',
  },
  juegos_olimpicos: {
    src: '/src/assets/images/r3_juegos_olimpicos_final.jpg',
    imgClass: 'object-cover object-center',
  },
  papel_cai_lun: {
    src: '/src/assets/images/r3_papel_cai_lun_1797461815096.jpg',
    imgClass: 'object-cover object-center',
  },
  revolucion_francesa: {
    src: '/src/assets/images/r3_revolucion_francesa_1797461820351.jpg',
    imgClass: 'object-cover object-center',
  },
  telescopio_galileo: {
    src: '/src/assets/images/r3_telescopio_galileo_1797461819514.jpg',
    imgClass: 'object-cover object-center',
  },
  // Lote R4 v2.7 — Homogeneización arquitectónica y mecánica (6 sustituciones raster Objeto Protagonista aprobadas)
  vuelo_wright: {
    src: '/src/assets/images/r4_vuelo_wright_1797513261458.jpg',
    imgClass: 'object-cover object-center',
  },
  maquina_vapor_watt: {
    src: '/src/assets/images/r4_maquina_vapor_watt_1797513267288.jpg',
    imgClass: 'object-cover object-center',
  },
  locomotora_stephenson: {
    src: '/src/assets/images/r5_fix_locomotora_stephenson_1797514635165.jpg',
    imgClass: 'object-cover object-center',
  },
  machu_picchu: {
    src: '/src/assets/images/r4_machu_picchu_1797513273033.jpg',
    imgClass: 'object-cover object-center',
  },
  llegada_america: {
    src: '/src/assets/images/r4_llegada_america_1797513274566.jpg',
    imgClass: 'object-cover object-center',
  },
  coliseo_romano: {
    src: '/src/assets/images/r4_coliseo_romano_1797513275317.jpg',
    imgClass: 'object-cover object-center',
  },
  // Lote R5 v2.8 — Cierre raster Objeto Protagonista (3 sustituciones finales aprobadas)
  canal_panama: {
    src: '/src/assets/images/r5_canal_panama_1797514628441.jpg',
    imgClass: 'object-cover object-center',
  },
  cine_lumiere: {
    src: '/src/assets/images/r5_cine_lumiere_clean.jpg',
    imgClass: 'object-cover object-center',
  },
  principia_newton: {
    src: '/src/assets/images/r5_principia_newton_final.jpg',
    imgClass: 'object-cover object-center',
  },
  // Expansión CRONOCOMIC 4.0 — Tanda 1: Orígenes de la civilización (6 raster)
  vidrio_soplado: {
    src: '/src/assets/images/e4_vidrio_soplado_1797534571044.jpg',
    imgClass: 'object-cover object-center',
  },
  aparicion_agricultura: {
    src: '/src/assets/images/e4_aparicion_agricultura_1797534573053.jpg',
    imgClass: 'object-cover object-center',
  },
  escritura_cuneiforme: {
    src: '/src/assets/images/e4_escritura_cuneiforme_1797534575164.jpg',
    imgClass: 'object-cover object-center',
  },
  domesticacion_ovejas: {
    src: '/src/assets/images/e4_domesticacion_ovejas_1797534576336.jpg',
    imgClass: 'object-cover object-center',
  },
  asentamiento_jerico: {
    src: '/src/assets/images/e4_asentamiento_jerico_1797534576853.jpg',
    imgClass: 'object-cover object-center',
  },
  gatos_antiguo_egipto: {
    src: '/src/assets/images/e4_gatos_antiguo_egipto_1797534577619.jpg',
    imgClass: 'object-cover object-center',
  },
  // Expansión CRONOCOMIC 4.0 — Tanda 2: Objetos de la vida cotidiana (6 raster)
  naipes_europa: {
    src: '/src/assets/images/e4_naipes_europa_1797534613649.jpg',
    imgClass: 'object-cover object-center',
  },
  cepillo_dientes_cerdas: {
    src: '/src/assets/images/e4_cepillo_dientes_cerdas_1797534614063.jpg',
    imgClass: 'object-cover object-center',
  },
  cerraduras_antiguas: {
    src: '/src/assets/images/e4_cerraduras_antiguas_1797534612915.jpg',
    imgClass: 'object-cover object-center',
  },
  desarrollo_pergamino: {
    src: '/src/assets/images/e4_desarrollo_pergamino_1797534616288.jpg',
    imgClass: 'object-cover object-center',
  },
  cuchillo_mesa_1669: {
    src: '/src/assets/images/e4_cuchillo_mesa_1669_1797534618233.jpg',
    imgClass: 'object-cover object-center',
  },
  calcetines_antinopolis: {
    src: '/src/assets/images/e4_calcetines_antinopolis_1797534619153.jpg',
    imgClass: 'object-cover object-center',
  },
  // Expansión CRONOCOMIC 4.0 — Tanda 3: Ciencia e instrumentos (6 raster)
  microscopio_compuesto: {
    src: '/src/assets/images/e4_microscopio_compuesto_1797534650134.jpg',
    imgClass: 'object-cover object-center',
  },
  termometro_santorio: {
    src: '/src/assets/images/e4_termometro_santorio_1797534650624.jpg',
    imgClass: 'object-cover object-center',
  },
  gruas_griegas: {
    src: '/src/assets/images/e4_gruas_griegas_1797534654036.jpg',
    imgClass: 'object-cover object-center',
  },
  lapiz_conte: {
    src: '/src/assets/images/e4_lapiz_conte_1797534654303.jpg',
    imgClass: 'object-cover object-center',
  },
  codigo_morse: {
    src: '/src/assets/images/e4_codigo_morse_1797534657414.jpg',
    imgClass: 'object-cover object-center',
  },
  bicicleta_draisine: {
    src: '/src/assets/images/e4_bicicleta_draisine_1797534656239.jpg',
    imgClass: 'object-cover object-center',
  },
  // Expansión CRONOCOMIC 4.0 — Tanda 4: Tecnología y comunicación (6 raster)
  vuelo_gagarin: {
    src: '/src/assets/images/e4_vuelo_gagarin_1797534745600.jpg',
    imgClass: 'object-cover object-center',
  },
  magnavox_odyssey: {
    src: '/src/assets/images/e4_magnavox_odyssey_v2_1797534784555.jpg',
    imgClass: 'object-cover object-center',
  },
  lanzamiento_facebook: {
    src: '/src/assets/images/e4_lanzamiento_facebook_1797534747991.jpg',
    imgClass: 'object-cover object-center',
  },
  benz_motorwagen: {
    src: '/src/assets/images/e4_benz_motorwagen_1797534754338.jpg',
    imgClass: 'object-cover object-center',
  },
  bolsa_basura: {
    src: '/src/assets/images/e4_bolsa_basura_1797534752733.jpg',
    imgClass: 'object-cover object-center',
  },
  envase_leche_carton: {
    src: '/src/assets/images/e4_envase_leche_carton_1797534753231.jpg',
    imgClass: 'object-cover object-center',
  },
  // Expansión CRONOCOMIC 4.0 — Tanda 5: Cultura y entretenimiento (6 raster, IP-safe)
  croissant_paris: {
    src: '/src/assets/images/e4_croissant_paris_1797534810536.jpg',
    imgClass: 'object-cover object-center',
  },
  oso_peluche: {
    src: '/src/assets/images/e4_oso_peluche_1797534809700.jpg',
    imgClass: 'object-cover object-center',
  },
  nacimiento_hip_hop: {
    src: '/src/assets/images/e4_nacimiento_hip_hop_1797534811793.jpg',
    imgClass: 'object-cover object-center',
  },
  estreno_star_wars: {
    src: '/src/assets/images/e4_estreno_star_wars_v2_1797534838340.jpg',
    imgClass: 'object-cover object-center',
  },
  album_thriller: {
    src: '/src/assets/images/e4_album_thriller_1797534815169.jpg',
    imgClass: 'object-cover object-center',
  },
  superman_action_comics: {
    src: '/src/assets/images/e4_superman_action_comics_1797534815730.jpg',
    imgClass: 'object-cover object-center',
  },
  // Expansión CRONOCOMIC 4.0 — Tanda 6: Grandes acontecimientos históricos (6 raster)
  incursion_lindisfarne: {
    src: '/src/assets/images/e4_incursion_lindisfarne_1797534870327.jpg',
    imgClass: 'object-cover object-center',
  },
  ascenso_cleopatra_vii: {
    src: '/src/assets/images/e4_ascenso_cleopatra_vii_1797534872203.jpg',
    imgClass: 'object-cover object-center',
  },
  hundimiento_titanic: {
    src: '/src/assets/images/e4_hundimiento_titanic_1797534874193.jpg',
    imgClass: 'object-cover object-center',
  },
  juicios_salem: {
    src: '/src/assets/images/e4_juicios_salem_1797534874354.jpg',
    imgClass: 'object-cover object-center',
  },
  gran_incendio_roma: {
    src: '/src/assets/images/e4_gran_incendio_roma_1797534877012.jpg',
    imgClass: 'object-cover object-center',
  },
  gran_muralla_qin: {
    src: '/src/assets/images/e4_gran_muralla_qin_1797534876963.jpg',
    imgClass: 'object-cover object-center',
  },
  // Expansión CRONOCOMIC CLÁSICO 4.0 — Expansión 33 (33 maestros 1200x896 aprobados en staging)
  // TANDA 1 (6)
  pinturas_lascaux: {
    src: '/src/assets/images/c40_pinturas_lascaux.jpg',
    imgClass: 'object-cover object-center',
  },
  ceramica_jomon: {
    src: '/src/assets/images/c40_ceramica_jomon.jpg',
    imgClass: 'object-cover object-center',
  },
  vino_neolitico_georgia: {
    src: '/src/assets/images/c40_vino_neolitico_georgia.jpg',
    imgClass: 'object-cover object-center',
  },
  vehiculos_ruedas_mesopotamia: {
    src: '/src/assets/images/c40_vehiculos_ruedas_mesopotamia.jpg',
    imgClass: 'object-cover object-center',
  },
  monedas_electro_lidia: {
    src: '/src/assets/images/c40_monedas_electro_lidia.jpg',
    imgClass: 'object-cover object-center',
  },
  geoglifos_nasca: {
    src: '/src/assets/images/c40_geoglifos_nasca.jpg',
    imgClass: 'object-cover object-center',
  },
  // TANDA 2 (6)
  imperio_acadio_sargon: {
    src: '/src/assets/images/c40_imperio_acadio_sargon.jpg',
    imgClass: 'object-cover object-center',
  },
  codigo_hammurabi: {
    src: '/src/assets/images/c40_codigo_hammurabi.jpg',
    imgClass: 'object-cover object-center',
  },
  ciro_conquista_babilonia: {
    src: '/src/assets/images/c40_ciro_conquista_babilonia.jpg',
    imgClass: 'object-cover object-center',
  },
  batalla_maraton: {
    src: '/src/assets/images/c40_batalla_maraton.jpg',
    imgClass: 'object-cover object-center',
  },
  muerte_socrates: {
    src: '/src/assets/images/c40_muerte_socrates.jpg',
    imgClass: 'object-cover object-center',
  },
  cesar_cruza_rubicon: {
    src: '/src/assets/images/c40_cesar_cruza_rubicon.jpg',
    imgClass: 'object-cover object-center',
  },
  // TANDA 3 (5)
  construccion_partenon: {
    src: '/src/assets/images/c40_construccion_partenon.jpg',
    imgClass: 'object-cover object-center',
  },
  ejercito_terracota_qin: {
    src: '/src/assets/images/c40_ejercito_terracota_qin.jpg',
    imgClass: 'object-cover object-center',
  },
  piramide_sol_teotihuacan: {
    src: '/src/assets/images/c40_piramide_sol_teotihuacan.jpg',
    imgClass: 'object-cover object-center',
  },
  muro_adriano: {
    src: '/src/assets/images/c40_muro_adriano.jpg',
    imgClass: 'object-cover object-center',
  },
  panteon_roma_adriano: {
    src: '/src/assets/images/c40_panteon_roma_adriano.jpg',
    imgClass: 'object-cover object-center',
  },
  // TANDA 4 (6)
  biblioteca_alejandria: {
    src: '/src/assets/images/c40_biblioteca_alejandria.jpg',
    imgClass: 'object-cover object-center',
  },
  brahmagupta_reglas_cero: {
    src: '/src/assets/images/c40_brahmagupta_reglas_cero.jpg',
    imgClass: 'object-cover object-center',
  },
  catedral_notre_dame: {
    src: '/src/assets/images/c40_catedral_notre_dame.jpg',
    imgClass: 'object-cover object-center',
  },
  peste_negra_europa: {
    src: '/src/assets/images/c40_peste_negra_europa.jpg',
    imgClass: 'object-cover object-center',
  },
  boveda_capilla_sixtina: {
    src: '/src/assets/images/c40_boveda_capilla_sixtina.jpg',
    imgClass: 'object-cover object-center',
  },
  construccion_taj_mahal: {
    src: '/src/assets/images/c40_construccion_taj_mahal.jpg',
    imgClass: 'object-cover object-center',
  },
  // TANDA 5 (5)
  caida_constantinopla: {
    src: '/src/assets/images/c40_caida_constantinopla.jpg',
    imgClass: 'object-cover object-center',
  },
  gran_incendio_londres: {
    src: '/src/assets/images/c40_gran_incendio_londres.jpg',
    imgClass: 'object-cover object-center',
  },
  declaracion_derechos_hombre: {
    src: '/src/assets/images/c40_declaracion_derechos_hombre.jpg',
    imgClass: 'object-cover object-center',
  },
  independencia_haiti: {
    src: '/src/assets/images/c40_independencia_haiti.jpg',
    imgClass: 'object-cover object-center',
  },
  inicio_primera_guerra_mundial: {
    src: '/src/assets/images/c40_inicio_primera_guerra_mundial.jpg',
    imgClass: 'object-cover object-center',
  },
  // TANDA 6 (5)
  juegos_olimpicos_modernos: {
    src: '/src/assets/images/c40_juegos_olimpicos_modernos.jpg',
    imgClass: 'object-cover object-center',
  },
  declaracion_universal_ddhh: {
    src: '/src/assets/images/c40_declaracion_universal_ddhh.jpg',
    imgClass: 'object-cover object-center',
  },
  primer_trasplante_corazon: {
    src: '/src/assets/images/c40_primer_trasplante_corazon.jpg',
    imgClass: 'object-cover object-center',
  },
  aterrizaje_viking_1_marte: {
    src: '/src/assets/images/c40_aterrizaje_viking_1_marte.jpg',
    imgClass: 'object-cover object-center',
  },
  apertura_muro_berlin: {
    src: '/src/assets/images/c40_apertura_muro_berlin.jpg',
    imgClass: 'object-cover object-center',
  },
};

export function getCardArtAsset(illustrationId: string): CardArtSpec {
  const raster = RASTER_CARD_ART[illustrationId];
  if (raster) {
    return {
      src: raster.src,
      imgClass: raster.imgClass,
      isPilot: true,
    };
  }
  return {
    src: `/assets/cards/${illustrationId}.svg`,
    imgClass: 'object-cover object-center',
    isPilot: false,
  };
}

/**
 * Public-only metadata for the 6 Ligne Claire pilot cards showcased on the album cover.
 * Strictly contains NO years, NO centuries, and NO hidden server data.
 */
export const PILOT_SHOWCASE_CARDS: {
  illustrationId: string;
  title: string;
  category: CardCategory;
  description: string;
  placeTag: string;
}[] = [
  {
    illustrationId: 'piramide_guiza',
    title: 'Gran Pirámide de Guiza',
    category: 'arte',
    description:
      'Construcción de la gran tumba monumental del faraón Keops en la meseta de Guiza.',
    placeTag: 'Meseta de Guiza · Arquitectura monumental',
  },
  {
    illustrationId: 'imprenta_gutenberg',
    title: 'Imprenta de Gutenberg',
    category: 'inventos',
    description:
      'Johannes Gutenberg introduce la imprenta de tipos móviles metálicos en Maguncia.',
    placeTag: 'Maguncia · Tipos móviles metálicos',
  },
  {
    illustrationId: 'gioconda',
    title: 'Leonardo pinta La Gioconda',
    category: 'arte',
    description:
      'Leonardo da Vinci inicia en Florencia el retrato más célebre del Renacimiento.',
    placeTag: 'Florencia · Retrato renacentista',
  },
  {
    illustrationId: 'torre_eiffel',
    title: 'Inauguración de la Torre Eiffel',
    category: 'arte',
    description:
      'Gustave Eiffel presenta su torre metálica para la Exposición Universal de París.',
    placeTag: 'Campo de Marte · Exposición Universal',
  },
  {
    illustrationId: 'penicilina',
    title: 'Descubrimiento de la penicilina',
    category: 'ciencia',
    description:
      'Alexander Fleming descubre en Londres el efecto antibiótico del hongo Penicillium.',
    placeTag: 'Londres · Hallazgo microbiológico',
  },
  {
    illustrationId: 'apolo_11',
    title: 'Llegada del Apolo 11 a la Luna',
    category: 'hitos',
    description:
      'Neil Armstrong y Buzz Aldrin caminan sobre la superficie lunar en el Mar de la Tranquilidad.',
    placeTag: 'Mar de la Tranquilidad · Misión lunar',
  },
];

export const CATEGORY_META: Record<
  CardCategory,
  { label: string; accent: string; band: string; ink: string; paper: string }
> = {
  inventos: {
    label: 'Inventos',
    accent: '#9E5A14',
    band: '#D99B26',
    ink: '#1B1815',
    paper: '#F5ECD7',
  },
  ciencia: {
    label: 'Ciencia',
    accent: '#275146',
    band: '#3E6B5C',
    ink: '#FDF8EC',
    paper: '#EDF3F0',
  },
  arte: {
    label: 'Arte y Cultura',
    accent: '#A93624',
    band: '#C84630',
    ink: '#FDF8EC',
    paper: '#FBF1EE',
  },
  hitos: {
    label: 'Hitos',
    accent: '#1E3A5F',
    band: '#1E3A5F',
    ink: '#FDF8EC',
    paper: '#EEF2F7',
  },
  manga_historia: {
    label: 'Historia y Épica',
    accent: '#8A6508',
    band: '#D4A017',
    ink: '#111111',
    paper: '#FAF9F6',
  },
  manga_scifi: {
    label: 'Ciencia Ficción',
    accent: '#111111',
    band: '#E8C15A',
    ink: '#111111',
    paper: '#F4F3EE',
  },
  manga_sobrenatural: {
    label: 'Sobrenatural',
    accent: '#7A5600',
    band: '#D4A017',
    ink: '#FAF9F6',
    paper: '#FAF9F6',
  },
  manga_misterio: {
    label: 'Misterio y Crimen',
    accent: '#1F1F23',
    band: '#B8860B',
    ink: '#FAF9F6',
    paper: '#F5F4F0',
  },
  manga_guerra: {
    label: 'Drama y Guerra',
    accent: '#403B2C',
    band: '#C9961A',
    ink: '#FAF9F6',
    paper: '#F7F5EE',
  },
  manga_accion: {
    label: 'Acción y Deporte',
    accent: '#111111',
    band: '#E8C15A',
    ink: '#111111',
    paper: '#FAF9F6',
  },
};

export const AVATAR_OPTIONS: { id: AvatarId; label: string; bg: string }[] = [
  { id: 'explorer', label: 'Exploradora', bg: '#E9BE5B' },
  { id: 'inventor', label: 'Inventor', bg: '#D67A5A' },
  { id: 'artist', label: 'Artista', bg: '#C84630' },
  { id: 'scientist', label: 'Científica', bg: '#5C8B7A' },
  { id: 'chrononaut', label: 'Crononauta', bg: '#2C5282' },
  { id: 'detective', label: 'Detective', bg: '#8C7A6B' },
];

export const CronocomicLogo: React.FC<{ size?: 'sm' | 'md' | 'lg'; edition?: GameEdition }> = ({
  size = 'md',
  edition = 'classic',
}) => {
  const sizeClass =
    size === 'lg'
      ? edition === 'manga'
        ? 'text-[2.5rem] sm:text-5xl lg:text-[2.6rem]'
        : 'text-[2.75rem] sm:text-6xl lg:text-[3.25rem]'
      : size === 'md'
        ? 'text-3xl sm:text-4xl'
        : 'text-2xl';

  if (edition === 'manga') {
    const wrapperGapClass =
      size === 'lg'
        ? 'gap-x-2 gap-y-1.5'
        : size === 'md'
          ? 'gap-x-2 gap-y-1'
          : 'gap-x-1.5 gap-y-1';

    const badgeClass =
      size === 'lg'
        ? 'text-base sm:text-lg px-2 py-0.5'
        : size === 'md'
          ? 'text-sm sm:text-base px-2 py-0.5'
          : 'text-[11px] px-1.5 py-0.5';

    return (
      <span
        className={`inline-flex flex-wrap items-center max-w-full select-none ${wrapperGapClass}`}
        aria-label="CRONOCOMIC MANGA"
      >
        <span
          className={`font-comic ${sizeClass} leading-none tracking-wider text-[#FAF9F6]`}
          style={{
            WebkitTextStroke: size === 'lg' ? '2px #111111' : '1.4px #111111',
            textShadow:
              size === 'lg'
                ? '3px 3px 0px #D4A017, 5px 5px 0px #111111'
                : '2px 2px 0px #D4A017, 3.5px 3.5px 0px #111111',
          }}
        >
          CRONOCOMIC
        </span>
        <span
          className={`font-comic tracking-widest bg-[#E8C15A] text-[#111111] border-[2px] border-[#111111] shadow-[2px_2px_0_#111111] rounded-[4px] leading-none shrink-0 ${badgeClass}`}
        >
          MANGA
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center max-w-full select-none" aria-label="CRONOCOMIC">
      <span
        className={`font-comic ${sizeClass} leading-none tracking-wider text-[#E9BE5B]`}
        style={{
          WebkitTextStroke: size === 'lg' ? '2.2px #1B1815' : '1.4px #1B1815',
          textShadow:
            size === 'lg'
              ? '3.5px 3.5px 0px #C84630, 6px 6px 0px #1B1815'
              : '2px 2px 0px #C84630, 3.5px 3.5px 0px #1B1815',
        }}
      >
        CRONOCOMIC
      </span>
    </span>
  );
};

/**
 * 6 individually designed Ligne Claire editorial bust portraits with distinct anatomy,
 * silhouettes, hairstyles, period garments, and controlled flat-cut shadows.
 */
export const ComicAvatar: React.FC<{
  avatarId: AvatarId;
  size?: number;
  className?: string;
}> = ({ avatarId, size = 44, className = '' }) => {
  const meta = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const clipId = `av-clip-${avatarId}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`shrink-0 rounded-full border-[2.2px] border-[#1B1815] bg-[#FDF8EC] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="40" cy="40" r="39" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {/* Warm editorial flat backdrop with subtle cream inner ring */}
        <circle cx="40" cy="40" r="40" fill={meta.bg} />
        <circle cx="40" cy="40" r="35" fill="none" stroke="#FDF8EC" strokeOpacity="0.32" strokeWidth="1.2" />

        {avatarId === 'explorer' && (
          <>
            {/* Khaki expedition jacket & vermilion neckerchief */}
            <path d="M12 80 C15 61 28 56 40 56 C52 56 65 61 68 80 Z" fill="#C4A46C" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M29 58 L40 67 L51 58 L47 54 H33 Z" fill="#C84630" stroke="#1B1815" strokeWidth="2" />
            <path d="M35 50 V58 H45 V50 Z" fill="#D9A87E" stroke="#1B1815" strokeWidth="2" />
            {/* Dark braided hair behind shoulders */}
            <path d="M22 36 C19 48 21 56 26 60 L30 52 Z" fill="#2C221E" stroke="#1B1815" strokeWidth="2" />
            <path d="M58 36 C61 48 59 56 54 60 L50 52 Z" fill="#2C221E" stroke="#1B1815" strokeWidth="2" />
            {/* Oval face with warm olive tone & subtle cheek shadow */}
            <path d="M26 32 C26 48 33 54 40 54 C47 54 54 48 54 32 C54 22 26 22 26 32 Z" fill="#E6B88F" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M46 28 C52 33 52 46 44 52 C50 50 54 44 54 32 Z" fill="#D19C71" />
            {/* Expressive Ligne Claire brows, eyes, nose, confident smile */}
            <path d="M31 33 Q34 31 37 33" fill="none" stroke="#1B1815" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M43 33 Q46 31 49 33" fill="none" stroke="#1B1815" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="34" cy="37" r="1.8" fill="#1B1815" />
            <circle cx="46" cy="37" r="1.8" fill="#1B1815" />
            <path d="M40 36 L39 42 L41.5 42.5" fill="none" stroke="#1B1815" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M35 46 Q40 49.5 45 45.5" fill="none" stroke="#1B1815" strokeWidth="1.8" strokeLinecap="round" />
            {/* Expedition safari hat with Prussian ribbon */}
            <path d="M21 26 C23 13 57 13 59 26 Z" fill="#DFC99B" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M22 23 H58 V27 H22 Z" fill="#1E3A5F" stroke="#1B1815" strokeWidth="1.6" />
            <ellipse cx="40" cy="27" rx="27" ry="5" fill="#C9AD79" stroke="#1B1815" strokeWidth="2.2" />
          </>
        )}

        {avatarId === 'inventor' && (
          <>
            {/* Prussian leather workshop apron over cream shirt */}
            <path d="M11 80 C15 62 28 57 40 57 C52 57 65 62 69 80 Z" fill="#FDF8EC" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M25 60 H55 L58 80 H22 Z" fill="#1E3A5F" stroke="#1B1815" strokeWidth="2" />
            <line x1="29" y1="57" x2="29" y2="68" stroke="#8C532A" strokeWidth="3" />
            <line x1="51" y1="57" x2="51" y2="68" stroke="#8C532A" strokeWidth="3" />
            <rect x="35" y="51" width="10" height="9" fill="#F0C7A4" stroke="#1B1815" strokeWidth="2" />
            {/* Tousled copper-auburn hair */}
            <path d="M22 34 C19 19 30 12 41 13 C52 12 61 19 58 34 C54 27 26 27 22 34 Z" fill="#9E4224" stroke="#1B1815" strokeWidth="2.2" />
            {/* Angular jaw face */}
            <path d="M26 30 L27 45 L34 54 H46 L53 45 L54 30 Z" fill="#F4CEAD" stroke="#1B1815" strokeWidth="2.2" />
            {/* Eyes, bushy brows, nose & curled mustache */}
            <path d="M30 33 L37 32" stroke="#6E2D18" strokeWidth="2" strokeLinecap="round" />
            <path d="M43 32 L50 33" stroke="#6E2D18" strokeWidth="2" strokeLinecap="round" />
            <circle cx="34" cy="37" r="1.7" fill="#1B1815" />
            <circle cx="46" cy="37" r="1.7" fill="#1B1815" />
            <path d="M40 36 V42" stroke="#1B1815" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M31 46 C34 43 38 43 40 45 C42 43 46 43 49 46 C46 48 42 47 40 46 C38 47 34 48 31 46 Z" fill="#9E4224" stroke="#1B1815" strokeWidth="1.6" />
            {/* Brass workshop goggles pushed on forehead */}
            <rect x="22" y="22" width="36" height="5" fill="#5A3921" stroke="#1B1815" strokeWidth="1.6" />
            <circle cx="33" cy="24" r="6.5" fill="#D99B26" stroke="#1B1815" strokeWidth="2" />
            <circle cx="33" cy="24" r="4" fill="#93B7CE" stroke="#1B1815" strokeWidth="1.3" />
            <circle cx="47" cy="24" r="6.5" fill="#D99B26" stroke="#1B1815" strokeWidth="2" />
            <circle cx="47" cy="24" r="4" fill="#93B7CE" stroke="#1B1815" strokeWidth="1.3" />
          </>
        )}

        {avatarId === 'artist' && (
          <>
            {/* Breton striped artist shirt */}
            <path d="M12 80 C16 62 28 57 40 57 C52 57 64 62 68 80 Z" fill="#FDF8EC" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M19 65 H61 M16 71 H64 M14 77 H66" stroke="#1E3A5F" strokeWidth="2.6" />
            {/* Paintbrush diagonal behind shoulder */}
            <line x1="56" y1="68" x2="68" y2="44" stroke="#9E5A14" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M66 45 L71 39 L70 47 Z" fill="#E9BE5B" stroke="#1B1815" strokeWidth="1.5" />
            <rect x="35" y="51" width="10" height="8" fill="#F2C8A9" stroke="#1B1815" strokeWidth="2" />
            {/* Wavy dark bob hair */}
            <path d="M21 31 C18 45 21 55 27 56 L53 56 C59 55 62 45 59 31 Z" fill="#231D1A" stroke="#1B1815" strokeWidth="2.2" />
            {/* Delicate triangular face */}
            <path d="M27 30 C27 45 34 53 40 53 C46 53 53 45 53 30 C53 23 27 23 27 30 Z" fill="#F6D1B4" stroke="#1B1815" strokeWidth="2.1" />
            {/* Expressive arched eyebrows, gentle smile */}
            <path d="M31 33 Q34 30.5 37 33" fill="none" stroke="#1B1815" strokeWidth="1.5" />
            <path d="M43 33 Q46 30.5 49 33" fill="none" stroke="#1B1815" strokeWidth="1.5" />
            <circle cx="34" cy="37" r="1.7" fill="#1B1815" />
            <circle cx="46" cy="37" r="1.7" fill="#1B1815" />
            <path d="M40 37 L39.2 42" stroke="#1B1815" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M36 46 Q40 48.5 44 46" fill="none" stroke="#A93624" strokeWidth="1.9" strokeLinecap="round" />
            {/* Tilted classic Parisian beret */}
            <path d="M18 28 C16 14 48 10 61 21 C54 27 29 29 18 28 Z" fill="#1E3A5F" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M38 14 L42 9" stroke="#1B1815" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}

        {avatarId === 'scientist' && (
          <>
            {/* Cream lab coat over sage blouse */}
            <path d="M12 80 C16 61 28 57 40 57 C52 57 64 61 68 80 Z" fill="#FDF8EC" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M32 57 L40 72 L48 57 Z" fill="#3E6B5C" stroke="#1B1815" strokeWidth="1.8" />
            <path d="M27 58 L35 72 M53 58 L45 72" stroke="#1B1815" strokeWidth="1.8" />
            <rect x="35" y="50" width="10" height="9" fill="#C98F68" stroke="#1B1815" strokeWidth="2" />
            {/* Upswept chignon bun */}
            <circle cx="40" cy="14" r="8" fill="#2A2422" stroke="#1B1815" strokeWidth="2.1" />
            <path d="M24 31 C24 18 56 18 56 31 C50 26 30 26 24 31 Z" fill="#2A2422" stroke="#1B1815" strokeWidth="2.1" />
            <path d="M32 20 Q40 18 48 20" fill="none" stroke="#D5D0C5" strokeWidth="1.5" />
            {/* Dignified oval face, warm brown complexion */}
            <path d="M26 31 C26 47 33 53 40 53 C47 53 54 47 54 31 C54 23 26 23 26 31 Z" fill="#D59A73" stroke="#1B1815" strokeWidth="2.2" />
            {/* Round spectacles */}
            <circle cx="33.5" cy="37" r="5.5" fill="#FDF8EC" fillOpacity="0.45" stroke="#1B1815" strokeWidth="1.9" />
            <circle cx="46.5" cy="37" r="5.5" fill="#FDF8EC" fillOpacity="0.45" stroke="#1B1815" strokeWidth="1.9" />
            <line x1="39" y1="37" x2="41" y2="37" stroke="#1B1815" strokeWidth="1.9" />
            <circle cx="33.5" cy="37" r="1.5" fill="#1B1815" />
            <circle cx="46.5" cy="37" r="1.5" fill="#1B1815" />
            <path d="M40 38 V43" stroke="#1B1815" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M35.5 46.5 Q40 49 44.5 46.5" fill="none" stroke="#1B1815" strokeWidth="1.7" strokeLinecap="round" />
          </>
        )}

        {avatarId === 'chrononaut' && (
          <>
            {/* Retro-futuristic Franco-Belgian pressure suit (Hergé lunar inspiration) */}
            <path d="M10 80 C14 60 27 56 40 56 C53 56 66 60 70 80 Z" fill="#C84630" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M24 58 C29 63 51 63 56 58 L59 64 C50 69 30 69 21 64 Z" fill="#D99B26" stroke="#1B1815" strokeWidth="2" />
            {/* Glass helmet ring */}
            <circle cx="40" cy="36" r="22" fill="#E8F1F5" fillOpacity="0.28" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M24 26 Q28 19 36 18" fill="none" stroke="#FDF8EC" strokeWidth="2.2" strokeLinecap="round" />
            {/* Swept dark hair & head inside helmet */}
            <path d="M26 32 C26 21 37 18 46 21 C52 23 54 28 53 33 C47 28 32 28 26 32 Z" fill="#1B1815" />
            <path d="M28 31 C28 45 34 51 40 51 C46 51 52 45 52 31 C52 25 28 25 28 31 Z" fill="#F2C8A5" stroke="#1B1815" strokeWidth="2" />
            <circle cx="35" cy="36" r="1.7" fill="#1B1815" />
            <circle cx="45" cy="36" r="1.7" fill="#1B1815" />
            <path d="M40 35.5 V40.5" stroke="#1B1815" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M35.5 44.5 Q40 47.5 44.5 44" fill="none" stroke="#1B1815" strokeWidth="1.8" strokeLinecap="round" />
            {/* Antenna stud */}
            <circle cx="60" cy="24" r="3" fill="#E9BE5B" stroke="#1B1815" strokeWidth="1.6" />
          </>
        )}

        {avatarId === 'detective' && (
          <>
            {/* High upturned Prussian-slate trench coat collar */}
            <path d="M11 80 C15 62 28 56 40 56 C52 56 65 62 69 80 Z" fill="#3B4D5E" stroke="#1B1815" strokeWidth="2.2" />
            <polygon points="22,64 34,53 38,67" fill="#2A3947" stroke="#1B1815" strokeWidth="1.9" />
            <polygon points="58,64 46,53 42,67" fill="#2A3947" stroke="#1B1815" strokeWidth="1.9" />
            {/* Sharp aquiline face */}
            <path d="M26 30 L28 46 L35 54 H45 L52 46 L54 30 Z" fill="#EBC5A3" stroke="#1B1815" strokeWidth="2.1" />
            {/* Analytical furrowed brows, sharp eyes & slight smirk */}
            <path d="M30 33 L37 34.5" stroke="#1B1815" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M43 34.5 L50 33" stroke="#1B1815" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="34" cy="37.5" r="1.6" fill="#1B1815" />
            <circle cx="46" cy="37.5" r="1.6" fill="#1B1815" />
            <path d="M40 36 L39 42.5 L42 43" fill="none" stroke="#1B1815" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M36 47 Q41 48 45 45.5" fill="none" stroke="#1B1815" strokeWidth="1.7" strokeLinecap="round" />
            {/* Classic tweed deerstalker cap */}
            <path d="M22 28 C23 14 57 14 58 28 Z" fill="#6E5D4F" stroke="#1B1815" strokeWidth="2.2" />
            <path d="M18 28 Q40 23 62 28 L57 31 Q40 27 23 31 Z" fill="#54463B" stroke="#1B1815" strokeWidth="1.9" />
            {/* Magnifying glass held at side */}
            <circle cx="60" cy="51" r="7.5" fill="#D4E8F0" stroke="#1B1815" strokeWidth="2.1" />
            <line x1="65" y1="57" x2="72" y2="66" stroke="#8C532A" strokeWidth="3.8" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
};

/**
 * Stylized Tankōbon Manga Panel Plate (4:3 framing) used before final Manga illustrations are produced.
 * Renders crisp B&W ink linework, halftone screentone texture, category crest, and franchise badge —
 * zero broken images, zero classic artwork reuse, and prepared for future artwork paths.
 */
export const MangaPanelPlate: React.FC<{
  category: CardCategory;
  title: string;
  franchise?: string;
  compact?: boolean;
}> = ({ category, title, franchise, compact = false }) => {
  const meta = CATEGORY_META[category] ?? CATEGORY_META.manga_accion;
  const patternId = `manga-tone-${category}-${compact ? 'sm' : 'lg'}`;

  return (
    <div
      className="relative w-full h-full overflow-hidden border-[2px] border-[#111111] bg-[#FAF9F6] flex flex-col justify-between"
      role="img"
      aria-label={franchise ? `${franchise}: ${title}` : title}
    >
      <svg
        viewBox="0 0 240 180"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern id={patternId} width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.05" fill="#111111" fillOpacity="0.16" />
          </pattern>
        </defs>

        {/* Tankōbon page backdrop */}
        <rect x="0" y="0" width="240" height="180" fill="#FAF9F6" />

        {/* Diagonal halftone screentone panel split */}
        <polygon points="0,0 240,0 240,94 0,136" fill={`url(#${patternId})`} />
        <polygon points="154,0 240,0 240,180 112,180" fill="#111111" fillOpacity="0.06" />

        {/* Subtle manga focus speed-lines at top corners */}
        <g stroke="#111111" strokeWidth="1.2" strokeOpacity="0.28">
          <line x1="0" y1="18" x2="36" y2="30" />
          <line x1="0" y1="34" x2="28" y2="40" />
          <line x1="240" y1="16" x2="202" y2="30" />
          <line x1="240" y1="34" x2="212" y2="42" />
        </g>

        {/* Inner manga panel ink frame */}
        <rect
          x="6"
          y="6"
          width="228"
          height="168"
          fill="none"
          stroke="#111111"
          strokeWidth="2.4"
        />

        {/* Gold collector corner accent */}
        <polygon points="6,6 30,6 6,30" fill="#E8C15A" stroke="#111111" strokeWidth="1.8" />
        <polygon points="234,6 216,6 234,24" fill="#111111" />

        {/* Central Category Crest Medallion */}
        <g transform="translate(120, 76)">
          <circle cx="0" cy="0" r="40" fill="#FAF9F6" stroke="#111111" strokeWidth="3" />
          <circle cx="0" cy="0" r="33" fill="none" stroke="#D4A017" strokeWidth="2.2" strokeDasharray="4 3" />

          {category === 'manga_historia' && (
            <>
              {/* Crossed katana & historical crest */}
              <line x1="-18" y1="18" x2="18" y2="-18" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="18" y1="18" x2="-18" y2="-18" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="-12" y="-12" width="24" height="24" transform="rotate(45)" fill="#E8C15A" stroke="#111111" strokeWidth="2.4" />
              <circle cx="0" cy="0" r="5" fill="#111111" />
            </>
          )}

          {category === 'manga_scifi' && (
            <>
              {/* Orbital cyber ring & core */}
              <ellipse cx="0" cy="0" rx="24" ry="10" transform="rotate(-24)" fill="none" stroke="#111111" strokeWidth="2.6" />
              <ellipse cx="0" cy="0" rx="24" ry="10" transform="rotate(24)" fill="none" stroke="#111111" strokeWidth="2.6" />
              <polygon points="0,-16 14,0 0,16 -14,0" fill="#E8C15A" stroke="#111111" strokeWidth="2.4" />
              <circle cx="0" cy="0" r="4.5" fill="#111111" />
            </>
          )}

          {category === 'manga_sobrenatural' && (
            <>
              {/* Eight-point spiritual seal */}
              <polygon
                points="0,-24 6,-7 24,-7 10,4 15,22 0,11 -15,22 -10,4 -24,-7 -6,-7"
                fill="#E8C15A"
                stroke="#111111"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="0" r="7" fill="#FAF9F6" stroke="#111111" strokeWidth="2.2" />
              <circle cx="0" cy="0" r="2.6" fill="#111111" />
            </>
          )}

          {category === 'manga_misterio' && (
            <>
              {/* Stylized analytical eye & diamond frame */}
              <path
                d="M-24,0 Q0,-19 24,0 Q0,19 -24,0 Z"
                fill="#FAF9F6"
                stroke="#111111"
                strokeWidth="3"
              />
              <circle cx="0" cy="0" r="10" fill="#E8C15A" stroke="#111111" strokeWidth="2.4" />
              <circle cx="0" cy="0" r="4.5" fill="#111111" />
              <circle cx="3" cy="-3" r="1.6" fill="#FAF9F6" />
            </>
          )}

          {category === 'manga_guerra' && (
            <>
              {/* Editorial shield emblem */}
              <path
                d="M0,-22 L19,-14 V2 C19,14 10,21 0,25 C-10,21 -19,14 -19,2 V-14 Z"
                fill="#E8C15A"
                stroke="#111111"
                strokeWidth="2.6"
              />
              <line x1="0" y1="-20" x2="0" y2="23" stroke="#111111" strokeWidth="2.2" />
              <line x1="-17" y1="-3" x2="17" y2="-3" stroke="#111111" strokeWidth="2.2" />
            </>
          )}

          {(category === 'manga_accion' ||
            (category !== 'manga_historia' &&
              category !== 'manga_scifi' &&
              category !== 'manga_sobrenatural' &&
              category !== 'manga_misterio' &&
              category !== 'manga_guerra')) && (
            <>
              {/* Dynamic manga impact bolt */}
              <polygon
                points="4,-24 -14,2 -1,2 -6,24 16,-4 3,-4"
                fill="#E8C15A"
                stroke="#111111"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
            </>
          )}
        </g>

        {/* Bottom Manga Plate Franchise Banner */}
        <rect x="6" y="136" width="228" height="38" fill="#111111" />
        <line x1="6" y1="136" x2="234" y2="136" stroke="#D4A017" strokeWidth="2.5" />
      </svg>

      {/* Crisp HTML Overlay for Franchise Name & Category Tag */}
      <div className="absolute inset-x-[6px] bottom-[5px] h-[21%] flex items-center justify-center px-1.5 pointer-events-none">
        <span
          className={`font-extrabold uppercase tracking-[0.06em] text-[#E8C15A] truncate leading-none ${
            compact ? 'text-[7px] sm:text-[8px]' : 'text-[8.5px] sm:text-[10px]'
          }`}
        >
          {franchise || meta.label}
        </span>
      </div>
    </div>
  );
};

/**
 * Dual-edition Card Artwork Renderer (4:3 framing).
 * - Classic edition: loads the 105 CRONOCOMIC 4.0 illustrations (102 JPG + 3 SVG).
 * - Manga edition: loads the 72 approved CRONOCOMIC MANGA v1.2.0 full-bleed WebP q85 artworks
 *   from /assets/manga-cards/<id>.webp, using MangaPanelPlate strictly as a zero-broken-image fallback.
 */
export const CardIllustration: React.FC<{
  illustrationId: string;
  category: CardCategory;
  title: string;
  edition?: GameEdition;
  franchise?: string;
  compact?: boolean;
  eager?: boolean;
}> = ({
  illustrationId,
  category,
  title,
  edition,
  franchise,
  compact = false,
  eager = false,
}) => {
  const [failed, setFailed] = useState(false);
  const isManga = edition === 'manga' || illustrationId.startsWith('manga_');

  useEffect(() => {
    setFailed(false);
  }, [illustrationId, edition]);

  if (isManga) {
    const mangaArt = resolveMangaArtAsset(illustrationId);
    if (!mangaArt || failed) {
      return (
        <MangaPanelPlate
          category={category}
          title={title}
          franchise={franchise}
          compact={compact}
        />
      );
    }

    return (
      <div
        className="relative w-full h-full overflow-hidden border-[2px] border-[#111111] bg-[#FAF9F6]"
        role="img"
        aria-label={franchise ? `${franchise}: ${title}` : title}
      >
        <img
          src={mangaArt.src}
          alt={franchise ? `${franchise}: ${title}` : title}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full block ${mangaArt.imgClass}`}
        />
      </div>
    );
  }

  const art = getCardArtAsset(illustrationId);
  const optimized = CLASSIC_OPTIMIZED_ART[illustrationId];
  const meta = CATEGORY_META[category];
  const sizesAttr = compact
    ? '(max-width: 640px) 76px, 88px'
    : '(max-width: 640px) 128px, 160px';

  return (
    <div
      className="relative w-full h-full overflow-hidden border-[2px] border-[#1B1815] bg-[#F5ECD7]"
      role="img"
      aria-label={title}
    >
      {failed ? (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-2 text-center"
          style={{ backgroundColor: meta.paper }}
        >
          <span
            className="font-comic text-base tracking-wide"
            style={{ color: meta.accent }}
          >
            {meta.label}
          </span>
        </div>
      ) : optimized ? (
        <picture className="w-full h-full block">
          <source type="image/avif" srcSet={optimized.avif} sizes={sizesAttr} />
          <source type="image/webp" srcSet={optimized.webp} sizes={sizesAttr} />
          <img
            src={art.src}
            alt={title}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full block ${art.imgClass}`}
          />
        </picture>
      ) : (
        <img
          src={art.src}
          alt={title}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full block ${art.imgClass}`}
        />
      )}
    </div>
  );
};
