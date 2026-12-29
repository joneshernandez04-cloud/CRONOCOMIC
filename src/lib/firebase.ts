import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AvatarId, GameEdition, GamePhase } from '../../shared/types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export { onAuthStateChanged };

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

const VALID_AVATARS: ReadonlySet<string> = new Set([
  'explorer',
  'inventor',
  'artist',
  'scientist',
  'chrononaut',
  'detective',
]);

function clampNickname(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 24);
  return cleaned.length >= 2 ? cleaned : 'Viajero';
}

function safeAvatar(raw: string): AvatarId {
  return VALID_AVATARS.has(raw) ? (raw as AvatarId) : 'explorer';
}

function safeEdition(raw: unknown): GameEdition {
  return raw === 'manga' ? 'manga' : 'classic';
}

export interface StoredUserProfile {
  uid: string;
  nickname: string;
  avatarId: AvatarId;
  gamesPlayed: number;
  gamesWon: number;
}

export async function loadUserProfile(uid: string): Promise<StoredUserProfile | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return null;
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid),
      nickname: String(data.nickname),
      avatarId: safeAvatar(String(data.avatarId)),
      gamesPlayed: Number(data.gamesPlayed || 0),
      gamesWon: Number(data.gamesWon || 0),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(
  uid: string,
  nickname: string,
  avatarId: AvatarId,
  incrementStats?: { played?: number; won?: number }
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== uid || !currentUser.emailVerified) return;

  const cleanNick = clampNickname(nickname);
  const cleanAvatar = safeAvatar(avatarId);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        nickname: cleanNick,
        avatarId: cleanAvatar,
        gamesPlayed: 0,
        gamesWon: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const prev = snap.data();
      const nextPlayed = Math.min(100000, Number(prev.gamesPlayed || 0) + (incrementStats?.played || 0));
      const nextWon = Math.min(nextPlayed, Number(prev.gamesWon || 0) + (incrementStats?.won || 0));
      await updateDoc(ref, {
        nickname: cleanNick,
        avatarId: cleanAvatar,
        gamesPlayed: nextPlayed,
        gamesWon: nextWon,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function registerRoomInFirestore(params: {
  roomCode: string;
  edition: GameEdition;
  hostNickname: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  if (!/^[A-Z0-9]{6}$/.test(params.roomCode)) return;

  const path = `rooms/${params.roomCode}`;
  try {
    await setDoc(doc(db, 'rooms', params.roomCode), {
      roomCode: params.roomCode,
      edition: safeEdition(params.edition),
      hostUid: user.uid,
      hostNickname: clampNickname(params.hostNickname),
      status: 'LOBBY',
      playerCount: 1,
      roundNumber: 0,
      winnerNickname: '',
      participantUids: [user.uid],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    // Non-blocking sync error logging via standard Firestore handler
    try {
      handleFirestoreError(error, OperationType.CREATE, path);
    } catch {
      // Keep real-time match unaffected if optional Firestore room log fails
    }
  }
}

export async function syncRoomStatusInFirestore(params: {
  roomCode: string;
  status: GamePhase;
  playerCount: number;
  roundNumber: number;
  winnerNickname: string;
  participantUids: string[];
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  if (!/^[A-Z0-9]{6}$/.test(params.roomCode)) return;

  const path = `rooms/${params.roomCode}`;
  try {
    const ref = doc(db, 'rooms', params.roomCode);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const data = snap.data();
    if (data.hostUid !== user.uid || data.status === 'FINISHED') return;

    const mergedUids = Array.from(new Set([user.uid, ...params.participantUids])).slice(0, 6);
    await updateDoc(ref, {
      status: params.status,
      playerCount: Math.max(1, Math.min(6, params.playerCount)),
      roundNumber: Math.max(0, Math.min(100, params.roundNumber)),
      winnerNickname: params.winnerNickname.slice(0, 24),
      participantUids: mergedUids,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch {
      // Keep active game running smoothly
    }
  }
}

export interface StoredMatchRecord {
  matchId: string;
  roomCode: string;
  edition: GameEdition;
  winnerNickname: string;
  playerCount: number;
  roundsPlayed: number;
  timelineCount: number;
  hadTiebreaker: boolean;
}

export async function saveMatchHistoryToFirestore(record: StoredMatchRecord): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(record.matchId)) return;
  if (!/^[A-Z0-9]{6}$/.test(record.roomCode)) return;

  const path = `matchHistory/${record.matchId}`;
  try {
    await setDoc(doc(db, 'matchHistory', record.matchId), {
      matchId: record.matchId,
      ownerUid: user.uid,
      roomCode: record.roomCode,
      edition: safeEdition(record.edition),
      winnerNickname: clampNickname(record.winnerNickname),
      playerCount: Math.max(2, Math.min(6, record.playerCount)),
      roundsPlayed: Math.max(1, Math.min(100, record.roundsPlayed)),
      timelineCount: Math.max(1, Math.min(55, record.timelineCount)),
      hadTiebreaker: Boolean(record.hadTiebreaker),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, path);
    } catch {
      // Non-fatal history sync failure
    }
  }
}

export async function loadRecentMatches(uid: string): Promise<StoredMatchRecord[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
  const path = 'matchHistory';
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(6)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        matchId: String(data.matchId),
        roomCode: String(data.roomCode),
        edition: safeEdition(data.edition),
        winnerNickname: String(data.winnerNickname),
        playerCount: Number(data.playerCount || 2),
        roundsPlayed: Number(data.roundsPlayed || 1),
        timelineCount: Number(data.timelineCount || 1),
        hadTiebreaker: Boolean(data.hadTiebreaker),
      };
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.LIST, path);
    } catch {
      return [];
    }
  }
}
