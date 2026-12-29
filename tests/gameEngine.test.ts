import test from 'node:test';
import assert from 'node:assert/strict';
import { formatHistoricalYear } from '../shared/types.ts';
import { getMasterDeckCards, type HistoricalCardRecord } from '../server/data/historicalCards.ts';
import {
  addPlayerToRoom,
  createRoomState,
  GameRuleError,
  MATCH_DECK_SIZE,
  playCard,
  resetRoomForRematch,
  sanitizeRoomForClient,
  setPlayerReady,
  setStartingPlayer,
  startGame,
  validateChronologicalPlacement,
  type ServerRoomState,
} from '../server/engine/gameEngine.ts';

function makeCard(id: string, year: number): HistoricalCardRecord {
  return {
    id,
    title: `Evento ${id}`,
    description: `Descripción verificada de ${id}`,
    year,
    category: 'hitos',
    illustrationId: 'apolo_11',
    source: 'Archivo Histórico Verificado',
  };
}

function makeDeck(count: number, baseYear = 1500): HistoricalCardRecord[] {
  return Array.from({ length: count }, (_, i) => makeCard(`c${i + 1}`, baseYear + i * 10));
}

function deterministicRng(): () => number {
  let seed = 42;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function setupThreePlayerRoom(deck: HistoricalCardRecord[] = makeDeck(36)): ServerRoomState {
  const room = createRoomState(
    'ABC123',
    { id: 'p1', nickname: 'Ana', avatarId: 'explorer', firebaseUid: null, sessionToken: 'tok1' },
    deck
  );
  addPlayerToRoom(room, {
    id: 'p2',
    nickname: 'Beto',
    avatarId: 'inventor',
    firebaseUid: null,
    sessionToken: 'tok2',
  });
  addPlayerToRoom(room, {
    id: 'p3',
    nickname: 'Clara',
    avatarId: 'scientist',
    firebaseUid: null,
    sessionToken: 'tok3',
  });
  setPlayerReady(room, 'p2', true);
  setPlayerReady(room, 'p3', true);
  return room;
}

test('Catálogo maestro CRONOCOMIC 4.0: 105 cartas únicas (36 congeladas + 36 expansión 4.0 + 33 expansión 33)', () => {
  const cards = getMasterDeckCards();
  assert.equal(cards.length, 105);
  const ids = new Set(cards.map((c) => c.id));
  const titles = new Set(cards.map((c) => c.title.toLowerCase()));
  assert.equal(ids.size, 105, 'Todos los IDs deben ser únicos');
  assert.equal(titles.size, 105, 'Todos los títulos deben ser únicos');

  for (const c of cards) {
    assert.ok(c.title.length >= 4);
    assert.ok(c.description.length >= 10);
    assert.ok(c.source.length >= 4);
    assert.equal(typeof c.year, 'number');
    assert.ok(Number.isFinite(c.year));
  }

  // First 36 frozen original cards must remain intact
  const originals = cards.slice(0, 36);
  assert.equal(originals[0].id, 'piramide_guiza');
  assert.equal(originals[35].id, 'world_wide_web');

  // All 69 expansion cards (36 expansión 4.0 + 33 expansión 33) must include individual source URL, certainty, qualification, and rationale
  const expansion = cards.slice(36);
  assert.equal(expansion.length, 69);
  for (const c of expansion) {
    assert.ok(c.sourceUrl && c.sourceUrl.startsWith('https://'), `Falta sourceUrl válido en ${c.id}`);
    assert.ok(c.dateCertainty, `Falta dateCertainty en ${c.id}`);
    assert.ok(
      c.historicalQualification && c.historicalQualification.length >= 20,
      `Falta historicalQualification en ${c.id}`
    );
    assert.ok(
      c.referenceYearRationale && c.referenceYearRationale.length >= 20,
      `Falta referenceYearRationale en ${c.id}`
    );
  }

  // Verify mandatory historical corrections & official editorial titles from CRONOCOMIC 4.0
  const byId = new Map(cards.map((c) => [c.id, c]));
  assert.equal(byId.get('vidrio_soplado')?.year, -25);
  assert.equal(byId.get('vidrio_soplado')?.dateApproximate, true);
  assert.equal(byId.get('gatos_antiguo_egipto')?.year, -2000);
  assert.equal(byId.get('ascenso_cleopatra_vii')?.year, -51);
  assert.equal(byId.get('gran_muralla_qin')?.year, -221);
  assert.equal(byId.get('gruas_griegas')?.year, -500);
  assert.equal(byId.get('gruas_griegas')?.dateApproximate, true);
  assert.equal(byId.get('codigo_morse')?.year, 1837);
  assert.equal(byId.get('codigo_morse')?.dateApproximate, true);
  assert.equal(byId.get('cuchillo_mesa_1669')?.year, 1669);
  assert.equal(byId.get('cuchillo_mesa_1669')?.dateApproximate, false);

  const expectedExpansionTitles: Record<string, string> = {
    vidrio_soplado: 'Las primeras botellas de vidrio',
    aparicion_agricultura: 'El nacimiento de la agricultura',
    escritura_cuneiforme: 'Las primeras formas de escritura',
    domesticacion_ovejas: 'La domesticación de las ovejas',
    asentamiento_jerico: 'Jericó, una de las primeras ciudades',
    gatos_antiguo_egipto: 'Los gatos en el Antiguo Egipto',
    naipes_europa: 'Los primeros naipes en Europa',
    cepillo_dientes_cerdas: 'El cepillo de dientes moderno',
    cerraduras_antiguas: 'Las primeras cerraduras',
    desarrollo_pergamino: 'El pergamino de Pérgamo',
    cuchillo_mesa_1669: 'Los cuchillos de mesa',
    calcetines_antinopolis: 'Los calcetines más antiguos',
    microscopio_compuesto: 'El primer microscopio compuesto',
    termometro_santorio: 'El termómetro de Santorio',
    gruas_griegas: 'Las grúas de la Antigua Grecia',
    lapiz_conte: 'El lápiz moderno',
    codigo_morse: 'El código Morse',
    bicicleta_draisine: 'La Draisine, antecesora de la bicicleta',
    vuelo_gagarin: 'El primer ser humano en el espacio',
    magnavox_odyssey: 'La primera consola de videojuegos',
    lanzamiento_facebook: 'El nacimiento de Facebook',
    benz_motorwagen: 'El primer automóvil de Benz',
    bolsa_basura: 'Las primeras bolsas de basura',
    envase_leche_carton: 'El primer envase de leche de cartón',
    croissant_paris: 'El croissant llega a París',
    oso_peluche: 'El nacimiento del oso de peluche',
    nacimiento_hip_hop: 'El nacimiento del hip-hop',
    estreno_star_wars: 'El estreno de Star Wars',
    album_thriller: 'El lanzamiento de Thriller',
    superman_action_comics: 'La llegada de Superman',
    incursion_lindisfarne: 'La llegada de los vikingos a Lindisfarne',
    ascenso_cleopatra_vii: 'Cleopatra llega al trono',
    hundimiento_titanic: 'El hundimiento del Titanic',
    juicios_salem: 'Los juicios de Salem',
    gran_incendio_roma: 'El gran incendio de Roma',
    gran_muralla_qin: 'La Gran Muralla China',
  };
  assert.equal(Object.keys(expectedExpansionTitles).length, 36);
  for (const [id, expectedTitle] of Object.entries(expectedExpansionTitles)) {
    assert.equal(byId.get(id)?.title, expectedTitle, `Título oficial incorrecto en ${id}`);
  }

  // Verify single-year formatting with c. prefix for approximate dates only
  assert.equal(formatHistoricalYear(-9500, true), 'c. 9500 a. C.');
  assert.equal(formatHistoricalYear(200, true), 'c. 200');
  assert.equal(formatHistoricalYear(1669, false), '1669');
  assert.equal(formatHistoricalYear(-221, false), '221 a. C.');

  // Verify real equal-year pairs exist for authentic equal-year gameplay
  const year1969 = cards.filter((c) => c.year === 1969);
  const year1895 = cards.filter((c) => c.year === 1895);
  assert.ok(year1969.length >= 2, 'Debe incluir acontecimientos reales de 1969');
  assert.ok(year1895.length >= 2, 'Debe incluir acontecimientos reales de 1895');
});

test('Validación de posiciones cronológicas: inicio, intermedio, final, fuera de rango y años iguales', () => {
  const timeline = [makeCard('a', 1492), makeCard('b', 1895), makeCard('c', 1969)];

  // Before first
  assert.equal(validateChronologicalPlacement(timeline, 1440, 0), true);
  assert.equal(validateChronologicalPlacement(timeline, 1500, 0), false);

  // Between cards
  assert.equal(validateChronologicalPlacement(timeline, 1789, 1), true);
  assert.equal(validateChronologicalPlacement(timeline, 1400, 1), false);
  assert.equal(validateChronologicalPlacement(timeline, 1920, 2), true);

  // After last
  assert.equal(validateChronologicalPlacement(timeline, 1989, 3), true);
  assert.equal(validateChronologicalPlacement(timeline, 1950, 3), false);

  // Equal years: valid immediately to the left OR immediately to the right!
  assert.equal(validateChronologicalPlacement(timeline, 1895, 1), true, 'Mismo año a la izquierda');
  assert.equal(validateChronologicalPlacement(timeline, 1895, 2), true, 'Mismo año a la derecha');
  assert.equal(validateChronologicalPlacement(timeline, 1895, 0), false, 'Mismo año no válido lejos');
  assert.equal(validateChronologicalPlacement(timeline, 1969, 2), true, '1969 a la izquierda');
  assert.equal(validateChronologicalPlacement(timeline, 1969, 3), true, '1969 a la derecha');

  // Out-of-bounds indices
  assert.equal(validateChronologicalPlacement(timeline, 1500, -1), false);
  assert.equal(validateChronologicalPlacement(timeline, 1500, 4), false);
  assert.equal(validateChronologicalPlacement(timeline, 1500, 1.5), false);
});

test('Preparación, selección del más joven y avance de turnos en sentido horario', () => {
  const room = setupThreePlayerRoom();
  // Host selects p2 (Beto) as youngest starting player
  setStartingPlayer(room, 'p1', 'p2');
  startGame(room, 'p1', 'start_1', deterministicRng());

  assert.equal(room.phase, 'PLAYING');
  assert.equal(room.roundNumber, 1);
  assert.equal(room.timeline.length, 1);
  for (const p of room.players) {
    assert.equal(p.hand.length, 4, 'Cada jugador comienza con 4 cartas');
  }

  // Clockwise order starting at p2 => p2 -> p3 -> p1
  assert.deepEqual(room.roundTurnOrder, ['p2', 'p3', 'p1']);
  assert.equal(sanitizeRoomForClient(room).currentTurnPlayerId, 'p2');

  // Out of turn rejected
  assert.throws(
    () => playCard(room, 'p1', room.players[0].hand[0].id, 0, 'wrong_turn'),
    (err: unknown) => err instanceof GameRuleError && err.code === 'NOT_YOUR_TURN'
  );
});

test('Acierto, fallo, robo inmediato y reposición automática del mazo al agotarse', () => {
  const room = setupThreePlayerRoom();
  startGame(room, 'p1', 'start_1', deterministicRng());

  // Configure exact deterministic board state
  room.timeline = [makeCard('base', 1800)];
  room.players[0].hand = [makeCard('early', 1700), makeCard('late', 1900)];
  room.players[1].hand = [makeCard('wrong_card', 1950), makeCard('keep', 1850)];
  room.players[2].hand = [makeCard('ok_card', 1850)];
  room.drawPile = []; // Empty draw pile to test reshuffle!
  room.discardPile = [makeCard('recycled_1', 1600)];
  room.roundTurnOrder = ['p1', 'p2', 'p3'];
  room.turnPointer = 0;

  // p1 plays 'early' (1700) at slot 0 => CORRECT
  const m1 = playCard(room, 'p1', 'early', 0, 'act_1', deterministicRng());
  assert.equal(m1.correct, true);
  assert.equal(m1.drewReplacement, false);
  assert.equal(room.timeline.length, 2);
  assert.equal(room.timeline[0].id, 'early');
  assert.equal(room.players[0].hand.length, 1);

  // p2 plays 'wrong_card' (1950) at slot 0 (before 1700) => INCORRECT => discard + reshuffle + draw!
  const m2 = playCard(room, 'p2', 'wrong_card', 0, 'act_2', deterministicRng());
  assert.equal(m2.correct, false);
  assert.equal(m2.drewReplacement, true);
  assert.equal(m2.deckReshuffled, true, 'Debe barajar los descartes al agotarse el mazo de robo');
  assert.equal(room.timeline.length, 2, 'Carta fallida no permanece en línea temporal');
  assert.equal(room.players[1].hand.length, 2, 'Robó inmediatamente una carta nueva');
  // The wrong_card was pushed into discardPile BEFORE drawPile was refilled, so either wrong_card or recycled_1 was drawn
  assert.equal(room.drawPile.length + room.discardPile.length, 1);
});

test('Finalización completa de ronda y victoria normal (un único jugador sin cartas)', () => {
  const room = setupThreePlayerRoom();
  startGame(room, 'p1', 'start_1', deterministicRng());

  room.timeline = [makeCard('base', 1800)];
  room.players[0].hand = [makeCard('p1_last', 1700)]; // Will empty hand on turn 1
  room.players[1].hand = [makeCard('p2_c1', 1850), makeCard('p2_c2', 1900)];
  room.players[2].hand = [makeCard('p3_c1', 1950)]; // Will FAIL on purpose
  room.drawPile = [makeCard('draw_a', 1500), makeCard('draw_b', 1550)];
  room.roundTurnOrder = ['p1', 'p2', 'p3'];
  room.turnPointer = 0;

  // p1 empties hand -> game MUST NOT finish yet!
  playCard(room, 'p1', 'p1_last', 0, 'act_1', deterministicRng());
  assert.equal(room.players[0].hand.length, 0);
  assert.equal(room.phase, 'PLAYING', 'La ronda debe completarse antes de declarar victoria');

  // p2 plays correctly, still has 1 card
  playCard(room, 'p2', 'p2_c1', 2, 'act_2', deterministicRng());
  assert.equal(room.phase, 'PLAYING');

  // p3 fails its last card and draws replacement => still has 1 card
  playCard(room, 'p3', 'p3_c1', 0, 'act_3', deterministicRng());
  assert.equal(room.players[2].hand.length, 1);

  // End of round evaluated: only p1 has 0 cards => p1 WINS!
  assert.equal(room.phase, 'FINISHED');
  assert.equal(room.winnerId, 'p1');
  assert.equal(room.hadTiebreaker, false);
});

test('Desempate oficial completo: eliminación de sobrantes, todos aciertan, todos fallan, eliminación parcial y victoria única', () => {
  const room = setupThreePlayerRoom();
  // Add 4th player who will NOT empty hand and must be eliminated when tiebreaker starts
  addPlayerToRoom(
    createRoomState(
      'TMP111',
      { id: 'x', nickname: 'X', avatarId: 'artist', firebaseUid: null, sessionToken: 'tx' },
      makeDeck(36)
    ),
    { id: 'y', nickname: 'Y', avatarId: 'artist', firebaseUid: null, sessionToken: 'ty' }
  );
  // Use 3 players: p1, p2, p3. Let's make a 4-player room cleanly:
  const room4 = createRoomState(
    'TIE123',
    { id: 'p1', nickname: 'Ana', avatarId: 'explorer', firebaseUid: null, sessionToken: 't1' },
    makeDeck(36)
  );
  addPlayerToRoom(room4, { id: 'p2', nickname: 'Beto', avatarId: 'inventor', firebaseUid: null, sessionToken: 't2' });
  addPlayerToRoom(room4, { id: 'p3', nickname: 'Clara', avatarId: 'scientist', firebaseUid: null, sessionToken: 't3' });
  addPlayerToRoom(room4, { id: 'p4', nickname: 'Diego', avatarId: 'detective', firebaseUid: null, sessionToken: 't4' });
  setPlayerReady(room4, 'p2', true);
  setPlayerReady(room4, 'p3', true);
  setPlayerReady(room4, 'p4', true);
  startGame(room4, 'p1', 'start_4', deterministicRng());

  // Set up round where p1, p2, p3 all empty their hands, while p4 still has 1 card left
  room4.timeline = [makeCard('base', 1800)];
  room4.players[0].hand = [makeCard('f1', 1700)];
  room4.players[1].hand = [makeCard('f2', 1850)];
  room4.players[2].hand = [makeCard('f3', 1900)];
  room4.players[3].hand = [makeCard('f4_a', 1920), makeCard('f4_b', 1930)];

  // Prepare deterministic drawPile for tiebreaker rounds:
  // TB Round 1 (all 3 succeed): 1600, 1650, 1950
  // TB Round 2 (all 3 fail): 1500, 1510, 1520
  // TB Round 3 (p1 & p2 succeed, p3 fails => p3 eliminated): 1400, 1450, 2000
  // TB Round 4 (p1 succeeds, p2 fails => p1 WINS!): 1300, 2050
  room4.drawPile = [
    makeCard('tb1_p1', 1600),
    makeCard('tb1_p2', 1650),
    makeCard('tb1_p3', 1950),
    makeCard('tb2_p1', 1500),
    makeCard('tb2_p2', 1510),
    makeCard('tb2_p3', 1520),
    makeCard('tb3_p1', 1400),
    makeCard('tb3_p2', 1450),
    makeCard('tb3_p3', 2000),
    makeCard('tb4_p1', 1300),
    makeCard('tb4_p2', 2050),
  ];
  room4.roundTurnOrder = ['p1', 'p2', 'p3', 'p4'];
  room4.turnPointer = 0;

  // Complete normal round
  playCard(room4, 'p1', 'f1', 0, 'n1', deterministicRng());
  playCard(room4, 'p2', 'f2', 2, 'n2', deterministicRng());
  playCard(room4, 'p3', 'f3', 3, 'n3', deterministicRng());
  playCard(room4, 'p4', 'f4_a', 4, 'n4', deterministicRng());

  assert.equal(room4.phase, 'TIEBREAKER');
  assert.equal(room4.hadTiebreaker, true);
  assert.equal(room4.tiebreakerRound, 1);
  assert.equal(room4.players[3].eliminated, true, 'p4 aún tenía cartas y queda eliminado');
  assert.deepEqual(room4.roundTurnOrder, ['p1', 'p2', 'p3']);
  assert.equal(room4.players[0].hand.length, 1);
  assert.equal(room4.players[1].hand.length, 1);
  assert.equal(room4.players[2].hand.length, 1);

  // Tiebreaker Round 1: ALL 3 succeed => nobody eliminated, advance to TB Round 2
  playCard(room4, 'p1', 'tb1_p1', 0, 'tb1_1', deterministicRng()); // 1600 before 1700
  playCard(room4, 'p2', 'tb1_p2', 1, 'tb1_2', deterministicRng()); // 1650 between 1600 and 1700
  playCard(room4, 'p3', 'tb1_p3', room4.timeline.length, 'tb1_3', deterministicRng()); // 1950 at end
  assert.equal(room4.phase, 'TIEBREAKER');
  assert.equal(room4.tiebreakerRound, 2);
  assert.deepEqual(room4.roundTurnOrder, ['p1', 'p2', 'p3']);

  // Tiebreaker Round 2: ALL 3 fail (place 1500/1510/1520 at the very end after 1950) => nobody eliminated, TB Round 3
  playCard(room4, 'p1', 'tb2_p1', room4.timeline.length, 'tb2_1', deterministicRng());
  playCard(room4, 'p2', 'tb2_p2', room4.timeline.length, 'tb2_2', deterministicRng());
  playCard(room4, 'p3', 'tb2_p3', room4.timeline.length, 'tb2_3', deterministicRng());
  assert.equal(room4.phase, 'TIEBREAKER');
  assert.equal(room4.tiebreakerRound, 3);
  assert.deepEqual(room4.roundTurnOrder, ['p1', 'p2', 'p3']);

  // Tiebreaker Round 3: p1 & p2 succeed, p3 fails => p3 eliminated, p1 & p2 advance to TB Round 4
  playCard(room4, 'p1', 'tb3_p1', 0, 'tb3_1', deterministicRng()); // 1400 at start (OK)
  playCard(room4, 'p2', 'tb3_p2', 1, 'tb3_2', deterministicRng()); // 1450 after 1400 (OK)
  playCard(room4, 'p3', 'tb3_p3', 0, 'tb3_3', deterministicRng()); // 2000 at start (FAIL)
  assert.equal(room4.phase, 'TIEBREAKER');
  assert.equal(room4.tiebreakerRound, 4);
  assert.equal(room4.players[2].eliminated, true, 'p3 falló en desempate parcial y queda eliminado');
  assert.deepEqual(room4.roundTurnOrder, ['p1', 'p2']);

  // Tiebreaker Round 4: p1 succeeds, p2 fails => p1 WINS!
  playCard(room4, 'p1', 'tb4_p1', 0, 'tb4_1', deterministicRng()); // 1300 at start (OK)
  playCard(room4, 'p2', 'tb4_p2', 0, 'tb4_2', deterministicRng()); // 2050 at start (FAIL)
  assert.equal(room4.phase, 'FINISHED');
  assert.equal(room4.winnerId, 'p1');
  assert.equal(room4.players[1].eliminated, true);

  // Verify rematch cleanly resets room back to LOBBY
  resetRoomForRematch(room4, 'p1', 'rematch_1');
  assert.equal(room4.phase, 'LOBBY');
  assert.equal(room4.timeline.length, 0);
  assert.equal(room4.players.every((p) => !p.eliminated && p.hand.length === 0), true);
});

test('Protección estricta de fechas ocultas: cero filtración de año, certeza o fuente en cartas de manos', () => {
  const room = setupThreePlayerRoom(getMasterDeckCards());
  startGame(room, 'p1', 'start_sec', deterministicRng());

  const publicState = sanitizeRoomForClient(room);
  const forbiddenHiddenFields = [
    'year',
    'dateApproximate',
    'dateCertainty',
    'source',
    'sourceUrl',
    'historicalQualification',
    'referenceYearRationale',
  ];

  // Every player's hand is visible (public), yet MUST NOT contain any hidden documentary fields
  for (const player of publicState.players) {
    assert.equal(player.hand.length, 4);
    for (const card of player.hand) {
      for (const field of forbiddenHiddenFields) {
        assert.equal(field in card, false, `La carta en mano jamás debe incluir el campo ${field}`);
      }
      assert.ok(card.id && card.title && card.illustrationId);
    }
  }

  // Timeline starter card MUST include revealed year and source
  assert.equal(publicState.timeline.length, 1);
  assert.equal(typeof publicState.timeline[0].year, 'number');
  assert.ok(publicState.timeline[0].source.length > 0);

  // Verify drawPile / discardPile arrays are never exposed on publicState
  assert.equal('drawPile' in publicState, false);
  assert.equal('discardPile' in publicState, false);
  assert.equal('deckTemplate' in publicState, false);
});

test('Regla de 55 cartas por partida: selección aleatoria uniforme de 55 únicas de 105 (2 a 6 jugadores) y nueva selección en revancha', () => {
  const master = getMasterDeckCards();
  assert.equal(master.length, 105);
  assert.equal(MATCH_DECK_SIZE, 55);

  // 1. Verify exact 55-card inclusive pool for every valid player count (2, 3, 4, 5, 6)
  for (let playerCount = 2; playerCount <= 6; playerCount++) {
    const room = createRoomState(
      `PL${playerCount}000`,
      { id: 'p1', nickname: 'Jug1', avatarId: 'explorer', firebaseUid: null, sessionToken: 't1' },
      master
    );
    for (let idx = 2; idx <= playerCount; idx++) {
      addPlayerToRoom(room, {
        id: `p${idx}`,
        nickname: `Jug${idx}`,
        avatarId: 'inventor',
        firebaseUid: null,
        sessionToken: `t${idx}`,
      });
      setPlayerReady(room, `p${idx}`, true);
    }

    startGame(room, 'p1', `start_${playerCount}`, deterministicRng());

    const allMatchCards = [
      ...room.timeline,
      ...room.players.flatMap((p) => p.hand),
      ...room.drawPile,
      ...room.discardPile,
    ];
    const uniqueIds = new Set(allMatchCards.map((c) => c.id));

    assert.equal(allMatchCards.length, 55, `Con ${playerCount} jugadores el total en partida debe ser exactamente 55`);
    assert.equal(uniqueIds.size, 55, `Las 55 cartas con ${playerCount} jugadores deben ser únicas`);
    assert.equal(room.timeline.length, 1);
    assert.equal(room.drawPile.length, 55 - 1 - playerCount * 4);
    assert.equal(room.deckTemplate.length, 105, 'La colección global de 105 cartas nunca se modifica');
  }

  // 2. Verify uniform random selection across 200 simulated matches (all 105 cards selected with ~52.4% frequency)
  const counts = new Map<string, number>();
  for (const c of master) counts.set(c.id, 0);

  let seed = 1337;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let run = 0; run < 200; run++) {
    const r = setupThreePlayerRoom(master);
    startGame(r, 'p1', `run_${run}`, rng);
    const inMatch = [
      ...r.timeline,
      ...r.players.flatMap((p) => p.hand),
      ...r.drawPile,
    ];
    assert.equal(inMatch.length, 55);
    for (const c of inMatch) {
      counts.set(c.id, (counts.get(c.id) ?? 0) + 1);
    }
  }

  // Expected count per card = 200 * (55/105) ≈ 104.76 (σ ≈ 7.06). Every single card must appear with healthy uniform frequency.
  for (const [id, count] of counts.entries()) {
    assert.ok(
      count >= 70 && count <= 140,
      `Selección no uniforme detectada en ${id}: apareció ${count}/200 veces`
    );
  }

  // 3. Verify rematch generates a brand-new independent 55-card subset without mutating the 105-card catalog
  const rematchRoom = setupThreePlayerRoom(master);
  startGame(rematchRoom, 'p1', 'match_1', rng);
  const firstSubset = new Set([
    ...rematchRoom.timeline.map((c) => c.id),
    ...rematchRoom.players.flatMap((p) => p.hand.map((c) => c.id)),
    ...rematchRoom.drawPile.map((c) => c.id),
  ]);
  assert.equal(firstSubset.size, 55);

  // Finish match and trigger rematch
  rematchRoom.phase = 'FINISHED';
  rematchRoom.winnerId = 'p1';
  resetRoomForRematch(rematchRoom, 'p1', 'rematch_op');
  setPlayerReady(rematchRoom, 'p2', true);
  setPlayerReady(rematchRoom, 'p3', true);
  startGame(rematchRoom, 'p1', 'match_2', rng);

  const secondSubset = new Set([
    ...rematchRoom.timeline.map((c) => c.id),
    ...rematchRoom.players.flatMap((p) => p.hand.map((c) => c.id)),
    ...rematchRoom.drawPile.map((c) => c.id),
  ]);
  assert.equal(secondSubset.size, 55);
  assert.equal(rematchRoom.deckTemplate.length, 105);

  let differences = 0;
  for (const id of secondSubset) {
    if (!firstSubset.has(id)) differences++;
  }
  assert.ok(differences > 0, 'Cada revancha debe seleccionar un subconjunto independiente de 55 cartas');
});
