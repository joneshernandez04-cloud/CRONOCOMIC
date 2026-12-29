# CRONOCOMIC 4.0

Juego de cartas cronológico multijugador en español (ediciones **CRONOCOMIC Clásico** — 105 cartas — y **CRONOCOMIC MANGA** — 152 cartas activas) con motor autoritativo en Node.js/Express/WebSockets y frontend React/Vite.

## Requisitos
- Node.js `22.23.5` (ver `.node-version`)
- npm `10.9.9`

## Desarrollo local
```bash
npm ci
cp .env.example .env
npm run dev
```

## Compilación y producción (Render)
```bash
npm run build
npm start
```
- `dist/`: frontend estático compilado con Vite.
- `dist-server/server.js`: servidor Express + WebSocket compilado con esbuild.
- `GET /api/health`: estado del servicio y conexión a PostgreSQL (Neon).

## Migraciones Neon PostgreSQL
```bash
# Configura DATABASE_URL_UNPOOLED en tu entorno privado
npm run migrate
```

## Pruebas y calidad
```bash
npm run lint
npx eslint .
npm test
npm audit --audit-level=high
```

## Arquitectura independiente
- Repositorio, servicio de **Render** (`cronocomic-web`), base de datos **Neon PostgreSQL** y proyecto **Firebase Authentication** propios e independientes de cualquier otro proyecto.
- Nunca se deben versionar archivos `.env` ni credenciales de cuenta de servicio.
