# Fase 9 Preflight — Bloqueadores y Dependencias

## BLOCKERS (externos, requieren cuentas del usuario)
1. **Commit & push de `hardening/phase-0-1` → PR a `main`** y verificación de GitHub Actions CI en un clon limpio remoto.
2. **Proyecto Neon independiente (`cronocomic-db`)** y ejecución de `npm run migrate` con `DATABASE_URL_UNPOOLED`.
3. **Servicio Render independiente (`cronocomic-web`)** creado desde `render.yaml` con las variables secretas (`APP_URL`, `ALLOWED_ORIGINS`, `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `FIREBASE_SERVICE_ACCOUNT_JSON`).
4. **Firebase Auth & Firestore Rules:** añadir el dominio de Render en Authorized Domains y desplegar `firestore.rules` endurecidas.

## WARNINGS (mejoras recomendadas no bloqueantes)
1. **Rehidratación de salas en arranque/reconexión:** `NeonRoomRepository` ya guarda snapshots, pero aún falta añadir el método `loadSnapshot()` para rehidratar salas tras un reinicio real de Render.
2. **Escala multi-instancia:** mantener `numInstances: 1` hasta implementar coordinación distribuida.
3. **Advertencia `EBADENGINE` de `@firebase/*`:** declara `node >=24.12.0` (actualmente probado en `22.23.5`).
4. **Verificación de revocación Firebase:** `verifyIdToken(token, false)` no verifica revocación remota.

## READY (confirmado localmente)
- Bug MIME `.avif` (`application/octet-stream` → `image/avif`) **corregido** y verificado en servidor compilado.
- 79/79 pruebas, `tsc`, `eslint`, `build` y `npm audit` en verde.
- Seguridad P0 cerrada, tickets WS single-use, Helmet + rate limiting + `compression()`.
- 102 JPG originales intactos + 408 AVIF + 408 WebP + `<picture>` + caché `immutable`.
