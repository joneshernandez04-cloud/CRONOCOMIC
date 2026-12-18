import type { CardCategory } from '../../shared/types';
import { VISUAL_AUDIT_CARDS, type AuditResourceType } from './visualAuditData';

export type Readability136Status =
  | 'Aprobada'
  | 'Aprobada con observación'
  | 'Incidencia objetiva';

export type HistoricalAuditStatus =
  | 'Verificada'
  | 'Licencia editorial asumible';

export interface FinalAudit30Card {
  order: number;
  id: string;
  title: string;
  category: CardCategory;
  description: string;
  assetUrl: string;
  fileId: string;
  resourceType: AuditResourceType;
  formatLabel: 'JPG' | 'SVG';
  dimensions: string;
  sizeKb: number;
  batch: string;
  status136px: Readability136Status;
  note136px: string;
  historicalHighlight: boolean;
  historicalStatus: HistoricalAuditStatus;
  historicalNote: string;
  artDirectorNote: string;
  hasPilotCropScale: boolean;
  hasAuthorizedHumanPresence: boolean;
  syntheticQaYear: number;
}

interface Card30Meta {
  sizeKb: number;
  batch: string;
  status136px: Readability136Status;
  note136px: string;
  historicalHighlight?: boolean;
  historicalStatus: HistoricalAuditStatus;
  historicalNote: string;
  artDirectorNote: string;
  hasPilotCropScale?: boolean;
  hasAuthorizedHumanPresence?: boolean;
}

const CARD_30_META: Record<string, Card30Meta> = {
  piramide_guiza: {
    sizeKb: 872.2,
    batch: 'Piloto v2.0 (Protegida)',
    status136px: 'Aprobada',
    note136px:
      'Silueta triangular de Guiza, calzada y cielo cálido legibles al instante a 136×102 px; el marco blanco original queda oculto mediante scale-[1.09] en ComicCard.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Pirámide escalonada/lisa con revestimiento calizo, calzada procesional y embarcación fluvial coherentes con el Imperio Antiguo egipcio.',
    artDirectorNote:
      'Referencia fundacional del estilo franco-belga de la colección. Se conserva intacta bajo congelación 3.0 con observación menor por el micro-recorte CSS de su margen piloto.',
    hasPilotCropScale: true,
  },
  juegos_olimpicos: {
    sizeKb: 408.2,
    batch: 'Lote R3',
    status136px: 'Aprobada',
    note136px:
      'Contraste limpio entre la corona de olivo (kotinos) y el bloque calizo (balbis); lectura inequívoca sin ruido visual.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Corona de olivo silvestre y bloque de salida con doble ranura propios del estadio de Olimpia, sin anacronismos de antorcha ni aros modernos.',
    artDirectorNote:
      'Ejemplar sobrio de objeto protagonista con composición 4:3 a sangre completa y paleta mediterránea cálida.',
  },
  coliseo_romano: {
    sizeKb: 895.6,
    batch: 'Lote R4',
    status136px: 'Aprobada',
    note136px:
      'Volumen elíptico del Anfiteatro Flavio y ritmo de arcadas súper reconocibles incluso en miniatura.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Representado completo e intacto en su inauguración imperial (sin ruina moderna), con tres órdenes de arcadas, ático con escudos y mástiles del velarium.',
    artDirectorNote:
      'Arquitectura monumental en Ligne Claire nítida y coherente en peso de tinta con Machu Picchu y Torre Eiffel.',
  },
  papel_cai_lun: {
    sizeKb: 642.3,
    batch: 'Lote R3',
    status136px: 'Aprobada',
    note136px:
      'Hoja artesanal fibrosa protagonista con esquina levantada y tamiz de bambú bien diferenciados a escala de carta.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Hoja de fibras vegetales artesanales con bordes irregulares y bastidor de bambú/madera coherentes con la época Han, sin escritura inventada.',
    artDirectorNote:
      'Resolución táctil y serena del objeto protagonista sin caer en pictogramas ni escenografía redundante.',
  },
  imprenta_gutenberg: {
    sizeKb: 892.6,
    batch: 'Piloto v2.0 (Maestra)',
    status136px: 'Aprobada',
    note136px:
      'Estructura de la prensa de husillo en madera oscura y plano diagonal del taller con gran claridad a 136 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Prensa de tornillo de madera, tampones de entintado y caja de tipos metálicos propios de un taller renacentista de Maguncia.',
    artDirectorNote:
      'Lámina maestra de referencia para tinta sepia, arquitectura editorial y paleta. Incluye presencia humana heredada y protegida del piloto v2.0.',
    hasAuthorizedHumanPresence: true,
  },
  machu_picchu: {
    sizeKb: 933.3,
    batch: 'Lote R4',
    status136px: 'Aprobada',
    note136px:
      'Perfil icónico del Huayna Picchu y terrazas andinas perfectamente separadas por planos atmosféricos a 136×102 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Mampostería poligonal de granito, vanos trapezoidales y andenes agrícolas incas sin turistas ni clichés añadidos.',
    artDirectorNote:
      'Excelente profundidad atmosférica sin romper la contención de tinta Ligne Claire. Es el archivo JPG más pesado de la colección (933.3 KB).',
  },
  llegada_america: {
    sizeKb: 722.0,
    batch: 'Lote R4',
    status136px: 'Aprobada',
    note136px:
      'Nao ibérica de velamen crema sobre azul Prusia y costa habitada de Guanahaní con lectura inmediata a tamaño real.',
    historicalHighlight: true,
    historicalStatus: 'Verificada',
    historicalNote:
      'Auditado (§6): nao de finales del s. XV con castillos de proa/popa y mesana latina aproximándose a una costa habitada con bohíos taínos, parcelas cultivadas y canoas; evita el mito de la «tierra desierta» y prescinde de multitudes.',
    artDirectorNote:
      'Equilibra rigor histórico, limpieza marina y paleta azul Prusia/crema de la Biblia 2.3.',
  },
  gioconda: {
    sizeKb: 757.4,
    batch: 'Piloto v2.0 (Maestra)',
    status136px: 'Aprobada',
    note136px:
      'Caballete central, marco del retrato y luz de ventana toscana claramente distinguibles a 136 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Estudio florentino renacentista con retrato en proceso sobre tabla y paisaje toscano de fondo.',
    artDirectorNote:
      'Referencia histórica del piloto v2.0 protegida bajo congelación 3.0; conserva presencia humana fundacional.',
    hasAuthorizedHumanPresence: true,
  },
  primera_vuelta_mundo: {
    sizeKb: 167.1,
    batch: 'Fase V1 (SVG editorial)',
    status136px: 'Aprobada con observación',
    note136px:
      'Silueta cartográfica, pergamino, doble ruta bermellón/azul Prusia y brújula de latón se leen muy bien a 136 px; los rótulos internos («RUTA DE IDA», «REGRESO DE ELCANO») y topónimos finos se suavizan a tamaño carta, quedando como textura cartográfica legible en vista ampliada.',
    historicalHighlight: true,
    historicalStatus: 'Verificada',
    historicalNote:
      'Auditado (§6): doble trazado riguroso en carta portulana sin fechas — RUTA DE IDA en bermellón (Sanlúcar → Estrecho → Pacífico → Mactán) y REGRESO DE ELCANO en azul Prusia (Molucas → Índico → Cabo de Buena Esperanza → España). Cero raster incrustado.',
    artDirectorNote:
      'SVG editorial nativo de máxima precisión (1200×896) que convive con el mazo raster sin aspecto de icono plano.',
  },
  don_quijote: {
    sizeKb: 265.6,
    batch: 'Lote R1.1',
    status136px: 'Aprobada con observación',
    note136px:
      'Volumen encuadernado en pergamino con lazos y escudo tipográfico claro a 136 px; las líneas menores de la portada vectorial se suavizan a miniatura manteniendo una lectura global editorial impecable.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Primera edición impresa en Madrid con encuadernación en pergamino flexible, lazos textiles y tipografía editorial controlada sin fecha.',
    artDirectorNote:
      'Referencia clave de Biblia 2.3 para objeto protagonista libresco y tipografía vectorial controlada.',
  },
  telescopio_galileo: {
    sizeKb: 674.7,
    batch: 'Lote R3',
    status136px: 'Aprobada',
    note136px:
      'Diagonal del tubo refractor de madera y latón junto a la lámina celeste con cuatro satélites muy legible a 136×102 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Refractor galileano temprano de tubo largo con virolas metálicas y diagrama limpio de Júpiter con exactamente cuatro lunas galileanas.',
    artDirectorNote:
      'Objeto científico protagonista limpio, sin personaje distractor y con iluminación lateral cálida muy consistente.',
  },
  principia_newton: {
    sizeKb: 199.3,
    batch: 'Lote R5',
    status136px: 'Aprobada con observación',
    note136px:
      'Libro abierto sobre mesa de nogal con órbita elíptica y portada interior bien equilibradas a 136 px; el subtitulado latino fino de la portada vectorial se atenúa a escala de carta pero mantiene aspecto de grabado auténtico.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Ejemplar en cuarto con diagrama orbital geométrico en página izquierda y portada vectorial controlada sin fechas ni clichés de manzanas.',
    artDirectorNote:
      'Referencia editorial junto a Don Quijote y Darwin; además es el JPG más ligero de la colección (199.3 KB).',
  },
  maquina_vapor_watt: {
    sizeKb: 681.2,
    batch: 'Lote R4',
    status136px: 'Aprobada',
    note136px:
      'Balancín superior, cilindro vertical, volante y condensador separado se distinguen con claridad a 136 px gracias al contorno firme.',
    historicalHighlight: true,
    historicalStatus: 'Verificada',
    historicalNote:
      'Auditado (§6): máquina estacionaria de balancín tipo Boulton & Watt con cilindro vertical, condensador separado en depósito de agua fría conectado por tuberías de cobre y volante de hierro; evita confundirla con locomotoras posteriores.',
    artDirectorNote:
      'Excelente lectura mecánica sin caer en esquema técnico árido; encaje tonal exacto con Rocket y Canal de Panamá.',
  },
  globo_montgolfier: {
    sizeKb: 87.2,
    batch: 'Fase V1 (SVG editorial)',
    status136px: 'Aprobada',
    note136px:
      'Silueta monumental del globo azul Prusia con soles dorados, friso bermellón, galería de mimbre y brasero encendido sobresale con nitidez absoluta a 136×102 px.',
    historicalHighlight: true,
    historicalStatus: 'Verificada',
    historicalNote:
      'Auditado (§6): globo de aire caliente de los hermanos Montgolfier con 8 gajos textiles cosidos, decoración solar/flor de lis, lambrequines con borlas, galería anular de mimbre y brasero de fuego; sin quemadores de gas modernos ni multitudes.',
    artDirectorNote:
      'Logro sobresaliente de la Fase V1: el tramado vectorial y la iluminación cilíndrica igualan en presencia al bloque raster.',
  },
  revolucion_francesa: {
    sizeKb: 721.0,
    batch: 'Lote R3',
    status136px: 'Aprobada',
    note136px:
      'Llave forjada de la Bastilla en diagonal sobre madera cálida ofrece una silueta rotunda e inmediata a 136 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Llave histórica de hierro forjado inspirada en el ejemplar conservado en Mount Vernon junto a grabado discreto de las torres medievales, evitando violencia y anacronismos.',
    artDirectorNote:
      'Solución simbólica madura bajo el principio de objeto protagonista.',
  },
  vacuna_jenner: {
    sizeKb: 502.8,
    batch: 'Lote R1.1',
    status136px: 'Aprobada',
    note136px:
      'Estuche médico abierto, frascos de vidrio y lanceta sobre tela limpia destacan con contraste elevado a escala real.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Instrumental médico de inoculación de finales del s. XVIII (lanceta, viales cerrados, estuche de madera) sin jeringas hipodérmicas anacrónicas.',
    artDirectorNote:
      'Transformación R1.1 de referencia que consolidó el giro hacia bodegón científico protagonista.',
  },
  piedra_rosetta: {
    sizeKb: 573.9,
    batch: 'Lote R1',
    status136px: 'Aprobada',
    note136px:
      'Estela oscura diagonal y sus tres bandas horizontales de escritura grabada se reconocen al instante a 136×102 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Bloque de granodiorita fracturado con tres franjas epigráficas diferenciadas (jeroglífica, demótica y griega uncial) sin texto latino intruso.',
    artDirectorNote:
      'Pieza pilar de Biblia 2.3 por su textura pétrea contenida y jerarquía de objeto.',
  },
  pila_volta: {
    sizeKb: 601.0,
    batch: 'Lote R2',
    status136px: 'Aprobada',
    note136px:
      'Columna alterna de discos de cobre, zinc y paño entre varillas de madera se lee con máxima limpieza a 136 px.',
    historicalHighlight: true,
    historicalStatus: 'Verificada',
    historicalNote:
      'Auditado (§6): pila voltaica protagonista en columna vertical con discos metálicos alternos, separadores húmedos, varillas guía y conexión simple de laboratorio del s. XIX; sin chispas exageradas ni baterías modernas.',
    artDirectorNote:
      'Reemplazo R2 decisivo que depuró el ruido escénico anterior en favor del aparato real.',
  },
  locomotora_stephenson: {
    sizeKb: 814.9,
    batch: 'Lote R5 (Reserva)',
    status136px: 'Aprobada',
    note136px:
      'Caldera amarilla, chimenea alta, ruedas motrices delanteras y ténder trasero mantienen lectura silueteada sobresaliente a 136 px.',
    historicalHighlight: true,
    historicalStatus: 'Verificada',
    historicalNote:
      'Auditado (§6): corrección mecánica verificada en R5 con disposición auténtica 0-2-2 (un eje motor delantero con grandes ruedas y eje portador trasero no acoplado bajo el hogar), separada del ténder independiente de cuatro ruedas con tonel de agua.',
    artDirectorNote:
      'Ejemplo de cómo la revisión crítica de ingeniería mecánica eleva el rigor sin perder atractivo editorial.',
  },
  origen_especies: {
    sizeKb: 211.4,
    batch: 'Lote R3',
    status136px: 'Aprobada con observación',
    note136px:
      'Volumen encuadernado en tela verde victoriana con nervios dorados resulta inconfundible a 136 px; el título dorado vectorial en perspectiva se suaviza ligeramente en miniatura sin empastar.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Primera edición victoriana de John Murray en tela verde oscura y estampación dorada con tipografía vectorial controlada sin fecha.',
    artDirectorNote:
      'Gran cohesión con Don Quijote y Principia Mathematica; peso muy optimizado (211.4 KB).',
  },
  tabla_periodica: {
    sizeKb: 788.4,
    batch: 'Lote P0.1 (Protegida)',
    status136px: 'Aprobada con observación',
    note136px:
      'Retrato de Mendeléyev y mesa con fichas se leen bien a 136 px, aunque las casillas del mural de fondo y las fichas pequeñas pierden definición individual en miniatura.',
    historicalStatus: 'Licencia editorial asumible',
    historicalNote:
      'Estudio decimonónico de San Petersburgo con fichas sin texto corrupto; el mural trasero adopta una silueta cercana a la tabla larga moderna frente al borrador vertical temprano, licencia visual asumible por reconocimiento inmediato.',
    artDirectorNote:
      'Lámina protegida de fase P0.1 con buena paleta y atmósfera; se documenta con honestidad su mayor densidad escénica.',
  },
  telefono_bell: {
    sizeKb: 693.5,
    batch: 'Lote R3',
    status136px: 'Aprobada',
    note136px:
      'Boquilla cónica, bobina de cobre y base de madera sobre mesa clara destacan de forma inmediata a 136×102 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Basado en el prototipo experimental del Smithsonian (NMAH 689864): base biselada, bobina única de cobre, diafragma metálico, boquilla cónica y bornes de latón.',
    artDirectorNote:
      'Uno de los mejores objetos protagonistas de todo el bloque de inventos.',
  },
  bombilla_edison: {
    sizeKb: 529.4,
    batch: 'Lote R1',
    status136px: 'Aprobada',
    note136px:
      'Bulbo de vidrio soplado con filamento incandescente cálido sobre fondo oscuro logra una de las mejores lecturas a 136 px del mazo.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Lámpara incandescente temprana de laboratorio con filamento en horquilla, soporte de madera/latón y bornes de ensayo.',
    artDirectorNote:
      'Referencia clave de iluminación focal dentro de la Biblia Artística 2.3.',
  },
  torre_eiffel: {
    sizeKb: 875.6,
    batch: 'Piloto v2.0 (Protegida)',
    status136px: 'Aprobada',
    note136px:
      'Celosía de hierro rojo veneciano y arcos inferiores reconocibles al instante a 136 px, aunque la cúspide queda recortada en el borde superior original.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Coloración rojo veneciano auténtica de la Exposición Universal de París y vestimenta Belle Époque fiel a la época.',
    artDirectorNote:
      'Lámina piloto protegida con dibujo sobresaliente; conserva pequeñas figuras paseantes y recorte superior documentado en auditoría.',
    hasAuthorizedHumanPresence: true,
  },
  cine_lumiere: {
    sizeKb: 419.6,
    batch: 'Lote R5',
    status136px: 'Aprobada',
    note136px:
      'Caja compacta de caoba y latón del cinematógrafo con haz cálido proyectado sobre pantalla azul Prusia lee de forma sobresaliente a 136×102 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Cinematógrafo Lumière compacto de sobremesa con manivela manual, bobina superior de época y único haz óptico proyectando una silueta monocroma ferroviaria sin público.',
    artDirectorNote:
      'Cierre impecable del bloque de Arte y Cultura tras el ajuste óptico y mecánico de R5.',
  },
  rayos_x: {
    sizeKb: 528.6,
    batch: 'Lote R1',
    status136px: 'Aprobada',
    note136px:
      'Tubo Crookes sobre soporte, bobina Ruhmkorff y pantalla fluorescente iluminada mantienen jerarquía nítida a 136 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Instrumental de física de laboratorio de Würzburg (tubo de descarga, bobina de inducción y pantalla fluorescente) sin pictogramas anatómicos simplistas.',
    artDirectorNote:
      'Referencia maestra de la fase R1 en iluminación controlada y fidelidad instrumental.',
  },
  vuelo_wright: {
    sizeKb: 605.6,
    batch: 'Lote R4',
    status136px: 'Aprobada',
    note136px:
      'Silueta del biplano canard crema sobre dunas de Kitty Hawk con sombra proyectada resulta muy limpia a 136 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Wright Flyer con doble elevador delantero canard, doble timón trasero, doble hélice propulsora y patines de madera sin tren de ruedas.',
    artDirectorNote:
      'Gran rigor aeronáutico combinado con economía de línea propia del cómic clásico.',
  },
  teoria_relatividad: {
    sizeKb: 39.4,
    batch: 'Fase V1 (SVG editorial)',
    status136px: 'Aprobada con observación',
    note136px:
      'Estructura dual de paneles (REPOSO vertical vs. MOVIMIENTO diagonal en bermellón) y ecuación superior leen con claridad a 136 px; los subíndices algebraicos y cotas geométricas finas se leen al completo en inspección ampliada.',
    historicalHighlight: true,
    historicalStatus: 'Verificada',
    historicalNote:
      'Auditado (§6): lámina científica fiel a la relatividad especial — reloj de luz comparando trayectoria vertical en reposo (tiempo propio Δτ) frente a trayectoria diagonal alargada a velocidad constante c (tiempo dilatado Δt = γ Δτ), sin mezclar mallas gravitacionales de relatividad general.',
    artDirectorNote:
      'SVG vectorial ultraligero (39.4 KB) que resuelve un hito teórico abstracto sin recurrir a clichés ni distorsiones.',
  },
  canal_panama: {
    sizeKb: 783.0,
    batch: 'Lote R5',
    status136px: 'Aprobada con observación',
    note136px:
      'Escalón de esclusas, compuertas de acero y desnivel del agua azul Prusia leen muy bien a 136 px; los remaches y el vapor SS Ancón en segundo plano actúan como microdetalle fino visible en mesa y zoom.',
    historicalHighlight: true,
    historicalStatus: 'Verificada',
    historicalNote:
      'Auditado (§6): esclusas originales de hormigón con rampas de tracción, compuertas de acero remachado, dos niveles hídricos claramente diferenciados y el vapor histórico SS Ancón como referencia de escala; sin portacontenedores ni grúas modernas.',
    artDirectorNote:
      'Ingeniería civil dibujada con perspectiva aérea rigurosa y coherencia total con R4/R5.',
  },
  penicilina: {
    sizeKb: 793.7,
    batch: 'Piloto v2.0 (Protegida)',
    status136px: 'Aprobada',
    note136px:
      'Microscopio de latón y placa de Petri con halo de inhibición destacan bien en ComicCard gracias al encuadre scale-[1.09] que relega el cuaderno lateral del archivo piloto.',
    historicalStatus: 'Licencia editorial asumible',
    historicalNote:
      'Microscopio óptico de laboratorio y cultivo bacteriano con halo claro alrededor del moho Penicillium; el activo piloto original conserva un cuaderno periférico con caligrafía decorativa no legible, minimizado por el encuadre de carta y protegido bajo congelación 3.0.',
    artDirectorNote:
      'Lámina piloto v2.0 protegida; se mantiene congelada documentando con transparencia su micro-recorte CSS.',
    hasPilotCropScale: true,
  },
  guernica_picasso: {
    sizeKb: 627.2,
    batch: 'Lote R2',
    status136px: 'Aprobada',
    note136px:
      'Gran lienzo monocromo en estudio parisino y figura discreta de Picasso de espaldas presentan excelente contraste a 136 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Estudio parisino de gran formato con lienzo monocromo en grises/cremas y presencia única y discreta del pintor autorizada explícitamente en fase R2.',
    artDirectorNote:
      'Equilibrio notable entre el protagonismo del lienzo (>75 %) y la figura secundaria autorizada.',
    hasAuthorizedHumanPresence: true,
  },
  estructura_adn: {
    sizeKb: 551.5,
    batch: 'Lote R2',
    status136px: 'Aprobada',
    note136px:
      'Modelo tridimensional de doble hélice sobre soporte vertical en tonos ocre/azul Prusia/bermellón se lee de inmediato a 136×102 px.',
    historicalHighlight: true,
    historicalStatus: 'Verificada',
    historicalNote:
      'Auditado (§6): modelo molecular físico sobre soporte de laboratorio de mediados del s. XX con doble hélice dextrogira coherente, surcos diferenciados y pares de bases en paleta editorial, sin neones futuristas ni clichés digitales.',
    artDirectorNote:
      'Referencia científica limpia y escultórica de la fase R2.',
  },
  sputnik_1: {
    sizeKb: 431.3,
    batch: 'Lote P0.2 (Protegida)',
    status136px: 'Aprobada',
    note136px:
      'Esfera metálica con cuatro antenas barridas y ondas concéntricas sobre cielo azul nocturno ofrece lectura inmediata a 136 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Satélite Sputnik 1 con exactamente cuatro antenas largas inclinadas hacia atrás y vector lanzador R-7 en segundo plano, sin texto cirílico corrupto.',
    artDirectorNote:
      'Lámina protegida P0.2 muy eficaz en mesa; azul nocturno ligeramente más frío que el resto del mazo, dentro de tolerancia.',
  },
  apolo_11: {
    sizeKb: 703.6,
    batch: 'Piloto v2.0 (Protegida)',
    status136px: 'Aprobada',
    note136px:
      'Módulo lunar dorado, superficie gris lunar y Tierra azul al fondo se leen muy bien a 136 px; scale-[1.10] elimina limpiamente el margen blanco piloto en juego.',
    historicalStatus: 'Licencia editorial asumible',
    historicalNote:
      'Módulo lunar con revestimiento térmico dorado y Tierra visible desde la superficie; el cielo muestra estrellas en pleno día lunar, licencia clásica de álbum Ligne Claire protegida desde el piloto v2.0.',
    artDirectorNote:
      'Lámina piloto protegida con gran carisma de cómic clásico; micro-recorte CSS documentado.',
    hasPilotCropScale: true,
  },
  arpanet_mensaje: {
    sizeKb: 361.4,
    batch: 'Lote R1.1',
    status136px: 'Aprobada',
    note136px:
      'Teletipo histórico, armario IMP y línea de transmisión sobre mesa sobria ofrecen excelente limpieza visual a 136 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Equipo de telecomunicaciones universitarias de finales de los años sesenta (teletipo electromecánico y hardware IMP) sin pantallas planas ni interfaz moderna.',
    artDirectorNote:
      'Lámina clave de R1.1 que elevó la coherencia del bloque tecnológico moderno.',
  },
  world_wide_web: {
    sizeKb: 258.4,
    batch: 'Lote R2',
    status136px: 'Aprobada',
    note136px:
      'Estación NeXT negra y pantalla con ventana vectorial limpia de WorldWideWeb ofrecen alto contraste y lectura firme a 136×102 px.',
    historicalStatus: 'Verificada',
    historicalNote:
      'Estación NeXT Cube y monitor monocromo del CERN con ventana tipográfica vectorial real de hipertexto («WorldWideWeb») sin fechas ni navegadores modernos.',
    artDirectorNote:
      'Cierre impecable de la serie tecnológica y referente de integración tipográfica controlada.',
  },
};

export const FINAL_AUDIT_30_CARDS: FinalAudit30Card[] = VISUAL_AUDIT_CARDS.map((card, index) => {
  const meta = CARD_30_META[card.id];
  const isSvg = card.resourceType === 'svg';
  return {
    order: index + 1,
    id: card.id,
    title: card.title,
    category: card.category,
    description: card.description,
    assetUrl: card.assetUrl,
    fileId: card.fileId,
    resourceType: card.resourceType,
    formatLabel: isSvg ? 'SVG' : 'JPG',
    dimensions: isSvg ? '1200 × 896 u. (viewBox)' : '1200 × 896 px',
    sizeKb: meta?.sizeKb ?? 0,
    batch: meta?.batch ?? 'Verificada',
    status136px: meta?.status136px ?? 'Aprobada',
    note136px: meta?.note136px ?? 'Legible a 136 × 102 px.',
    historicalHighlight: Boolean(meta?.historicalHighlight),
    historicalStatus: meta?.historicalStatus ?? 'Verificada',
    historicalNote: meta?.historicalNote ?? card.critique,
    artDirectorNote: meta?.artDirectorNote ?? card.critique,
    hasPilotCropScale: Boolean(meta?.hasPilotCropScale),
    hasAuthorizedHumanPresence: Boolean(meta?.hasAuthorizedHumanPresence),
    // Strictly synthetic QA sequence (1010..1360) with zero overlap with real historical years
    syntheticQaYear: 1010 + index * 10,
  };
});

export interface ArtBible23StandardItem {
  number: number;
  title: string;
  status: 'Vigente y verificada' | 'Consolidada en 3.0';
  specification: string;
  evidence: string;
}

export const ART_BIBLE_23_OFFICIAL_STANDARD: ArtBible23StandardItem[] = [
  {
    number: 1,
    title: 'Identidad artística oficial',
    status: 'Vigente y verificada',
    specification:
      'Ligne Claire editorial europea aplicada a divulgación histórica de mesa: tinta sepia/carbón constante, colores planos modulados con sobriedad y estética de álbum impreso.',
    evidence: '36/36 cartas alineadas (33 JPG + 3 SVG V1).',
  },
  {
    number: 2,
    title: 'Principio de objeto protagonista',
    status: 'Vigente y verificada',
    specification:
      'El artefacto, documento, monumento o fenómeno histórico ocupa el 70–85 % del área útil de la ilustración como foco inequívoco.',
    evidence: 'Aplicado de forma estricta en R1–R5 y V1; armonizado con las láminas piloto protegidas.',
  },
  {
    number: 3,
    title: 'Reglas sobre personajes humanos',
    status: 'Vigente y verificada',
    specification:
      'Cero personajes humanos por defecto para evitar caricaturas, errores anatómicos y ruido a 136 px. Excepciones exclusivamente protegidas/autorizadas.',
    evidence:
      '32/36 cartas sin personajes; 4 excepciones documentadas (imprenta_gutenberg, gioconda, torre_eiffel del piloto v2.0 y figura discreta autorizada en guernica_picasso R2).',
  },
  {
    number: 4,
    title: 'Reglas de composición y proporción',
    status: 'Vigente y verificada',
    specification:
      'Formato horizontal estricto 4:3 (1200 × 896 px en JPG y viewBox="0 0 1200 896" en SVG), sangrado completo sin marcos internos ni bordes blancos.',
    evidence:
      '36/36 recursos verificados exactamente en 1200×896 (3 pilotos tempranos compensan un fino margen con scale-[1.09..1.10] en ComicArtwork.tsx).',
  },
  {
    number: 5,
    title: 'Paleta editorial oficial',
    status: 'Vigente y verificada',
    specification:
      'Papel crema cálido (#F5ECD7 / #FDF8EC), tinta sepia (#1B1815 / #241D18), azul Prusia (#1E3A5F), bermellón editorial (#C84630), ocre dorado (#D99B26 / #E9BE5B) y verde salvia (#3E6B5C).',
    evidence: 'Coherencia cromática verificada tanto en los 33 raster como en los 3 SVG V1.',
  },
  {
    number: 6,
    title: 'Contornos, volumen y sombreado',
    status: 'Vigente y verificada',
    specification:
      'Contorno exterior firme con jerarquía de grosores internos, sombras planas o tramadas editoriales y cero gradientes plásticos 3D ni desenfoques fotográficos.',
    evidence: 'Verificado en todas las producciones R1–R5 y en el trazado Bézier/tramado de V1.',
  },
  {
    number: 7,
    title: 'Prohibiciones técnicas y estéticas',
    status: 'Vigente y verificada',
    specification:
      'Prohibido texto basura IA, fechas históricas visibles, marcos decorativos, logotipos, estética clipart/icono plano, neones modernos y anacronismos.',
    evidence: '0 fechas filtradas, 0 raster incrustado en SVG, 0 clipart en el catálogo activo.',
  },
  {
    number: 8,
    title: 'Tratamiento de tipografía vectorial controlada',
    status: 'Consolidada en 3.0',
    specification:
      'Cuando un objeto exige texto histórico real (portadas de libros, monitor NeXT, cartografía o ecuaciones), se aplica únicamente tipografía vectorial controlada en perspectiva y estrictamente sin fechas.',
    evidence:
      'Verificado en don_quijote, origen_especies, principia_newton, world_wide_web, primera_vuelta_mundo y teoria_relatividad.',
  },
  {
    number: 9,
    title: 'Criterios para raster frente a SVG editorial',
    status: 'Consolidada en 3.0',
    specification:
      'JPG raster (1200×896) para objetos físicos, arquitectura y escenas con riqueza material; SVG editorial nativo (viewBox 1200×896, cero <image>/Base64) reservado a piezas de precisión cartográfica, grabado textil simétrico y lámina científica matemática.',
    evidence: '33 JPG + 3 SVG editoriales (primera_vuelta_mundo, globo_montgolfier, teoria_relatividad).',
  },
  {
    number: 10,
    title: 'Estándar de legibilidad a 136 × 102 px',
    status: 'Consolidada en 3.0',
    specification:
      'Toda carta debe identificarse sin esfuerzo en la mano real del jugador (136 × 102 px) mediante silueta dominante, contraste figura-fondo y jerarquía de masa.',
    evidence: '29 Aprobadas + 7 Aprobadas con observación menor + 0 Incidencias objetivas.',
  },
  {
    number: 11,
    title: 'Lista de verificación de aprobación artística',
    status: 'Vigente y verificada',
    specification:
      'Control obligatorio de 7 puertas: fidelidad histórica, objeto protagonista, paleta 2.3, lectura a 136 px, ausencia de fechas, proporción 4:3 a sangre y convivencia con referencias maestras.',
    evidence: '36/36 cartas superan las 7 puertas sin bloqueos.',
  },
  {
    number: 12,
    title: 'Referencias maestras de la colección',
    status: 'Vigente y verificada',
    specification:
      'Núcleo rector compuesto por imprenta_gutenberg, gioconda, don_quijote, rayos_x, piedra_rosetta, vacuna_jenner, arpanet_mensaje, pila_volta, world_wide_web, principia_newton, canal_panama y globo_montgolfier (V1).',
    evidence: 'Disponibles en comparador ampliado dentro de esta pestaña y en MODO CAPTURA Vista 7.',
  },
  {
    number: 13,
    title: 'Reglas de protección y congelación de activos',
    status: 'Consolidada en 3.0',
    specification:
      'Los 36 archivos activos quedan congelados con huella SHA-256 verificada; prohibido regenerar, filtrar, recortar los originales o sobrescribir sin autorización explícita de nueva fase.',
    evidence: '36/36 hashes SHA-256 sin alteraciones (0 bytes modificados).',
  },
  {
    number: 14,
    title: 'Historial de evolución mantenido sin mezclar normas obsoletas',
    status: 'Consolidada en 3.0',
    specification:
      'La Biblia Artística 2.3 consolidada en 3.0 rige como única norma vigente; las pestañas P0, R2, Triaje SVG 18, R3, R4, R5 y V1 se preservan íntegramente como archivo histórico de auditoría.',
    evidence: 'Todas las pestañas históricas permanecen intactas y accesibles en /visual-audit.',
  },
];

export interface UiAuditCheckItem {
  screen: string;
  desktopStatus: 'Aprobada' | 'Aprobada con observación';
  mobileStatus: 'Aprobada' | 'Aprobada con observación';
  notes: string;
}

export const UI_INTEGRATION_AUDIT_30: UiAuditCheckItem[] = [
  {
    screen: 'Portada / Menú inicial / Crear sala / Unirse',
    desktopStatus: 'Aprobada',
    mobileStatus: 'Aprobada',
    notes:
      'Tarjetas de muestra con relación 4:3 intacta y cero fechas visibles. Corregida en 3.0 una etiqueta de categoría obsoleta en la tarjeta piloto de portada (piramide_guiza: alineada a Arte y Cultura).',
  },
  {
    screen: 'Lobby de espera y selección de avatar',
    desktopStatus: 'Aprobada',
    mobileStatus: 'Aprobada',
    notes:
      'Avatares Ligne Claire consistentes con la paleta editorial; jerarquía tipográfica clara y código de sala accesible en PC y móvil.',
  },
  {
    screen: 'Mesa de juego, mano del jugador y rivales',
    desktopStatus: 'Aprobada',
    mobileStatus: 'Aprobada',
    notes:
      'Perspectiva de mesa en primera persona, mano interactiva con ComicCard en aspect-[4/3] sin deformaciones, reversos de rivales limpios y cero filtraciones de año.',
  },
  {
    screen: 'Línea temporal, volteo y fecha revelada',
    desktopStatus: 'Aprobada',
    mobileStatus: 'Aprobada',
    notes:
      'Doble guarda estricta en ComicCard (revealed && typeof card.year === "number"); fechas reales únicamente cuando el servidor confirma la jugada.',
  },
  {
    screen: 'Pantallas de victoria y derrota',
    desktopStatus: 'Aprobada',
    mobileStatus: 'Aprobada',
    notes:
      'Estética editorial consistente, resumen de rondas y desempate legibles sin desbordes ni elementos bloqueados en móvil.',
  },
];

export const ART_DIRECTOR_VERDICT_30 = {
  role: 'DIRECTOR ARTÍSTICO',
  decision: 'APROBADO CON OBSERVACIONES',
  summary:
    'La colección de 36 cartas alcanza por primera vez una unidad editorial madura y publicable: los 33 raster JPG y los 3 SVG editoriales V1 hablan un mismo lenguaje Ligne Claire de objeto protagonista, sin pictogramas heredados ni saltos estridentes sobre la mesa.',
  strengths: [
    'Cohesión sobresaliente de paleta (crema, tinta sepia, azul Prusia, bermellón, ocre y verde salvia) y peso de línea entre los lotes R1–R5 y los tres SVG nativos V1.',
    'Lectura inmediata en mesa real (136 × 102 px): 29 cartas Aprobadas sin matices y 7 Aprobadas con observación menor por microdetalle tipográfico/cartográfico; 0 incidencias objetivas.',
    'Rigor histórico verificado en los 9 casos críticos (§6), incluyendo el doble trazado de primera_vuelta_mundo, la disposición 0-2-2 de locomotora_stephenson, el condensador separado de Watt y el reloj de luz de relatividad especial.',
  ],
  observations: [
    '3 cartas fundacionales del piloto v2.0 (piramide_guiza, penicilina, apolo_11) dependen de un ligero scale-[1.09..1.10] en ComicArtwork.tsx para ocultar un fino margen blanco heredado; en carta real se ven limpias, pero la observación debe constar.',
    '4 cartas protegidas/autorizadas conservan figuras humanas (imprenta_gutenberg, gioconda, torre_eiffel y la figura discreta de Picasso en guernica_picasso) frente a las 32 cartas estrictamente sin personajes.',
    '7 láminas con tipografía/cartografía o microescala (tabla_periodica, primera_vuelta_mundo, teoria_relatividad, don_quijote, principia_newton, origen_especies, canal_panama) suavizan detalles diminutos a 136 px, manteniendo intacta su silueta principal.',
  ],
};

export const ENGINEER_VERDICT_30 = {
  role: 'INGENIERO',
  decision: 'APROBADO CON OBSERVACIONES',
  summary:
    'Integridad técnica confirmada al 100 %: 36 IDs únicos alineados entre catálogo de servidor y cliente, 33 JPG exactamente en 1200×896 px, 3 SVG nativos con viewBox="0 0 1200 896" sin raster ni fechas, congelación SHA-256 intacta y cero fugas de auditoría en producción.',
  strengths: [
    'Cero inconsistencias de inventario: 36 cartas en server/data/historicalCards.ts, 36 entradas en visualAuditData.ts y 36 rutas de arte activas respondiendo HTTP 200.',
    'Protección total de fechas ocultas verificada en cliente, SVG y módulos QA (uso exclusivo de años sintéticos en maquetas de mesa).',
    'Corregida una desalineación menor de metadatos no artísticos detectada en portada (piramide_guiza figuraba como Hitos en el showcase inicial y quedó alineada a su categoría canónica Arte y Cultura).',
    'Compilación Vite, verificación TypeScript y pruebas automatizadas (8/8) verdes; dist/ completamente libre de módulos de src/audit/.',
  ],
  observations: [
    'Peso acumulado de los 33 JPG: 19.84 MB (media 615.8 KB; 6 archivos superan 800 KB, liderados por machu_picchu con 933.3 KB). Mitigado con loading="lazy" y decoding="async"; se recomienda evaluar compresión WebP/AVIF en una futura fase técnica autorizada sin tocar composición.',
    'Entorno sin repositorio Git inicializado (NO_GIT): no es posible crear etiqueta Git real desde este contenedor; el cierre queda documentado con huella SHA-256 verificada.',
    'Entorno sin navegador gráfico headless (Chromium/Chrome): las 7 vistas limpias de MODO CAPTURA están implementadas y listas en /visual-audit para captura manual inmediata, sin archivos PNG exportados automáticamente a disco.',
  ],
};

export const COLLECTION_30_STATS = {
  totalCards: FINAL_AUDIT_30_CARDS.length,
  rasterCount: FINAL_AUDIT_30_CARDS.filter((c) => c.resourceType === 'raster').length,
  svgCount: FINAL_AUDIT_30_CARDS.filter((c) => c.resourceType === 'svg').length,
  approved136Count: FINAL_AUDIT_30_CARDS.filter((c) => c.status136px === 'Aprobada').length,
  observed136Count: FINAL_AUDIT_30_CARDS.filter((c) => c.status136px === 'Aprobada con observación')
    .length,
  incident136Count: FINAL_AUDIT_30_CARDS.filter((c) => c.status136px === 'Incidencia objetiva')
    .length,
  totalRasterMb: Number(
    (
      FINAL_AUDIT_30_CARDS.filter((c) => c.resourceType === 'raster').reduce(
        (acc, c) => acc + c.sizeKb,
        0
      ) / 1024
    ).toFixed(2)
  ),
  totalSvgKb: Number(
    FINAL_AUDIT_30_CARDS.filter((c) => c.resourceType === 'svg')
      .reduce((acc, c) => acc + c.sizeKb, 0)
      .toFixed(1)
  ),
  avgRasterKb: Number(
    (
      FINAL_AUDIT_30_CARDS.filter((c) => c.resourceType === 'raster').reduce(
        (acc, c) => acc + c.sizeKb,
        0
      ) /
      Math.max(1, FINAL_AUDIT_30_CARDS.filter((c) => c.resourceType === 'raster').length)
    ).toFixed(1)
  ),
};

export const SVG_VS_RASTER_MASTERS: { svgId: string; rasterId: string; rationale: string }[] = [
  {
    svgId: 'primera_vuelta_mundo',
    rasterId: 'don_quijote',
    rationale:
      'Comparación de tratamiento de pergamino, tinta sepia, paleta bermellón/azul Prusia y microdetalle editorial.',
  },
  {
    svgId: 'globo_montgolfier',
    rasterId: 'imprenta_gutenberg',
    rationale:
      'Comparación de volumen Ligne Claire, contornos jerárquicos, tramado y presencia icónica de objeto protagonista.',
  },
  {
    svgId: 'teoria_relatividad',
    rasterId: 'world_wide_web',
    rationale:
      'Comparación de precisión geométrica, tipografía vectorial controlada y claridad científica sin texto IA.',
  },
];
