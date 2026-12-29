import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  DEMO_UNIVERSAL_HISTORY_PACK,
  getMasterDeckCards,
  type HistoricalCardRecord,
} from '../server/data/historicalCards.ts';
import {
  EDITION_CATALOG_INFO,
  getDeckCardsForEdition,
} from '../server/data/catalogRegistry.ts';
import { formatHistoricalYear } from '../shared/types.ts';
import {
  addPlayerToRoom,
  createRoomState,
  playCard,
  setPlayerReady,
  startGame,
} from '../server/engine/gameEngine.ts';

const ARTIFACT_ROOT = path.resolve(
  '.aistudio/artifacts/brain/1d9bc257-c4d3-43dd-b154-4230fa3498ac'
);
const MANIFEST_35_PATH = path.join(
  ARTIFACT_ROOT,
  'classic_expansion_35/cronocomic_classic_expansion_35_manifest.json'
);
const GLOBAL_33_MANIFEST_PATH = path.join(
  ARTIFACT_ROOT,
  'classic_expansion_remaining_25_staging/global_33/reports/manifest_classic_expansion_33_global.json'
);
const COMIC_ARTWORK_TSX_PATH = path.resolve('src/components/ComicArtwork.tsx');
const ASSETS_IMAGES_DIR = path.resolve('src/assets/images');
const PUBLIC_SVG_DIR = path.resolve('public/assets/cards');

interface Manifest35Candidate {
  candidateNumber: number;
  id: string;
  illustrationId: string;
  title: string;
  description: string;
  category: string;
  year: number;
  dateApproximate: boolean;
  dateCertainty: string;
  dateRange?: string | null;
  source: string;
  sourceUrl: string;
  primaryReference?: string;
  historicalQualification: string;
  referenceYearRationale: string;
  approvalStatus: string;
}

interface Global33InventoryItem {
  candidateNumber: number;
  id: string;
  year: number;
  displayTitle: string;
  v110Batch: string;
  masterAbsoluteArtifactPath: string;
  masterBytes: number;
  masterSha256: string;
}

const manifest35 = JSON.parse(fs.readFileSync(MANIFEST_35_PATH, 'utf8')) as {
  candidates: Manifest35Candidate[];
};
const approved33 = manifest35.candidates.filter(
  (c) => c.approvalStatus !== 'chronology_pending'
);
const excluded2 = manifest35.candidates.filter(
  (c) => c.approvalStatus === 'chronology_pending'
);
const global33 = JSON.parse(fs.readFileSync(GLOBAL_33_MANIFEST_PATH, 'utf8')) as {
  inventory33Cards: Global33InventoryItem[];
};

test('Integración Clásico 4.0 Expansión 33: total exacto de 105 cartas (72 originales intactas + 33 nuevas), sin duplicados y con #1/#2 excluidas', () => {
  const master = getMasterDeckCards();
  const packCards = DEMO_UNIVERSAL_HISTORY_PACK.cards;
  const classicFromRegistry = getDeckCardsForEdition('classic');

  assert.equal(master.length, 105);
  assert.equal(packCards.length, 105);
  assert.equal(classicFromRegistry.length, 105);
  assert.equal(EDITION_CATALOG_INFO.classic.totalCards, 105);

  // Unicidad total de IDs, títulos e illustrationId en las 105 cartas
  const idSet = new Set(master.map((c) => c.id));
  const titleSet = new Set(master.map((c) => c.title.trim().toLowerCase()));
  const illSet = new Set(master.map((c) => c.illustrationId));
  assert.equal(idSet.size, 105, 'Todos los IDs del catálogo Clásico deben ser únicos');
  assert.equal(titleSet.size, 105, 'Todos los títulos del catálogo Clásico deben ser únicos');
  assert.equal(illSet.size, 105, 'Todos los illustrationId del catálogo Clásico deben ser únicos');

  // Preservación de las 72 cartas originales en posiciones 0..71
  const original72 = master.slice(0, 72);
  assert.equal(original72[0].id, 'piramide_guiza');
  assert.equal(original72[35].id, 'world_wide_web');
  assert.equal(original72[36].id, 'vidrio_soplado');
  assert.equal(original72[71].id, 'gran_muralla_qin');

  // Exclusión estricta de candidatas #1 y #2 (chronology_pending)
  assert.equal(excluded2.length, 2);
  assert.equal(idSet.has('huellas_laetoli'), false, '#1 huellas_laetoli debe seguir excluida');
  assert.equal(
    idSet.has('homo_sapiens_jebel_irhoud'),
    false,
    '#2 homo_sapiens_jebel_irhoud debe seguir excluida'
  );

  // Verificación campo a campo de las 33 cartas nuevas contra el manifiesto definitivo Lote 1.1
  assert.equal(approved33.length, 33);
  const new33 = master.slice(72);
  assert.equal(new33.length, 33);

  const byId = new Map<string, HistoricalCardRecord>(new33.map((c) => [c.id, c]));
  for (const expected of approved33) {
    const actual = byId.get(expected.id);
    assert.ok(actual, `Falta la carta aprobada #${expected.candidateNumber} (${expected.id})`);
    assert.equal(actual.title, expected.title);
    assert.equal(actual.description, expected.description);
    assert.equal(actual.year, expected.year);
    assert.equal(Number.isInteger(actual.year), true);
    assert.equal(actual.dateApproximate, expected.dateApproximate);
    assert.equal(actual.dateCertainty, expected.dateCertainty);
    if (expected.dateRange) {
      assert.equal(actual.dateRange, expected.dateRange);
    }
    assert.equal(actual.category, expected.category);
    assert.equal(actual.illustrationId, expected.illustrationId);
    assert.equal(actual.source, expected.source);
    assert.equal(actual.sourceUrl, expected.sourceUrl);
    if (expected.primaryReference) {
      assert.equal(actual.primaryReference, expected.primaryReference);
    }
    assert.equal(actual.historicalQualification, expected.historicalQualification);
    assert.equal(actual.referenceYearRationale, expected.referenceYearRationale);
  }
});

test('Integración visual Clásico 105: las 33 ilustraciones nuevas coinciden byte a byte con los maestros aprobados en staging y las 105 rutas resuelven a archivos reales', () => {
  const artworkSource = fs.readFileSync(COMIC_ARTWORK_TSX_PATH, 'utf8');

  // Extraer entradas de RASTER_CARD_ART (illustrationId -> src)
  const rasterMap = new Map<string, string>();
  const entryRe =
    /^\s{2}([a-z0-9_]+):\s*\{\s*\n\s*src:\s*'([^']+)'/gm;
  let match: RegExpExecArray | null;
  while ((match = entryRe.exec(artworkSource)) !== null) {
    rasterMap.set(match[1], match[2]);
  }

  // Las 105 cartas deben resolver (102 JPG raster en src/assets/images + 3 SVG en public/assets/cards)
  const master = getMasterDeckCards();
  let rasterCount = 0;
  let svgCount = 0;
  for (const card of master) {
    const rasterSrc = rasterMap.get(card.illustrationId);
    if (rasterSrc) {
      const diskPath = path.resolve(rasterSrc.replace(/^\//, ''));
      assert.ok(
        fs.existsSync(diskPath),
        `El recurso raster ${rasterSrc} para ${card.id} no existe en disco`
      );
      rasterCount++;
    } else {
      const svgPath = path.join(PUBLIC_SVG_DIR, `${card.illustrationId}.svg`);
      assert.ok(
        fs.existsSync(svgPath),
        `La carta ${card.id} no tiene ni recurso raster ni SVG en ${svgPath}`
      );
      svgCount++;
    }
  }
  assert.equal(rasterCount, 102, 'Debe haber exactamente 102 ilustraciones JPG (69 previas + 33 nuevas)');
  assert.equal(svgCount, 3, 'Las 3 ilustraciones SVG originales deben seguir intactas');

  // Verificación criptográfica SHA-256 exacta de las 33 ilustraciones nuevas vs staging
  assert.equal(global33.inventory33Cards.length, 33);
  for (const item of global33.inventory33Cards) {
    const expectedSrc = `/src/assets/images/c40_${item.id}.jpg`;
    assert.equal(
      rasterMap.get(item.id),
      expectedSrc,
      `ComicArtwork.tsx debe mapear ${item.id} a ${expectedSrc}`
    );
    const localAssetPath = path.join(ASSETS_IMAGES_DIR, `c40_${item.id}.jpg`);
    assert.ok(fs.existsSync(localAssetPath), `Falta activo copiado ${localAssetPath}`);
    const buf = fs.readFileSync(localAssetPath);
    assert.equal(buf.length, item.masterBytes, `Tamaño distinto en c40_${item.id}.jpg`);
    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(sha, item.masterSha256, `SHA-256 distinto en c40_${item.id}.jpg vs maestro aprobado`);
  }
});

test('Cronología a. C. / d. C. y motor de juego: formateo, orden y colocación correcta/incorrecta con cartas de la Expansión 33', () => {
  const master = getMasterDeckCards();
  const byId = new Map(master.map((c) => [c.id, c]));

  // Formateo oficial de años negativos (a. C.) y aproximados
  assert.equal(formatHistoricalYear(byId.get('pinturas_lascaux')!.year, true), 'c. 19500 a. C.');
  assert.equal(formatHistoricalYear(byId.get('ceramica_jomon')!.year, true), 'c. 14500 a. C.');
  assert.equal(formatHistoricalYear(byId.get('vino_neolitico_georgia')!.year, true), 'c. 6000 a. C.');
  assert.equal(formatHistoricalYear(byId.get('vehiculos_ruedas_mesopotamia')!.year, true), 'c. 3500 a. C.');
  assert.equal(formatHistoricalYear(byId.get('imperio_acadio_sargon')!.year, true), 'c. 2334 a. C.');
  assert.equal(formatHistoricalYear(byId.get('codigo_hammurabi')!.year, true), 'c. 1750 a. C.');
  assert.equal(formatHistoricalYear(byId.get('monedas_electro_lidia')!.year, true), 'c. 630 a. C.');
  assert.equal(formatHistoricalYear(byId.get('ciro_conquista_babilonia')!.year, false), '539 a. C.');
  assert.equal(formatHistoricalYear(byId.get('geoglifos_nasca')!.year, true), 'c. 500 a. C.');
  assert.equal(formatHistoricalYear(byId.get('batalla_maraton')!.year, false), '490 a. C.');
  assert.equal(formatHistoricalYear(byId.get('construccion_partenon')!.year, false), '447 a. C.');
  assert.equal(formatHistoricalYear(byId.get('muerte_socrates')!.year, false), '399 a. C.');
  assert.equal(formatHistoricalYear(byId.get('biblioteca_alejandria')!.year, true), 'c. 300 a. C.');
  assert.equal(formatHistoricalYear(byId.get('ejercito_terracota_qin')!.year, false), '246 a. C.');
  assert.equal(formatHistoricalYear(byId.get('cesar_cruza_rubicon')!.year, false), '49 a. C.');
  assert.equal(formatHistoricalYear(byId.get('piramide_sol_teotihuacan')!.year, true), 'c. 100');
  assert.equal(formatHistoricalYear(byId.get('apertura_muro_berlin')!.year, false), '1989');

  // Orden cronológico estricto en partida controlada mezclando a. C. profundo, a. C. clásico y d. C.
  const room = createRoomState(
    'EXP33T',
    { id: 'p1', nickname: 'Ana', avatarId: 'explorer', firebaseUid: null, sessionToken: 's1' },
    master
  );
  addPlayerToRoom(room, {
    id: 'p2',
    nickname: 'Luis',
    avatarId: 'scientist',
    firebaseUid: null,
    sessionToken: 's2',
  });
  setPlayerReady(room, 'p2', true);

  startGame(room, 'p1', 'exp33_start', () => 0.5);

  // Forzamos una semilla inicial conocida en la línea temporal: Código de Hammurabi (-1750)
  room.timeline = [byId.get('codigo_hammurabi')!];
  room.players[0].hand = [
    byId.get('pinturas_lascaux')!,         // -19500 (< -1750 -> índice 0 correcto)
    byId.get('caida_constantinopla')!,     // 1453 (> -1750 -> último índice correcto)
    byId.get('ciro_conquista_babilonia')!, // -539 (entre -1750 y 1453 -> índice correcto)
  ];
  room.players[1].hand = [
    byId.get('cesar_cruza_rubicon')!,      // -49
    byId.get('apertura_muro_berlin')!,     // 1989
  ];
  room.roundTurnOrder = ['p1', 'p2'];
  room.turnPointer = 0;

  // Turno 1 (p1): coloca pinturas_lascaux (-19500) ANTES de codigo_hammurabi (-1750) -> correcto
  const move1 = playCard(room, 'p1', 'pinturas_lascaux', 0, 'act_1', () => 0.5);
  assert.equal(move1.correct, true);
  assert.deepEqual(
    room.timeline.map((c) => c.year),
    [-19500, -1750]
  );

  // Turno 2 (p2): coloca cesar_cruza_rubicon (-49) ANTES de pinturas_lascaux (-19500) -> incorrecto
  const move2 = playCard(room, 'p2', 'cesar_cruza_rubicon', 0, 'act_2', () => 0.5);
  assert.equal(move2.correct, false);
  assert.deepEqual(
    room.timeline.map((c) => c.year),
    [-19500, -1750]
  );

  // Turno 3 (p1): coloca ciro_conquista_babilonia (-539) DESPUÉS de -1750 -> correcto
  const move3 = playCard(room, 'p1', 'ciro_conquista_babilonia', 2, 'act_3', () => 0.5);
  assert.equal(move3.correct, true);
  assert.deepEqual(
    room.timeline.map((c) => c.year),
    [-19500, -1750, -539]
  );
});

test('Aislamiento de edición: CRONOCOMIC MANGA permanece intacto (152 cartas, 0 cartas Clásico mezcladas)', () => {
  const mangaCards = getDeckCardsForEdition('manga');
  assert.equal(EDITION_CATALOG_INFO.manga.totalCards, 152);
  assert.equal(mangaCards.length, 152);

  const classicNewIds = new Set(approved33.map((c) => c.id));
  for (const m of mangaCards) {
    assert.equal(classicNewIds.has(m.id), false, `Carta Clásico ${m.id} filtrada en Manga`);
  }
});
