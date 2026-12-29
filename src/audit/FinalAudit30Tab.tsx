import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns4,
  Eye,
  Grid3X3,
  Layers,
  Lock,
  Monitor,
  ShieldCheck,
  Smartphone,
  Table2,
} from 'lucide-react';
import type { CardCategory, PublicCard, RevealedCard, RoomPublicState } from '../../shared/types';
import { CATEGORY_META } from '../components/ComicArtwork';
import { ComicCard } from '../components/ComicCard';
import { GameTableView } from '../components/GameTableView';
import {
  ART_BIBLE_23_OFFICIAL_STANDARD,
  ART_DIRECTOR_VERDICT_30,
  COLLECTION_30_STATS,
  ENGINEER_VERDICT_30,
  FINAL_AUDIT_30_CARDS,
  SVG_VS_RASTER_MASTERS,
  UI_INTEGRATION_AUDIT_30,
  type FinalAudit30Card,
  type Readability136Status,
} from './finalAudit30Data';

export type Audit30SubMode = 'mode_a' | 'mode_b' | 'mode_c' | 'verdict_bible';
export type CaptureView30 =
  | 'all_36_6col'
  | 'raster_33'
  | 'svg_3'
  | 'all_36_4col'
  | 'table_real'
  | 'by_category'
  | 'svg_vs_raster';

interface FinalAudit30TabProps {
  captureMode: boolean;
  onEnterCaptureMode: () => void;
  onExitCaptureMode: () => void;
}

const NOOP = () => {};

const CATEGORY_ORDER: CardCategory[] = ['arte', 'ciencia', 'hitos', 'inventos'];

const CAPTURE_VIEW_OPTIONS: { id: CaptureView30; shortLabel: string; label: string }[] = [
  { id: 'all_36_6col', shortLabel: '1. 36 cartas (6 col)', label: 'Vista 1 · Las 36 cartas juntas (6 columnas)' },
  { id: 'raster_33', shortLabel: '2. 33 raster', label: 'Vista 2 · Las 33 cartas raster JPG juntas' },
  { id: 'svg_3', shortLabel: '3. 3 SVG', label: 'Vista 3 · Las 3 cartas SVG editoriales juntas' },
  { id: 'all_36_4col', shortLabel: '4. 36 cartas (4 col)', label: 'Vista 4 · Las 36 cartas en 4 columnas' },
  { id: 'table_real', shortLabel: '5. Mesa real', label: 'Vista 5 · Cartas en tamaño real sobre la mesa' },
  { id: 'by_category', shortLabel: '6. Por categoría', label: 'Vista 6 · Cartas agrupadas por categoría (4 bloques)' },
  { id: 'svg_vs_raster', shortLabel: '7. 3 SVG vs Raster', label: 'Vista 7 · Comparación ampliada de las 3 SVG frente a raster maestras' },
];

function toPublicCard(card: FinalAudit30Card): PublicCard {
  return {
    id: card.id,
    title: card.title,
    description: card.description,
    category: card.category,
    illustrationId: card.id,
  };
}

function toSyntheticRevealedCard(card: FinalAudit30Card): RevealedCard {
  return {
    ...toPublicCard(card),
    year: card.syntheticQaYear,
    source: 'Maqueta QA · fecha sintética (sin datos reales)',
  };
}

function status136BadgeClass(status: Readability136Status): string {
  if (status === 'Aprobada') return 'bg-[#3E6B5C] text-[#FDF8EC]';
  if (status === 'Aprobada con observación') return 'bg-[#E9BE5B] text-[#1B1815]';
  return 'bg-[#C84630] text-[#FDF8EC]';
}

/**
 * Builds a realistic live-game RoomPublicState using strictly synthetic QA years
 * on the revealed timeline so ALL 36 cards can be inspected in real tabletop conditions
 * across 3 complete 12-card presets (zero real server dates!).
 */
function buildTablePresetRoom(presetIndex: 0 | 1 | 2): {
  room: RoomPublicState;
  cardsInPreset: FinalAudit30Card[];
  label: string;
} {
  const start = presetIndex * 12;
  const slice = FINAL_AUDIT_30_CARDS.slice(start, start + 12);

  // Distribute the 12 cards across: 4 in player's hand (hidden ?), 4 on timeline (synthetic QA years),
  // 2 on rival Marco, 1 on rival Clara, 1 on rival Mateo (last discarded uses index 11 preview).
  // Ensure the SVG in each slice appears prominently in the player's hand or timeline!
  const svgIdx = slice.findIndex((c) => c.resourceType === 'svg');
  const ordered = [...slice];
  if (svgIdx > 3) {
    const [svgCard] = ordered.splice(svgIdx, 1);
    ordered.splice(1, 0, svgCard);
  }

  const myHand = ordered.slice(0, 4).map(toPublicCard);
  const timelineCards = ordered
    .slice(4, 8)
    .map(toSyntheticRevealedCard)
    .sort((a, b) => a.year - b.year);
  const rival1Hand = ordered.slice(8, 10).map(toPublicCard);
  const rival2Hand = ordered.slice(10, 11).map(toPublicCard);
  const rival3Hand = ordered.slice(11, 12).map(toPublicCard);
  const lastDiscard = toSyntheticRevealedCard(ordered[ordered.length - 1]);

  const svgNames = [
    'incluye SVG Primera vuelta al mundo',
    'incluye SVG Globo Montgolfier',
    'incluye SVG Relatividad especial',
  ];

  const room: RoomPublicState = {
    roomCode: `QA30-${presetIndex + 1}`,
    edition: 'classic',
    phase: 'PLAYING',
    hostId: 'qa-p1',
    startingPlayerId: 'qa-p1',
    currentTurnPlayerId: 'qa-p1',
    roundNumber: 4,
    tiebreakerRound: 0,
    hadTiebreaker: false,
    players: [
      {
        id: 'qa-p1',
        nickname: 'Valeria',
        avatarId: 'explorer',
        seatIndex: 0,
        ready: true,
        connected: true,
        eliminated: false,
        firebaseUid: null,
        tiebreakerOutcome: 'PENDING',
        hand: myHand,
      },
      {
        id: 'qa-p2',
        nickname: 'Marco',
        avatarId: 'inventor',
        seatIndex: 1,
        ready: true,
        connected: true,
        eliminated: false,
        firebaseUid: null,
        tiebreakerOutcome: 'PENDING',
        hand: rival1Hand,
      },
      {
        id: 'qa-p3',
        nickname: 'Clara',
        avatarId: 'scientist',
        seatIndex: 2,
        ready: true,
        connected: true,
        eliminated: false,
        firebaseUid: null,
        tiebreakerOutcome: 'PENDING',
        hand: rival2Hand,
      },
      {
        id: 'qa-p4',
        nickname: 'Mateo',
        avatarId: 'chrononaut',
        seatIndex: 3,
        ready: true,
        connected: true,
        eliminated: false,
        firebaseUid: null,
        tiebreakerOutcome: 'PENDING',
        hand: rival3Hand,
      },
    ],
    timeline: timelineCards,
    drawPileCount: 24,
    discardPileCount: 1,
    lastDiscardedCard: lastDiscard,
    winnerId: null,
    lastMove: null,
    createdAt: Date.now(),
    version: 1,
  };

  return {
    room,
    cardsInPreset: ordered,
    label: `Mesa ${presetIndex + 1} · Cartas #${start + 1}–#${start + 12} (${svgNames[presetIndex]})`,
  };
}

export const FinalAudit30Tab: React.FC<FinalAudit30TabProps> = ({
  captureMode,
  onEnterCaptureMode,
  onExitCaptureMode,
}) => {
  const [subMode, setSubMode] = useState<Audit30SubMode>('mode_a');
  const [gridColumns, setGridColumns] = useState<6 | 4>(6);
  const [formatFilter, setFormatFilter] = useState<'all' | 'raster' | 'svg'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CardCategory>('all');
  const [selectedCardId, setSelectedCardId] = useState<string>(FINAL_AUDIT_30_CARDS[0].id);
  const [tablePreset, setTablePreset] = useState<0 | 1 | 2>(0);
  const [tablePlayerCount, setTablePlayerCount] = useState<2 | 3 | 4>(4);
  const [tableViewport, setTableViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [captureView, setCaptureView] = useState<CaptureView30>('all_36_6col');
  const [measuredDims, setMeasuredDims] = useState<Record<string, string>>({});

  const selectedIndex = useMemo(
    () => Math.max(0, FINAL_AUDIT_30_CARDS.findIndex((c) => c.id === selectedCardId)),
    [selectedCardId]
  );
  const selectedCard = FINAL_AUDIT_30_CARDS[selectedIndex];

  const filteredCards = useMemo(() => {
    return FINAL_AUDIT_30_CARDS.filter((card) => {
      if (formatFilter !== 'all' && card.resourceType !== formatFilter) return false;
      if (categoryFilter !== 'all' && card.category !== categoryFilter) return false;
      return true;
    });
  }, [formatFilter, categoryFilter]);

  const rasterCards = useMemo(
    () => FINAL_AUDIT_30_CARDS.filter((c) => c.resourceType === 'raster'),
    []
  );
  const svgCards = useMemo(
    () => FINAL_AUDIT_30_CARDS.filter((c) => c.resourceType === 'svg'),
    []
  );

  const tablePresets = useMemo(
    () => [buildTablePresetRoom(0), buildTablePresetRoom(1), buildTablePresetRoom(2)],
    []
  );
  const activeTablePreset = tablePresets[tablePreset];
  const activeTableRoom = useMemo<RoomPublicState>(() => {
    const base = activeTablePreset.room;
    if (tablePlayerCount === 4) return base;
    return {
      ...base,
      players: base.players.slice(0, tablePlayerCount),
    };
  }, [activeTablePreset, tablePlayerCount]);

  const highlightedHistoricalCards = useMemo(
    () => FINAL_AUDIT_30_CARDS.filter((c) => c.historicalHighlight),
    []
  );

  // Keyboard shortcuts: Esc exits MODO CAPTURA; Left/Right arrows navigate in MODO B
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && captureMode) {
        onExitCaptureMode();
        return;
      }
      if (!captureMode && subMode === 'mode_b') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = FINAL_AUDIT_30_CARDS[(selectedIndex + 1) % FINAL_AUDIT_30_CARDS.length];
          setSelectedCardId(next.id);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev =
            FINAL_AUDIT_30_CARDS[
              (selectedIndex - 1 + FINAL_AUDIT_30_CARDS.length) % FINAL_AUDIT_30_CARDS.length
            ];
          setSelectedCardId(prev.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [captureMode, onExitCaptureMode, selectedIndex, subMode]);

  const openIndividualInspection = (cardId: string) => {
    setSelectedCardId(cardId);
    setSubMode('mode_b');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const launchCaptureView = (view: CaptureView30) => {
    setCaptureView(view);
    onEnterCaptureMode();
  };

  const handleImgLoad = (card: FinalAudit30Card, e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const label =
        card.resourceType === 'raster'
          ? `${img.naturalWidth} × ${img.naturalHeight} px`
          : `${img.naturalWidth} × ${img.naturalHeight} u. (SVG)`;
      setMeasuredDims((prev) => (prev[card.id] === label ? prev : { ...prev, [card.id]: label }));
    }
  };

  // ============================================================================
  // MODO CAPTURA (§9 — 7 CLEAN VIEWS · ZERO FLOATING BUTTONS OR HEADERS)
  // Exit via Escape key or double-click anywhere on background
  // ============================================================================
  if (captureMode) {
    return (
      <section
        className="min-h-screen w-full bg-[#F3EFE6] text-[#1B1815] overflow-x-hidden"
        onDoubleClick={onExitCaptureMode}
      >
        {captureView === 'all_36_6col' && (
          <div className="w-full px-5 py-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {FINAL_AUDIT_30_CARDS.map((card) => (
                <div key={card.id} className="flex flex-col items-center gap-1.5">
                  <div className="w-full flex justify-center">
                    <ComicCard card={toPublicCard(card)} revealed={false} variant="hand" />
                  </div>
                  <div className="text-center leading-tight">
                    <p className="text-[10px] font-code font-bold text-[#1B1815]/75">
                      #{String(card.order).padStart(2, '0')} · {card.id} · {card.formatLabel}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {captureView === 'raster_33' && (
          <div className="w-full px-5 py-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {rasterCards.map((card) => (
                <div key={card.id} className="flex flex-col items-center gap-1.5">
                  <div className="w-full flex justify-center">
                    <ComicCard card={toPublicCard(card)} revealed={false} variant="hand" />
                  </div>
                  <p className="text-[10px] font-code font-bold text-[#1E3A5F]">
                    #{String(card.order).padStart(2, '0')} · {card.id} · JPG
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {captureView === 'svg_3' && (
          <div className="min-h-screen w-full px-8 py-10 flex items-center justify-center">
            <div className="w-full max-w-[1400px] grid grid-cols-1 md:grid-cols-3 gap-8">
              {svgCards.map((card) => (
                <div
                  key={card.id}
                  className="bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md p-5 space-y-4"
                >
                  <div className="w-full aspect-[4/3] bg-white border border-[#1B1815]/40 overflow-hidden">
                    <img
                      src={card.assetUrl}
                      alt={card.title}
                      className="w-full h-full object-contain block"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-code font-bold text-[#3E6B5C]">
                        #{String(card.order).padStart(2, '0')} · {card.id} · SVG V1 ({card.sizeKb} KB)
                      </p>
                      <h3 className="text-base font-extrabold text-[#1B1815]">{card.title}</h3>
                    </div>
                    <div className="shrink-0">
                      <ComicCard card={toPublicCard(card)} revealed={false} variant="hand" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {captureView === 'all_36_4col' && (
          <div className="w-full px-6 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FINAL_AUDIT_30_CARDS.map((card) => (
                <div key={card.id} className="flex flex-col items-center gap-2">
                  <div className="w-full flex justify-center">
                    <ComicCard card={toPublicCard(card)} revealed={false} variant="hand" />
                  </div>
                  <p className="text-[11px] font-code font-bold text-[#1B1815]/80 text-center">
                    #{String(card.order).padStart(2, '0')} · {card.title} ({card.formatLabel})
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {captureView === 'table_real' && (
          <div className="w-full h-dvh">
            <GameTableView
              room={activeTableRoom}
              myPlayerId="qa-p1"
              connectionStatus="CONNECTED"
              errorMessage={null}
              onPlayCard={NOOP}
              onRematch={NOOP}
              onLeaveRoom={NOOP}
              onOpenRules={NOOP}
              onDismissError={NOOP}
              containerClassName="h-dvh"
            />
          </div>
        )}

        {captureView === 'by_category' && (
          <div className="w-full px-6 py-6 space-y-8">
            {CATEGORY_ORDER.map((category) => {
              const items = FINAL_AUDIT_30_CARDS.filter((c) => c.category === category);
              const meta = CATEGORY_META[category];
              return (
                <div key={category} className="space-y-3">
                  <div className="flex items-center gap-3 border-b-2 border-[#1B1815]/25 pb-2">
                    <span
                      className="w-3.5 h-3.5 rounded-xs border border-[#1B1815]"
                      style={{ backgroundColor: meta.accent }}
                    />
                    <h2 className="text-base font-extrabold uppercase tracking-wider text-[#1B1815]">
                      {meta.label} ({items.length})
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {items.map((card) => (
                      <div key={card.id} className="flex flex-col items-center gap-1.5">
                        <ComicCard card={toPublicCard(card)} revealed={false} variant="hand" />
                        <p className="text-[10px] font-code font-bold text-[#1B1815]/75 text-center">
                          {card.id} · {card.formatLabel}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {captureView === 'svg_vs_raster' && (
          <div className="w-full px-6 py-8 max-w-[1440px] mx-auto space-y-6">
            {SVG_VS_RASTER_MASTERS.map((pair) => {
              const svgCard = FINAL_AUDIT_30_CARDS.find((c) => c.id === pair.svgId)!;
              const rasterCard = FINAL_AUDIT_30_CARDS.find((c) => c.id === pair.rasterId)!;
              return (
                <div
                  key={pair.svgId}
                  className="grid grid-cols-1 lg:grid-cols-2 gap-5 bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md p-4"
                >
                  {[svgCard, rasterCard].map((item) => (
                    <div key={item.id} className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#1B1815]">
                          {item.title}
                        </span>
                        <span
                          className={`text-[10px] font-code font-extrabold px-2 py-0.5 rounded ${
                            item.resourceType === 'svg'
                              ? 'bg-[#3E6B5C] text-[#FDF8EC]'
                              : 'bg-[#1E3A5F] text-[#FDF8EC]'
                          }`}
                        >
                          {item.resourceType === 'svg' ? 'SVG EDITORIAL V1' : 'RASTER MAESTRA JPG'} ·{' '}
                          {item.sizeKb} KB
                        </span>
                      </div>
                      <div className="w-full aspect-[4/3] bg-white border border-[#1B1815]/40 overflow-hidden">
                        <img
                          src={item.assetUrl}
                          alt={item.title}
                          className="w-full h-full object-contain block"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  // ============================================================================
  // NORMAL AUDIT WORKSPACE
  // ============================================================================
  return (
    <section className="space-y-6">
      {/* Top Freeze Banner & Global KPIs */}
      <div className="bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md p-5 space-y-4 shadow-[4px_4px_0_#1B1815]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1B1815] text-[#E9BE5B] text-[11px] font-extrabold uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5" />
                <span>CRONOCOMIC — COLECCIÓN ARTÍSTICA 3.0 CONGELADA</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#E9BE5B] text-[#1B1815] border border-[#1B1815]/40 text-[11px] font-extrabold uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Dictamen: APROBADO CON OBSERVACIONES</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B1815] tracking-tight">
              AUDITORÍA FINAL — COLECCIÓN COMPLETA ({COLLECTION_30_STATS.totalCards})
            </h2>
            <p className="text-sm text-[#1B1815]/80 max-w-4xl">
              Control de aceptación previo a publicación bajo la <strong>Biblia Artística 2.3 (Objeto Protagonista)</strong>.
              Los 36 activos ({COLLECTION_30_STATS.rasterCount} JPG a 1200×896 px + {COLLECTION_30_STATS.svgCount} SVG editoriales nativos a 1200×896) permanecen estrictamente congelados con 0 bytes modificados.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="bg-white border border-[#1B1815]/25 rounded px-3 py-2 text-center">
              <span className="block text-[10px] font-bold uppercase text-[#1B1815]/60">Inventario</span>
              <span className="text-lg font-extrabold font-code text-[#1B1815]">
                {COLLECTION_30_STATS.rasterCount} / {COLLECTION_30_STATS.svgCount}
              </span>
              <span className="block text-[10px] font-bold text-[#1E3A5F]">JPG · SVG V1</span>
            </div>
            <div className="bg-white border border-[#1B1815]/25 rounded px-3 py-2 text-center">
              <span className="block text-[10px] font-bold uppercase text-[#1B1815]/60">Test 136×102</span>
              <span className="text-lg font-extrabold font-code text-[#3E6B5C]">
                {COLLECTION_30_STATS.approved136Count} / {COLLECTION_30_STATS.observed136Count}
              </span>
              <span className="block text-[10px] font-bold text-[#1B1815]/70">
                {COLLECTION_30_STATS.incident136Count} incidencias
              </span>
            </div>
            <div className="bg-white border border-[#1B1815]/25 rounded px-3 py-2 text-center">
              <span className="block text-[10px] font-bold uppercase text-[#1B1815]/60">Peso JPG</span>
              <span className="text-lg font-extrabold font-code text-[#1B1815]">
                {COLLECTION_30_STATS.totalRasterMb} MB
              </span>
              <span className="block text-[10px] font-bold text-[#1B1815]/70">
                Media {COLLECTION_30_STATS.avgRasterKb} KB
              </span>
            </div>
            <div className="bg-white border border-[#1B1815]/25 rounded px-3 py-2 text-center">
              <span className="block text-[10px] font-bold uppercase text-[#1B1815]/60">Peso 3 SVG</span>
              <span className="text-lg font-extrabold font-code text-[#3E6B5C]">
                {COLLECTION_30_STATS.totalSvgKb} KB
              </span>
              <span className="block text-[10px] font-bold text-[#3E6B5C]">0 raster incrustado</span>
            </div>
          </div>
        </div>

        {/* Sub-mode switcher: MODO A / MODO B / MODO C / DICTAMEN & BIBLIA 2.3 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F5ECD7] border border-[#1B1815]/25 rounded-md">
            {[
              { id: 'mode_a' as const, label: 'MODO A · Colección completa (36)', icon: Grid3X3 },
              { id: 'mode_b' as const, label: 'MODO B · Inspección individual', icon: Eye },
              { id: 'mode_c' as const, label: 'MODO C · Colección en mesa', icon: Table2 },
              { id: 'verdict_bible' as const, label: 'Dictamen 3.0 · Biblia 2.3 · Rigor', icon: BookOpen },
            ].map((item) => {
              const Icon = item.icon;
              const active = subMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubMode(item.id)}
                  className={`px-3.5 py-2 rounded text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E3A5F] text-[#FDF8EC]'
                      : 'text-[#1B1815] hover:bg-[#FDF8EC]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MODO CAPTURA 7-View Strip (§9) */}
        <div className="bg-white border border-[#1B1815]/20 rounded-md p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1B1815]">
              <Camera className="w-3.5 h-3.5 text-[#C84630]" />
              <span>MODO CAPTURA LIMPIO (7 vistas sin cabeceras ni botones flotantes · Esc o doble clic para salir)</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CAPTURE_VIEW_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => launchCaptureView(opt.id)}
                title={opt.label}
                className="px-2.5 py-1.5 rounded bg-[#1B1815] text-[#FDF8EC] hover:bg-[#C84630] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Camera className="w-3 h-3" />
                <span>{opt.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODO A — COLECCIÓN COMPLETA (36 CARTAS EN CUADRÍCULA UNIFORME)       */}
      {/* ==================================================================== */}
      {subMode === 'mode_a' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#1B1815]/25 rounded-md p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase text-[#1B1815]/60">Formato:</span>
              {[
                { id: 'all' as const, label: `Todas (${COLLECTION_30_STATS.totalCards})` },
                { id: 'raster' as const, label: `JPG Raster (${COLLECTION_30_STATS.rasterCount})` },
                { id: 'svg' as const, label: `SVG V1 (${COLLECTION_30_STATS.svgCount})` },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormatFilter(opt.id)}
                  className={`px-3 py-1.5 rounded text-xs font-extrabold border cursor-pointer ${
                    formatFilter === opt.id
                      ? 'bg-[#1E3A5F] text-[#FDF8EC] border-[#1B1815]'
                      : 'bg-[#F5ECD7] text-[#1B1815] border-[#1B1815]/25'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase text-[#1B1815]/60">Categoría:</span>
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`px-2.5 py-1.5 rounded text-xs font-bold border cursor-pointer ${
                  categoryFilter === 'all'
                    ? 'bg-[#1B1815] text-[#FDF8EC] border-[#1B1815]'
                    : 'bg-white text-[#1B1815] border-[#1B1815]/25'
                }`}
              >
                Todas
              </button>
              {CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold border cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#1B1815] text-[#FDF8EC] border-[#1B1815]'
                      : 'bg-white text-[#1B1815] border-[#1B1815]/25'
                  }`}
                >
                  {CATEGORY_META[cat].label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGridColumns(6)}
                className={`px-2.5 py-1.5 rounded text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                  gridColumns === 6
                    ? 'bg-[#E9BE5B] text-[#1B1815] border-[#1B1815]'
                    : 'bg-white text-[#1B1815] border-[#1B1815]/25'
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                <span>6 col</span>
              </button>
              <button
                type="button"
                onClick={() => setGridColumns(4)}
                className={`px-2.5 py-1.5 rounded text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                  gridColumns === 4
                    ? 'bg-[#E9BE5B] text-[#1B1815] border-[#1B1815]'
                    : 'bg-white text-[#1B1815] border-[#1B1815]/25'
                }`}
              >
                <Columns4 className="w-3.5 h-3.5" />
                <span>4 col</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-[#1B1815]/75">
            Mostrando <strong>{filteredCards.length}</strong> de 36 cartas en orden estable del catálogo canónico, renderizadas con el componente original <strong>ComicCard</strong> y fecha oculta (<code>?</code>). Haz clic en cualquier carta para abrir <strong>MODO B — Inspección individual</strong>.
          </p>

          <div
            className={
              gridColumns === 4
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'
                : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4'
            }
          >
            {filteredCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => openIndividualInspection(card.id)}
                className="group bg-[#FDF8EC] border border-[#1B1815]/25 hover:border-[#1B1815] rounded-md p-3 flex flex-col items-center gap-2.5 text-left transition-all hover:shadow-[3px_3px_0_#1B1815] cursor-pointer"
              >
                <div className="w-full flex items-center justify-between gap-1 text-[10px] font-code">
                  <span className="font-extrabold text-[#1B1815]/70">
                    #{String(card.order).padStart(2, '0')}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-extrabold ${
                      card.resourceType === 'svg'
                        ? 'bg-[#3E6B5C] text-[#FDF8EC]'
                        : 'bg-[#1E3A5F] text-[#FDF8EC]'
                    }`}
                  >
                    {card.formatLabel}
                  </span>
                </div>

                <div className="w-full flex justify-center">
                  <ComicCard card={toPublicCard(card)} revealed={false} variant="hand" />
                </div>

                <div className="w-full space-y-1 border-t border-[#1B1815]/15 pt-2">
                  <p className="text-xs font-extrabold text-[#1B1815] leading-snug line-clamp-2">
                    {card.title}
                  </p>
                  <p className="text-[10px] font-code text-[#1B1815]/65 truncate" title={card.id}>
                    {card.id} · {card.sizeKb} KB
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5">
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${status136BadgeClass(
                        card.status136px
                      )}`}
                    >
                      136px: {card.status136px}
                    </span>
                    <span className="text-[9px] font-bold text-[#1B1815]/60">{card.batch}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODO B — INSPECCIÓN INDIVIDUAL COMPLETA                              */}
      {/* ==================================================================== */}
      {subMode === 'mode_b' && (
        <div className="space-y-5">
          {/* Card Navigation Bar */}
          <div className="bg-white border border-[#1B1815]/25 rounded-md p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const prev =
                    FINAL_AUDIT_30_CARDS[
                      (selectedIndex - 1 + FINAL_AUDIT_30_CARDS.length) % FINAL_AUDIT_30_CARDS.length
                    ];
                  setSelectedCardId(prev.id);
                }}
                className="px-3 py-1.5 rounded bg-[#1B1815] text-[#FDF8EC] hover:bg-[#1E3A5F] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Anterior</span>
              </button>

              <select
                value={selectedCard.id}
                onChange={(e) => setSelectedCardId(e.target.value)}
                className="px-3 py-1.5 rounded bg-[#F5ECD7] border border-[#1B1815]/40 text-xs sm:text-sm font-extrabold text-[#1B1815]"
              >
                {FINAL_AUDIT_30_CARDS.map((c) => (
                  <option key={c.id} value={c.id}>
                    #{String(c.order).padStart(2, '0')} · {c.title} ({c.formatLabel})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  const next =
                    FINAL_AUDIT_30_CARDS[(selectedIndex + 1) % FINAL_AUDIT_30_CARDS.length];
                  setSelectedCardId(next.id);
                }}
                className="px-3 py-1.5 rounded bg-[#1B1815] text-[#FDF8EC] hover:bg-[#1E3A5F] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-xs font-code text-[#1B1815]/70">
              Carta {selectedCard.order} de {FINAL_AUDIT_30_CARDS.length} · Usa teclas ← / → para recorrer las 36
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Left: Uncropped Original 4:3 Artwork */}
            <div className="xl:col-span-7 bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-code font-bold uppercase text-[#1B1815]/60">
                    Ilustración original sin marco ni recorte (proporción exacta 4:3)
                  </span>
                  <h3 className="text-lg font-extrabold text-[#1B1815]">{selectedCard.title}</h3>
                </div>
                <span
                  className={`text-xs font-code font-extrabold px-2.5 py-1 rounded ${
                    selectedCard.resourceType === 'svg'
                      ? 'bg-[#3E6B5C] text-[#FDF8EC]'
                      : 'bg-[#1E3A5F] text-[#FDF8EC]'
                  }`}
                >
                  {selectedCard.formatLabel} · {measuredDims[selectedCard.id] || selectedCard.dimensions} · {selectedCard.sizeKb} KB
                </span>
              </div>

              <div className="w-full aspect-[4/3] bg-[#DDD8CE] p-2 border border-[#1B1815]/30">
                <img
                  src={selectedCard.assetUrl}
                  alt={selectedCard.title}
                  onLoad={(e) => handleImgLoad(selectedCard, e)}
                  className="w-full h-full object-contain bg-white block"
                />
              </div>

              {/* Technical Spec Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-white border border-[#1B1815]/20 rounded p-3">
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#1B1815]/55">ID canónico</span>
                  <span className="font-code font-extrabold">{selectedCard.id}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#1B1815]/55">Categoría</span>
                  <span className="font-extrabold">{CATEGORY_META[selectedCard.category].label}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#1B1815]/55">Lote origen</span>
                  <span className="font-extrabold">{selectedCard.batch}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#1B1815]/55">Archivo activo</span>
                  <span className="font-code text-[11px] block truncate" title={selectedCard.fileId}>
                    {selectedCard.fileId}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Real ComicCard + Exact 136x102 Preview + Audits */}
            <div className="xl:col-span-5 space-y-4">
              {/* Real Card + Exact 136x102 Scale Test */}
              <div className="bg-white border border-[#1B1815]/25 rounded-md p-4 space-y-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1B1815]">
                  Carta real (oculta / revelada sintética) y test exacto 136 × 102 px
                </h4>

                <div className="flex flex-wrap items-start justify-around gap-4">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase text-[#1B1815]/60">
                      ComicCard mano (?)
                    </span>
                    <ComicCard card={toPublicCard(selectedCard)} revealed={false} variant="hand" />
                  </div>

                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase text-[#1E3A5F]">
                      Revelada (año QA sintético)
                    </span>
                    <ComicCard
                      card={toSyntheticRevealedCard(selectedCard)}
                      revealed={true}
                      variant="timeline"
                    />
                  </div>

                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase text-[#C84630]">
                      Exacto 136 × 102 px
                    </span>
                    <div className="w-[136px] h-[102px] border-2 border-[#1B1815] bg-white overflow-hidden">
                      <img
                        src={selectedCard.assetUrl}
                        alt={`${selectedCard.title} 136x102`}
                        className="w-full h-full object-cover block"
                      />
                    </div>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${status136BadgeClass(
                        selectedCard.status136px
                      )}`}
                    >
                      {selectedCard.status136px}
                    </span>
                  </div>
                </div>
              </div>

              {/* Detailed Audit Notes */}
              <div className="bg-[#FDF8EC] border border-[#1B1815]/25 rounded-md p-4 space-y-3 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded font-extrabold ${status136BadgeClass(
                      selectedCard.status136px
                    )}`}
                  >
                    Lectura 136×102 px: {selectedCard.status136px}
                  </span>
                  <span className="px-2 py-0.5 rounded font-extrabold bg-[#1E3A5F] text-[#FDF8EC]">
                    Rigor histórico: {selectedCard.historicalStatus}
                  </span>
                  {selectedCard.historicalHighlight && (
                    <span className="px-2 py-0.5 rounded font-extrabold bg-[#C84630] text-[#FDF8EC]">
                      Caso §6 auditado
                    </span>
                  )}
                  {selectedCard.hasPilotCropScale && (
                    <span className="px-2 py-0.5 rounded font-extrabold bg-[#FEF3C7] text-[#92400E] border border-[#D99B26]">
                      Micro-recorte CSS piloto (scale)
                    </span>
                  )}
                  {selectedCard.hasAuthorizedHumanPresence && (
                    <span className="px-2 py-0.5 rounded font-extrabold bg-[#E5E7EB] text-[#1B1815] border border-[#1B1815]/30">
                      Presencia humana protegida/autorizada
                    </span>
                  )}
                </div>

                <div>
                  <strong className="block text-[#1B1815] uppercase text-[10px] tracking-wider">
                    Prueba de lectura en tamaño real (136 × 102 px)
                  </strong>
                  <p className="text-[#1B1815]/85 leading-relaxed mt-0.5">{selectedCard.note136px}</p>
                </div>

                <div>
                  <strong className="block text-[#1E3A5F] uppercase text-[10px] tracking-wider">
                    Auditoría histórica y científica
                  </strong>
                  <p className="text-[#1B1815]/85 leading-relaxed mt-0.5">
                    {selectedCard.historicalNote}
                  </p>
                </div>

                <div>
                  <strong className="block text-[#3E6B5C] uppercase text-[10px] tracking-wider">
                    Dictamen del Director Artístico (Biblia 2.3)
                  </strong>
                  <p className="text-[#1B1815]/85 leading-relaxed mt-0.5">
                    {selectedCard.artDirectorNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODO C — COLECCIÓN EN MESA (PARTIDA REAL SIMULADA · 36 CARTAS)       */}
      {/* ==================================================================== */}
      {subMode === 'mode_c' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#1B1815]/25 rounded-md p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1B1815]">
                  Integración visual real sobre la mesa de juego (3 mesas × 12 cartas = 36 cartas completas)
                </h3>
                <p className="text-xs text-[#1B1815]/75">
                  Reproduce exactamente la mesa en primera persona, mano del jugador (fecha oculta <code>?</code>), rivales, línea temporal y descarte con el tapete y marcos originales. Las fechas reveladas en la línea temporal son <strong>exclusivamente años QA sintéticos (1010–1360)</strong>; jamás se exponen fechas reales del servidor.
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTableViewport('desktop')}
                  className={`px-3 py-1.5 rounded text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer ${
                    tableViewport === 'desktop'
                      ? 'bg-[#1B1815] text-[#FDF8EC] border-[#1B1815]'
                      : 'bg-white text-[#1B1815] border-[#1B1815]/25'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Escritorio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTableViewport('mobile')}
                  className={`px-3 py-1.5 rounded text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer ${
                    tableViewport === 'mobile'
                      ? 'bg-[#1B1815] text-[#FDF8EC] border-[#1B1815]'
                      : 'bg-white text-[#1B1815] border-[#1B1815]/25'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Móvil (390px)</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {tablePresets.map((preset, idx) => (
                  <button
                    key={preset.room.roomCode}
                    type="button"
                    onClick={() => setTablePreset(idx as 0 | 1 | 2)}
                    className={`px-3 py-1.5 rounded text-xs font-extrabold border cursor-pointer ${
                      tablePreset === idx
                        ? 'bg-[#1E3A5F] text-[#FDF8EC] border-[#1B1815]'
                        : 'bg-[#F5ECD7] text-[#1B1815] border-[#1B1815]/25'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <span className="text-[11px] font-extrabold uppercase text-[#1B1815]/60 mr-1">
                  Jugadores:
                </span>
                {([2, 3, 4] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setTablePlayerCount(cnt)}
                    className={`px-2.5 py-1 rounded text-xs font-extrabold border cursor-pointer ${
                      tablePlayerCount === cnt
                        ? 'bg-[#E9BE5B] text-[#1B1815] border-[#1B1815]'
                        : 'bg-white text-[#1B1815] border-[#1B1815]/25'
                    }`}
                  >
                    {cnt}P
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div
              className={
                tableViewport === 'mobile'
                  ? 'w-[390px] max-w-full border-4 border-[#1B1815] rounded-xl overflow-hidden shadow-lg bg-[#162B42]'
                  : 'w-full border-2 border-[#1B1815] rounded-md overflow-hidden shadow-md bg-[#162B42]'
              }
            >
              <GameTableView
                key={`${activeTableRoom.roomCode}-${tableViewport}-${tablePlayerCount}`}
                room={activeTableRoom}
                myPlayerId="qa-p1"
                connectionStatus="CONNECTED"
                errorMessage={null}
                onPlayCard={NOOP}
                onRematch={NOOP}
                onLeaveRoom={NOOP}
                onOpenRules={NOOP}
                onDismissError={NOOP}
                containerClassName={tableViewport === 'mobile' ? 'h-[680px]' : 'h-[740px]'}
              />
            </div>
          </div>

          {/* Index of the 12 cards currently mounted in this tabletop view */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/25 rounded-md p-4 space-y-2">
            <p className="text-xs font-extrabold uppercase text-[#1B1815]/70">
              Cartas activas en esta mesa (clic para abrir MODO B — Inspección individual):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {activeTablePreset.cardsInPreset.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => openIndividualInspection(card.id)}
                  className="px-2.5 py-1 rounded bg-white border border-[#1B1815]/30 hover:border-[#1B1815] text-[11px] font-bold text-[#1B1815] cursor-pointer"
                >
                  #{String(card.order).padStart(2, '0')} {card.title} ({card.formatLabel})
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* DICTAMEN GLOBAL 3.0 · BIBLIA 2.3 (14 PUNTOS) · RIGOR §6 · INTERFAZ   */}
      {/* ==================================================================== */}
      {subMode === 'verdict_bible' && (
        <div className="space-y-6">
          {/* Independent Art Director & Engineer Verdicts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[ART_DIRECTOR_VERDICT_30, ENGINEER_VERDICT_30].map((v) => (
              <article
                key={v.role}
                className="bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1B1815]/15 pb-3">
                  <h3 className="text-base font-extrabold text-[#1B1815]">
                    DICTAMEN INDEPENDIENTE · {v.role}
                  </h3>
                  <span className="px-2.5 py-1 rounded bg-[#E9BE5B] text-[#1B1815] border border-[#1B1815]/40 text-xs font-extrabold">
                    {v.decision}
                  </span>
                </div>

                <p className="text-sm text-[#1B1815]/85 leading-relaxed">{v.summary}</p>

                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold uppercase text-[#3E6B5C]">
                    Fortalezas verificadas
                  </p>
                  <ul className="space-y-1 text-xs text-[#1B1815]/85 list-disc pl-4">
                    {v.strengths.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold uppercase text-[#9E5A14]">
                    Observaciones honestas no bloqueantes
                  </p>
                  <ul className="space-y-1 text-xs text-[#1B1815]/85 list-disc pl-4">
                    {v.observations.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          {/* 3 SVG vs 3 Master Raster Expanded Comparison */}
          <div className="bg-white border border-[#1B1815]/25 rounded-md p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-[#1E3A5F]" />
              <h3 className="text-base font-extrabold text-[#1B1815]">
                Comparación ampliada: 3 SVG editoriales V1 frente a 3 raster maestras (Biblia 2.3)
              </h3>
            </div>

            <div className="space-y-4">
              {SVG_VS_RASTER_MASTERS.map((pair) => {
                const svgCard = FINAL_AUDIT_30_CARDS.find((c) => c.id === pair.svgId)!;
                const rasterCard = FINAL_AUDIT_30_CARDS.find((c) => c.id === pair.rasterId)!;
                return (
                  <div
                    key={pair.svgId}
                    className="bg-[#FAF8F4] border border-[#1B1815]/20 rounded-md p-4 space-y-3"
                  >
                    <p className="text-xs font-bold text-[#1B1815]/80">{pair.rationale}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[svgCard, rasterCard].map((card) => (
                        <div key={card.id} className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => openIndividualInspection(card.id)}
                              className="text-xs font-extrabold text-[#1B1815] hover:underline cursor-pointer"
                            >
                              {card.title} ({card.id})
                            </button>
                            <span
                              className={`text-[10px] font-code font-extrabold px-2 py-0.5 rounded ${
                                card.resourceType === 'svg'
                                  ? 'bg-[#3E6B5C] text-[#FDF8EC]'
                                  : 'bg-[#1E3A5F] text-[#FDF8EC]'
                              }`}
                            >
                              {card.formatLabel} · {card.sizeKb} KB
                            </span>
                          </div>
                          <div className="w-full aspect-[4/3] bg-white border border-[#1B1815]/35 overflow-hidden">
                            <img
                              src={card.assetUrl}
                              alt={card.title}
                              className="w-full h-full object-contain block"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Historical & Scientific Audit — 9 Highlighted Cases (§6) */}
          <div className="bg-white border border-[#1B1815]/25 rounded-md p-5 space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#3E6B5C]" />
              <h3 className="text-base font-extrabold text-[#1B1815]">
                Auditoría histórica y científica · 9 casos críticos verificados (§6)
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {highlightedHistoricalCards.map((card) => (
                <div
                  key={card.id}
                  className="bg-[#FAF8F4] border border-[#1B1815]/20 rounded p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openIndividualInspection(card.id)}
                      className="text-xs font-extrabold text-[#1E3A5F] hover:underline text-left cursor-pointer"
                    >
                      {card.title}
                    </button>
                    <span className="text-[10px] font-code font-bold px-1.5 py-0.5 rounded bg-[#3E6B5C] text-[#FDF8EC]">
                      {card.formatLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#1B1815]/80 leading-relaxed">
                    {card.historicalNote}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 14-Point Art Bible 2.3 Official Checklist (§8) */}
          <div className="bg-white border border-[#1B1815]/25 rounded-md p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#1E3A5F]" />
              <h3 className="text-base font-extrabold text-[#1B1815]">
                Biblia Artística 2.3 — Consolidación normativa definitiva (14 puntos · §8)
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ART_BIBLE_23_OFFICIAL_STANDARD.map((item) => (
                <div
                  key={item.number}
                  className="bg-[#FAF8F4] border border-[#1B1815]/20 rounded p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#1B1815]">
                      {item.number}. {item.title}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                        item.status === 'Consolidada en 3.0'
                          ? 'bg-[#1E3A5F] text-[#FDF8EC]'
                          : 'bg-[#3E6B5C] text-[#FDF8EC]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#1B1815]/80 leading-snug">{item.specification}</p>
                  <p className="text-[10px] font-code text-[#3E6B5C] font-bold">
                    Evidencia: {item.evidence}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* UI Integration Audit (§7) */}
          <div className="bg-white border border-[#1B1815]/25 rounded-md p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#9E5A14]" />
              <h3 className="text-base font-extrabold text-[#1B1815]">
                Auditoría de integración con la interfaz · Escritorio y Móvil (§7)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#1B1815]/25 text-[#1B1815]/70">
                    <th className="py-2 pr-3">Pantalla / flujo</th>
                    <th className="py-2 px-3">Escritorio</th>
                    <th className="py-2 px-3">Móvil</th>
                    <th className="py-2 pl-3">Verificación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B1815]/15">
                  {UI_INTEGRATION_AUDIT_30.map((row) => (
                    <tr key={row.screen}>
                      <td className="py-2.5 pr-3 font-extrabold text-[#1B1815]">{row.screen}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-[#3E6B5C] text-[#FDF8EC] font-bold text-[10px]">
                          {row.desktopStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-[#3E6B5C] text-[#FDF8EC] font-bold text-[10px]">
                          {row.mobileStatus}
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 text-[#1B1815]/80">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
