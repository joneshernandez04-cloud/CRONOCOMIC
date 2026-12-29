# Fase 0 — Recuperación del Repositorio y Entorno Reproducible

**Fecha:** 2026-12-29  
**Repositorio oficial:** `https://github.com/joneshernandez04-cloud/CRONOCOMIC`  
**Rama de trabajo:** `hardening/phase-0-1` (desde `origin/main` commit `509255ea942d8cfde7f514e43358eac019405328`)  
**Clon limpio:** `C:\Users\jones\antigravity\CRONOCOMIC-work`  
**Directorio original preservado sin modificaciones:** `C:\Users\jones\antigravity\CRONOCOMIC`

## 1. Comparación SHA-256 (Local vs GitHub)
- **Archivos compartidos idénticos (EOL normalizado LF):** 392 / 393.
- **Única diferencia detectada:** `metadata.json` (solo formato pretty-printed vs minificado; contenido semántico idéntico).
- **Solo en local (5):** `.env` (no copiado por seguridad), `.vscode/launch.json`, `.vscode/settings.json`, `firebase.json`, `README.md`.
- **Solo en GitHub:** 0.
- **Catálogos preservados intactos:** Classic = 105 cartas, MANGA = 152 elementos activos.
- **Anime Tower:** No accedido ni modificado.

## 2. Unificación del Gestor de Paquetes (`npm`)
- **Node fijado:** `.node-version` = `22.23.5`.
- **`package.json`:** añadido `"packageManager": "npm@10.9.9"` y `"engines": { "node": ">=22.0.0 <23.0.0", "npm": ">=10.0.0 <11.0.0" }`.
- **Conflicto resuelto:** `vite@8.4.6` y `tsx@4.23.16` requerían `esbuild@^0.27.0 || ^0.28.0`; se actualizó `devDependencies.esbuild` de `^0.25.0` a `^0.28.0`.
- **`bun.lock` retirado como lockfile activo.** Registro de integridad previo:
  - SHA-256 `bun.lock`: `FF891182D5CA2045ED3742E52562BD0689AFDDF9FDFA3A6663D6254B34F5C1AB`
- **Lockfile oficial:** `package-lock.json` generado y verificado con `npm ci`.

## 3. Higiene del Repositorio
- `.gitignore` actualizado para ignorar `dist-server/`, `*service-account*.json`, `*firebase-adminsdk*.json`, `.env*` (excepto `.env.example`), `node_modules/` y `dist/`.
- `.env.example` actualizado sin secretos ni referencias obligatorias a AI Studio.
- Sin commits, push ni despliegues realizados en esta fase.

## 4. Advertencia de Motor Detectada
Los subpaquetes `@firebase/*` (vía `firebase@^13.5.1`) declaran `engines: { node: '>=24.12.0' }`. Funcionan en `Node v22.23.5` durante pruebas/build, pero se documenta como observación para evaluación futura (no se cambió de versión mayor automáticamente).
