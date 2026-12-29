# Fase 1 — Implementación de Seguridad P0

## Resumen de Cambios

### Nuevos módulos de servidor
- `server/security/config.ts`: configuración centralizada de orígenes permitidos, límites WS (`maxPayload: 8192`, conexiones globales/por IP, rate limit, timeouts, heartbeat), límites REST y cotas del ledger de `actionId`.
- `server/security/validation.ts`: esquemas Zod estrictos para REST (`createRoomBodySchema`, `joinRoomBodySchema`, `sessionBodySchema`, `roomCodeParamSchema`) y todos los mensajes WebSocket (`clientWSMessageSchema`).
- `server/security/firebaseAdmin.ts`: inicialización segura desde `FIREBASE_SERVICE_ACCOUNT_JSON`, middleware `optionalFirebaseAuth` y `requireFirebaseAuth` (verifica Bearer ID token con `getAuth().verifyIdToken()`; **nunca** degrada un token inválido a invitado; rechaza con `401`).
- `server/security/wsTickets.ts`: tickets WebSocket breves (30 s), de un solo uso, vinculados a sala/asiento/UID, almacenados **solo como SHA-256**.
- `server/security/actionLedger.ts`: `ActionIdLedger` acotado por capacidad y TTL (`fail-closed` al llenarse con entradas activas).
- `server/persistence/statsStore.ts`: interfaz `StatsStore` desacoplada (lista para migrar a Neon en Fase 2) con adaptador transaccional e idempotente `FirestoreAdminStatsStore`.

### Archivos modificados
- `shared/types.ts`: eliminado `firebaseUid` de `PlayerPublicState` (`SEC-002`); añadido `wsTicket?: string` en `AUTH_ROOM`.
- `server/engine/gameEngine.ts`: eliminado `firebaseUid` de `sanitizeRoomForClient()`; reemplazado `processedActionIds: Set<string>` por `ActionIdLedger`; añadido `matchSequence` para `matchId` determinista.
- `server/roomManager.ts`: solo acepta `verifiedFirebaseUid` proveniente del middleware backend; registra resultados oficiales vía `StatsStore` al transicionar `phase` a `FINISHED`; añadido `verifyActiveSeat`.
- `server.ts`:
  - `helmet` con CSP adaptada a React, Google/Firebase Auth, assets locales y WebSockets (`SEC-005`).
  - `express-rate-limit` (export nombrado) en `POST /api/rooms`, `POST /api/rooms/:code/join` y `POST /api/rooms/:code/session` (`SEC-005`).
  - `trust proxy` configurable y explícito (`1` en producción, `false` en dev) (`SEC-013`).
  - `WebSocketServer` con `maxPayload: 8192`, `verifyClient` (`Origin`), límites global/por IP, rate limit por socket, timeout de `AUTH_ROOM`, consumo atómico de `wsTicket`, `ws.on('error')` para evitar crashes por `maxPayload` excedido (`SEC-004`).
  - Heartbeat nativo `ws.ping()`/`pong` con terminación de sockets zombies y limpieza de temporizadores (`SEC-006`).
- `firestore.rules`: delegado a `firestore-rules-author`; bloqueada modificación cliente de `gamesPlayed`/`gamesWon` (update solo `nickname`, `avatarId`, `updatedAt`), bloqueado `create`/`update`/`delete` cliente en `/matchHistory/{matchId}`, añadido deny explícito en `/officialMatches/{matchId}` (`SEC-003`).
- `src/lib/roomClient.ts`: envía `Authorization: Bearer <idToken>`, deja de enviar `firebaseUid`, solicita y consume `wsTicket` para conectar/reconectar WS.
- `src/lib/firebase.ts`: eliminada escritura cliente de estadísticas y eliminado PII de `handleFirestoreError` (`SEC-009`), sustituido `testConnection()` denegado por `isClientOnline()` (`SEC-010`).
- `src/App.tsx`: eliminadas llamadas cliente a `saveMatchHistoryToFirestore`, `registerRoomInFirestore`, `syncRoomStatusInFirestore` e `incrementStats`; refresca historial desde Firestore al terminar partida.
- `src/audit/FinalAudit30Tab.tsx`: eliminadas 4 propiedades obsoletas `firebaseUid: null` en mocks `PlayerPublicState`.
- `tests/phase1Security.test.ts`: nueva suite de pruebas P0/P1.
- `tests/multiplayerSync.test.ts` y `tests/p1Fixes.test.ts`: actualizados para autenticar WS con `wsTicket`.

## Bug crítico adicional descubierto y corregido durante pruebas
Al superar `maxPayload`, la librería `ws` emite un evento `error` (`WS_ERR_UNSUPPORTED_MESSAGE_LENGTH`) en el socket. Sin un listener `ws.on('error', ...)`, esto escalaba a `uncaughtException`. Se añadió el handler correspondiente y la prueba ahora verifica el cierre limpio con código `1009`.
