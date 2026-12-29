# Auditoría de Dependencias — Fase 0 y Fase 1

## Dependencias añadidas (todas de servidor / seguridad)
| Paquete | Motivo |
| --- | --- |
| `firebase-admin` | Verificación real de ID tokens Firebase (`SEC-001`) y escritura transaccional server-side de estadísticas/historial (`SEC-003`). |
| `helmet` | Cabeceras de seguridad HTTP y CSP (`SEC-005`). |
| `express-rate-limit` | Limitación de peticiones REST y respuestas `429` (`SEC-005`). |
| `zod` | Validación estricta de esquemas REST y WebSocket (`SEC-007`). |

## Dependencia actualizada
| Paquete | Antes | Después | Motivo |
| --- | --- | --- | --- |
| `esbuild` (devDependency) | `^0.25.0` | `^0.28.0` | Resolver conflicto de peer dependency con `vite@8.4.6` y alinear con `tsx@4.23.16`. |

## Resultado `npm audit --audit-level=high`
- **Línea base (antes de Fase 1):** `found 0 vulnerabilities`.
- **Después de instalar paquetes de Fase 1 (`npm ci` + `npm audit --audit-level=high`):** `found 0 vulnerabilities` (`NPM_CI_EXIT=0`, `AUDIT_EXIT=0`, `added 460 packages`).

## Reproducibilidad
- Lockfile oficial: `package-lock.json` (`npm 10.9.9`).
- `bun.lock` retirado del root (SHA-256 registrado: `FF891182D5CA2045ED3742E52562BD0689AFDDF9FDFA3A6663D6254B34F5C1AB`).
- `.node-version`: `22.23.5`.
