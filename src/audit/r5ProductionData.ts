import { getCardArtAsset } from '../components/ComicArtwork';
import { VISUAL_AUDIT_CARDS, type AuditedCardItem } from './visualAuditData';
import type { SvgEightCriteriaScores } from './svgTriage25Data';

import beforePanamaSvgUrl from './before_r5/canal_panama.svg?url';
import beforeLumiereSvgUrl from './before_r5/cine_lumiere.svg?url';
import beforePrincipiaSvgUrl from './before_r5/principia_newton.svg?url';
import beforeRocketR4Url from './before_r5/locomotora_stephenson_r4.jpg?url';

export interface R5ProductionItem {
  id: string;
  order: number;
  title: string;
  kind: 'new_r5' | 'reserve_fix';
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
  recommendedRefId: (typeof R5_MASTER_REFERENCE_IDS)[number];
  /** Synthetic QA-only year strictly for testing <ComicCard revealed /> layout without leaking real dates */
  syntheticPreviewYear: number;
}

export const R5_CRITERIA_META: {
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

export const R5_MASTER_REFERENCE_IDS = [
  'don_quijote',
  'origen_especies',
  'piedra_rosetta',
  'pila_volta',
  'world_wide_web',
  'maquina_vapor_watt',
  'coliseo_romano',
  'machu_picchu',
  'telefono_bell',
  'telescopio_galileo',
  'vuelo_wright',
  'llegada_america',
  'locomotora_stephenson',
  'imprenta_gutenberg',
] as const;

function calcAvg(s: SvgEightCriteriaScores): number {
  const vals = Object.values(s);
  return Math.round((vals.reduce((acc, v) => acc + v, 0) / vals.length) * 100) / 100;
}

function calcMin(s: SvgEightCriteriaScores): number {
  return Math.min(...Object.values(s));
}

function buildItem(
  raw: Omit<R5ProductionItem, 'afterUrl' | 'afterFile' | 'afterAverage' | 'minScore' | 'delta' | 'approved'>
): R5ProductionItem {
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

export const R5_PRODUCTION_ITEMS: R5ProductionItem[] = [
  buildItem({
    id: 'canal_panama',
    order: 1,
    title: 'Inauguración del Canal de Panamá',
    kind: 'new_r5',
    beforeFile: 'canal_panama.svg (archivado)',
    beforeUrl: beforePanamaSvgUrl,
    beforeAverage: 2.61,
    beforeSummary:
      'Solo 20 primitivas geométricas: el SS Ancón reducido a un trapecio rojo con rectángulos blancos y compuertas sin textura ni profundidad.',
    scores: {
      identificacionInmediata: 4.9,
      protagonismoObjeto: 4.9,
      calidadDibujo: 4.9,
      composicion: 4.9,
      fidelidadHistorica: 4.8,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.8,
      coherenciaCromatica: 4.9,
    },
    protagonistObject: 'Sistema original de esclusas de 1914 con compuertas de acero y vapor SS Ancón en tránsito',
    objectDominance: '~82 %',
    characterCount: 0,
    artDirectorCritique:
      'Infraestructura monumental de lectura instantánea: doble cámara de esclusa de 1914 en hormigón escalonado con rampas de tracción, enormes compuertas de acero remachado, mecanismo empotrado de apertura en el muro izquierdo y dos niveles de agua azul Prusia claramente diferenciados. El vapor histórico SS Ancón aporta escala sin robar protagonismo.',
    correctionsApplied:
      'Aprobada en primera revisión a 1200 × 896 px exactos, sangrado completo verificado, cero personas, cero contenedores ni grúas modernas.',
    honestMinorNotes:
      'El mecanismo de engranaje en el nicho del muro izquierdo resulta detallado al ampliar y más sutil a 136 px, donde el escalonamiento de las compuertas y el vapor siguen garantizando lectura inmediata.',
    historicalBasis:
      'Referencias Autoridad del Canal de Panamá (esclusas originales de 1914 y tránsito inaugural del SS Ancón, 15 de agosto de 1914).',
    recommendedRefId: 'machu_picchu',
    syntheticPreviewYear: 1915,
  }),
  buildItem({
    id: 'cine_lumiere',
    order: 2,
    title: 'Primera proyección de cine',
    kind: 'new_r5',
    beforeFile: 'cine_lumiere.svg (archivado)',
    beforeUrl: beforeLumiereSvgUrl,
    beforeAverage: 2.65,
    beforeSummary:
      'Caja marrón diminuta ocupando menos de un cuarto del encuadre, cinco espectadores geométricos y pantalla abstracta.',
    scores: {
      identificacionInmediata: 4.8,
      protagonismoObjeto: 4.9,
      calidadDibujo: 4.8,
      composicion: 4.8,
      fidelidadHistorica: 4.7,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.8,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Cinematógrafo Lumière compacto de 1895 sobre mesa de madera con proyección discreta',
    objectDominance: '~80 %',
    characterCount: 0,
    artDirectorCritique:
      'Objeto físico sólido de 1895 en caoba barnizada, placa frontal de hierro negro, objetivo de latón torneado, manivela manual simple de un solo brazo con empuñadura de madera, chasis superior con bobina pequeña de época y base sobria. El haz cálido único y la pequeña pantalla monocroma sobre pared azul Prusia contextualizan la proyección sin añadir sala ni público.',
    correctionsApplied:
      'Dos iteraciones de control del Director Artístico dentro del presupuesto: v1 descartada por manivela doble y pantalla flotante sobre la mesa; v2 descartada por haz trasero contradictorio; v3 aprobada tras depurar el plano azul Prusia de la pared para garantizar un único haz físico coherente desde la lente.',
    honestMinorNotes:
      'La pantalla colgada en la pared queda como evocación editorial discreta de la proyección histórica en segundo plano mientras el objetivo proyecta el haz limpio hacia el primer término.',
    historicalBasis:
      'Referencias Science Museum Group (co241514 · Lumière Cinématographe) y Museu del Cinema (Col·lecció Tomàs Mallol).',
    recommendedRefId: 'telefono_bell',
    syntheticPreviewYear: 1896,
  }),
  buildItem({
    id: 'principia_newton',
    order: 3,
    title: 'Principia Mathematica de Newton',
    kind: 'new_r5',
    beforeFile: 'principia_newton.svg (archivado)',
    beforeUrl: beforePrincipiaSvgUrl,
    beforeAverage: 2.73,
    beforeSummary:
      'Bodegón geométrico fragmentado entre ventana con manzano, esfera armilar plana, libro sin grosor y manzana circular.',
    scores: {
      identificacionInmediata: 4.9,
      protagonismoObjeto: 5.0,
      calidadDibujo: 4.8,
      composicion: 4.9,
      fidelidadHistorica: 4.9,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.8,
      coherenciaCromatica: 4.9,
    },
    protagonistObject: 'Primera edición física de Philosophiae Naturalis Principia Mathematica (Londres, 1687)',
    objectDominance: '~84 %',
    characterCount: 0,
    artDirectorCritique:
      'Cumbre editorial del lote (4.89/5): volumen científico del s. XVII encuadernado en cuero envejecido sobre mesa de nogal, abierto con un grabado geométrico limpio de órbita elíptica a la izquierda (cero letras ni fórmulas inventadas) y portada interior con tipografía serif clásica real en perspectiva exacta a la derecha, sin fecha ni manzanas.',
    correctionsApplied:
      'Flujo controlado en dos fases: generación del volumen con la página de portada completamente en blanco (0 texto IA) y composición tipográfica vectorial real (Liberation Serif Regular/Bold en perspectiva exacta con fusión Multiply: «PHILOSOPHIAE NATURALIS / PRINCIPIA MATHEMATICA» y «ISAACUS NEWTON», sin año).',
    honestMinorNotes:
      'El tamaño del titular «PRINCIPIA MATHEMATICA» prioriza legibilidad clara en tamaño real de carta (136 px) manteniendo la jerarquía y sobriedad de la portada original de 1687.',
    historicalBasis:
      'Referencias Caltech Archives (RB-IN1687-1) y Utrecht University Special Collections (primera edición de Londres, 1687).',
    recommendedRefId: 'don_quijote',
    syntheticPreviewYear: 1685,
  }),
];

export const R5_RESERVE_CORRECTIONS: R5ProductionItem[] = [
  buildItem({
    id: 'locomotora_stephenson',
    order: 4,
    title: 'Locomotora Rocket de Stephenson (Corrección mecánica de reserva)',
    kind: 'reserve_fix',
    beforeFile: 'locomotora_stephenson_r4.jpg (R4 archivado)',
    beforeUrl: beforeRocketR4Url,
    beforeAverage: 4.76,
    beforeSummary:
      'Anomalía mecánica confirmada en R4 (Fidelidad 4.4/5): el cajón trasero fundía el ténder contra el hogar sin rueda portadora próxima clara ni separación entre vehículos.',
    scores: {
      identificacionInmediata: 4.8,
      protagonismoObjeto: 4.8,
      calidadDibujo: 4.8,
      composicion: 4.8,
      fidelidadHistorica: 4.9,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.8,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Locomotora Rocket 0-2-2 con eje portador trasero visible y ténder independiente de 4 ruedas',
    objectDominance: '~80 %',
    characterCount: 0,
    artDirectorCritique:
      'Corrección selectiva quirúrgica que conserva íntegra la estética aprobada de R4 y resuelve la anomalía mecánica: la locomotora muestra inequívocamente su disposición 0-2-2 (un eje motor delantero con dos grandes ruedas y un eje portador posterior no acoplado con dos ruedas menores bajo el hogar) y detrás un ténder independiente de cuatro ruedas con tonel de agua y carbón claramente separado del bastidor.',
    correctionsApplied:
      '1 activo de la reserva selectiva R5 destinado exclusivamente a corregir la disposición 0-2-2 y la separación del ténder; Máquina de Watt inspeccionada y conservada intacta por ausencia de anomalías.',
    honestMinorNotes:
      'Se mantiene exactamente el mismo encuadre, luz, caldera amarilla y chimenea alta de R4 para evitar cualquier deriva estilística innecesaria.',
    historicalBasis:
      'Referencia National Railway Museum / Science Museum (Stephenson’s Rocket · configuración 0-2-2 con ténder separado).',
    recommendedRefId: 'maquina_vapor_watt',
    syntheticPreviewYear: 1830,
  }),
];

export const R5_ALL_DISPLAY_ITEMS: R5ProductionItem[] = [
  ...R5_PRODUCTION_ITEMS,
  ...R5_RESERVE_CORRECTIONS,
];

export const R5_MASTER_REFERENCES: AuditedCardItem[] = R5_MASTER_REFERENCE_IDS.map((id) => {
  const found = VISUAL_AUDIT_CARDS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Missing R5 master reference card: ${id}`);
  }
  return found;
});

export function getAuditedCardByIdR5(id: string): AuditedCardItem {
  const found = VISUAL_AUDIT_CARDS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Missing audited card: ${id}`);
  }
  return found;
}
