import React from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Eye, LogOut } from 'lucide-react';
import type { RoomPublicState } from '../../shared/types';
import { ComicAvatar } from './ComicArtwork';

interface VictoryOverlayProps {
  room: RoomPublicState;
  myPlayerId: string;
  onRematch: () => void;
  onInspectTimeline: () => void;
  onLeaveRoom: () => void;
}

const VictoryCrestSvg: React.FC = () => (
  <svg width="76" height="76" viewBox="0 0 80 80" aria-hidden="true" className="mx-auto mb-2">
    {/* Laurel Wreath */}
    <path
      d="M22 60 C10 48 10 26 24 14"
      fill="none"
      stroke="#3E6B5C"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M58 60 C70 48 70 26 56 14"
      fill="none"
      stroke="#3E6B5C"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <circle cx="15" cy="40" r="3.5" fill="#3E6B5C" stroke="#1B1815" strokeWidth="1.5" />
    <circle cx="17" cy="26" r="3.5" fill="#3E6B5C" stroke="#1B1815" strokeWidth="1.5" />
    <circle cx="65" cy="40" r="3.5" fill="#3E6B5C" stroke="#1B1815" strokeWidth="1.5" />
    <circle cx="63" cy="26" r="3.5" fill="#3E6B5C" stroke="#1B1815" strokeWidth="1.5" />
    {/* Commemorative Medal */}
    <polygon points="30,52 24,74 36,68 40,74 44,68 56,74 50,52" fill="#C84630" stroke="#1B1815" strokeWidth="2.2" />
    <circle cx="40" cy="36" r="20" fill="#E9BE5B" stroke="#1B1815" strokeWidth="2.6" />
    <circle cx="40" cy="36" r="14" fill="#FDF8EC" stroke="#1B1815" strokeWidth="1.8" />
    <polygon
      points="40,25 43.2,32 50.5,32.8 45,37.8 46.5,45 40,41.2 33.5,45 35,37.8 29.5,32.8 36.8,32"
      fill="#C84630"
      stroke="#1B1815"
      strokeWidth="1.6"
    />
  </svg>
);

const ChronicleEndCrestSvg: React.FC = () => (
  <svg width="72" height="72" viewBox="0 0 80 80" aria-hidden="true" className="mx-auto mb-2">
    {/* Editorial Ligne Claire Hourglass Emblem */}
    <circle cx="40" cy="40" r="34" fill="#FDF8EC" stroke="#1B1815" strokeWidth="2.4" />
    <rect x="24" y="18" width="32" height="5" rx="1.5" fill="#D99B26" stroke="#1B1815" strokeWidth="2" />
    <rect x="24" y="57" width="32" height="5" rx="1.5" fill="#D99B26" stroke="#1B1815" strokeWidth="2" />
    <path
      d="M28 23 C28 34 36 37 38 40 C36 43 28 46 28 57 H52 C52 46 44 43 42 40 C44 37 52 34 52 23 Z"
      fill="#EDF2F7"
      stroke="#1B1815"
      strokeWidth="2.1"
    />
    {/* Lower sand settled */}
    <path d="M31 57 C34 49 46 49 49 57 Z" fill="#C84630" stroke="#1B1815" strokeWidth="1.5" />
    <line x1="40" y1="40" x2="40" y2="51" stroke="#C84630" strokeWidth="2" strokeDasharray="2 2" />
  </svg>
);

export const VictoryOverlay: React.FC<VictoryOverlayProps> = ({
  room,
  myPlayerId,
  onRematch,
  onInspectTimeline,
  onLeaveRoom,
}) => {
  const winner = room.players.find((p) => p.id === room.winnerId);
  const me = room.players.find((p) => p.id === myPlayerId);
  const isHost = room.hostId === myPlayerId;
  const iWon = room.winnerId === myPlayerId;
  const wasEliminated = Boolean(!iWon && me?.eliminated);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B1815]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="comic-panel bg-[#FDF8EC] max-w-lg w-full overflow-hidden text-center"
      >
        {/* Differentiated Header: Golden-Ochre Edition (Victory) vs Prussian Editorial Edition (Defeat/Eliminated) */}
        {iWon ? (
          <div className="riso-ochre border-b-[2.5px] border-[#1B1815] p-6 relative">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1B1815]/80 mb-1">
              Edición Conmemorativa · Cronocomic
            </p>
            <VictoryCrestSvg />
            <h2
              id="victory-title"
              className="font-comic text-5xl text-[#1B1815] leading-none tracking-wide"
            >
              ¡VICTORIA HISTÓRICA!
            </h2>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#A93624] mt-1.5">
              {room.hadTiebreaker
                ? 'Campeón absoluto tras ronda de desempate oficial'
                : 'Dominaste la línea temporal antes que nadie'}
            </p>
          </div>
        ) : (
          <div className="riso-prussian border-b-[2.5px] border-[#1B1815] p-6 relative">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#E9BE5B] mb-1">
              Crónica Final de Mesa · Cronocomic
            </p>
            <ChronicleEndCrestSvg />
            <h2
              id="victory-title"
              className="font-comic text-4xl sm:text-5xl text-[#FDF8EC] leading-none tracking-wide"
            >
              {wasEliminated ? 'ELIMINADO EN DESEMPATE' : '¡FIN DE LA CRÓNICA!'}
            </h2>
            <p className="text-xs font-bold text-[#E9BE5B] mt-1.5">
              {room.hadTiebreaker
                ? 'La partida se resolvió en un ajustado desempate oficial.'
                : 'Otro jugador cerró la línea temporal antes que tú.'}
            </p>
          </div>
        )}

        <div className="p-6 flex flex-col items-center gap-4">
          {winner && (
            <div className="flex flex-col items-center gap-2">
              <div className="relative">
                <ComicAvatar
                  avatarId={winner.avatarId}
                  size={82}
                  className="shadow-[4px_4px_0_#1B1815]"
                />
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-[#E9BE5B] border-[2px] border-[#1B1815] rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1B1815] whitespace-nowrap">
                  {iWon ? 'Campeón' : 'Ganador'}
                </span>
              </div>
              <p className="font-comic text-3xl text-[#1E3A5F] mt-1">{winner.nickname}</p>
              <p className="text-sm font-medium text-[#1B1815]/80 max-w-sm">
                {iWon
                  ? 'Colocaste todas tus láminas en orden cronológico perfecto y coronaste la mesa.'
                  : me
                    ? `Te quedaste a ${me.hand.length} ${me.hand.length === 1 ? 'carta' : 'cartas'} de completar tu mano. ¡Pide revancha para reclamar la cronología!`
                    : `${winner.nickname} completó su mano y cerró la línea temporal.`}
              </p>
            </div>
          )}

          {/* Editorial Match Summary Strip */}
          <div className="grid grid-cols-3 gap-2.5 w-full bg-[#F5ECD7] border-[2px] border-[#1B1815] rounded-md p-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B1815]/65">Rondas</p>
              <p className="font-code text-xl font-bold text-[#1B1815]">{room.roundNumber}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B1815]/65">Línea</p>
              <p className="font-code text-xl font-bold text-[#1B1815]">{room.timeline.length}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B1815]/65">Mesa</p>
              <p className="font-code text-xl font-bold text-[#1B1815]">{room.players.length}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-1">
            {isHost ? (
              <button
                type="button"
                onClick={onRematch}
                className="comic-btn flex-1 bg-[#C84630] text-[#FDF8EC] font-comic text-2xl py-2.5 px-4 rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <RotateCcw className="w-5 h-5" />
                <span>{iWon ? 'NUEVA PARTIDA' : 'PEDIR REVANCHA'}</span>
              </button>
            ) : (
              <div className="flex-1 bg-[#F5ECD7] border-[2px] border-[#1B1815] rounded-lg py-2.5 px-3 text-xs font-bold text-[#1B1815] flex items-center justify-center">
                Esperando al anfitrión para nueva partida
              </div>
            )}

            <button
              type="button"
              onClick={onInspectTimeline}
              className="comic-btn bg-[#E9BE5B] text-[#1B1815] font-extrabold text-sm py-2.5 px-4 rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Eye className="w-4 h-4" />
              <span>Ver mesa</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onLeaveRoom}
            className="text-xs font-extrabold text-[#1B1815]/70 hover:text-[#C84630] inline-flex items-center gap-1 pt-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Volver al menú principal</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
