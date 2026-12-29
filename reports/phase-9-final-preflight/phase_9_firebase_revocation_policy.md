# Fase 9 Final Preflight — Política de Revocación de Tokens Firebase

**Estado:** **WARNING (política explícita y mitigada con opt-in por env)**

## Configuración implementada
- `server/security/firebaseAdmin.ts` ahora lee:
  ```ts
  const checkRevoked = process.env.FIREBASE_CHECK_REVOKED === 'true';
  const decoded = await getAuth(app).verifyIdToken(idToken, checkRevoked);
  ```
- **Default (`false`):** baja latencia, sin llamadas RPC adicionales a Google en cada creación/unión de sala; ventana máxima de aceptación de un token revocado = vigencia del ID token (1 hora).
- **Opt-in (`FIREBASE_CHECK_REVOKED=true`):** permite activar comprobación de revocación inmediata sin modificar código si se requiere política estricta en el futuro.

## Justificación y medidas compensatorias
- CRONOCOMIC es un juego de cartas cronológico (no banca ni pagos); la autenticación solo protege identidad de perfil/estadísticas.
- Medidas compensatorias activas: tokens de un solo uso para WebSocket (`wsTicket` 30s), sesiones por sala con `sessionTokenHash` SHA-256, estadísticas únicamente server-side, rate limiting REST/WS y expiración automática de salas.
