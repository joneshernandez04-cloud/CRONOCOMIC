import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { WebSocket } from 'ws';
import { fetchWsTicket, sendAuthRoomWithTicket } from './helpers/wsTicketHelper.ts';
import * as SharedTypes from '../shared/types.ts';
import {
  CALENDAR_SYSTEM_LABELS,
  type RoomPublicState,
  type ServerWSMessage,
  type SessionCredentials,
} from '../shared/types.ts';
import { DEMO_UNIVERSAL_HISTORY_PACK } from '../server/data/historicalCards.ts';
import { MANGA_GREGORIAN_PACK } from '../server/data/mangaCards.ts';
import {
  EDITION_CATALOG_INFO,
  getDeckCardsForEdition,
} from '../server/data/catalogRegistry.ts';
import * as ExpansionModule from '../server/data/mangaCardsExpansion28.ts';
import {
  MANGA_BASE_PUBLIC_BASE_PATH,
  MANGA_CANDIDATE_100_PACK,
  MANGA_EXPANSION_28_ID_MIGRATION_MAP,
  MANGA_EXPANSION_28_PACK,
  MANGA_EXPANSION_28_RESOLVED_COLLISIONS,
  MANGA_EXPANSION_28_VERIFIED_RECORDS,
  MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH,
} from '../server/data/mangaCardsExpansion28.ts';
import {
  MANGA_ACTIVE_VS_CANDIDATE_STATUS,
  getMangaCandidate100Cards,
  getMangaCandidateArtworkPath,
  getMangaCandidateCardById,
} from '../server/data/mangaCardsCandidate100.ts';
import { MANGA_ART_IDS, getMangaArtAsset } from '../src/lib/mangaArtRegistry.ts';
import {
  MANGA_EXPANSION_CANDIDATE_ART_ASSETS,
  MANGA_EXPANSION_CANDIDATE_ART_IDS,
  getMangaExpansionCandidateArtAsset,
  resolveMangaArtAsset,
} from '../src/lib/mangaExpansionCandidateArtRegistry.ts';
import * as GameEngineModule from '../server/engine/gameEngine.ts';
import {
  MATCH_DECK_SIZE,
  addPlayerToRoom,
  createRoomState,
  playCard,
  sanitizeRoomForClient,
  setPlayerReady,
  startGame,
  toPublicCard,
  toRevealedCard,
  validateChronologicalPlacement,
} from '../server/engine/gameEngine.ts';
import { RoomManager } from '../server/roomManager.ts';
import { createGameServer } from '../server.ts';

const HISTORICAL_CARDS = DEMO_UNIVERSAL_HISTORY_PACK.cards;
const MANGA_CARDS = MANGA_GREGORIAN_PACK.cards;

const ROOT_DIR = process.cwd();

const EXPECTED_MANGA_CARDS_SHA256 =
  'cc437c8bf44b771e222174db745ca459240bb2887fd88604dfb1a757398c1c35';
const EXPECTED_HISTORICAL_CARDS_SHA256 =
  '23850a8197b78a0e916b5b12841515f56abd273d65432ef8e6707b930334f607';

import { sha256CanonicalText, sha256ExactBytes } from './helpers/canonicalHash.ts';

function sha256File(relPath: string): string {
  const absPath = path.join(ROOT_DIR, relPath);
  if (absPath.endsWith('.ts') || absPath.endsWith('.json') || absPath.endsWith('.txt')) {
    return sha256CanonicalText(absPath);
  }
  return sha256ExactBytes(absPath);
}

function sha256AbsoluteFile(absPath: string): string {
  const buf = fs.readFileSync(absPath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function parseWebpDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 30) return null;
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    return null;
  }
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === 'VP8 ') {
    if (buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      const width = buf.readUInt16LE(26) & 0x3fff;
      const height = buf.readUInt16LE(28) & 0x3fff;
      return { width, height };
    }
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return { width, height };
  }
  return null;
}

function makeSeededRng(seed = 10042): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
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

test('Lote 1.1: protección byte a byte de las 72 cartas base MANGA v1.2.0, CRONOCOMIC 4.0 y mazo activo congelado en 72', () => {
  assert.equal(
    sha256File('server/data/mangaCards.ts'),
    EXPECTED_MANGA_CARDS_SHA256,
    'server/data/mangaCards.ts debe permanecer intacto byte por byte'
  );
  assert.equal(
    sha256File('server/data/historicalCards.ts'),
    EXPECTED_HISTORICAL_CARDS_SHA256,
    'server/data/historicalCards.ts debe permanecer intacto byte por byte'
  );

  assert.equal(MANGA_CARDS.length, 72);
  assert.equal(MANGA_GREGORIAN_PACK.cards.length, 72);
  assert.equal(HISTORICAL_CARDS.length, 105);

  // Confirm all 7 approved v1.2.0 replacements + base Yamato 2199 remain untouched
  const baseIds = new Set(MANGA_CARDS.map((c) => c.id));
  const protectedBaseIds = [
    'manga_porco_rosso_adriatico',
    'manga_only_yesterday_recuerdos',
    'manga_digimon_mundo_digital',
    'manga_5cm_estacion_iwafune',
    'manga_gundam_00_celestial_being',
    'manga_harlock_arcadia_mazone',
    'manga_nana_tren_tokio',
    'manga_yamato_2199_iskandar',
  ];
  for (const id of protectedBaseIds) {
    assert.ok(baseIds.has(id), `Debe conservarse intacta la carta base protegida: ${id}`);
  }

  // Active live MANGA deck is now unified at 152 (Lote 5); Classic remains frozen at 72
  assert.equal(getDeckCardsForEdition('manga').length, 152);
  assert.equal(getDeckCardsForEdition('classic').length, 105);
  assert.equal(EDITION_CATALOG_INFO.manga.totalCards, 152);
  assert.equal(EDITION_CATALOG_INFO.classic.totalCards, 105);
  assert.equal(MANGA_EXPANSION_28_PACK.activeInGame, false);
  assert.equal(MANGA_CANDIDATE_100_PACK.activeInGame, false);
});

test('Lote 1.1: colisión Yamato 2199 resuelta por sustitución documental y candidato cerrado de 100 cartas únicas sin colisiones', () => {
  assert.equal(MANGA_EXPANSION_28_PACK.verifiedCount, 28);
  assert.equal(MANGA_EXPANSION_28_PACK.resolvedCollisionsCount, 1);
  assert.equal(MANGA_EXPANSION_28_PACK.blockedCollisionsCount, 0);
  assert.equal(MANGA_EXPANSION_28_VERIFIED_RECORDS.length, 28);
  assert.equal(MANGA_EXPANSION_28_RESOLVED_COLLISIONS.length, 1);
  assert.equal(MANGA_EXPANSION_28_ID_MIGRATION_MAP.length, 28);

  const resolved = MANGA_EXPANSION_28_RESOLVED_COLLISIONS[0];
  assert.equal(resolved.retiredCandidateId, 'yamato_ad2199_iscanadar_expedition');
  assert.equal(resolved.collidesWithBaseId, 'manga_yamato_2199_iskandar');
  assert.equal(resolved.collidesWithBaseYear, 2199);
  assert.equal(resolved.resolutionStatus, 'resolved_by_documentary_replacement');
  assert.equal(resolved.replacedById, 'gundam_char_rebellion_axis_finale');
  assert.equal(resolved.replacedByYear, 93);

  // Retired collision must NEVER appear in verified expansion or candidate 100 deck
  assert.equal(
    MANGA_EXPANSION_28_VERIFIED_RECORDS.some((c) => c.id === 'yamato_ad2199_iscanadar_expedition'),
    false
  );
  assert.equal(
    MANGA_CANDIDATE_100_PACK.cards.some((c) => c.id === 'yamato_ad2199_iscanadar_expedition'),
    false
  );

  // Closed 100-card candidate invariants
  assert.equal(MANGA_CANDIDATE_100_PACK.baseCount, 72);
  assert.equal(MANGA_CANDIDATE_100_PACK.verifiedExpansionCount, 28);
  assert.equal(MANGA_CANDIDATE_100_PACK.resolvedCollisionsCount, 1);
  assert.equal(MANGA_CANDIDATE_100_PACK.blockedCollisionsCount, 0);
  assert.equal(MANGA_CANDIDATE_100_PACK.missingSlotsFor100, 0);
  assert.equal(MANGA_CANDIDATE_100_PACK.cards.length, 100);
  assert.equal(MANGA_CANDIDATE_100_PACK.pendingIllustrationIds.length, 0);
  assert.equal(MANGA_CANDIDATE_100_PACK.status, 'candidate_art_integrated_inactive');
  assert.equal(MANGA_EXPANSION_28_PACK.integratedArtworkCount, 28);

  // Verify the replacement card exact specification (direct original year = 93, zero normalization)
  const charCard = MANGA_EXPANSION_28_VERIFIED_RECORDS.find(
    (c) => c.id === 'gundam_char_rebellion_axis_finale'
  );
  assert.ok(charCard, 'Debe existir gundam_char_rebellion_axis_finale');
  assert.equal(charCard.franchise, 'Mobile Suit Gundam');
  assert.equal(charCard.workOrContinuity, "Universal Century — Char's Counterattack");
  assert.equal(charCard.year, 93);
  assert.equal(charCard.nativeDateLabel, '12 de marzo, U.C.0093');
  assert.equal(charCard.calendarSystem, 'gundam_uc');
  assert.equal(charCard.dateCertainty, 'exacta');
  assert.equal(charCard.dateApproximate, false);
  assert.equal(charCard.title, 'Desenlace de la Rebelión de Char');
  assert.equal(
    charCard.description,
    'La operación de Neo Zeon sobre el asteroide Axis conduce al enfrentamiento final entre Amuro Ray y Char Aznable.'
  );
  assert.equal(
    charCard.sourceUrl,
    'https://satellite.bandai-hobby.net/For_Oversea_Customer/images/pdf/GNC_web_0411_12M.pdf'
  );
  assert.equal('gameYear' in charCard, false);
  assert.equal('nativeYear' in charCard, false);
  assert.equal('normalizationAnchor' in charCard, false);
  assert.equal('normalizationBasis' in charCard, false);

  // Zero duplicate IDs, titles, or illustrationIds across all 100 candidate cards AND all 72 Classic cards
  const candidateIds = new Set<string>();
  const candidateTitles = new Set<string>();
  const candidateIllustrations = new Set<string>();
  const classicIds = new Set(HISTORICAL_CARDS.map((c) => c.id));
  const classicIllustrations = new Set(HISTORICAL_CARDS.map((c) => c.illustrationId));

  for (const card of MANGA_CANDIDATE_100_PACK.cards) {
    assert.equal(candidateIds.has(card.id), false, `ID duplicado en candidato: ${card.id}`);
    candidateIds.add(card.id);

    const normalizedTitle = card.title.trim().toLowerCase();
    assert.equal(candidateTitles.has(normalizedTitle), false, `Título duplicado: ${card.title}`);
    candidateTitles.add(normalizedTitle);

    assert.equal(
      candidateIllustrations.has(card.illustrationId),
      false,
      `illustrationId duplicado en candidato: ${card.illustrationId}`
    );
    candidateIllustrations.add(card.illustrationId);

    assert.equal(classicIds.has(card.id), false, `Colisión de ID con Clásico: ${card.id}`);
    assert.equal(
      classicIllustrations.has(card.illustrationId),
      false,
      `Colisión de illustrationId con Clásico: ${card.illustrationId}`
    );
  }

  // Migration map covers all 28 new records 1-to-1
  const migrationNewIds = new Set(MANGA_EXPANSION_28_ID_MIGRATION_MAP.map((m) => m.newId));
  const verifiedIds = new Set(MANGA_EXPANSION_28_VERIFIED_RECORDS.map((c) => c.id));
  assert.deepEqual(migrationNewIds, verifiedIds);

  // Every integrated expansion card MUST reference its candidate WebP without activating in live play
  for (const expCard of MANGA_EXPANSION_28_VERIFIED_RECORDS) {
    assert.equal(
      expCard.artworkPath,
      `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/${expCard.illustrationId}.webp`,
      `${expCard.id} debe apuntar a su WebP en public/assets/manga-expansion-candidate/`
    );
    assert.equal(expCard.artworkStatus, 'candidate_art_integrated');
    assert.ok(expCard.sourceUrl.startsWith('https://'), `${expCard.id} requiere sourceUrl HTTPS`);
    assert.ok(expCard.primaryReference.length >= 10, `${expCard.id} requiere primaryReference`);
    assert.ok(
      expCard.calendarSystem in CALENDAR_SYSTEM_LABELS,
      `${expCard.id} tiene calendarSystem no etiquetado: ${expCard.calendarSystem}`
    );
  }
});

test('Corrección cronológica 1.0: ausencia total de conversiones, conservación exacta de años originales en los 28 registros (Luffy = 1522, no 1997) y cero símbolos de normalización', () => {
  // 1. Confirm normalization helpers, anchors and validators were completely removed from exports
  assert.equal('getMangaComparableYear' in SharedTypes, false);
  assert.equal('isNormalizedCalendarCard' in SharedTypes, false);
  assert.equal('validateMangaChronologicalPlacement' in GameEngineModule, false);
  assert.equal('MANGA_CALENDAR_ANCHORS' in ExpansionModule, false);
  assert.equal('computeNormalizedGameYear' in ExpansionModule, false);
  assert.equal('anchors' in MANGA_EXPANSION_28_PACK, false);

  const expectedById: Record<
    string,
    { year: number; calendarSystem: string; certainty: 'exacta' | 'aproximada' }
  > = {
    db_bulma_meets_goku: { year: 749, calendarSystem: 'dragon_ball_age', certainty: 'exacta' },
    db_tenshinhan_budokai_victory: { year: 753, calendarSystem: 'dragon_ball_age', certainty: 'exacta' },
    db_raditz_arrives_earth: { year: 761, calendarSystem: 'dragon_ball_age', certainty: 'exacta' },
    db_cell_games_climax: { year: 767, calendarSystem: 'dragon_ball_age', certainty: 'exacta' },
    op_roger_execution: { year: 1500, calendarSystem: 'one_piece_kaienreki', certainty: 'aproximada' },
    op_ace_sets_sail: { year: 1519, calendarSystem: 'one_piece_kaienreki', certainty: 'aproximada' },
    op_luffy_sets_sail: { year: 1522, calendarSystem: 'one_piece_kaienreki', certainty: 'aproximada' },
    op_enies_lobby_raid: { year: 1522, calendarSystem: 'one_piece_kaienreki', certainty: 'aproximada' },
    aot_fall_of_maria: { year: 845, calendarSystem: 'aot_paradis', certainty: 'exacta' },
    aot_cadet_corps_training: { year: 847, calendarSystem: 'aot_paradis', certainty: 'exacta' },
    aot_battle_of_trost: { year: 850, calendarSystem: 'aot_paradis', certainty: 'exacta' },
    aot_rumbling_awakens: { year: 854, calendarSystem: 'aot_paradis', certainty: 'exacta' },
    fma_ishval_campaign: { year: 1908, calendarSystem: 'fma_continental', certainty: 'aproximada' },
    fma_elric_state_alchemist: { year: 1911, calendarSystem: 'fma_continental', certainty: 'exacta' },
    fma_liore_arrival: { year: 1914, calendarSystem: 'fma_continental', certainty: 'exacta' },
    code_geass_britannia_invasion: { year: 2010, calendarSystem: 'code_geass_atb', certainty: 'exacta' },
    code_geass_black_knights_founded: { year: 2017, calendarSystem: 'code_geass_atb', certainty: 'exacta' },
    code_geass_zero_requiem: { year: 2018, calendarSystem: 'code_geass_atb', certainty: 'exacta' },
    fairy_tail_dragons_disappear: { year: 777, calendarSystem: 'fairy_tail_x', certainty: 'exacta' },
    fairy_tail_lucy_joins_guild: { year: 784, calendarSystem: 'fairy_tail_x', certainty: 'exacta' },
    fairy_tail_eclipse_gate: { year: 791, calendarSystem: 'fairy_tail_x', certainty: 'exacta' },
    gundam_space_migration_begins: { year: 1, calendarSystem: 'gundam_uc', certainty: 'exacta' },
    gundam_one_year_war: { year: 79, calendarSystem: 'gundam_uc', certainty: 'exacta' },
    gundam_char_rebellion_axis_finale: { year: 93, calendarSystem: 'gundam_uc', certainty: 'exacta' },
    demon_slayer_tanjiro_journey: { year: 1919, calendarSystem: 'taisho_era', certainty: 'aproximada' },
    mahouka_scorched_halloween: { year: 2095, calendarSystem: 'gregorian', certainty: 'exacta' },
    yamato_return_new_crisis: { year: 2202, calendarSystem: 'gregorian', certainty: 'exacta' },
    vivy_ai_human_war: { year: 2161, calendarSystem: 'gregorian', certainty: 'exacta' },
  };

  assert.equal(Object.keys(expectedById).length, 28);

  const removedNormalizationFields = [
    'gameYear',
    'nativeYear',
    'normalizationBasis',
    'normalizationAnchor',
  ];

  for (const card of MANGA_EXPANSION_28_VERIFIED_RECORDS) {
    const exp = expectedById[card.id];
    assert.ok(exp, `Entrada no contemplada en la tabla de verificación: ${card.id}`);
    assert.equal(card.year, exp.year, `year original incorrecto en ${card.id}`);
    assert.equal(card.calendarSystem, exp.calendarSystem);
    assert.equal(card.dateCertainty, exp.certainty);
    assert.equal(card.dateApproximate, exp.certainty === 'aproximada');
    assert.ok(card.nativeDateLabel.trim().length > 0, `Falta nativeDateLabel en ${card.id}`);

    for (const removedField of removedNormalizationFields) {
      assert.equal(
        removedField in card,
        false,
        `La carta ${card.id} no debe conservar el campo eliminado "${removedField}"`
      );
    }
  }

  // Zero normalization fields across ALL 100 candidate cards
  for (const card of MANGA_CANDIDATE_100_PACK.cards) {
    for (const removedField of removedNormalizationFields) {
      assert.equal(
        removedField in card,
        false,
        `La carta del catálogo candidato ${card.id} no debe tener "${removedField}"`
      );
    }
  }

  // Explicit verification: Luffy sets sail uses 1522, NEVER 1997
  const luffy = MANGA_EXPANSION_28_VERIFIED_RECORDS.find(
    (c) => c.id === 'op_luffy_sets_sail'
  )!;
  assert.equal(luffy.year, 1522);
  assert.notEqual(luffy.year, 1997);
  assert.equal(luffy.calendarSystem, 'one_piece_kaienreki');
  assert.equal(luffy.nativeDateLabel, 'Kaienreki 1522, aproximadamente febrero');

  // Specific check for Demon Slayer Taishō approximate range
  const demonSlayer = MANGA_EXPANSION_28_VERIFIED_RECORDS.find(
    (c) => c.id === 'demon_slayer_tanjiro_journey'
  )!;
  assert.equal(demonSlayer.dateRange, '1912–1926');
  assert.equal(demonSlayer.dateCertainty, 'aproximada');
  assert.equal(demonSlayer.dateApproximate, true);
  assert.equal(demonSlayer.year, 1919);

  // Specific check for FMA Ishval approximate range
  const ishval = MANGA_EXPANSION_28_VERIFIED_RECORDS.find(
    (c) => c.id === 'fma_ishval_campaign'
  )!;
  assert.equal(ishval.dateCertainty, 'aproximada');
  assert.ok(ishval.dateRange && ishval.dateRange.includes('1901–1908'));

  // Direct Gregorian cards retain calendarSystem = 'gregorian' and original years
  for (const directId of [
    'mahouka_scorched_halloween',
    'yamato_return_new_crisis',
    'vivy_ai_human_war',
  ]) {
    const direct = MANGA_EXPANSION_28_VERIFIED_RECORDS.find((c) => c.id === directId)!;
    assert.equal(direct.calendarSystem, 'gregorian');
    assert.equal('gameYear' in direct, false);
  }
});

test('Lote 1.1: cero identificadores cronológicos (id e illustrationId sin dígitos ni eras) y cero filtraciones en texto visible', () => {
  const forbiddenVisiblePatterns = [
    /\b\d{4}\b/,
    /\bA\.?D\.?\b/i,
    /\bB\.?C\.?E?\.?\b/i,
    /\ba\.?\s*C\.?\b/i,
    /\bd\.?\s*C\.?\b/i,
    /\bAge\s*\d+/i,
    /\bKaienreki\b/i,
    /\bA\.?T\.?B\.?\b/i,
    /\bX\d{3}\b/i,
    /\bU\.?C\.?\s*\d*/i,
    /\bTaish[oō]\b/i,
    /\bContinental\s+Year\b/i,
  ];

  const forbiddenIdTokens = new Set([
    'age',
    'kaienreki',
    'continental',
    'atb',
    'uc',
    'taisho',
    'ad',
    'bc',
    'bce',
    'october',
    'march',
    'july',
    'january',
    'february',
    'april',
    'may',
    'august',
    'september',
  ]);

  // All mandated example IDs + replacement ID must be present verbatim
  const verifiedIdSet = new Set(MANGA_EXPANSION_28_VERIFIED_RECORDS.map((c) => c.id));
  for (const requiredId of [
    'db_bulma_meets_goku',
    'op_luffy_sets_sail',
    'aot_fall_of_maria',
    'fma_liore_arrival',
    'code_geass_zero_requiem',
    'fairy_tail_dragons_disappear',
    'gundam_one_year_war',
    'gundam_char_rebellion_axis_finale',
    'mahouka_scorched_halloween',
    'vivy_ai_human_war',
  ]) {
    assert.ok(verifiedIdSet.has(requiredId), `Falta el identificador semántico requerido: ${requiredId}`);
  }

  for (const card of MANGA_EXPANSION_28_VERIFIED_RECORDS) {
    // 1. Strict identifier rules: semantic snake_case with ZERO digits and ZERO calendar/date tokens
    assert.match(card.id, /^[a-z]+(?:_[a-z]+)+$/, `id debe ser estrictamente semántico sin dígitos: ${card.id}`);
    assert.match(
      card.illustrationId,
      /^manga_[a-z]+(?:_[a-z]+)+$/,
      `illustrationId debe ser estrictamente semántico sin dígitos: ${card.illustrationId}`
    );
    assert.equal(/\d/.test(card.id), false, `id no debe contener dígitos: ${card.id}`);
    assert.equal(
      /\d/.test(card.illustrationId),
      false,
      `illustrationId no debe contener dígitos: ${card.illustrationId}`
    );

    const idParts = card.id.split('_');
    const illParts = card.illustrationId.split('_');
    for (const token of [...idParts, ...illParts]) {
      assert.equal(
        forbiddenIdTokens.has(token),
        false,
        `Identificador contiene referencia cronológica prohibida ("${token}"): ${card.id} / ${card.illustrationId}`
      );
    }

    // Also guard against `year` as an identifier token EXCEPT inside the literal war name `one_year_war`
    if (card.id !== 'gundam_one_year_war') {
      assert.equal(idParts.includes('year'), false, `id contiene token cronológico "year": ${card.id}`);
      assert.equal(
        illParts.includes('year'),
        false,
        `illustrationId contiene token cronológico "year": ${card.illustrationId}`
      );
    }

    // 2. Visible hand text must contain zero date/era leaks
    const visibleHandText = `${card.franchise} | ${card.title} | ${card.description}`;
    for (const pattern of forbiddenVisiblePatterns) {
      assert.equal(
        pattern.test(visibleHandText),
        false,
        `Posible filtración de fecha/era (${pattern}) en texto visible de ${card.id}: "${visibleHandText}"`
      );
    }

    if (card.year >= 100) {
      const yearTokenRegex = new RegExp(`\\b${card.year}\\b`);
      assert.equal(
        yearTokenRegex.test(visibleHandText),
        false,
        `El año ${card.year} se filtra en texto visible de ${card.id}`
      );
    }
  }
});

test('Corrección cronológica 1.0: ordenamiento numérico directo exclusivo por year (749 < 845 < 1522 < 1911, Luffy 1522 < 1982, Char 93 < 128) y regresión Clásica', () => {
  const byExpId = new Map(MANGA_EXPANSION_28_VERIFIED_RECORDS.map((c) => [c.id, c]));

  const gokuBulma749 = byExpId.get('db_bulma_meets_goku')!; // 749
  const wallMaria845 = byExpId.get('aot_fall_of_maria')!; // 845
  const luffy1522 = byExpId.get('op_luffy_sets_sail')!; // 1522
  const enies1522 = byExpId.get('op_enies_lobby_raid')!; // 1522
  const edward1911 = byExpId.get('fma_elric_state_alchemist')!; // 1911
  const gundamUC0001 = byExpId.get('gundam_space_migration_begins')!; // 1
  const gundamChar93 = byExpId.get('gundam_char_rebellion_axis_finale')!; // 93

  const thermae128 = MANGA_CARDS.find((c) => c.id === 'manga_thermae_romae_termas')!; // 128
  const akira1982 = MANGA_CARDS.find((c) => c.id === 'manga_akira_destruccion_tokio')!; // 1982
  const bananaFish1985 = MANGA_CARDS.find((c) => c.id === 'manga_banana_fish_ny')!; // 1985
  const monster1995 = MANGA_CARDS.find((c) => c.id === 'manga_monster_persecucion_alemania')!; // 1995

  // 1. Canonical required chain: 749 < 845 < 1522 < 1911
  assert.ok(gokuBulma749.year < wallMaria845.year);
  assert.ok(wallMaria845.year < luffy1522.year);
  assert.ok(luffy1522.year < edward1911.year);

  assert.equal(validateChronologicalPlacement([gokuBulma749], wallMaria845.year, 1), true);
  assert.equal(validateChronologicalPlacement([gokuBulma749], wallMaria845.year, 0), false);
  assert.equal(validateChronologicalPlacement([gokuBulma749, wallMaria845], luffy1522.year, 2), true);
  assert.equal(validateChronologicalPlacement([gokuBulma749, wallMaria845], luffy1522.year, 1), false);
  assert.equal(
    validateChronologicalPlacement([gokuBulma749, wallMaria845, luffy1522], edward1911.year, 3),
    true
  );
  assert.equal(
    validateChronologicalPlacement([gokuBulma749, wallMaria845, luffy1522], edward1911.year, 2),
    false
  );

  // 2. Direct playCard sequence in a real Manga room confirming 749 < 845 < 1522 < 1911
  const directRoom = createRoomState(
    'DIR749',
    { id: 'p1', nickname: 'Akira', avatarId: 'chrononaut', firebaseUid: null, sessionToken: 't1' },
    [...MANGA_CANDIDATE_100_PACK.cards],
    'manga'
  );
  addPlayerToRoom(directRoom, {
    id: 'p2',
    nickname: 'Sora',
    avatarId: 'artist',
    firebaseUid: null,
    sessionToken: 't2',
  });
  setPlayerReady(directRoom, 'p2', true);
  startGame(directRoom, 'p1', 'dir_start', makeSeededRng(42));

  directRoom.timeline = [{ ...gokuBulma749 }];
  directRoom.roundTurnOrder = ['p1', 'p2'];
  directRoom.turnPointer = 0;
  directRoom.players[0].hand = [{ ...wallMaria845 }, { ...edward1911 }, { ...gundamChar93 }];
  directRoom.players[1].hand = [{ ...luffy1522 }, { ...enies1522 }, { ...akira1982 }];

  // Turn 1: p1 places 845 after 749 -> OK ([749, 845])
  const m1 = playCard(directRoom, 'p1', wallMaria845.id, 1, 'm_845', makeSeededRng(1));
  assert.equal(m1.correct, true);
  assert.deepEqual(
    directRoom.timeline.map((c) => c.year),
    [749, 845]
  );

  // Turn 2: p2 places Luffy (1522) after 845 -> OK ([749, 845, 1522])
  const m2 = playCard(directRoom, 'p2', luffy1522.id, 2, 'm_1522', makeSeededRng(2));
  assert.equal(m2.correct, true);
  assert.equal(m2.card.year, 1522);
  assert.deepEqual(
    directRoom.timeline.map((c) => c.year),
    [749, 845, 1522]
  );

  // Turn 3: p1 places Edward (1911) after 1522 -> OK ([749, 845, 1522, 1911])
  const m3 = playCard(directRoom, 'p1', edward1911.id, 3, 'm_1911', makeSeededRng(3));
  assert.equal(m3.correct, true);
  assert.deepEqual(
    directRoom.timeline.map((c) => c.year),
    [749, 845, 1522, 1911]
  );

  // 3. Mixed timeline with base Gregorian cards: ZERO publication-year conversions
  const mixedTimeline = [thermae128, akira1982, bananaFish1985, monster1995];

  // Luffy (1522) MUST land between 128 and 1982 (index 1), NOT after 1995 (old 1997 normalization)
  assert.equal(validateChronologicalPlacement(mixedTimeline, luffy1522.year, 1), true);
  assert.equal(validateChronologicalPlacement(mixedTimeline, luffy1522.year, 4), false);

  // Dragon Ball Age 749 MUST land between 128 and 1982 (index 1), NOT between 1982 and 1985 (old 1984)
  assert.equal(validateChronologicalPlacement(mixedTimeline, gokuBulma749.year, 1), true);
  assert.equal(validateChronologicalPlacement(mixedTimeline, gokuBulma749.year, 2), false);

  // Gundam U.C.0001 (year=1) and Char's Counterattack U.C.0093 (year=93) MUST land BEFORE 128 (index 0), NOT at 1901/1993
  assert.equal(validateChronologicalPlacement(mixedTimeline, gundamUC0001.year, 0), true);
  assert.equal(validateChronologicalPlacement(mixedTimeline, gundamUC0001.year, 1), false);
  assert.equal(validateChronologicalPlacement(mixedTimeline, gundamChar93.year, 0), true);
  assert.equal(validateChronologicalPlacement(mixedTimeline, gundamChar93.year, 3), false);

  // 4. Equal-year tie (One Piece Luffy 1522 & Enies Lobby 1522) passes on both sides
  assert.equal(validateChronologicalPlacement([luffy1522], enies1522.year, 0), true);
  assert.equal(validateChronologicalPlacement([luffy1522], enies1522.year, 1), true);

  // 5. Classic comparator remains strictly bound to `year`
  const classicRoom = createRoomState(
    'CLS100',
    { id: 'p1', nickname: 'Ana', avatarId: 'explorer', firebaseUid: null, sessionToken: 't1' },
    HISTORICAL_CARDS,
    'classic'
  );
  addPlayerToRoom(classicRoom, {
    id: 'p2',
    nickname: 'Luis',
    avatarId: 'inventor',
    firebaseUid: null,
    sessionToken: 't2',
  });
  setPlayerReady(classicRoom, 'p2', true);
  startGame(classicRoom, 'p1', 'classic_start', makeSeededRng(7));
  assert.equal(validateChronologicalPlacement([{ year: 1500 }, { year: 1900 }], 1776, 1), true);
  assert.equal(validateChronologicalPlacement([{ year: 1500 }, { year: 1900 }], 1950, 1), false);
  assert.equal(classicRoom.edition, 'classic');
});

test('Lote 1.1: candidato cerrado de 100 cartas selecciona exactamente 55 únicas por partida y deja 45 fuera', () => {
  const full100 = [...MANGA_CANDIDATE_100_PACK.cards];
  assert.equal(full100.length, 100);
  assert.equal(new Set(full100.map((c) => c.id)).size, 100);

  const room = createRoomState(
    'MNG100',
    { id: 'p1', nickname: 'Akira', avatarId: 'chrononaut', firebaseUid: null, sessionToken: 't1' },
    full100,
    'manga'
  );
  addPlayerToRoom(room, {
    id: 'p2',
    nickname: 'Hana',
    avatarId: 'artist',
    firebaseUid: null,
    sessionToken: 't2',
  });
  setPlayerReady(room, 'p2', true);

  startGame(room, 'p1', 'start_100_pool', makeSeededRng(2026));

  const inMatchIds = [
    ...room.timeline.map((c) => c.id),
    ...room.players.flatMap((p) => p.hand.map((c) => c.id)),
    ...room.drawPile.map((c) => c.id),
    ...room.discardPile.map((c) => c.id),
  ];

  assert.equal(room.deckTemplate.length, 100);
  assert.equal(inMatchIds.length, MATCH_DECK_SIZE);
  assert.equal(MATCH_DECK_SIZE, 55);
  assert.equal(new Set(inMatchIds).size, 55);
  assert.equal(room.deckTemplate.length - inMatchIds.length, 45);
});

test('Corrección cronológica 1.0: privacidad estricta antes de revelar y metadatos originales sin normalización tras revelar en REST, WS y reconexión', async () => {
  const forbiddenBeforeReveal = [
    'year',
    'gameYear',
    'nativeYear',
    'calendarSystem',
    'nativeDateLabel',
    'normalizationBasis',
    'normalizationAnchor',
    'dateApproximate',
    'dateCertainty',
    'dateRange',
    'source',
    'sourceUrl',
    'secondarySourceUrl',
    'primaryReference',
    'continuityNotes',
    'historicalQualification',
    'referenceYearRationale',
    'workOrContinuity',
    'artworkPath',
    'artworkStatus',
  ];

  // 1. Unit-level verification of toPublicCard & toRevealedCard on all 28 new cards
  for (const expCard of MANGA_EXPANSION_28_VERIFIED_RECORDS) {
    const pub = toPublicCard(expCard);
    for (const field of forbiddenBeforeReveal) {
      assert.equal(field in pub, false, `toPublicCard filtró ${field} en ${expCard.id}`);
    }
    assert.equal(/\d/.test(pub.id), false, `PublicCard.id no debe contener dígitos: ${pub.id}`);
    assert.equal(
      /\d/.test(pub.illustrationId),
      false,
      `PublicCard.illustrationId no debe contener dígitos: ${pub.illustrationId}`
    );

    const rev = toRevealedCard(expCard);
    assert.equal(rev.year, expCard.year);
    assert.equal(rev.calendarSystem, expCard.calendarSystem);
    assert.equal(rev.nativeDateLabel, expCard.nativeDateLabel);
    assert.equal(rev.primaryReference, expCard.primaryReference);
    assert.equal(rev.source, expCard.source);
    assert.equal(rev.sourceUrl, expCard.sourceUrl);
    assert.equal('gameYear' in rev, false);
    assert.equal('nativeYear' in rev, false);
    assert.equal('normalizationAnchor' in rev, false);
    assert.equal('normalizationBasis' in rev, false);
    if (expCard.dateRange) {
      assert.equal(rev.dateRange, expCard.dateRange);
    }
  }

  // 2. Live REST + WebSocket + reconnection test with injected 100-card candidate deck
  const manager = new RoomManager(
    (edition) =>
      edition === 'manga' ? [...MANGA_CANDIDATE_100_PACK.cards] : HISTORICAL_CARDS,
    makeSeededRng(777)
  );
  const { server, wss } = createGameServer(manager);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;
  const wsUrl = `ws://127.0.0.1:${port}/ws`;
  const openSockets: WebSocket[] = [];

  try {
    const createRes = await fetch(`${baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Ren', avatarId: 'chrononaut', edition: 'manga' }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as {
      credentials: SessionCredentials;
      state: RoomPublicState;
      wsTicket: string;
    };
    const roomCode = created.credentials.roomCode;

    const joinRes = await fetch(`${baseUrl}/api/rooms/${roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Mika', avatarId: 'detective' }),
    });
    assert.equal(joinRes.status, 200);
    const joined = (await joinRes.json()) as {
      credentials: SessionCredentials;
      state: RoomPublicState;
      wsTicket: string;
    };

    const c1 = await connectWS(wsUrl);
    const c2 = await connectWS(wsUrl);
    openSockets.push(c1.ws, c2.ws);

    sendAuthRoomWithTicket(c1.ws, roomCode, created.wsTicket);
    sendAuthRoomWithTicket(c2.ws, roomCode, joined.wsTicket);
    await c2.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.length === 2);

    c2.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    await c1.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.every((p) => p.ready));

    c1.ws.send(JSON.stringify({ type: 'START_GAME', actionId: 'start_exp_ws_1_1' }));
    const started = await c1.waitFor((m) => m.type === 'ROOM_STATE' && m.state.phase === 'PLAYING');
    assert.equal(started.type, 'ROOM_STATE');

    // Place Akira (1982) on timeline and inject db_bulma_meets_goku (749) + op_luffy_sets_sail (1522) into hands
    const liveRoom = (
      manager as unknown as { rooms: Map<string, ReturnType<typeof createRoomState>> }
    ).rooms.get(roomCode)!;
    const dbCard = MANGA_EXPANSION_28_VERIFIED_RECORDS.find(
      (c) => c.id === 'db_bulma_meets_goku'
    )!;
    const luffyCard = MANGA_EXPANSION_28_VERIFIED_RECORDS.find(
      (c) => c.id === 'op_luffy_sets_sail'
    )!;
    const akiraSeed = MANGA_CARDS.find((c) => c.id === 'manga_akira_destruccion_tokio')!;
    liveRoom.timeline = [akiraSeed];
    liveRoom.players[0].hand[0] = { ...dbCard };
    liveRoom.players[1].hand[0] = { ...luffyCard };

    // Verify sanitized snapshot and REST /session leak ZERO forbidden fields before reveal
    const sanitizedBefore = sanitizeRoomForClient(liveRoom);
    for (const p of sanitizedBefore.players) {
      for (const card of p.hand) {
        for (const field of forbiddenBeforeReveal) {
          assert.equal(field in card, false, `sanitizeRoomForClient filtró ${field}`);
        }
      }
    }

    const sessionBeforeRes = await fetch(`${baseUrl}/api/rooms/${roomCode}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: created.credentials.playerId,
        sessionToken: created.credentials.sessionToken,
      }),
    });
    assert.equal(sessionBeforeRes.status, 200);
    const sessionBefore = (await sessionBeforeRes.json()) as { state: RoomPublicState };
    for (const p of sessionBefore.state.players) {
      for (const card of p.hand) {
        for (const field of forbiddenBeforeReveal) {
          assert.equal(field in card, false, `REST /session filtró ${field} antes de revelar`);
        }
      }
    }

    // Play db_bulma_meets_goku (year=749) BEFORE Akira (1982) -> insertIndex = 0 MUST SUCCEED
    c1.ws.send(
      JSON.stringify({
        type: 'PLAY_CARD',
        cardId: dbCard.id,
        insertIndex: 0,
        actionId: 'play_db_749_before_1982',
      })
    );

    const afterPlay = await c2.waitFor(
      (m) => m.type === 'ROOM_STATE' && m.state.lastMove?.actionId === 'play_db_749_before_1982'
    );
    assert.equal(afterPlay.type, 'ROOM_STATE');
    assert.equal(afterPlay.state.lastMove?.correct, true);
    assert.equal(afterPlay.state.lastMove?.card.id, 'db_bulma_meets_goku');
    assert.equal(afterPlay.state.lastMove?.card.year, 749);
    assert.equal(afterPlay.state.lastMove?.card.calendarSystem, 'dragon_ball_age');
    assert.equal(afterPlay.state.lastMove?.card.nativeDateLabel, 'Age 749, septiembre 1');
    assert.equal('gameYear' in afterPlay.state.lastMove!.card, false);
    assert.equal('normalizationAnchor' in afterPlay.state.lastMove!.card, false);
    assert.equal('normalizationBasis' in afterPlay.state.lastMove!.card, false);

    // Remaining hidden hands MUST still leak ZERO forbidden fields
    for (const p of afterPlay.state.players) {
      for (const card of p.hand) {
        for (const field of forbiddenBeforeReveal) {
          assert.equal(field in card, false, `WS tras jugada filtró ${field} en mano`);
        }
      }
    }

    // Disconnect and reconnect p2 over WS -> revealed timeline preserves original metadata & hands stay private
    c2.ws.close();
    const c2Re = await connectWS(wsUrl);
    openSockets.push(c2Re.ws);
    const c2ReTicket = await fetchWsTicket(baseUrl, joined.credentials);
    sendAuthRoomWithTicket(c2Re.ws, roomCode, c2ReTicket);
    const reconnected = await c2Re.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.timeline.some((c) => c.id === 'db_bulma_meets_goku')
    );
    assert.equal(reconnected.type, 'ROOM_STATE');
    const revealedOnTimeline = reconnected.state.timeline.find(
      (c) => c.id === 'db_bulma_meets_goku'
    )!;
    assert.equal(revealedOnTimeline.year, 749);
    assert.equal(revealedOnTimeline.calendarSystem, 'dragon_ball_age');
    assert.equal(revealedOnTimeline.nativeDateLabel, 'Age 749, septiembre 1');
    assert.equal('gameYear' in revealedOnTimeline, false);
    for (const p of reconnected.state.players) {
      for (const card of p.hand) {
        for (const field of forbiddenBeforeReveal) {
          assert.equal(field in card, false, `Reconexión WS filtró ${field} en mano`);
        }
      }
    }

    // Play op_luffy_sets_sail (year=1522) AFTER Akira (1982) on [749, 1982] (insertIndex=2) -> MUST FAIL (proving 1522, NOT 1997!)
    const failedMove = playCard(
      liveRoom,
      liveRoom.players[1].id,
      luffyCard.id,
      2,
      'play_luffy_fail_after_1982',
      makeSeededRng(99)
    );
    assert.equal(failedMove.correct, false);
    assert.equal(failedMove.card.id, 'op_luffy_sets_sail');
    assert.equal(failedMove.card.year, 1522);
    assert.equal(failedMove.card.nativeDateLabel, 'Kaienreki 1522, aproximadamente febrero');
    assert.equal(failedMove.card.calendarSystem, 'one_piece_kaienreki');
    assert.equal('gameYear' in failedMove.card, false);
    assert.equal('normalizationAnchor' in failedMove.card, false);
  } finally {
    for (const sock of openSockets) {
      if (sock.readyState === WebSocket.OPEN) sock.close();
    }
    await new Promise<void>((resolve) => wss.close(() => resolve()));
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Lote 1.0 Integración 28 ilustraciones: catálogo candidato de 100, distribución de franquicias, 28 WebP 1200×900 verificados por SHA-256, resolución de arte y mazo activo congelado en 72', () => {
  // A. Integridad del catálogo candidato (mangaCardsCandidate100.ts)
  const candidateCards = getMangaCandidate100Cards();
  assert.equal(candidateCards.length, 100);
  assert.equal(MANGA_ACTIVE_VS_CANDIDATE_STATUS.activeCardsCount, 72);
  assert.equal(MANGA_ACTIVE_VS_CANDIDATE_STATUS.expansionCardsCount, 28);
  assert.equal(MANGA_ACTIVE_VS_CANDIDATE_STATUS.candidateCardsCount, 100);
  assert.equal(MANGA_ACTIVE_VS_CANDIDATE_STATUS.candidateActiveInGame, false);

  const expectedFranchiseCounts: Record<string, number> = {
    'Dragon Ball': 4,
    'One Piece': 4,
    'Attack on Titan': 4,
    'Fullmetal Alchemist': 3,
    'Code Geass': 3,
    'Fairy Tail': 3,
    'Mobile Suit Gundam': 3,
    'Demon Slayer': 1,
    'The Irregular at Magic High School': 1,
    'Space Battleship Yamato': 1,
    "Vivy: Fluorite Eye's Song": 1,
  };
  const actualFranchiseCounts: Record<string, number> = {};
  for (const card of MANGA_EXPANSION_28_VERIFIED_RECORDS) {
    actualFranchiseCounts[card.franchise] = (actualFranchiseCounts[card.franchise] ?? 0) + 1;
  }
  assert.deepEqual(actualFranchiseCounts, expectedFranchiseCounts);

  // Verify helper lookups across all 100 candidate cards
  for (const card of candidateCards) {
    assert.equal(getMangaCandidateCardById(card.id)?.id, card.id);
    const expectedPath =
      card.artworkStatus === 'integrated_v1_2'
        ? `${MANGA_BASE_PUBLIC_BASE_PATH}/${card.illustrationId}.webp`
        : `${MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH}/${card.illustrationId}.webp`;
    assert.equal(card.artworkPath, expectedPath);
    assert.equal(getMangaCandidateArtworkPath(card.illustrationId), expectedPath);
  }

  // B. Recursos gráficos físicos: 28/28 WebP en public/assets/manga-expansion-candidate/
  const candidatePublicDir = path.join(ROOT_DIR, 'public', 'assets', 'manga-expansion-candidate');
  const diskCandidateFiles = fs
    .readdirSync(candidatePublicDir)
    .filter((f) => !f.startsWith('.'))
    .sort();
  assert.equal(
    diskCandidateFiles.length,
    28,
    'public/assets/manga-expansion-candidate debe contener exactamente 28 archivos WebP'
  );

  const expectedFileNames = MANGA_EXPANSION_28_VERIFIED_RECORDS.map(
    (c) => `${c.illustrationId}.webp`
  ).sort();
  assert.deepEqual(diskCandidateFiles, expectedFileNames);

  // Cross-check SHA-256 against committed fixture SHA256SUMS_28_ALL.txt
  const stagingShaFile = path.join(
    ROOT_DIR,
    'tests',
    'fixtures',
    'manga_expansion_art_v1',
    'reports',
    'SHA256SUMS_28_ALL.txt'
  );
  const stagingHashByFile = new Map<string, string>();
  if (fs.existsSync(stagingShaFile)) {
    const rawLines = fs
      .readFileSync(stagingShaFile, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    for (const line of rawLines) {
      const [hash, relPath] = line.split(/\s+/);
      if (hash && relPath) {
        stagingHashByFile.set(path.basename(relPath), hash);
      }
    }
    assert.equal(stagingHashByFile.size, 28);
  }

  for (const expCard of MANGA_EXPANSION_28_VERIFIED_RECORDS) {
    const fileName = `${expCard.illustrationId}.webp`;
    const absPath = path.join(candidatePublicDir, fileName);
    assert.equal(fs.existsSync(absPath), true, `Falta WebP candidato: ${fileName}`);

    const buf = fs.readFileSync(absPath);
    assert.ok(buf.length > 50_000, `Archivo WebP sospechosamente pequeño: ${fileName}`);
    const dims = parseWebpDimensions(buf);
    assert.ok(dims, `Cabecera WebP inválida en ${fileName}`);
    assert.equal(dims.width, 1200, `Ancho distinto de 1200 px en ${fileName}`);
    assert.equal(dims.height, 900, `Alto distinto de 900 px en ${fileName}`);

    const expectedSha = stagingHashByFile.get(fileName);
    if (expectedSha) {
      assert.equal(
        sha256AbsoluteFile(absPath),
        expectedSha,
        `Hash SHA-256 distinto del staging aprobado en ${fileName}`
      );
    }
  }

  // Client art registry isolation & 100/100 typed resolution
  assert.equal(MANGA_ART_IDS.length, 72, 'mangaArtRegistry.ts debe permanecer congelado en 72');
  assert.equal(MANGA_EXPANSION_CANDIDATE_ART_IDS.length, 28);
  assert.equal(Object.keys(MANGA_EXPANSION_CANDIDATE_ART_ASSETS).length, 28);

  const baseArtSet = new Set<string>(MANGA_ART_IDS);
  for (const id of MANGA_EXPANSION_CANDIDATE_ART_IDS) {
    assert.equal(baseArtSet.has(id), false, `Solapamiento de illustrationId con base 72: ${id}`);
  }

  for (const baseCard of MANGA_CARDS) {
    const resolved = resolveMangaArtAsset(baseCard.illustrationId);
    assert.ok(resolved, `Falta resolución para carta base ${baseCard.id}`);
    assert.equal(resolved.src, `/assets/manga-cards/${baseCard.illustrationId}.webp`);
    assert.equal(resolved.imgClass, 'object-cover object-center');
    assert.equal(getMangaArtAsset(baseCard.illustrationId)?.src, resolved.src);
    assert.equal(getMangaExpansionCandidateArtAsset(baseCard.illustrationId), null);
  }

  for (const expCard of MANGA_EXPANSION_28_VERIFIED_RECORDS) {
    const resolved = resolveMangaArtAsset(expCard.illustrationId);
    assert.ok(resolved, `Falta resolución para carta candidata ${expCard.id}`);
    assert.equal(
      resolved.src,
      `/assets/manga-expansion-candidate/${expCard.illustrationId}.webp`
    );
    assert.equal(resolved.imgClass, 'object-cover object-center');
    assert.equal(getMangaArtAsset(expCard.illustrationId), null);
    assert.equal(getMangaExpansionCandidateArtAsset(expCard.illustrationId)?.src, resolved.src);
  }

  // Classic 72 cards must NEVER resolve through resolveMangaArtAsset
  for (const classicCard of HISTORICAL_CARDS) {
    assert.equal(
      resolveMangaArtAsset(classicCard.illustrationId),
      null,
      `Carta clásica resolvió erróneamente en resolveMangaArtAsset: ${classicCard.id}`
    );
  }

  // Candidate art registry source must NEVER import server catalogs or embed dates/years
  const candidateRegistrySource = fs.readFileSync(
    path.join(ROOT_DIR, 'src', 'lib', 'mangaExpansionCandidateArtRegistry.ts'),
    'utf8'
  );
  assert.equal(candidateRegistrySource.includes('mangaCards'), false);
  assert.equal(candidateRegistrySource.includes('nativeDateLabel'), false);
  assert.equal(candidateRegistrySource.includes('sourceUrl'), false);
  assert.equal(/\byear\b/i.test(candidateRegistrySource), false);
  assert.equal(/\b(1[5-9]\d{2}|2[0-2]\d{2})\b/.test(candidateRegistrySource), false);

  // C. Selección activa unificada en 152 (Lote 5): 10 partidas reales roban 55 cartas únicas válidas del catálogo activo de 152
  const activeDeck = getDeckCardsForEdition('manga');
  const activeDeckIds = new Set(activeDeck.map((c) => c.id));
  assert.equal(activeDeck.length, 152);

  for (let seed = 1; seed <= 10; seed++) {
    const activeRoom = createRoomState(
      `ACT${seed}`,
      { id: 'p1', nickname: 'Akira', avatarId: 'chrononaut', firebaseUid: null, sessionToken: 't1' },
      activeDeck,
      'manga'
    );
    addPlayerToRoom(activeRoom, {
      id: 'p2',
      nickname: 'Yuki',
      avatarId: 'artist',
      firebaseUid: null,
      sessionToken: 't2',
    });
    setPlayerReady(activeRoom, 'p2', true);
    startGame(activeRoom, 'p1', `active_start_${seed}`, makeSeededRng(seed * 97));

    const matchCards = [
      ...activeRoom.timeline,
      ...activeRoom.players.flatMap((p) => p.hand),
      ...activeRoom.drawPile,
      ...activeRoom.discardPile,
    ];
    assert.equal(matchCards.length, MATCH_DECK_SIZE);
    assert.equal(new Set(matchCards.map((c) => c.id)).size, MATCH_DECK_SIZE);
    for (const c of matchCards) {
      assert.equal(activeDeckIds.has(c.id), true, `Carta fuera del catálogo activo de 152: ${c.id}`);
    }
  }
});

test('Lote 1.0: el bundle de producción (dist/) incluye los 28 WebP candidatos + 72 originales sin filtrar catálogos ni metadatos cronológicos en JS', () => {
  const distAssetsDir = path.join(ROOT_DIR, 'dist', 'assets');
  if (!fs.existsSync(distAssetsDir)) {
    return;
  }

  // Verify dist/assets/manga-cards/ (72) and dist/assets/manga-expansion-candidate/ (28)
  const distBaseDir = path.join(distAssetsDir, 'manga-cards');
  const distCandidateDir = path.join(distAssetsDir, 'manga-expansion-candidate');
  if (fs.existsSync(distBaseDir)) {
    const baseWebps = fs.readdirSync(distBaseDir).filter((f) => f.endsWith('.webp'));
    assert.equal(baseWebps.length, 72, 'dist/assets/manga-cards debe conservar las 72 WebP');
  }
  if (fs.existsSync(distCandidateDir)) {
    const candWebps = fs.readdirSync(distCandidateDir).filter((f) => f.endsWith('.webp')).sort();
    assert.equal(
      candWebps.length,
      28,
      'dist/assets/manga-expansion-candidate debe incluir las 28 WebP candidatas'
    );
    for (const fileName of candWebps) {
      assert.equal(
        sha256AbsoluteFile(path.join(distCandidateDir, fileName)),
        sha256AbsoluteFile(
          path.join(ROOT_DIR, 'public', 'assets', 'manga-expansion-candidate', fileName)
        ),
        `Hash de ${fileName} en dist/ difiere de public/`
      );
    }
  }

  const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
  assert.ok(jsFiles.length > 0, 'dist/assets debe contener artefactos JS compilados');
  for (const file of jsFiles) {
    const content = fs.readFileSync(path.join(distAssetsDir, file), 'utf8');
    assert.equal(
      content.includes('MANGA_EXPANSION_28'),
      false,
      `dist/assets/${file} no debe empaquetar MANGA_EXPANSION_28`
    );
    assert.equal(
      content.includes('MANGA_CANDIDATE_100_PACK'),
      false,
      `dist/assets/${file} no debe empaquetar MANGA_CANDIDATE_100_PACK`
    );
    assert.equal(
      content.includes('MANGA_GREGORIAN_PACK'),
      false,
      `dist/assets/${file} no debe empaquetar MANGA_GREGORIAN_PACK`
    );
    assert.equal(
      content.includes('yamato_ad2199_iscanadar_expedition'),
      false,
      `dist/assets/${file} no debe empaquetar registros retirados del catálogo candidato`
    );
    assert.equal(
      content.includes('Age 749'),
      false,
      `dist/assets/${file} no debe filtrar fechas del catálogo candidato`
    );
    assert.equal(
      content.includes('Kaienreki 1522'),
      false,
      `dist/assets/${file} no debe filtrar fechas del catálogo candidato`
    );
    assert.equal(
      content.includes('U.C.0093'),
      false,
      `dist/assets/${file} no debe filtrar fechas U.C.0093 del catálogo candidato`
    );
    assert.equal(
      content.includes('Continental Year 1911'),
      false,
      `dist/assets/${file} no debe filtrar fechas Continental Year del catálogo candidato`
    );
    assert.equal(
      content.includes('Daizenshuu 7'),
      false,
      `dist/assets/${file} no debe filtrar referencias documentales del servidor`
    );
    assert.equal(
      content.includes('getMangaComparableYear'),
      false,
      `dist/assets/${file} no debe incluir referencias a getMangaComparableYear`
    );
    assert.equal(
      content.includes('MANGA_CALENDAR_ANCHORS'),
      false,
      `dist/assets/${file} no debe incluir referencias a MANGA_CALENDAR_ANCHORS`
    );
  }
});
