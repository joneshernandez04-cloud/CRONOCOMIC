# Fase 8 — Validación Real de Red y Navegador

**Bug real detectado y corregido durante este preflight:**
- **Causa:** Express 4 devolvía `Content-Type: application/octet-stream` para archivos `.avif`.
- **Fix:** `server.ts` ahora fija explícitamente `Content-Type: image/avif` para `.avif` y `image/webp` para `.webp` dentro de `mountProductionStaticAssets()`.
- **Verificación posterior:** `GET /assets/classic-optimized/apolo_11-320w-199707d4.avif` → `200 OK`, `Content-Type: image/avif`, `Cache-Control: public, max-age=31536000, immutable`, `12,411 B`.

## Medición real en navegador (sala `AACGCT`, 9 cartas Classic)
- **Formato y ancho seleccionados por el navegador:** **`image/avif` a `320w`** para las **9/9** cartas visibles.
- **Descargas duplicadas:** **0** (`0` `.webp` y `0` `.jpg` descargados como fallback o duplicado).
- **Compresión HTTP extra sobre AVIF:** ninguna (como corresponde a formatos ya comprimidos).
- **Peticiones de red:** `19/19` con `200 OK`.

| Carta | Ubicación | Tamaño real (`content-length`) |
| --- | --- | ---: |
| `aparicion_agricultura-320w-97c7fc14.avif` | Mano rival | `10,760 B` |
| `geoglifos_nasca-320w-a6bf3600.avif` | Mano rival | `7,078 B` |
| `llegada_america-320w-03c7e4fe.avif` | Mano rival | `10,467 B` |
| `sputnik_1-320w-7eb2e618.avif` | Mano rival | `10,827 B` |
| `cesar_cruza_rubicon-320w-3774e32d.avif` | Timeline | `11,705 B` |
| `bicicleta_draisine-320w-75465ad7.avif` | Mano propia | `9,240 B` |
| `croissant_paris-320w-ee074f15.avif` | Mano propia | `9,088 B` |
| `gioconda-320w-9b949a60.avif` | Mano propia | `11,957 B` |
| `telefono_bell-320w-da9b3868.avif` | Mano propia | `5,964 B` |
| **Total 9 cartas en mesa** | — | **`87,086 B` (`85.0 KB`)** |
| **Total mano propia (4 cartas)** | — | **`35,249 B` (`34.4 KB`)** |

*Comparativa real:* antes (JPG maestros ~649 KB/carta): `~5.84 MB` para 9 cartas. Ahora (AVIF `320w`): **`85.0 KB`** (**-98.5%** real medido).
