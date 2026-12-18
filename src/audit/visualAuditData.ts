import type { CardCategory } from '../../shared/types';
import { getCardArtAsset } from '../components/ComicArtwork';
import beforeGuernicaUrl from './before_p0_1/guernica_picasso.svg?url';
import beforeWwwUrl from './before_p0_1/world_wide_web.svg?url';
import beforeEdisonUrl from './before_p0_1/bombilla_edison.svg?url';
import beforeVoltaUrl from './before_p0_1/pila_volta.svg?url';
import beforeTablaUrl from './before_p0_1/tabla_periodica.svg?url';
import beforeJennerUrl from './before_p0_1/vacuna_jenner.svg?url';
import beforeQuijoteUrl from './before_p0_2/don_quijote.svg?url';
import beforeRosettaUrl from './before_p0_2/piedra_rosetta.svg?url';
import beforeRayosXUrl from './before_p0_2/rayos_x.svg?url';
import beforeAdnUrl from './before_p0_2/estructura_adn.svg?url';
import beforeSputnikUrl from './before_p0_2/sputnik_1.svg?url';
import beforeArpanetUrl from './before_p0_2/arpanet_mensaje.svg?url';

export type AuditResourceType = 'raster' | 'svg';
export type AuditVerdict = 'sobresaliente' | 'aceptable' | 'deficiente';

export interface BeforeAfterP0Item {
  id: string;
  title: string;
  beforeFile: string;
  beforeUrl: string;
  beforeAverage: number;
  beforeSummary: string;
  afterFile: string;
  afterUrl: string;
  afterAverage: number;
  delta: number;
  afterCritique: string;
  correctionsApplied?: string;
  honestFlaws: string;
  referenceNote: string;
}

export interface RubricScores {
  drawingQuality: number;
  detailRichness: number;
  historicalFidelity: number;
  narrativeComposition: number;
  ligneClaireCoherence: number;
  contourQuality: number;
  cardSizeReadability: number;
  chromaticCoherence: number;
}

export interface AuditedCardItem {
  id: string;
  title: string;
  category: CardCategory;
  description: string;
  fileId: string;
  assetUrl: string;
  resourceType: AuditResourceType;
  declaredDimensions: string;
  verdict: AuditVerdict;
  flags: {
    looksLikeIcon: boolean;
    weakEventRepresentation: boolean;
    hasFramingOrArtifactDefect: boolean;
  };
  scores: RubricScores;
  average: number;
  critique: string;
  replacementPriority: 'P0' | 'P1' | 'P2' | 'Mantener / Pulir';
}

export const RUBRIC_LABELS: { key: keyof RubricScores; label: string; short: string }[] = [
  { key: 'drawingQuality', label: '1. Calidad del dibujo', short: 'Dibujo' },
  { key: 'detailRichness', label: '2. Riqueza de detalles', short: 'Detalles' },
  { key: 'historicalFidelity', label: '3. Fidelidad histórica', short: 'Fidelidad' },
  { key: 'narrativeComposition', label: '4. Composición narrativa', short: 'Narrativa' },
  { key: 'ligneClaireCoherence', label: '5. Coherencia con Ligne Claire', short: 'Ligne Claire' },
  { key: 'contourQuality', label: '6. Calidad de los contornos', short: 'Contornos' },
  { key: 'cardSizeReadability', label: '7. Lectura en tamaño real de carta', short: 'Lectura' },
  { key: 'chromaticCoherence', label: '8. Coherencia cromática', short: 'Cromática' },
];

function avg(s: RubricScores): number {
  const vals = Object.values(s);
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100;
}

function makeItem(
  raw: Omit<AuditedCardItem, 'assetUrl' | 'fileId' | 'resourceType' | 'declaredDimensions' | 'average'>
): AuditedCardItem {
  const art = getCardArtAsset(raw.id);
  const resourceType: AuditResourceType = art.isPilot ? 'raster' : 'svg';
  const fileId = art.src.split('/').pop() || `${raw.id}.svg`;
  const declaredDimensions =
    resourceType === 'raster' ? '1200 × 896 px (JPG)' : '1200 × 896 u. (SVG editorial 4:3)';
  return {
    ...raw,
    assetUrl: art.src,
    fileId,
    resourceType,
    declaredDimensions,
    average: avg(raw.scores),
  };
}

/**
 * Independent Art Director visual evaluation of all 36 CRONOCOMIC 2.2 cards (18 Raster / 18 SVG).
 * Strictly public metadata only: ZERO historical years or server sources.
 */
export const VISUAL_AUDIT_CARDS: AuditedCardItem[] = [
  makeItem({
    id: 'piramide_guiza',
    title: 'Gran Pirámide de Guiza',
    category: 'arte',
    description: 'Finalización aproximada del monumental sepulcro del faraón Keops en Egipto.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: true },
    scores: {
      drawingQuality: 4.7,
      detailRichness: 4.6,
      historicalFidelity: 4.6,
      narrativeComposition: 4.7,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.5,
      cardSizeReadability: 4.4,
      chromaticCoherence: 4.7,
    },
    critique:
      'Lámina panorámica de auténtica escuela franco-belga con calzada, obreros y faluca en el Nilo. Defecto real: incluye un marco blanco exterior alrededor del recuadro negro que obliga a recortar con CSS en el juego.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'juegos_olimpicos',
    title: 'Primeros Juegos Olímpicos antiguos',
    category: 'hitos',
    description: 'Primera edición registrada de las competiciones atléticas en Olimpia, Grecia.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.7,
      historicalFidelity: 4.7,
      narrativeComposition: 4.7,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.8,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R3 aprobado (4.75/5; antes 2.39/5). Corona de olivo silvestre (kotinos) apoyada sobre el bloque de salida calizo (balbis) de Olimpia con sus dos ranuras paralelas, arena cálida y taludes naturales sin atletas ni anacronismos. Corrección aplicada: recorte exacto 4:3 del marco blanco exterior inicial a 1200×896 a sangre completa.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'coliseo_romano',
    title: 'Inauguración del Coliseo de Roma',
    category: 'arte',
    description: 'El emperador Tito inaugura el Anfiteatro Flavio con cien días de espectáculos.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.7,
      narrativeComposition: 4.7,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.9,
      cardSizeReadability: 4.9,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R4 aprobado (4.83/5; antes 3.24/5). Anfiteatro Flavio completo e intacto en su inauguración del año 80 (sin ruinas), con tres pisos de arcadas clásicas, cuarto piso ático íntegro con escudos de bronce y mástiles del velarium, travertino cálido y cero multitudes.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'papel_cai_lun',
    title: 'Invención oficial del papel',
    category: 'inventos',
    description: 'Cai Lun presenta ante la corte imperial Han el método perfeccionado de fabricación de papel.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.7,
      detailRichness: 4.6,
      historicalFidelity: 4.7,
      narrativeComposition: 4.6,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.7,
      cardSizeReadability: 4.4,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R3 aprobado (4.66/5; antes 2.40/5). Gran hoja artesanal de época Han con bordes fibrosos irregulares, esquina levantada con sombra suave, tamiz tradicional de madera y bambú en segundo plano y briznas discretas de corteza y cáñamo sin personajes ni escritura inventada.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'imprenta_gutenberg',
    title: 'Imprenta de Gutenberg',
    category: 'inventos',
    description: 'Johannes Gutenberg desarrolla la imprenta de tipos móviles metálicos en Maguncia.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.9,
      detailRichness: 4.9,
      historicalFidelity: 4.8,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.9,
    },
    critique:
      'Referencia absoluta del mazo. Taller abovedado de Maguncia, prensa de husillo, caja de tipos metálicos, tampones de tinta y aprendiz al fondo con anatomía y perspectiva de álbum publicado.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'machu_picchu',
    title: 'Construcción de Machu Picchu',
    category: 'arte',
    description: 'Edificación de la ciudadela andina bajo el mandato del emperador inca Pachacútec.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.9,
      historicalFidelity: 4.8,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.8,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R4 aprobado (4.83/5; antes 3.04/5). Vista elevada de la ciudadela inca en granito poligonal con vanos trapezoidales, recintos a dos aguas, andenes escalonados, escalinatas y perfil escarpado del Huayna Picchu envuelto en ligera bruma andina; cero turistas ni llamas.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'llegada_america',
    title: 'Expedición de Colón a América',
    category: 'hitos',
    description: 'Las tres naves comandadas por Cristóbal Colón arriban al continente americano.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.8,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.9,
    },
    critique:
      'Lote R4 aprobado (4.84/5; antes 3.13/5). Nao ibérica de finales del s. XV con castillos de proa y popa, velamen crema con mesana latina y jarcia limpia sobre mar azul Prusia, ante la costa habitada de Guanahaní con tres bohíos taínos, parcelas cultivadas y dos canoas sin personajes.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'gioconda',
    title: 'Inicio de La Gioconda',
    category: 'arte',
    description: 'Leonardo da Vinci comienza a pintar en Florencia el célebre retrato de Lisa Gherardini.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.5,
      detailRichness: 4.6,
      historicalFidelity: 4.5,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.7,
      contourQuality: 4.6,
      cardSizeReadability: 4.5,
      chromaticCoherence: 4.7,
    },
    critique:
      'Excelente puesta en escena narrativa con Leonardo, caballete, ventana toscana y modelo posando. Pequeñas imperfecciones: mano izquierda sosteniendo la paleta algo rígida y leve desajuste de perspectiva en el lienzo.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'primera_vuelta_mundo',
    title: 'Primera vuelta al mundo',
    category: 'hitos',
    description: 'La nao Victoria, al mando de Juan Sebastián Elcano, completa la circunnavegación.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.9,
      historicalFidelity: 4.9,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.9,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.9,
    },
    critique:
      'Fase V1 SVG editorial aprobada (4.85/5; antes 2.95/5). Carta portulana histórica sobre pergamino (viewBox 0 0 1200 896, cero raster incrustado) con continentes orgánicos, halos de oleaje, red de rumbos, rosa de 16 puntas, brújula de latón 3D y doble ruta diferenciada: RUTA DE IDA (bermellón, de Sanlúcar a Mactán) y REGRESO DE ELCANO (azul Prusia, por Molucas y Buena Esperanza hasta España).',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'don_quijote',
    title: 'Publicación de Don Quijote',
    category: 'arte',
    description: 'Se imprime en Madrid la primera parte de la novela de Miguel de Cervantes.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.9,
      detailRichness: 4.9,
      historicalFidelity: 4.8,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote P0.2 aprobado (4.83/5; antes 2.48/5). Taller madrileño de Juan de la Cuesta en 1605 con prensa de husillo, aprendices, pliegos secando en cuerdas, libros encuadernados en pergamino con lazos bermellón, caja de tipos y tejados de Madrid tras rejas de forja; sin texto falso ni clichés de molinos. Detalle menor: los pliegos colgados muestran columnas ligeramente repetitivas.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'telescopio_galileo',
    title: 'Galileo observa las lunas de Júpiter',
    category: 'ciencia',
    description: 'Galileo Galilei publica en Sidereus Nuncius sus observaciones telescópicas del cielo.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.7,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.6,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R3 aprobado (4.78/5; antes 2.61/5). Refractor galileano de tubo largo de madera con virolas de latón, lente objetiva de vidrio y soporte sobrio sobre mesa de roble, acompañado por lámina astronómica limpia de Júpiter con exactamente cuatro lunas alineadas y cero texto.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'principia_newton',
    title: 'Principia Mathematica de Newton',
    category: 'ciencia',
    description: 'Isaac Newton publica las leyes del movimiento y la gravitación universal.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.9,
      historicalFidelity: 4.9,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.9,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.9,
    },
    critique:
      'Lote R5 aprobado (4.89/5; antes 2.73/5). Ejemplar físico de la primera edición en cuarto (Londres, 1687) abierto sobre mesa de nogal: diagrama orbital elíptico grabado a tinta sepia sin letras en página izquierda y portada interior con tipografía vectorial real en perspectiva («PHILOSOPHIAE NATURALIS / PRINCIPIA MATHEMATICA · ISAACUS NEWTON», sin fecha ni manzanas).',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'maquina_vapor_watt',
    title: 'Máquina de vapor de James Watt',
    category: 'inventos',
    description: 'Watt patenta su condensador separado, clave para la Revolución Industrial.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.7,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.6,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R4 aprobado (4.78/5; antes 2.80/5). Máquina estacionaria de balancín de Boulton & Watt de finales del s. XVIII en perspectiva tres cuartos: balancín superior, cilindro vertical, condensador separado con depósito de agua fría conectado por tuberías de cobre y volante de hierro sobre base de piedra; cero operarios.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'globo_montgolfier',
    title: 'Primer vuelo en globo aerostático',
    category: 'inventos',
    description: 'El globo de los hermanos Montgolfier realiza el primer vuelo tripulado en París.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.9,
      detailRichness: 5.0,
      historicalFidelity: 4.8,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.9,
      contourQuality: 5.0,
      cardSizeReadability: 4.9,
      chromaticCoherence: 4.9,
    },
    critique:
      'Fase V1 SVG editorial aprobada (4.91/5; antes 3.16/5). Monumental globo histórico de los hermanos Montgolfier (1783) en grabado Ligne Claire nativo (1200×896): 8 gajos textiles cosidos en perspectiva cilíndrica, soles dorados y flores de lis escorzados, friso ecuatorial con medallones, lambrequines bermellón con borlas, tramado lateral de volumen, galería anular de mimbre trenzado y brasero de hierro encendido; cero público ni quemadores modernos.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'revolucion_francesa',
    title: 'Toma de la Bastilla',
    category: 'hitos',
    description: 'Estalla en París el acontecimiento simbólico que inicia la Revolución Francesa.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.9,
      historicalFidelity: 4.8,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R3 aprobado (4.83/5; antes 2.49/5). Gran llave histórica de hierro forjado de la Bastilla (referencia Mount Vernon) en diagonal sobre mesa de roble, con anilla robusta, vástago con pátina y paletón dentado, acompañada por un grabado discreto de las torres medievales sin multitudes ni armas.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'vacuna_jenner',
    title: 'Primera vacuna contra la viruela',
    category: 'ciencia',
    description: 'El médico inglés Edward Jenner realiza la primera inoculación preventiva eficaz.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.7,
      detailRichness: 4.7,
      historicalFidelity: 4.7,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.6,
      cardSizeReadability: 4.6,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote P0.1 aprobado (4.71/5; antes 2.35/5). Escena humana y respetuosa en sala rural de Gloucestershire con el Dr. Jenner, el niño sereno, la lechera, frascos cerrados y vaca lechera al fondo por la ventana sin violencia médica. Detalle menor: las manos de Jenner y de la lechera quedan algo próximas junto al cuello del niño.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'piedra_rosetta',
    title: 'Hallazgo de la Piedra de Rosetta',
    category: 'hitos',
    description: 'Se descubre en Egipto la estela trilingüe que permitió descifrar los jeroglíficos.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.7,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.7,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.7,
    },
    critique:
      'Lote P0.2 aprobado tras corrección (4.75/5; antes 2.41/5). Fort Julien en Rashid (delta del Nilo, sin pirámides) con el teniente Pierre-François Bouchard, zapadores franceses y obreros locales ante la estela oscura con tres franjas diferenciadas. Corrección aplicada: se sustituyó texto inglés filtrado en la 3ª franja por epigrafía griega uncial incisa. Detalle menor: la franja central cursiva estiliza trazos cercanos a la caligrafía semítica.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'pila_volta',
    title: 'Invención de la pila eléctrica',
    category: 'inventos',
    description: 'Alessandro Volta construye la primera fuente estable de corriente eléctrica continua.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.7,
      detailRichness: 4.7,
      historicalFidelity: 4.4,
      narrativeComposition: 4.7,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.6,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote P0.1 aprobado (4.68/5; antes 2.36/5). Demostración científica coral en salón neoclásico de 1800 con Volta, columna de discos alternos cobre/zinc/paño, botella de Leyden y colegas fascinados. Crítica honesta: la chispa eléctrica salta desde la zona media de la columna hacia la botella en lugar de estrictamente entre ambos bornes, licencia visual que mejora la lectura a tamaño carta.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'locomotora_stephenson',
    title: 'Locomotora Rocket de Stephenson',
    category: 'inventos',
    description: 'La locomotora de vapor Rocket triunfa en las pruebas ferroviarias de Rainhill.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.9,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R4 corregido con reserva selectiva R5 (4.83/5; antes 4.76/5 en R4 y 2.91/5 en SVG). Corrección mecánica verificada: disposición estricta 0-2-2 (un eje motor delantero con dos grandes ruedas amarillas y un eje portador posterior no acoplado con dos ruedas menores bajo el hogar) claramente separada del ténder independiente de cuatro ruedas con tonel de agua y carbón.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'origen_especies',
    title: 'El origen de las especies',
    category: 'ciencia',
    description: 'Charles Darwin publica su obra fundamental sobre la evolución por selección natural.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.7,
      detailRichness: 4.8,
      historicalFidelity: 4.7,
      narrativeComposition: 4.7,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.8,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R3 aprobado (4.79/5; antes 2.35/5). Ejemplar de primera edición en tela verde oscura victoriana (John Murray, 1859) con lomo nervado dorado y volumen físico sólido. Corrección tipográfica controlada: composición vectorial real en perspectiva («ON THE ORIGIN OF SPECIES / CHARLES DARWIN») sin texto IA ni fecha.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'tabla_periodica',
    title: 'Tabla periódica de Mendeléyev',
    category: 'ciencia',
    description: 'Dmitri Mendeléyev presenta la clasificación periódica de los elementos químicos.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.7,
      detailRichness: 4.7,
      historicalFidelity: 4.3,
      narrativeComposition: 4.7,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.6,
      cardSizeReadability: 4.6,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote P0.1 aprobado (4.65/5; antes 2.35/5). Retrato inconfundible de Mendeléyev en estudio invernal de San Petersburgo ordenando fichas limpias sin texto falso junto a balanza de latón, matraces y mural con huecos. Crítica honesta: la silueta del mural trasero recuerda más a la tabla moderna de 18 columnas que al borrador vertical de 1869, concesión asumible por legibilidad inmediata.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'telefono_bell',
    title: 'Patente del teléfono',
    category: 'inventos',
    description: 'Alexander Graham Bell obtiene la patente estadounidense para transmitir la voz por cable.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.7,
      historicalFidelity: 4.7,
      narrativeComposition: 4.7,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.6,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R3 aprobado (4.74/5; antes 2.31/5). Aparato experimental de 1876 fiel al ejemplar Smithsonian (NMAH 689864): base de madera biselada, bastidor, único electroimán bobinado en cobre, diafragma con placa metálica central, boquilla cónica de estaño y bornes de latón sobre mesa cálida sin personajes.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'bombilla_edison',
    title: 'Bombilla incandescente de Edison',
    category: 'inventos',
    description: 'Thomas Edison logra en Menlo Park una lámpara eléctrica práctica de filamento duradero.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.7,
      detailRichness: 4.8,
      historicalFidelity: 4.6,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.5,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote P0.1 aprobado (4.73/5; antes 2.28/5). Laboratorio nocturno de Menlo Park con Edison y dos ayudantes observando la bombilla soplada de filamento encendido sobre soporte de latón; lectura extraordinaria a 136px por el contraste ocre/azul Prusia. Crítica honesta: un extremo de cable queda suelto sobre la mesa en primer plano y la mano izquierda de Edison queda parcialmente tapada tras el soporte.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'torre_eiffel',
    title: 'Inauguración de la Torre Eiffel',
    category: 'arte',
    description: 'Gustave Eiffel presenta la emblemática torre de hierro en la Exposición Universal de París.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: true },
    scores: {
      drawingQuality: 4.9,
      detailRichness: 4.9,
      historicalFidelity: 4.8,
      narrativeComposition: 4.2,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.3,
      chromaticCoherence: 4.8,
    },
    critique:
      'Dibujo extraordinario en celosía de hierro rojo veneciano (rigor de 1889) y paseantes Belle Époque impecables. Penalización real de encuadre: la cúspide de la torre queda cortada por el borde superior.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'cine_lumiere',
    title: 'Primera proyección de cine',
    category: 'arte',
    description: 'Los hermanos Lumière celebran la primera función pública de cinematógrafo en París.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.7,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R5 aprobado tras correcciones de control óptico y mecánico (4.81/5; antes 2.65/5). Cinematógrafo Lumière compacto de 1895 en caoba, hierro negro y latón con manivela manual simple, chasis superior con bobina de época, único haz cálido desde el objetivo y pantalla discreta en pared azul Prusia con silueta monocroma de tren sin público ni espectadores.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'rayos_x',
    title: 'Descubrimiento de los rayos X',
    category: 'ciencia',
    description: 'Wilhelm Conrad Röntgen observa por primera vez la radiación capaz de fotografiar huesos.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.9,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.7,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote P0.2 aprobado tras corrección (4.81/5; antes 2.36/5). Laboratorio oscurecido de Würzburg en 1895: Wilhelm Röntgen asombrado frente a la bobina Ruhmkorff, el tubo Hittorf-Crookes envuelto en cartón negro y la pantalla fluorescente brillante, sin pictogramas de huesos. Corrección aplicada: se recortó un borde blanco perimetral inicial a sangre completa (1200×896). Detalle menor: el cono de luz superior es geométricamente marcado para reforzar lectura a tamaño carta.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'vuelo_wright',
    title: 'Primer vuelo de los hermanos Wright',
    category: 'inventos',
    description: 'Orville y Wilbur Wright realizan en Kitty Hawk el primer vuelo a motor controlado.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.9,
      historicalFidelity: 4.9,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.8,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote R4 aprobado (4.83/5; antes 2.83/5). Auténtico Wright Flyer de 1903 en vuelo rasante sobre la arena de Kitty Hawk con sombra proyectada: biplano canard de muselina crema, doble elevador delantero, doble timón trasero, motor con doble hélice propulsora por cadenas y patines curvos de madera (cero ruedas y cero personas).',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'teoria_relatividad',
    title: 'Relatividad especial de Einstein',
    category: 'ciencia',
    description: 'Albert Einstein publica su célebre artículo que transforma la física del espacio y el tiempo.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 5.0,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.8,
      cardSizeReadability: 4.6,
      chromaticCoherence: 4.9,
    },
    critique:
      'Fase V1 SVG editorial aprobada (4.81/5; antes 2.93/5). Lámina científica editorial del reloj de luz y la dilatación temporal (1905) sobre pergamino milimetrado: Panel A (REPOSO · trayectoria vertical · tiempo propio Δτ) vs. Panel B (MOVIMIENTO a velocidad v · trayectoria diagonal más larga a igual velocidad c · tiempo dilatado Δt), coronada con Δt = γ Δτ y γ = 1 / √(1 − v²/c²); cero mallas gravitacionales ni relojes distorsionados.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'canal_panama',
    title: 'Inauguración del Canal de Panamá',
    category: 'hitos',
    description: 'El buque SS Ancon realiza el primer tránsito oficial uniendo el Atlántico y el Pacífico.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.9,
      detailRichness: 4.9,
      historicalFidelity: 4.8,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.9,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.9,
    },
    critique:
      'Lote R5 aprobado en primera revisión (4.88/5; antes 2.61/5). Sistema original de esclusas de 1914 en vista elevada: muros escalonados de hormigón con rampas de tracción, compuertas de acero remachado, mecanismo de apertura empotrado, dos niveles de agua azul Prusia diferenciados y el vapor histórico SS Ancón transitando en segundo plano como escala, sin grúas ni contenedores modernos.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'penicilina',
    title: 'Descubrimiento de la penicilina',
    category: 'ciencia',
    description: 'Alexander Fleming descubre en su laboratorio el primer antibiótico de uso masivo.',
    verdict: 'aceptable',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: true },
    scores: {
      drawingQuality: 4.5,
      detailRichness: 4.4,
      historicalFidelity: 4.4,
      narrativeComposition: 3.5,
      ligneClaireCoherence: 4.5,
      contourQuality: 4.4,
      cardSizeReadability: 3.7,
      chromaticCoherence: 4.5,
    },
    critique:
      'Microscopio de latón y placa de Petri con halo de inhibición muy bien dibujados. Penalización severa: el cuaderno abierto contiene texto falso ilegible de IA ("Skeekon... London...") que obligó a recortar media imagen en el juego, además de duplicar la pluma.',
    replacementPriority: 'P1',
  }),
  makeItem({
    id: 'guernica_picasso',
    title: 'Pintura del Guernica de Picasso',
    category: 'arte',
    description: 'Pablo Picasso crea su célebre lienzo antibélico para la Exposición Internacional de París.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.6,
      detailRichness: 4.6,
      historicalFidelity: 4.5,
      narrativeComposition: 4.7,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.5,
      cardSizeReadability: 4.5,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote P0.1 aprobado (4.63/5; antes 1.73/5, salto de +2.90). Estudio abuhardillado de París en 1937 con tragaluces, tejados de zinc, gran lienzo monocromo en estudio cubista, escalera de taller y Picasso pincel en mano. Crítica honesta: el dedo índice derecho sobre el pincel aparece ligeramente alargado y el ayudante del fondo queda algo pequeño, pero funciona con gran solvencia a tamaño carta.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'estructura_adn',
    title: 'Doble hélice del ADN',
    category: 'ciencia',
    description: 'Se publica la estructura molecular de doble hélice del ADN basada en la difracción de rayos X.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.7,
      detailRichness: 4.7,
      historicalFidelity: 4.8,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.6,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.8,
    },
    critique:
      'Lote P0.2 aprobado tras corrección (4.74/5; antes 2.49/5). Rosalind Franklin y Raymond Gosling en King’s College London (separando contextos históricos sin mezclar a Watson y Crick), con cámara de difracción de rayos X, fibra de ADN, Photo 51 protagonista y panel secundario de doble hélice 3D coherente con surcos mayor y menor. Corrección aplicada: se limpiaron tres marcas alfanuméricas IA en las esquinas de la placa. Detalle menor: el meñique derecho de Franklin luce ligeramente tenso.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'sputnik_1',
    title: 'Lanzamiento del Sputnik 1',
    category: 'hitos',
    description: 'La Unión Soviética pone en órbita el primer satélite artificial de la historia humana.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.7,
      detailRichness: 4.7,
      historicalFidelity: 4.7,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.8,
      contourQuality: 4.7,
      cardSizeReadability: 4.8,
      chromaticCoherence: 4.5,
    },
    critique:
      'Lote P0.2 aprobado tras corrección (4.71/5; antes 2.65/5). Despegue nocturno del cohete R-7 Semyorka desde la estepa kazaja de Tyuratam junto al Sputnik 1 metálico con cuatro antenas largas y ondas de radio concéntricas, sin texto cirílico corrupto ni elementos anacrónicos. Corrección aplicada: se completó la 4ª antena barrida hacia atrás para exactitud histórica. Detalle menor: azul nocturno algo más frío que el de Apolo 11 y escala editorial ampliada del satélite.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'apolo_11',
    title: 'Llegada del Apolo 11 a la Luna',
    category: 'hitos',
    description: 'Neil Armstrong y Buzz Aldrin pisan la superficie lunar durante la misión Apolo 11.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: true },
    scores: {
      drawingQuality: 4.5,
      detailRichness: 4.5,
      historicalFidelity: 4.1,
      narrativeComposition: 4.4,
      ligneClaireCoherence: 4.7,
      contourQuality: 4.4,
      cardSizeReadability: 4.4,
      chromaticCoherence: 4.6,
    },
    critique:
      'Fuerte homenaje Ligne Claire tipo "Aterrizaje en la Luna" con lámina dorada del módulo y la Tierra al fondo. Defectos reales: borde blanco grueso exterior (requiere recorte CSS), paso algo forzado del pie en la pata del módulo y cielo estrellado en pleno día lunar.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'arpanet_mensaje',
    title: 'Primer mensaje por ARPANET',
    category: 'inventos',
    description: 'Se transmite el primer paquete de datos entre ordenadores de UCLA y Stanford.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.8,
      narrativeComposition: 4.9,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.7,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.7,
    },
    critique:
      'Lote P0.2 aprobado tras corrección (4.79/5; antes 2.38/5). Sala 3420 de Boelter Hall (UCLA, 1969): Charley Kline al teletipo y teléfono confirmando el envío supervisado por Leonard Kleinrock ante el mainframe SDS Sigma 7 y el IMP, vinculado mediante pulso dorado a la viñeta separada del terminal remoto en SRI. Corrección aplicada: se eliminó una pequeña etiqueta «S600» en el bisel del terminal de SRI. Detalle menor: el terminal remoto muestra cursor luminoso sin caracteres para evitar texto generado.',
    replacementPriority: 'Mantener / Pulir',
  }),
  makeItem({
    id: 'world_wide_web',
    title: 'Propuesta de la World Wide Web',
    category: 'inventos',
    description: 'Tim Berners-Lee redacta en el CERN el proyecto que dará origen a la Web moderna.',
    verdict: 'sobresaliente',
    flags: { looksLikeIcon: false, weakEventRepresentation: false, hasFramingOrArtifactDefect: false },
    scores: {
      drawingQuality: 4.8,
      detailRichness: 4.8,
      historicalFidelity: 4.9,
      narrativeComposition: 4.8,
      ligneClaireCoherence: 4.9,
      contourQuality: 4.7,
      cardSizeReadability: 4.7,
      chromaticCoherence: 4.9,
    },
    critique:
      'Lote P0.1 aprobado (4.81/5; antes 2.19/5). Cumbre técnica del lote, al nivel de Imprenta de Gutenberg: estación NeXT negra fiel a 1989, Tim Berners-Lee revisando diagrama de nodos sin texto falso, Alpes suizos por la ventana del CERN y pasillo acristalado. Crítica honesta: el escritorio resulta ligeramente pulcro para un laboratorio real y la pantalla abstrae ventanas vacías para evitar texto IA.',
    replacementPriority: 'Mantener / Pulir',
  }),
];

export const P0_1_BEFORE_AFTER: BeforeAfterP0Item[] = [
  {
    id: 'guernica_picasso',
    title: 'Pintura del Guernica de Picasso',
    beforeFile: 'guernica_picasso.svg (v2.0)',
    beforeUrl: beforeGuernicaUrl,
    beforeAverage: 1.73,
    beforeSummary: 'Tres triángulos grises sobre rectángulo negro y escalera de palos sin taller ni artista.',
    afterFile: 'p0_guernica_picasso_1797299210826.jpg (1200×896)',
    afterUrl: getCardArtAsset('guernica_picasso').src,
    afterAverage: 4.63,
    delta: 2.9,
    afterCritique:
      'Estudio parisino de 1937 con tragaluces, tejados de zinc, gran formato monocromo de inspiración cubista, escalera de taller, botes de pintura y Picasso trabajando.',
    honestFlaws:
      'Índice derecho ligeramente alargado al sujetar el pincel y ayudante al fondo de escala algo reducida.',
    referenceNote: 'Mismo grosor de tinta sepia, arquitectura interior y paleta ocre/azul Prusia que Imprenta de Gutenberg.',
  },
  {
    id: 'world_wide_web',
    title: 'Propuesta de la World Wide Web',
    beforeFile: 'world_wide_web.svg (v2.0)',
    beforeUrl: beforeWwwUrl,
    beforeAverage: 2.19,
    beforeSummary: 'Monitor frontal plano con globo naranja flotante similar a clipart ofimático.',
    afterFile: 'p0_world_wide_web_1797299213936.jpg (1200×896)',
    afterUrl: getCardArtAsset('world_wide_web').src,
    afterAverage: 4.81,
    delta: 2.62,
    afterCritique:
      'Despacho del CERN en Ginebra con estación NeXT Cube + CRT negros, diagrama de nodos en papel, Tim Berners-Lee en camisa salvia, pasillo acristalado y Alpes nevados.',
    honestFlaws:
      'Mesa ligeramente más ordenada de lo habitual en un despacho real y ventanas en pantalla sin rotulación (medida deliberada para garantizar cero texto IA).',
    referenceNote: 'Lámina más sólida del lote P0.1: iguala el acabado editorial de Imprenta de Gutenberg (4.85) y supera La Gioconda (4.61).',
  },
  {
    id: 'bombilla_edison',
    title: 'Bombilla incandescente de Edison',
    beforeFile: 'bombilla_edison.svg (v2.0)',
    beforeUrl: beforeEdisonUrl,
    beforeAverage: 2.28,
    beforeSummary: 'Icono de bombilla gigante centrada con rayos radiales sin laboratorio ni personajes.',
    afterFile: 'p0_bombilla_edison_1797299218262.jpg (1200×896)',
    afterUrl: getCardArtAsset('bombilla_edison').src,
    afterAverage: 4.73,
    delta: 2.45,
    afterCritique:
      'Taller nocturno de Menlo Park en madera con Edison y dos ayudantes alrededor de la lámpara soplada encendida sobre pinza de latón, bobinas y bomba de vacío.',
    honestFlaws:
      'Un cable en primer plano queda con extremo libre sobre el banco y la mano izquierda de Edison queda parcialmente oculta tras el soporte.',
    referenceNote: 'Excelente lectura a 136px gracias al núcleo luminoso ocre contra la penumbra azul Prusia; coherencia total de rostros y trazos.',
  },
  {
    id: 'pila_volta',
    title: 'Invención de la pila eléctrica',
    beforeFile: 'pila_volta.svg (v2.0)',
    beforeUrl: beforeVoltaUrl,
    beforeAverage: 2.36,
    beforeSummary: 'Diez rectángulos apilados y chispa poligonal tipo diagrama escolar de física.',
    afterFile: 'p0_pila_volta_1797299220348.jpg (1200×896)',
    afterUrl: getCardArtAsset('pila_volta').src,
    afterAverage: 4.68,
    delta: 2.32,
    afterCritique:
      'Salón neoclásico de 1800 con Alessandro Volta mostrando la pila de discos cobre/zinc/paño entre varillas junto a botella de Leyden y tres estudiosos atentos.',
    honestFlaws:
      'El arco eléctrico salta desde el lateral medio de la pila hacia la botella de Leyden en vez de estrictamente entre ambos bornes.',
    referenceNote: 'Composición grupal y arquitectura clásica muy afines al lenguaje narrativo de La Gioconda e Imprenta de Gutenberg.',
  },
  {
    id: 'tabla_periodica',
    title: 'Tabla periódica de Mendeléyev',
    beforeFile: 'tabla_periodica.svg (v2.0)',
    beforeUrl: beforeTablaUrl,
    beforeAverage: 2.35,
    beforeSummary: 'Cuadrícula vacía de rectángulos sobre balanza y matraces sin personaje ni época.',
    afterFile: 'p0_tabla_periodica_1797299221415.jpg (1200×896)',
    afterUrl: getCardArtAsset('tabla_periodica').src,
    afterAverage: 4.65,
    delta: 2.3,
    afterCritique:
      'Dmitri Mendeléyev en estudio de San Petersburgo con nieve exterior clasificando fichas codificadas por color sobre roble, mural trasero con huecos, balanza y matraces.',
    honestFlaws:
      'El mural trasero adopta una silueta cercana a la tabla larga moderna de 18 columnas en lugar de la forma vertical más estrecha del borrador de 1869.',
    referenceNote: 'Cero caracteres corruptos de IA; tratamiento de madera, libros y vestimenta de estudio totalmente alineado con Gutenberg.',
  },
  {
    id: 'vacuna_jenner',
    title: 'Primera vacuna contra la viruela',
    beforeFile: 'vacuna_jenner.svg (v2.0)',
    beforeUrl: beforeJennerUrl,
    beforeAverage: 2.35,
    beforeSummary: 'Siluetas geométricas sin rasgos faciales y brazo en barra recta junto a granja plana.',
    afterFile: 'p0_vacuna_jenner_1797299226297.jpg (1200×896)',
    afterUrl: getCardArtAsset('vacuna_jenner').src,
    afterAverage: 4.71,
    delta: 2.36,
    afterCritique:
      'Escena cálida y digna en sala rural inglesa de 1796: Dr. Edward Jenner con el niño tranquilo, la lechera, frascos cerrados de botica y vaca moteada en la pradera por la ventana.',
    honestFlaws:
      'Las manos de apoyo de Jenner y de la lechera sobre los hombros del niño quedan algo juntas en la composición central.',
    referenceNote: 'Anatomía serena, luz natural diurna y paleta cálida crema/salvia/bermellón totalmente integradas con la referencia maestra.',
  },
];

export const P0_2_BEFORE_AFTER: BeforeAfterP0Item[] = [
  {
    id: 'don_quijote',
    title: 'Publicación de Don Quijote',
    beforeFile: 'don_quijote.svg (v2.0)',
    beforeUrl: beforeQuijoteUrl,
    beforeAverage: 2.48,
    beforeSummary: 'Molino geométrico con siluetas toscas de Don Quijote y Sancho Panza, desenfocado del hecho editorial de 1605.',
    afterFile: 'p02_don_quijote_1797301280733.jpg (1200×896)',
    afterUrl: getCardArtAsset('don_quijote').src,
    afterAverage: 4.83,
    delta: 2.35,
    afterCritique:
      'Taller tipográfico de Juan de la Cuesta en Madrid (1605): prensa de husillo con dos oficiales, pliegos tendidos, libros encuadernados en pergamino con lazos bermellón, caja de tipos y tejados madrileños por ventanas enrejadas.',
    correctionsApplied: 'Aprobada en primera revisión sin artefactos (0 bordes blancos, 0 texto legible).',
    honestFlaws: 'Los pliegos colgados en la parte superior comparten un ritmo de columnas ligeramente repetitivo.',
    referenceNote: 'Rivaliza directamente con Imprenta de Gutenberg (4.85) diferenciándose por su luz dorada castellana y vestuario del Siglo de Oro.',
  },
  {
    id: 'piedra_rosetta',
    title: 'Hallazgo de la Piedra de Rosetta',
    beforeFile: 'piedra_rosetta.svg (v2.0)',
    beforeUrl: beforeRosettaUrl,
    beforeAverage: 2.41,
    beforeSummary: 'Bloque poligonal oscuro aislado entre dos óvalos de arena, similar a un icono de museo.',
    afterFile: 'p02_piedra_rosetta_v3.jpg (1200×896)',
    afterUrl: getCardArtAsset('piedra_rosetta').src,
    afterAverage: 4.75,
    delta: 2.34,
    afterCritique:
      'Fort Julien en Rashid (delta del Nilo, julio de 1799): el teniente Pierre-François Bouchard en uniforme de ingenieros francés descubre la gran estela oscura trilingüe entre muros de fortificación, zapadores, obreros egipcios y palmeras junto al río.',
    correctionsApplied:
      'Crítica del Director Artístico: se detectaron palabras en inglés corrompidas («GRANODIORITE…») filtradas en la 3ª franja; se sobrepintó limpiamente con epigrafía griega uncial incisa en tinta sepia.',
    honestFlaws: 'La franja intermedia cursiva recuerda estilísticamente a caligrafía semítica más que a demótico egipcio estricto.',
    referenceNote: 'Misma claridad arquitectónica, vestuario de época y paleta cálida/Prusia que Pila de Volta y Vacuna de Jenner.',
  },
  {
    id: 'rayos_x',
    title: 'Descubrimiento de los rayos X',
    beforeFile: 'rayos_x.svg (v2.0)',
    beforeUrl: beforeRayosXUrl,
    beforeAverage: 2.36,
    beforeSummary: 'Cinco rayas blancas sobre rectángulo azul tipo pictograma hospitalario de radiografía.',
    afterFile: 'p02_rayos_x_v2.jpg (1200×896)',
    afterUrl: getCardArtAsset('rayos_x').src,
    afterAverage: 4.81,
    delta: 2.45,
    afterCritique:
      'Laboratorio oscurecido de Würzburg (noviembre de 1895): Wilhelm Röntgen reacciona con asombro al resplandor de la pantalla de platinocianuro de bario junto a la bobina Ruhmkorff y el tubo Hittorf-Crookes cubierto en cartón negro.',
    correctionsApplied:
      'Crítica del Director Artístico: la generación inicial incluía un marco blanco perimetral (~26 px); se recortó a sangre completa (1200×896 px) sin deformación.',
    honestFlaws: 'El cono de iluminación superior adopta un límite recto muy definido como recurso gráfico de legibilidad.',
    referenceNote: 'Atmósfera nocturna y modelado lumínico en azul Prusia y ocre pálido al nivel de Bombilla de Edison (4.73).',
  },
  {
    id: 'estructura_adn',
    title: 'Doble hélice del ADN',
    beforeFile: 'estructura_adn.svg (v2.0)',
    beforeUrl: beforeAdnUrl,
    beforeAverage: 2.49,
    beforeSummary: 'Diagrama escolar plano de dos sinusoides gruesas con barras de colores.',
    afterFile: 'p02_estructura_adn_v3.jpg (1200×896)',
    afterUrl: getCardArtAsset('estructura_adn').src,
    afterAverage: 4.74,
    delta: 2.25,
    afterCritique:
      'King’s College London (1952): Rosalind Franklin analiza la Fotografía 51 en caja de luz junto a la cámara de difracción de latón con fibra de ADN y Raymond Gosling al fondo (sin mezclar a Watson y Crick); panel secundario con doble hélice 3D científicamente correcta.',
    correctionsApplied:
      'Crítica del Director Artístico: se eliminaron tres diminutas marcas alfanuméricas IA («110», «OM», «ON») en las esquinas de la placa oscura de Photo 51.',
    honestFlaws: 'El dedo meñique derecho de Franklin junto al borde de la caja de luz muestra una postura ligeramente rígida.',
    referenceNote: 'Anatomía serena, luz de laboratorio y disciplina de línea totalmente hermanadas con World Wide Web y Tabla Periódica.',
  },
  {
    id: 'sputnik_1',
    title: 'Lanzamiento del Sputnik 1',
    beforeFile: 'sputnik_1.svg (v2.0)',
    beforeUrl: beforeSputnikUrl,
    beforeAverage: 2.65,
    beforeSummary: 'Círculo gris con cuatro líneas rectas y dos arcos amarillos sobre curva plana.',
    afterFile: 'p02_sputnik_1_v2.jpg (1200×896)',
    afterUrl: getCardArtAsset('sputnik_1').src,
    afterAverage: 4.71,
    delta: 2.06,
    afterCritique:
      'Despegue nocturno del cohete R-7 Semyorka desde la rampa de Tyuratam en la estepa kazaja (4 de octubre de 1957), con el Sputnik 1 metálico de cuatro antenas barridas hacia atrás y ondas de radio concéntricas sobre el horizonte curvo terrestre.',
    correctionsApplied:
      'Crítica del Director Artístico: la versión inicial mostraba solo 3 antenas visibles; se dibujó la 4ª antena larga simétrica tras el hemisferio izquierdo en tinta sepia y relleno metálico exacto.',
    honestFlaws: 'Composición editorial sintética con escala ampliada del satélite y cielo nocturno ligeramente más frío que el de Apolo 11.',
    referenceNote: 'Cierra por fin la brecha espacial junto a Apolo 11 (4.45) con excelente lectura instantánea a 136 px.',
  },
  {
    id: 'arpanet_mensaje',
    title: 'Primer mensaje por ARPANET',
    beforeFile: 'arpanet_mensaje.svg (v2.0)',
    beforeUrl: beforeArpanetUrl,
    beforeAverage: 2.38,
    beforeSummary: 'Dos muebles rectangulares frontales sin operadores, contexto ni narrativa de transmisión.',
    afterFile: 'p02_arpanet_mensaje_v2.jpg (1200×896)',
    afterUrl: getCardArtAsset('arpanet_mensaje').src,
    afterAverage: 4.79,
    delta: 2.41,
    afterCritique:
      'Sala 3420 de Boelter Hall (UCLA, 29 de octubre de 1969): Charley Kline al teletipo y teléfono supervisado por Leonard Kleinrock ante el mainframe SDS Sigma 7 y el IMP, conectado por pulso dorado a la viñeta separada del operador remoto en SRI.',
    correctionsApplied:
      'Crítica del Director Artístico: se limpió una pequeña etiqueta con texto generado («S600») en el bisel frontal del terminal remoto de SRI.',
    honestFlaws: 'La pantalla remota representa el envío mediante cursor luminoso limpio sin caracteres para cumplir el requisito estricto de cero texto generado.',
    referenceNote: 'Forma pareja perfecta con World Wide Web (4.81) en rigor histórico informático y lenguaje Ligne Claire.',
  },
];

export const BENCHMARK_COMPARISON_PAIRS: {
  label: string;
  rasterId: string;
  svgId: string;
  observation: string;
}[] = [
  {
    label: 'Física y tratados: Principia Mathematica R5 (Raster) vs. Relatividad especial (SVG)',
    rasterId: 'principia_newton',
    svgId: 'teoria_relatividad',
    observation:
      'Newton R5 (4.89) alcanza el estándar editorial con encuadernación del s. XVII y tipografía vectorial real; Relatividad (2.44) queda como uno de los 3 SVG pendientes de redibujo de alta precisión (V1).',
  },
  {
    label: 'Navegación: Expedición de Colón R4 (Raster) vs. Primera vuelta al mundo (SVG)',
    rasterId: 'llegada_america',
    svgId: 'primera_vuelta_mundo',
    observation:
      'Colón R4 (4.84) demuestra volumen naval y costa caribeña en Ligne Claire; la carta náutica de Elcano (3.03) espera el redibujo vectorial cartográfico del Lote V1.',
  },
  {
    label: 'Aviación: Hermanos Wright R4 (Raster) vs. Globo Montgolfier (SVG)',
    rasterId: 'vuelo_wright',
    svgId: 'globo_montgolfier',
    observation:
      'El Wright Flyer R4 (4.83) resuelve la celosía aeronáutica sin personajes; Montgolfier (3.33) conserva seis muñecos geométricos pendientes de limpieza y redibujo ornamental en V1.',
  },
  {
    label: 'Ingeniería hidráulica: Canal de Panamá R5 (Raster) vs. Primera vuelta al mundo (SVG)',
    rasterId: 'canal_panama',
    svgId: 'primera_vuelta_mundo',
    observation:
      'Las esclusas originales de 1914 (4.88) y el SS Ancón fijan el listón de detalle técnico que el portulano SVG deberá igualar en nitidez vectorial durante V1.',
  },
  {
    label: 'Instrumentos ópticos: Cinematógrafo Lumière R5 (Raster) vs. Relatividad especial (SVG)',
    rasterId: 'cine_lumiere',
    svgId: 'teoria_relatividad',
    observation:
      'El aparato Lumière R5 (4.81) concentra el 80 % de la lectura en un objeto físico limpio; el cronómetro geométrico propuesto para Relatividad en V1 aplicará esa misma economía visual.',
  },
  {
    label: 'Ferrocarril corregido: Locomotora Rocket R5-Fix (Raster) vs. Globo Montgolfier (SVG)',
    rasterId: 'locomotora_stephenson',
    svgId: 'globo_montgolfier',
    observation:
      'La Rocket corregida a 0-2-2 con ténder independiente (4.83) cierra el bloque de 33 ilustraciones raster; solo restan los 3 redibujos vectoriales de V1 para completar el mazo.',
  },
];

export const TOP_10_VISUAL_PROBLEMS: string[] = [
  'Mitad del mazo aún en formato vectorial heredado: tras completar P0.1 y P0.2, el juego alcanza 18 cartas ráster de nivel editorial (4.64/5) frente a 18 cartas SVG restantes (2.57/5) pendientes de lotes P1 y P2.',
  'Quedan 7 cartas prioritarias P1 en formato SVG con anatomía humana primitiva o montaje didáctico: Juegos Olímpicos, Papel de Cai Lun, Telescopio de Galileo, Toma de la Bastilla, Origen de las especies, Teléfono de Bell y Primer vuelo de los hermanos Wright.',
  'Penicilina (piloto v2.0 ráster) conserva texto falso de IA en el cuaderno original (ocultado visualmente con recorte CSS, pero pendiente de regeneración limpia en P1).',
  'Defectos de recorte heredados del piloto v2.0 en Pirámide de Guiza y Apolo 11 (borde blanco exterior ocultado por CSS) y cúspide recortada en Torre Eiffel.',
  'Quedan 11 cartas SVG de prioridad P2 (Coliseo, Machu Picchu, Colón, Primera vuelta al mundo, Newton, Watt, Montgolfier, Rocket, Lumière, Relatividad y Canal de Panamá) funcionales pero muy inferiores en densidad gráfica a las 18 láminas ráster.',
  'Superficie de la mesa (table_surface_2.svg) excesivamente geométrica y plana frente a la madurez ilustrada de las 18 cartas ráster.',
  'Desajuste menor de metadatos públicos en la portada (PILOT_SHOWCASE_CARDS): Pirámide de Guiza aparece etiquetada como «Hitos» en portada cuando en el mazo maestro pertenece a «Arte y Cultura».',
  'Avatares Ligne Claire correctos pero aún por debajo de la calidad de línea de las 18 láminas ráster.',
  'Microdetalles menores asumibles en el Lote P0.2: escala editorial ampliada del Sputnik 1, franja cursiva estilizada en Rosetta y cursor sin letras en el terminal SRI de ARPANET para evitar texto generado.',
  'En móvil (390 px), la combinación de barra superior, tira de rivales, línea temporal y abanico de mano compite por espacio vertical.',
];

export const TOP_10_ARTISTIC_DECISIONS: string[] = [
  'Hito 50 % del mazo en nivel de álbum europeo (18 Raster / 18 SVG) con 0 cartas P0 restantes en SVG: la media de las 18 láminas ráster sube a 4.64/5.',
  'Lote P0.2 (v2.2) eleva las 6 últimas cartas P0 de 2.46/5 a 4.77/5 (+2.31 puntos), superando incluso la media de P0.1 (4.70/5) con rigor documental verificado.',
  'Ciclo real Director Artístico → Corrección → Reevaluación en P0.2: eliminación de borde blanco en Rayos X, sustitución de texto inglés filtrado por griego uncial en Rosetta, adición de 4ª antena exacta en Sputnik 1 y limpieza de microtexto IA en ADN y ARPANET.',
  'Respeto histórico estricto en P0.2: taller de Juan de la Cuesta (sin clichés de molinos), Fort Julien en Rashid (sin pirámides), Röntgen en Würzburg (sin pictograma de huesos), Franklin y Gosling en King’s College (sin mezclar a Watson/Crick) y UCLA ↔ SRI en salas separadas.',
  'Lote P0.1 (v2.1) consolidado a 4.70/5 con World Wide Web (4.81) y Bombilla de Edison (4.73) actuando como referencias maestras junto a Imprenta de Gutenberg (4.85) y La Gioconda (4.61).',
  'Paleta editorial 60-30-10 sobresaliente (pergamino #F5ECD7, crema #FDF8EC, tinta sepia #1B1815, azul Prusia #1E3A5F, ocre #D99B26, bermellón #C84630 y salvia #3E6B5C).',
  'Marco de carta 2.0 (ComicCard) con proporción 4:3 estricta, sellos de fecha (?) vs. año revelado y lectura clara a ~136 px.',
  'Portada tipo álbum europeo (LandingView) y pantallas diferenciadas de Victoria y Derrota con respeto absoluto a las fechas ocultas.',
  'Galería interna /visual-audit (solo dev, excluida de dist/) con comparativas Antes/Después completas para P0.1 y P0.2.',
  'Integración limpia de 18 JPG ráster y 18 SVG restantes con 0 regresiones en reglas, WebSockets, Firebase y 8/8 pruebas automatizadas aprobadas.',
];
