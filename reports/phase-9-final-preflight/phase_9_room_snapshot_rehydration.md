# Fase 9 Final Preflight — Rehidratación de Snapshots de Salas (Neon)

**Estado:** **PASS**

## Cambios implementados
- `server/persistence/roomRepository.ts`: añadidos `loadSnapshot(roomCode, now)` y `loadActiveSnapshots(now)` (solo `phase IN ('LOBBY','PLAYING','TIEBREAKER') AND expires_at > $now`).
- `server/engine/gameEngine.ts`: añadido `sessionTokenHash?: string` opcional en `ServerPlayer` para verificar asientos rehidratados **sin guardar tokens en texto plano**.
- `server/roomManager.ts`:
  - `verifySession()` ahora compara en tiempo constante el SHA-256 del token recibido contra `player.sessionTokenHash ?? hashSessionToken(player.sessionToken)`.
  - `reconstructRoomFromSnapshot()` valida estrictamente `phase`, `expiresAt`, `edition`, `players` (1–6), `sessionTokenHash` (hex 64), `hostId`, `startingPlayerId`, y resuelve todas las cartas contra el catálogo inmutable. Reconstruye asientos con `connected: false` y `sessionToken: ''`.
  - `rehydrateRoom(roomCode)` y `rehydrateAllActiveRooms()` nunca sobrescriben salas ya activas en memoria ni restauran duplicados, expiradas, `FINISHED` o corruptas.
  - `verifySessionWithRehydration()` intenta rehidratar bajo demanda antes de validar la sesión.
- `server.ts`: `POST /api/rooms/:code/session` usa `verifySessionWithRehydration()`; `startServer()` llama `rehydrateAllActiveRooms()` al arrancar cuando `DATABASE_URL` está configurado (con `numInstances: 1`).
- Pruebas: `tests/phase9Rehydration.test.ts` cubre las 10 condiciones (guardar/recuperar, múltiples salas, expiradas, finalizadas, corruptas, no duplicación, no sobrescritura, sesión válida/inválida contra SHA-256, cero fuga de tokens o `firebaseUid`).
