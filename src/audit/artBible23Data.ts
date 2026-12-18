import { VISUAL_AUDIT_CARDS, type AuditedCardItem } from './visualAuditData';
import beforeR1DonQuijoteUrl from './before_r1/don_quijote.jpg?url';
import beforeR1RayosXUrl from './before_r1/rayos_x.jpg?url';
import beforeR1PiedraRosettaUrl from './before_r1/piedra_rosetta.jpg?url';
import beforeR1VacunaJennerUrl from './before_r1/vacuna_jenner.jpg?url';
import beforeR1ArpanetUrl from './before_r1/arpanet_mensaje.jpg?url';
import beforeR1BombillaEdisonUrl from './before_r1/bombilla_edison.jpg?url';
import beforeR11DonQuijoteUrl from './before_r1_1/don_quijote.jpg?url';
import beforeR11VacunaJennerUrl from './before_r1_1/vacuna_jenner.jpg?url';
import beforeR11ArpanetUrl from './before_r1_1/arpanet_mensaje.jpg?url';
import beforeR2PilaVoltaUrl from './before_r2/pila_volta.jpg?url';
import beforeR2GuernicaUrl from './before_r2/guernica_picasso.jpg?url';
import beforeR2EstructuraAdnUrl from './before_r2/estructura_adn.jpg?url';
import beforeR2WorldWideWebUrl from './before_r2/world_wide_web.jpg?url';

export type TriageVerdict = 'sustituir' | 'simplificar' | 'mantener';
export type BatchPlanId = 'R1' | 'R2' | 'mantener';

export interface R1BeforeAfterItem {
  id: string;
  order: number;
  r1Status: 'Aprobada en R1 (Protegida)' | 'Corregida en R1.1';
  interventionType:
    | 'Sustitución editorial (Objeto Protagonista)'
    | 'Corrección selectiva R1.1 (Objeto + Tipografía controlada)'
    | 'Corrección selectiva R1.1 (Instrumental histórico 1796)'
    | 'Simplificación directa (Conserva objeto original)';
  beforeUrl: string;
  r1ArchivedUrl?: string;
  beforeSummary: string;
  afterSummary: string;
  objectDominanceAfter: string;
  charactersBefore: number;
  charactersAfter: number;
  referenceComparisonNote: string;
}

export interface R11SevenCriteriaScores {
  identificacionInmediata: number;
  protagonismoObjeto: number;
  calidadDibujo: number;
  composicion: number;
  fidelidadHistorica: number;
  coherenciaCromatica: number;
  legibilidadCarta: number;
}

export interface R11SelectiveReviewItem {
  id: 'don_quijote' | 'vacuna_jenner' | 'arpanet_mensaje';
  order: number;
  r1BeforeUrl: string;
  problemDetectedInR1: string;
  acceptedCorrections: string[];
  directorCritiqueNotes: string;
  typographyNote: string;
  scores: R11SevenCriteriaScores;
  averageScore: number;
}

export interface R2EightCriteriaScores {
  identificacionInmediata: number;
  protagonismoObjeto: number;
  calidadDibujo: number;
  composicion: number;
  fidelidadHistoricaCientifica: number;
  coherenciaLigneClaire: number;
  legibilidadCarta: number;
  coherenciaCromatica: number;
}

export interface R2BeforeAfterItem {
  id: 'pila_volta' | 'guernica_picasso' | 'estructura_adn' | 'world_wide_web';
  order: number;
  beforeUrl: string;
  beforeFile: string;
  beforeSummary: string;
  afterSummary: string;
  objectDominanceAfter: string;
  charactersBefore: number;
  charactersAfter: number;
  iterationsUsed: string;
  critiqueAndCorrections: string[];
  directorVerdictNote: string;
  referenceComparisonNote: string;
  scores: R2EightCriteriaScores;
  averageScore: number;
}

export interface DirectorFiveQuestions {
  protagonistObject: string;
  identifiableByObjectAlone: string;
  humansNeeded: string;
  usefulSecondaryElements: string;
  removableElements: string;
}

export interface RasterTriageEntry {
  id: string;
  verdict: TriageVerdict;
  batch: BatchPlanId;
  batchOrder?: number;
  currentCharactersCount: number;
  currentCharactersNote: string;
  currentObjectShare: string;
  singleFocalPoint: boolean;
  immediateCardReadability: 'Alta' | 'Media' | 'Baja';
  diagnosis: string;
  whatToRemove: string;
  targetObject: string;
  targetComposition: string;
  targetCharacterPolicy: '0 personas (solo objeto)' | 'Máx. 1 figura secundaria' | 'Conservar actual';
  directorFiveAnswers: DirectorFiveQuestions;
  checklistNotes: string[];
}

export interface HydratedRasterTriage extends RasterTriageEntry {
  card: AuditedCardItem;
  catalogPosition: number;
}

export const ART_BIBLE_23 = {
  title: 'Ligne Claire Editorial de Objeto',
  motto: 'Menos elementos, mayor protagonismo, mejor composición y más identidad visual.',
  definitivePrinciple:
    'CRONOCOMIC es una colección de láminas históricas ilustradas, no de reconstrucciones cinematográficas. El dibujo puede tener muchísimo detalle, pero la composición debe ser sencilla y permitir reconocer el objeto protagonista al instante.',
  productionConditions: [
    'Simplificar no significa necesariamente regenerar: si una ilustración ya posee un buen objeto protagonista, se conserva el objeto y se elimina únicamente lo que sobra (aplicado en Bombilla de Edison y vigente para R2).',
    'Las cartas clasificadas como Mantener quedan protegidas y no se modifican para uniformarlas artificialmente.',
    'Cada lote debe evaluarse en conjunto y compararse directamente frente a las mejores ilustraciones actuales (Imprenta de Gutenberg, La Gioconda, Penicilina y las aprobadas en P0.1 y P0.2) antes de autorizar el siguiente lote.',
  ],
  preservedTraits: [
    'Cómic europeo Ligne Claire con acabado editorial profesional.',
    'Contornos limpios y expresivos en tinta sepia oscura.',
    'Paleta editorial de CRONOCOMIC (pergamino cálido, azul prusia, ocre, salvia y bermellón).',
    'Colores planos con sombras controladas y volumen construido mediante dibujo e iluminación.',
    'Texturas discretas sin ruido fotográfico ni efectos artificiales.',
    'Proporción exacta 4:3 a sangre completa, sin marcos ni textos generados.',
  ],
  hierarchy: [
    {
      index: '01',
      role: 'Protagonista principal',
      share: '70 % – 85 %',
      rule: 'El objeto, invento, documento, artefacto, descubrimiento u obra que representa el acontecimiento domina el encuadre como único foco visual.',
    },
    {
      index: '02',
      role: 'Elementos secundarios',
      share: '10 % – 20 %',
      rule: 'Solo los estrictamente necesarios para contextualizar la época o el uso del objeto (una mesa de madera, pliegos discretos, una base de latón).',
    },
    {
      index: '03',
      role: 'Personajes (regla estricta)',
      share: '0 personas por defecto',
      rule: 'Solo el objeto protagonista como norma general. Se admite como máximo 1 única figura humana en plano secundario únicamente en excepciones justificadas donde el autor sea inseparable de la obra (ej. Picasso junto al lienzo). Prohibidos ayudantes, trabajadores, espectadores o multitudes.',
    },
    {
      index: '04',
      role: 'Fondo',
      share: 'Limpio y discreto',
      rule: 'Atractivo, sencillo y con referencias arquitectónicas o históricas muy contenidas; nunca compite en contraste ni detalle con el protagonista.',
    },
  ],
  prohibitions: [
    'Escenas históricas multitudinarias o reconstrucciones cinematográficas completas.',
    'Laboratorios y talleres llenos de trabajadores, ayudantes o espectadores.',
    'Personajes secundarios innecesarios incluidos solo para llenar espacio.',
    'Composiciones con múltiples focos visuales o viñetas superpuestas.',
    'Fondos excesivamente detallados con estanterías, frascos o ventanas distractoras.',
    'Objetos decorativos acumulados que obliguen a analizar la carta durante segundos para reconocerla.',
    'Reproducción literal o copia de composiciones artísticas con derechos protegidos (ej. Guernica original).',
  ],
  fiveQuestions: [
    '¿Cuál es el objeto más representativo del acontecimiento?',
    '¿Se puede identificar el acontecimiento mostrando principalmente ese objeto?',
    '¿Es realmente necesario incluir personas?',
    '¿Qué elementos secundarios aportan información real?',
    '¿Qué elementos podemos eliminar sin perder significado?',
  ],
  sevenApprovalChecks: [
    '¿Se identifica inmediatamente el acontecimiento?',
    '¿El objeto principal domina entre el 70 % y el 85 % de la imagen?',
    '¿Se han eliminado todos los personajes innecesarios?',
    '¿El fondo está despejado y sin sobrecarga?',
    '¿La composición tiene un único punto focal inequívoco?',
    '¿Conserva la riqueza de dibujo y elegancia Ligne Claire editorial?',
    '¿Se entiende con claridad instantánea en el tamaño real de una carta?',
  ],
  canonicalExamples: [
    {
      event: 'Publicación de Don Quijote (1605)',
      doRule: 'Ejemplar histórico de la primera edición en primer plano con encuadernación de época sobre mesa de madera sobria y pliegos discretos.',
      dontRule: 'No representar un taller de imprenta con trabajadores ni reconstruir la prensa completa.',
    },
    {
      event: 'Descubrimiento de los rayos X',
      doRule: 'Placa radiográfica histórica con los huesos de una mano humana dominando el encuadre sobre fondo oscuro o superficie de laboratorio mínima.',
      dontRule: 'No mostrar a Röntgen rodeado de bobinas, tubos y frascos ni convertir la carta en una escena de laboratorio.',
    },
    {
      event: 'Bombilla incandescente de Edison',
      doRule: 'Bombilla histórica encendida en primer plano con filamento de carbono reconocible, bulbo de vidrio y base de latón.',
      dontRule: 'No incluir ayudantes ni reconstruir el taller de Menlo Park lleno de estanterías.',
    },
    {
      event: 'Pintura del Guernica de Picasso',
      doRule: 'Gran lienzo monocromo en proceso dominando la composición junto a una única figura de Picasso (sin reproducir ni copiar la obra protegida original).',
      dontRule: 'No introducir asistentes ni otros artistas ni abarrotar el estudio.',
    },
  ],
  objectFirstReferenceList: [
    { event: 'Piedra de Rosetta', object: 'La estela epigráfica de basalto' },
    { event: 'Sputnik 1', object: 'El satélite esférico con sus cuatro antenas' },
    { event: 'Estructura del ADN', object: 'La doble hélice o la Photo 51 iluminada' },
    { event: 'Penicilina', object: 'La placa de Petri con el hongo y halo limpio' },
    { event: 'Apolo 11', object: 'El módulo lunar sobre la superficie lunar' },
    { event: 'Torre Eiffel', object: 'La propia torre de hierro como silueta dominante' },
    { event: 'Imprenta de Gutenberg', object: 'La prensa histórica de madera' },
    { event: 'Telescopio de Galileo (futuro SVG)', object: 'El telescopio refractor histórico' },
    { event: 'Teléfono de Bell (futuro SVG)', object: 'El aparato telefónico original' },
  ],
} as const;

const RAW_RASTER_TRIAGE: RasterTriageEntry[] = [
  // 1. piramide_guiza
  {
    id: 'piramide_guiza',
    verdict: 'mantener',
    batch: 'mantener',
    currentCharactersCount: 0,
    currentCharactersNote: 'Solo figuras diminutas de escala arquitectónica en calzada y barca (no protagonizan).',
    currentObjectShare: '~70 %',
    singleFocalPoint: true,
    immediateCardReadability: 'Alta',
    diagnosis: 'La Gran Pirámide de Guiza domina el encuadre con silueta inconfundible e identificación instantánea a tamaño de carta.',
    whatToRemove: 'Ninguna intervención prioritaria. Como nota menor para un pulido posterior, conviene vigilar el fino margen blanco exterior heredado del piloto.',
    targetObject: 'La Gran Pirámide de Guiza con su revestimiento calizo y piramidión dorado.',
    targetComposition: 'Conservar composición actual; cumple con claridad focal y escala monumental.',
    targetCharacterPolicy: 'Conservar actual',
    directorFiveAnswers: {
      protagonistObject: 'La Gran Pirámide de Guiza.',
      identifiableByObjectAlone: 'Sí, de forma inmediata.',
      humansNeeded: 'No como personajes; solo microescala arquitectónica.',
      usefulSecondaryElements: 'Nilo, calzada y pirámide secundaria muy subordinada.',
      removableElements: 'Ninguno imprescindible; conservar tal cual.',
    },
    checklistNotes: ['Identificación inmediata', 'Monumento dominante (~70 %)', 'Nota menor: margen blanco fino heredado del piloto'],
  },
  // 2. imprenta_gutenberg
  {
    id: 'imprenta_gutenberg',
    verdict: 'mantener',
    batch: 'mantener',
    currentCharactersCount: 2,
    currentCharactersNote: 'Impresor accionando la palanca + 1 aprendiz secundario al fondo junto a la ventana.',
    currentObjectShare: '~62 %',
    singleFocalPoint: true,
    immediateCardReadability: 'Alta',
    diagnosis: 'Referente maestro de línea sepia y paleta de CRONOCOMIC. La prensa de madera tiene gran presencia y lectura inmediata, aunque conserva un aprendiz de fondo.',
    whatToRemove: 'No requiere regeneración prioritaria; sirve como estándar técnico de trazo y color.',
    targetObject: 'Prensa histórica de madera de tornillo y tipos móviles.',
    targetComposition: 'Conservar intacta como lámina aprobada de referencia.',
    targetCharacterPolicy: 'Conservar actual',
    directorFiveAnswers: {
      protagonistObject: 'La prensa histórica de tipos móviles.',
      identifiableByObjectAlone: 'Sí, la prensa es inconfundible.',
      humansNeeded: 'No imprescindibles en nuevas cartas, pero aquí el impresor no bloquea la prensa.',
      usefulSecondaryElements: 'Caja de tipos y pliegos colgados.',
      removableElements: 'En futuras láminas evitaríamos al aprendiz del fondo; esta se conserva aprobada.',
    },
    checklistNotes: ['Referencia maestra de línea y paleta', 'Lectura inmediata en carta', 'Observación menor: 1 aprendiz secundario al fondo'],
  },
  // 3. gioconda
  {
    id: 'gioconda',
    verdict: 'mantener',
    batch: 'mantener',
    currentCharactersCount: 2,
    currentCharactersNote: 'Leonardo pintando y la modelo sentada al fondo a la derecha.',
    currentObjectShare: '~55 %',
    singleFocalPoint: true,
    immediateCardReadability: 'Alta',
    diagnosis: 'El retrato en el caballete se identifica al instante incluso en miniatura y mantiene excelente factura Ligne Claire editorial.',
    whatToRemove: 'No justifica intervención prioritaria; se conserva entre las láminas aprobadas.',
    targetObject: 'El cuadro de La Gioconda sobre caballete renacentista.',
    targetComposition: 'Conservar intacta como segunda referencia de acabado editorial.',
    targetCharacterPolicy: 'Conservar actual',
    directorFiveAnswers: {
      protagonistObject: 'El retrato de La Gioconda sobre el caballete.',
      identifiableByObjectAlone: 'Sí, es uno de los iconos más reconocibles.',
      humansNeeded: 'Leonardo aporta contexto de creación; se mantiene por alta legibilidad.',
      usefulSecondaryElements: 'Caballete, paleta y ventana toscana discreta.',
      removableElements: 'Ninguno prioritario; conservar aprobada.',
    },
    checklistNotes: ['Reconocimiento instantáneo en miniatura', 'Acabado editorial sobresaliente'],
  },
  // 4. don_quijote
  {
    id: 'don_quijote',
    verdict: 'sustituir',
    batch: 'R1',
    batchOrder: 1,
    currentCharactersCount: 3,
    currentCharactersNote: '3 trabajadores en un taller de imprenta (dos en la prensa y uno revisando un pliego).',
    currentObjectShare: '~12 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Baja',
    diagnosis: 'Representa un taller de imprenta multitudinario muy similar a Gutenberg; los libros atados abajo son minúsculos y la carta no comunica «Don Quijote» a primera vista.',
    whatToRemove: 'Eliminar los 3 trabajadores, la prensa de madera, los pliegos colgados del techo, la caja tipográfica y el taller completo.',
    targetObject: 'Ejemplar histórico de la primera edición de Don Quijote (Madrid, 1605).',
    targetComposition: 'Libro antiguo en encuadernación de pergamino de época en gran plano protagonista (75 %–85 %), portada histórica estilizada sin texto ilegible artificial, sobre mesa de madera sobria con un par de pliegos y tintero discreto.',
    targetCharacterPolicy: '0 personas (solo objeto)',
    directorFiveAnswers: {
      protagonistObject: 'Un ejemplar histórico de la primera edición de Don Quijote (1605).',
      identifiableByObjectAlone: 'Sí; un tomo encuadernado de época con silueta editorial icónica se diferencia al instante de la prensa de Gutenberg.',
      humansNeeded: 'No. Las personas convierten la carta en un taller genérico.',
      usefulSecondaryElements: 'Superficie de madera noble, pluma o pocos pliegos discretos.',
      removableElements: 'Prensa, 3 impresores, paredes de ladrillo, ventanas enrejadas y tendedero de hojas.',
    },
    checklistNotes: ['Fallo crítico: se confunde con Imprenta de Gutenberg', '3 personajes sobrantes', 'Objeto libro reducido al ~12 %'],
  },
  // 5. vacuna_jenner
  {
    id: 'vacuna_jenner',
    verdict: 'sustituir',
    batch: 'R1',
    batchOrder: 4,
    currentCharactersCount: 3,
    currentCharactersNote: 'Jenner, niño sentado y madre de pie en una habitación rural + vaca en la ventana.',
    currentObjectShare: '~10 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Baja',
    diagnosis: 'Escena doméstica de tres personas conversando; los frascos médicos quedan diminutos en la esquina inferior derecha y en tamaño de carta no se reconoce el concepto de vacuna.',
    whatToRemove: 'Eliminar los 3 personajes, la habitación completa, muebles domésticos y la escena rural por la ventana.',
    targetObject: 'Estuche histórico de vacunación (s. XVIII): viales de vidrio ámbar, lanceta médica de época y paño clínico.',
    targetComposition: 'Primer plano editorial (75 %–85 %) de los viales de inoculación, la lanceta de latón y acero y un estuche médico abierto sobre mesa de madera sobria con fondo limpio cálido.',
    targetCharacterPolicy: '0 personas (solo objeto)',
    directorFiveAnswers: {
      protagonistObject: 'Los frascos de linfa vacunal y la lanceta histórica de inoculación.',
      identifiableByObjectAlone: 'Sí; el instrumental médico clásico comunica medicina y vacuna sin distraer con retratos.',
      humansNeeded: 'No. Los tres personajes hacen que la escena parezca una visita familiar.',
      usefulSecondaryElements: 'Estuche de cuero abierto y cuaderno clínico cerrado o discreto.',
      removableElements: 'Jenner, madre, niño, sillas, vigas, ventana y granja exterior.',
    },
    checklistNotes: ['Fallo crítico: no se identifica "vacuna" a golpe de vista', '3 personajes que acaparan el 80 %', 'Instrumental médico relegado a una esquina'],
  },
  // 6. piedra_rosetta
  {
    id: 'piedra_rosetta',
    verdict: 'sustituir',
    batch: 'R1',
    batchOrder: 3,
    currentCharactersCount: 5,
    currentCharactersNote: 'Oficial napoleónico arrodillado + 2 soldados con picos + 2 trabajadores con palas.',
    currentObjectShare: '~25 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Baja',
    diagnosis: 'Escena cinematográfica de excavación repleta de personajes, fortaleza, palmeras y río; la estela de Rosetta queda comprimida a un cuarto del encuadre.',
    whatToRemove: 'Eliminar los 5 personajes, fortaleza de piedra, palmeras, barca, río Nilo y herramientas de excavación.',
    targetObject: 'La estela de basalto oscuro de la Piedra de Rosetta con sus tres registros grabados.',
    targetComposition: 'La estela monumental centrada ocupando el 75 %–85 % del encuadre, mostrando con nitidez sus tres franjas epigráficas (jeroglífico, demótico y griego estilizados) apoyada sobre arena y sillar antiguo muy discreto.',
    targetCharacterPolicy: '0 personas (solo objeto)',
    directorFiveAnswers: {
      protagonistObject: 'La estela de la Piedra de Rosetta.',
      identifiableByObjectAlone: 'Sí, su silueta fracturada con tres bandas de escritura es inconfundible.',
      humansNeeded: 'No. Los 5 personajes destruyen el protagonismo del monumento.',
      usefulSecondaryElements: 'Un borde mínimo de arena cálida y luz lateral suave para dar relieve al basalto.',
      removableElements: 'Oficial francés, 4 obreros, picos, palas, muralla, palmeras y río.',
    },
    checklistNotes: ['Fallo crítico: 5 personajes innecesarios', 'Estela reducida al ~25 %', 'Fondo sobrecargado de paisaje y fortaleza'],
  },
  // 7. pila_volta
  {
    id: 'pila_volta',
    verdict: 'simplificar',
    batch: 'R2',
    batchOrder: 1,
    currentCharactersCount: 4,
    currentCharactersNote: 'Alessandro Volta + 3 espectadores inclinados alrededor de la mesa.',
    currentObjectShare: '~22 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Media',
    diagnosis: 'Buen dibujo, pero 4 personas rodeando la mesa y dos grandes ventanales con vitrinas reducen la pila voltaica a un cilindro estrecho en el centro.',
    whatToRemove: 'Eliminar a los 3 espectadores y a Volta, las vitrinas laterales, las ventanas con paisaje urbano y el salón entero.',
    targetObject: 'La pila voltaica de discos alternos de cobre y zinc con varillas y descarga eléctrica sutil.',
    targetComposition: 'Gran plano vertical editorial (75 %–85 %) de la columna de discos metálicos y paño húmedo montada en bastidor de madera y latón, con cable conductor y una chispa limpia sobre fondo neutro sobrio.',
    targetCharacterPolicy: '0 personas (solo objeto)',
    directorFiveAnswers: {
      protagonistObject: 'La columna de discos de la pila voltaica.',
      identifiableByObjectAlone: 'Sí; los discos metálicos apilados con cables y chispa son la imagen canónica de la primera batería.',
      humansNeeded: 'No. Las 4 figuras convierten el invento en un elemento secundario.',
      usefulSecondaryElements: 'Mesa de madera sobria y un pequeño frasco o borne conductor.',
      removableElements: '4 personajes, salón académico, vitrinas y vista urbana por ventanas.',
    },
    checklistNotes: ['4 personajes innecesarios', 'Objeto principal al ~22 %', 'Candidata ideal para Lote R2'],
  },
  // 8. tabla_periodica
  {
    id: 'tabla_periodica',
    verdict: 'mantener',
    batch: 'mantener',
    currentCharactersCount: 1,
    currentCharactersNote: 'Solo Mendeléyev ordenando tarjetas; 0 ayudantes ni espectadores.',
    currentObjectShare: '~60 %',
    singleFocalPoint: true,
    immediateCardReadability: 'Alta',
    diagnosis: 'Cumple la restricción de 1 único personaje y la silueta escalonada de la tabla periódica en la pizarra junto con las fichas sobre la mesa se leen con mucha claridad.',
    whatToRemove: 'Sin intervención prioritaria; se conserva aprobada.',
    targetObject: 'La retícula escalonada de la tabla periódica y las fichas de elementos.',
    targetComposition: 'Conservar actual.',
    targetCharacterPolicy: 'Conservar actual',
    directorFiveAnswers: {
      protagonistObject: 'La tabla periódica y las tarjetas clasificadas.',
      identifiableByObjectAlone: 'Sí, la silueta de bloques cromáticos es inmediatamente reconocible.',
      humansNeeded: 'Mendeléyev actúa como figura única sin saturar la escena.',
      usefulSecondaryElements: 'Lámpara de latón y libros discretos.',
      removableElements: 'Ninguno urgente; composición equilibrada.',
    },
    checklistNotes: ['1 único personaje sin acompañantes', 'Silueta periódica muy legible en tamaño carta'],
  },
  // 9. bombilla_edison
  {
    id: 'bombilla_edison',
    verdict: 'simplificar',
    batch: 'R1',
    batchOrder: 6,
    currentCharactersCount: 3,
    currentCharactersNote: 'Edison inclinado + 2 ayudantes con delantal de pie a la derecha.',
    currentObjectShare: '~18 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Media',
    diagnosis: 'La bombilla es demasiado pequeña (~18 %) y queda opacada por tres personajes y un laboratorio lleno de frascos, ventanas y bobinas.',
    whatToRemove: 'Eliminar los 2 ayudantes, a Edison, las estanterías con decenas de frascos, las ventanas y las bobinas dispersas.',
    targetObject: 'Bombilla incandescente histórica de filamento de carbono encendida sobre soporte de latón.',
    targetComposition: 'La bombilla histórica centrada ocupando el 75 %–85 % del cuadro, mostrando con precisión el bulbo soplado, el arco brillante del filamento, los contactos metálicos y un halo cálido controlado sobre fondo azul prusia oscuro limpio.',
    targetCharacterPolicy: '0 personas (solo objeto)',
    directorFiveAnswers: {
      protagonistObject: 'La bombilla incandescente histórica con filamento visible.',
      identifiableByObjectAlone: 'Sí, de forma instantánea y elegante.',
      humansNeeded: 'No. Los 3 personajes empequeñecen el invento.',
      usefulSecondaryElements: 'Soporte de latón, base de madera y cable trenzado discreto.',
      removableElements: '2 ayudantes, Edison, estanterías químicas y laboratorio completo.',
    },
    checklistNotes: ['Incluida en Lote R1 como prioridad #6', 'Bombilla al ~18 % rodeada de 3 personas', 'Ejemplo explícito del brief 2.3'],
  },
  // 10. torre_eiffel
  {
    id: 'torre_eiffel',
    verdict: 'mantener',
    batch: 'mantener',
    currentCharactersCount: 0,
    currentCharactersNote: 'Paseantes de época a escala diminuta en la base; 0 protagonistas humanos.',
    currentObjectShare: '~75 %',
    singleFocalPoint: true,
    immediateCardReadability: 'Alta',
    diagnosis: 'La estructura de hierro forjado domina completamente la lámina con identidad instantánea y trazo Ligne Claire impecable.',
    whatToRemove: 'Ninguno; conservar intacta.',
    targetObject: 'La Torre Eiffel en su tono marrón rojizo de inauguración.',
    targetComposition: 'Conservar actual.',
    targetCharacterPolicy: 'Conservar actual',
    directorFiveAnswers: {
      protagonistObject: 'La Torre Eiffel.',
      identifiableByObjectAlone: 'Sí, reconocimiento al 100 % en menos de un segundo.',
      humansNeeded: 'No; las figuras al pie solo establecen escala monumental.',
      usefulSecondaryElements: 'Farolas parisinas y copa de árboles discretas.',
      removableElements: 'Ninguno; lámina sobresaliente.',
    },
    checklistNotes: ['Dominio visual ~75 %', 'Un solo punto focal', 'Lectura instantánea en carta'],
  },
  // 11. rayos_x
  {
    id: 'rayos_x',
    verdict: 'sustituir',
    batch: 'R1',
    batchOrder: 2,
    currentCharactersCount: 1,
    currentCharactersNote: 'Röntgen de pie mirando una pantalla fluorescente completamente en blanco.',
    currentObjectShare: '~15 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Baja',
    diagnosis: 'Aunque solo tiene un personaje, la pantalla fluorescente está vacía (sin huesos ni radiografía) y la composición parece un experimento eléctrico genérico imposible de leer como «Rayos X» en tamaño carta.',
    whatToRemove: 'Eliminar a Röntgen, la bobina de Ruhmkorff, los frascos, cuadernos, armario y todo el laboratorio nocturno.',
    targetObject: 'Placa radiográfica histórica de una mano humana mostrando huesos y falanges con nitidez.',
    targetComposition: 'Gran placa radiográfica histórica en vertical/diagonal ocupando el 75 %–85 % de la carta, con la estructura ósea de la mano (y un anillo clásico) dibujada en tonos marfil/azulado claro sobre fondo oscuro limpio y discreto.',
    targetCharacterPolicy: '0 personas (solo objeto)',
    directorFiveAnswers: {
      protagonistObject: 'Una placa radiográfica histórica de la mano humana.',
      identifiableByObjectAlone: 'Sí; los huesos radiografiados se reconocen al instante sin necesidad de texto.',
      humansNeeded: 'No. Mostrar al científico oculta el descubrimiento real.',
      usefulSecondaryElements: 'Marco o soporte mínimo de placa sobre superficie oscura sobria.',
      removableElements: 'Röntgen, bobina, tubo envuelto, amperímetro, libros, frascos y cortinas.',
    },
    checklistNotes: ['Fallo crítico: no se ve ninguna radiografía ni huesos', 'Ejemplo explícito del brief 2.3', 'Prioridad #2 en Lote R1'],
  },
  // 12. penicilina
  {
    id: 'penicilina',
    verdict: 'mantener',
    batch: 'mantener',
    currentCharactersCount: 0,
    currentCharactersNote: '0 personas. Naturaleza muerta científica limpia.',
    currentObjectShare: '~72 %',
    singleFocalPoint: true,
    immediateCardReadability: 'Alta',
    diagnosis: 'Es la lámina existente más cercana al espíritu de la Biblia Artística 2.3: cero personajes, placa de Petri con el hongo y halo de inhibición acompañados de un microscopio de latón.',
    whatToRemove: 'Ninguno; conservar intacta como modelo de referencia sin personajes.',
    targetObject: 'Placa de Petri con colonia de Penicillium y halo antibacteriano.',
    targetComposition: 'Conservar actual.',
    targetCharacterPolicy: 'Conservar actual',
    directorFiveAnswers: {
      protagonistObject: 'La placa de Petri con el hongo Penicillium.',
      identifiableByObjectAlone: 'Sí, junto al microscopio comunica inmediatamente hallazgo microbiológico.',
      humansNeeded: 'No (ya tiene 0 personas).',
      usefulSecondaryElements: 'Microscopio de latón y cuaderno de laboratorio.',
      removableElements: 'Ninguno; referente positivo del catálogo actual.',
    },
    checklistNotes: ['0 personas', 'Referente de estilo de objeto científico', 'Conservar intacta'],
  },
  // 13. guernica_picasso
  {
    id: 'guernica_picasso',
    verdict: 'simplificar',
    batch: 'R2',
    batchOrder: 2,
    currentCharactersCount: 2,
    currentCharactersNote: 'Picasso pintando + 1 asistente innecesario de pie junto a la ventana derecha.',
    currentObjectShare: '~58 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Alta',
    diagnosis: 'Buena composición base, pero incluye un asistente innecesario a la derecha, una escalera, mesa auxiliar y demasiados botes/pinceles que restan foco al lienzo.',
    whatToRemove: 'Eliminar al asistente junto a la ventana, la escalera de tijera, la mesa derecha y el exceso de botes y rollos.',
    targetObject: 'Gran lienzo monocromo antibélico en proceso sobre bastidor (interpretación original no literal, sin copiar la composición protegida del Guernica) + figura única de Picasso en plano secundario.',
    targetComposition: 'Lienzo dominante ocupando ~75 % del cuadro en grisalla y tinta sepia con una única figura de Picasso de espaldas o perfil en segundo plano; estudio limpio con luz de claraboya sin personajes extra.',
    targetCharacterPolicy: 'Máx. 1 figura secundaria',
    directorFiveAnswers: {
      protagonistObject: 'El gran lienzo monocromo en proceso en el taller de París.',
      identifiableByObjectAlone: 'Con el gran lienzo monocromo y la silueta única de Picasso resulta inmediato y elegante.',
      humansNeeded: 'Sí, excepción autorizada: máximo 1 sola figura (Picasso) en plano secundario.',
      usefulSecondaryElements: 'Caballete o bastidor y pincel único en mano.',
      removableElements: 'Asistente de pie, escalera, mesa auxiliar, multitud de botes y tejados recargados.',
    },
    checklistNotes: ['1 asistente innecesario', 'Restricción obligatoria: no copiar composición protegida original', 'Programada en Lote R2'],
  },
  // 14. estructura_adn
  {
    id: 'estructura_adn',
    verdict: 'simplificar',
    batch: 'R2',
    batchOrder: 3,
    currentCharactersCount: 2,
    currentCharactersNote: 'Rosalind Franklin en primer plano + segundo investigador manipulando un equipo al fondo.',
    currentObjectShare: '~30 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Media',
    diagnosis: 'Divide la atención entre dos científicos, un equipo de difracción, la Photo 51 sobre mesa de luz y un cuadro enmarcado de doble hélice en la pared (doble foco visual).',
    whatToRemove: 'Eliminar ambos investigadores, la cámara de difracción, el microscopio y la pared con cuadro redundante.',
    targetObject: 'Modelo editorial de la doble hélice del ADN (con bases en paleta CRONOCOMIC) o placa iluminada Photo 51 como único foco.',
    targetComposition: 'Escultura/modelo científico de la doble hélice ocupando el 75 %–85 % del encuadre con volumen Ligne Claire y una referencia muy sutil a la difracción en X en el fondo limpio.',
    targetCharacterPolicy: '0 personas (solo objeto)',
    directorFiveAnswers: {
      protagonistObject: 'La doble hélice estructural del ADN.',
      identifiableByObjectAlone: 'Sí; es uno de los iconos científicos más universales.',
      humansNeeded: 'No. Los dos personajes desvían la atención del hallazgo molecular.',
      usefulSecondaryElements: 'Base de soporte de laboratorio discreta y fondo claro limpio.',
      removableElements: '2 científicos, mesas, microscopio, cámara metálica y doble representación redundante.',
    },
    checklistNotes: ['Doble foco (Photo 51 + cuadro en pared)', '2 personas sobrantes', 'Programada en Lote R2'],
  },
  // 15. sputnik_1
  {
    id: 'sputnik_1',
    verdict: 'mantener',
    batch: 'mantener',
    currentCharactersCount: 0,
    currentCharactersNote: '0 personas.',
    currentObjectShare: '~55 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Alta',
    diagnosis: 'Sin personajes y con el satélite Sputnik muy reconocible, aunque reparte el peso visual con el cohete R-7 despegando a la izquierda (doble foco). Se mantiene en esta etapa porque la lectura en carta es alta.',
    whatToRemove: 'Ninguna intervención obligatoria en R1/R2; si más adelante se desea aún mayor pureza, bastaría centrar únicamente el satélite en órbita sobre el horizonte curvo terrestre.',
    targetObject: 'El satélite esférico Sputnik 1 con sus cuatro antenas y ondas de radio.',
    targetComposition: 'Conservar actual por alta legibilidad; marcada con nota de seguimiento opcional.',
    targetCharacterPolicy: 'Conservar actual',
    directorFiveAnswers: {
      protagonistObject: 'El satélite Sputnik 1.',
      identifiableByObjectAlone: 'Sí, la esfera metálica con 4 antenas es icónica.',
      humansNeeded: 'No (ya tiene 0 personas).',
      usefulSecondaryElements: 'Horizonte curvo de la Tierra y ondas de señal discretas.',
      removableElements: 'Opcional a futuro: el cohete y plataforma de lanzamiento para dejar un único foco orbital.',
    },
    checklistNotes: ['0 personas y lectura inmediata', 'Observación menor: doble foco satélite + cohete R-7'],
  },
  // 16. apolo_11
  {
    id: 'apolo_11',
    verdict: 'mantener',
    batch: 'mantener',
    currentCharactersCount: 1,
    currentCharactersNote: '1 único astronauta descendiendo la escalerilla del módulo lunar.',
    currentObjectShare: '~72 %',
    singleFocalPoint: true,
    immediateCardReadability: 'Alta',
    diagnosis: 'Composición muy limpia y eficaz: módulo lunar dorado, un único astronauta y superficie lunar despejada con la Tierra al fondo.',
    whatToRemove: 'Ninguna intervención prioritaria; solo nota menor por el fino borde blanco heredado del piloto.',
    targetObject: 'El módulo lunar Eagle y la pisada sobre la Luna.',
    targetComposition: 'Conservar actual.',
    targetCharacterPolicy: 'Conservar actual',
    directorFiveAnswers: {
      protagonistObject: 'El módulo lunar Apolo 11 y el primer paso lunar.',
      identifiableByObjectAlone: 'Sí, lectura instantánea.',
      humansNeeded: '1 único astronauta está plenamente justificado por el acontecimiento.',
      usefulSecondaryElements: 'Huella lunar y la Tierra distante.',
      removableElements: 'Ninguno; conservar aprobada (nota menor: borde blanco piloto).',
    },
    checklistNotes: ['Máx. 1 figura justificada', 'Fondo espacial limpio', 'Nota menor: margen blanco heredado del piloto'],
  },
  // 17. arpanet_mensaje
  {
    id: 'arpanet_mensaje',
    verdict: 'sustituir',
    batch: 'R1',
    batchOrder: 5,
    currentCharactersCount: 3,
    currentCharactersNote: '2 técnicos en la sala principal + 1 tercer operador dentro de una viñeta superpuesta.',
    currentObjectShare: '~22 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Baja',
    diagnosis: 'Composición muy recargada con tres personas, una viñeta en recuadro flotante arriba a la derecha (doble foco) y decenas de botones, cintas magnéticas y cables.',
    whatToRemove: 'Eliminar los 3 operadores, la viñeta flotante superpuesta, los armarios mainframe completos, la ventana nocturna y el amasijo de cables.',
    targetObject: 'Terminal teletipo histórico de 1969 (Teletype / consola IMP) con tira de papel saliendo y un pulso de señal minimalista.',
    targetComposition: 'Primer plano limpio (75 %–85 %) del terminal teletipo clásico en ángulo tres cuartos, cinta de papel perforada y una línea gráfica minimalista de enlace de red sobre fondo azul acero sobrio.',
    targetCharacterPolicy: '0 personas (solo objeto)',
    directorFiveAnswers: {
      protagonistObject: 'El terminal teletipo histórico conectado al nodo ARPANET.',
      identifiableByObjectAlone: 'Sí; el teclado electromecánico con papel continuo y señal de transmisión se lee mejor que una sala de 3 personas.',
      humansNeeded: 'No. Los 3 personajes y la viñeta duplicada confunden la vista.',
      usefulSecondaryElements: 'Rollo de papel continuo y cable de línea de datos discreto.',
      removableElements: '3 personas, recuadro insertado, racks de cintas, radiador, cortinas y cables excesivos.',
    },
    checklistNotes: ['Fallo crítico: viñeta superpuesta (doble foco)', '3 personajes innecesarios', 'Prioridad #5 en Lote R1'],
  },
  // 18. world_wide_web
  {
    id: 'world_wide_web',
    verdict: 'simplificar',
    batch: 'R2',
    batchOrder: 4,
    currentCharactersCount: 2,
    currentCharactersNote: 'Tim Berners-Lee en escritorio + 1 persona caminando por el pasillo acristalado al fondo.',
    currentObjectShare: '~35 %',
    singleFocalPoint: false,
    immediateCardReadability: 'Media',
    diagnosis: 'Incluye una persona extra en el pasillo, estanterías llenas de archivadores, taza, lámpara y un paisaje alpino por la ventana que compiten con el ordenador NeXT y el diagrama hipertexto.',
    whatToRemove: 'Eliminar a la persona del pasillo, a Tim Berners-Lee, el pasillo acristalado, las estanterías con carpetas y las montañas nevadas.',
    targetObject: 'Estación de trabajo NeXTcube histórica mostrando una malla clara de nodos hipertexto conectados.',
    targetComposition: 'Ordenador NeXTcube (cubo negro + monitor CRT) dominando el 75 %–85 % sobre un escritorio limpio, con el esquema de nodos hipertexto visible en pantalla y una hoja de diagrama mínima al frente.',
    targetCharacterPolicy: '0 personas (solo objeto)',
    directorFiveAnswers: {
      protagonistObject: 'El ordenador NeXTcube con el esquema de nodos de la Web.',
      identifiableByObjectAlone: 'Sí; el hardware NeXT con red de nodos hipertexto es limpio, icónico y libre de ruido.',
      humansNeeded: 'No. Quitar al autor y al transeúnte del pasillo limpia la lectura.',
      usefulSecondaryElements: 'Teclado, ratón y una única hoja con diagrama de hipervínculos.',
      removableElements: 'Persona del pasillo, autor, archivadores, lámpara, taza y Alpes por la ventana.',
    },
    checklistNotes: ['Personaje extra en pasillo', 'Exceso de oficina y paisaje', 'Programada en Lote R2'],
  },
];

export const RASTER_OBJECT_TRIAGE: HydratedRasterTriage[] = RAW_RASTER_TRIAGE.map((entry) => {
  const catalogIndex = VISUAL_AUDIT_CARDS.findIndex((c) => c.id === entry.id);
  const card = VISUAL_AUDIT_CARDS[catalogIndex];
  if (!card) {
    throw new Error(`Carta raster no encontrada en VISUAL_AUDIT_CARDS: ${entry.id}`);
  }
  return {
    ...entry,
    card,
    catalogPosition: catalogIndex + 1,
  };
});

export const R1_BEFORE_AFTER_REVIEWS: (R1BeforeAfterItem & { card: AuditedCardItem })[] = (
  [
    {
      id: 'don_quijote',
      order: 1,
      r1Status: 'Corregida en R1.1',
      interventionType: 'Corrección selectiva R1.1 (Objeto + Tipografía controlada)',
      beforeUrl: beforeR1DonQuijoteUrl,
      r1ArchivedUrl: beforeR11DonQuijoteUrl,
      beforeSummary: 'En v2.2 mostraba un taller con 3 impresores; en R1 el libro cerrado con escudo geométrico resultaba genérico e irreconocible.',
      afterSummary: 'Ejemplar abierto de primera edición con portada tipográfica vectorial real («EL INGENIOSO HIDALGO / DON QUIXOTE / DE LA MANCHA · Miguel de Cervantes», sin año) y xilografía sepia de caballero y molino.',
      objectDominanceAfter: '~82 %',
      charactersBefore: 3,
      charactersAfter: 0,
      referenceComparisonNote: 'Conserva la tinta sepia y calidez pergamino de Gutenberg y Penicilina, logrando identificación instantánea de la obra sin revelar la fecha.',
    },
    {
      id: 'rayos_x',
      order: 2,
      r1Status: 'Aprobada en R1 (Protegida)',
      interventionType: 'Sustitución editorial (Objeto Protagonista)',
      beforeUrl: beforeR1RayosXUrl,
      beforeSummary: 'Röntgen mirando una pantalla amarilla en blanco rodeado de bobina y frascos; no se veía ninguna radiografía.',
      afterSummary: 'Placa radiográfica histórica de la mano humana (huesos y anillo nítidos) en marco oscuro sobre fondo azul prusia despejado.',
      objectDominanceAfter: '~82 %',
      charactersBefore: 1,
      charactersAfter: 0,
      referenceComparisonNote: 'Aprobada y protegida en R1. Lectura instantánea a tamaño de carta; contraste limpio que equilibra las láminas claras de la colección.',
    },
    {
      id: 'piedra_rosetta',
      order: 3,
      r1Status: 'Aprobada en R1 (Protegida)',
      interventionType: 'Sustitución editorial (Objeto Protagonista)',
      beforeUrl: beforeR1PiedraRosettaUrl,
      beforeSummary: 'Excavación con 5 personajes, fortaleza, palmeras y río; la estela ocupaba apenas ~25 %.',
      afterSummary: 'La estela monumental de basalto con sus 3 franjas epigráficas nítidas sobre franja mínima de arena y cielo pergamino limpio.',
      objectDominanceAfter: '~80 %',
      charactersBefore: 5,
      charactersAfter: 0,
      referenceComparisonNote: 'Aprobada y protegida en R1. Diálogo directo en paleta cálida con Gran Pirámide de Guiza, sin ruido narrativo.',
    },
    {
      id: 'vacuna_jenner',
      order: 4,
      r1Status: 'Corregida en R1.1',
      interventionType: 'Corrección selectiva R1.1 (Instrumental histórico 1796)',
      beforeUrl: beforeR1VacunaJennerUrl,
      r1ArchivedUrl: beforeR11VacunaJennerUrl,
      beforeSummary: 'En v2.2 mostraba una escena doméstica con 3 personas; en R1 el maletín rojo parecía un botiquín genérico sin anclaje a la viruela vacuna.',
      afterSummary: 'Lanceta histórica de inoculación de 1796 (acero y marfil con remache de latón) como protagonista absoluta (~80 %) junto a pequeño frasco de linfa lacrado y pliego con grabado sutil de cabeza de vaca.',
      objectDominanceAfter: '~80 %',
      charactersBefore: 3,
      charactersAfter: 0,
      referenceComparisonNote: 'Naturaleza muerta científica limpia hermanada con Penicilina (0 personas, rigor histórico s. XVIII y clave visual directa de variolae vaccinae).',
    },
    {
      id: 'arpanet_mensaje',
      order: 5,
      r1Status: 'Corregida en R1.1',
      interventionType: 'Corrección selectiva R1.1 (Objeto + Tipografía controlada)',
      beforeUrl: beforeR1ArpanetUrl,
      r1ArchivedUrl: beforeR11ArpanetUrl,
      beforeSummary: 'En v2.2 tenía 3 operadores y doble viñeta; en R1 la carcasa abierta parecía una máquina de escribir y la onda técnica rompía el fondo.',
      afterSummary: 'Teletipo ASR-33 de 1969 con capota cerrada, cinta perforada lateral, módem telefónico de acoplamiento acústico, muro azul prusia limpio y tipografía monoespaciada vectorial «LO» en perspectiva real.',
      objectDominanceAfter: '~84 %',
      charactersBefore: 3,
      charactersAfter: 0,
      referenceComparisonNote: 'Se lee inequívocamente como terminal de telecomunicaciones de red; el mensaje truncado «LO» identifica el hito al instante sin mostrar el año.',
    },
    {
      id: 'bombilla_edison',
      order: 6,
      r1Status: 'Aprobada en R1 (Protegida)',
      interventionType: 'Simplificación directa (Conserva objeto original)',
      beforeUrl: beforeR1BombillaEdisonUrl,
      beforeSummary: 'Edison + 2 ayudantes con delantal y estanterías llenas de frascos; la bombilla ocupaba ~18 %.',
      afterSummary: 'Conserva la misma bombilla de carbono, soporte de latón, cables y bobina de prueba de la lámina P0.1, eliminando a los 3 personajes y el taller.',
      objectDominanceAfter: '~80 %',
      charactersBefore: 3,
      charactersAfter: 0,
      referenceComparisonNote: 'Aprobada y protegida en R1. Demuestra la Condición 1: simplificar conservando un objeto excelente sin descartar su identidad gráfica original.',
    },
  ] satisfies R1BeforeAfterItem[]
).map((item) => {
  const card = VISUAL_AUDIT_CARDS.find((c) => c.id === item.id);
  if (!card) throw new Error(`Carta R1 no encontrada: ${item.id}`);
  return { ...item, card };
});

export const R11_SELECTIVE_REVIEWS: (R11SelectiveReviewItem & { card: AuditedCardItem })[] = (
  [
    {
      id: 'don_quijote',
      order: 1,
      r1BeforeUrl: beforeR11DonQuijoteUrl,
      problemDetectedInR1:
        'El volumen cerrado con emblema geométrico inventado parecía un libro antiguo genérico imposible de vincular visualmente con Don Quijote.',
      acceptedCorrections: [
        'Libro abierto en portada histórica de primera edición como protagonista absoluto (~82 %) sobre mesa de madera cálida y pluma mínima.',
        'Tipografía vectorial real compuesta externamente (Noto Serif) con «EL INGENIOSO HIDALGO / DON QUIXOTE / DE LA MANCHA · Compuesto por Miguel de Cervantes», omitiendo estrictamente el año 1605.',
        'Viñeta xilográfica sepia de época con caballero, lanza y molino de La Mancha equilibrando la página derecha sin añadir personajes ajenos.',
      ],
      directorCritiqueNotes:
        'Salto radical en reconocimiento inmediato: tanto el título real legible a tamaño de carta como la xilografía del molino anclan la obra sin romper las reglas de fecha oculta ni la elegancia Ligne Claire.',
      typographyNote: 'Tipografía vectorial real Noto Serif multiplicada sobre papel (0 texto generado por IA, 0 fechas).',
      scores: {
        identificacionInmediata: 5.0,
        protagonismoObjeto: 4.9,
        calidadDibujo: 4.8,
        composicion: 4.9,
        fidelidadHistorica: 4.9,
        coherenciaCromatica: 4.9,
        legibilidadCarta: 4.8,
      },
      averageScore: 4.89,
    },
    {
      id: 'vacuna_jenner',
      order: 2,
      r1BeforeUrl: beforeR11VacunaJennerUrl,
      problemDetectedInR1:
        'El maletín rojo con cierres de latón evocaba un botiquín genérico del s. XIX y ocultaba el significado específico de la inoculación contra la viruela de 1796.',
      acceptedCorrections: [
        'Eliminado por completo el maletín rojo; protagonismo absoluto (~80 %) para una lanceta histórica de inoculación de 1796 de doble filo con mango de marfil y remache de latón.',
        'Añadido un único vial pequeño de linfa sellado con lacre bermellón y cordel como apoyo médico sobrio.',
        'Incorporado el ángulo de un pliego dieciochesco con grabado fino a pluma sepia de cabeza de vaca (variolae vaccinae), cerrando el sentido histórico sin personajes ni texto.',
      ],
      directorCritiqueNotes:
        'Solución limpia, sobria y sumamente inteligente: sustituye el tópico del maletín por el instrumento real de Jenner y resuelve el guiño vacunal mediante un grabado de lámina científica sin introducir personas ni jeringuillas anacrónicas.',
      typographyNote: 'Sin texto (100 % lectura iconográfica e histórica limpia).',
      scores: {
        identificacionInmediata: 4.7,
        protagonismoObjeto: 4.9,
        calidadDibujo: 4.9,
        composicion: 4.9,
        fidelidadHistorica: 4.9,
        coherenciaCromatica: 4.9,
        legibilidadCarta: 4.8,
      },
      averageScore: 4.86,
    },
    {
      id: 'arpanet_mensaje',
      order: 3,
      r1BeforeUrl: beforeR11ArpanetUrl,
      problemDetectedInR1:
        'La abertura frontal de martillos hacía leer el equipo como máquina de escribir y la gráfica de señal sobre el muro rompía la limpieza del fondo.',
      acceptedCorrections: [
        'Rediseño fiel del Teletipo ASR-33 con capota superior cerrada, lector/perforador de cinta perforada a la izquierda y módem telefónico de acoplamiento acústico con cable trenzado a la derecha.',
        'Fondo de muro azul prusia mate 100 % limpio sin ondas técnicas, diagramas ni cuadrículas.',
        'Composición vectorial real en perspectiva de «LO» (Liberation Mono Bold) sobre el papel continuo perforado, reproduciendo el primer mensaje truncado de ARPANET con kerning ajustado tras revisión crítica.',
      ],
      directorCritiqueNotes:
        'Tras una primera prueba donde «L O» presentaba demasiado espacio entre letras, el ajuste de kerning y alineación al margen izquierdo del papel perforado convierte el conjunto en un terminal de telecomunicaciones inconfundible y fiel a 1969.',
      typographyNote: 'Tipografía vectorial real Liberation Mono Bold en perspectiva 3D exacta sobre el papel (0 fechas).',
      scores: {
        identificacionInmediata: 4.9,
        protagonismoObjeto: 4.9,
        calidadDibujo: 4.9,
        composicion: 4.9,
        fidelidadHistorica: 4.9,
        coherenciaCromatica: 4.9,
        legibilidadCarta: 4.9,
      },
      averageScore: 4.90,
    },
  ] satisfies R11SelectiveReviewItem[]
).map((item) => {
  const card = VISUAL_AUDIT_CARDS.find((c) => c.id === item.id);
  if (!card) throw new Error(`Carta R1.1 no encontrada: ${item.id}`);
  return { ...item, card };
});

export const R2_BEFORE_AFTER_REVIEWS: (R2BeforeAfterItem & { card: AuditedCardItem })[] = (
  [
    {
      id: 'pila_volta',
      order: 1,
      beforeUrl: beforeR2PilaVoltaUrl,
      beforeFile: 'p0_pila_volta_1797299220348.jpg',
      beforeSummary:
        'Salón académico con Volta y 3 espectadores rodeando la mesa, ventanales urbanos, vitrinas y chispa eléctrica larga; la pila ocupaba apenas ~22 %.',
      afterSummary:
        'Pila voltaica histórica de 1800 en gran primer plano (~80 %): columna vertical de discos alternados de cobre y zinc con separadores porosos salinos entre tres varillas aislantes de vidrio, base y tapa de nogal, bornes de latón y fino cable de cobre sobre madera y pergamino limpios.',
      objectDominanceAfter: '~80 %',
      charactersBefore: 4,
      charactersAfter: 0,
      iterationsUsed: '1 / 1 (aprobada en primera ronda)',
      critiqueAndCorrections: [
        'Eliminados los 4 personajes, las vitrinas laterales, los ventanales con ciudad y el arco eléctrico exagerado.',
        'Fidelidad histórica directa al modelo voltaico de 1800 (Smithsonian NMAH): cobre, zinc y paños húmedos claramente diferenciados con volumen real.',
        'Cero componentes modernos, cero bombillas, cero bobinas y cero fechas o textos.',
      ],
      directorVerdictNote:
        'Lámina científica editorial ejemplar: el ritmo alternado de discos metálicos y separadores porosos se identifica al instante a tamaño de carta y dialoga de tú a tú con Vacuna de Jenner R1.1 y Penicilina.',
      referenceComparisonNote:
        'Mismo trazo sepia #1B1815, calidez pergamino #F5ECD7 y sombra diagonal sobre mesa de madera que Vacuna de Jenner R1.1.',
      scores: {
        identificacionInmediata: 4.9,
        protagonismoObjeto: 4.9,
        calidadDibujo: 4.9,
        composicion: 4.9,
        fidelidadHistoricaCientifica: 4.9,
        coherenciaLigneClaire: 4.9,
        legibilidadCarta: 4.8,
        coherenciaCromatica: 4.9,
      },
      averageScore: 4.89,
    },
    {
      id: 'guernica_picasso',
      order: 2,
      beforeUrl: beforeR2GuernicaUrl,
      beforeFile: 'p0_guernica_picasso_1797299210826.jpg',
      beforeSummary:
        'Estudio recargado con un asistente innecesario junto a la ventana derecha, escalera de tijera, mesa auxiliar, botes acumulados y rollo en el suelo.',
      afterSummary:
        'Lienzo horizontal monumental sobre caballete (~80 % del encuadre) con una composición monocroma cubista/abstracta antibélica 100 % original en proceso (negro, gris carbón, blanco y trazos sin terminar sobre lienzo crudo), con la figura secundaria única y discreta de Picasso de espaldas pintando el margen derecho.',
      objectDominanceAfter: '~80 %',
      charactersBefore: 2,
      charactersAfter: 1,
      iterationsUsed: '2 intentos (intento 1 rechazado por Director Artístico → v2 aprobada)',
      critiqueAndCorrections: [
        'Crítica crítica en intento #1: el generador reprodujo figuras reconocibles del Guernica original; lámina rechazada y eliminada de inmediato.',
        'Corrección en intento #2: composición cubista/abstracta estrictamente original en proceso (arcos fracturados, planos angulares monocromos y zonas de lienzo crudo con líneas de carboncillo), cero figuras copiadas.',
        'Conservada únicamente la figura discreta de Picasso de espaldas con paleta y pincel largo en un estudio parisino despejado con luz de tragaluz.',
      ],
      directorVerdictNote:
        'El rechazo del primer intento protegió la integridad legal y creativa del proyecto; la versión v2 centra todo el drama visual en el lienzo monumental en creación y conserva la única excepción humana autorizada con máxima elegancia.',
      referenceComparisonNote:
        'Comparte la pulcritud de taller, perspectiva de caballete y contención cromática con La Gioconda.',
      scores: {
        identificacionInmediata: 4.8,
        protagonismoObjeto: 4.9,
        calidadDibujo: 4.9,
        composicion: 4.9,
        fidelidadHistoricaCientifica: 4.8,
        coherenciaLigneClaire: 4.9,
        legibilidadCarta: 4.9,
        coherenciaCromatica: 4.9,
      },
      averageScore: 4.88,
    },
    {
      id: 'estructura_adn',
      order: 3,
      beforeUrl: beforeR2EstructuraAdnUrl,
      beforeFile: 'p02_estructura_adn_v3.jpg',
      beforeSummary:
        'Doble foco visual dividido entre 2 investigadores, cámara de difracción, microscopio, mesa de luz con Photo 51 y cuadro redundante en la pared.',
      afterSummary:
        'Modelo físico científico tridimensional de 1953 de la doble hélice de ADN sobre soporte vertical de nogal y latón (~82 %): dos cadenas antiparalelas articuladas de pentágonos de desoxirribosa y esferas de fosfato con surco mayor ancho y surco menor estrecho claramente diferenciados, pares de bases complementarios unidos al centro en paleta editorial y sombra Ligne Claire sobre madera.',
      objectDominanceAfter: '~82 %',
      charactersBefore: 2,
      charactersAfter: 0,
      iterationsUsed: '2 intentos (intento 1 mejorado por rigor de surcos → v2 aprobada)',
      critiqueAndCorrections: [
        'Crítica científica en intento #1: aunque la factura Ligne Claire era limpia, las dos cintas resultaban demasiado simétricas (sin distinguir con claridad surco mayor y surco menor).',
        'Corrección en intento #2: doble hélice asimétrica con surco mayor amplio alternando con surco menor estrecho, esqueletos azúcar-fosfato articulados (pentágonos marfil + esferas ocre) y pares de bases complementarios firmemente unidos.',
        'Eliminados los 2 personajes, el laboratorio y el doble foco; cero fórmulas, cero texto y cero piezas flotantes.',
      ],
      directorVerdictNote:
        'Eleva la carta de escena de laboratorio con doble foco a lámina científica canónica: rigor molecular real en un objeto físico de 1953 con la paleta exacta de CRONOCOMIC.',
      referenceComparisonNote:
        'Forma tríptico científico impecable con Pila de Volta R2 y Vacuna de Jenner R1.1.',
      scores: {
        identificacionInmediata: 5.0,
        protagonismoObjeto: 4.9,
        calidadDibujo: 4.9,
        composicion: 4.9,
        fidelidadHistoricaCientifica: 4.8,
        coherenciaLigneClaire: 4.9,
        legibilidadCarta: 4.9,
        coherenciaCromatica: 4.9,
      },
      averageScore: 4.90,
    },
    {
      id: 'world_wide_web',
      order: 4,
      beforeUrl: beforeR2WorldWideWebUrl,
      beforeFile: 'p0_world_wide_web_1797299213936.jpg',
      beforeSummary:
        'Oficina saturada con Tim Berners-Lee, una segunda persona caminando por el pasillo, estanterías de archivadores, taza, lámpara y Alpes por la ventana.',
      afterSummary:
        'Estación de trabajo NeXTcube histórica de 1990 en CERN (~82 %): cubo negro de magnesio, monitor CRT MegaPixel negro sobre su peana curva, teclado y ratón compactos sobre escritorio limpio. En pantalla, interfaz auténtica NeXTSTEP compuesta con tipografía vectorial real externa (menú lateral flotante, ventana «WorldWideWeb» con encabezado e hipervínculos subrayados, sin barra URL moderna y sin fecha).',
      objectDominanceAfter: '~82 %',
      charactersBefore: 2,
      charactersAfter: 0,
      iterationsUsed: '1 base raster + composición tipográfica vectorial 3D externa',
      critiqueAndCorrections: [
        'Eliminados ambos personajes, el pasillo acristalado, archivadores, lámpara, taza y paisaje alpino.',
        'Monitor CRT generado 100 % limpio y compuesto externamente en perspectiva exacta con interfaz NeXTSTEP de 1990 (sin texto generado por IA, sin pestañas ni barras modernas y sin mostrar 1989/1990).',
        'Los enlaces subrayados («HyperText», «Technical», «Software», «Help») y el título «World Wide Web» se leen con nitidez incluso en el tamaño real de la carta.',
      ],
      directorVerdictNote:
        'Solución histórica e industrial sobresaliente: distingue inequívocamente el nacimiento de la World Wide Web (NeXTcube + hipertexto en CERN) del nodo ARPANET de 1969 sin revelar ninguna fecha.',
      referenceComparisonNote:
        'Hermana directa en rigor industrial y tipografía vectorial controlada de ARPANET R1.1.',
      scores: {
        identificacionInmediata: 5.0,
        protagonismoObjeto: 4.9,
        calidadDibujo: 4.9,
        composicion: 4.9,
        fidelidadHistoricaCientifica: 4.9,
        coherenciaLigneClaire: 4.9,
        legibilidadCarta: 4.8,
        coherenciaCromatica: 4.9,
      },
      averageScore: 4.90,
    },
  ] satisfies R2BeforeAfterItem[]
).map((item) => {
  const card = VISUAL_AUDIT_CARDS.find((c) => c.id === item.id);
  if (!card) throw new Error(`Carta R2 no encontrada: ${item.id}`);
  return { ...item, card };
});

export const MASTER_REFERENCE_IDS = [
  'imprenta_gutenberg',
  'gioconda',
  'penicilina',
  'tabla_periodica',
  'torre_eiffel',
] as const;

export const FUTURE_BATCH_PLAN = [
  {
    id: 'R1' as const,
    name: 'Lote R1 + R1.1 — 3 aprobadas protegidas + 3 correcciones selectivas',
    status: 'Aprobado y cerrado (6 de 6 activas y protegidas)',
    maxCapNote: '3 R1 aprobadas intactas + 3 correcciones R1.1 (1200 × 896 px)',
    rationale:
      'Conserva intactas Rayos X, Piedra de Rosetta y Bombilla de Edison, y corrige de forma selectiva Don Quijote, Vacuna de Jenner y ARPANET con rigor histórico y tipografía vectorial controlada sin fechas.',
    items: RASTER_OBJECT_TRIAGE.filter((item) => item.batch === 'R1').sort(
      (a, b) => (a.batchOrder ?? 99) - (b.batchOrder ?? 99)
    ),
  },
  {
    id: 'R2' as const,
    name: 'Lote R2 — Sustitución final de 4 cartas (Objeto Protagonista)',
    status: 'Ejecutado y aprobado (Media 4.89 / 5 · 18/18 raster completadas)',
    maxCapNote: '4 de 4 aprobadas (6 activos generados en total · 1200 × 896 px)',
    rationale:
      'Completa la transformación de las 18 ilustraciones raster con Pila de Volta, Guernica de Picasso (obra monocroma original en proceso + Picasso único discreto), Estructura del ADN (modelo físico 1953 con surco mayor/menor) y World Wide Web (NeXTcube + interfaz NeXTSTEP vectorial sin fechas).',
    items: RASTER_OBJECT_TRIAGE.filter((item) => item.batch === 'R2').sort(
      (a, b) => (a.batchOrder ?? 99) - (b.batchOrder ?? 99)
    ),
  },
] as const;
