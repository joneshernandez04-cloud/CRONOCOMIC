import type {
  AvatarId,
  GamePhase,
  LastMoveResult,
  PlayerPublicState,
  PublicCard,
  RevealedCard,
  RoomPublicState,
  TiebreakerOutcome,
} from '../../shared/types.ts';
import type { HistoricalCardRecord } from '../data/historicalCards.ts';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const INITIAL_HAND_SIZE = 4;
export const MATCH_DECK_SIZE = 55;

export interface ServerPlayer {
  id: string;
  nickname: string;
  avatarId: AvatarId;
  firebaseUid: string | null;
  sessionToken: string;
  ready: boolean;
  connected: boolean;
  eliminated: boolean;
  seatIndex: number;
  hand: HistoricalCardRecord[];
  tiebreakerOutcome: TiebreakerOutcome;
}

export interface ServerRoomState {
  roomCode: string;
  version: number;
  phase: GamePhase;
  hostId: string;
  startingPlayerId: string;
  players: ServerPlayer[];
  /** Ordered list of active player IDs taking turns in the current round (clockwise). */
  roundTurnOrder: string[];
  /** Pointer inside roundTurnOrder for whose turn is active right now. */
  turnPointer: number;
  roundNumber: number;
  tiebreakerRound: number;
  timeline: HistoricalCardRecord[];
  drawPile: HistoricalCardRecord[];
  discardPile: HistoricalCardRecord[];
  lastDiscardedCard: HistoricalCardRecord | null;
  lastMove: LastMoveResult | null;
  winnerId: string | null;
  hadTiebreaker: boolean;
  processedActionIds: Set<string>;
  deckTemplate: HistoricalCardRecord[];
  createdAt: number;
}

export class GameRuleError extends Error {
  public readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = 'GameRuleError';
  }
}

export type RngFn = () => number;

export function shuffleCards<T>(items: readonly T[], rng: RngFn = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Strips ALL secret date/certainty/source information so unrevealed cards NEVER leak years to any client.
 */
export function toPublicCard(card: HistoricalCardRecord): PublicCard {
  return {
    id: card.id,
    title: card.title,
    description: card.description,
    category: card.category,
    illustrationId: card.illustrationId,
  };
}

export function toRevealedCard(card: HistoricalCardRecord): RevealedCard {
  const revealed: RevealedCard = {
    id: card.id,
    title: card.title,
    description: card.description,
    category: card.category,
    illustrationId: card.illustrationId,
    year: card.year,
    source: card.source,
  };
  if (card.dateApproximate !== undefined) revealed.dateApproximate = card.dateApproximate;
  if (card.dateCertainty !== undefined) revealed.dateCertainty = card.dateCertainty;
  if (card.sourceUrl !== undefined) revealed.sourceUrl = card.sourceUrl;
  if (card.historicalQualification !== undefined) {
    revealed.historicalQualification = card.historicalQualification;
  }
  if (card.referenceYearRationale !== undefined) {
    revealed.referenceYearRationale = card.referenceYearRationale;
  }
  return revealed;
}

export function sanitizeRoomForClient(room: ServerRoomState): RoomPublicState {
  const currentTurnPlayerId =
    (room.phase === 'PLAYING' || room.phase === 'TIEBREAKER') &&
    room.turnPointer >= 0 &&
    room.turnPointer < room.roundTurnOrder.length
      ? room.roundTurnOrder[room.turnPointer]
      : null;

  const publicPlayers: PlayerPublicState[] = room.players.map((p) => ({
    id: p.id,
    nickname: p.nickname,
    avatarId: p.avatarId,
    firebaseUid: p.firebaseUid,
    ready: p.ready,
    connected: p.connected,
    eliminated: p.eliminated,
    seatIndex: p.seatIndex,
    hand: p.hand.map(toPublicCard),
    tiebreakerOutcome: p.tiebreakerOutcome,
  }));

  return {
    roomCode: room.roomCode,
    version: room.version,
    phase: room.phase,
    hostId: room.hostId,
    startingPlayerId: room.startingPlayerId,
    players: publicPlayers,
    currentTurnPlayerId,
    roundNumber: room.roundNumber,
    tiebreakerRound: room.tiebreakerRound,
    timeline: room.timeline.map(toRevealedCard),
    drawPileCount: room.drawPile.length,
    discardPileCount: room.discardPile.length,
    lastDiscardedCard: room.lastDiscardedCard ? toRevealedCard(room.lastDiscardedCard) : null,
    lastMove: room.lastMove,
    winnerId: room.winnerId,
    hadTiebreaker: room.hadTiebreaker,
    createdAt: room.createdAt,
  };
}

export interface NewPlayerInput {
  id: string;
  nickname: string;
  avatarId: AvatarId;
  firebaseUid: string | null;
  sessionToken: string;
}

export function createRoomState(
  roomCode: string,
  hostInput: NewPlayerInput,
  deckTemplate: HistoricalCardRecord[]
): ServerRoomState {
  if (deckTemplate.length < MAX_PLAYERS * INITIAL_HAND_SIZE + 1) {
    throw new GameRuleError(
      'INSUFFICIENT_DECK',
      'El mazo debe contener suficientes cartas para hasta 6 jugadores.'
    );
  }

  const hostPlayer: ServerPlayer = {
    id: hostInput.id,
    nickname: hostInput.nickname,
    avatarId: hostInput.avatarId,
    firebaseUid: hostInput.firebaseUid,
    sessionToken: hostInput.sessionToken,
    ready: true,
    connected: true,
    eliminated: false,
    seatIndex: 0,
    hand: [],
    tiebreakerOutcome: null,
  };

  return {
    roomCode,
    version: 1,
    phase: 'LOBBY',
    hostId: hostPlayer.id,
    startingPlayerId: hostPlayer.id,
    players: [hostPlayer],
    roundTurnOrder: [],
    turnPointer: 0,
    roundNumber: 0,
    tiebreakerRound: 0,
    timeline: [],
    drawPile: [],
    discardPile: [],
    lastDiscardedCard: null,
    lastMove: null,
    winnerId: null,
    hadTiebreaker: false,
    processedActionIds: new Set<string>(),
    deckTemplate: deckTemplate.map((c) => ({ ...c })),
    createdAt: Date.now(),
  };
}

export function addPlayerToRoom(room: ServerRoomState, input: NewPlayerInput): ServerPlayer {
  if (room.phase !== 'LOBBY') {
    throw new GameRuleError(
      'GAME_ALREADY_STARTED',
      'La partida ya está en curso. Solo pueden reconectarse jugadores existentes.'
    );
  }
  if (room.players.length >= MAX_PLAYERS) {
    throw new GameRuleError('ROOM_FULL', 'La sala ya alcanzó el máximo de 6 jugadores.');
  }

  const duplicateName = room.players.some(
    (p) => p.nickname.toLowerCase() === input.nickname.trim().toLowerCase()
  );
  if (duplicateName) {
    throw new GameRuleError('DUPLICATE_NICKNAME', 'Ya existe un jugador con ese apodo en la sala.');
  }

  const player: ServerPlayer = {
    id: input.id,
    nickname: input.nickname.trim(),
    avatarId: input.avatarId,
    firebaseUid: input.firebaseUid,
    sessionToken: input.sessionToken,
    ready: false,
    connected: true,
    eliminated: false,
    seatIndex: room.players.length,
    hand: [],
    tiebreakerOutcome: null,
  };

  room.players.push(player);
  room.version += 1;
  return player;
}

export function removePlayerFromLobby(room: ServerRoomState, playerId: string): boolean {
  if (room.phase !== 'LOBBY') {
    // During an active game, mark player disconnected rather than destroying seat order
    const player = room.players.find((p) => p.id === playerId);
    if (player) {
      player.connected = false;
      room.version += 1;
    }
    return room.players.length === 0;
  }

  const idx = room.players.findIndex((p) => p.id === playerId);
  if (idx === -1) return room.players.length === 0;

  room.players.splice(idx, 1);
  room.players.forEach((p, i) => {
    p.seatIndex = i;
  });

  if (room.players.length === 0) {
    return true; // room is now empty
  }

  if (room.hostId === playerId) {
    room.hostId = room.players[0].id;
    room.players[0].ready = true;
  }
  if (room.startingPlayerId === playerId) {
    room.startingPlayerId = room.players[0].id;
  }

  room.version += 1;
  return false;
}

export function setPlayerReady(room: ServerRoomState, playerId: string, ready: boolean): void {
  if (room.phase !== 'LOBBY') {
    throw new GameRuleError('INVALID_PHASE', 'Solo puedes cambiar el estado listo en la sala de espera.');
  }
  const player = room.players.find((p) => p.id === playerId);
  if (!player) {
    throw new GameRuleError('PLAYER_NOT_FOUND', 'Jugador no encontrado en la sala.');
  }
  player.ready = ready;
  room.version += 1;
}

export function setStartingPlayer(
  room: ServerRoomState,
  requesterId: string,
  targetPlayerId: string
): void {
  if (room.phase !== 'LOBBY') {
    throw new GameRuleError('INVALID_PHASE', 'El jugador inicial solo se elige antes de empezar.');
  }
  if (room.hostId !== requesterId) {
    throw new GameRuleError('ONLY_HOST', 'Solo el anfitrión puede indicar quién es el jugador más joven.');
  }
  const target = room.players.find((p) => p.id === targetPlayerId);
  if (!target) {
    throw new GameRuleError('PLAYER_NOT_FOUND', 'El jugador seleccionado no está en la sala.');
  }
  room.startingPlayerId = target.id;
  room.version += 1;
}

/**
 * Builds clockwise turn order starting from `startingPlayerId`, filtered to non-eliminated players.
 */
export function buildClockwiseOrder(
  players: readonly ServerPlayer[],
  startingPlayerId: string,
  eligibleIds?: Set<string>
): string[] {
  if (players.length === 0) return [];
  const startIdx = Math.max(
    0,
    players.findIndex((p) => p.id === startingPlayerId)
  );
  const order: string[] = [];
  for (let offset = 0; offset < players.length; offset++) {
    const p = players[(startIdx + offset) % players.length];
    if (p.eliminated) continue;
    if (eligibleIds && !eligibleIds.has(p.id)) continue;
    order.push(p.id);
  }
  return order;
}

/**
 * Draws one card from drawPile. If drawPile is empty, reshuffles discardPile into drawPile first.
 * Returns { card, reshuffled }.
 */
export function drawCardFromDeck(
  room: ServerRoomState,
  rng: RngFn = Math.random
): { card: HistoricalCardRecord | null; reshuffled: boolean } {
  let reshuffled = false;

  if (room.drawPile.length === 0 && room.discardPile.length > 0) {
    room.drawPile = shuffleCards(room.discardPile, rng);
    room.discardPile = [];
    room.lastDiscardedCard = null;
    reshuffled = true;
  }

  if (room.drawPile.length === 0) {
    return { card: null, reshuffled };
  }

  const card = room.drawPile.shift()!;
  return { card, reshuffled };
}

export function startGame(
  room: ServerRoomState,
  requesterId: string,
  actionId: string,
  rng: RngFn = Math.random
): void {
  if (room.processedActionIds.has(actionId)) {
    return; // Idempotent replay
  }
  if (room.phase !== 'LOBBY') {
    throw new GameRuleError('INVALID_PHASE', 'La partida ya ha comenzado.');
  }
  if (room.hostId !== requesterId) {
    throw new GameRuleError('ONLY_HOST', 'Solo el anfitrión puede iniciar la partida.');
  }
  if (room.players.length < MIN_PLAYERS) {
    throw new GameRuleError('NOT_ENOUGH_PLAYERS', 'Se necesitan al menos 2 jugadores para comenzar.');
  }
  if (room.players.length > MAX_PLAYERS) {
    throw new GameRuleError('TOO_MANY_PLAYERS', 'El máximo permitido es de 6 jugadores.');
  }

  const notReady = room.players.filter((p) => !p.ready);
  if (notReady.length > 0) {
    throw new GameRuleError(
      'PLAYERS_NOT_READY',
      'Todos los jugadores deben marcarse como listos antes de iniciar.'
    );
  }

  const shuffledCatalog = shuffleCards(room.deckTemplate, rng);
  // Official CRONOCOMIC 4.0 match rule: draw exactly 55 unique cards from the 72-card catalog
  // (inclusive of all starting hands, the initial timeline seed, and the draw pile).
  // The remaining 17 cards stay strictly outside this match; smaller test decks keep all cards.
  const matchDeck =
    shuffledCatalog.length > MATCH_DECK_SIZE
      ? shuffledCatalog.slice(0, MATCH_DECK_SIZE)
      : shuffledCatalog;
  room.drawPile = matchDeck;
  room.discardPile = [];
  room.lastDiscardedCard = null;
  room.lastMove = null;
  room.winnerId = null;
  room.hadTiebreaker = false;
  room.tiebreakerRound = 0;

  // Deal 4 cards to each player in clockwise order
  const order = buildClockwiseOrder(room.players, room.startingPlayerId);
  for (const player of room.players) {
    player.hand = [];
    player.eliminated = false;
    player.tiebreakerOutcome = null;
  }

  for (let round = 0; round < INITIAL_HAND_SIZE; round++) {
    for (const pid of order) {
      const player = room.players.find((p) => p.id === pid)!;
      const { card } = drawCardFromDeck(room, rng);
      if (!card) {
        throw new GameRuleError('DECK_EXHAUSTED', 'No hay suficientes cartas para repartir.');
      }
      player.hand.push(card);
    }
  }

  // Place 1 starter card in the center of the table (date revealed)
  const { card: starterCard } = drawCardFromDeck(room, rng);
  if (!starterCard) {
    throw new GameRuleError('DECK_EXHAUSTED', 'No hay cartas disponibles para iniciar la línea temporal.');
  }

  room.timeline = [starterCard];
  room.phase = 'PLAYING';
  room.roundNumber = 1;
  room.roundTurnOrder = order;
  room.turnPointer = 0;
  room.processedActionIds.add(actionId);
  room.version += 1;
}

/**
 * Core chronological validation:
 * - Slot 0: before timeline[0] => cardYear <= timeline[0].year
 * - Slot N (timeline.length): after timeline[N-1] => timeline[N-1].year <= cardYear
 * - Slot i (between i-1 and i): timeline[i-1].year <= cardYear <= timeline[i].year
 *
 * Equal years automatically pass when placed immediately to the left or right of the matching year!
 */
export function validateChronologicalPlacement(
  timeline: readonly Pick<HistoricalCardRecord, 'year'>[],
  cardYear: number,
  insertIndex: number
): boolean {
  if (!Number.isInteger(insertIndex) || insertIndex < 0 || insertIndex > timeline.length) {
    return false;
  }
  const leftYear = insertIndex > 0 ? timeline[insertIndex - 1].year : -Infinity;
  const rightYear = insertIndex < timeline.length ? timeline[insertIndex].year : Infinity;
  return leftYear <= cardYear && cardYear <= rightYear;
}

function dealTiebreakerCards(room: ServerRoomState, contenderIds: string[], rng: RngFn): boolean {
  let anyReshuffled = false;
  for (const pid of contenderIds) {
    const player = room.players.find((p) => p.id === pid);
    if (!player) continue;
    player.tiebreakerOutcome = 'PENDING';
    const { card, reshuffled } = drawCardFromDeck(room, rng);
    if (reshuffled) anyReshuffled = true;
    player.hand = card ? [card] : [];
  }
  return anyReshuffled;
}

function resolveEndOfNormalRound(room: ServerRoomState, rng: RngFn): boolean {
  const activePlayers = room.players.filter((p) => !p.eliminated);
  const emptiedPlayers = activePlayers.filter((p) => p.hand.length === 0);

  if (emptiedPlayers.length === 0) {
    // Normal progression to next round
    room.roundNumber += 1;
    room.roundTurnOrder = buildClockwiseOrder(room.players, room.startingPlayerId);
    room.turnPointer = 0;
    return false;
  }

  if (emptiedPlayers.length === 1) {
    // Single winner!
    room.phase = 'FINISHED';
    room.winnerId = emptiedPlayers[0].id;
    room.roundTurnOrder = [];
    room.turnPointer = 0;
    return false;
  }

  // Two or more players emptied their hand in the SAME round => Official Tiebreaker!
  const contenderSet = new Set(emptiedPlayers.map((p) => p.id));
  for (const p of room.players) {
    if (!contenderSet.has(p.id)) {
      p.eliminated = true;
      p.tiebreakerOutcome = null;
    }
  }

  room.phase = 'TIEBREAKER';
  room.hadTiebreaker = true;
  room.tiebreakerRound = 1;
  room.roundNumber += 1;
  room.roundTurnOrder = buildClockwiseOrder(room.players, room.startingPlayerId, contenderSet);
  room.turnPointer = 0;

  return dealTiebreakerCards(room, room.roundTurnOrder, rng);
}

function resolveEndOfTiebreakerRound(room: ServerRoomState, rng: RngFn): boolean {
  const contenders = room.roundTurnOrder
    .map((id) => room.players.find((p) => p.id === id))
    .filter((p): p is ServerPlayer => Boolean(p && !p.eliminated));

  const succeeded = contenders.filter((p) => p.tiebreakerOutcome === 'CORRECT');
  const failed = contenders.filter((p) => p.tiebreakerOutcome !== 'CORRECT');

  if (succeeded.length === 1) {
    // Exactly one contender succeeded => Winner!
    for (const p of failed) {
      p.eliminated = true;
    }
    room.phase = 'FINISHED';
    room.winnerId = succeeded[0].id;
    room.roundTurnOrder = [];
    room.turnPointer = 0;
    return false;
  }

  // If ALL succeeded OR ALL failed => nobody eliminated, play another tiebreaker round
  // If SOME succeeded (more than 1) => those who failed are eliminated
  let nextContenderIds: string[];
  if (succeeded.length === 0 || succeeded.length === contenders.length) {
    nextContenderIds = contenders.map((p) => p.id);
  } else {
    for (const p of failed) {
      p.eliminated = true;
    }
    nextContenderIds = succeeded.map((p) => p.id);
  }

  const nextSet = new Set(nextContenderIds);
  room.tiebreakerRound += 1;
  room.roundNumber += 1;
  room.roundTurnOrder = buildClockwiseOrder(room.players, room.startingPlayerId, nextSet);
  room.turnPointer = 0;

  return dealTiebreakerCards(room, room.roundTurnOrder, rng);
}

export function playCard(
  room: ServerRoomState,
  playerId: string,
  cardId: string,
  insertIndex: number,
  actionId: string,
  rng: RngFn = Math.random
): LastMoveResult {
  if (room.processedActionIds.has(actionId)) {
    if (room.lastMove && room.lastMove.actionId === actionId) {
      return room.lastMove;
    }
    throw new GameRuleError('DUPLICATE_ACTION', 'Esta jugada ya fue procesada.');
  }

  if (room.phase !== 'PLAYING' && room.phase !== 'TIEBREAKER') {
    throw new GameRuleError('INVALID_PHASE', 'No se pueden jugar cartas en esta fase.');
  }

  const expectedPlayerId = room.roundTurnOrder[room.turnPointer];
  if (expectedPlayerId !== playerId) {
    throw new GameRuleError('NOT_YOUR_TURN', 'Aún no es tu turno.');
  }

  const player = room.players.find((p) => p.id === playerId);
  if (!player || player.eliminated) {
    throw new GameRuleError('PLAYER_NOT_ACTIVE', 'El jugador no está activo en esta ronda.');
  }

  const cardIdx = player.hand.findIndex((c) => c.id === cardId);
  if (cardIdx === -1) {
    throw new GameRuleError('CARD_NOT_IN_HAND', 'La carta seleccionada no pertenece a tu mano.');
  }

  if (!Number.isInteger(insertIndex) || insertIndex < 0 || insertIndex > room.timeline.length) {
    throw new GameRuleError('INVALID_SLOT', 'La posición elegida en la línea temporal no es válida.');
  }

  const [playedCard] = player.hand.splice(cardIdx, 1);
  const isCorrect = validateChronologicalPlacement(room.timeline, playedCard.year, insertIndex);

  let drewReplacement = false;
  let deckReshuffled = false;

  if (isCorrect) {
    // Card remains permanently in the shared timeline with date revealed
    room.timeline.splice(insertIndex, 0, playedCard);
    if (room.phase === 'TIEBREAKER') {
      player.tiebreakerOutcome = 'CORRECT';
    }
  } else {
    // Incorrect placement: card goes to discard pile
    room.discardPile.push(playedCard);
    room.lastDiscardedCard = playedCard;

    if (room.phase === 'PLAYING') {
      // Player immediately draws 1 new card with hidden date
      const drawResult = drawCardFromDeck(room, rng);
      deckReshuffled = drawResult.reshuffled;
      if (drawResult.card) {
        player.hand.push(drawResult.card);
        drewReplacement = true;
      }
    } else if (room.phase === 'TIEBREAKER') {
      // In tiebreaker, failing ends this contender's attempt for the tiebreaker round (no mid-round replacement)
      player.tiebreakerOutcome = 'FAILED';
    }
  }

  // Advance turn clockwise or evaluate end of round
  room.turnPointer += 1;
  if (room.turnPointer >= room.roundTurnOrder.length) {
    const tiebreakReshuffled =
      room.phase === 'PLAYING'
        ? resolveEndOfNormalRound(room, rng)
        : resolveEndOfTiebreakerRound(room, rng);
    if (tiebreakReshuffled) {
      deckReshuffled = true;
    }
  }

  const moveResult: LastMoveResult = {
    actionId,
    playerId: player.id,
    playerNickname: player.nickname,
    card: toRevealedCard(playedCard),
    insertIndex,
    correct: isCorrect,
    drewReplacement,
    deckReshuffled,
    phaseAfter: room.phase,
    timestamp: Date.now(),
  };

  room.lastMove = moveResult;
  room.processedActionIds.add(actionId);
  room.version += 1;
  return moveResult;
}

export function resetRoomForRematch(
  room: ServerRoomState,
  requesterId: string,
  actionId: string
): void {
  if (room.processedActionIds.has(actionId)) {
    return;
  }
  if (room.phase !== 'FINISHED') {
    throw new GameRuleError('INVALID_PHASE', 'Solo se puede reiniciar una partida terminada.');
  }
  if (room.hostId !== requesterId) {
    throw new GameRuleError('ONLY_HOST', 'Solo el anfitrión puede preparar una nueva partida.');
  }

  room.phase = 'LOBBY';
  room.roundNumber = 0;
  room.tiebreakerRound = 0;
  room.roundTurnOrder = [];
  room.turnPointer = 0;
  room.timeline = [];
  room.drawPile = [];
  room.discardPile = [];
  room.lastDiscardedCard = null;
  room.lastMove = null;
  room.winnerId = null;
  room.hadTiebreaker = false;

  for (const p of room.players) {
    p.hand = [];
    p.eliminated = false;
    p.tiebreakerOutcome = null;
    p.ready = p.id === room.hostId;
  }

  room.processedActionIds.add(actionId);
  room.version += 1;
}
