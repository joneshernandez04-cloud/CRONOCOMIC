# Fase 9 Preflight — Inventario de Variables de Entorno

*(Nunca incluir valores reales en el repositorio ni en estos informes.)*

| Variable | Uso / Ubicación | Obligatoria en Prod | Secreta |
| --- | --- | --- | --- |
| `NODE_ENV` | Modo producción (`production`) — `server.ts`, `config.ts` | **Sí** | No |
| `PORT` | Puerto HTTP/WS (inyectado por Render) — `server.ts` | **Sí** (auto Render) | No |
| `APP_URL` | Origen público HTTPS de CRONOCOMIC — `server/security/config.ts` | **Sí** | No |
| `ALLOWED_ORIGINS` | Lista separada por comas de orígenes WS permitidos — `server/security/config.ts` | **Sí** | No |
| `DATABASE_URL` | URL **pooled** de Neon PostgreSQL — `server/persistence/neonDb.ts` | **Sí** | **Sí** |
| `DATABASE_URL_UNPOOLED` | URL **direct** de Neon para migraciones — `scripts/migrate.ts` | **Sí** (migraciones) | **Sí** |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | JSON en una línea de cuenta de servicio Firebase Admin — `server/security/firebaseAdmin.ts` | **Sí** | **Sí** |
| `FIREBASE_FIRESTORE_DATABASE_ID` | ID opcional de BD Firestore (modo transitorio sin Neon) — `server.ts` | No (solo sin Neon) | No |
| `MAX_ROOMS` | Límite máximo de salas activas (default `500`) — `server/roomManager.ts` | No | No |
| `PG_POOL_MAX` | Tamaño máximo de pool `pg` (default `10`) — `server/persistence/neonDb.ts` | No | No |
| `MAX_WS_PAYLOAD_BYTES` | Límite de payload WS (default `8192`) — `config.ts` | No | No |
| `MAX_WS_CONNECTIONS` | Límite global WS (default `1000`) — `config.ts` | No | No |
| `MAX_WS_CONNECTIONS_PER_IP` | Límite WS por IP (default `20`) — `config.ts` | No | No |
| `WS_RATE_LIMIT_MAX_MESSAGES` | Mensajes por ventana WS (default `30`) — `config.ts` | No | No |
| `WS_RATE_LIMIT_WINDOW_MS` | Ventana rate limit WS (default `10000`) — `config.ts` | No | No |
| `WS_AUTH_TIMEOUT_MS` | Timeout de `AUTH_ROOM` (default `10000`) — `config.ts` | No | No |
| `WS_HEARTBEAT_INTERVAL_MS` | Intervalo `ws.ping()` (default `30000`) — `config.ts` | No | No |
| `ACTION_ID_MAX_ENTRIES` | Tope de `ActionIdLedger` (default `512`) — `config.ts` | No | No |
| `ACTION_ID_TTL_MS` | TTL de `ActionIdLedger` (default `3600000`) — `config.ts` | No | No |
| `GEMINI_API_KEY` | Legacy AI Studio (no requerida por runtime) | No | **Sí** |
