import React, { useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Link2,
  LogOut,
  Play,
  Sparkles,
  BookOpen,
  WifiOff,
} from 'lucide-react';
import type { RoomPublicState } from '../../shared/types';
import type { ConnectionStatus } from '../lib/roomClient';
import { ASSET_IMAGES, ComicAvatar, CronocomicLogo } from './ComicArtwork';

interface LobbyViewProps {
  room: RoomPublicState;
  myPlayerId: string;
  connectionStatus: ConnectionStatus;
  errorMessage: string | null;
  onToggleReady: (ready: boolean) => void;
  onSelectStartingPlayer: (targetPlayerId: string) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  onOpenRules: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  room,
  myPlayerId,
  connectionStatus,
  errorMessage,
  onToggleReady,
  onSelectStartingPlayer,
  onStartGame,
  onLeaveRoom,
  onOpenRules,
}) => {
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);

  const me = room.players.find((p) => p.id === myPlayerId);
  const isHost = room.hostId === myPlayerId;
  const allReady = room.players.every((p) => p.ready);
  const canStart = isHost && room.players.length >= 2 && room.players.length <= 6 && allReady;

  const copyToClipboard = async (text: string, type: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const isManga = room.edition === 'manga';
  const shareUrl = `${window.location.origin}${window.location.pathname}?sala=${room.roomCode}`;

  return (
    <div className={`min-h-screen flex flex-col ${isManga ? 'manga-paper' : 'halftone-paper'}`}>
      {/* Top Bar */}
      <header
        className={`w-full border-b-[2.5px] px-4 sm:px-8 py-3 ${
          isManga ? 'border-[#111111] bg-[#FAF9F6]' : 'border-[#1B1815] bg-[#FDF8EC]'
        }`}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <CronocomicLogo size="sm" edition={room.edition} />

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenRules}
              className="comic-btn bg-[#F5ECD7] text-[#1B1815] font-bold text-xs sm:text-sm px-3 py-2 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>Reglas</span>
            </button>
            <button
              type="button"
              onClick={onLeaveRoom}
              className="comic-btn bg-[#FBF1EE] text-[#A93624] font-bold text-xs sm:text-sm px-3 py-2 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {connectionStatus !== 'CONNECTED' && (
          <div className="comic-panel-sm bg-[#E9BE5B] px-4 py-2.5 flex items-center gap-2 text-sm font-bold text-[#1B1815]">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>
              {connectionStatus === 'RECONNECTING'
                ? 'Reconectando con la mesa en tiempo real...'
                : 'Conectando con el servidor de sala...'}
            </span>
          </div>
        )}

        {/* Invitation Banner */}
        <section
          className={`${
            isManga ? 'manga-panel-gold bg-[#FAF9F6]' : 'comic-panel bg-[#FDF8EC]'
          } p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-5`}
        >
          <div>
            <p
              className={`text-xs font-extrabold uppercase tracking-[0.1em] mb-1 ${
                isManga ? 'text-[#8A6508]' : 'text-[#1E3A5F]'
              }`}
            >
              {isManga
                ? 'CRONOCOMIC MANGA · 152 cartas (calendarios originales) · 2 a 6 jugadores'
                : 'Sala privada · 2 a 6 jugadores'}
            </p>
            <h1 className="font-comic text-3xl sm:text-4xl text-[#1B1815] leading-none">
              INVITA A TUS AMIGOS A LA MESA
            </h1>
            <p className="text-sm font-medium text-[#1B1815]/80 mt-1">
              {isManga
                ? 'Quien se una con este código entrará automáticamente en la edición CRONOCOMIC MANGA.'
                : 'Comparte el código o el enlace directo para sentarse juntos en tiempo real.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <div
              className={`comic-panel-sm px-5 py-2.5 text-center w-full sm:w-auto ${
                isManga ? 'manga-gold-band' : 'riso-ochre'
              }`}
            >
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#1B1815]/80">
                Código de sala
              </span>
              <span className="font-code text-3xl font-bold tracking-[0.22em] text-[#1B1815]">
                {room.roomCode}
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
              <button
                type="button"
                onClick={() => copyToClipboard(room.roomCode, 'code')}
                className={`comic-btn font-bold text-xs sm:text-sm px-3.5 py-2.5 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isManga ? 'bg-[#111111] text-[#E8C15A]' : 'bg-[#1E3A5F] text-[#FDF8EC]'
                }`}
              >
                {copiedType === 'code' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedType === 'code' ? '¡Copiado!' : 'Copiar código'}</span>
              </button>
              <button
                type="button"
                onClick={() => copyToClipboard(shareUrl, 'link')}
                className="comic-btn bg-[#F5ECD7] text-[#1B1815] font-bold text-xs sm:text-sm px-3.5 py-2.5 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {copiedType === 'link' ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                <span>{copiedType === 'link' ? 'Enlace listo' : 'Enlace'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Table Preview with Seated Players */}
        <section
          className={`relative overflow-hidden p-5 sm:p-7 flex-1 flex flex-col justify-between gap-6 ${
            isManga ? 'manga-panel manga-table-surface' : 'comic-panel'
          }`}
          style={
            isManga
              ? undefined
              : {
                  backgroundColor: '#162B42',
                  backgroundImage: `linear-gradient(rgba(16, 33, 52, 0.35), rgba(16, 33, 52, 0.55)), url(${ASSET_IMAGES.tableSurface})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className={`border-[2px] rounded-md px-3.5 py-1.5 ${
                isManga
                  ? 'bg-[#FAF9F6] border-[#111111] shadow-[3px_3px_0_#D4A017]'
                  : 'bg-[#FDF8EC] border-[#1B1815] shadow-[3px_3px_0_#1B1815]'
              }`}
            >
              <span className="font-comic text-xl text-[#1B1815]">
                JUGADORES SENTADOS ({room.players.length}/6)
              </span>
            </div>
            <div
              className={`border-[2px] rounded-md px-3 py-1.5 text-xs font-extrabold ${
                isManga
                  ? 'bg-[#111111] text-[#E8C15A] border-[#D4A017]'
                  : 'bg-[#F5ECD7] text-[#1B1815] border-[#1B1815]'
              }`}
            >
              {isManga
                ? 'Edición Manga · 55 cartas únicas por partida'
                : 'Sentido horario · 4 cartas por persona'}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {room.players.map((player) => {
              const isStarter = room.startingPlayerId === player.id;
              const isRoomHost = room.hostId === player.id;
              const isMe = player.id === myPlayerId;
              return (
                <div
                  key={player.id}
                  className={`comic-panel-sm p-4 flex flex-col gap-3 transition-colors ${
                    isStarter ? 'bg-[#F8E7B9]' : 'bg-[#FDF8EC]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ComicAvatar avatarId={player.avatarId} size={52} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="font-extrabold text-base text-[#1B1815] truncate">
                          {player.nickname}
                        </p>
                        {isMe && (
                          <span className="text-[11px] font-extrabold text-[#1E3A5F]">(Tú)</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#1B1815]/70">
                        Asiento {player.seatIndex + 1}
                        {isRoomHost ? ' · Anfitrión' : ''}
                        {!player.connected ? ' · Desconectado' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-[#1B1815]/25">
                    <span
                      className={`text-xs font-extrabold ${
                        player.ready ? 'text-[#3E6B5C]' : 'text-[#9E5A14]'
                      }`}
                    >
                      {player.ready ? '✓ Listo para jugar' : 'Esperando preparación'}
                    </span>

                    {isStarter ? (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#C84630]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Más joven (Abre)</span>
                      </span>
                    ) : isHost ? (
                      <button
                        type="button"
                        onClick={() => onSelectStartingPlayer(player.id)}
                        className="text-xs font-extrabold text-[#1E3A5F] hover:underline whitespace-nowrap"
                      >
                        Elegir más joven
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}

            {/* Empty Seat Slots Hint */}
            {room.players.length < 2 && (
              <div className="border-[2.5px] border-dashed border-[#E9BE5B]/70 rounded-lg p-4 flex flex-col items-center justify-center text-center text-[#FDF8EC] min-h-[124px] bg-[#162B42]/45">
                <p className="font-comic text-2xl text-[#E9BE5B]">ESPERANDO AL MENOS 1 AMIGO</p>
                <p className="text-xs font-medium text-[#FDF8EC]/85 mt-1">
                  Abre otra ventana o envía el código {room.roomCode} para probar en vivo.
                </p>
              </div>
            )}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3 bg-[#FBF1EE] border-[2px] border-[#C84630] rounded-md text-sm font-bold text-[#8E2A1A]"
            >
              {errorMessage}
            </div>
          )}

          {/* Footer Action Strip */}
          <div className="bg-[#FDF8EC] border-[2.5px] border-[#1B1815] shadow-[4px_4px_0_#1B1815] rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm font-bold text-[#1B1815] text-center sm:text-left">
              {isHost ? (
                <span className="inline-flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-[#D99B26] shrink-0" />
                  <span>
                    {room.players.length < 2
                      ? 'Se necesitan mínimo 2 jugadores en la sala.'
                      : !allReady
                        ? 'Esperando a que todos los jugadores pulsen «Marcar listo».'
                        : '¡Todo listo! Puedes repartir las cartas y empezar la partida.'}
                  </span>
                </span>
              ) : (
                <span>
                  {me?.ready
                    ? '¡Genial! Esperando a que el anfitrión inicie la partida.'
                    : 'Pulsa «Marcar listo» cuando quieras empezar.'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-center">
              {me && (
                <button
                  type="button"
                  onClick={() => onToggleReady(!me.ready)}
                  className={`comic-btn font-extrabold text-sm px-5 py-3 rounded-lg whitespace-nowrap ${
                    me.ready ? 'bg-[#3E6B5C] text-[#FDF8EC]' : 'bg-[#E9BE5B] text-[#1B1815]'
                  }`}
                >
                  {me.ready ? '✓ Estoy listo' : 'Marcar listo'}
                </button>
              )}

              {isHost && (
                <button
                  type="button"
                  onClick={onStartGame}
                  disabled={!canStart}
                  className={`comic-btn font-comic text-2xl tracking-wider px-6 py-2.5 rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                    isManga ? 'bg-[#111111] text-[#E8C15A]' : 'bg-[#C84630] text-[#FDF8EC]'
                  }`}
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>{isManga ? 'INICIAR MANGA' : 'INICIAR PARTIDA'}</span>
                </button>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
