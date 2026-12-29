import React, { useState } from 'react';
import {
  LogIn,
  LogOut,
  PlusCircle,
  Users,
  BookOpen,
  Trophy,
  LayoutGrid,
  Clock,
  Layers,
  ShieldCheck,
  Sparkles,
  Check,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AvatarId, GameEdition } from '../../shared/types';
import type { StoredMatchRecord } from '../lib/firebase';
import {
  AVATAR_OPTIONS,
  ComicAvatar,
  CronocomicLogo,
} from './ComicArtwork';

interface LandingViewProps {
  nickname: string;
  avatarId: AvatarId;
  selectedEdition: GameEdition;
  initialRoomCode?: string;
  firebaseUser: User | null;
  authLoading: boolean;
  recentMatches: StoredMatchRecord[];
  busy: boolean;
  errorMessage: string | null;
  onNicknameChange: (val: string) => void;
  onAvatarChange: (id: AvatarId) => void;
  onEditionChange: (edition: GameEdition) => void;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onCreateRoom: (edition: GameEdition) => void;
  onJoinRoom: (roomCode: string) => void;
  onOpenRules: () => void;
  onOpenDevGallery?: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  nickname,
  avatarId,
  selectedEdition,
  initialRoomCode = '',
  firebaseUser,
  authLoading,
  recentMatches,
  busy,
  errorMessage,
  onNicknameChange,
  onAvatarChange,
  onEditionChange,
  onGoogleSignIn,
  onGoogleSignOut,
  onCreateRoom,
  onJoinRoom,
  onOpenRules,
  onOpenDevGallery,
}) => {
  const [mode, setMode] = useState<'create' | 'join'>(initialRoomCode ? 'join' : 'create');
  const [roomCodeInput, setRoomCodeInput] = useState(initialRoomCode.toUpperCase());

  const isMangaPreview = mode === 'create' && selectedEdition === 'manga';
  const trimmedNick = nickname.trim();
  const isNickValid = trimmedNick.length >= 2 && trimmedNick.length <= 24;
  const cleanCode = roomCodeInput.trim().toUpperCase();
  const isCodeValid = /^[A-Z0-9]{6}$/.test(cleanCode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isNickValid || busy) return;
    if (mode === 'create') {
      onCreateRoom(selectedEdition);
    } else if (isCodeValid) {
      onJoinRoom(cleanCode);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isMangaPreview ? 'manga-paper' : 'halftone-paper'
      }`}
    >
      {/* Top Bar */}
      <header
        className={`w-full border-b-[2.5px] px-4 sm:px-8 py-3 transition-colors ${
          isMangaPreview
            ? 'border-[#111111] bg-[#FAF9F6]'
            : 'border-[#1B1815] bg-[#FDF8EC]'
        }`}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <CronocomicLogo size="sm" edition={isMangaPreview ? 'manga' : 'classic'} />

          <div className="hidden md:flex items-center gap-5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#1B1815]/80">
            <span>2 a 6 jugadores</span>
            <span aria-hidden="true">·</span>
            <span>Fechas protegidas en servidor</span>
            <span aria-hidden="true">·</span>
            <span>{isMangaPreview ? '152 hitos anime y manga' : '2 ediciones jugables'}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {import.meta.env.DEV && onOpenDevGallery && (
              <button
                type="button"
                onClick={onOpenDevGallery}
                className={`comic-btn font-extrabold text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  isMangaPreview
                    ? 'bg-[#111111] text-[#E8C15A]'
                    : 'bg-[#1E3A5F] text-[#FDF8EC]'
                }`}
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span>GALERÍA DEV</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenRules}
              className={`comic-btn font-extrabold text-sm px-4 py-2 rounded-md inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                isMangaPreview
                  ? 'bg-[#E8C15A] text-[#111111]'
                  : 'bg-[#E9BE5B] text-[#1B1815]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Reglas</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Menu */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column: Edition Overview & Quick Rules */}
          <section className="lg:col-span-5 flex flex-col">
            <div
              className={`overflow-hidden flex flex-col h-full ${
                isMangaPreview
                  ? 'manga-panel-gold bg-[#FAF9F6]'
                  : 'comic-panel bg-[#FDF8EC]'
              }`}
            >
              <div
                className={`border-b-[2.5px] px-6 py-6 space-y-3 ${
                  isMangaPreview
                    ? 'manga-ink-panel border-[#111111]'
                    : 'riso-prussian border-[#1B1815]'
                }`}
              >
                <p
                  className={`text-[11px] font-extrabold uppercase tracking-[0.14em] ${
                    isMangaPreview ? 'text-[#E8C15A]' : 'text-[#E9BE5B]'
                  }`}
                >
                  {isMangaPreview
                    ? 'Edición Manga · Calendarios Originales'
                    : 'Juego de mesa cronológico · Edición 4.0'}
                </p>
                <CronocomicLogo size="lg" edition={isMangaPreview ? 'manga' : 'classic'} />
                <p className="text-sm font-semibold text-[#FDF8EC]/90 leading-relaxed">
                  {isMangaPreview
                    ? 'Ordena los grandes acontecimientos de tus universos anime y manga en una línea temporal compartida respetando sus calendarios originales. Observa cada franquicia y coloca tus cartas antes que tus rivales.'
                    : 'Ordena la historia alrededor de la mesa. Observa las cartas de tus rivales, elige el hueco exacto en la línea temporal y quédate sin cartas antes que nadie.'}
                </p>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h2 className="font-comic text-2xl text-[#1B1815] tracking-wide">
                    CÓMO SE JUEGA
                  </h2>

                  <ol className="space-y-3 text-sm font-medium text-[#1B1815]/85">
                    <li className="flex items-start gap-3">
                      <span
                        className={`w-6 h-6 rounded-md border-[2px] font-comic text-base flex items-center justify-center shrink-0 ${
                          isMangaPreview
                            ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                            : 'bg-[#E9BE5B] text-[#1B1815] border-[#1B1815]'
                        }`}
                      >
                        1
                      </span>
                      <span>
                        Elige edición (Clásico o Manga), crea una sala y comparte el código de 6 caracteres.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span
                        className={`w-6 h-6 rounded-md border-[2px] font-comic text-base flex items-center justify-center shrink-0 ${
                          isMangaPreview
                            ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                            : 'bg-[#E9BE5B] text-[#1B1815] border-[#1B1815]'
                        }`}
                      >
                        2
                      </span>
                      <span>
                        En tu turno, coloca una carta en el hueco cronológico correcto de la mesa.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span
                        className={`w-6 h-6 rounded-md border-[2px] font-comic text-base flex items-center justify-center shrink-0 ${
                          isMangaPreview
                            ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                            : 'bg-[#E9BE5B] text-[#1B1815] border-[#1B1815]'
                        }`}
                      >
                        3
                      </span>
                      <span>
                        Si aciertas, se revela el año; si fallas, se descarta y robas otra. Gana quien vacíe su mano al cerrar la ronda.
                      </span>
                    </li>
                  </ol>
                </div>

                <div className="space-y-3 pt-4 border-t border-dashed border-[#1B1815]/25">
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 text-xs font-extrabold text-[#1B1815]">
                    <div
                      className={`flex items-center gap-2.5 border-[2px] rounded-md px-3 py-2 ${
                        isMangaPreview
                          ? 'bg-[#F3F1EA] border-[#111111]/35'
                          : 'bg-[#F5ECD7] border-[#1B1815]/30'
                      }`}
                    >
                      <Layers
                        className={`w-4 h-4 shrink-0 ${
                          isMangaPreview ? 'text-[#B8860B]' : 'text-[#1E3A5F]'
                        }`}
                      />
                      <span>
                        {isMangaPreview
                          ? '152 eventos anime/manga · 69 franquicias verificadas'
                          : '105 cartas históricas · 55 únicas por partida'}
                      </span>
                    </div>
                    <div
                      className={`flex items-center gap-2.5 border-[2px] rounded-md px-3 py-2 ${
                        isMangaPreview
                          ? 'bg-[#F3F1EA] border-[#111111]/35'
                          : 'bg-[#F5ECD7] border-[#1B1815]/30'
                      }`}
                    >
                      <Clock
                        className={`w-4 h-4 shrink-0 ${
                          isMangaPreview ? 'text-[#111111]' : 'text-[#C84630]'
                        }`}
                      />
                      <span>
                        {isMangaPreview
                          ? 'Acontecimientos históricos de anime y manga (calendarios originales)'
                          : 'Partidas ágiles en tiempo real (2 a 6 jugadores)'}
                      </span>
                    </div>
                    <div
                      className={`flex items-center gap-2.5 border-[2px] rounded-md px-3 py-2 ${
                        isMangaPreview
                          ? 'bg-[#F3F1EA] border-[#111111]/35'
                          : 'bg-[#F5ECD7] border-[#1B1815]/30'
                      }`}
                    >
                      <ShieldCheck
                        className={`w-4 h-4 shrink-0 ${
                          isMangaPreview ? 'text-[#B8860B]' : 'text-[#3E6B5C]'
                        }`}
                      />
                      <span>Validación cronológica autoritativa en servidor</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenRules}
                    className={`comic-btn w-full font-extrabold text-xs px-4 py-2.5 rounded-md inline-flex items-center justify-center gap-2 cursor-pointer ${
                      isMangaPreview
                        ? 'bg-[#F3F1EA] text-[#111111]'
                        : 'bg-[#F5ECD7] text-[#1B1815]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Ver reglamento completo</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Right Column: Player Identity, Edition Selector & Room Entry */}
          <section className="lg:col-span-7 flex flex-col gap-5">
            <div
              className={`p-5 sm:p-6 flex flex-col gap-5 flex-1 ${
                isMangaPreview
                  ? 'manga-panel bg-[#FAF9F6]'
                  : 'comic-panel bg-[#FDF8EC]'
              }`}
            >
              {/* Optional Google Auth Bar */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-dashed border-[#1B1815]/30">
                {firebaseUser ? (
                  <>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#3E6B5C]">Cuenta Google conectada</p>
                      <p className="text-sm font-extrabold text-[#1B1815] truncate">
                        {firebaseUser.displayName || firebaseUser.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onGoogleSignOut}
                      disabled={authLoading}
                      className="comic-btn bg-[#F5ECD7] text-[#1B1815] text-xs font-bold px-3 py-2 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Salir</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#1B1815]/75">Acceso rápido o con cuenta</p>
                      <p className="text-xs font-medium text-[#1B1815]/75">
                        Juega ya con apodo o guarda tu historial con Google.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onGoogleSignIn}
                      disabled={authLoading}
                      className={`comic-btn text-xs font-bold px-3.5 py-2 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                        isMangaPreview
                          ? 'bg-[#111111] text-[#E8C15A]'
                          : 'bg-[#1E3A5F] text-[#FDF8EC]'
                      }`}
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{authLoading ? 'Conectando...' : 'Google'}</span>
                    </button>
                  </>
                )}
              </div>

              {/* Action Mode Switch */}
              <div
                className={`grid grid-cols-2 gap-2 p-1 border-[2px] rounded-lg ${
                  isMangaPreview
                    ? 'bg-[#F0EFEA] border-[#111111]'
                    : 'bg-[#F5ECD7] border-[#1B1815]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setMode('create')}
                  className={`py-2.5 px-3 rounded-md font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'create'
                      ? isMangaPreview
                        ? 'bg-[#111111] text-[#E8C15A] border-[2px] border-[#111111] shadow-[2px_2px_0_#D4A017]'
                        : 'bg-[#E9BE5B] text-[#1B1815] border-[2px] border-[#1B1815] shadow-[2px_2px_0_#1B1815]'
                      : 'text-[#1B1815]/70 hover:text-[#1B1815]'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Crear sala</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('join')}
                  className={`py-2.5 px-3 rounded-md font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'join'
                      ? 'bg-[#E9BE5B] text-[#1B1815] border-[2px] border-[#1B1815] shadow-[2px_2px_0_#1B1815]'
                      : 'text-[#1B1815]/70 hover:text-[#1B1815]'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Unirse</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
                {/* Edition Selector (shown when creating a room) */}
                {mode === 'create' && (
                  <div>
                    <span className="block text-sm font-extrabold mb-2 text-[#1B1815]">
                      Elige la edición de la partida
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Classic Edition Card */}
                      <button
                        type="button"
                        onClick={() => onEditionChange('classic')}
                        aria-pressed={selectedEdition === 'classic'}
                        className={`text-left p-3.5 rounded-lg border-[2.5px] transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                          selectedEdition === 'classic'
                            ? 'bg-[#FDF8EC] border-[#1B1815] shadow-[4px_4px_0_#C84630] -translate-y-0.5'
                            : 'bg-[#F5ECD7]/70 border-[#1B1815]/35 hover:border-[#1B1815]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-comic text-xl tracking-wide text-[#1E3A5F]">
                            CRONOCOMIC
                          </span>
                          {selectedEdition === 'classic' && (
                            <span className="w-5 h-5 rounded-full bg-[#C84630] text-[#FDF8EC] flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-[#1B1815]/80 leading-snug">
                          Historia y cultura universal · 105 láminas ilustradas Ligne Claire.
                        </p>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9E5A14]">
                          Edición Clásica 4.0
                        </span>
                      </button>

                      {/* Manga Edition Card */}
                      <button
                        type="button"
                        onClick={() => onEditionChange('manga')}
                        aria-pressed={selectedEdition === 'manga'}
                        className={`text-left p-3.5 rounded-lg border-[2.5px] transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                          selectedEdition === 'manga'
                            ? 'bg-[#111111] text-[#FAF9F6] border-[#111111] shadow-[4px_4px_0_#D4A017] -translate-y-0.5'
                            : 'bg-[#FAF9F6] text-[#111111] border-[#111111]/40 hover:border-[#111111]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="font-comic text-xl tracking-wide">
                              CRONOCOMIC
                            </span>
                            <span className="font-comic text-xs px-1.5 py-0.5 rounded bg-[#E8C15A] text-[#111111] border border-[#111111] leading-none">
                              MANGA
                            </span>
                          </span>
                          {selectedEdition === 'manga' && (
                            <span className="w-5 h-5 rounded-full bg-[#E8C15A] text-[#111111] flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-xs font-bold leading-snug ${
                            selectedEdition === 'manga' ? 'text-[#FAF9F6]/85' : 'text-[#111111]/75'
                          }`}
                        >
                          Acontecimientos históricos de anime y manga · 152 hitos (calendarios originales).
                        </p>
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1 ${
                            selectedEdition === 'manga' ? 'text-[#E8C15A]' : 'text-[#8A6508]'
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Nueva Edición · Tankōbon</span>
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Nickname */}
                <div>
                  <label htmlFor="nickname-input" className="block text-sm font-extrabold mb-1.5 text-[#1B1815]">
                    Tu apodo en la mesa
                  </label>
                  <input
                    id="nickname-input"
                    type="text"
                    value={nickname}
                    onChange={(e) => onNicknameChange(e.target.value)}
                    placeholder="Ej. Valeria, Marco, Profe..."
                    maxLength={24}
                    required
                    className={`w-full px-3.5 py-2.5 border-[2px] rounded-md font-bold text-base focus:outline-none focus:ring-4 ${
                      isMangaPreview
                        ? 'bg-[#F3F1EA] border-[#111111] text-[#111111] placeholder:text-[#111111]/45 focus:ring-[#E8C15A]'
                        : 'bg-[#F5ECD7] border-[#1B1815] text-[#1B1815] placeholder:text-[#1B1815]/45 focus:ring-[#E9BE5B]'
                    }`}
                  />
                </div>

                {/* Avatar Selector */}
                <div>
                  <span className="block text-sm font-extrabold mb-2 text-[#1B1815]">
                    Elige tu personaje
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {AVATAR_OPTIONS.map((opt) => {
                      const active = avatarId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onAvatarChange(opt.id)}
                          aria-pressed={active}
                          className={`flex flex-col items-center gap-1.5 p-2.5 rounded-md border-[2px] transition-all cursor-pointer ${
                            active
                              ? isMangaPreview
                                ? 'bg-[#E8C15A] border-[#111111] shadow-[3px_3px_0_#111111] -translate-y-0.5'
                                : 'bg-[#E9BE5B] border-[#1B1815] shadow-[3px_3px_0_#1B1815] -translate-y-0.5'
                              : isMangaPreview
                                ? 'bg-[#F3F1EA] border-[#111111]/35 hover:border-[#111111]'
                                : 'bg-[#F5ECD7] border-[#1B1815]/35 hover:border-[#1B1815]'
                          }`}
                        >
                          <ComicAvatar avatarId={opt.id} size={46} />
                          <span className="text-xs font-extrabold text-[#1B1815] truncate max-w-full">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Room Code input when joining */}
                {mode === 'join' && (
                  <div className="space-y-2">
                    <label htmlFor="room-code-input" className="block text-sm font-extrabold text-[#1B1815]">
                      Código de invitación (6 caracteres)
                    </label>
                    <input
                      id="room-code-input"
                      type="text"
                      value={roomCodeInput}
                      onChange={(e) =>
                        setRoomCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
                      }
                      placeholder="Ej. K7M4P2"
                      maxLength={6}
                      required
                      className="w-full px-4 py-3 bg-[#F5ECD7] border-[2px] border-[#1B1815] rounded-md font-code text-2xl font-bold tracking-[0.25em] text-center uppercase text-[#1B1815] focus:outline-none focus:ring-4 focus:ring-[#E9BE5B]"
                    />
                    <p className="text-xs font-semibold text-[#1B1815]/70">
                      Al unirte, recibirás automáticamente la edición (Clásico o Manga) elegida por el creador de la sala.
                    </p>
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 bg-[#FBF1EE] border-[2px] border-[#C84630] rounded-md text-sm font-bold text-[#8E2A1A]"
                  >
                    {errorMessage}
                  </div>
                )}

                <div className="mt-auto pt-2">
                  <button
                    type="submit"
                    disabled={busy || !isNickValid || (mode === 'join' && !isCodeValid)}
                    className={`comic-btn w-full py-3.5 px-6 rounded-lg font-comic text-2xl tracking-wider cursor-pointer ${
                      isMangaPreview
                        ? 'bg-[#111111] text-[#E8C15A]'
                        : 'bg-[#C84630] text-[#FDF8EC]'
                    }`}
                  >
                    {busy
                      ? 'PREPARANDO MESA...'
                      : mode === 'create'
                        ? isMangaPreview
                          ? 'CREAR SALA MANGA'
                          : 'CREAR SALA CLÁSICA'
                        : 'SENTARSE EN LA MESA'}
                  </button>
                </div>
              </form>
            </div>

            {/* Optional Firestore Recent Match Archive */}
            {firebaseUser && recentMatches.length > 0 && (
              <div className="comic-panel-sm bg-[#FDF8EC] p-4">
                <div className="flex items-center gap-2 mb-2.5">
                  <Trophy className="w-4 h-4 text-[#C84630]" />
                  <h3 className="font-comic text-xl text-[#1B1815]">TUS ÚLTIMAS PARTIDAS</h3>
                </div>
                <ul className="divide-y divide-[#1B1815]/15 text-xs">
                  {recentMatches.slice(0, 3).map((m) => (
                    <li key={m.matchId} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#1B1815] truncate inline-flex items-center gap-1.5">
                        <span
                          className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${
                            m.edition === 'manga'
                              ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                              : 'bg-[#F5ECD7] text-[#1E3A5F] border-[#1B1815]/35'
                          }`}
                        >
                          {m.edition === 'manga' ? 'Manga' : 'Clásico'}
                        </span>
                        <span className="truncate">Ganó {m.winnerNickname}</span>
                      </span>
                      <span className="font-code text-[#1B1815]/70 whitespace-nowrap">
                        {m.roomCode} · {m.roundsPlayed} rondas{m.hadTiebreaker ? ' · Desempate' : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
