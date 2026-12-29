# Matriz de Pruebas — Fase 0 y Fase 1

| Área | Caso | Resultado | Evidencia |
| --- | --- | --- | --- |
| TypeScript | `npm run lint` (`tsc --noEmit`) | **PASS** | `LINT_EXIT=0` |
| ESLint (Firestore Rules) | `npx eslint .` | **PASS** | `ESLINT_EXIT=0` |
| Build Frontend | `npx vite build` | **PASS** | `dist/assets/index-B2cDT-7U.js` (1,072.55 kB / 324.10 kB gzip) |
| SEC-001 | Token válido verificado vía `Authorization: Bearer` | **PASS** | `tests/phase1Security.test.ts` |
| SEC-001 | Invitado sin token permitido | **PASS** | `tests/phase1Security.test.ts` |
| SEC-001 | Token inválido → `401` (no degrada a invitado) | **PASS** | `tests/phase1Security.test.ts` |
| SEC-001 | Token expirado → `401` | **PASS** | `tests/phase1Security.test.ts` |
| SEC-001 | Cabecera `Authorization` malformada → `401` | **PASS** | `tests/phase1Security.test.ts` |
| SEC-001 | `firebaseUid` falsificado en body → rechazado (`400`) | **PASS** | `tests/phase1Security.test.ts` |
| SEC-002 | `firebaseUid` ausente en REST y WS `ROOM_STATE` | **PASS** | `tests/phase1Security.test.ts` |
| SEC-003 | `StatsStore` transaccional + `firestore.rules` bloquea stats/history cliente | **PASS** | `tests/phase1Security.test.ts` |
| SEC-004 | Origen permitido aceptado / Origen prohibido `403` | **PASS** | `tests/phase1Security.test.ts` |
| SEC-004 | Ticket válido, reutilizado, sala errónea y caducado | **PASS** | `tests/phase1Security.test.ts` |
| SEC-004 | `maxPayload` excedido cierra con `1009` sin crash | **PASS** | `tests/phase1Security.test.ts` |
| SEC-004 | Rate limit WS (`RATE_LIMITED`) y `AUTH_TIMEOUT` (`1008`) | **PASS** | `tests/phase1Security.test.ts` |
| SEC-005 | Cabeceras Helmet + sin `x-powered-by` + REST `429` | **PASS** | `tests/phase1Security.test.ts` |
| SEC-007 | Esquema WS desconocido rechazado (`BAD_MESSAGE`) | **PASS** | `tests/phase1Security.test.ts` |
| SEC-008 | `ActionIdLedger` acotado, TTL y `fail-closed` | **PASS** | `tests/phase1Security.test.ts` |
| Regresión | `tests/multiplayerSync.test.ts` (3 clientes WS + `wsTicket`) | **PASS** | `1/1 pass` |
| Regresión | `tests/p1Fixes.test.ts` (P1-1, P1-2, P1-3 con `wsTicket`) | **PASS** | `3/3 pass` |
| Regresión | `tests/gameEngine.test.ts` (105 cartas Classic, reglas, desempate) | **PASS** | `8/8 pass` |
| Regresión | `tests/loteAFixes.test.ts` (Cache-Control) | **PASS** | `3/3 pass` |
| Regresión | `tests/mangaUnifiedCandidate152.test.ts` (152 MANGA) | **PASS** | `pass` |

## Pruebas no ejecutadas / fallos preexistentes ajenos a Fase 0–1
- Pruebas dependientes de `.aistudio/artifacts/...` (`classicExpansion33Integration`, `mangaCandidate152Visual`, `mangaExpansion28`, `mangaHistoricalExpansion12`, `mangaTemporalExpansion25`): fallan en un clon limpio sin `.aistudio/` (pendiente Fase 5).
- `tests/mangaVisualIntegration.test.ts` y `tests/mangaDisplayTitles.test.ts`: aserciones SHA-256 estrictas sensibles a CRLF/LF en Windows (`core.autocrlf=true`).
- Despliegue/emulador de `firestore.rules`: no ejecutado por ausencia de Firebase CLI / `firebase.json` en el clon limpio.
- `verifyIdToken` real contra Google: cubierto por mock inyectado (requiere `FIREBASE_SERVICE_ACCOUNT_JSON` real en producción/staging).
