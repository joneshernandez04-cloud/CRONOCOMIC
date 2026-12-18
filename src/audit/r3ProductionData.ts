import { getCardArtAsset } from '../components/ComicArtwork';
import { VISUAL_AUDIT_CARDS, type AuditedCardItem } from './visualAuditData';
import type { SvgEightCriteriaScores } from './svgTriage25Data';

import beforeBellSvgUrl from './before_r3/telefono_bell.svg?url';
import beforeDarwinSvgUrl from './before_r3/origen_especies.svg?url';
import beforeOlimpiaSvgUrl from './before_r3/juegos_olimpicos.svg?url';
import beforePapelSvgUrl from './before_r3/papel_cai_lun.svg?url';
import beforeBastillaSvgUrl from './before_r3/revolucion_francesa.svg?url';
import beforeGalileoSvgUrl from './before_r3/telescopio_galileo.svg?url';

export interface R3ProductionItem {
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
  recommendedRefId: (typeof R3_MASTER_REFERENCE_IDS)[number];
  /** Synthetic QA-only year strictly for testing <ComicCard revealed /> layout without leaking real dates */
  syntheticPreviewYear: number;
}

export const R3_CRITERIA_META: {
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

export const R3_MASTER_REFERENCE_IDS = [
  'imprenta_gutenberg',
  'gioconda',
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
] as const;

function calcAvg(s: SvgEightCriteriaScores): number {
  const vals = Object.values(s);
  return Math.round((vals.reduce((acc, v) => acc + v, 0) / vals.length) * 100) / 100;
}

function calcMin(s: SvgEightCriteriaScores): number {
  return Math.min(...Object.values(s));
}

function buildItem(
  raw: Omit<R3ProductionItem, 'afterUrl' | 'afterFile' | 'afterAverage' | 'minScore' | 'delta' | 'approved'>
): R3ProductionItem {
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

export const R3_PRODUCTION_ITEMS: R3ProductionItem[] = [
  buildItem({
    id: 'telefono_bell',
    order: 1,
    title: 'Patente del teléfono',
    beforeFile: 'telefono_bell.svg (archivado)',
    beforeUrl: beforeBellSvgUrl,
    beforeAverage: 2.31,
    beforeSummary:
      'Retrato geométrico de Bell (cabeza circular y torso plano) compitiendo con un transmisor esquemático de 23 primitivas.',
    scores: {
      identificacionInmediata: 4.6,
      protagonismoObjeto: 4.8,
      calidadDibujo: 4.8,
      composicion: 4.7,
      fidelidadHistorica: 4.7,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.6,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Teléfono experimental de bastidor con bocina cónica de estaño (Smithsonian NMAH 689864)',
    objectDominance: '~78 %',
    characterCount: 0,
    artDirectorCritique:
      'Modelado sobresaliente del aparato histórico sobre base de madera biselada, con bobina de cobre, diafragma con placa metálica, boquilla de estaño y bornes de latón. Perspectiva tres cuartos, iluminación solar diagonal y tinta sepia hermanadas directamente con Pila de Volta.',
    correctionsApplied:
      'Aprobada en primera revisión sin artefactos, sin bordes blancos y a resolución nativa exacta 1200 × 896 px.',
    honestMinorNotes:
      'El tornillo posterior de ajuste del diafragma resulta muy fino a 136 px, aunque no resta claridad a la silueta general del instrumento.',
    historicalBasis: 'Referencia Smithsonian National Museum of American History (NMAH 689864 · patente estadounidense 174465).',
    recommendedRefId: 'pila_volta',
    syntheticPreviewYear: 1870,
  }),
  buildItem({
    id: 'origen_especies',
    order: 2,
    title: 'El origen de las especies',
    beforeFile: 'origen_especies.svg (archivado)',
    beforeUrl: beforeDarwinSvgUrl,
    beforeAverage: 2.35,
    beforeSummary:
      'Collage didáctico saturado (mapa, barco, tortuga y pinzones de elipses con picos triangulares) sin objeto dominante.',
    scores: {
      identificacionInmediata: 4.9,
      protagonismoObjeto: 4.9,
      calidadDibujo: 4.7,
      composicion: 4.7,
      fidelidadHistorica: 4.7,
      coherenciaLigneClaire: 4.8,
      legibilidadCarta: 4.8,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Primera edición victoriana en tela verde oscura con estampación dorada',
    objectDominance: '~80 %',
    characterCount: 0,
    artDirectorCritique:
      'Volumen físico convincente en tela verde bosque con marco gofrado victoriano, nervios dorados en el lomo y bloque grueso de páginas crema. La tipografía dorada real en perspectiva logra identificación instantánea tanto ampliada como en mano.',
    correctionsApplied:
      'Flujo en dos fases: generación del volumen con cubierta verde completamente limpia (0 texto IA) seguida de estampación tipográfica vectorial controlada (Liberation Serif en perspectiva exacta: «ON THE ORIGIN OF SPECIES» y «CHARLES DARWIN», sin fecha).',
    honestMinorNotes:
      'En la primera edición de John Murray el título dorado figuraba principalmente en el lomo; trasladarlo a cubierta frontal es una licencia editorial explícitamente contemplada para garantizar lectura en carta.',
    historicalBasis: 'Referencia Darwin Online (F373 · primera edición londinense en tela verde de John Murray).',
    recommendedRefId: 'don_quijote',
    syntheticPreviewYear: 1860,
  }),
  buildItem({
    id: 'juegos_olimpicos',
    order: 3,
    title: 'Primeros Juegos Olímpicos antiguos',
    beforeFile: 'juegos_olimpicos.svg (archivado)',
    beforeUrl: beforeOlimpiaSvgUrl,
    beforeAverage: 2.39,
    beforeSummary:
      'Dos atletas geométricos rígidos (círculos, trapecios y palotes) compitiendo con un templo plano y un pebetero de 59 primitivas.',
    scores: {
      identificacionInmediata: 4.7,
      protagonismoObjeto: 4.8,
      calidadDibujo: 4.8,
      composicion: 4.7,
      fidelidadHistorica: 4.7,
      coherenciaLigneClaire: 4.8,
      legibilidadCarta: 4.7,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Corona ceremonial de olivo silvestre (kotinos) sobre bloque de salida (balbis) de Olimpia',
    objectDominance: '~78 %',
    characterCount: 0,
    artDirectorCritique:
      'Ramas nudosas de olivo con hojas verde salvia apoyadas sobre la piedra caliza tallada del balbis con sus dos ranuras paralelas para los pies, arena cálida y terrazas naturales del estadio antiguo. Cero atletas, cero antorchas ni anillos modernos.',
    correctionsApplied:
      'Control del Director Artístico: la generación inicial incluía un margen blanco exterior y un recuadro negro (~20 px); se aplicó recorte exacto 4:3 (1144×854+28+22) y reescalado Lanczos a 1200 × 896 px a sangre completa.',
    honestMinorNotes:
      'El kotinos se presenta como símbolo editorial del premio olímpico antiguo sobre el bloque arqueológico de salida, sin pretender ser una pieza orgánica preservada.',
    historicalBasis: 'Referencias Olympics Ancient History y bloque de salida (balbis) del estadio de Olimpia.',
    recommendedRefId: 'piedra_rosetta',
    syntheticPreviewYear: -770,
  }),
  buildItem({
    id: 'papel_cai_lun',
    order: 4,
    title: 'Invención oficial del papel',
    beforeFile: 'papel_cai_lun.svg (archivado)',
    beforeUrl: beforePapelSvgUrl,
    beforeAverage: 2.4,
    beforeSummary:
      'Figura caricaturesca geométrica de Cai Lun sosteniendo un pliego frente a una tina plana y colgadero sin relieve.',
    scores: {
      identificacionInmediata: 4.5,
      protagonismoObjeto: 4.8,
      calidadDibujo: 4.7,
      composicion: 4.6,
      fidelidadHistorica: 4.7,
      coherenciaLigneClaire: 4.8,
      legibilidadCarta: 4.4,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Hoja artesanal fibrosa de época Han acompañada de tamiz de bambú y fibras vegetales',
    objectDominance: '~78 %',
    characterCount: 0,
    artDirectorCritique:
      'La hoja domina el encuadre con bordes irregulares naturales, textura fina de fibras vegetales y esquina suavemente curvada con sombra sobre madera cálida. El tamiz de varillas de bambú y las briznas de corteza contextualizan el proceso sin recargar la mesa.',
    correctionsApplied:
      'Aprobada en primera revisión sin bordes blancos, sin caracteres inventados y a 1200 × 896 px exactos.',
    honestMinorNotes:
      'A tamaño carta (136 px) el tamiz de bambú queda parcialmente cubierto por la esquina superior de la hoja, aunque su trama rayada mantiene lectura suficiente.',
    historicalBasis: 'Referencias Oxford Cabinet (Origins of Paper) y fragmentos Han sin blanqueado moderno.',
    recommendedRefId: 'imprenta_gutenberg',
    syntheticPreviewYear: 100,
  }),
  buildItem({
    id: 'revolucion_francesa',
    order: 5,
    title: 'Toma de la Bastilla',
    beforeFile: 'revolucion_francesa.svg (archivado)',
    beforeUrl: beforeBastillaSvgUrl,
    beforeAverage: 2.49,
    beforeSummary:
      'Cuatro figuras de fichas geométricas frente a humo de tres círculos planos y una fortaleza esquemática.',
    scores: {
      identificacionInmediata: 4.7,
      protagonismoObjeto: 4.9,
      calidadDibujo: 4.8,
      composicion: 4.9,
      fidelidadHistorica: 4.8,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.8,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Gran llave histórica de hierro forjado de la Bastilla + grabado discreto de la fortaleza',
    objectDominance: '~80 %',
    characterCount: 0,
    artDirectorCritique:
      'Pieza sobresaliente del lote: llave forjada monumental en diagonal con anilla ovalada, molduras torneadas, pátina oscura azul-pizarra y paletón dentado complejo, junto a un grabado monocromo del s. XVIII de las torres cilíndricas de la Bastilla en esquina inferior derecha.',
    correctionsApplied:
      'Aprobada en primera revisión a sangre completa (1200 × 896 px) con cero texto, cero armas y cero multitudes.',
    honestMinorNotes:
      'El borde derecho recorta el extremo del grabado de la fortaleza; decisión compositiva favorable para preservar el protagonismo absoluto de la llave.',
    historicalBasis: 'Referencia Mount Vernon (llave original de la Bastilla entregada por Lafayette a George Washington).',
    recommendedRefId: 'vacuna_jenner',
    syntheticPreviewYear: 1790,
  }),
  buildItem({
    id: 'telescopio_galileo',
    order: 6,
    title: 'Galileo observa las lunas de Júpiter',
    beforeFile: 'telescopio_galileo.svg (archivado)',
    beforeUrl: beforeGalileoSvgUrl,
    beforeAverage: 2.61,
    beforeSummary:
      'Busto geométrico de Galileo mirando un tubo rígido frente a edificios venecianos planos y cuatro puntos sueltos.',
    scores: {
      identificacionInmediata: 4.8,
      protagonismoObjeto: 4.8,
      calidadDibujo: 4.8,
      composicion: 4.8,
      fidelidadHistorica: 4.7,
      coherenciaLigneClaire: 4.9,
      legibilidadCarta: 4.6,
      coherenciaCromatica: 4.8,
    },
    protagonistObject: 'Telescopio refractor temprano del s. XVII + lámina astronómica de Júpiter y sus 4 lunas',
    objectDominance: '~76 %',
    characterCount: 0,
    artDirectorCritique:
      'Instrumento de proporciones fieles al refractor temprano (tubo largo y estrecho de madera/cuero, virolas de latón, lente objetiva de vidrio y soporte de mesa sencillo) junto a una lámina limpia con el disco de Júpiter y exactamente cuatro satélites alineados horizontalmente.',
    correctionsApplied:
      'Aprobada en primera revisión a sangre completa (1200 × 896 px), sin texto falso ni planetas añadidos.',
    honestMinorNotes:
      'En carta de 136 px los satélites exteriores de la lámina son muy pequeños, aunque el disco de Júpiter y la silueta del refractor se identifican al instante.',
    historicalBasis: 'Referencias Museo Galileo (lente objetiva y astronomía galileana) y observaciones de Sidereus Nuncius.',
    recommendedRefId: 'rayos_x',
    syntheticPreviewYear: 1615,
  }),
];

export const R3_MASTER_REFERENCES: AuditedCardItem[] = R3_MASTER_REFERENCE_IDS.map((id) => {
  const found = VISUAL_AUDIT_CARDS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Missing R3 master reference card: ${id}`);
  }
  return found;
});

export function getAuditedCardById(id: string): AuditedCardItem {
  const found = VISUAL_AUDIT_CARDS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Missing audited card: ${id}`);
  }
  return found;
}
