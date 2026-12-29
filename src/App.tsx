import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  AvatarId,
  GameEdition,
  RoomPublicState,
  SessionCredentials,
} from '../shared/types';
import {
  auth,
  loadRecentMatches,
  loadUserProfile,
  onAuthStateChanged,
  registerRoomInFirestore,
  saveMatchHistoryToFirestore,
  saveUserProfile,
  signInWithGoogle,
  signOutGoogle,
  syncRoomStatusInFirestore,
  type StoredMatchRecord,
} from './lib/firebase';
import {
  apiCreateRoom,
  apiJoinRoom,
  apiVerifySession,
  clearActiveSession,
  generateActionId,
  loadActiveSession,
  RoomSocketClient,
  saveActiveSession,
  type ConnectionStatus,
} from './lib/roomClient';
import { soundFx } from './lib/soundFx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { LobbyView } from './components/LobbyView';
import { GameTableView } from './components/GameTableView';
import { RulesModal } from './components/RulesModal';

const VisualAuditPage = import.meta.env.DEV
  ? lazy(() => import('./audit/VisualAuditPage'))
  : null;

function getInitialRoomCodeFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  const code = params.get('sala') || '';
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

function getStoredPreference<T extends string>(key: string, fallback: T): T {
  try {
    const val = window.localStorage.getItem(key);
    return (val as T) || fallback;
  } catch {
    return fallback;
  }
}

function setStoredPreference(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage unavailability
  }
}

function isDevVisualAuditLocation(): boolean {
  if (!import.meta.env.DEV || typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  const viewParam = new URLSearchParams(window.location.search).get('view');
  return path === '/visual-audit' || hash === 'visual-audit' || viewParam === 'visual-audit';
}

interface CronocomicAppProps {
  onOpenDevGallery?: () => void;
}

function CronocomicApp({ onOpenDevGallery }: CronocomicAppProps) {
  const [nickname, setNickname] = useState<string>(() =>
    getStoredPreference('cronocomic_nickname', '')
  );
  const [avatarId, setAvatarId] = useState<AvatarId>(() =>
    getStoredPreference<AvatarId>('cronocomic_avatar', 'explorer')
  );
  const [selectedEdition, setSelectedEdition] = useState<GameEdition>(() => {
    const saved = getStoredPreference<string>('cronocomic_edition', 'classic');
    return saved === 'manga' ? 'manga' : 'classic';
  });
  const [initialRoomCode] = useState<string>(getInitialRoomCodeFromUrl);

  // Firebase Auth & Firestore optional profile/history
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [recentMatches, setRecentMatches] = useState<StoredMatchRecord[]>([]);

  // Active multiplayer session (persisted per-tab in sessionStorage to survive F5 reloads)
  const [credentials, setCredentials] = useState<SessionCredentials | null>(null);
  const [roomState, setRoomState] = useState<RoomPublicState | null>(null);
  const [restoringSession, setRestoringSession] = useState<boolean>(() => {
    const stored = loadActiveSession();
    if (!stored) return false;
    const urlCode = getInitialRoomCodeFromUrl();
    return !urlCode || urlCode === stored.roomCode;
  });
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('DISCONNECTED');
  const [busy, setBusy] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rulesOpen, setRulesOpen] = useState<boolean>(false);

  const socketRef = useRef<RoomSocketClient | null>(null);
  const savedFinishedMatchRef = useRef<string | null>(null);
  const lastSyncedRoomKeyRef = useRef<string | null>(null);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
      if (user) {
        try {
          const [profile, matches] = await Promise.all([
            loadUserProfile(user.uid),
            loadRecentMatches(user.uid),
          ]);
          if (profile) {
            setNickname(profile.nickname);
            setAvatarId(profile.avatarId);
          } else if (user.displayName && !nickname) {
            const suggested = user.displayName.split(' ')[0].slice(0, 20);
            setNickname(suggested);
          }
          setRecentMatches(matches);
        } catch {
          // Non-blocking profile load failure
        }
      } else {
        setRecentMatches([]);
      }
    });
    return unsub;
  }, []);

  // Initialize persistent WebSocket client instance and attempt safe per-tab session restoration
  useEffect(() => {
    let cancelled = false;
    const client = new RoomSocketClient({
      onState: (nextState) => {
        setRoomState((prev) => {
          if (prev && prev.phase === 'LOBBY' && nextState.phase === 'PLAYING') {
            soundFx.deal();
          }
          return nextState;
        });
      },
      onError: (code, msg) => {
        if (
          code === 'ROOM_NOT_FOUND' ||
          code === 'ROOM_CLOSED' ||
          code === 'UNAUTHORIZED' ||
          code === 'PLAYER_NOT_FOUND'
        ) {
          clearActiveSession();
          client.disconnect(false);
          setRoomState(null);
          setCredentials(null);
        }
        setErrorMessage(msg);
      },
      onStatusChange: (status) => {
        setConnectionStatus(status);
      },
    });
    socketRef.current = client;

    const stored = loadActiveSession();
    const shouldRestore = Boolean(
      stored && (!initialRoomCode || initialRoomCode === stored.roomCode)
    );

    if (stored && shouldRestore) {
      void apiVerifySession(stored)
        .then(({ state }) => {
          if (cancelled) return;
          setCredentials(stored);
          setRoomState(state);
          setErrorMessage(null);
          savedFinishedMatchRef.current = null;
          client.connect(stored);
          if (window.location.search) {
            window.history.replaceState({}, '', window.location.pathname);
          }
        })
        .catch(() => {
          if (cancelled) return;
          clearActiveSession();
          setCredentials(null);
          setRoomState(null);
        })
        .finally(() => {
          if (!cancelled) {
            setRestoringSession(false);
          }
        });
    } else {
      setRestoringSession(false);
    }

    return () => {
      cancelled = true;
      client.disconnect(false);
    };
  }, [initialRoomCode]);

  // Sync optional Firestore public room metadata & match history when signed in
  useEffect(() => {
    if (!roomState || !credentials || !firebaseUser?.emailVerified) return;

    const isHost = roomState.hostId === credentials.playerId;
    const tiedIds = roomState.tiedWinnerIds ?? [];
    const syncKey = `${roomState.roomCode}:${roomState.phase}:${roomState.players.length}:${roomState.roundNumber}:${roomState.winnerId ?? tiedIds.join(',')}`;

    if (isHost && lastSyncedRoomKeyRef.current !== syncKey) {
      lastSyncedRoomKeyRef.current = syncKey;
      const winner = roomState.players.find((p) => p.id === roomState.winnerId);
      const tiedNames = tiedIds
        .map((id) => roomState.players.find((p) => p.id === id)?.nickname)
        .filter((n): n is string => Boolean(n));
      const uids = roomState.players
        .map((p) => p.firebaseUid)
        .filter((u): u is string => Boolean(u));
      void syncRoomStatusInFirestore({
        roomCode: roomState.roomCode,
        status: roomState.phase,
        playerCount: roomState.players.length,
        roundNumber: roomState.roundNumber,
        winnerNickname:
          winner?.nickname ?? (tiedNames.length >= 2 ? `Empate: ${tiedNames.join(' y ')}` : ''),
        participantUids: uids,
      });
    }

    if (roomState.phase === 'FINISHED' && (roomState.winnerId || tiedIds.length >= 2)) {
      const finishKey = `${roomState.roomCode}_${roomState.createdAt}_${roomState.roundNumber}`;
      if (savedFinishedMatchRef.current !== finishKey) {
        savedFinishedMatchRef.current = finishKey;
        const winner = roomState.players.find((p) => p.id === roomState.winnerId);
        const tiedNames = tiedIds
          .map((id) => roomState.players.find((p) => p.id === id)?.nickname)
          .filter((n): n is string => Boolean(n));
        const iWon =
          roomState.winnerId === credentials.playerId || tiedIds.includes(credentials.playerId);
        const record: StoredMatchRecord = {
          matchId: `m_${roomState.roomCode}_${Date.now()}`,
          roomCode: roomState.roomCode,
          edition: roomState.edition,
          winnerNickname:
            winner?.nickname ??
            (tiedNames.length >= 2 ? `Empate: ${tiedNames.join(' y ')}` : 'Campeón'),
          playerCount: roomState.players.length,
          roundsPlayed: Math.max(1, roomState.roundNumber),
          timelineCount: Math.max(1, roomState.timeline.length),
          hadTiebreaker: roomState.hadTiebreaker,
        };
        void saveMatchHistoryToFirestore(record).then(() => {
          setRecentMatches((prev) => [record, ...prev].slice(0, 6));
        });
        void saveUserProfile(firebaseUser.uid, nickname, avatarId, {
          played: 1,
          won: iWon ? 1 : 0,
        }).catch(() => {});
      }
    }
  }, [roomState, credentials, firebaseUser, nickname, avatarId]);

  const handleNicknameChange = useCallback((val: string) => {
    setNickname(val);
    setStoredPreference('cronocomic_nickname', val);
  }, []);

  const handleAvatarChange = useCallback((id: AvatarId) => {
    setAvatarId(id);
    setStoredPreference('cronocomic_avatar', id);
  }, []);

  const handleEditionChange = useCallback((edition: GameEdition) => {
    setSelectedEdition(edition);
    setStoredPreference('cronocomic_edition', edition);
  }, []);

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch {
      setErrorMessage('No se pudo iniciar sesión con Google. Puedes jugar igualmente con tu apodo.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setAuthLoading(true);
    try {
      await signOutGoogle();
    } finally {
      setAuthLoading(false);
    }
  };

  const enterRoomSession = (creds: SessionCredentials, initialState: RoomPublicState) => {
    saveActiveSession(creds);
    setCredentials(creds);
    setRoomState(initialState);
    setErrorMessage(null);
    savedFinishedMatchRef.current = null;
    socketRef.current?.connect(creds);

    // Clean invite query param without reload
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleCreateRoom = async (edition: GameEdition) => {
    setBusy(true);
    setErrorMessage(null);
    try {
      const { credentials: creds, state } = await apiCreateRoom({
        nickname: nickname.trim(),
        avatarId,
        edition,
        firebaseUid: firebaseUser?.uid ?? null,
      });
      if (firebaseUser?.emailVerified) {
        void saveUserProfile(firebaseUser.uid, nickname.trim(), avatarId).catch(() => {});
        void registerRoomInFirestore({
          roomCode: state.roomCode,
          edition: state.edition,
          hostNickname: nickname.trim(),
        });
      }
      enterRoomSession(creds, state);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo crear la sala.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (roomCode: string) => {
    setBusy(true);
    setErrorMessage(null);
    try {
      const { credentials: creds, state } = await apiJoinRoom({
        roomCode,
        nickname: nickname.trim(),
        avatarId,
        firebaseUid: firebaseUser?.uid ?? null,
      });
      if (firebaseUser?.emailVerified) {
        void saveUserProfile(firebaseUser.uid, nickname.trim(), avatarId).catch(() => {});
      }
      enterRoomSession(creds, state);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo entrar en la sala.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeaveRoom = () => {
    clearActiveSession();
    socketRef.current?.disconnect(true);
    setRoomState(null);
    setCredentials(null);
    setErrorMessage(null);
  };

  const handleToggleReady = (ready: boolean) => {
    setErrorMessage(null);
    socketRef.current?.send({ type: 'SET_READY', ready });
  };

  const handleSelectStartingPlayer = (targetPlayerId: string) => {
    setErrorMessage(null);
    socketRef.current?.send({ type: 'SET_STARTING_PLAYER', targetPlayerId });
  };

  const handleStartGame = () => {
    setErrorMessage(null);
    socketRef.current?.send({
      type: 'START_GAME',
      actionId: generateActionId('start'),
    });
  };

  const handlePlayCard = (cardId: string, insertIndex: number) => {
    setErrorMessage(null);
    socketRef.current?.send({
      type: 'PLAY_CARD',
      cardId,
      insertIndex,
      actionId: generateActionId('move'),
    });
  };

  const handleRematch = () => {
    setErrorMessage(null);
    savedFinishedMatchRef.current = null;
    socketRef.current?.send({
      type: 'REMATCH',
      actionId: generateActionId('rematch'),
    });
  };

  return (
    <>
      {restoringSession ? (
        <div
          className={`min-h-screen flex items-center justify-center p-4 ${
            selectedEdition === 'manga' ? 'manga-paper' : 'halftone-paper'
          }`}
        >
          <div
            className={`${
              selectedEdition === 'manga' ? 'manga-panel-gold bg-[#FAF9F6]' : 'comic-panel bg-[#FDF8EC]'
            } px-6 py-5 text-center max-w-sm w-full`}
          >
            <p className="font-comic text-2xl text-[#1B1815] tracking-wide">
              RECONECTANDO A TU ASIENTO...
            </p>
            <p className="text-xs font-bold text-[#1B1815]/75 mt-1">
              Recuperando el estado sincronizado de la partida en el servidor.
            </p>
          </div>
        </div>
      ) : !roomState || !credentials ? (
        <LandingView
          nickname={nickname}
          avatarId={avatarId}
          selectedEdition={selectedEdition}
          initialRoomCode={initialRoomCode}
          firebaseUser={firebaseUser}
          authLoading={authLoading}
          recentMatches={recentMatches}
          busy={busy}
          errorMessage={errorMessage}
          onNicknameChange={handleNicknameChange}
          onAvatarChange={handleAvatarChange}
          onEditionChange={handleEditionChange}
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onOpenRules={() => setRulesOpen(true)}
          onOpenDevGallery={onOpenDevGallery}
        />
      ) : roomState.phase === 'LOBBY' ? (
        <LobbyView
          room={roomState}
          myPlayerId={credentials.playerId}
          connectionStatus={connectionStatus}
          errorMessage={errorMessage}
          onToggleReady={handleToggleReady}
          onSelectStartingPlayer={handleSelectStartingPlayer}
          onStartGame={handleStartGame}
          onLeaveRoom={handleLeaveRoom}
          onOpenRules={() => setRulesOpen(true)}
        />
      ) : (
        <GameTableView
          room={roomState}
          myPlayerId={credentials.playerId}
          connectionStatus={connectionStatus}
          errorMessage={errorMessage}
          onPlayCard={handlePlayCard}
          onRematch={handleRematch}
          onLeaveRoom={handleLeaveRoom}
          onOpenRules={() => setRulesOpen(true)}
          onDismissError={() => setErrorMessage(null)}
          isHigherModalOpen={rulesOpen}
        />
      )}

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </>
  );
}

export default function App() {
  const [showDevVisualAudit, setShowDevVisualAudit] = useState<boolean>(() =>
    import.meta.env.DEV ? isDevVisualAuditLocation() : false
  );

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const syncRoute = () => setShowDevVisualAudit(isDevVisualAuditLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleOpenDevGallery = useCallback(() => {
    if (!import.meta.env.DEV) return;
    try {
      window.history.pushState({}, '', '/visual-audit');
    } catch {
      // Fallback if iframe restricts history API
    }
    setShowDevVisualAudit(true);
  }, []);

  const handleCloseDevGallery = useCallback(() => {
    if (!import.meta.env.DEV) return;
    try {
      window.history.pushState({}, '', '/');
    } catch {
      // Fallback if iframe restricts history API
    }
    setShowDevVisualAudit(false);
  }, []);

  const isDevVisualAudit =
    import.meta.env.DEV && VisualAuditPage !== null && showDevVisualAudit;

  return (
    <ErrorBoundary>
      {isDevVisualAudit && VisualAuditPage ? (
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#EFECE6] text-sm font-bold text-[#1B1815]">
              Cargando galería de cartas y auditoría visual...
            </div>
          }
        >
          <VisualAuditPage onBackToGame={handleCloseDevGallery} />
        </Suspense>
      ) : (
        <CronocomicApp
          onOpenDevGallery={import.meta.env.DEV ? handleOpenDevGallery : undefined}
        />
      )}
    </ErrorBoundary>
  );
}
