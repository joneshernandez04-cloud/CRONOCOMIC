# Fase 9 Final Preflight — Bloqueadores Restantes

## Bloqueadores técnicos locales
- **Ninguno (`0 BLOCKERS locales`).**

## Pasos externos (requieren tus cuentas reales — Fase 9 conexión)
1. **GitHub:** `git commit`, `git push` de `hardening/phase-0-1`, PR a `main` y confirmar GitHub Actions CI en verde en clon limpio remoto.
2. **Neon:** crear proyecto independiente `cronocomic-db` y ejecutar `npm run migrate` con `DATABASE_URL_UNPOOLED`.
3. **Render:** crear servicio independiente `cronocomic-web` desde `render.yaml` (`numInstances: 1`) y cargar `APP_URL`, `ALLOWED_ORIGINS`, `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `FIREBASE_SERVICE_ACCOUNT_JSON`.
4. **Firebase:** desplegar `firestore.rules` endurecidas y añadir el dominio de Render en Authorized Domains.
5. **Verificación E2E en producción:** Google Sign-In, `/api/health` (`db: "ok"`), partidas multijugador WSS, recuperación tras reinicio de Render.
