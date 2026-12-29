import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Layers,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import {
  CALENDAR_SYSTEM_LABELS,
  formatHistoricalYear,
  type LastMoveResult,
  type PlayerPublicState,
  type PublicCard,
  type RevealedCard,
  type RoomPublicState,
} from '../../shared/types';
import type { ConnectionStatus } from '../lib/roomClient';
import { soundFx } from '../lib/soundFx';
import {
  ASSET_IMAGES,
  CardIllustration,
  CATEGORY_META,
  ComicAvatar,
  CronocomicLogo,
} from './ComicArtwork';
import { ComicCard } from './ComicCard';
import { VictoryOverlay } from './VictoryOverlay';

interface GameTableViewProps {
  room: RoomPublicState;
  myPlayerId: string;
  connectionStatus: ConnectionStatus;
  errorMessage: string | null;
  onPlayCard: (cardId: string, insertIndex: number) => void;
  onRematch: () => void;
  onLeaveRoom: () => void;
  onOpenRules: () => void;
  onDismissError: () => void;
  /** Optional height class override for embedded QA previews; defaults to full single-screen `h-dvh`. */
  containerClassName?: string;
  /** True when a higher-priority overlay (e.g. RulesModal) is open so Escape closes it first. */
  isHigherModalOpen?: boolean;
}

type InspectedCard = {
  card: PublicCard | RevealedCard;
  revealed: boolean;
  ownerLabel?: string;
};

function useIsDesktopLg(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export const GameTableView: React.FC<GameTableViewProps> = ({
  room,
  myPlayerId,
  connectionStatus,
  errorMessage,
  onPlayCard,
  onRematch,
  onLeaveRoom,
  onOpenRules,
  onDismissError,
  containerClassName = 'h-dvh',
  isHigherModalOpen = false,
}) => {
  const isDesktopLg = useIsDesktopLg();
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [inspected, setInspected] = useState<InspectedCard | null>(null);
  const [muted, setMuted] = useState<boolean>(soundFx.isMuted());
  const [copiedCode, setCopiedCode] = useState(false);
  const [victoryDismissed, setVictoryDismissed] = useState(false);
  const [impactBurst, setImpactBurst] = useState<{
    id: string;
    label: string;
    tone: 'success' | 'error' | 'tiebreaker';
  } | null>(null);
  const [failedRevealMove, setFailedRevealMove] = useState<LastMoveResult | null>(null);
  const [bannerText, setBannerText] = useState<string | null>(null);
  const [submittingMove, setSubmittingMove] = useState(false);

  const timelineScrollRef = useRef<HTMLDivElement | null>(null);
  const mobileOpponentRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const modalTriggerRef = useRef<HTMLElement | null>(null);
  const inspectedCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastMoveIdRef = useRef<string | null>(null);
  const prevRoundRef = useRef<number>(room.roundNumber);
  const prevPhaseRef = useRef<string>(room.phase);

  const openInspectedModal = useCallback((next: InspectedCard) => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      modalTriggerRef.current = document.activeElement;
    } else {
      modalTriggerRef.current = null;
    }
    setInspected(next);
  }, []);

  const closeInspectedModal = useCallback(() => {
    setInspected(null);
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        const trigger = modalTriggerRef.current;
        modalTriggerRef.current = null;
        if (trigger && trigger.isConnected) {
          trigger.focus({ preventScroll: true });
        }
      });
    }
  }, []);

  const me = useMemo(
    () => room.players.find((p) => p.id === myPlayerId) ?? null,
    [room.players, myPlayerId]
  );

  const activePlayer = useMemo(
    () => room.players.find((p) => p.id === room.currentTurnPlayerId) ?? null,
    [room.players, room.currentTurnPlayerId]
  );

  const isManga = room.edition === 'manga';

  const isMyTurn =
    (room.phase === 'PLAYING' || room.phase === 'TIEBREAKER') &&
    room.currentTurnPlayerId === myPlayerId &&
    Boolean(me && !me.eliminated);

  // Order opponents clockwise relative to my own seat for authentic first-person tabletop perspective
  const opponentsClockwise = useMemo(() => {
    const myIdx = room.players.findIndex((p) => p.id === myPlayerId);
    if (myIdx === -1) return room.players;
    const ordered: PlayerPublicState[] = [];
    for (let offset = 1; offset < room.players.length; offset++) {
      ordered.push(room.players[(myIdx + offset) % room.players.length]);
    }
    return ordered;
  }, [room.players, myPlayerId]);

  const selectedCard = useMemo(
    () => me?.hand.find((c) => c.id === selectedCardId) ?? null,
    [me, selectedCardId]
  );

  // Auto-center active rival in the mobile top strip when their turn starts (for 3-4 player matches)
  useEffect(() => {
    if (isDesktopLg) return;
    const turnId = room.currentTurnPlayerId;
    if (!turnId || turnId === myPlayerId) return;
    const el = mobileOpponentRefs.current[turnId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [isDesktopLg, room.currentTurnPlayerId, myPlayerId]);

  // Focus close button when card inspector modal opens
  useEffect(() => {
    if (!inspected) return;
    const frame = window.requestAnimationFrame(() => {
      inspectedCloseBtnRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [inspected]);

  // Close card inspector modal with Escape only when open and no higher-priority modal is open
  useEffect(() => {
    if (!inspected || isHigherModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeInspectedModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspected, isHigherModalOpen, closeInspectedModal]);

  // Reset selection when turn changes or hand no longer has selected card
  useEffect(() => {
    setSubmittingMove(false);
    if (!isMyTurn) {
      setSelectedCardId(null);
      setSelectedSlot(null);
    } else if (selectedCardId && !me?.hand.some((c) => c.id === selectedCardId)) {
      setSelectedCardId(null);
      setSelectedSlot(null);
    }
  }, [isMyTurn, me?.hand, selectedCardId, room.version]);

  // Reset victory modal state whenever phase re-enters FINISHED
  useEffect(() => {
    if (room.phase === 'FINISHED') {
      setVictoryDismissed(false);
      soundFx.victory();
    }
  }, [room.phase]);

  // React to new moves with comic impact bursts & failed-card reveal animation
  useEffect(() => {
    const move = room.lastMove;
    if (!move || move.actionId === lastMoveIdRef.current) return;
    lastMoveIdRef.current = move.actionId;

    if (move.correct) {
      soundFx.success();
      setFailedRevealMove(null);
      setImpactBurst({
        id: move.actionId,
        label: room.phase === 'FINISHED' ? '¡BOOM!' : '¡CLAC!',
        tone: 'success',
      });
      const t = window.setTimeout(() => setImpactBurst(null), 900);
      return () => window.clearTimeout(t);
    } else {
      soundFx.error();
      setImpactBurst({
        id: move.actionId,
        label: '¡UPS!',
        tone: 'error',
      });
      setFailedRevealMove(move);
      const t1 = window.setTimeout(() => setImpactBurst(null), 950);
      const t2 = window.setTimeout(() => {
        setFailedRevealMove((curr) => (curr?.actionId === move.actionId ? null : curr));
      }, 3200);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
  }, [room.lastMove, room.phase]);

  // React to round transitions and tiebreaker start
  useEffect(() => {
    if (room.phase === 'TIEBREAKER' && prevPhaseRef.current !== 'TIEBREAKER') {
      soundFx.tiebreaker();
      setBannerText('¡DESEMPATE OFICIAL! SOLO QUEDAN LOS FINALISTAS');
      const t = window.setTimeout(() => setBannerText(null), 2800);
      prevPhaseRef.current = room.phase;
      prevRoundRef.current = room.roundNumber;
      return () => window.clearTimeout(t);
    }
    if (room.roundNumber > prevRoundRef.current && room.phase !== 'FINISHED') {
      setBannerText(
        room.phase === 'TIEBREAKER'
          ? `DESEMPATE · RONDA ${room.tiebreakerRound}`
          : `RONDA ${room.roundNumber}`
      );
      const t = window.setTimeout(() => setBannerText(null), 1900);
      prevRoundRef.current = room.roundNumber;
      prevPhaseRef.current = room.phase;
      return () => window.clearTimeout(t);
    }
    prevRoundRef.current = room.roundNumber;
    prevPhaseRef.current = room.phase;
  }, [room.roundNumber, room.phase, room.tiebreakerRound]);

  const toggleAudio = () => {
    const next = !muted;
    soundFx.setMuted(next);
    setMuted(next);
  };

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(room.roomCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const scrollTimelineBy = (delta: number) => {
    timelineScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleSelectHandCard = (cardId: string) => {
    if (!isMyTurn || submittingMove) return;
    soundFx.cardSelect();
    if (selectedCardId === cardId) {
      setSelectedCardId(null);
      setSelectedSlot(null);
    } else {
      setSelectedCardId(cardId);
      setSelectedSlot(null);
    }
  };

  const handleConfirmPlacement = () => {
    if (!isMyTurn || !selectedCardId || selectedSlot === null || submittingMove) return;
    soundFx.cardPlace();
    setSubmittingMove(true);
    onPlayCard(selectedCardId, selectedSlot);
  };

  const formatCardTimelineYear = (card: RevealedCard): string => {
    return formatHistoricalYear(card.year, card.dateApproximate, card.calendarSystem);
  };

  const describeSlotPosition = (slotIdx: number): string => {
    if (room.timeline.length === 0) return 'en el centro';
    if (slotIdx === 0) {
      return `antes de ${formatCardTimelineYear(room.timeline[0])}`;
    }
    if (slotIdx === room.timeline.length) {
      const last = room.timeline[room.timeline.length - 1];
      return `después de ${formatCardTimelineYear(last)}`;
    }
    const leftCard = room.timeline[slotIdx - 1];
    const rightCard = room.timeline[slotIdx];
    const leftYear = formatCardTimelineYear(leftCard);
    const rightYear = formatCardTimelineYear(rightCard);
    return `entre ${leftYear} y ${rightYear}`;
  };

  const opponentCount = opponentsClockwise.length;
  const useDenseOpponentCards = opponentCount >= 3;

  // Unified single-row top seating classes for Desktop (2, 3, 4 players + 5-6 fallback)
  const desktopOpponentsGridClass =
    opponentCount <= 1
      ? 'flex justify-center'
      : opponentCount === 2
        ? 'grid grid-cols-2 gap-2.5 max-w-[920px] mx-auto w-full'
        : opponentCount === 3
          ? 'grid grid-cols-3 gap-2 w-full'
          : 'flex items-stretch gap-2 overflow-x-auto comic-scroll pb-0.5';

  const renderOpponentSeat = (opp: PlayerPublicState, isMobileStrip: boolean) => {
    const isTurn = room.currentTurnPlayerId === opp.id && room.phase !== 'FINISHED';
    const isSoloMobile = isMobileStrip && opponentCount === 1;
    const isDenseCard = isMobileStrip ? opponentCount >= 2 : useDenseOpponentCards;

    return (
      <div
        key={opp.id}
        ref={
          isMobileStrip
            ? (node) => {
                mobileOpponentRefs.current[opp.id] = node;
              }
            : undefined
        }
        className={`relative rounded-lg border-[2px] border-[#1B1815] shadow-[2px_2px_0_#1B1815] transition-colors flex flex-col justify-between ${
          opp.eliminated
            ? 'bg-[#D6CFC2]/90 opacity-75'
            : isTurn
              ? 'bg-[#F8E7B9] ring-[2.5px] ring-[#C84630]'
              : 'bg-[#FDF8EC]/96'
        } ${
          isMobileStrip
            ? isSoloMobile
              ? 'w-full px-2 py-1.5'
              : 'shrink-0 snap-center px-2 py-1.5 min-w-[298px] max-w-[320px]'
            : opponentCount >= 4
              ? 'shrink-0 px-2 py-1.5 min-w-[320px]'
              : 'px-2.5 py-1.5 min-w-0'
        }`}
      >
        {/* Slim single-line opponent header */}
        <div className="flex items-center justify-between gap-1.5 mb-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <ComicAvatar avatarId={opp.avatarId} size={isMobileStrip ? 22 : 26} />
            <p className="font-extrabold text-[11px] sm:text-xs text-[#1B1815] truncate leading-none">
              {opp.nickname}
            </p>
            <span className="text-[10px] sm:text-[11px] font-bold text-[#1B1815]/65 whitespace-nowrap shrink-0 leading-none">
              · {opp.eliminated ? 'Eliminado' : `${opp.hand.length}`}
              {!opp.connected ? ' · Off' : ''}
            </span>
          </div>

          {isTurn && (
            <span className="font-comic text-[11px] sm:text-xs bg-[#C84630] text-[#E9BE5B] border-[1.5px] border-[#1B1815] rounded px-1.5 py-[1px] leading-none whitespace-nowrap shrink-0">
              ¡SU TURNO!
            </span>
          )}
          {!isTurn && opp.tiebreakerOutcome === 'CORRECT' && room.phase === 'TIEBREAKER' && (
            <span className="font-comic text-[11px] bg-[#3E6B5C] text-[#FDF8EC] border-[1.5px] border-[#1B1815] rounded px-1.5 py-[1px] leading-none whitespace-nowrap">
              ACERTÓ
            </span>
          )}
          {!isTurn && opp.tiebreakerOutcome === 'FAILED' && room.phase === 'TIEBREAKER' && (
            <span className="font-comic text-[11px] bg-[#C84630] text-[#FDF8EC] border-[1.5px] border-[#1B1815] rounded px-1.5 py-[1px] leading-none whitespace-nowrap">
              FALLÓ
            </span>
          )}
        </div>

        {/* Public Opponent Mini-Cards (4:3 art + readable 2-line title + tap-to-inspect; dates ALWAYS hidden `?`) */}
        <div
          className={`flex items-center gap-1 sm:gap-1.5 overflow-x-auto comic-scroll ${
            isSoloMobile ? 'justify-center' : 'justify-start sm:justify-center'
          }`}
        >
          {opp.hand.length === 0 ? (
            <span className="text-[11px] font-extrabold text-[#3E6B5C] py-3 px-1">
              ¡Sin cartas en mano!
            </span>
          ) : (
            opp.hand.map((card) => (
              <div key={card.id} className="shrink-0">
                <ComicCard
                  card={card}
                  revealed={false}
                  variant="opponent"
                  compact={isDenseCard}
                  onClick={() =>
                    openInspectedModal({
                      card,
                      revealed: false,
                      ownerLabel: `Carta en mano de ${opp.nickname}`,
                    })
                  }
                />
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`${containerClassName} w-full flex flex-col overflow-hidden relative ${
        isManga ? 'manga-table-surface' : ''
      }`}
      style={
        isManga
          ? undefined
          : {
              backgroundColor: '#162B42',
              backgroundImage: `radial-gradient(circle at 50% 45%, rgba(22, 43, 66, 0.14), rgba(14, 27, 42, 0.56)), url(${ASSET_IMAGES.tableSurface})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
      }
    >
      {/* Compact Editorial HUD Top Bar (strictly <= 46px height, zero logo clipping on 360px mobile) */}
      <header
        className={`w-full border-b-[2px] px-2.5 sm:px-4 py-1.5 [@media(max-height:520px)]:py-1 z-20 shrink-0 ${
          isManga ? 'bg-[#FAF9F6] border-[#111111]' : 'bg-[#FDF8EC] border-[#1B1815]'
        }`}
      >
        <div className="max-w-[1520px] mx-auto flex items-center justify-between gap-2">
          {/* Zone 1: Brand + Room Code */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex">
              <CronocomicLogo size="sm" edition={room.edition} />
            </span>
            <span
              className={`inline-flex sm:hidden font-comic text-xl tracking-wide leading-none select-none ${
                isManga
                  ? 'text-[#111111] drop-shadow-[1px_1px_0_#D4A017]'
                  : 'text-[#C84630] drop-shadow-[1px_1px_0_#1B1815]'
              }`}
            >
              {isManga ? 'MANGA' : 'CRONO'}
            </span>
            <button
              type="button"
              onClick={copyRoomCode}
              title="Copiar código de sala"
              className={`hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 border-[2px] rounded font-code text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                isManga
                  ? 'bg-[#111111] border-[#111111] text-[#E8C15A] hover:bg-[#E8C15A] hover:text-[#111111]'
                  : 'bg-[#F5ECD7] border-[#1B1815] text-[#1B1815] hover:bg-[#E9BE5B]'
              }`}
            >
              <span>{room.roomCode}</span>
              {copiedCode ? (
                <Check className="w-3 h-3 text-[#3E6B5C]" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          </div>

          {/* Zone 2: Single-Line Round & Active Turn Indicator */}
          <div className="flex items-center justify-center min-w-0 flex-1 px-1">
            <div
              className={`px-2.5 py-0.5 rounded border-[2px] border-[#1B1815] font-extrabold text-[11px] sm:text-xs whitespace-nowrap truncate max-w-full ${
                room.phase === 'TIEBREAKER'
                  ? 'bg-[#C84630] text-[#E9BE5B]'
                  : isMyTurn
                    ? 'bg-[#E9BE5B] text-[#1B1815]'
                    : 'bg-[#F5ECD7] text-[#1B1815]'
              }`}
            >
              {room.phase === 'FINISHED' ? (
                <span>Partida terminada</span>
              ) : room.phase === 'TIEBREAKER' ? (
                <span>
                  Desempate R{room.tiebreakerRound} ·{' '}
                  {isMyTurn ? '¡TU TURNO!' : activePlayer?.nickname ?? '...'}
                </span>
              ) : (
                <span>
                  R{room.roundNumber} ·{' '}
                  {isMyTurn ? '¡TU TURNO!' : `Turno de ${activePlayer?.nickname ?? '...'}`}
                </span>
              )}
            </div>
          </div>

          {/* Zone 3: Compact Functional Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {room.phase === 'FINISHED' && victoryDismissed && (
              <button
                type="button"
                onClick={() => setVictoryDismissed(false)}
                className="comic-btn bg-[#E9BE5B] text-[#1B1815] font-extrabold text-[11px] px-2 py-1 rounded inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Podio</span>
              </button>
            )}
            <button
              type="button"
              onClick={toggleAudio}
              className="comic-btn bg-[#F5ECD7] text-[#1B1815] p-1.5 rounded cursor-pointer"
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
              title={muted ? 'Activar sonido' : 'Silenciar sonido'}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>
            <button
              type="button"
              onClick={onOpenRules}
              className="comic-btn bg-[#F5ECD7] text-[#1B1815] p-1.5 rounded cursor-pointer"
              aria-label="Ver reglas"
              title="Reglas oficiales"
            >
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={onLeaveRoom}
              className="comic-btn bg-[#FBF1EE] text-[#A93624] p-1.5 rounded cursor-pointer"
              aria-label="Salir de la sala"
              title="Salir de la sala"
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Non-intrusive Floating Connection / Error Alerts (overlaying top of felt so they never break 1-frame height) */}
      {connectionStatus !== 'CONNECTED' && (
        <div className="absolute top-[46px] inset-x-0 z-30 bg-[#E9BE5B] border-b-[2px] border-[#1B1815] px-3 py-1 text-center text-[11px] font-extrabold text-[#1B1815] flex items-center justify-center gap-1.5">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Conexión interrumpida. Reconectando a tu asiento...</span>
        </div>
      )}

      {errorMessage && (
        <div className="absolute top-[46px] inset-x-0 z-30 bg-[#FBF1EE] border-b-[2px] border-[#C84630] px-3 py-1.5 text-xs font-extrabold text-[#8E2A1A] flex items-center justify-center gap-3">
          <span className="truncate">{errorMessage}</span>
          <button
            type="button"
            onClick={onDismissError}
            className="underline hover:no-underline shrink-0 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* MAIN SINGLE-FRAME TABLETOP AREA (strict 3-row CSS Grid on tall viewports; independent stacked vertical scroll on short/landscape viewports <= 589px so bands never overlap) */}
      <main className="flex-1 min-h-0 max-w-[1560px] w-full mx-auto px-2 sm:px-4 py-1 sm:py-1.5 grid grid-rows-[auto_minmax(0,1fr)_auto] gap-1 sm:gap-1.5 relative overflow-hidden [@media(max-height:589px)]:flex [@media(max-height:589px)]:flex-col [@media(max-height:589px)]:gap-2 [@media(max-height:589px)]:overflow-y-auto [@media(max-height:589px)]:pb-3">
        {/* BAND 1: UNIFIED TOP OPPONENTS ROW (1–3 opponents visible in 1 sleek top row for 2, 3, and 4 players) */}
        <section
          aria-label="Otros jugadores en la mesa"
          className="w-full min-w-0 relative z-10 [@media(max-height:589px)]:shrink-0"
        >
          {/* Mount strictly one opponent layout (desktop OR mobile strip) to avoid duplicate hidden DOM/<img> nodes */}
          {isDesktopLg ? (
            <div className={desktopOpponentsGridClass}>
              {opponentsClockwise.map((opp) => renderOpponentSeat(opp, false))}
            </div>
          ) : (
            <div className="flex items-stretch gap-2 overflow-x-auto snap-x snap-mandatory comic-scroll">
              {opponentsClockwise.map((opp) => renderOpponentSeat(opp, true))}
            </div>
          )}
        </section>

        {/* BAND 2: CENTER SHARED TIMELINE & DECKS (Strictly bounded middle grid track) */}
        <section className="min-h-0 min-w-0 w-full h-full flex flex-col justify-center gap-1 relative z-10 overflow-hidden [@media(max-height:589px)]:h-auto [@media(max-height:589px)]:shrink-0 [@media(max-height:589px)]:overflow-visible">
          {/* Slim Decks + Timeline Controls Strip */}
          <div className="flex items-center justify-between gap-2 px-0.5 shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div
                className={`comic-panel-sm px-2 py-0.5 inline-flex items-center gap-1 ${
                  isManga ? 'bg-[#111111] text-[#FAF9F6] border-[#D4A017]' : 'bg-[#1E3A5F] text-[#FDF8EC]'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[#E8C15A]" />
                <span className="text-[11px] font-extrabold whitespace-nowrap tabular-nums">
                  Mazo: <span className="font-code text-[#E8C15A]">{room.drawPileCount}</span>
                </span>
              </div>

              <button
                type="button"
                disabled={!room.lastDiscardedCard}
                onClick={() => {
                  if (room.lastDiscardedCard) {
                    openInspectedModal({
                      card: room.lastDiscardedCard,
                      revealed: true,
                      ownerLabel: 'Última carta descartada',
                    });
                  }
                }}
                className="comic-panel-sm bg-[#FDF8EC] text-[#1B1815] px-2 py-0.5 inline-flex items-center gap-1 disabled:opacity-80 hover:bg-[#F8E7B9] cursor-pointer disabled:cursor-default"
              >
                <Trash2 className={`w-3 h-3 ${isManga ? 'text-[#111111]' : 'text-[#C84630]'}`} />
                <span className="text-[11px] font-extrabold whitespace-nowrap tabular-nums">
                  Desc: <span className="font-code">{room.discardPileCount}</span>
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1">
              <span className="hidden sm:inline font-comic text-xs sm:text-sm text-[#E8C15A] tracking-wider drop-shadow-[0_1.5px_0_#111111] mr-1">
                {isManga
                  ? 'ANTES ← CRONOLOGÍA MANGA → DESPUÉS'
                  : 'ANTES ← LÍNEA TEMPORAL → DESPUÉS'}
              </span>
              <button
                type="button"
                onClick={() => scrollTimelineBy(-240)}
                className="comic-btn bg-[#FDF8EC] text-[#1B1815] p-1 rounded cursor-pointer"
                aria-label="Desplazar línea temporal a la izquierda"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollTimelineBy(240)}
                className="comic-btn bg-[#FDF8EC] text-[#1B1815] p-1 rounded cursor-pointer"
                aria-label="Desplazar línea temporal a la derecha"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Illustrated Shared Timeline Track (strictly contained, zero vertical spill onto Band 3) */}
          <div
            className={`relative flex-1 min-h-0 max-h-[248px] [@media(max-height:589px)]:flex-none [@media(min-height:521px)_and_(max-height:589px)]:h-[182px] [@media(max-height:520px)]:h-[150px] rounded-xl border-[2px] px-2.5 sm:px-3.5 py-1 flex items-center overflow-hidden ${
              isManga
                ? 'border-[#D4A017]/65 bg-[#0D0D0F]/85 shadow-[inset_0_4px_16px_rgba(0,0,0,0.55)]'
                : 'border-[#1B1815] bg-[#102235]/80 shadow-[inset_0_4px_16px_rgba(0,0,0,0.42)]'
            }`}
          >
            {/* Background Chronological Axis Line */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute left-3 right-3 top-1/2 -translate-y-1/2 h-1 border-y ${
                isManga
                  ? 'bg-[#D4A017]/60 border-[#111111]/80'
                  : 'bg-[#E9BE5B]/45 border-[#1B1815]/60'
              }`}
            />

            <div
              ref={timelineScrollRef}
              className="relative z-10 w-full h-full flex items-center gap-2 sm:gap-2.5 overflow-x-auto overflow-y-hidden py-0.5 px-1 comic-scroll"
            >
              {room.timeline.map((card, index) => {
                const isNewlyPlaced =
                  room.lastMove?.correct && room.lastMove.card.id === card.id;

                return (
                  <React.Fragment key={card.id}>
                    {/* Insertion Slot BEFORE card[index] */}
                    {isMyTurn && selectedCard && (
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.cardSelect();
                          setSelectedSlot(index);
                        }}
                        className={`shrink-0 min-w-[46px] sm:min-w-[54px] h-[152px] sm:h-[166px] [@media(min-height:521px)_and_(max-height:740px)]:h-[148px] [@media(max-height:520px)]:h-[126px] [@media(min-height:861px)]:sm:h-[186px] rounded-lg border-[2px] border-dashed flex flex-col items-center justify-center gap-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FDF8EC] ${
                          selectedSlot === index
                            ? 'bg-[#E9BE5B] border-[#1B1815] text-[#1B1815] scale-[1.03] shadow-[3px_3px_0_#1B1815]'
                            : 'bg-[#FDF8EC]/14 border-[#E9BE5B] text-[#E9BE5B] hover:bg-[#E9BE5B] hover:text-[#1B1815]'
                        }`}
                        aria-label={`Colocar ${selectedCard.title} ${describeSlotPosition(index)}`}
                      >
                        <Plus className="w-5 h-5 stroke-[3]" />
                        <span className="font-comic text-sm sm:text-base leading-none">AQUÍ</span>
                      </button>
                    )}

                    {/* Revealed Timeline Card */}
                    <div className="shrink-0">
                      <ComicCard
                        card={card}
                        revealed={true}
                        variant="timeline"
                        isNewFlip={Boolean(isNewlyPlaced)}
                        highlightStatus={isNewlyPlaced ? 'correct' : null}
                        onClick={() =>
                          openInspectedModal({
                            card,
                            revealed: true,
                            ownerLabel: 'En la línea temporal',
                          })
                        }
                      />
                    </div>
                  </React.Fragment>
                );
              })}

              {/* Final Insertion Slot AFTER last card */}
              {isMyTurn && selectedCard && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.cardSelect();
                    setSelectedSlot(room.timeline.length);
                  }}
                  className={`shrink-0 min-w-[46px] sm:min-w-[54px] h-[152px] sm:h-[166px] [@media(min-height:521px)_and_(max-height:740px)]:h-[148px] [@media(max-height:520px)]:h-[126px] [@media(min-height:861px)]:sm:h-[186px] rounded-lg border-[2px] border-dashed flex flex-col items-center justify-center gap-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FDF8EC] ${
                    selectedSlot === room.timeline.length
                      ? 'bg-[#E9BE5B] border-[#1B1815] text-[#1B1815] scale-[1.03] shadow-[3px_3px_0_#1B1815]'
                      : 'bg-[#FDF8EC]/14 border-[#E9BE5B] text-[#E9BE5B] hover:bg-[#E9BE5B] hover:text-[#1B1815]'
                  }`}
                  aria-label={`Colocar ${selectedCard.title} ${describeSlotPosition(room.timeline.length)}`}
                >
                  <Plus className="w-5 h-5 stroke-[3]" />
                  <span className="font-comic text-sm sm:text-base leading-none">AQUÍ</span>
                </button>
              )}
            </div>

            {/* Brief Failed Move Reveal Overlay (shows real year + discard notice) */}
            <AnimatePresence>
              {failedRevealMove && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.94 }}
                  transition={{ duration: 0.22 }}
                  className="absolute inset-x-3 bottom-2 z-30 flex items-center justify-center pointer-events-none"
                >
                  <div className="comic-panel bg-[#FDF8EC] px-3 py-2 flex items-center gap-2.5 max-w-md pointer-events-auto">
                    <div className="bg-[#C84630] text-[#E9BE5B] font-comic text-xl px-2 py-0.5 rounded border-[2px] border-[#1B1815] shrink-0 tabular-nums whitespace-nowrap flex flex-col items-center leading-tight">
                      <span>{formatCardTimelineYear(failedRevealMove.card)}</span>
                    </div>
                    <div className="text-left min-w-0">
                      <p className="font-extrabold text-xs text-[#A93624] leading-tight truncate">
                        ¡UPS! {failedRevealMove.playerNickname} falló con «{failedRevealMove.card.title}»
                      </p>
                      {isManga && failedRevealMove.card.nativeDateLabel && (
                        <p className="text-[10px] font-extrabold text-[#1B1815] mt-0.5 truncate">
                          {failedRevealMove.card.calendarSystem &&
                          failedRevealMove.card.calendarSystem !== 'gregorian'
                            ? `${CALENDAR_SYSTEM_LABELS[failedRevealMove.card.calendarSystem]} · ${failedRevealMove.card.nativeDateLabel}`
                            : failedRevealMove.card.nativeDateLabel}
                        </p>
                      )}
                      <p className="text-[10px] font-bold text-[#1B1815]/80 mt-0.5">
                        Pasa al mazo de descartes
                        {failedRevealMove.drewReplacement ? ' y roba carta.' : '.'}
                        {failedRevealMove.deckReshuffled ? ' ¡Mazo rebarajado!' : ''}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* BAND 3: BOTTOM FIRST-PERSON PLAYER HAND & SINGLE-LINE ACTION BAR */}
        <section
          aria-label="Tu mano de cartas"
          className="w-full min-w-0 flex flex-col gap-0.5 relative z-20 [@media(max-height:589px)]:shrink-0"
        >
          {/* Fixed Single-Line Status / Placement Confirmation Strip (never overlapped or wrapped) */}
          <div className="flex items-center justify-between gap-2 px-0.5 min-h-[30px] sm:min-h-[32px]">
            {me && (
              <div className="flex items-center gap-1.5 bg-[#FDF8EC] border-[2px] border-[#1B1815] shadow-[2px_2px_0_#1B1815] rounded px-2 py-0.5 min-w-0 shrink-0">
                <ComicAvatar avatarId={me.avatarId} size={22} />
                <span className="font-extrabold text-[11px] sm:text-xs text-[#1B1815] truncate max-w-[115px] sm:max-w-[200px]">
                  {me.nickname} (Tú)
                </span>
                <span className="text-[11px] sm:text-xs font-extrabold text-[#1B1815]/75 shrink-0 tabular-nums">
                  · {me.hand.length}
                </span>
              </div>
            )}

            {isMyTurn && selectedCard && selectedSlot !== null ? (
              <div className="flex items-center gap-1.5 bg-[#F8E7B9] border-[2px] border-[#1B1815] shadow-[2px_2px_0_#1B1815] rounded px-2 py-0.5 min-w-0">
                <span className="hidden md:inline text-xs font-extrabold text-[#1B1815] truncate max-w-[280px]">
                  «{selectedCard.title}» {describeSlotPosition(selectedSlot)}
                </span>
                <button
                  type="button"
                  disabled={submittingMove}
                  onClick={handleConfirmPlacement}
                  className="comic-btn bg-[#3E6B5C] text-[#FDF8EC] font-extrabold text-[11px] sm:text-xs px-2.5 sm:px-3.5 py-0.5 rounded whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submittingMove ? 'Comprobando...' : 'Confirmar jugada'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSlot(null)}
                  className="comic-btn bg-[#FDF8EC] text-[#1B1815] font-bold text-[11px] px-2 py-0.5 rounded whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cambiar
                </button>
              </div>
            ) : isMyTurn ? (
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="bg-[#E9BE5B] border-[2px] border-[#1B1815] shadow-[2px_2px_0_#1B1815] rounded px-2.5 py-0.5 text-[11px] sm:text-xs font-extrabold text-[#1B1815] truncate min-w-0">
                  {selectedCard
                    ? `Elige «+ AQUÍ» para «${selectedCard.title}»`
                    : '¡Tu turno! Toca una carta de tu mano'}
                </div>
                {selectedCard && (
                  <button
                    type="button"
                    onClick={() =>
                      openInspectedModal({
                        card: selectedCard,
                        revealed: false,
                        ownerLabel: 'Tu carta (fecha oculta)',
                      })
                    }
                    className="comic-btn bg-[#FDF8EC] text-[#1B1815] font-bold text-[11px] px-2 py-0.5 rounded whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Ver pista
                  </button>
                )}
              </div>
            ) : me?.eliminated ? (
              <div className="bg-[#D6CFC2] border-[2px] border-[#1B1815] rounded px-2.5 py-0.5 text-[11px] sm:text-xs font-extrabold text-[#1B1815] truncate min-w-0">
                Fuera del desempate · Observando final
              </div>
            ) : room.phase === 'FINISHED' ? (
              <div className="flex items-center gap-1.5 shrink-0">
                {room.hostId === myPlayerId && (
                  <button
                    type="button"
                    onClick={onRematch}
                    className="comic-btn bg-[#C84630] text-[#FDF8EC] font-comic text-base sm:text-lg px-3 py-0.5 rounded inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>NUEVA PARTIDA</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-[#FDF8EC]/95 border-[2px] border-[#1B1815] rounded px-2.5 py-0.5 text-[11px] sm:text-xs font-bold text-[#1B1815] truncate min-w-0">
                Esperando a <strong>{activePlayer?.nickname ?? '...'}</strong>
              </div>
            )}
          </div>

          {/* Fanned Hand Container (clean, badge-free cards with subtle lift on selection) */}
          <div className="w-full overflow-x-auto pt-2 pb-1 [@media(max-height:520px)]:pt-1.5 [@media(max-height:520px)]:pb-1 comic-scroll">
            <div className="flex items-end justify-start sm:justify-center gap-2 sm:gap-2.5 px-2">
              {!me || me.hand.length === 0 ? (
                <div className="comic-panel-sm bg-[#EDF3F0] px-5 py-3 text-center mx-auto">
                  <p className="font-comic text-xl text-[#3E6B5C]">¡MANO VACÍA!</p>
                  <p className="text-[11px] font-bold text-[#1B1815] mt-0.5">
                    {room.phase === 'FINISHED'
                      ? 'Partida finalizada.'
                      : 'Esperando a que los demás jugadores completen la ronda.'}
                  </p>
                </div>
              ) : (
                me.hand.map((card, idx) => {
                  const total = me.hand.length;
                  const mid = (total - 1) / 2;
                  const fanDeg = total > 1 ? (idx - mid) * 2.0 : 0;
                  const isSelected = selectedCardId === card.id;

                  return (
                    <motion.div
                      key={card.id}
                      layout
                      initial={{ opacity: 0, y: 16, scale: 0.94 }}
                      animate={{
                        opacity: 1,
                        y: isSelected ? -6 : 0,
                        scale: isSelected ? 1.02 : 1,
                        rotate: isSelected ? 0 : fanDeg,
                      }}
                      whileHover={isMyTurn ? { y: isSelected ? -7 : -4 } : undefined}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="relative shrink-0"
                    >
                      <ComicCard
                        card={card}
                        revealed={false}
                        variant="hand"
                        selected={isSelected}
                        disabled={!isMyTurn}
                        onClick={() => {
                          if (isMyTurn) {
                            handleSelectHandCard(card.id);
                          } else {
                            openInspectedModal({
                              card,
                              revealed: false,
                              ownerLabel: 'Tu carta (fecha oculta)',
                            });
                          }
                        }}
                      />
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Moderate Silkscreen Impact Exclamation Overlay (non-blocking) */}
        <AnimatePresence>
          {impactBurst && (
            <motion.div
              key={impactBurst.id}
              initial={{ scale: 0.4, opacity: 0, rotate: -14 }}
              animate={{ scale: 1, opacity: 1, rotate: -6 }}
              exit={{ scale: 1.25, opacity: 0 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
            >
              <div
                className={`comic-burst px-10 py-8 flex items-center justify-center ${
                  impactBurst.tone === 'error' ? 'bg-[#C84630]' : 'bg-[#E9BE5B]'
                }`}
              >
                <span
                  className={`font-comic text-5xl sm:text-6xl leading-none ${
                    impactBurst.tone === 'error' ? 'text-[#E9BE5B]' : 'text-[#C84630]'
                  }`}
                  style={{
                    WebkitTextStroke: '2px #1B1815',
                    textShadow: '3px 3px 0px #1B1815',
                  }}
                >
                  {impactBurst.label}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Round / Tiebreaker Transition Banner */}
        <AnimatePresence>
          {bannerText && (
            <motion.div
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.24 }}
              className="pointer-events-none fixed top-14 inset-x-0 z-30 flex justify-center px-4"
            >
              <div className="comic-panel riso-ochre px-5 py-2 text-center">
                <p className="font-comic text-2xl sm:text-3xl text-[#1B1815] leading-none">
                  {bannerText}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Card Detail Inspector Modal (NEVER reveals year or continuity for hidden cards!) */}
      {inspected && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1815]/75 flex items-center justify-center p-2 sm:p-4 [padding-top:max(0.5rem,env(safe-area-inset-top))] [padding-bottom:max(0.5rem,env(safe-area-inset-bottom))] [padding-left:max(0.5rem,env(safe-area-inset-left))] [padding-right:max(0.5rem,env(safe-area-inset-right))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="card-inspector-title"
          onClick={closeInspectedModal}
        >
          <div
            className={`${
              isManga ? 'manga-panel-gold bg-[#FAF9F6]' : 'comic-panel bg-[#FDF8EC]'
            } max-w-sm sm:max-w-[640px] w-full max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Pinned header so title and Close button remain always reachable */}
            <div
              className={`shrink-0 flex items-start justify-between gap-2 px-3.5 sm:px-5 pt-3 sm:pt-4 pb-2 border-b-[2px] ${
                isManga ? 'border-[#111111]/15' : 'border-[#1B1815]/15'
              }`}
            >
              <div className="min-w-0">
                <p
                  className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider truncate ${
                    isManga ? 'text-[#8A6508]' : 'text-[#1E3A5F]'
                  }`}
                >
                  {inspected.card.franchise
                    ? `${inspected.card.franchise} · ${inspected.ownerLabel || (CATEGORY_META[inspected.card.category]?.label ?? '')}`
                    : inspected.ownerLabel || (CATEGORY_META[inspected.card.category]?.label ?? '')}
                </p>
                <h3
                  id="card-inspector-title"
                  className="font-comic text-2xl sm:text-3xl text-[#1B1815] leading-tight mt-0.5 break-words"
                >
                  {inspected.card.title}
                </h3>
              </div>
              <button
                ref={inspectedCloseBtnRef}
                type="button"
                onClick={closeInspectedModal}
                className="comic-btn bg-[#F5ECD7] p-1.5 rounded-md cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9BE5B]"
                aria-label="Cerrar detalle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable body with strict 4:3 bounded artwork and zero horizontal overflow */}
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden comic-scroll px-3.5 sm:px-5 py-3 sm:py-4 flex flex-col gap-2.5 sm:gap-3">
              <div className="w-[min(100%,calc(44dvh*4/3))] aspect-[4/3] mx-auto shrink-0">
                <CardIllustration
                  illustrationId={inspected.card.illustrationId}
                  category={inspected.card.category}
                  title={inspected.card.title}
                  edition={inspected.card.edition ?? room.edition}
                  franchise={inspected.card.franchise}
                  eager
                />
              </div>

              <p className="text-sm font-medium text-[#1B1815] leading-relaxed break-words">
                {inspected.card.description}
              </p>

              {inspected.revealed && typeof (inspected.card as RevealedCard).year === 'number' ? (() => {
                const revealedCard = inspected.card as RevealedCard;
                const hasCustomCalendar = Boolean(
                  revealedCard.calendarSystem && revealedCard.calendarSystem !== 'gregorian'
                );
                const calendarLabel = revealedCard.calendarSystem
                  ? CALENDAR_SYSTEM_LABELS[revealedCard.calendarSystem]
                  : null;

                return (
                  <div
                    className={`border-[2px] rounded-md p-2.5 sm:p-3 flex flex-col gap-1.5 ${
                      isManga
                        ? 'bg-[#F3F1EA] border-[#111111]'
                        : 'bg-[#F5ECD7] border-[#1B1815]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase text-[#1B1815]/70">
                        Año
                      </span>
                      <span
                        className={`font-comic text-2xl sm:text-3xl tabular-nums whitespace-nowrap ${
                          isManga ? 'text-[#111111]' : 'text-[#C84630]'
                        }`}
                      >
                        {formatHistoricalYear(
                          revealedCard.year,
                          revealedCard.dateApproximate,
                          revealedCard.calendarSystem
                        )}
                      </span>
                    </div>

                    {(hasCustomCalendar || revealedCard.nativeDateLabel) && (
                      <div className="rounded border border-[#111111]/20 bg-[#FAF9F6] px-2 py-1.5 flex flex-col gap-0.5">
                        {hasCustomCalendar && calendarLabel && (
                          <p className="text-xs font-extrabold text-[#111111] leading-snug break-words">
                            Calendario: {calendarLabel}
                          </p>
                        )}
                        {revealedCard.nativeDateLabel && (
                          <p className="text-[11px] font-bold text-[#111111]/85 leading-snug break-words">
                            {revealedCard.dateApproximate
                              ? `Fecha aproximada: ${revealedCard.nativeDateLabel}`
                              : `Fecha documentada: ${revealedCard.nativeDateLabel}`}
                          </p>
                        )}
                      </div>
                    )}

                    {revealedCard.dateRange && (
                      <p className="text-[11px] font-bold text-[#1B1815]/80 leading-snug break-words">
                        Intervalo documentado: {revealedCard.dateRange}
                      </p>
                    )}

                    {revealedCard.workOrContinuity && (
                      <p className="text-[11px] font-extrabold text-[#8A6508] leading-snug break-words">
                        Continuidad: {revealedCard.workOrContinuity}
                      </p>
                    )}
                    {revealedCard.historicalQualification && (
                      <p className="text-[11px] font-medium text-[#1B1815]/85 leading-snug break-words">
                        {revealedCard.historicalQualification}
                      </p>
                    )}
                    {revealedCard.referenceYearRationale && (
                      <p className="text-[11px] font-medium text-[#1B1815]/85 leading-snug break-words">
                        {revealedCard.referenceYearRationale}
                      </p>
                    )}
                    {revealedCard.primaryReference && (
                      <p className="text-[11px] font-medium text-[#1B1815]/80 leading-snug break-words">
                        Referencia primaria: {revealedCard.primaryReference}
                      </p>
                    )}
                    <p className="text-[11px] font-bold text-[#1B1815]/75 break-words">
                      Fuente:{' '}
                      {revealedCard.sourceUrl ? (
                        <a
                          href={revealedCard.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline text-[#1E3A5F] hover:text-[#C84630]"
                        >
                          {revealedCard.source}
                        </a>
                      ) : (
                        revealedCard.source
                      )}
                    </p>
                  </div>
                );
              })() : (
                <div
                  className={`border-[2px] rounded-md p-2.5 sm:p-3 text-center ${
                    isManga
                      ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                      : 'bg-[#1E3A5F] text-[#E9BE5B] border-[#1B1815]'
                  }`}
                >
                  <span className="font-comic text-2xl sm:text-3xl">?</span>
                  <p className="text-xs font-bold text-[#FDF8EC] mt-0.5">
                    Año oculto en el servidor hasta jugar esta carta
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Victory Celebration Overlay */}
      {room.phase === 'FINISHED' && !victoryDismissed && (
        <VictoryOverlay
          room={room}
          myPlayerId={myPlayerId}
          onRematch={onRematch}
          onInspectTimeline={() => setVictoryDismissed(true)}
          onLeaveRoom={onLeaveRoom}
        />
      )}
    </div>
  );
};
