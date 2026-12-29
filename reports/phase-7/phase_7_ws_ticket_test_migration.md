# Fase 7 — Migración de Pruebas al Contrato `wsTicket`

- Se creó el helper reutilizable `tests/helpers/wsTicketHelper.ts` (`sendAuthRoomWithTicket`, `fetchWsTicket`).
- Se migraron `tests/mangaEdition.test.ts` y `tests/mangaExpansion28.test.ts` (junto a `tests/multiplayerSync.test.ts` y `tests/p1Fixes.test.ts` ya migrados en Fase 1) para usar exclusivamente `wsTicket` breve de un solo uso.
- **Producción NO fue modificada** para aceptar el protocolo antiguo ni `AUTH_ROOM` con `sessionToken`.
- En `tests/mangaEdition.test.ts`, la aserción de edición inválida ahora valida el código `INVALID_PAYLOAD` devuelto por Zod `.strict()`.
