# Fase 9 Preflight — Preparación de Firebase Auth

| Componente | Estado | Verificación |
| --- | --- | --- |
| Separación cliente vs Admin SDK | **READY** | `src/lib/firebase.ts` usa solo config pública; `firebase-admin` vive exclusivamente en `server/security/firebaseAdmin.ts` y `server/persistence/statsStore.ts`. |
| Verificación de ID tokens | **READY** | `getAuth(app).verifyIdToken(idToken, false)` sobre `Authorization: Bearer <idToken>`. Tokens inválidos/expirados devuelven `401` (nunca degradan a invitado). |
| Política de invitados | **READY** | Peticiones sin cabecera `Authorization` operan como invitados (`firebaseUid = null`), sin privilegios ni escritura de estadísticas. |
| Exposición de secretos en frontend | **READY** | Cero credenciales privadas o `FIREBASE_SERVICE_ACCOUNT_JSON` en `src/` o `dist/`. |
| Escritura de estadísticas e historial | **READY** | `firestore.rules` bloquea cambios cliente a `gamesPlayed`/`gamesWon` y bloquea `create`/`update`/`delete` en `/matchHistory`. |
| Comprobación de revocación de tokens | **WARNING** | `verifyIdToken(idToken, false)` no consulta revocación remota (latencia óptima); puede activarse `true` solo en endpoints críticos si se requiere. |
| Dominios autorizados en Firebase Auth | **BLOCKER** (externo) | Falta añadir el dominio real de Render (`https://<servicio>.onrender.com`) en Firebase Console → Authentication → Authorized Domains. |
| Despliegue de `firestore.rules` endurecidas | **BLOCKER** (externo) | Pendiente desplegar con Firebase CLI al proyecto CRONOCOMIC. |
