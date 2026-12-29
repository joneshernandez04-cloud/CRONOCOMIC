# Fase 9 Preflight — Preparación de Neon PostgreSQL

| Componente | Estado | Verificación |
| --- | --- | --- |
| `db/migrations/0001_initial_schema.sql` | **READY** | Tablas `schema_migrations`, `users`, `matches`, `match_participants`, `active_rooms` con PK/FK, `CHECK` constraints, índices y `idempotency_key UNIQUE`. |
| `scripts/migrate.ts` | **READY** | Idempotente (registra versiones en `schema_migrations`), usa transacciones `BEGIN`/`COMMIT`/`ROLLBACK` y prioriza `DATABASE_URL_UNPOOLED`. |
| `server/persistence/neonDb.ts` | **READY** | `pg.Pool` con SSL `rejectUnauthorized: true` para hosts remotos (sin SSL solo en `localhost`/`127.0.0.1`), `max: 10`, timeout `5s` y `checkNeonHealth()` con timeout `1.5s`. |
| `server/persistence/neonStatsStore.ts` | **READY** | 100% consultas parametrizadas (`$1, $2, ...`), transacciones `BEGIN`/`COMMIT`/`ROLLBACK`, `ON CONFLICT (idempotency_key) DO NOTHING`, `release()` en `finally`. |
| `server/persistence/roomRepository.ts` | **READY** | Versionado optimista (`WHERE active_rooms.version <= EXCLUDED.version`) y `sessionTokenHash` SHA-256 (sin tokens en texto plano). |
| Cierre de conexiones (`SIGTERM`/`SIGINT`) | **READY** | `dbPool.end()` ejecutado en `gracefulShutdown`. |
| Rehidratación automática de salas desde Neon tras reinicio | **WARNING** | `RoomRepository` guarda snapshots y expira salas, pero `loadRoom()`/`rehydrate()` no está aún cableado al camino de `verifySession` en Fase 9. |
| Proyecto Neon real y migración aplicada | **BLOCKER** (externo) | Requiere crear `cronocomic-db` y ejecutar `npm run migrate` con `DATABASE_URL_UNPOOLED`. |
