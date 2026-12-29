# Bloqueadores y Pendientes Tras Fase 0–1

## Requieren credenciales externas (no introducidas en el repositorio)
- `FIREBASE_SERVICE_ACCOUNT_JSON` (solo en entorno privado de servidor / Render) para activar `verifyIdToken` real y `FirestoreAdminStatsStore` en staging/producción.
- `ALLOWED_ORIGINS` y `APP_URL` reales del dominio de Render en producción.
- Despliegue manual/CI de `firestore.rules` endurecidas al proyecto Firebase de CRONOCOMIC.

## Quedan para Fase 2–6 (fuera del alcance de Fase 0–1)
1. **Fase 2 — Neon PostgreSQL:** crear proyecto `cronocomic-db`, añadir `pg` + migraciones, sustituir `FirestoreAdminStatsStore` por `NeonStatsStore` y añadir `/api/me/*`.
2. **Fase 3 — Persistencia de salas:** persistir/rehidratar `active_rooms` en Neon, añadir `MAX_ROOMS` y TTLs, dejar de clonar `deckTemplate` completo por sala.
3. **Fase 4 — Render:** compilar `server.ts` a `dist-server/server.js` con `esbuild`, añadir `render.yaml`, actualizar `README.md`, mover herramientas de dev/build a `devDependencies`.
4. **Fase 5 — Tests & CI:** extraer fixtures de los 5 tests dependientes de `.aistudio/`, normalizar `.gitattributes` (LF) para evitar falsos fallos SHA-256 en Windows, actualizar `tests/mangaEdition.test.ts` y `tests/mangaExpansion28.test.ts` al flujo `wsTicket`, crear `.github/workflows/ci.yml`.
5. **Fase 6 — Rendimiento:** variantes WebP/AVIF para los 102 JPG Clásico (64.68 MB), revisar `eager={!isOpponent}` en `ComicCard.tsx`, limpiar `public/assets/aistudio/` (4.48 MB), añadir compresión HTTP y cache immutable.
