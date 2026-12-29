# Fase 7 — Portabilidad de Pruebas (Cero Dependencias `.aistudio/`)

Se extrajeron exclusivamente los 7 manifiestos y archivos de hashes reales (~270 KB) necesarios desde la copia local original `.aistudio/artifacts/brain/1d9bc257-c4d3-43dd-b154-4230fa3498ac/` hacia `tests/fixtures/`, sin inventar metadatos ni hashes y sin copiar directorios staging pesados.

| Fixture en `tests/fixtures/` | Tamaño |
| --- | ---: |
| `classic_expansion_35/cronocomic_classic_expansion_35_manifest.json` | 119,029 B |
| `classic_expansion_remaining_25_staging/global_33/reports/manifest_classic_expansion_33_global.json` | 43,126 B |
| `manga_block1_expansion_15/reports/SHA256SUMS_15.txt` | 1,733 B |
| `manga_expansion_art_v1/reports/SHA256SUMS_28_ALL.txt` | 3,077 B |
| `manga_historical_expansion_12/reports/manifest_historical12.json` | 34,561 B |
| `manga_historical_expansion_12/reports/SHA256SUMS_12.txt` | 1,374 B |
| `manga_temporal_expansion_25/reports/manifest_temporal25.json` | 67,770 B |
| `manga_temporal_expansion_25/reports/SHA256SUMS_25.txt` | 2,868 B |

### Pruebas actualizadas
1. `tests/classicExpansion33Integration.test.ts` → lee `tests/fixtures`.
2. `tests/mangaCandidate152Visual.test.ts` → lee `tests/fixtures`.
3. `tests/mangaExpansion28.test.ts` → lee `tests/fixtures/manga_expansion_art_v1/reports/SHA256SUMS_28_ALL.txt`.
4. `tests/mangaHistoricalExpansion12.test.ts` → verifica los 12 WebP de producción (`public/assets/manga-historical-12/`) contra `tests/fixtures`.
5. `tests/mangaTemporalExpansion25.test.ts` → verifica los 25 WebP de producción (`public/assets/manga-temporal-25/`) contra `tests/fixtures`.
