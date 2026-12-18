import { getCardArtAsset } from '../components/ComicArtwork';
import { VISUAL_AUDIT_CARDS, type AuditedCardItem } from './visualAuditData';
import type { SvgEightCriteriaScores } from './svgTriage25Data';

import beforeWrightSvgUrl from './before_r4/vuelo_wright.svg?url';
import beforeWattSvgUrl from './before_r4/maquina_vapor_watt.svg?url';
import beforeRocketSvgUrl from './before_r4/locomotora_stephenson.svg?url';
import beforeMachuSvgUrl from './before_r4/machu_picchu.svg?url';
import beforeColonSvgUrl from './before_r4/llegada_america.svg?url';
import beforeColiseoSvgUrl from './before_r4/coliseo_romano.svg?url';

export interface R4ProductionItem {
  id: string;
  order: number;
  title: string;
  beforeFile: string;
  beforeUrl: string;
  beforeAverage: number;
  beforeSummary: string;
  afterFile: string;
  afterUrl: string;
  scores: SvgEightCriteriaScores;
  afterAverage: number;
  minScore: number;
  delta: number;
  approved: boolean;
  protagonistObject: string;
  objectDominance: string;
  characterCount: number;
  artDirectorCritique: string;
  correctionsApplied: string;
  honestMinorNotes: string;
  historicalBasis: string;
  recommendedRefId: (typeof R4_MASTER_REFERENCE_IDS)[number];
  /** Synthetic QA-only year strictly for testing <ComicCard revealed /> layout without leaking real dates */
  syntheticPreviewYear: number;
}

export const R4_CRITERIA_META: {
  key: keyof SvgEightCriteriaScores;
  label: string;
  shortLabel: string;
}[] = [
  { key: 'identificacionInmediata', label: 'Identificación inmediata', shortLabel: 'Identificación' },
  { key: 'protagonismoObjeto', label: 'Protagonismo del objeto', shortLabel: 'Protagonismo' },
  { key: 'calidadDibujo', label: 'Calidad del dibujo', shortLabel: 'Dibujo' },
  { key: 'composicion', label: 'Composición', shortLabel: 'Composición' },
  { key: 'fidelidadHistorica', label: 'Fidelidad histórica', shortLabel: 'Fidelidad' },
  { key: 'coherenciaLigneClaire', label: 'Coherencia Ligne Claire', shortLabel: 'Ligne Claire' },
  { key: 'legibilidadCarta', label: 'Legibilidad a tamaño carta', shortLabel: 'Tamaño carta' },
  { key: 'coherenciaCromatica', label: 'Coherencia cromática', shortLabel: 'Cromática' },
];

export const R4_MASTER_REFERENCE_IDS = [
  'don_quijote',
  'rayos_x',
  'piedra_rosetta',
  'vacuna_jenner',
  'arpanet_mensaje',
  'bombilla_edison',
  'pila_volta',
  'guernica_picasso',
  'estructura_adn',
  'world_wide_web',
  'telefono_bell',
  'origen_especies',
  'juegos_olimpicos',
  'papel_cai_lun',
  'revolucion_francesa',
  'telescopio_galileo',
] as const;

function calcAvg(s: SvgEightCriteriaScores): number {
  const vals = Object.values(s);
  return Math.round((vals.reduce((acc, v) => acc + v, 0) / vals.length) * 100) / 100;
}

function calcMin(s: SvgEightCriteriaScores): number {
  return Math.min(...Object.values(s));
}

function buildItem(
  raw: Omit<R4ProductionItem, 'afterUrl' | 'afterFile' | 'afterAverage' | 'minScore' | 'delta' | 'approved'>
): R4ProductionItem {
  const art = getCardArtAsset(raw.id);
  const afterAverage = calcAvg(raw.scores);
  const minScore = calcMin(raw.scores);
  const delta = Math.round((afterAverage - raw.beforeAverage) * 100) / 100;
  return {
    ...raw,
    afterUrl: art.src,
    afterFile: art.src.split('/').pop() || `${raw.id}.jpg`,
    afterAverage,
    minScore,
    delta,
    approved: afterAverage >= 4.3 && minScore >= 4.0,
  };
}

export const R4_PRODUCTION_ITEMS: R4ProductionItem[] = [
  buildItem({
    id: 'vuelo_wright',
    order: 1,
    title: 'Primer vuelo de los hermanos Wright',
    beforeFile: 'vuelo_wright.svg (archivado)',
    beforeUrl: beforeWrightSvgUrl,
    beforeAverage: 2.83,
    beforeSummary:
      'Biplano simplificado sin motor ni hélices con Orville reducido a un óvalo y Wilbur dibujado como figura de palos sobre franjas lisas.',
    scores: {
      identificacionInmediata: 4.8,
      protagonismoObjeto: 4.9,
      calidadDibujo: 4.8,
      composicion: 4.8,
      fidelidadHistorica: 4.9,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.7,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Biplano canard Wright Flyer de 1903 sobre patines de madera en vuelo rasante',
    objectDominance: '~78 %',
    characterCount: 0,
    artDirectorCritique:
      'Fidelidad aeronáutica extraordinaria: alas biplano de muselina crema con costillas visibles, doble elevador delantero (canard), doble timón trasero móvil, motor de 4 cilindros con doble hélice propulsora accionada por cadenas y patines curvos de madera sin ruedas ni personajes, proyectando sombra limpia sobre la arena de Kitty Hawk.',
    correctionsApplied:
      'Aprobada en primera revisión a 1200 × 896 px exactos, sangrado completo verificado en los cuatro bordes, cero texto y cero artefactos.',
    honestMinorNotes:
      'En carta de mano (~136 px) los cables tensores cruzados entre alas son finísimos, aunque la silueta del biplano canard y su sombra mantienen lectura inmediata.',
    historicalBasis:
      'Referencia Smithsonian National Air and Space Museum (1903 Wright Flyer · arquitectura canard de patines y doble hélice trasera).',
    recommendedRefId: 'telescopio_galileo',
    syntheticPreviewYear: 1900,
  }),
  buildItem({
    id: 'maquina_vapor_watt',
    order: 2,
    title: 'Máquina de vapor de James Watt',
    beforeFile: 'maquina_vapor_watt.svg (archivado)',
    beforeUrl: beforeWattSvgUrl,
    beforeAverage: 2.8,
    beforeSummary:
      'Alzado ortogonal plano de 33 primitivas tipo esquema de enciclopedia escolar sin perspectiva 3D, textura metálica ni volumen.',
    scores: {
      identificacionInmediata: 4.7,
      protagonismoObjeto: 4.9,
      calidadDibujo: 4.8,
      composicion: 4.8,
      fidelidadHistorica: 4.7,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.6,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Máquina de vapor estacionaria de balancín de Boulton & Watt con condensador separado',
    objectDominance: '~80 %',
    characterCount: 0,
    artDirectorCritique:
      'Salto categórico del diagrama 2D a una lámina industrial de álbum europeo: gran balancín oscilante superior, cilindro vertical de vapor, condensador separado con depósito de agua fría claramente diferenciable y conectado mediante tuberías de cobre, y gran volante de inercia radiado en hierro fundido sobre basamento de sillería.',
    correctionsApplied:
      'Aprobada en primera revisión a 1200 × 896 px exactos, sangrado completo, cero operarios y cero rotulación generada.',
    honestMinorNotes:
      'La densidad de varillas y engranajes junto al volante exige una lectura ligeramente más atenta en tamaño mínimo de línea temporal, compensada por la silueta inconfundible del balancín y el volante.',
    historicalBasis:
      'Referencias Science Museum Group (Boulton & Watt rotative beam engine · condensador separado de finales del s. XVIII).',
    recommendedRefId: 'pila_volta',
    syntheticPreviewYear: 1770,
  }),
  buildItem({
    id: 'locomotora_stephenson',
    order: 3,
    title: 'Locomotora Rocket de Stephenson',
    beforeFile: 'locomotora_stephenson.svg (archivado)',
    beforeUrl: beforeRocketSvgUrl,
    beforeAverage: 2.91,
    beforeSummary:
      'Perfil lateral rígido de 27 primitivas con ruedas sin radios, caldera rectangular plana y tres bolas de humo simétricas.',
    scores: {
      identificacionInmediata: 4.8,
      protagonismoObjeto: 4.8,
      calidadDibujo: 4.8,
      composicion: 4.8,
      fidelidadHistorica: 4.4,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.8,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Locomotora de vapor histórica Rocket (1829) sobre tramo ferroviario de época',
    objectDominance: '~80 %',
    characterCount: 0,
    artDirectorCritique:
      'Presencia icónica en escorzo tres cuartos con máxima legibilidad a tamaño carta: chimenea vertical alta negra en el frente, caldera cilíndrica amarilla con zunchos metálicos, cilindros traseros inclinados de latón atacando las grandes ruedas motrices delanteras de radios amarillos, sin cabina cerrada y sobre tramo corto de vía histórica.',
    correctionsApplied:
      'Aprobada en primera revisión a 1200 × 896 px exactos, sangrado completo, cero maquinistas y cero letreros sobre la caldera.',
    honestMinorNotes:
      'Observación rigurosa de fidelidad (4.4/5): el cajón trasero de carbón y plataforma incorpora un compacto bastidor de dos ejes pequeños (integrando el ténder) en lugar del eje único trasero estricto 0-2-2 de la máquina desacoplada.',
    historicalBasis:
      'Referencias National Railway Museum / Science Museum (Stephenson’s Rocket · pruebas de Rainhill, 1829).',
    recommendedRefId: 'telefono_bell',
    syntheticPreviewYear: 1830,
  }),
  buildItem({
    id: 'machu_picchu',
    order: 4,
    title: 'Construcción de Machu Picchu',
    beforeFile: 'machu_picchu.svg (archivado)',
    beforeUrl: beforeMachuSvgUrl,
    beforeAverage: 3.04,
    beforeSummary:
      'Paisaje de 25 primitivas con montaña triangular partida en dos tonos, cuatro trapecios por andenes y una llama geométrica de elipse y palos.',
    scores: {
      identificacionInmediata: 4.9,
      protagonismoObjeto: 4.9,
      calidadDibujo: 4.8,
      composicion: 4.9,
      fidelidadHistorica: 4.8,
      coherenciaLigneClaire: 4.8,
      legibilidadCarta: 4.7,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Ciudadela inca de granito poligonal con andenes escalonados y perfil del Huayna Picchu',
    objectDominance: '~82 %',
    characterCount: 0,
    artDirectorCritique:
      'Panorámica editorial elevada de gran nobleza arquitectónica: mampostería poligonal inca en granito cálido, vanos trapezoidales, recintos con hastiales a dos aguas, andenes escalonados y escalinatas descendiendo en planos sucesivos, con el pico escarpado del Huayna Picchu y bruma andina en verde salvia apagado.',
    correctionsApplied:
      'Aprobada en primera revisión a 1200 × 896 px exactos, sangrado completo, cero turistas, cero llamas y cero senderos modernos.',
    honestMinorNotes:
      'A 136 px de ancho el sillar individual de los muros lejanos se funde en textura tonal, aunque el escalonamiento de andenes y la silueta del Huayna Picchu garantizan reconocimiento inmediato.',
    historicalBasis:
      'Referencias UNESCO World Heritage Centre (Historic Sanctuary of Machu Picchu · arquitectura inca en granito y andenería).',
    recommendedRefId: 'piedra_rosetta',
    syntheticPreviewYear: 1455,
  }),
  buildItem({
    id: 'llegada_america',
    order: 5,
    title: 'Expedición de Colón a América',
    beforeFile: 'llegada_america.svg (archivado)',
    beforeUrl: beforeColonSvgUrl,
    beforeAverage: 3.13,
    beforeSummary:
      'Nao simplificada de 24 primitivas sin jarcia sobre olas sinusoidales repetitivas frente a una isla desierta con palmera de cuatro rayas.',
    scores: {
      identificacionInmediata: 4.8,
      protagonismoObjeto: 4.8,
      calidadDibujo: 4.8,
      composicion: 4.9,
      fidelidadHistorica: 4.8,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.8,
      coherenciaCromatica: 4.9,
    },
    protagonistObject: 'Nao ibérica de finales del s. XV aproximándose a la costa habitada taína de Guanahaní',
    objectDominance: '~76 %',
    characterCount: 0,
    artDirectorCritique:
      'La lámina más equilibrada del lote (4.84/5): nao histórica de finales del siglo XV con castillos de proa y popa proporcionados, velas cuadradas crema y mesana latina (sin portas de cañón anacrónicas), navegando sobre mar azul Prusia editorial hacia una costa caribeña respetuosamente habitada con tres bohíos taínos de palma, parcelas ordenadas y dos canoas de madera en la orilla, sin personajes.',
    correctionsApplied:
      'Aprobada en primera revisión a 1200 × 896 px exactos, sangrado completo, sin estereotipos ni cruces forzadas en el velamen.',
    honestMinorNotes:
      'En carta de mano los bohíos y canoas de la playa quedan muy pequeños en segundo plano, cumpliendo su función de contexto histórico sin competir con la nao protagonista.',
    historicalBasis:
      'Referencias marítimas del s. XV (tipología de nao/carraca ibérica) y arqueología taína de Guanahaní (bohíos circulares y canoas monóxilas).',
    recommendedRefId: 'juegos_olimpicos',
    syntheticPreviewYear: 1490,
  }),
  buildItem({
    id: 'coliseo_romano',
    order: 6,
    title: 'Inauguración del Coliseo de Roma',
    beforeFile: 'coliseo_romano.svg (archivado)',
    beforeUrl: beforeColiseoSvgUrl,
    beforeAverage: 3.24,
    beforeSummary:
      'Arcadas repetidas ortogonalmente sin curvatura elíptica real y tres ciudadanos en toga reducidos a conos con esfera por cabeza.',
    scores: {
      identificacionInmediata: 4.9,
      protagonismoObjeto: 4.9,
      calidadDibujo: 4.8,
      composicion: 4.7,
      fidelidadHistorica: 4.7,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.9,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Anfiteatro Flavio (Coliseo) completo e intacto en su inauguración del año 80',
    objectDominance: '~82 %',
    characterCount: 0,
    artDirectorCritique:
      'Resuelve el requisito histórico clave con brillantez: presenta el Anfiteatro Flavio completamente íntegro (sin muros rotos ni ruinas modernas), con sus tres niveles superpuestos de arcadas en travertino cálido, cuarto piso ático completo con pilastras, vanos, escudos circulares de bronce y mástiles del velarium, dejando entrever la cávea interior superior y eliminando cualquier multitud.',
    correctionsApplied:
      'Aprobada en primera revisión a 1200 × 896 px exactos, sangrado completo, cero gladiadores y cero personas en primer plano.',
    honestMinorNotes:
      'El borde superior del anfiteatro queda cercano al margen alto para maximizar la escala monumental del edificio (82 % del cuadro), manteniendo siempre íntegros todos los mástiles del velarium.',
    historicalBasis:
      'Referencias Parco Archeologico del Colosseo y reconstrucciones del Anfiteatro Flavio íntegro en época de Tito (80 d. C.).',
    recommendedRefId: 'revolucion_francesa',
    syntheticPreviewYear: 85,
  }),
];

export const R4_MASTER_REFERENCES: AuditedCardItem[] = R4_MASTER_REFERENCE_IDS.map((id) => {
  const found = VISUAL_AUDIT_CARDS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Missing R4 master reference card: ${id}`);
  }
  return found;
});

export function getAuditedCardByIdR4(id: string): AuditedCardItem {
  const found = VISUAL_AUDIT_CARDS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Missing audited card: ${id}`);
  }
  return found;
}
