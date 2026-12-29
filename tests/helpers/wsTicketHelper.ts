import type { WebSocket } from 'ws';
import type { SessionCredentials } from '../../shared/types.ts';

/**
 * Authenticates an open WebSocket using the current production single-use wsTicket contract.
 */
export function sendAuthRoomWithTicket(
  ws: WebSocket,
  roomCode: string,
  wsTicket: string
): void {
  ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode, wsTicket }));
}

/**
 * Exchanges valid session credentials for a fresh single-use wsTicket via the live REST endpoint.
 */
export async function fetchWsTicket(
  baseUrl: string,
  creds: SessionCredentials
): Promise<string> {
  const res = await fetch(`${baseUrl}/api/rooms/${creds.roomCode}/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerId: creds.playerId,
      sessionToken: creds.sessionToken,
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch wsTicket: HTTP ${res.status}`);
  }
  const data = (await res.json()) as { wsTicket: string };
  if (!data.wsTicket) {
    throw new Error('Server response missing wsTicket');
  }
  return data.wsTicket;
}
