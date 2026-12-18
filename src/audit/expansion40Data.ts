import {
  formatHistoricalYear,
  type CardCategory,
  type DateCertaintyLevel,
} from '../../shared/types';
import {
  DEMO_UNIVERSAL_HISTORY_PACK,
  type HistoricalCardRecord,
} from '../../server/data/historicalCards';

export interface Expansion40Scores {
  identificacion: number;
  protagonismo: number;
  dibujo: number;
  composicion: number;
  fidelidad: number;
  ligneClaire: number;
  legibilidad: number;
  coherenciaCromatica: number;
}

export interface Expansion40CardItem {
  id: string;
  order: number;
  batch: 1 | 2 | 3 | 4 | 5 | 6;
  batchTitle: string;
  title: string;
  description: string;
  category: CardCategory;
  year: number;
  dateApproximate: boolean;
  assetUrl: string;
  fileId: string;
  referenceYearLabel: string;
  dateCertainty: DateCertaintyLevel;
  source: string;
  sourceUrl: string;
  historicalQualification: string;
  referenceYearRationale: string;
  scores: Expansion40Scores;
  average: number;
  status: 'aprobada' | 'corregida_aprobada';
  correctionNote?: string;
  artDirectorNote: string;
}

interface Expansion40VisualAuditRecord {
  id: string;
  order: number;
  batch: 1 | 2 | 3 | 4 | 5 | 6;
  assetUrl: string;
  fileId: string;
  scores: Expansion40Scores;
  average: number;
  status: 'aprobada' | 'corregida_aprobada';
  correctionNote?: string;
  artDirectorNote: string;
}

export const EXPANSION_40_BATCH_TITLES: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: 'Tanda 1 · Orígenes de la civilización',
  2: 'Tanda 2 · Objetos de la vida cotidiana',
  3: 'Tanda 3 · Ciencia e instrumentos',
  4: 'Tanda 4 · Tecnología y comunicación',
  5: 'Tanda 5 · Cultura y entretenimiento',
  6: 'Tanda 6 · Grandes acontecimientos históricos',
};

export const CERTAINTY_LABELS: Record<DateCertaintyLevel, string> = {
  exacta: 'Fecha exacta documentada',
  aproximada: 'Año aproximado',
  intervalo: 'Intervalo histórico (año inicial)',
  primera_referencia: 'Primera referencia documentada',
  atribucion_discutida: 'Atribución histórica discutida',
};

/**
 * DEV-ONLY visual inspection metadata for the 36 CRONOCOMIC 4.0 cards.
 * All historical documentary fields (title, description, category, year, dateApproximate,
 * dateCertainty, source, sourceUrl, historicalQualification, referenceYearRationale)
 * are resolved directly from the single source of truth: server/data/historicalCards.ts.
 * This module is strictly lazy-loaded behind import.meta.env.DEV and excluded from production builds.
 */
const EXPANSION_40_VISUAL_AUDITS: Expansion40VisualAuditRecord[] = [
  // TANDA 1 — ORÍGENES DE LA CIVILIZACIÓN
  {
    id: 'vidrio_soplado',
    order: 1,
    batch: 1,
    assetUrl: '/src/assets/images/e4_vidrio_soplado_1797534571044.jpg',
    fileId: 'e4_vidrio_soplado_1797534571044.jpg',
    scores: {
      identificacion: 4.7,
      protagonismo: 4.6,
      dibujo: 4.8,
      composicion: 4.6,
      fidelidad: 4.8,
      ligneClaire: 4.9,
      legibilidad: 4.7,
      coherenciaCromatica: 4.9,
    },
    average: 4.75,
    status: 'aprobada',
    artDirectorNote:
      'Botellas de vidrio verdoso translúcido con caña de soplado y horno romano en Ligne Claire limpia, sin texto ni bordes.',
  },
  {
    id: 'aparicion_agricultura',
    order: 2,
    batch: 1,
    assetUrl: '/src/assets/images/e4_aparicion_agricultura_1797534573053.jpg',
    fileId: 'e4_aparicion_agricultura_1797534573053.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 4.9,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.89,
    status: 'aprobada',
    artDirectorNote:
      'Hoz neolítica de sílex y madera junto a gavillas de trigo y piedra de moler; silueta ejemplar a tamaño carta.',
  },
  {
    id: 'escritura_cuneiforme',
    order: 3,
    batch: 1,
    assetUrl: '/src/assets/images/e4_escritura_cuneiforme_1797534575164.jpg',
    fileId: 'e4_escritura_cuneiforme_1797534575164.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 4.9,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.91,
    status: 'aprobada',
    artDirectorNote:
      'Tablilla de arcilla cuadriculada con cuñas abstractas y cálamo de caña; lectura inmediata incluso en miniatura.',
  },
  {
    id: 'domesticacion_ovejas',
    order: 4,
    batch: 1,
    assetUrl: '/src/assets/images/e4_domesticacion_ovejas_1797534576336.jpg',
    fileId: 'e4_domesticacion_ovejas_1797534576336.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 4.8,
      dibujo: 4.8,
      composicion: 4.8,
      fidelidad: 4.6,
      ligneClaire: 4.9,
      legibilidad: 4.9,
      coherenciaCromatica: 4.8,
    },
    average: 4.81,
    status: 'aprobada',
    artDirectorNote:
      'Ovejas lanudas junto a cercado rústico y colinas del Próximo Oriente con contorno de tinta uniforme.',
  },
  {
    id: 'asentamiento_jerico',
    order: 5,
    batch: 1,
    assetUrl: '/src/assets/images/e4_asentamiento_jerico_1797534576853.jpg',
    fileId: 'e4_asentamiento_jerico_1797534576853.jpg',
    scores: {
      identificacion: 4.7,
      protagonismo: 4.8,
      dibujo: 4.8,
      composicion: 4.8,
      fidelidad: 4.5,
      ligneClaire: 4.9,
      legibilidad: 4.8,
      coherenciaCromatica: 4.9,
    },
    average: 4.78,
    status: 'aprobada',
    artDirectorNote:
      'Torre circular neolítica de piedra y casas circulares de adobe con paleta ocre y salvia coherente.',
  },
  {
    id: 'gatos_antiguo_egipto',
    order: 6,
    batch: 1,
    assetUrl: '/src/assets/images/e4_gatos_antiguo_egipto_1797534577619.jpg',
    fileId: 'e4_gatos_antiguo_egipto_1797534577619.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 5.0,
    },
    average: 4.93,
    status: 'aprobada',
    artDirectorNote:
      'Gato egipcio sentado con collar de fayenza azul prusia junto a cesta de papiro y arquitectura de arenisca.',
  },

  // TANDA 2 — OBJETOS DE LA VIDA COTIDIANA
  {
    id: 'naipes_europa',
    order: 7,
    batch: 2,
    assetUrl: '/src/assets/images/e4_naipes_europa_1797534613649.jpg',
    fileId: 'e4_naipes_europa_1797534613649.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 4.9,
      legibilidad: 4.8,
      coherenciaCromatica: 4.9,
    },
    average: 4.9,
    status: 'aprobada',
    artDirectorNote:
      'Abanico de naipes históricos en papel sin numerales ni letras; composición editorial nítida.',
  },
  {
    id: 'cepillo_dientes_cerdas',
    order: 8,
    batch: 2,
    assetUrl: '/src/assets/images/e4_cepillo_dientes_cerdas_1797534614063.jpg',
    fileId: 'e4_cepillo_dientes_cerdas_1797534614063.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.8,
      fidelidad: 4.8,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.9,
    status: 'aprobada',
    artDirectorNote:
      'Cepillo de mango de hueso tallado con cerdas naturales sobre tocador de madera y cuenco de cerámica.',
  },
  {
    id: 'cerraduras_antiguas',
    order: 9,
    batch: 2,
    assetUrl: '/src/assets/images/e4_cerraduras_antiguas_1797534612915.jpg',
    fileId: 'e4_cerraduras_antiguas_1797534612915.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 4.9,
      dibujo: 4.8,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 4.9,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.89,
    status: 'aprobada',
    artDirectorNote:
      'Mecanismo de madera de pasadores móviles con llave dentada en corte limpio de museo técnico.',
  },
  {
    id: 'desarrollo_pergamino',
    order: 10,
    batch: 2,
    assetUrl: '/src/assets/images/e4_desarrollo_pergamino_1797534616288.jpg',
    fileId: 'e4_desarrollo_pergamino_1797534616288.jpg',
    scores: {
      identificacion: 4.8,
      protagonismo: 4.8,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 4.9,
      legibilidad: 4.7,
      coherenciaCromatica: 4.9,
    },
    average: 4.85,
    status: 'aprobada',
    artDirectorNote:
      'Bastidor tensando piel de pergamino con cuchilla de raspado lunellum y rollo limpio sin letras.',
  },
  {
    id: 'cuchillo_mesa_1669',
    order: 11,
    batch: 2,
    assetUrl: '/src/assets/images/e4_cuchillo_mesa_1669_1797534618233.jpg',
    fileId: 'e4_cuchillo_mesa_1669_1797534618233.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 4.9,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.9,
    status: 'aprobada',
    artDirectorNote:
      'Cuchillo de mesa barroco de punta redondeada junto a plato de peltre y sello lacrado bermellón.',
  },
  {
    id: 'calcetines_antinopolis',
    order: 12,
    batch: 2,
    assetUrl: '/src/assets/images/e4_calcetines_antinopolis_1797534619153.jpg',
    fileId: 'e4_calcetines_antinopolis_1797534619153.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 5.0,
    },
    average: 4.96,
    status: 'aprobada',
    artDirectorNote:
      'Par de calcetines de lana bermellón con puntera dividida para sandalia; sobresaliente a tamaño carta.',
  },

  // TANDA 3 — CIENCIA E INSTRUMENTOS
  {
    id: 'microscopio_compuesto',
    order: 13,
    batch: 3,
    assetUrl: '/src/assets/images/e4_microscopio_compuesto_1797534650134.jpg',
    fileId: 'e4_microscopio_compuesto_1797534650134.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 5.0,
      legibilidad: 4.8,
      coherenciaCromatica: 4.9,
    },
    average: 4.89,
    status: 'aprobada',
    artDirectorNote:
      'Microscopio compuesto temprano de latón y tubo de pergamino sobre trípode; línea clara impecable.',
  },
  {
    id: 'termometro_santorio',
    order: 14,
    batch: 3,
    assetUrl: '/src/assets/images/e4_termometro_santorio_1797534650624.jpg',
    fileId: 'e4_termometro_santorio_1797534650624.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 5.0,
      dibujo: 4.8,
      composicion: 4.8,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 4.8,
      coherenciaCromatica: 4.8,
    },
    average: 4.88,
    status: 'aprobada',
    artDirectorNote:
      'Termoscopio de vidrio soplado con columna bermellón y escala graduada sin números legibles.',
  },
  {
    id: 'gruas_griegas',
    order: 15,
    batch: 3,
    assetUrl: '/src/assets/images/e4_gruas_griegas_1797534654036.jpg',
    fileId: 'e4_gruas_griegas_1797534654036.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.91,
    status: 'aprobada',
    artDirectorNote:
      'Cabria griega de madera con poleas, torno y tenazas elevando un sillar de mármol con rigor mecánico.',
  },
  {
    id: 'lapiz_conte',
    order: 16,
    batch: 3,
    assetUrl: '/src/assets/images/e4_lapiz_conte_1797534654303.jpg',
    fileId: 'e4_lapiz_conte_1797534654303.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 4.9,
      dibujo: 4.8,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 4.9,
      legibilidad: 4.9,
      coherenciaCromatica: 4.8,
    },
    average: 4.88,
    status: 'aprobada',
    artDirectorNote:
      'Lápiz hexagonal de cedro terracota sin marcas sobre plano de dibujo, con virutas, grafito y arcilla.',
  },
  {
    id: 'codigo_morse',
    order: 17,
    batch: 3,
    assetUrl: '/src/assets/images/e4_codigo_morse_1797534657414.jpg',
    fileId: 'e4_codigo_morse_1797534657414.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 4.8,
      legibilidad: 4.9,
      coherenciaCromatica: 4.0,
    },
    average: 4.79,
    status: 'aprobada',
    artDirectorNote:
      'Manipulador de latón y cinta con puntos y rayas excelentes; observación honesta: fondo blanco neutro algo más frío que el crema #F5ECD7 estándar, legible y aprobado (media 4.79/5).',
  },
  {
    id: 'bicicleta_draisine',
    order: 18,
    batch: 3,
    assetUrl: '/src/assets/images/e4_bicicleta_draisine_1797534656239.jpg',
    fileId: 'e4_bicicleta_draisine_1797534656239.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 5.0,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.8,
    },
    average: 4.94,
    status: 'aprobada',
    artDirectorNote:
      'Fidelidad técnica impecable: draisina de madera con cero pedales y cero cadena, silueta nítida en miniatura.',
  },

  // TANDA 4 — TECNOLOGÍA Y COMUNICACIÓN
  {
    id: 'vuelo_gagarin',
    order: 19,
    batch: 4,
    assetUrl: '/src/assets/images/e4_vuelo_gagarin_1797534745600.jpg',
    fileId: 'e4_vuelo_gagarin_1797534745600.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 4.9,
      legibilidad: 5.0,
      coherenciaCromatica: 4.9,
    },
    average: 4.91,
    status: 'aprobada',
    artDirectorNote:
      'Módulo esférico Vostok sobre curvatura orbital azul prusia y crema; lectura instantánea sin rótulos.',
  },
  {
    id: 'magnavox_odyssey',
    order: 20,
    batch: 4,
    assetUrl: '/src/assets/images/e4_magnavox_odyssey_v2_1797534784555.jpg',
    fileId: 'e4_magnavox_odyssey_v2_1797534784555.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.91,
    status: 'corregida_aprobada',
    correctionNote:
      'Primer borrador rechazado durante inspección visual por incluir marco negro exterior y 3 mandos en vez de 2; eliminado y regenerado en v2 a sangrado completo con exactamente 2 mandos.',
    artDirectorNote:
      'Versión v2 corregida: sangrado total crema, consola con tarjeta de circuito verde y exactamente dos mandos con diales rotatorios.',
  },
  {
    id: 'lanzamiento_facebook',
    order: 21,
    batch: 4,
    assetUrl: '/src/assets/images/e4_lanzamiento_facebook_1797534747991.jpg',
    fileId: 'e4_lanzamiento_facebook_1797534747991.jpg',
    scores: {
      identificacion: 4.8,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.89,
    status: 'aprobada',
    artDirectorNote:
      'Objeto de época 100 % libre de marcas: portátil universitario 2004 con esquema geométrico azul prusia sin logotipos ni texto.',
  },
  {
    id: 'benz_motorwagen',
    order: 22,
    batch: 4,
    assetUrl: '/src/assets/images/e4_benz_motorwagen_1797534754338.jpg',
    fileId: 'e4_benz_motorwagen_1797534754338.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.94,
    status: 'aprobada',
    artDirectorNote:
      'Triciclo motorizado de radios metálicos, timón vertical y motor trasero en lámina técnica Ligne Claire impecable.',
  },
  {
    id: 'bolsa_basura',
    order: 23,
    batch: 4,
    assetUrl: '/src/assets/images/e4_bolsa_basura_1797534752733.jpg',
    fileId: 'e4_bolsa_basura_1797534752733.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 4.9,
    },
    average: 4.93,
    status: 'aprobada',
    artDirectorNote:
      'Cubo galvanizado revestido de bolsa verde salvia, bolsa anudada y rollo nuevo; claridad máxima a 136×102 px.',
  },
  {
    id: 'envase_leche_carton',
    order: 24,
    batch: 4,
    assetUrl: '/src/assets/images/e4_envase_leche_carton_1797534753231.jpg',
    fileId: 'e4_envase_leche_carton_1797534753231.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 4.9,
    },
    average: 4.94,
    status: 'aprobada',
    artDirectorNote:
      'Cartón gable-top con bandas geométricas azul prusia y bermellón sin marcas junto a vaso de leche.',
  },

  // TANDA 5 — CULTURA Y ENTRETENIMIENTO
  {
    id: 'croissant_paris',
    order: 25,
    batch: 5,
    assetUrl: '/src/assets/images/e4_croissant_paris_1797534810536.jpg',
    fileId: 'e4_croissant_paris_1797534810536.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 4.9,
    },
    average: 4.95,
    status: 'aprobada',
    artDirectorNote:
      'Croissant dorado en plato de porcelana fileteado de azul prusia sobre mármol parisino; excelente volumen.',
  },
  {
    id: 'oso_peluche',
    order: 26,
    batch: 5,
    assetUrl: '/src/assets/images/e4_oso_peluche_1797534809700.jpg',
    fileId: 'e4_oso_peluche_1797534809700.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 4.9,
    },
    average: 4.95,
    status: 'aprobada',
    artDirectorNote:
      'Oso antiguo de mohair ocre articulado con lazo bermellón sobre estante de roble; pieza de museo juguetero.',
  },
  {
    id: 'nacimiento_hip_hop',
    order: 27,
    batch: 5,
    assetUrl: '/src/assets/images/e4_nacimiento_hip_hop_1797534811793.jpg',
    fileId: 'e4_nacimiento_hip_hop_1797534811793.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.94,
    status: 'aprobada',
    artDirectorNote:
      'Doble giradiscos analógico con mezclador central y etiquetas ocre/bermellón en blanco, cero logotipos.',
  },
  {
    id: 'estreno_star_wars',
    order: 28,
    batch: 5,
    assetUrl: '/src/assets/images/e4_estreno_star_wars_v2_1797534838340.jpg',
    fileId: 'e4_estreno_star_wars_v2_1797534838340.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 4.9,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.91,
    status: 'corregida_aprobada',
    correctionNote:
      'Primer borrador rechazado durante inspección visual por incluir las letras «ADM» en un boleto de cine; eliminado y regenerado en v2 con bobina de 35 mm, celuloide estrellado y lente de proyector 100 % sin texto ni elementos protegidos.',
    artDirectorNote:
      'Versión v2 aprobada: 100 % IP-safe, cero texto, bobina de cine de 35 mm con fotogramas celestes genéricos y lente de latón.',
  },
  {
    id: 'album_thriller',
    order: 29,
    batch: 5,
    assetUrl: '/src/assets/images/e4_album_thriller_1797534815169.jpg',
    fileId: 'e4_album_thriller_1797534815169.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 5.0,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 5.0,
    },
    average: 4.96,
    status: 'aprobada',
    artDirectorNote:
      'Vinilo LP de 1982 deslizando desde funda geométrica original bermellón/crema/carbón junto a brazo de tocadiscos; 100 % IP-safe.',
  },
  {
    id: 'superman_action_comics',
    order: 30,
    batch: 5,
    assetUrl: '/src/assets/images/e4_superman_action_comics_1797534815730.jpg',
    fileId: 'e4_superman_action_comics_1797534815730.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 4.9,
      fidelidad: 4.8,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 4.9,
    },
    average: 4.93,
    status: 'aprobada',
    artDirectorNote:
      'Cuaderno grapado de papel prensa de 1938 con portada Art Déco abstracta de rayos solares y rascacielos genéricos; cero personajes ni emblemas protegidos.',
  },

  // TANDA 6 — GRANDES ACONTECIMIENTOS HISTÓRICOS
  {
    id: 'incursion_lindisfarne',
    order: 31,
    batch: 6,
    assetUrl: '/src/assets/images/e4_incursion_lindisfarne_1797534870327.jpg',
    fileId: 'e4_incursion_lindisfarne_1797534870327.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 4.9,
      composicion: 5.0,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 5.0,
    },
    average: 4.98,
    status: 'aprobada',
    artDirectorNote:
      'Drakkar vikingo de vela rayada ocre-bermellón aproximándose a la abadía costera; lámina editorial de referencia.',
  },
  {
    id: 'ascenso_cleopatra_vii',
    order: 32,
    batch: 6,
    assetUrl: '/src/assets/images/e4_ascenso_cleopatra_vii_1797534872203.jpg',
    fileId: 'e4_ascenso_cleopatra_vii_1797534872203.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 5.0,
      dibujo: 5.0,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 5.0,
    },
    average: 4.95,
    status: 'aprobada',
    artDirectorNote:
      'Diadema real áurea con cobra ureo incrustada en lapislázuli y cetro lotiforme sobre pedestal de arenisca.',
  },
  {
    id: 'hundimiento_titanic',
    order: 33,
    batch: 6,
    assetUrl: '/src/assets/images/e4_hundimiento_titanic_1797534874193.jpg',
    fileId: 'e4_hundimiento_titanic_1797534874193.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 5.0,
      composicion: 5.0,
      fidelidad: 5.0,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 4.9,
    },
    average: 4.99,
    status: 'aprobada',
    artDirectorNote:
      'Transatlántico de cuatro chimeneas ocre-negro junto a iceberg en mar azul prusia, cero texto en casco.',
  },
  {
    id: 'juicios_salem',
    order: 34,
    batch: 6,
    assetUrl: '/src/assets/images/e4_juicios_salem_1797534874354.jpg',
    fileId: 'e4_juicios_salem_1797534874354.jpg',
    scores: {
      identificacion: 4.9,
      protagonismo: 4.9,
      dibujo: 5.0,
      composicion: 4.9,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.93,
    status: 'aprobada',
    artDirectorNote:
      'Expediente judicial colonial lacrado con sello bermellón, pluma de ganso, tintero y mazo; sobrio y sin texto legible.',
  },
  {
    id: 'gran_incendio_roma',
    order: 35,
    batch: 6,
    assetUrl: '/src/assets/images/e4_gran_incendio_roma_1797534877012.jpg',
    fileId: 'e4_gran_incendio_roma_1797534877012.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 5.0,
      composicion: 5.0,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 4.9,
      coherenciaCromatica: 4.9,
    },
    average: 4.96,
    status: 'aprobada',
    artDirectorNote:
      'Arcadas y templos corintios romanos recortados ante llamas planas bermellón-ocre y humo crema sobre cielo nocturno.',
  },
  {
    id: 'gran_muralla_qin',
    order: 36,
    batch: 6,
    assetUrl: '/src/assets/images/e4_gran_muralla_qin_1797534876963.jpg',
    fileId: 'e4_gran_muralla_qin_1797534876963.jpg',
    scores: {
      identificacion: 5.0,
      protagonismo: 5.0,
      dibujo: 5.0,
      composicion: 5.0,
      fidelidad: 4.9,
      ligneClaire: 5.0,
      legibilidad: 5.0,
      coherenciaCromatica: 5.0,
    },
    average: 4.99,
    status: 'aprobada',
    artDirectorNote:
      'Muralla fronteriza de tierra apisonada y piedra ocre con atalayas serpenteando crestas salvia y pizarra.',
  },
];

const MASTER_BY_ID = new Map<string, HistoricalCardRecord>(
  DEMO_UNIVERSAL_HISTORY_PACK.cards.map((card) => [card.id, card])
);

export const EXPANSION_40_CARDS: Expansion40CardItem[] = EXPANSION_40_VISUAL_AUDITS.map(
  (audit) => {
    const master = MASTER_BY_ID.get(audit.id);
    if (!master) {
      throw new Error(`Carta de expansión no encontrada en catálogo maestro: ${audit.id}`);
    }
    const dateApproximate = Boolean(master.dateApproximate);
    return {
      ...audit,
      batchTitle: EXPANSION_40_BATCH_TITLES[audit.batch],
      title: master.title,
      description: master.description,
      category: master.category,
      year: master.year,
      dateApproximate,
      referenceYearLabel: formatHistoricalYear(master.year, dateApproximate),
      dateCertainty: master.dateCertainty ?? 'exacta',
      source: master.source,
      sourceUrl: master.sourceUrl ?? '',
      historicalQualification: master.historicalQualification ?? '',
      referenceYearRationale: master.referenceYearRationale ?? '',
    };
  }
);
