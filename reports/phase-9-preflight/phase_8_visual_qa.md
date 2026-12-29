# Fase 8 — QA Visual Final en Navegador Real

**Entorno:** `http://127.0.0.1:3458/` (servidor compilado `dist-server/server.js`, `NODE_ENV=production`).  
**Escenario probado:** partida real multijugador de 2 jugadores (sala `AACGCT`, edición **CRONOCOMIC Clásico**).

## Resultados visuales
- **Cartas visibles inspeccionadas (9/9):** 4 mano rival (`65.6×49.0px`), 1 timeline (`106.0×79.2px`), 4 mano propia (`97.8×73.0px`).
- **Calidad visual:** contornos nítidos Ligne Claire, colores planos/saturados preservados, relación de aspecto `4:3` sin recorte ni deformación, tipografía legible, cero imágenes rotas y cero saltos de layout.
- **Errores de consola / CSP:** **0** errores en consola y **0** bloqueos de CSP en fuentes, scripts, estilos, SVGs o imágenes.
- **Nota de cobertura:** se inspeccionó visualmente en navegador una partida viva (9 cartas) además de la validación automatizada 102/102 de decodificación, relación de aspecto, no ampliación y SHA-256 en `tests/phase8ImageOptimization.test.ts`.
