# Fase 9 Final Preflight — Compatibilidad Node.js `22.23.5` / Firebase

**Estado:** **WARNING (resuelto con auditoría explícita; seguro en Node `22.23.5`)**

## Hallazgo exacto en `package-lock.json`
- **`firebase-admin@14.7.0`** (SDK de **servidor** ejecutado en Node/Render) y todas sus dependencias (`gaxios@8.4.0`, `gcp-metadata@9.3.0`, `google-auth-library@11.4.1`, `google-logging-utils@2.4.0`) declaran **`node: >=22`** → **100% compatible con Node `22.23.5`**.
- Los **18 paquetes que emiten `EBADENGINE` (`node >=24.12.0`)** son exclusivamente subpaquetes **transitivos del SDK cliente de navegador** `firebase@^13.5.1` (`@firebase/ai`, `@firebase/app`, `@firebase/auth`, `@firebase/firestore`, `@firebase/storage`, `@firebase/util`, `@firebase/component`, etc.), que Vite compila para el **navegador** y no corren en el runtime de Node en Render.

## Decisión explícita
- **Mantener Node `22.23.5`** (`.node-version`) porque:
  1. `firebase-admin` y el servidor son 100% compatibles con Node 22.
  2. `npm ci`, `tsc --noEmit`, `eslint`, **81/81 tests**, `vite build`, `esbuild`, smoke test de producción y `npm audit` pasan limpiamente en Node `22.23.5`.
  3. Evita un salto de versión mayor innecesario justo antes de conectar producción.
- **Vía futura opcional (si se desean 0 warnings `EBADENGINE`):** alinear `firebase` cliente a `^12.x` o planificar migración a Node 24 LTS en un PR dedicado.
