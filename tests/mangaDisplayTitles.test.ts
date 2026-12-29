import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  MANGA_DISPLAY_TITLES,
  hasMangaDisplayTitle,
  resolveCardDisplayTitle,
} from '../shared/mangaDisplayTitles.ts';
import { formatHistoricalYear, type PublicCard, type RevealedCard } from '../shared/types.ts';
import { getDeckCardsForEdition } from '../server/data/catalogRegistry.ts';
import { MANGA_EXPANSION_BLOCK1_PENDING_3_PACK } from '../server/data/mangaExpansionBlock1Pending3.ts';
import { toPublicCard, toRevealedCard } from '../server/engine/gameEngine.ts';
import { ComicCard } from '../src/components/ComicCard.tsx';

function sha256File(relPath: string): string {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(path.resolve(process.cwd(), relPath)))
    .digest('hex');
}

const FROZEN_LOTE5_PROTECTED_HASHES: Readonly<Record<string, string>> = {
  'server/data/mangaCards.ts':
    'cc437c8bf44b771e222174db745ca459240bb2887fd88604dfb1a757398c1c35',
  'server/data/mangaCardsExpansion28.ts':
    '2ee39703049d880ae94b20b0da6e75fd013189ede146647e099618a29ec22350',
  'server/data/mangaExpansionBlock1Dated15.ts':
    '0fdb2bd1c447ee0bade8a963ba9ff8e5e49bb4e9d8ddde2bde21cbfe7a27b1fb',
  'server/data/mangaTemporalExpansion25.ts':
    'e37f2f6d9aa1c623db3eff8159f4557ace574b4a5a9c189c79533ba8b3258cac',
  'server/data/mangaHistoricalExpansion12.ts':
    'eb7312b5a7e5f691c528753fd4ded366367ebfa1d6fff3c0a5e2e8255a730af0',
  'server/data/mangaExpansionBlock1Pending3.ts':
    '77a14e9e8c9ac2d634cec2b59e190e8dc3c01e99794df6ab54fb838ad98aa280',
  'server/data/mangaUnifiedCandidate152.ts':
    '38c25c201ad8f3692e00e8d05d571dbb5dd776a40c647596665d67da7e94cc26',
  'server/data/catalogRegistry.ts':
    '88843f979eee4032599bc1477b364def6ad70ed500e109d6b9bdab28cf570882',
  'server/data/historicalCards.ts':
    '23850a8197b78a0e916b5b12841515f56abd273d65432ef8e6707b930334f607',
  'server/engine/gameEngine.ts':
    '177a77cf49272914f67d721258827616bf66625f6fafffdaa563ae91ae8752ab',
};

test('Lote 6: All 152 original MANGA titles, descriptions, IDs, Classic 4.0, and gameEngine remain byte-for-byte intact', () => {
  for (const [relPath, expectedHash] of Object.entries(FROZEN_LOTE5_PROTECTED_HASHES)) {
    assert.equal(
      sha256File(relPath),
      expectedHash,
      `Protected file ${relPath} must remain completely unchanged in Lote 6`
    );
  }

  const activeManga = getDeckCardsForEdition('manga');
  const activeClassic = getDeckCardsForEdition('classic');
  assert.equal(activeManga.length, 152);
  assert.equal(activeClassic.length, 105);

  // Flagship original titles remain intact in catalog data
  const yamamoto = activeManga.find((c) => c.id === 'bleach_original_gotei_defeats_quincy')!;
  assert.equal(
    yamamoto.title,
    'Yamamoto y el Gotei original derrotan a Yhwach y los Quincy'
  );
  const gundam = activeManga.find((c) => c.id === 'gundam_one_year_war')!;
  assert.equal(
    gundam.title,
    'El Principado de Zeon declara la independencia y estalla la Guerra de un Año'
  );
});

test('Lote 6: Display-title registry is clean, non-empty, unambiguous, excludes Solo Leveling, and falls back to original title', () => {
  const activeManga = getDeckCardsForEdition('manga');
  const activeIds = new Set(activeManga.map((c) => c.id));
  const pendingIds = new Set(MANGA_EXPANSION_BLOCK1_PENDING_3_PACK.records.map((c) => c.id));

  // Every override key must exist in active 152 and never match pending Solo Leveling cards
  const overrideKeys = Object.keys(MANGA_DISPLAY_TITLES);
  assert.equal(overrideKeys.length, 144, 'Expected exactly 144 curated MANGA display titles');

  for (const key of overrideKeys) {
    assert.equal(activeIds.has(key), true, `Orphan display title key: ${key}`);
    assert.equal(pendingIds.has(key), false, `Pending Solo Leveling key leaked: ${key}`);

    const displayTitle = MANGA_DISPLAY_TITLES[key];
    assert.equal(typeof displayTitle, 'string');
    assert.ok(displayTitle.trim().length > 0, `Empty display title for ${key}`);
    assert.equal(displayTitle, displayTitle.trim(), `Leading/trailing whitespace in ${key}`);
    assert.equal(displayTitle.includes('...'), false, `Ellipsis forbidden in ${key}`);
    assert.equal(displayTitle.includes('…'), false, `Unicode ellipsis forbidden in ${key}`);
  }

  // Verify all 152 resolved titles: non-empty, concise, zero duplicates, exact fallback when unregistered
  const seenGlobal = new Map<string, string>();
  const byFranchise = new Map<string, Set<string>>();
  let fallbackCount = 0;
  let overrideCount = 0;

  for (const card of activeManga) {
    const resolved = resolveCardDisplayTitle(card);
    assert.ok(resolved.trim().length > 0, `Resolved title empty for ${card.id}`);
    assert.ok(
      resolved.length <= 36,
      `Resolved title exceeds 36-char 2-line budget (${resolved.length}): ${card.id} -> ${resolved}`
    );

    if (hasMangaDisplayTitle(card.id)) {
      overrideCount++;
      assert.equal(resolved, MANGA_DISPLAY_TITLES[card.id]);
      assert.ok(
        resolved.length < card.title.length,
        `Display title for ${card.id} should be shorter than original`
      );
    } else {
      fallbackCount++;
      assert.equal(
        resolved,
        card.title,
        `Card without override (${card.id}) must fall back verbatim to original title`
      );
    }

    const norm = resolved.toLowerCase();
    assert.equal(
      seenGlobal.has(norm),
      false,
      `Duplicate display title "${resolved}" on ${card.id} and ${seenGlobal.get(norm)}`
    );
    seenGlobal.set(norm, card.id);

    const franchise = card.franchise || 'unknown';
    if (!byFranchise.has(franchise)) byFranchise.set(franchise, new Set());
    assert.equal(
      byFranchise.get(franchise)!.has(norm),
      false,
      `Intra-franchise ambiguity in ${franchise}: ${resolved}`
    );
    byFranchise.get(franchise)!.add(norm);
  }

  assert.equal(overrideCount, 144);
  assert.equal(fallbackCount, 8);
  assert.equal(overrideCount + fallbackCount, 152);
});

test('Lote 6: ComicCard uses centralized display title across opponent, hand, and timeline while preserving privacy and Classic 4.0', () => {
  const activeManga = getDeckCardsForEdition('manga');
  const activeClassic = getDeckCardsForEdition('classic');

  const yamamoto = activeManga.find((c) => c.id === 'bleach_original_gotei_defeats_quincy')!;
  const ymir = activeManga.find((c) => c.id === 'aot_ymir_origin_of_titans')!;
  const voidCentury = activeManga.find((c) => c.id === 'op_void_century_begins')!;
  const classicSample = activeClassic[0];

  // 1. MANGA opponent mini-card: prioritizes artwork, omits cramped visible <p>, exposes displayTitle via accessibility/tooltip, hides year
  const yamamotoPublic: PublicCard = toPublicCard(yamamoto);
  const oppHtml = renderToStaticMarkup(
    React.createElement(ComicCard, {
      card: yamamotoPublic,
      revealed: false,
      variant: 'opponent',
      compact: true,
      onClick: () => {},
    })
  );
  assert.equal(oppHtml.includes('<p'), false, 'MANGA opponent mini-card should omit cramped <p> text');
  assert.equal(
    oppHtml.includes('El Gotei original gana a los Quincy'),
    true,
    'MANGA opponent mini-card must expose centralized displayTitle in aria-label/title/alt'
  );
  assert.equal(oppHtml.includes('?'), true, 'Opponent mini-card must show hidden ? seal');
  assert.equal(oppHtml.includes('1001'), false, 'Opponent mini-card must never leak hidden year');
  assert.equal(
    oppHtml.includes(yamamoto.title),
    false,
    'Opponent mini-card should not render the unshortened 59-char title'
  );

  // 2. MANGA hand card: renders curated display title, NO line-clamp ellipsis, hidden ? seal, zero chronological leaks
  const handHtml = renderToStaticMarkup(
    React.createElement(ComicCard, {
      card: yamamotoPublic,
      revealed: false,
      variant: 'hand',
      onClick: () => {},
    })
  );
  assert.equal(handHtml.includes('>El Gotei original gana a los Quincy</p>'), true);
  assert.equal(handHtml.includes('line-clamp-'), false, 'MANGA hand card must not rely on automatic line-clamp ellipsis');
  assert.equal(handHtml.includes('?'), true);
  assert.equal(handHtml.includes('1001'), false);

  // 2b. Verify all 8 editorial corrections (including final 3 polish refinements) across opponent, hand, and timeline
  const approvedEditorialCorrections: Readonly<Record<string, string>> = {
    bleach_original_gotei_defeats_quincy: 'El Gotei original gana a los Quincy',
    db_saiyans_defeat_tsufuru: 'Saiyajin toman Plant, hoy Vegeta',
    mushoku_displacement_incident: 'Teletransporte de Fittoa',
    manga_poppy_hill_yokohama: 'Defensa del Quartier Latin',
    vinland_erik_red_greenland: 'Erik coloniza Groenlandia',
    mahouka_international_magic_association: 'Asociación Mágica Internacional',
    fairy_tail_400_year_plan_begins: 'Plan Eclipse para Dragon Slayers',
    '20th_century_boys_osaka_expo': 'Expo de Osaka y la mentira infantil',
  };
  for (const [cardId, expectedDisplay] of Object.entries(approvedEditorialCorrections)) {
    const fullCard = activeManga.find((c) => c.id === cardId);
    assert.ok(fullCard, `Expected active card ${cardId}`);
    assert.equal(MANGA_DISPLAY_TITLES[cardId], expectedDisplay);
    assert.equal(resolveCardDisplayTitle(fullCard), expectedDisplay);

    const opp = renderToStaticMarkup(
      React.createElement(ComicCard, {
        card: toPublicCard(fullCard),
        revealed: false,
        variant: 'opponent',
        compact: true,
        onClick: () => {},
      })
    );
    assert.equal(opp.includes('<p'), false, `Opponent mini-card must omit <p> for ${cardId}`);
    assert.equal(opp.includes(expectedDisplay), true, `Opponent aria/title must use approved display title for ${cardId}`);

    const hand = renderToStaticMarkup(
      React.createElement(ComicCard, {
        card: toPublicCard(fullCard),
        revealed: false,
        variant: 'hand',
        onClick: () => {},
      })
    );
    assert.equal(hand.includes(`>${expectedDisplay}</p>`), true, `Hand card must render approved display title for ${cardId}`);
    assert.equal(hand.includes('line-clamp-'), false);

    const rev = toRevealedCard(fullCard);
    const tl = renderToStaticMarkup(
      React.createElement(ComicCard, {
        card: rev,
        revealed: true,
        variant: 'timeline',
        onClick: () => {},
      })
    );
    const expectedYear = formatHistoricalYear(rev.year, rev.dateApproximate, rev.calendarSystem);
    assert.equal(tl.includes(`>${expectedDisplay}</p>`), true, `Timeline card must render approved display title for ${cardId}`);
    assert.equal(tl.includes(expectedYear), true, `Timeline card must render year seal for ${cardId}`);
  }

  // 3. MANGA revealed timeline card with negative fictional year (a. C.): displays concise title AND exact a. C. date seal
  const ymirRevealed: RevealedCard = toRevealedCard(ymir);
  const timelineHtml = renderToStaticMarkup(
    React.createElement(ComicCard, {
      card: ymirRevealed,
      revealed: true,
      variant: 'timeline',
      onClick: () => {},
    })
  );
  const expectedYmirYear = formatHistoricalYear(
    ymirRevealed.year,
    ymirRevealed.dateApproximate,
    ymirRevealed.calendarSystem
  );
  assert.equal(timelineHtml.includes('>Ymir obtiene el poder titán</p>'), true);
  assert.equal(timelineHtml.includes('line-clamp-'), false);
  assert.equal(timelineHtml.includes(expectedYmirYear), true, 'Revealed timeline card must show formatted a. C. year');
  assert.equal(expectedYmirYear.endsWith('a. C.'), true);

  // 4. Fallback card without override renders original title verbatim
  const fallbackHtml = renderToStaticMarkup(
    React.createElement(ComicCard, {
      card: toPublicCard(voidCentury),
      revealed: false,
      variant: 'hand',
    })
  );
  assert.equal(fallbackHtml.includes(`>${voidCentury.title}</p>`), true);

  // 5. Hidden-card privacy across ALL 152 MANGA cards remains strict
  const forbiddenFields = [
    'year',
    'calendarSystem',
    'nativeDateLabel',
    'dateApproximate',
    'dateCertainty',
    'dateRange',
    'source',
    'sourceUrl',
  ];
  for (const card of activeManga) {
    const pub = toPublicCard(card);
    for (const field of forbiddenFields) {
      assert.equal(field in pub, false, `Hidden card ${card.id} leaked ${field}`);
    }
  }

  // 6. CRONOCOMIC Clásico 4.0 remains 100% untouched (all 72 cards keep original title & Classic opponent layout)
  for (const classicCard of activeClassic) {
    assert.equal(resolveCardDisplayTitle(classicCard), classicCard.title);
  }
  const classicOppHtml = renderToStaticMarkup(
    React.createElement(ComicCard, {
      card: toPublicCard(classicSample),
      revealed: false,
      variant: 'opponent',
      compact: true,
    })
  );
  assert.equal(
    classicOppHtml.includes(`>${classicSample.title}</p>`),
    true,
    'CRONOCOMIC Clásico opponent card must preserve its original title rendering unchanged'
  );
});
