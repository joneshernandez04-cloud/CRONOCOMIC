# Fase 9 Preflight — Preparación de Render (`cronocomic-web`)

| Componente | Estado | Verificación |
| --- | --- | --- |
| `render.yaml` | **READY** | Servicio independiente `cronocomic-web`, `runtime: node`, `plan: starter`, **`numInstances: 1`**, `healthCheckPath: /api/health`, `autoDeploy: true`. |
| `.node-version` & `engines` | **READY** | Node `22.23.5`, `npm@10.9.9`, `package-lock.json` verificado con `npm ci`. |
| Build & Start commands | **READY** | `build`: `vite build && npm run build:server` (`dist/` + `dist-server/server.js` `447.9 kB`). `start`: `node dist-server/server.js`. |
| Puerto dinámico y binding | **READY** | `process.env.PORT` y `0.0.0.0`. |
| `/api/health` | **READY** | Devuelve `{ ok: true, activeRooms, db: 'not_configured'|'ok'|'degraded' }`. |
| `trust proxy` | **READY** | `1` en producción (`NODE_ENV=production`), `false` en dev. |
| `helmet`, CSP, `rateLimit`, `compression` | **READY** | Activos y verificados. |
| MIME types `.avif` / `.webp` | **READY** (corregido!) | **Hallazgo real corregido en este preflight:** Express 4 devolvía `application/octet-stream` para `.avif`; se fijó explícitamente `Content-Type: image/avif` y `image/webp` en `server.ts`. |
| `SIGTERM`/`SIGINT` | **READY** | Cierra WS con `1012 Service restarting`, detiene cleanup timer y cierra `dbPool`. |
| Escala multi-instancia | **WARNING** | Bloqueado a `numInstances: 1` hasta añadir coordinación distribuida (pub/sub + lock compartido). |
| Advertencia `EBADENGINE` de `@firebase/*` | **WARNING** | `@firebase/*` declara `node >=24.12.0`; funciona correctamente en `22.23.5`, monitorear en futuros upgrades. |
| Servicio Render real y secretos | **BLOCKER** (externo) | Pendiente crear `cronocomic-web` en Render y cargar variables secretas (`sync: false`). |
