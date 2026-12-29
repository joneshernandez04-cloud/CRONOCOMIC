# Fase 7 — Integridad de Finales de Línea (CRLF/LF)

- Se creó `tests/helpers/canonicalHash.ts`:
  - `sha256CanonicalTextString()` y `sha256CanonicalText()`: normalizan `\r\n` → `\n` antes de hashear archivos de texto (`.ts`, `.svg`, `.json`, `.txt`), sin alterar espacios, comentarios ni contenido lógico.
  - `sha256ExactBytes()`: SHA-256 exacto byte a byte para binarios (`.jpg`, `.webp`, `.png`).
- Actualizadas las pruebas:
  - `tests/mangaDisplayTitles.test.ts` (además se retiró la aserción congelada de `server/engine/gameEngine.ts` que cambió legítimamente en Fase 1 por seguridad P0).
  - `tests/mangaVisualIntegration.test.ts`
  - `tests/mangaCandidate152Visual.test.ts`
  - `tests/mangaExpansion28.test.ts`
  - `tests/mangaExpansionBlock1_18.test.ts`
  - `tests/mangaHistoricalExpansion12.test.ts`
  - `tests/mangaTemporalExpansion25.test.ts`
- Prueba unitaria añadida en `tests/phase2to6.test.ts` confirmando que LF y CRLF producen el mismo hash canónico.
- `.gitattributes` mantiene `* text=auto eol=lf` y reglas `binary` para imágenes y fuentes.
