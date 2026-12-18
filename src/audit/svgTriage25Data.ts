import { VISUAL_AUDIT_CARDS, type AuditedCardItem } from './visualAuditData';

export type SvgGroupId = 'P1' | 'P2';
export type SvgClassification = 'mantener' | 'redibujar_svg' | 'sustituir_raster';
export type SvgProductionBatchId = 'R3' | 'R4' | 'R5' | 'V1';

export interface SvgEightCriteriaScores {
  identificacionInmediata: number;
  protagonismoObjeto: number;
  calidadDibujo: number;
  composicion: number;
  fidelidadHistorica: number;
  coherenciaLigneClaire: number;
  legibilidadCarta: number;
  coherenciaCromatica: number;
}

export interface SvgTriageEntry {
  id: string;
  order: number;
  group: SvgGroupId;
  svgPrimitivesCount: number;
  svgBytes: number;
  currentCharactersCount: number;
  currentObjectShare: string;
  classification: SvgClassification;
  productionBatch: SvgProductionBatchId;
  batchPriority: number;
  recommendedRasterRefId: (typeof SVG_MASTER_REFERENCE_IDS)[number];
  scores: SvgEightCriteriaScores;
  visualProblems: string[];
  improvementProposal: {
    protagonistObject: string;
    characterPolicy: string;
    targetComposition: string;
    elementsToRemove: string;
  };
  classificationJustification: string;
  rasterComparisonNotes: {
    enlargedScale: string;
    cardSizeScale: string;
  };
}

export interface HydratedSvgTriage extends SvgTriageEntry {
  card: AuditedCardItem;
  catalogPosition: number;
  averageScore: number;
}

export const SVG_EIGHT_CRITERIA_META: {
  key: keyof SvgEightCriteriaScores;
  label: string;
  shortLabel: string;
}[] = [
  { key: 'identificacionInmediata', label: 'Identificación inmediata', shortLabel: 'Identificación' },
  { key: 'protagonismoObjeto', label: 'Protagonismo del objeto', shortLabel: 'Protagonismo' },
  { key: 'calidadDibujo', label: 'Calidad del dibujo', shortLabel: 'Calidad dibujo' },
  { key: 'composicion', label: 'Composición', shortLabel: 'Composición' },
  { key: 'fidelidadHistorica', label: 'Fidelidad histórica', shortLabel: 'Fidelidad hist.' },
  { key: 'coherenciaLigneClaire', label: 'Coherencia Ligne Claire', shortLabel: 'Ligne Claire' },
  { key: 'legibilidadCarta', label: 'Legibilidad a tamaño carta', shortLabel: 'Legib. carta' },
  { key: 'coherenciaCromatica', label: 'Coherencia cromática', shortLabel: 'Paleta' },
];

/**
 * Exact 16 approved raster master references defined for CRONOCOMIC 2.5 comparison.
 */
export const SVG_MASTER_REFERENCE_IDS = [
  'imprenta_gutenberg',
  'gioconda',
  'piramide_guiza',
  'torre_eiffel',
  'penicilina',
  'apolo_11',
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

function calcAverage(scores: SvgEightCriteriaScores): number {
  const vals = Object.values(scores);
  return Math.round((vals.reduce((acc, v) => acc + v, 0) / vals.length) * 100) / 100;
}

const RAW_SVG_TRIAGE_ENTRIES: SvgTriageEntry[] = [
  // =========================================================================
  // GRUPO P1 (7 cartas)
  // =========================================================================
  {
    id: 'juegos_olimpicos',
    order: 1,
    group: 'P1',
    svgPrimitivesCount: 59,
    svgBytes: 7311,
    currentCharactersCount: 2,
    currentObjectShare: '~18 %',
    classification: 'sustituir_raster',
    productionBatch: 'R3',
    batchPriority: 1,
    recommendedRasterRefId: 'piramide_guiza',
    scores: {
      identificacionInmediata: 3.1,
      protagonismoObjeto: 1.8,
      calidadDibujo: 1.6,
      composicion: 2.1,
      fidelidadHistorica: 2.7,
      coherenciaLigneClaire: 1.8,
      legibilidadCarta: 2.7,
      coherenciaCromatica: 3.3,
    },
    visualProblems: [
      'Los dos corredores son muñecos geométricos (cabeza circular, torso trapezoidal y brazos/piernas en líneas rectas) impropios de una lámina editorial.',
      'Foco visual fragmentado en cuatro elementos competidores: templo dórico al fondo, olivos a la izquierda, trípode con llama y dos figuras rígidas en primer plano.',
      'El templo carece de perspectiva real, éntasis en las columnas y profundidad atmosférica; las nubes son recortes esquemáticos repetitivos.',
      'La calidad de trazo y volumen queda a años luz de referentes monumentales como Gran Pirámide de Guiza o Torre Eiffel.',
    ],
    improvementProposal: {
      protagonistObject: 'Gran pebetero trípode olímpico de bronce cincelado con llama viva y corona de olivo en primer plano.',
      characterPolicy: '0 personas (objeto protagonista absoluto).',
      targetComposition: 'Trípode de bronce con relieves clásicos y llama editorial dominando el 75 %–82 % del encuadre sobre pedestal de piedra caliza, con la columnata del templo de Olimpia suavemente subordinada en segundo plano.',
      elementsToRemove: 'Eliminar los 2 corredores geométricos, la pista rayada genérica y los olivos de elipses planas.',
    },
    classificationJustification:
      'Requiere textura metálica de bronce envejecido, modelado orgánico de la llama y piedra clásica con iluminación cálida mediterránea. El formato raster Ligne Claire garantiza continuidad directa con Gran Pirámide de Guiza y Piedra de Rosetta.',
    rasterComparisonNotes: {
      enlargedScale: 'Al ampliar se evidencian las extremidades trazadas como segmentos rectos con stroke redondeado y la repetición mecánica de rectángulos en las columnas.',
      cardSizeScale: 'En tamaño real de carta los dos muñecos roban la mirada y rebajan el aspecto del mazo a clipart escolar frente a las láminas raster adyacentes.',
    },
  },
  {
    id: 'papel_cai_lun',
    order: 2,
    group: 'P1',
    svgPrimitivesCount: 38,
    svgBytes: 5642,
    currentCharactersCount: 1,
    currentObjectShare: '~26 %',
    classification: 'sustituir_raster',
    productionBatch: 'R3',
    batchPriority: 2,
    recommendedRasterRefId: 'imprenta_gutenberg',
    scores: {
      identificacionInmediata: 2.6,
      protagonismoObjeto: 2.1,
      calidadDibujo: 1.7,
      composicion: 2.2,
      fidelidadHistorica: 3.0,
      coherenciaLigneClaire: 1.9,
      legibilidadCarta: 2.4,
      coherenciaCromatica: 3.3,
    },
    visualProblems: [
      'La figura de Cai Lun está construida como un trapecio rojo con un círculo de cabeza, dos rayas por ojos y un brazo en bloque rígido.',
      'Sin leer el título, el conjunto cuesta de identificar al instante: los pliegos pegados a la pared parecen ventanas y la tina es un rectángulo plano con una elipse azul.',
      'Cero textura de fibras vegetales, agua, veta de madera o papel artesanal; el bambú lateral son dos líneas verdes con trazos rectos.',
      'Contraste visual muy acusado al colocarlo junto a Imprenta de Gutenberg o Don Quijote R1.1.',
    ],
    improvementProposal: {
      protagonistObject: 'Tamiz/molde tradicional de bambú (forma papelera Han) sosteniendo una hoja fresca de papel de morera sobre la tina de pulpa.',
      characterPolicy: '0 personas (solo objeto protagonista).',
      targetComposition: 'Primer plano tres cuartos (75 %–82 %) del bastidor de madera y finas varillas de bambú apoyado sobre el borde de la tina con fibras húmedas, acompañado por un pliego seco y un pincel de caligrafía sobrio sobre muro cálido despejado.',
      elementsToRemove: 'Eliminar la figura geométrica de Cai Lun, el alero azul plano superior y los tallos rígidos de bambú.',
    },
    classificationJustification:
      'El tacto orgánico del papel húmedo, la trama fina del tamiz de bambú y la veta de la madera exigen riqueza de dibujo raster para dialogar de igual a igual con Imprenta de Gutenberg y Don Quijote R1.1.',
    rasterComparisonNotes: {
      enlargedScale: 'La anatomía caricaturesca de Cai Lun y el rectángulo liso de la tina resultan rudimentarios junto a la madera tallada y las sombras de Imprenta de Gutenberg.',
      cardSizeScale: 'A 148 px de ancho la escena se lee confusa (mancha roja + caja marrón) y pierde el vínculo inmediato con la fabricación del papel.',
    },
  },
  {
    id: 'telescopio_galileo',
    order: 3,
    group: 'P1',
    svgPrimitivesCount: 32,
    svgBytes: 4229,
    currentCharactersCount: 1,
    currentObjectShare: '~30 %',
    classification: 'sustituir_raster',
    productionBatch: 'R3',
    batchPriority: 3,
    recommendedRasterRefId: 'pila_volta',
    scores: {
      identificacionInmediata: 3.3,
      protagonismoObjeto: 2.3,
      calidadDibujo: 1.8,
      composicion: 2.3,
      fidelidadHistorica: 3.0,
      coherenciaLigneClaire: 2.0,
      legibilidadCarta: 2.8,
      coherenciaCromatica: 3.4,
    },
    visualProblems: [
      'El telescopio se reduce a tres polígonos planos sin volumen cilíndrico, anillos de latón ni óptica visible, apoyado sobre un trípode de tres líneas rectas.',
      'Galileo en la esquina inferior izquierda es una figura recortada de cabeza circular sin rostro real que compite con el instrumento.',
      'Júpiter con sus cuatro satélites parece un esquema flotante pegado en la esquina superior derecha más que una observación nocturna editorial.',
      'El perfil veneciano de fondo está formado por bloques ortogonales planos sin profundidad.',
    ],
    improvementProposal: {
      protagonistObject: 'El telescopio refractor histórico de Galileo (tubo forrado en cuero repujado con molduras y objetivos de latón sobre soporte clásico).',
      characterPolicy: '0 personas (objeto protagonista; sigue el ejemplo explícito de la Biblia 2.3).',
      targetComposition: 'El refractor en diagonal ascendente ocupando el 78 %–82 % del encuadre sobre un antepecho de piedra sobrio, apuntando hacia un cielo nocturno azul prusia despejado donde brilla discretamente Júpiter con cuatro diminutos puntos alineados.',
      elementsToRemove: 'Eliminar la figura rígida de Galileo, la silueta dentada de edificios y el esquema gigante de Júpiter con rayas gruesas.',
    },
    classificationJustification:
      'Instrumento óptico histórico de cuero, madera torneada y latón con brillos controlados y atmósfera nocturna editorial; requiere la misma presencia material que Pila de Volta R2 y Bombilla de Edison R1.',
    rasterComparisonNotes: {
      enlargedScale: 'Al ampliar se aprecia la ausencia total de curvatura cilíndrica en el tubo, reflejos en las lentes y textura de piedra o madera.',
      cardSizeScale: 'En mano de juego el instrumento pierde protagonismo frente al círculo gigante de Júpiter y el muñeco izquierdo, viéndose más diagrama que lámina.',
    },
  },
  {
    id: 'revolucion_francesa',
    order: 4,
    group: 'P1',
    svgPrimitivesCount: 31,
    svgBytes: 4591,
    currentCharactersCount: 4,
    currentObjectShare: '~34 %',
    classification: 'sustituir_raster',
    productionBatch: 'R3',
    batchPriority: 4,
    recommendedRasterRefId: 'torre_eiffel',
    scores: {
      identificacionInmediata: 3.2,
      protagonismoObjeto: 2.4,
      calidadDibujo: 1.7,
      composicion: 2.1,
      fidelidadHistorica: 2.6,
      coherenciaLigneClaire: 1.8,
      legibilidadCarta: 2.8,
      coherenciaCromatica: 3.3,
    },
    visualProblems: [
      'Cuatro ciudadanos idénticos copiados y pegados (círculo + trapecio + triángulo rojo de gorro) ocupan el primer plano con apariencia de peones de tablero.',
      'La fortaleza de la Bastilla queda reducida a tres rectángulos lisos sin cilindricidad en sus torres medievales, sillares ni perspectiva.',
      'La bandera tricolor son tres rectángulos rígidos sin pliegues ni movimiento textil, y el humo son tres círculos solapados.',
      'Incumple frontalmente la Biblia Artística 2.3 por exceso de personajes geométricos y falta de volumen arquitectónico.',
    ],
    improvementProposal: {
      protagonistObject: 'Las torres medievales de la Bastilla con su puente levadizo y una gran bandera tricolor ondulante con volumen textil real (o composición de objeto simbólico histórico: escarapela tricolor, gorro frigio textil y cadenas rotas sobre adoquín).',
      characterPolicy: '0 personajes en primer plano (máximo microescala arquitectónica o naturaleza muerta simbólica).',
      targetComposition: 'Enfoque monumental limpio (75 %–82 %) centrado en las torres de sillería de la Bastilla con volumen cilíndrico real, puente levadizo y bandera tricolor con pliegues orgánicos bajo cielo cálido editorial y humo atmosférico contenido.',
      elementsToRemove: 'Eliminar los 4 muñecos repetidos, las nubes circulares rígidas y la plaza gris vacía sin textura.',
    },
    classificationJustification:
      'Exige volumen cilíndrico de mampostería medieval, pliegues textiles realistas y profundidad atmosférica Ligne Claire comparable a Torre Eiffel y Gran Pirámide de Guiza.',
    rasterComparisonNotes: {
      enlargedScale: 'Los cuatro ciudadanos clonados y las tres cajas planas de la fortaleza exponen de inmediato la brecha frente a la arquitectura detallada de las cartas raster.',
      cardSizeScale: 'Aunque los colores azul-blanco-rojo permiten reconocer el tema, el acabado de bloques planos y círculos choca con el nivel editorial del resto del mazo.',
    },
  },
  {
    id: 'origen_especies',
    order: 5,
    group: 'P1',
    svgPrimitivesCount: 24,
    svgBytes: 3885,
    currentCharactersCount: 0,
    currentObjectShare: '~36 %',
    classification: 'sustituir_raster',
    productionBatch: 'R3',
    batchPriority: 5,
    recommendedRasterRefId: 'don_quijote',
    scores: {
      identificacionInmediata: 2.8,
      protagonismoObjeto: 2.4,
      calidadDibujo: 1.6,
      composicion: 2.0,
      fidelidadHistorica: 2.8,
      coherenciaLigneClaire: 1.8,
      legibilidadCarta: 2.3,
      coherenciaCromatica: 3.1,
    },
    visualProblems: [
      'Parece un icono escolar: cada pinzón de Darwin en el cuaderno está dibujado con una elipse y un triángulo amarillo por pico.',
      'Triple foco sin jerarquía clara: un cuaderno rectangular frontal pegado a la izquierda, una tortuga geométrica a la derecha y un volcán con un barco diminuto arriba.',
      'Solo 24 primitivas en total; la tortuga carece de caparazón texturizado o anatomía naturalista, y el libro no tiene perspectiva ni grosor de páginas.',
      'Al compararlo con Don Quijote R1.1 o Vacuna de Jenner R1.1, la diferencia de calidad editorial es extrema.',
    ],
    improvementProposal: {
      protagonistObject: 'Cuaderno naturalista de campo abierto de Darwin con láminas científicas detalladas de los pinzones de Galápagos y boceto del árbol evolutivo.',
      characterPolicy: '0 personas (objeto protagonista).',
      targetComposition: 'Gran primer plano en perspectiva tres cuartos (78 %–82 %) del cuaderno encuadernado abierto sobre mesa de camarote de madera noble, mostrando ilustraciones ornitológicas finas a tinta sepia de picos diferenciados, un diagrama limpio de ramificación y una lupa de latón discreta (sin texto generado por IA ni fechas).',
      elementsToRemove: 'Eliminar la tortuga recortada, el paisaje volcánico, el mar y la silueta diminuta del Beagle que dividen el foco.',
    },
    classificationJustification:
      'El dibujo científico naturalista de aves, la encuadernación de cuero, el papel verjurado y la lupa de latón exigen calidad raster editorial de primer nivel, emparejada directamente con Don Quijote R1.1 y Vacuna de Jenner R1.1.',
    rasterComparisonNotes: {
      enlargedScale: 'Al ampliar el contraste con Don Quijote R1.1 es demoledor: un rectángulo blanco plano con dos elipses por pájaros frente a un volumen histórico con pliegos, sombra y grabado sepia.',
      cardSizeScale: 'A tamaño real de carta los dos pájaros geométricos y las líneas azules del cuaderno pierden legibilidad y parecen un pictograma genérico.',
    },
  },
  {
    id: 'telefono_bell',
    order: 6,
    group: 'P1',
    svgPrimitivesCount: 23,
    svgBytes: 3515,
    currentCharactersCount: 1,
    currentObjectShare: '~32 %',
    classification: 'sustituir_raster',
    productionBatch: 'R3',
    batchPriority: 6,
    recommendedRasterRefId: 'pila_volta',
    scores: {
      identificacionInmediata: 2.5,
      protagonismoObjeto: 2.2,
      calidadDibujo: 1.7,
      composicion: 2.1,
      fidelidadHistorica: 2.6,
      coherenciaLigneClaire: 1.8,
      legibilidadCarta: 2.4,
      coherenciaCromatica: 3.2,
    },
    visualProblems: [
      'Con solo 23 primitivas, el transmisor de Bell son dos rectángulos marrones y un triángulo amarillo con una elipse negra, sin profundidad ni mecánica acústica.',
      'Incluye ondas de sonido azules tipo icono de altavoz y una figura geométrica de Bell a la izquierda con barba en media luna.',
      'El frasco de batería a la derecha parece un vaso de cristal plano que compite por espacio en el escritorio.',
      'A tamaño de carta cuesta reconocer inmediatamente un teléfono sin leer el título.',
    ],
    improvementProposal: {
      protagonistObject: 'El aparato telefónico histórico de Alexander Graham Bell (transmisor acústico/caja de nogal barnizado con bocina de latón, bobina electromagnética y bornes metálicos).',
      characterPolicy: '0 personas (objeto protagonista, siguiendo el estándar de Pila de Volta R2 y Bombilla de Edison R1).',
      targetComposition: 'Aparato telefónico histórico en ángulo tres cuartos dominando el 78 %–82 % del encuadre sobre mesa de madera sobria y pared cálida despejada, con cable trenzado de cobre y el auricular/receptor clásico claramente identificable.',
      elementsToRemove: 'Eliminar la figura geométrica de Bell, las ondas sonoras de pictograma y el vaso galvánico lateral.',
    },
    classificationJustification:
      'Artefacto electroacústico histórico de nogal pulido, latón torneado y bobina de cobre que requiere modelado volumétrico y luz Ligne Claire idénticos a Pila de Volta R2, Bombilla de Edison R1 y ARPANET R1.1.',
    rasterComparisonNotes: {
      enlargedScale: 'Junto a Pila de Volta R2, las cajas planas sin perspectiva y el perfil rígido de Bell quedan completamente desfasados.',
      cardSizeScale: 'En tamaño real de carta el dispositivo central no se lee de inmediato como teléfono y las rayas azules refuerzan un aspecto de icono básico.',
    },
  },
  {
    id: 'vuelo_wright',
    order: 7,
    group: 'P1',
    svgPrimitivesCount: 29,
    svgBytes: 4126,
    currentCharactersCount: 2,
    currentObjectShare: '~44 %',
    classification: 'sustituir_raster',
    productionBatch: 'R4',
    batchPriority: 1,
    recommendedRasterRefId: 'apolo_11',
    scores: {
      identificacionInmediata: 3.4,
      protagonismoObjeto: 3.1,
      calidadDibujo: 2.0,
      composicion: 2.6,
      fidelidadHistorica: 2.9,
      coherenciaLigneClaire: 2.1,
      legibilidadCarta: 3.1,
      coherenciaCromatica: 3.4,
    },
    visualProblems: [
      'El Wright Flyer I carece de motor, cadenas de transmisión, doble hélice trasera, costillas de las alas y cables tensores: son dos polígonos crema unidos por cinco rayas.',
      'Orville tumbado en el ala es una elipse azul con un círculo, y Wilbur corriendo abajo es un muñeco de palos con piernas en V.',
      'Las dunas y el raíl de madera son franjas planas sin textura de arena ni sombra proyectada por el biplano en vuelo.',
      'No alcanza la riqueza aeronáutica ni el acabado de álbum de Apolo 11 o Sputnik 1.',
    ],
    improvementProposal: {
      protagonistObject: 'El biplano histórico Wright Flyer I recién despegado en perspectiva tres cuartos dinámica.',
      characterPolicy: '0 personajes secundarios en tierra (solo silueta integrada y discreta del piloto tumbado dentro de la estructura del avión, análogo al astronauta único de Apolo 11).',
      targetComposition: 'El Wright Flyer I dominando el 75 %–80 % del cuadro a baja altura sobre las dunas limpias de Kitty Hawk, con estructura de madera de abeto, muselina tensada, costillas visibles, doble timón delantero, tirantes finos y doble hélice trasera, proyectando una sombra limpia sobre la arena.',
      elementsToRemove: 'Eliminar la figura geométrica de Wilbur corriendo en la esquina inferior derecha y las nubes rígidas repetitivas.',
    },
    classificationJustification:
      'La compleja celosía tridimensional de alas de tela, tirantes, patines de madera y luz costera necesita dibujo orgánico y perspectiva raster para igualar el acabado aeronáutico de Apolo 11.',
    rasterComparisonNotes: {
      enlargedScale: 'Al ampliar se hace evidente la falta de estructura aeronáutica, hélices y anatomía real en los dos hermanos.',
      cardSizeScale: 'La silueta de biplano se reconoce rápido, pero los trazos simplificados y el muñeco inferior desentonan al lado de Apolo 11.',
    },
  },

  // =========================================================================
  // GRUPO P2 (11 cartas)
  // =========================================================================
  {
    id: 'coliseo_romano',
    order: 8,
    group: 'P2',
    svgPrimitivesCount: 57,
    svgBytes: 8931,
    currentCharactersCount: 3,
    currentObjectShare: '~62 %',
    classification: 'sustituir_raster',
    productionBatch: 'R4',
    batchPriority: 2,
    recommendedRasterRefId: 'torre_eiffel',
    scores: {
      identificacionInmediata: 4.0,
      protagonismoObjeto: 3.4,
      calidadDibujo: 2.5,
      composicion: 2.9,
      fidelidadHistorica: 3.2,
      coherenciaLigneClaire: 2.6,
      legibilidadCarta: 3.6,
      coherenciaCromatica: 3.7,
    },
    visualProblems: [
      'Pese a ser el SVG con mayor número de elementos (57), los tres pisos de arcos están repetidos ortogonalmente con idéntico ancho, sin el escorzo curvo real de la fachada elíptica.',
      'Faltan columnas adosadas, capiteles, sillería de travertino, volumen interior de las galerías y sombra arquitectónica cálida.',
      'Los tres ciudadanos en toga del primer plano son conos con cabeza redonda que infantilizan el monumento.',
      'Junto a Torre Eiffel o Gran Pirámide de Guiza, su aspecto es rígido y mecánico.',
    ],
    improvementProposal: {
      protagonistObject: 'El Anfiteatro Flavio (Coliseo de Roma) íntegro y monumental con sus cuatro niveles y mástiles del velarium.',
      characterPolicy: '0 personajes protagonistas (como máximo microescala arquitectónica al pie, igual que Torre Eiffel).',
      targetComposition: 'Gran vista tres cuartos curva del Coliseo ocupando el 78 %–82 % del encuadre en piedra travertino dorada, con escorzo real en las arcadas, sombras profundas en los vanos y cielo cálido despejado.',
      elementsToRemove: 'Eliminar los 3 muñecos con toga en primer plano y las nubes simétricas.',
    },
    classificationJustification:
      'Arquitectura monumental curva con decenas de arcadas en perspectiva escorzada y textura de travertino romano; merece el mismo tratamiento raster Ligne Claire de gran álbum que Torre Eiffel y Gran Pirámide de Guiza.',
    rasterComparisonNotes: {
      enlargedScale: 'Al ampliar salta a la vista la repetición idéntica de arcos sin curvatura en perspectiva y los tres personajes en forma de cono.',
      cardSizeScale: 'Es de las SVG más legibles a tamaño de carta, pero al compararla junto a Torre Eiffel resulta notablemente más plana y esquemática.',
    },
  },
  {
    id: 'machu_picchu',
    order: 9,
    group: 'P2',
    svgPrimitivesCount: 25,
    svgBytes: 3951,
    currentCharactersCount: 0,
    currentObjectShare: '~58 %',
    classification: 'sustituir_raster',
    productionBatch: 'R4',
    batchPriority: 3,
    recommendedRasterRefId: 'piramide_guiza',
    scores: {
      identificacionInmediata: 3.7,
      protagonismoObjeto: 3.2,
      calidadDibujo: 2.2,
      composicion: 2.8,
      fidelidadHistorica: 3.1,
      coherenciaLigneClaire: 2.4,
      legibilidadCarta: 3.3,
      coherenciaCromatica: 3.6,
    },
    visualProblems: [
      'Solo 25 primitivas para un conjunto arquitectónico y geográfico complejo: el pico Huayna Picchu es un triángulo plano partido en dos tonos.',
      'Las terrazas agrícolas son cuatro trapecios lisos sin mampostería inca, escalinatas ni vegetación andina real.',
      'La llama en primer plano a la derecha es una elipse blanca con cuatro palos verticales que resta rigor editorial.',
      'Carece de profundidad atmosférica andina y detalle arquitectónico comparable a Gran Pirámide de Guiza.',
    ],
    improvementProposal: {
      protagonistObject: 'La ciudadela inca de Machu Picchu con sus andenes de piedra y recintos graníticos frente al perfil del Huayna Picchu.',
      characterPolicy: '0 personas y 0 animales esquemáticos.',
      targetComposition: 'Vista panorámica editorial limpia (75 %–82 %) destacando los muros de granito poligonal, el Torreón semicircular, las terrazas escalonadas y la silueta escarpada del Huayna Picchu con bruma ligera y paleta salvia/ocre de CRONOCOMIC.',
      elementsToRemove: 'Eliminar la llama esquemática en la esquina inferior derecha y las nubes vectoriales genéricas.',
    },
    classificationJustification:
      'El paisaje escarpado andino combinado con sillería poligonal inca y atmósfera de niebla requiere textura orgánica y riqueza de planos raster para igualar el nivel monumental de Gran Pirámide de Guiza.',
    rasterComparisonNotes: {
      enlargedScale: 'La montaña triangular plana, los edificios de cajas simples y la llama de elipse con cuatro líneas quedan muy por debajo del estándar raster.',
      cardSizeScale: 'El encuadre se identifica rápido como Machu Picchu, pero la pobreza de detalle lo delata de inmediato junto a las láminas raster.',
    },
  },
  {
    id: 'llegada_america',
    order: 10,
    group: 'P2',
    svgPrimitivesCount: 24,
    svgBytes: 4174,
    currentCharactersCount: 0,
    currentObjectShare: '~56 %',
    classification: 'sustituir_raster',
    productionBatch: 'R4',
    batchPriority: 4,
    recommendedRasterRefId: 'piramide_guiza',
    scores: {
      identificacionInmediata: 3.8,
      protagonismoObjeto: 3.4,
      calidadDibujo: 2.3,
      composicion: 2.9,
      fidelidadHistorica: 2.9,
      coherenciaLigneClaire: 2.5,
      legibilidadCarta: 3.5,
      coherenciaCromatica: 3.7,
    },
    visualProblems: [
      'Con solo 24 primitivas, la nao Santa María carece de jarcia, cabos, obenques, vergas, tablazón real de madera y sombreado curvo en las velas hinchadas.',
      'Las olas del Atlántico son dos curvas sinusoidales mecánicas repetitivas que aplanan la profundidad marina.',
      'La isla caribeña a la derecha es un arco verde con una palmera hecha de cuatro rayas, y la carabela lejana es un recorte sin detalle.',
      'Visualmente recuerda a una ilustración infantil de cuento simplificado más que a un álbum Ligne Claire clásico (estilo Hergé / *El secreto del Unicornio*).',
    ],
    improvementProposal: {
      protagonistObject: 'La nao histórica del siglo XV (Santa María) con sus velas hinchadas y cruz roja dominando el encuadre.',
      characterPolicy: '0 personajes en primer plano.',
      targetComposition: 'Gran plano tres cuartos (78 %–82 %) de la nao histórica cortando olas editoriales con volumen y espuma controlada, casco de roble detallado, castillo de popa, jarcia fina en tinta sepia y horizonte despejado con una línea lejana de costa.',
      elementsToRemove: 'Eliminar las olas sinusoidales repetitivas, las nubes rígidas y la palmera esquemática.',
    },
    classificationJustification:
      'La carpintería naval histórica, la jarcia tensada, el volumen curvo de las velas hinchadas por el viento y el oleaje oceánico alcanzan su máximo esplendor en ilustración raster Ligne Claire.',
    rasterComparisonNotes: {
      enlargedScale: 'Al ampliar faltan todos los detalles náuticos que hacen creíble un barco histórico: jarcia, cofas, velas con volumen y perspectiva del casco.',
      cardSizeScale: 'La cruz roja sobre la vela facilita la identificación rápida, pero el dibujo se percibe excesivamente simplificado frente a las cartas raster.',
    },
  },
  {
    id: 'primera_vuelta_mundo',
    order: 11,
    group: 'P2',
    svgPrimitivesCount: 25,
    svgBytes: 3472,
    currentCharactersCount: 0,
    currentObjectShare: '~64 %',
    classification: 'redibujar_svg',
    productionBatch: 'V1',
    batchPriority: 1,
    recommendedRasterRefId: 'piedra_rosetta',
    scores: {
      identificacionInmediata: 3.4,
      protagonismoObjeto: 3.5,
      calidadDibujo: 2.3,
      composicion: 3.0,
      fidelidadHistorica: 2.6,
      coherenciaLigneClaire: 2.6,
      legibilidadCarta: 3.2,
      coherenciaCromatica: 3.6,
    },
    visualProblems: [
      'Los continentes son tres manchas verdes amorfas históricamente irreconocibles (sin perfil real de América del Sur, Estrecho de Magallanes, África ni Molucas).',
      'La cuadrícula son solo seis líneas rectas, la rosa de los vientos es demasiado básica y el barquito central está compuesto por cuatro trazos rígidos.',
      'Falta textura de pergamino cartográfico, red de rumbos (loxodromias), marco de escala náutica y volumen en el borde del mapa sobre la mesa.',
    ],
    improvementProposal: {
      protagonistObject: 'Carta náutica / portulano renacentista desplegado con la ruta completa de circunnavegación en carmesí y rosa de los vientos de precisión.',
      characterPolicy: '0 personas (objeto protagonista cartográfico).',
      targetComposition: 'Redibujo SVG editorial de alta complejidad (200+ trazos vectoriales): planisferio histórico con siluetas costeras fieles del s. XVI, finas líneas de rumbo sepia, línea discontinua bermellón dando la vuelta completa por el Estrecho de Magallanes y Cabo de Buena Esperanza, rosa de los vientos ornamental detallada y compás de puntas de latón con sombra proyectada limpia.',
      elementsToRemove: 'Eliminar los 3 continentes amorfos, el barquito de juguete desproporcionado y el rectángulo rígido sin pliegues.',
    },
    classificationJustification:
      'Su naturaleza es intrínsecamente cartográfica y lineal (portulano de tinta sepia, rosas de los vientos, costas grabadas y ruta vectorial). Un redibujo SVG artesanal de alta precisión logra nitidez imbatible tanto ampliado como a tamaño de carta, sin necesidad de pasar a raster.',
    rasterComparisonNotes: {
      enlargedScale: 'El concepto cenital sobre pergamino dialoga muy bien con la paleta editorial, pero sus 25 primitivas actuales parecen un borrador frente a la finura grabada de Piedra de Rosetta.',
      cardSizeScale: 'La ruta roja y la rosa de los vientos se entienden rápido, pero las masas verdes amorfas delatan poca elaboración gráfica.',
    },
  },
  {
    id: 'principia_newton',
    order: 12,
    group: 'P2',
    svgPrimitivesCount: 29,
    svgBytes: 3990,
    currentCharactersCount: 0,
    currentObjectShare: '~42 %',
    classification: 'sustituir_raster',
    productionBatch: 'R5',
    batchPriority: 1,
    recommendedRasterRefId: 'don_quijote',
    scores: {
      identificacionInmediata: 3.1,
      protagonismoObjeto: 2.7,
      calidadDibujo: 2.1,
      composicion: 2.4,
      fidelidadHistorica: 3.0,
      coherenciaLigneClaire: 2.2,
      legibilidadCarta: 2.8,
      coherenciaCromatica: 3.5,
    },
    visualProblems: [
      'Reparte la atención entre cuatro elementos equivalentes: ventana con manzano afuera, libro abierto, esfera armilar y manzana roja en el borde inferior.',
      'El libro es un par de trapecios planos con una elipse y tres rayas grises; la manzana es un círculo rojo plano con un palo verde.',
      'La esfera armilar carece de entrelazado tridimensional real de los aros de latón y perspectiva de base.',
      'Al ponerlo junto a Don Quijote R1.1 o Estructura del ADN R2 se percibe como un bodegón geométrico muy básico.',
    ],
    improvementProposal: {
      protagonistObject: 'El tratado abierto *Principia* mostrando su diagrama geométrico clásico de órbita elíptica, acompañado de una esfera armilar de latón y una manzana discreta sobre escritorio sobrio.',
      characterPolicy: '0 personas (naturaleza muerta científica).',
      targetComposition: 'Gran plano tres cuartos (78 %–82 %) del volumen encuadernado abierto con grabados geométricos limpios a tinta sepia (sin texto artificial ni fechas), junto a una esfera armilar de latón modelada con volumen y una única manzana clásica con sombra Ligne Claire sobre mesa de madera cálida y fondo neutro despejado.',
      elementsToRemove: 'Eliminar la ventana con el árbol redundante de manzanas al fondo para consolidar un único foco editorial.',
    },
    classificationJustification:
      'Comparte familia directa con Don Quijote R1.1, Pila de Volta R2 y Estructura del ADN R2: papel verjurado, encuadernación antigua, latón brillante y fruta orgánica necesitan iluminación y volumen raster para no quedar planos frente al resto de libros e instrumentos del mazo.',
    rasterComparisonNotes: {
      enlargedScale: 'Junto a Don Quijote R1.1, los dos trapecios del libro y el círculo plano de la manzana evidencian una brecha inmediata de calidad.',
      cardSizeScale: 'En tamaño real de carta la multiplicidad de objetos pequeños (ventana + esfera + libro + manzana) fragmenta la lectura.',
    },
  },
  {
    id: 'maquina_vapor_watt',
    order: 13,
    group: 'P2',
    svgPrimitivesCount: 33,
    svgBytes: 4405,
    currentCharactersCount: 0,
    currentObjectShare: '~68 %',
    classification: 'sustituir_raster',
    productionBatch: 'R4',
    batchPriority: 5,
    recommendedRasterRefId: 'imprenta_gutenberg',
    scores: {
      identificacionInmediata: 2.9,
      protagonismoObjeto: 3.4,
      calidadDibujo: 2.2,
      composicion: 2.5,
      fidelidadHistorica: 3.1,
      coherenciaLigneClaire: 2.2,
      legibilidadCarta: 2.7,
      coherenciaCromatica: 3.4,
    },
    visualProblems: [
      'Alzado ortogonal estrictamente bidimensional (perfil plano sin perspectiva 3D): parece un esquema de libro de texto técnico más que una ilustración editorial.',
      'Solo 33 primitivas: caldera de ladrillo plana con cuatro rayas, volante de hierro sin grosor ni sombra, y vapor reducido a tres círculos sueltos.',
      'Ausencia total de engranaje planetario detallado, remaches, válvulas de latón, veta del balancín de roble o profundidad de la sala.',
    ],
    improvementProposal: {
      protagonistObject: 'La máquina de vapor de balancín de James Watt con su condensador separado y gran volante de fundición en perspectiva tres cuartos.',
      characterPolicy: '0 personas (objeto industrial protagonista).',
      targetComposition: 'Vista monumental tres cuartos (78 %–82 %) que revele volumen real en la mampostería de ladrillo, cilindro metálico, tuberías de cobre hacia el condensador, gran balancín de madera reforzada y volante de hierro con engranaje planetario, sobre pared editorial despejada y vapor limpio.',
      elementsToRemove: 'Eliminar los tres círculos rígidos de humo y la vista ortogonal plana.',
    },
    classificationJustification:
      'Maquinaria industrial pesada del siglo XVIII rica en hierro fundido, ladrillo, cobre y roble; necesita perspectiva tridimensional, sombra proyectada y textura raster para igualar la contundencia mecánica de Imprenta de Gutenberg y Pila de Volta R2.',
    rasterComparisonNotes: {
      enlargedScale: 'La diferencia entre una vista lateral 2D de rectángulos y la perspectiva espacial de Imprenta de Gutenberg o Pila de Volta R2 es inmediata.',
      cardSizeScale: 'En tamaño real de carta los bloques de color (rojo, gris, azul, marrón) se leen como diagrama mecánico genérico más que como máquina de vapor histórica.',
    },
  },
  {
    id: 'globo_montgolfier',
    order: 14,
    group: 'P2',
    svgPrimitivesCount: 39,
    svgBytes: 5870,
    currentCharactersCount: 6,
    currentObjectShare: '~54 %',
    classification: 'redibujar_svg',
    productionBatch: 'V1',
    batchPriority: 2,
    recommendedRasterRefId: 'torre_eiffel',
    scores: {
      identificacionInmediata: 4.1,
      protagonismoObjeto: 3.4,
      calidadDibujo: 2.6,
      composicion: 2.8,
      fidelidadHistorica: 3.3,
      coherenciaLigneClaire: 2.8,
      legibilidadCarta: 3.8,
      coherenciaCromatica: 3.8,
    },
    visualProblems: [
      'Seis muñecos repetidos de multitud abajo (círculo + trapecio + tricornio plano) violan la Biblia Artística 2.3 y empobrecen el cierre inferior.',
      'El globo carece de gajos tridimensionales con sombreado curvo, ornamentación real del s. XVIII (guirnaldas, frisos dorados, signos y red de cuerdas) y una galería/cesta detallada.',
      'El palacio de Versalles al fondo se reduce a tres rectángulos lisos sin ventanas ni arquitectura reconocible.',
    ],
    improvementProposal: {
      protagonistObject: 'El célebre globo aerostático Montgolfier azul prusia y oro ascendiendo en primer plano.',
      characterPolicy: '0 personajes (eliminar los 6 espectadores geométricos).',
      targetComposition: 'Redibujo SVG editorial de alta complejidad (180+ trazos vectoriales): la montgolfière ocupando el 78 %–82 % del cuadro con gajos curvos modelados con planos de luz y sombra Ligne Claire, ornamentación dorada simétrica de época, cuerdas radiales precisas, galería decorada con brasero sutil y cielo limpio con nubes estilizadas sobre una línea arquitectónica muy discreta al borde inferior.',
      elementsToRemove: 'Eliminar los 6 muñecos de la multitud y las cajas planas del horizonte.',
    },
    classificationJustification:
      'La montgolfière de 1783 es un artefacto ornamental simétrico de trazo grabado francés por excelencia. Un redibujo SVG artesanal de precisión (sin multitud, con gajos sombreados y filigrana limpia) puede alcanzar una elegancia de lámina impresa equiparable a Torre Eiffel.',
    rasterComparisonNotes: {
      enlargedScale: 'La silueta del globo ya funciona bien, pero al ampliar se notan los 6 muñecos simplistas y la falta de gajos y ornamentación trabajada.',
      cardSizeScale: 'Es la SVG con mejor identificación instantánea a tamaño de carta; al limpiar la base y enriquecer la envoltura vectorial encajará con naturalidad junto al resto del mazo.',
    },
  },
  {
    id: 'locomotora_stephenson',
    order: 15,
    group: 'P2',
    svgPrimitivesCount: 27,
    svgBytes: 3832,
    currentCharactersCount: 0,
    currentObjectShare: '~58 %',
    classification: 'sustituir_raster',
    productionBatch: 'R4',
    batchPriority: 6,
    recommendedRasterRefId: 'arpanet_mensaje',
    scores: {
      identificacionInmediata: 3.5,
      protagonismoObjeto: 3.3,
      calidadDibujo: 2.1,
      composicion: 2.5,
      fidelidadHistorica: 3.1,
      coherenciaLigneClaire: 2.2,
      legibilidadCarta: 3.1,
      coherenciaCromatica: 3.5,
    },
    visualProblems: [
      'Vista lateral 2D completamente plana (27 primitivas): caldera rectangular sin volumen cilíndrico, ruedas sin radios, ténder de bloque liso y chimenea sin perspectiva.',
      'Parece un tren de juguete geométrico más que la histórica locomotora *Rocket* de las pruebas de Rainhill.',
      'Las tres bolas de vapor alineadas y la valla marrón de una sola línea restan seriedad editorial.',
    ],
    improvementProposal: {
      protagonistObject: 'La locomotora histórica *Rocket* de Stephenson (caldera ocre, cilindros inclinados de latón, alta chimenea coronada y grandes ruedas motrices radiadas).',
      characterPolicy: '0 personas (objeto protagonista).',
      targetComposition: 'Perspectiva tres cuartos frontal-lateral (78 %–82 %) sobre tramo de vía histórica con traviesas de piedra y paisaje rural inglés muy despejado, mostrando remaches, bielas metálicas, radios de las ruedas, ténder de carbón y columna de vapor modelada en Ligne Claire.',
      elementsToRemove: 'Eliminar el perfil plano de juguete, la valla de una línea y los tres círculos rígidos de humo.',
    },
    classificationJustification:
      'Vehículo histórico mecánico icónico que gana enormemente en escorzo tres cuartos con reflejos de latón, hierro forjado, ruedas radiadas y vapor atmosférico en formato raster.',
    rasterComparisonNotes: {
      enlargedScale: 'Al ampliar se evidencia la falta absoluta de radios, bielas reales, remaches y perspectiva frente a la precisión industrial de ARPANET R1.1 o Pila de Volta R2.',
      cardSizeScale: 'Se reconoce como locomotora antigua, pero su rigidez geométrica la hace destacar negativamente como clipart junto a las cartas raster.',
    },
  },
  {
    id: 'cine_lumiere',
    order: 16,
    group: 'P2',
    svgPrimitivesCount: 37,
    svgBytes: 4472,
    currentCharactersCount: 5,
    currentObjectShare: '~24 %',
    classification: 'sustituir_raster',
    productionBatch: 'R5',
    batchPriority: 2,
    recommendedRasterRefId: 'world_wide_web',
    scores: {
      identificacionInmediata: 3.2,
      protagonismoObjeto: 2.1,
      calidadDibujo: 2.1,
      composicion: 2.4,
      fidelidadHistorica: 3.0,
      coherenciaLigneClaire: 2.2,
      legibilidadCarta: 2.7,
      coherenciaCromatica: 3.5,
    },
    visualProblems: [
      'El cinematógrafo Lumière ocupa menos de un cuarto del encuadre y se reduce a una caja marrón con dos palos de trípode y un círculo negro encima.',
      'Cinco siluetas rígidas de espectadores con sombreros geométricos saturan la zona inferior.',
      'La proyección del tren en la pantalla son dos polígonos abstractos que no se entienden como locomotora a tamaño de carta.',
      'Doble/triple foco visual (proyector + pantalla + público) en lugar de un único objeto protagonista claro.',
    ],
    improvementProposal: {
      protagonistObject: 'El Cinematógrafo histórico de los hermanos Lumière (caja de madera noble con objetivo de latón, manivela lateral, bobina de película perforada y trípode clásico).',
      characterPolicy: '0 personas (objeto tecnológico protagonista, igual que ARPANET R1.1 y World Wide Web R2).',
      targetComposition: 'El Cinematógrafo Lumière en primer plano tres cuartos (75 %–82 %) sobre suelo o mesa oscura en sala sobria azul prusia, proyectando un haz de luz cálido controlado hacia una pantalla al fondo con la silueta editorial sutil de una locomotora llegando a la estación.',
      elementsToRemove: 'Eliminar las 5 siluetas repetidas de espectadores con sombreros planos.',
    },
    classificationJustification:
      'Aparato óptico-mecánico de madera pulida, latón y película fotográfica en claroscuro cálido de proyección; el formato raster permite un acabado hermano de World Wide Web R2 y ARPANET R1.1.',
    rasterComparisonNotes: {
      enlargedScale: 'La caja plana del proyector y los sombreros de rectángulo/elipse del público contrastan bruscamente con el detalle industrial de World Wide Web R2 y ARPANET R1.1.',
      cardSizeScale: 'A 148 px el contenido de la pantalla parece una mancha geométrica y el proyector casi desaparece a la izquierda.',
    },
  },
  {
    id: 'teoria_relatividad',
    order: 17,
    group: 'P2',
    svgPrimitivesCount: 29,
    svgBytes: 3585,
    currentCharactersCount: 0,
    currentObjectShare: '~30 %',
    classification: 'redibujar_svg',
    productionBatch: 'V1',
    batchPriority: 3,
    recommendedRasterRefId: 'rayos_x',
    scores: {
      identificacionInmediata: 2.4,
      protagonismoObjeto: 2.2,
      calidadDibujo: 2.1,
      composicion: 2.0,
      fidelidadHistorica: 2.7,
      coherenciaLigneClaire: 2.3,
      legibilidadCarta: 2.4,
      coherenciaCromatica: 3.4,
    },
    visualProblems: [
      'Composición desconectada de tres focos rivales: rejilla espacial curva con disco solar arriba, torre del reloj de Berna a la derecha y un tranvía verde de rectángulos redondeados a la izquierda.',
      'A tamaño de carta se lee como "un tranvía de noche frente a una torre" más que como la Teoría de la Relatividad.',
      'El tranvía y la torre son cajas geométricas planas sin profundidad (solo 29 primitivas en todo el archivo).',
      'Mezcla conceptos de la relatividad general (deflexión solar de la luz) con la anécdota de Berna de forma confusa.',
    ],
    improvementProposal: {
      protagonistObject: 'Un gran cronómetro / reloj de precisión de bolsillo en latón y esmalte blanco (sin años ni texto) en primer plano atravesado por un haz geométrico dorado de luz y una malla espacio-temporal limpia.',
      characterPolicy: '0 personas (objeto protagonista científico-conceptual).',
      targetComposition: 'Redibujo SVG editorial de alta precisión (160+ trazos vectoriales): cronómetro clásico de Berna en ángulo limpio ocupando ~75 % sobre azul prusia profundo, con esfera esmaltada, manecillas detalladas y caja de latón con planos de luz y sombra Ligne Claire, envuelto por una sutil deformación geométrica limpia de rayos de luz y líneas de espacio-tiempo (cero tranvías, cero torres secundarias, cero fechas).',
      elementsToRemove: 'Eliminar el tranvía verde rectangular, la calle gris y la torre de reloj lateral que destruyen la unidad focal.',
    },
    classificationJustification:
      'Es el acontecimiento más geométrico y conceptual del catálogo: relojería de precisión + óptica/geometría del espacio-tiempo. Un redibujo SVG editorial muy cuidado aprovecha la nitidez matemática de diales, manecillas y retículas luminosas para dialogar en plano de igualdad con Rayos X R1.',
    rasterComparisonNotes: {
      enlargedScale: 'El tranvía de rectángulos y la torre infantil evidencian la dispersión compositiva frente a la contundencia monolítica de Rayos X R1.',
      cardSizeScale: 'En tamaño real de carta es una de las cartas más difíciles de reconocer sin leer el título; centralizarla en un único reloj + haz de luz resolverá el problema de raíz.',
    },
  },
  {
    id: 'canal_panama',
    order: 18,
    group: 'P2',
    svgPrimitivesCount: 20,
    svgBytes: 3294,
    currentCharactersCount: 0,
    currentObjectShare: '~60 %',
    classification: 'sustituir_raster',
    productionBatch: 'R5',
    batchPriority: 3,
    recommendedRasterRefId: 'torre_eiffel',
    scores: {
      identificacionInmediata: 3.1,
      protagonismoObjeto: 3.0,
      calidadDibujo: 1.7,
      composicion: 2.5,
      fidelidadHistorica: 2.7,
      coherenciaLigneClaire: 1.9,
      legibilidadCarta: 2.6,
      coherenciaCromatica: 3.4,
    },
    visualProblems: [
      'Es el archivo SVG más pobre de toda la colección (solo 20 primitivas geométricas y 3,2 KB).',
      'El vapor *SS Ancon* consiste literalmente en un trapecio rojo y tres rectángulos blancos apilados con un cuadrado negro por chimenea.',
      'La locomotora remolcadora ("mula") son dos cajas con una raya recta, las compuertas son dos polígonos grises sin estructura metálica y los muros de hormigón son trapecios lisos sin barandillas, bolardos ni textura.',
      'Las colinas tropicales son dos semicírculos verdes planos sin selva ni relieve.',
    ],
    improvementProposal: {
      protagonistObject: 'Las monumentales esclusas de Miraflores con sus compuertas metálicas abiertas y un vapor histórico de comienzos del s. XX transitando el canal.',
      characterPolicy: '0 personas (gran obra de ingeniería protagonista).',
      targetComposition: 'Perspectiva central monumental (78 %–82 %) desde la cámara de la esclusa mirando hacia el vapor histórico en tránsito, con compuertas remachadas de acero, muros de hormigón detallado, locomotoras remolcadoras en ambos márgenes, reflejos limpios en el agua azul prusia y colinas tropicales sobrias al fondo.',
      elementsToRemove: 'Eliminar los bloques planos del barco, las cajas de la remolcadora y las colinas semicirculares vacías.',
    },
    classificationJustification:
      'Obra colosal de ingeniería hidráulica, acero remachado, hormigón, agua reflectante y vapor histórico; necesita profundidad atmosférica y riqueza arquitectónica raster comparable a Torre Eiffel y Gran Pirámide de Guiza.',
    rasterComparisonNotes: {
      enlargedScale: 'Al ampliar sus 20 primitivas se aprecia un contraste drástico con cualquier ilustración raster aprobada: el barco y la mula eléctrica parecen piezas de LEGO.',
      cardSizeScale: 'A tamaño de carta se adivina un canal con un barco, pero la extrema simplicidad geométrica rompe la homogeneidad de la colección.',
    },
  },
];

export const SVG_TRIAGE_ITEMS: HydratedSvgTriage[] = RAW_SVG_TRIAGE_ENTRIES.map((entry) => {
  const catalogIndex = VISUAL_AUDIT_CARDS.findIndex((c) => c.id === entry.id);
  const card = VISUAL_AUDIT_CARDS[catalogIndex];
  if (!card) {
    throw new Error(`Carta SVG no encontrada en VISUAL_AUDIT_CARDS: ${entry.id}`);
  }
  return {
    ...entry,
    card,
    catalogPosition: catalogIndex + 1,
    averageScore: calcAverage(entry.scores),
  };
});

export const SVG_MASTER_REFERENCES: AuditedCardItem[] = SVG_MASTER_REFERENCE_IDS.map((id) => {
  const card = VISUAL_AUDIT_CARDS.find((c) => c.id === id);
  if (!card) {
    throw new Error(`Referencia raster no encontrada: ${id}`);
  }
  return card;
});

export interface SvgProductionBatchPlan {
  id: SvgProductionBatchId;
  name: string;
  targetFormat: 'Raster JPG (1200 × 896 px)' | 'Redibujo SVG editorial (4:3)';
  priorityLabel: string;
  capNote: string;
  status: string;
  rationale: string;
  items: HydratedSvgTriage[];
}

export const SVG_PRODUCTION_ROADMAP: SvgProductionBatchPlan[] = [
  {
    id: 'R3',
    name: 'Lote R3 — Sustitución raster prioritaria (6 cartas críticas P1)',
    targetFormat: 'Raster JPG (1200 × 896 px)',
    priorityLabel: 'Prioridad 1 (Inmediata tras aprobación)',
    capNote: '6 cartas · Máx. 6 activos por lote · Biblia Artística 2.3',
    status: 'Planificado (sin generar aún)',
    rationale:
      'Ataca las 6 ilustraciones SVG con menor puntuación media (2.39–2.61 / 5) donde los personajes geométricos y los iconos básicos producen la mayor fractura visual frente a las 18 raster aprobadas.',
    items: SVG_TRIAGE_ITEMS.filter((i) => i.productionBatch === 'R3').sort(
      (a, b) => a.batchPriority - b.batchPriority
    ),
  },
  {
    id: 'R4',
    name: 'Lote R4 — Sustitución raster arquitectónica y mecánica (6 cartas)',
    targetFormat: 'Raster JPG (1200 × 896 px)',
    priorityLabel: 'Prioridad 2',
    capNote: '6 cartas · Máx. 6 activos por lote · Biblia Artística 2.3',
    status: 'Planificado (tras aprobar R3)',
    rationale:
      'Eleva a calidad de gran álbum Ligne Claire el cierre del grupo P1 (Wright Flyer) junto a las cinco grandes piezas arquitectónicas, náuticas y mecánicas de P2 (Coliseo, Machu Picchu, Santa María, Watt y Stephenson).',
    items: SVG_TRIAGE_ITEMS.filter((i) => i.productionBatch === 'R4').sort(
      (a, b) => a.batchPriority - b.batchPriority
    ),
  },
  {
    id: 'R5',
    name: 'Lote R5 — Cierre de sustituciones raster (3 cartas + margen de iteración)',
    targetFormat: 'Raster JPG (1200 × 896 px)',
    priorityLabel: 'Prioridad 3',
    capNote: '3 cartas (hasta 3 iteraciones de reserva dentro del tope de 6)',
    status: 'Planificado (tras aprobar R4)',
    rationale:
      'Completa el bloque raster con Principia Mathematica, Cinematógrafo Lumière y Canal de Panamá, dejando margen holgado para refinamientos del Director Artístico dentro del límite de 6 activos.',
    items: SVG_TRIAGE_ITEMS.filter((i) => i.productionBatch === 'R5').sort(
      (a, b) => a.batchPriority - b.batchPriority
    ),
  },
  {
    id: 'V1',
    name: 'Lote V1 — Redibujo vectorial editorial de alta densidad (3 cartas SVG)',
    targetFormat: 'Redibujo SVG editorial (4:3)',
    priorityLabel: 'Prioridad paralela / cierre editorial',
    capNote: '3 archivos SVG independientes · 160–220+ trazos curvos · Cero iconografía simple',
    status: 'Planificado (sujeto a validación en Escala 2)',
    rationale:
      'Conserva el formato SVG únicamente donde la naturaleza gráfica, cartográfica o geométrica-ornamental del hito permite igualar a las raster: portulano de la Primera Vuelta al Mundo, grabado ornamental del Globo Montgolfier y cronómetro/geometría óptica de la Relatividad. Si tras la prueba a tamaño real de carta alguna no iguala el nivel de la colección, se escalaría a raster.',
    items: SVG_TRIAGE_ITEMS.filter((i) => i.productionBatch === 'V1').sort(
      (a, b) => a.batchPriority - b.batchPriority
    ),
  },
];
