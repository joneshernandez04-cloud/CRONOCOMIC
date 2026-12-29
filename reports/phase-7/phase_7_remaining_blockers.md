# Fase 7 — Pendientes Tras Cierre de Calidad

## Listo para pasar a Fase 8 (Rendimiento visual)
- Generación de derivados WebP/AVIF y tamaños adaptativos para los 102 JPG Clásico (64.68 MB), manteniendo los maestros originales intactos.
- Caché `immutable` con versionado para activos gráficos.
- División de código por vistas si se desea reducir el chunk principal de Vite (`1,072.55 kB` raw / `324.11 kB` gzip).

## Requiere acciones externas del usuario (Fase 9)
- Commit/push de la rama `hardening/phase-0-1` y PR a `main` en GitHub.
- Crear proyecto **Neon** independiente (`cronocomic-db`) y ejecutar `npm run migrate`.
- Crear servicio **Render** independiente (`cronocomic-web`) desde `render.yaml` y cargar variables secretas.
- Desplegar `firestore.rules` endurecidas al proyecto Firebase de CRONOCOMIC y autorizar el dominio de Render en Firebase Auth.
- Comprobar en entorno real el inicio de sesión con Google, health checks, WebSockets WSS y recuperación de partidas.
