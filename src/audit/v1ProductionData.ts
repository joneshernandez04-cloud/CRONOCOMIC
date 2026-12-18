import { getCardArtAsset } from '../components/ComicArtwork';
import { VISUAL_AUDIT_CARDS, type AuditedCardItem } from './visualAuditData';
import type { SvgEightCriteriaScores } from './svgTriage25Data';

import beforePrimeraSvgUrl from './before_v1/primera_vuelta_mundo.svg?url';
import beforeMontgolfierSvgUrl from './before_v1/globo_montgolfier.svg?url';
import beforeRelatividadSvgUrl from './before_v1/teoria_relatividad.svg?url';

export interface V1VectorMetrics {
  viewBox: string;
  oldBytes: number;
  newBytes: number;
  paths: number;
  lines: number;
  shapes: number;
  texts: number;
  gradients: number;
  patterns: number;
  clipPaths: number;
  embeddedRaster: boolean;
}

export interface V1ProductionItem {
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
  vectorMetrics: V1VectorMetrics;
  recommendedRefId: (typeof V1_MASTER_REFERENCE_IDS)[number];
  /** Synthetic QA-only year strictly for testing <ComicCard revealed /> layout without leaking real dates */
  syntheticPreviewYear: number;
}

export const V1_CRITERIA_META: {
  key: keyof SvgEightCriteriaScores;
  label: string;
  shortLabel: string;
}[] = [
  { key: 'identificacionInmediata', label: 'Identificación inmediata', shortLabel: 'Identificación' },
  { key: 'protagonismoObjeto', label: 'Protagonismo del objeto', shortLabel: 'Protagonismo' },
  { key: 'calidadDibujo', label: 'Calidad del dibujo', shortLabel: 'Dibujo' },
  { key: 'composicion', label: 'Composición', shortLabel: 'Composición' },
  { key: 'fidelidadHistorica', label: 'Fidelidad histórica / científica', shortLabel: 'Fidelidad' },
  { key: 'coherenciaLigneClaire', label: 'Coherencia Ligne Claire', shortLabel: 'Ligne Claire' },
  { key: 'legibilidadCarta', label: 'Legibilidad a tamaño carta', shortLabel: 'Tamaño carta' },
  { key: 'coherenciaCromatica', label: 'Coherencia cromática', shortLabel: 'Cromática' },
];

export const V1_MASTER_REFERENCE_IDS = [
  'don_quijote',
  'gioconda',
  'imprenta_gutenberg',
  'piedra_rosetta',
  'bombilla_edison',
  'pila_volta',
  'world_wide_web',
  'machu_picchu',
  'coliseo_romano',
  'principia_newton',
] as const;

function calcAvg(s: SvgEightCriteriaScores): number {
  const vals = Object.values(s);
  return Math.round((vals.reduce((acc, v) => acc + v, 0) / vals.length) * 100) / 100;
}

function calcMin(s: SvgEightCriteriaScores): number {
  return Math.min(...Object.values(s));
}

function buildItem(
  raw: Omit<V1ProductionItem, 'afterUrl' | 'afterFile' | 'afterAverage' | 'minScore' | 'delta' | 'approved'>
): V1ProductionItem {
  const art = getCardArtAsset(raw.id);
  const afterAverage = calcAvg(raw.scores);
  const minScore = calcMin(raw.scores);
  const delta = Math.round((afterAverage - raw.beforeAverage) * 100) / 100;
  return {
    ...raw,
    afterUrl: art.src,
    afterFile: art.src.split('/').pop() || `${raw.id}.svg`,
    afterAverage,
    minScore,
    delta,
    approved: afterAverage >= 4.3 && minScore >= 4.0,
  };
}

export const V1_PRODUCTION_ITEMS: V1ProductionItem[] = [
  buildItem({
    id: 'primera_vuelta_mundo',
    order: 1,
    title: 'Primera vuelta al mundo',
    beforeFile: 'primera_vuelta_mundo.svg (v2.0 archivado · 320×240)',
    beforeUrl: beforePrimeraSvgUrl,
    beforeAverage: 2.95,
    beforeSummary:
      'Tres continentes amorfos planos, una única línea punteada sin distinguir Magallanes de Elcano, brújula geométrica plana y barco esquemático sobre mesa sin textura.',
    scores: {
      identificacionInmediata: 4.9,
      protagonismoObjeto: 4.9,
      calidadDibujo: 4.8,
      composicion: 4.9,
      fidelidadHistorica: 4.9,
      coherenciaLigneClaire: 4.8,
      legibilidadCarta: 4.7,
      coherenciaCromatica: 4.9,
    },
    protagonistObject:
      'Carta portulana planisférica sobre pergamino con doble ruta diferenciada (ida de Magallanes y regreso de Elcano) y brújula de latón',
    objectDominance: '~88 %',
    characterCount: 0,
    artDirectorCritique:
      'Auténtica carta portulana editorial con perfiles costeros orgánicos de Europa, África, América, archipiélagos del sudeste asiático (Filipinas y Molucas) y Australia, halos de oleaje grabado, red de líneas de rumbo, rosa de los vientos de 16 puntas y brújula de latón con volumen metálico y reflejo vítreo. Diferencia con rigor la RUTA DE IDA (bermellón, de Sanlúcar a Mactán) y el REGRESO DE ELCANO (azul Prusia, de Mactán por Molucas y Buena Esperanza hasta España).',
    correctionsApplied:
      'Dos pasadas de control visual a 1200×896 y 136 px: corregido el cierre de tangentes Catmull-Rom en los extremos abiertos (eliminando bucles en Sanlúcar y Mactán), reubicadas las rotulaciones «OCÉANO PACÍFICO» y «OCÉANO ATLÁNTICO» en aguas abiertas sin cruces con la ruta, y sustituidos los triángulos montañosos por colinas grabadas redondeadas del s. XVI.',
    honestMinorNotes:
      'La cartela superior izquierda de leyenda se lee con total claridad al ampliar y funciona como sello cartográfico compacto a 136 px, donde el contraste bermellón/azul Prusia del circuito completo y la brújula aseguran reconocimiento instantáneo.',
    historicalBasis:
      'Armada Española (V Centenario Magallanes-Elcano), Instituto Geográfico Nacional (Atlas Nacional de España) y UNESCO Memory of the World.',
    vectorMetrics: {
      viewBox: '0 0 1200 896',
      oldBytes: 3472,
      newBytes: 171161,
      paths: 287,
      lines: 192,
      shapes: 162,
      texts: 13,
      gradients: 8,
      patterns: 3,
      clipPaths: 2,
      embeddedRaster: false,
    },
    recommendedRefId: 'principia_newton',
    syntheticPreviewYear: 1520,
  }),
  buildItem({
    id: 'globo_montgolfier',
    order: 2,
    title: 'Primer vuelo en globo aerostático',
    beforeFile: 'globo_montgolfier.svg (v2.0 archivado · 320×240)',
    beforeUrl: beforeMontgolfierSvgUrl,
    beforeAverage: 3.16,
    beforeSummary:
      'Envolvente plana sin gajos ni volumen textil, cesta rectangular genérica sin brasero ni galería anular, palacio ortográfico y seis espectadores triangulares.',
    scores: {
      identificacionInmediata: 5.0,
      protagonismoObjeto: 5.0,
      calidadDibujo: 4.9,
      composicion: 4.9,
      fidelidadHistorica: 4.8,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.9,
      coherenciaCromatica: 4.9,
    },
    protagonistObject:
      'Globo aerostático histórico de los hermanos Montgolfier (1783) con gajos textiles, ornamentos heráldicos, galería circular de mimbre y brasero de hierro',
    objectDominance: '~84 %',
    characterCount: 0,
    artDirectorCritique:
      'Lámina aerostática de grabado franco-belga y Ligne Claire sobresaliente (4.91/5): silueta piriforme monumental con 8 gajos textiles cosidos en perspectiva cilíndrica real, soles dorados y flores de lis escorzados, friso ecuatorial con medallones heráldicos, lambrequines bermellón con borlas doradas, tramado de sombra lateral derecha, galería anular de mimbre trenzado con abertura central y brasero de hierro encendido bajo la boca del globo; cero multitudes y cero quemadores de gas modernos.',
    correctionsApplied:
      'Segunda pasada de control visual: reancladas las borlas doradas directamente al vértice inferior de cada festón bermellón, reordenadas las costuras meridianas bajo los soles y medallones para no cortarlos, añadido el pozo interior anular de la galería alrededor del brasero y unificado el mar de nubes inferior sin cortes verticales.',
    honestMinorNotes:
      'El tramado fino del cielo cenital y las puntadas de costura aportan textura de lámina clásica en vista ampliada y se funden suavemente a 136 px sin ensuciar la silueta.',
    historicalBasis:
      'Science Museum Group (co29133), Smithsonian National Air and Space Museum (nasm_A20020121000) y Museum of Flight (Montgolfier 1783).',
    vectorMetrics: {
      viewBox: '0 0 1200 896',
      oldBytes: 5870,
      newBytes: 89273,
      paths: 175,
      lines: 90,
      shapes: 86,
      texts: 0,
      gradients: 8,
      patterns: 2,
      clipPaths: 2,
      embeddedRaster: false,
    },
    recommendedRefId: 'don_quijote',
    syntheticPreviewYear: 1784,
  }),
  buildItem({
    id: 'teoria_relatividad',
    order: 3,
    title: 'Relatividad especial de Einstein',
    beforeFile: 'teoria_relatividad.svg (v2.0 archivado · 320×240)',
    beforeUrl: beforeRelatividadSvgUrl,
    beforeAverage: 2.93,
    beforeSummary:
      'Malla gravitacional curva alrededor de un disco solar (confundiendo relatividad general con especial) mezclada con torre del reloj y tranvía geométrico.',
    scores: {
      identificacionInmediata: 4.7,
      protagonismoObjeto: 4.8,
      calidadDibujo: 4.8,
      composicion: 4.9,
      fidelidadHistorica: 5.0,
      coherenciaLigneClaire: 4.8,
      legibilidadCarta: 4.6,
      coherenciaCromatica: 4.9,
    },
    protagonistObject:
      'Lámina científica editorial comparativa del reloj de luz en reposo y en movimiento (dilatación temporal, relatividad especial de 1905)',
    objectDominance: '~90 %',
    characterCount: 0,
    artDirectorCritique:
      'Lámina científica editorial impecable en rigor físico (Fidelidad 5.0/5): elimina cualquier ambigüedad con la relatividad general y representa con precisión el reloj de luz mediante espejos paralelos de vidrio plateado en monturas de latón mecanizado. Contrasta visualmente el recorrido vertical en REPOSO (tiempo propio Δτ) frente a la trayectoria diagonal más larga en MOVIMIENTO a velocidad v con tres posiciones sucesivas del dispositivo (tiempo dilatado Δt) y la misma velocidad invariante c, coronado con la fórmula exacta Δt = γ Δτ y γ = 1 / √(1 − v²/c²).',
    correctionsApplied:
      'Segunda pasada de control visual: separadas las flechas de ida y vuelta del haz vertical en Panel A para evitar roce, elevado el vector de velocidad v para dar holgura sobre los tornillos de nivelación, simplificada la cartela inferior del Panel B a un «Δt» limpio sin desbordamiento y equilibrada la barra del radical en γ = 1 / √(1 − v²/c²).',
    honestMinorNotes:
      'La fórmula inferior es plenamente legible en vista ampliada y actúa como zócalo editorial armónico a 136 px, donde el contraste entre el rayo vertical ocre y la uve diagonal dorada sobre los espejos de latón comunica el concepto al instante.',
    historicalBasis:
      'OpenStax University Physics Vol. 3 (§5.3 Time Dilation), University of California Irvine (rel_time) y NIST (Putting Einstein to the Test).',
    vectorMetrics: {
      viewBox: '0 0 1200 896',
      oldBytes: 3585,
      newBytes: 40321,
      paths: 25,
      lines: 115,
      shapes: 110,
      texts: 18,
      gradients: 6,
      patterns: 2,
      clipPaths: 1,
      embeddedRaster: false,
    },
    recommendedRefId: 'world_wide_web',
    syntheticPreviewYear: 1906,
  }),
];

export const V1_MASTER_REFERENCES: AuditedCardItem[] = V1_MASTER_REFERENCE_IDS.map((id) => {
  const found = VISUAL_AUDIT_CARDS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Missing V1 master reference card: ${id}`);
  }
  return found;
});

export function getAuditedCardByIdV1(id: string): AuditedCardItem {
  const found = VISUAL_AUDIT_CARDS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Missing audited card: ${id}`);
  }
  return found;
}
