import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { WebSocket } from 'ws';
import { fetchWsTicket, sendAuthRoomWithTicket } from './helpers/wsTicketHelper.ts';
import {
  formatHistoricalYear,
  type RoomPublicState,
  type ServerWSMessage,
  type SessionCredentials,
} from '../shared/types.ts';
import { getMasterDeckCards } from '../server/data/historicalCards.ts';
import {
  getMangaDeckCards,
  MANGA_CATALOG_CHANGELOGS,
  MANGA_EXCLUDED_FRANCHISES,
  MANGA_GREGORIAN_PACK,
  MANGA_V1_1_CHANGELOG,
  MANGA_V1_2_CHANGELOG,
} from '../server/data/mangaCards.ts';
import { getDeckCardsForEdition } from '../server/data/catalogRegistry.ts';
import {
  addPlayerToRoom,
  createRoomState,
  MATCH_DECK_SIZE,
  playCard,
  resetRoomForRematch,
  sanitizeRoomForClient,
  setPlayerReady,
  startGame,
  validateChronologicalPlacement,
} from '../server/engine/gameEngine.ts';
import { createGameServer } from '../server.ts';
import { RoomManager } from '../server/roomManager.ts';

const FORBIDDEN_MANGA_HIDDEN_FIELDS = [
  'year',
  'dateApproximate',
  'dateCertainty',
  'dateRange',
  'primaryReference',
  'continuityNotes',
  'source',
  'sourceUrl',
  'historicalQualification',
  'referenceYearRationale',
  'workOrContinuity',
  'calendarSystem',
  'artworkPath',
];

const VALID_MANGA_CATEGORIES = new Set([
  'manga_historia',
  'manga_scifi',
  'manga_sobrenatural',
  'manga_misterio',
  'manga_guerra',
  'manga_accion',
]);

function deterministicRng(initialSeed = 2026): () => number {
  let seed = initialSeed;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function connectWS(url: string): Promise<{
  ws: WebSocket;
  waitFor: (predicate: (msg: ServerWSMessage) => boolean, timeoutMs?: number) => Promise<ServerWSMessage>;
}> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const queue: ServerWSMessage[] = [];
    const waiters: {
      predicate: (msg: ServerWSMessage) => boolean;
      resolve: (msg: ServerWSMessage) => void;
    }[] = [];

    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString()) as ServerWSMessage;
      const waiterIdx = waiters.findIndex((w) => w.predicate(msg));
      if (waiterIdx !== -1) {
        const [waiter] = waiters.splice(waiterIdx, 1);
        waiter.resolve(msg);
      } else {
        queue.push(msg);
      }
    });

    ws.on('open', () => {
      const waitFor = (predicate: (msg: ServerWSMessage) => boolean, timeoutMs = 4000) => {
        const existingIdx = queue.findIndex(predicate);
        if (existingIdx !== -1) {
          const [found] = queue.splice(existingIdx, 1);
          return Promise.resolve(found);
        }
        return new Promise<ServerWSMessage>((res, rej) => {
          const timer = setTimeout(() => {
            rej(new Error('Timeout esperando evento WebSocket'));
          }, timeoutMs);
          waiters.push({
            predicate,
            resolve: (m) => {
              clearTimeout(timer);
              res(m);
            },
          });
        });
      };
      resolve({ ws, waitFor });
    });

    ws.on('error', reject);
  });
}

test('CRONOCOMIC MANGA: catálogo gregoriano de 72 eventos únicos, metadatos completos y separación total de CRONOCOMIC 4.0', () => {
  const classicCards = getDeckCardsForEdition('classic');
  const mangaCards = getDeckCardsForEdition('manga');

  // Classic catalog expanded to 105 cards (72 original preserved + 33 Expansion 33)
  assert.equal(classicCards.length, 105);
  assert.equal(classicCards[0].id, 'piramide_guiza');
  assert.equal(classicCards[35].id, 'world_wide_web');
  assert.equal(classicCards[71].id, 'gran_muralla_qin');

  // Base Manga catalog v1.2.0 keeps exact 72 unique Gregorian cards; unified active MANGA deck has 152 (Lote 5)
  assert.equal(MANGA_GREGORIAN_PACK.version, '1.2.0');
  assert.equal(MANGA_GREGORIAN_PACK.cards.length, 72, 'El catálogo base Manga debe tener exactamente 72 cartas');
  assert.equal(mangaCards.length, 152, 'El catálogo activo unificado Manga debe tener exactamente 152 cartas');
  assert.equal(getMangaDeckCards().length, 72);

  const classicIds = new Set(classicCards.map((c) => c.id));
  const classicIllustrations = new Set(classicCards.map((c) => c.illustrationId));

  const mangaIds = new Set<string>();
  const mangaTitles = new Set<string>();
  const mangaIllustrations = new Set<string>();
  const franchiseCounts = new Map<string, number>();

  for (const card of MANGA_GREGORIAN_PACK.cards) {
    assert.equal(card.edition, 'manga', `edition inválida en ${card.id}`);
    assert.equal(card.calendarSystem, 'gregorian', `calendarSystem inválido en ${card.id}`);
    assert.ok(VALID_MANGA_CATEGORIES.has(card.category), `categoría inválida en ${card.id}: ${card.category}`);

    assert.equal(classicIds.has(card.id), false, `Colisión de ID con catálogo clásico: ${card.id}`);
    assert.equal(
      classicIllustrations.has(card.illustrationId),
      false,
      `Colisión de illustrationId con catálogo clásico: ${card.illustrationId}`
    );

    assert.equal(mangaIds.has(card.id), false, `ID duplicado en Manga: ${card.id}`);
    assert.equal(mangaTitles.has(card.title.toLowerCase()), false, `Título duplicado en Manga: ${card.title}`);
    assert.equal(
      mangaIllustrations.has(card.illustrationId),
      false,
      `illustrationId duplicado en Manga: ${card.illustrationId}`
    );

    mangaIds.add(card.id);
    mangaTitles.add(card.title.toLowerCase());
    mangaIllustrations.add(card.illustrationId);
    franchiseCounts.set(card.franchise, (franchiseCounts.get(card.franchise) ?? 0) + 1);

    assert.ok(card.franchise.trim().length >= 2, `Falta franquicia en ${card.id}`);
    assert.ok(card.workOrContinuity.trim().length >= 3, `Falta workOrContinuity en ${card.id}`);
    assert.ok(card.primaryReference.trim().length >= 10, `Falta primaryReference en ${card.id}`);
    assert.ok(card.title.trim().length >= 5, `Título demasiado corto en ${card.id}`);
    assert.ok(card.description.trim().length >= 20, `Descripción demasiado corta en ${card.id}`);
    assert.ok(Number.isInteger(card.year) && card.year !== 0, `Año gregoriano inválido en ${card.id}: ${card.year}`);
    assert.equal(typeof card.dateApproximate, 'boolean');
    assert.ok(
      card.dateCertainty === 'exacta' ||
        card.dateCertainty === 'aproximada' ||
        card.dateCertainty === 'intervalo' ||
        card.dateCertainty === 'primera_referencia' ||
        card.dateCertainty === 'atribucion_discutida',
      `dateCertainty inválida en ${card.id}`
    );
    if (card.dateApproximate) {
      assert.ok(
        card.dateRange && card.dateRange.trim().length >= 5,
        `Carta aproximada/intervalo/discutida debe documentar dateRange (${card.id})`
      );
      assert.notEqual(card.dateCertainty, 'exacta', `dateApproximate=true incompatible con exacta (${card.id})`);
    }
    assert.ok(card.source.trim().length >= 5, `Falta source en ${card.id}`);
    assert.ok(card.sourceUrl.startsWith('https://'), `sourceUrl debe ser https:// en ${card.id}`);
    assert.ok(
      card.referenceYearRationale.trim().length >= 20,
      `Falta referenceYearRationale en ${card.id}`
    );
    assert.equal(card.artworkPath, null, `v1.2 usa placa Tankōbon sin arte final aún (${card.id})`);
  }

  // Franchise diversity & cap (max 4 per franchise, Fate unified, >= 54 verified franchises in v1.2)
  assert.ok(
    franchiseCounts.size >= 54,
    `Se esperaban >=54 franquicias verificadas en v1.2, hay ${franchiseCounts.size}`
  );
  for (const [franchise, count] of franchiseCounts.entries()) {
    assert.ok(count <= 4, `Franquicia ${franchise} excede el límite de 4 cartas (${count})`);
  }
  assert.equal(franchiseCounts.get('Fate'), 2, 'Fate debe estar unificada bajo una sola franquicia (2 cartas)');
  assert.equal(franchiseCounts.has('Fate/Zero'), false, 'Fate/Zero no debe figurar como franquicia separada');
  assert.equal(
    franchiseCounts.has('Fate/stay night'),
    false,
    'Fate/stay night no debe figurar como franquicia separada'
  );
  assert.equal(
    franchiseCounts.get("JoJo's Bizarre Adventure"),
    4,
    'JoJo debe estar limitado a 4 cartas en una única continuidad'
  );

  // Zero triple ties (max 2 cards sharing any single year in v1.2.0)
  const yearCounts = new Map<number, number>();
  for (const card of MANGA_GREGORIAN_PACK.cards) {
    yearCounts.set(card.year, (yearCounts.get(card.year) ?? 0) + 1);
  }
  for (const [year, count] of yearCounts.entries()) {
    assert.ok(count <= 2, `El año ${year} no debe tener triple empate en v1.2.0 (tiene ${count} cartas)`);
  }

  // Documentary corrections & changelog verification (v1.1 preserved + v1.2 Scenario A)
  const byId = new Map(MANGA_GREGORIAN_PACK.cards.map((c) => [c.id, c]));
  assert.equal(byId.get('manga_20cb_regreso_kenji')?.year, 2017);
  assert.equal(byId.get('manga_akira_destruccion_tokio')?.year, 1982);
  assert.equal(byId.get('manga_moriarty_duelo_londres')?.year, 1891);
  assert.equal(byId.get('manga_moriarty_duelo_londres')?.dateApproximate, true);
  assert.equal(byId.get('manga_csm_demonio_pistola')?.dateCertainty, 'intervalo');
  assert.equal(byId.get('manga_csm_demonio_pistola')?.dateApproximate, true);
  assert.equal(byId.get('manga_cowboy_bebop_puerta_astral')?.dateCertainty, 'atribucion_discutida');
  assert.equal(byId.get('manga_cowboy_bebop_puerta_astral')?.dateApproximate, true);
  assert.equal(byId.has('manga_hellsing_asedio_londres'), false, 'Hellsing (clase C) debe estar retirada');

  // Specific v1.2.0 Scenario A documentary resolutions
  const porco = byId.get('manga_porco_rosso_adriatico');
  assert.ok(porco, 'Falta Porco Rosso');
  assert.equal(porco.year, 1930);
  assert.equal(porco.dateApproximate, true);
  assert.equal(porco.dateCertainty, 'intervalo');
  assert.equal(porco.dateRange, '1929–1930');
  assert.ok(porco.continuityNotes?.includes('Hikōtei Jidai'), 'Porco Rosso debe diferenciar el manga Hikōtei Jidai');

  const onlyYesterday = byId.get('manga_only_yesterday_recuerdos');
  assert.ok(onlyYesterday, 'Falta Only Yesterday');
  assert.equal(onlyYesterday.year, 1966);
  assert.equal(onlyYesterday.dateApproximate, false);
  assert.equal(onlyYesterday.dateCertainty, 'exacta');
  assert.ok(onlyYesterday.continuityNotes?.includes('1982'), 'Only Yesterday debe referenciar el marco de 1982');

  const digimon = byId.get('manga_digimon_mundo_digital');
  assert.ok(digimon, 'Falta Digimon Adventure');
  assert.equal(digimon.year, 1999);
  assert.equal(digimon.dateCertainty, 'exacta');
  assert.ok(digimon.primaryReference.includes('Episodio 21'), 'Digimon debe respaldarse en el Episodio 21');

  const fiveCm = byId.get('manga_5cm_estacion_iwafune');
  assert.ok(fiveCm, 'Falta 5 Centimeters per Second');
  assert.equal(fiveCm.year, 1995);
  assert.equal(fiveCm.dateCertainty, 'exacta');
  assert.ok(
    fiveCm.continuityNotes?.includes('viernes') && fiveCm.continuityNotes?.includes('sábado'),
    '5 cm/s debe documentar la discrepancia viernes/sábado en continuityNotes'
  );
  assert.equal(
    /viernes|sábado/i.test(`${fiveCm.title} ${fiveCm.description}`),
    false,
    '5 cm/s no debe mencionar la discrepancia de día en título ni descripción'
  );

  const nana = byId.get('manga_nana_tren_tokio');
  assert.ok(nana, 'Falta NANA');
  assert.equal(nana.year, 2001);
  assert.equal(nana.dateCertainty, 'exacta');
  assert.ok(nana.workOrContinuity.includes('Madhouse'), 'NANA debe fijar explícitamente la continuidad anime de Madhouse');
  assert.ok(nana.primaryReference.includes('Episodio 30'), 'NANA debe citar los Episodios 1 y 30');

  const gundam00 = byId.get('manga_gundam_00_celestial_being');
  assert.ok(gundam00, 'Falta Mobile Suit Gundam 00');
  assert.equal(gundam00.year, 2307);
  assert.equal(gundam00.dateCertainty, 'exacta');
  assert.ok(gundam00.workOrContinuity.includes('Anno Domini'), 'Gundam 00 debe explicitar Anno Domini');

  const harlock = byId.get('manga_harlock_arcadia_mazone');
  assert.ok(harlock, 'Falta Space Pirate Captain Harlock');
  assert.equal(harlock.year, 2977);
  assert.equal(harlock.dateCertainty, 'exacta');

  // Changelogs integrity (v1.1 historical + v1.2 current)
  assert.equal(MANGA_CATALOG_CHANGELOGS.length, 2);
  assert.equal(MANGA_V1_1_CHANGELOG.preservedCount, 61);
  assert.equal(MANGA_V1_1_CHANGELOG.removed.length, 11);
  assert.equal(MANGA_V1_1_CHANGELOG.added.length, 11);
  for (const rem of MANGA_V1_1_CHANGELOG.removed) {
    assert.equal(byId.has(rem.id), false, `Carta retirada en v1.1 sigue en catálogo: ${rem.id}`);
  }
  for (const mod of MANGA_V1_1_CHANGELOG.modified) {
    assert.equal(byId.has(mod.id), true, `Carta modificada en v1.1 falta en catálogo: ${mod.id}`);
  }

  assert.equal(MANGA_V1_2_CHANGELOG.fromVersion, '1.1.0');
  assert.equal(MANGA_V1_2_CHANGELOG.toVersion, '1.2.0');
  assert.equal(MANGA_V1_2_CHANGELOG.preservedCount, 65);
  assert.equal(MANGA_V1_2_CHANGELOG.removed.length, 7);
  assert.equal(MANGA_V1_2_CHANGELOG.added.length, 7);
  for (const rem of MANGA_V1_2_CHANGELOG.removed) {
    assert.equal(byId.has(rem.id), false, `Carta retirada en v1.2 sigue en catálogo: ${rem.id}`);
  }
  for (const add of MANGA_V1_2_CHANGELOG.added) {
    assert.equal(byId.has(add.id), true, `Carta añadida en v1.2 falta en catálogo: ${add.id}`);
    assert.equal(byId.get(add.id)?.year, add.year);
  }

  // Excluded franchises documentation integrity (18 -> 21 in v1.2)
  assert.ok(MANGA_EXCLUDED_FRANCHISES.length >= 21);
  const excludedIds = new Set<string>();
  for (const item of MANGA_EXCLUDED_FRANCHISES) {
    assert.equal(excludedIds.has(item.id), false, `ID duplicado en excluidas: ${item.id}`);
    excludedIds.add(item.id);
    assert.ok(item.franchise.trim().length >= 2);
    assert.ok(item.calendarOrPeriod.trim().length >= 5);
    assert.ok(item.reasonDetail.trim().length >= 20);
    assert.ok(item.futureEditionCandidate.trim().length >= 10);
  }
  assert.ok(excludedIds.has('excl_pokemon'), 'Pokémon debe estar documentada en franquicias excluidas');
  assert.ok(excludedIds.has('excl_sailor_moon'), 'Sailor Moon debe estar documentada en franquicias excluidas');
  assert.ok(excludedIds.has('excl_yugioh'), 'Yu-Gi-Oh! debe estar documentada en franquicias excluidas');

  // Span includes BCE, Antiquity AD, Late Middle Ages, 1950s, 1960s, contemporary, near future, and far future
  assert.ok(MANGA_GREGORIAN_PACK.cards.some((c) => c.year < 0), 'Debe incluir acontecimientos gregorianos a. C.');
  assert.ok(MANGA_GREGORIAN_PACK.cards.some((c) => c.year >= 1 && c.year <= 499), 'Debe cubrir Antigüedad d. C.');
  assert.ok(MANGA_GREGORIAN_PACK.cards.some((c) => c.year >= 1300 && c.year <= 1499), 'Debe cubrir Baja Edad Media');
  assert.ok(MANGA_GREGORIAN_PACK.cards.some((c) => c.year >= 1950 && c.year <= 1959), 'Debe cubrir años 1950');
  assert.ok(
    MANGA_GREGORIAN_PACK.cards.filter((c) => c.year >= 1960 && c.year <= 1969).length >= 3,
    'Debe contar con al menos 3 cartas en los años 1960'
  );
  assert.ok(MANGA_GREGORIAN_PACK.cards.some((c) => c.year >= 2026 && c.year <= 2050), 'Debe cubrir futuro próximo');
  assert.ok(MANGA_GREGORIAN_PACK.cards.some((c) => c.year >= 2977), 'Debe incluir futuro lejano siglo XXX+');
});

test('APP CRITIC: cero filtraciones de fechas, años o eras numéricas en títulos, descripciones y franquicias Manga', () => {
  const leakPatterns: { label: string; regex: RegExp }[] = [
    { label: 'año de 4 dígitos', regex: /\b(1\d{3}|2\d{3}|3\d{3}|4\d{3}|5\d{3})\b/ },
    { label: 'marcador a. C. / d. C. / BCE / CE', regex: /\b(a\.\s*C\.|d\.\s*C\.|BCE|AD)\b/i },
    { label: 'siglo explícito', regex: /\bsiglo\s+([IVXLCDM]+|\d+)\b/i },
    { label: 'década numérica', regex: /\b(década de (los )?\d{2,4}|años \d{2,4})\b/i },
    { label: 'año de era japonesa numerado', regex: /\b(Meiji|Taish[oō]|Sh[oō]wa|Heisei|Reiwa)\s+\d+\b/i },
  ];

  for (const card of MANGA_GREGORIAN_PACK.cards) {
    const visibleText = `${card.franchise} | ${card.title} | ${card.description}`;
    for (const { label, regex } of leakPatterns) {
      assert.equal(
        regex.test(visibleText),
        false,
        `Posible filtración de fecha (${label}) en carta ${card.id}: "${visibleText}"`
      );
    }

    // Also forbid the exact absolute year number appearing as a standalone token
    const exactYearRegex = new RegExp(`\\b${Math.abs(card.year)}\\b`);
    assert.equal(
      exactYearRegex.test(visibleText),
      false,
      `El año canónico ${card.year} aparece en texto visible de ${card.id}: "${visibleText}"`
    );
  }
});

test('CRONOCOMIC MANGA: selección uniforme de 55 cartas de 72, validación a.C./futuro/empates y sanitización segura', () => {
  const mangaDeck = getMangaDeckCards();
  assert.equal(MATCH_DECK_SIZE, 55);

  // 1. Exact 55 unique cards per match for 2..6 players
  for (let playerCount = 2; playerCount <= 6; playerCount++) {
    const room = createRoomState(
      `MG${playerCount}000`,
      { id: 'p1', nickname: 'Ren', avatarId: 'explorer', firebaseUid: null, sessionToken: 't1' },
      mangaDeck,
      'manga'
    );
    assert.equal(room.edition, 'manga');

    for (let idx = 2; idx <= playerCount; idx++) {
      addPlayerToRoom(room, {
        id: `p${idx}`,
        nickname: `Mika${idx}`,
        avatarId: 'scientist',
        firebaseUid: null,
        sessionToken: `t${idx}`,
      });
      setPlayerReady(room, `p${idx}`, true);
    }

    startGame(room, 'p1', `start_manga_${playerCount}`, deterministicRng(100 + playerCount));

    const matchCards = [
      ...room.timeline,
      ...room.players.flatMap((p) => p.hand),
      ...room.drawPile,
      ...room.discardPile,
    ];
    assert.equal(matchCards.length, 55);
    assert.equal(new Set(matchCards.map((c) => c.id)).size, 55);
    assert.equal(room.deckTemplate.length, 72);

    // Check sanitized public payload: franchise + edition visible, ALL documentary/date fields stripped
    const pub = sanitizeRoomForClient(room);
    assert.equal(pub.edition, 'manga');
    assert.equal(pub.timeline.length, 1);
    assert.equal(typeof pub.timeline[0].year, 'number');
    assert.ok(pub.timeline[0].franchise && pub.timeline[0].franchise.length > 0);
    assert.ok(pub.timeline[0].workOrContinuity && pub.timeline[0].workOrContinuity.length > 0);

    for (const player of pub.players) {
      assert.equal(player.hand.length, 4);
      for (const card of player.hand) {
        assert.equal(card.edition, 'manga');
        assert.ok(card.franchise && card.franchise.length > 0, 'Carta en mano Manga debe mostrar franquicia');
        for (const hiddenField of FORBIDDEN_MANGA_HIDDEN_FIELDS) {
          assert.equal(
            hiddenField in card,
            false,
            `Campo oculto ${hiddenField} filtrado en mano Manga (${card.id})`
          );
        }
      }
    }
  }

  // 2. Chronological validation across BCE, contemporary, future, and real equal-year pairs
  const byId = new Map(mangaDeck.map((c) => [c.id, c]));
  const kingdomBce = byId.get('manga_kingdom_inicio_campana')!; // -245
  const akira1982 = byId.get('manga_akira_destruccion_tokio')!; // 1982 (manga canon v1.1)
  const cowboy2071 = byId.get('manga_cowboy_bebop_tripulacion')!; // 2071
  const drStone5738 = byId.get('manga_dr_stone_despertar_senku')!; // 5738
  assert.ok(kingdomBce && akira1982 && cowboy2071 && drStone5738);

  const timeline = [kingdomBce, akira1982, cowboy2071];
  assert.equal(validateChronologicalPlacement(timeline, -246, 0), true, 'BCE anterior válido');
  assert.equal(validateChronologicalPlacement(timeline, -241, 1), true, 'BCE posterior a -245 y anterior a 1982');
  assert.equal(validateChronologicalPlacement(timeline, 1982, 1), true, 'Mismo año 1982 a la izquierda');
  assert.equal(validateChronologicalPlacement(timeline, 1982, 2), true, 'Mismo año 1982 a la derecha');
  assert.equal(validateChronologicalPlacement(timeline, 1982, 0), false, '1982 no válido antes de -245');
  assert.equal(validateChronologicalPlacement(timeline, drStone5738.year, 3), true, '5738 válido al final');
  assert.equal(validateChronologicalPlacement(timeline, drStone5738.year, 2), false, '5738 inválido antes de 2071');

  assert.equal(formatHistoricalYear(kingdomBce.year, false), '245 a. C.');
  assert.equal(formatHistoricalYear(drStone5738.year, false), '5738');

  // 2b. Uniform distribution across 200 simulated Manga matches (~152.78/200 expected per card)
  const freqCounts = new Map<string, number>();
  for (const c of mangaDeck) freqCounts.set(c.id, 0);
  const uniformRng = deterministicRng(9090);
  for (let run = 0; run < 200; run++) {
    const r = createRoomState(
      `UN${run}`,
      { id: 'p1', nickname: 'A', avatarId: 'explorer', firebaseUid: null, sessionToken: 't1' },
      mangaDeck,
      'manga'
    );
    addPlayerToRoom(r, {
      id: 'p2',
      nickname: 'B',
      avatarId: 'inventor',
      firebaseUid: null,
      sessionToken: 't2',
    });
    setPlayerReady(r, 'p2', true);
    startGame(r, 'p1', `u_${run}`, uniformRng);
    const inMatch = [...r.timeline, ...r.players.flatMap((p) => p.hand), ...r.drawPile];
    assert.equal(inMatch.length, 55);
    for (const c of inMatch) {
      freqCounts.set(c.id, (freqCounts.get(c.id) ?? 0) + 1);
    }
  }
  for (const [id, count] of freqCounts.entries()) {
    assert.ok(
      count >= 115 && count <= 190,
      `Selección Manga no uniforme en ${id}: apareció ${count}/200 veces`
    );
  }

  // 3. Rematch produces independent 55-card Manga sample
  const room = createRoomState(
    'REM777',
    { id: 'p1', nickname: 'Aoi', avatarId: 'explorer', firebaseUid: null, sessionToken: 't1' },
    mangaDeck,
    'manga'
  );
  addPlayerToRoom(room, {
    id: 'p2',
    nickname: 'Ken',
    avatarId: 'inventor',
    firebaseUid: null,
    sessionToken: 't2',
  });
  setPlayerReady(room, 'p2', true);

  const rng = deterministicRng(7777);
  startGame(room, 'p1', 'mg_m1', rng);
  const subset1 = new Set([
    ...room.timeline.map((c) => c.id),
    ...room.players.flatMap((p) => p.hand.map((c) => c.id)),
    ...room.drawPile.map((c) => c.id),
  ]);
  assert.equal(subset1.size, 55);

  // Play one card to verify playCard preserves Manga edition and returns full revealed card
  const activeId = room.roundTurnOrder[0];
  const activePlayer = room.players.find((p) => p.id === activeId)!;
  const move = playCard(room, activeId, activePlayer.hand[0].id, 0, 'mg_play_1', rng);
  assert.equal(move.card.edition, 'manga');
  assert.equal(typeof move.card.year, 'number');
  assert.ok(move.card.franchise);
  assert.ok(move.card.workOrContinuity);

  room.phase = 'FINISHED';
  room.winnerId = 'p1';
  resetRoomForRematch(room, 'p1', 'mg_rematch');
  assert.equal(room.edition, 'manga');
  setPlayerReady(room, 'p2', true);
  startGame(room, 'p1', 'mg_m2', rng);

  const subset2 = new Set([
    ...room.timeline.map((c) => c.id),
    ...room.players.flatMap((p) => p.hand.map((c) => c.id)),
    ...room.drawPile.map((c) => c.id),
  ]);
  assert.equal(subset2.size, 55);
  let diffs = 0;
  for (const id of subset2) {
    if (!subset1.has(id)) diffs++;
  }
  assert.ok(diffs > 0, 'La revancha Manga debe seleccionar un subconjunto independiente de 55 cartas');
});

test('Servidor dual en vivo (REST + WebSockets): aislamiento estricto Classic vs Manga, herencia de edición y reconexión', async () => {
  const manager = new RoomManager();
  const { server, wss } = createGameServer(manager);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;
  const wsUrl = `ws://127.0.0.1:${port}/ws`;
  const openSockets: WebSocket[] = [];

  try {
    // 1. Invalid edition is rejected by server
    const badRes = await fetch(`${baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Tester', avatarId: 'explorer', edition: 'fictional' }),
    });
    assert.equal(badRes.status, 400);
    const badBody = (await badRes.json()) as { code: string };
    assert.equal(badBody.code, 'INVALID_PAYLOAD');

    // 2. Create simultaneous Classic room and Manga room
    const classicRes = await fetch(`${baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Sofía', avatarId: 'explorer', edition: 'classic' }),
    });
    assert.equal(classicRes.status, 201);
    const classicRoom = (await classicRes.json()) as {
      credentials: SessionCredentials;
      state: RoomPublicState;
      wsTicket: string;
    };
    assert.equal(classicRoom.state.edition, 'classic');

    const mangaRes = await fetch(`${baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Haru', avatarId: 'artist', edition: 'manga' }),
    });
    assert.equal(mangaRes.status, 201);
    const mangaRoom = (await mangaRes.json()) as {
      credentials: SessionCredentials;
      state: RoomPublicState;
      wsTicket: string;
    };
    assert.equal(mangaRoom.state.edition, 'manga');

    // 3. Second player joins Manga room without sending edition -> automatically inherits 'manga'
    const mangaJoinRes = await fetch(`${baseUrl}/api/rooms/${mangaRoom.credentials.roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Sora', avatarId: 'detective' }),
    });
    assert.equal(mangaJoinRes.status, 200);
    const mangaJoined = (await mangaJoinRes.json()) as {
      credentials: SessionCredentials;
      state: RoomPublicState;
      wsTicket: string;
    };
    assert.equal(mangaJoined.state.edition, 'manga', 'El invitado debe recibir automáticamente la edición Manga');

    // Second player joins Classic room
    const classicJoinRes = await fetch(
      `${baseUrl}/api/rooms/${classicRoom.credentials.roomCode}/join`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: 'Mateo', avatarId: 'inventor' }),
      }
    );
    assert.equal(classicJoinRes.status, 200);
    const classicJoined = (await classicJoinRes.json()) as {
      credentials: SessionCredentials;
      state: RoomPublicState;
      wsTicket: string;
    };
    assert.equal(classicJoined.state.edition, 'classic');

    // 4. Connect live WebSockets for both rooms simultaneously
    const m1 = await connectWS(wsUrl);
    const m2 = await connectWS(wsUrl);
    const c1 = await connectWS(wsUrl);
    const c2 = await connectWS(wsUrl);
    openSockets.push(m1.ws, m2.ws, c1.ws, c2.ws);

    sendAuthRoomWithTicket(m1.ws, mangaRoom.credentials.roomCode, mangaRoom.wsTicket);
    sendAuthRoomWithTicket(m2.ws, mangaJoined.credentials.roomCode, mangaJoined.wsTicket);
    sendAuthRoomWithTicket(c1.ws, classicRoom.credentials.roomCode, classicRoom.wsTicket);
    sendAuthRoomWithTicket(c2.ws, classicJoined.credentials.roomCode, classicJoined.wsTicket);

    await Promise.all([
      m2.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.length === 2),
      c2.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.length === 2),
    ]);

    m2.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    c2.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    await Promise.all([
      m1.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.every((p) => p.ready)),
      c1.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.every((p) => p.ready)),
    ]);

    m1.ws.send(JSON.stringify({ type: 'START_GAME', actionId: 'start_m_live' }));
    c1.ws.send(JSON.stringify({ type: 'START_GAME', actionId: 'start_c_live' }));

    const [mangaStarted, classicStarted] = await Promise.all([
      m2.waitFor((m) => m.type === 'ROOM_STATE' && m.state.phase === 'PLAYING'),
      c2.waitFor((m) => m.type === 'ROOM_STATE' && m.state.phase === 'PLAYING'),
    ]);

    assert.equal(mangaStarted.type, 'ROOM_STATE');
    assert.equal(classicStarted.type, 'ROOM_STATE');
    assert.equal(mangaStarted.state.edition, 'manga');
    assert.equal(classicStarted.state.edition, 'classic');

    // Verify ZERO catalog mixing between rooms (active MANGA = 152 unified cards, Classic = 72)
    const mangaCatalogIds = new Set(getDeckCardsForEdition('manga').map((c) => c.id));
    const classicCatalogIds = new Set(getMasterDeckCards().map((c) => c.id));
    assert.equal(mangaCatalogIds.size, 152);
    assert.equal(classicCatalogIds.size, 105);

    const mangaLiveCardIds = [
      ...mangaStarted.state.timeline.map((c) => c.id),
      ...mangaStarted.state.players.flatMap((p) => p.hand.map((c) => c.id)),
    ];
    for (const id of mangaLiveCardIds) {
      assert.equal(mangaCatalogIds.has(id), true, `Carta no-Manga en sala Manga: ${id}`);
    }

    const classicLiveCardIds = [
      ...classicStarted.state.timeline.map((c) => c.id),
      ...classicStarted.state.players.flatMap((p) => p.hand.map((c) => c.id)),
    ];
    for (const id of classicLiveCardIds) {
      assert.equal(classicCatalogIds.has(id), true, `Carta no-Clásica en sala Clásica: ${id}`);
    }

    // Verify 55-card pool & zero hidden field leaks over live Manga WebSocket
    const mangaPoolCount =
      mangaStarted.state.timeline.length +
      mangaStarted.state.players.reduce((sum, p) => sum + p.hand.length, 0) +
      mangaStarted.state.drawPileCount +
      mangaStarted.state.discardPileCount;
    assert.equal(mangaPoolCount, 55);

    for (const player of mangaStarted.state.players) {
      for (const card of player.hand) {
        assert.equal(card.edition, 'manga');
        assert.ok(card.franchise && card.franchise.length > 0);
        for (const hiddenField of FORBIDDEN_MANGA_HIDDEN_FIELDS) {
          assert.equal(hiddenField in card, false, `WS Manga filtró ${hiddenField} en ${card.id}`);
        }
      }
    }

    // 5. Reconnect Sora to Manga room via REST /session and WebSocket -> edition remains 'manga'
    const sessionRes = await fetch(
      `${baseUrl}/api/rooms/${mangaRoom.credentials.roomCode}/session`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: mangaJoined.credentials.playerId,
          sessionToken: mangaJoined.credentials.sessionToken,
        }),
      }
    );
    assert.equal(sessionRes.status, 200);
    const sessionData = (await sessionRes.json()) as { state: RoomPublicState };
    assert.equal(sessionData.state.edition, 'manga');
    assert.equal(sessionData.state.timeline[0].id, mangaStarted.state.timeline[0].id);

    m2.ws.close();
    await m1.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.players.find((p) => p.id === mangaJoined.credentials.playerId)?.connected === false
    );

    const m2Reconnect = await connectWS(wsUrl);
    openSockets.push(m2Reconnect.ws);
    const m2ReTicket = await fetchWsTicket(baseUrl, mangaJoined.credentials);
    sendAuthRoomWithTicket(m2Reconnect.ws, mangaJoined.credentials.roomCode, m2ReTicket);

    const reconnectedState = await m2Reconnect.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.players.find((p) => p.id === mangaJoined.credentials.playerId)?.connected === true
    );
    assert.equal(reconnectedState.type, 'ROOM_STATE');
    assert.equal(reconnectedState.state.edition, 'manga');
    assert.equal(reconnectedState.state.timeline[0].id, mangaStarted.state.timeline[0].id);
  } finally {
    for (const sock of openSockets) {
      if (sock.readyState === WebSocket.OPEN) sock.close();
    }
    await new Promise<void>((resolve) => wss.close(() => resolve()));
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
