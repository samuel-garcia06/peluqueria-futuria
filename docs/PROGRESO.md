# Progreso

Se actualiza en cada parada. Estados: ⬜ sin empezar · 🔄 en curso · ⏸️ terminada, esperando «seguimos» · ✅ cerrada.

| Parte | Tema | Estado |
|---|---|---|
| 0 | Contexto y CLAUDE.md | ⏸️ esperando «seguimos» |
| 1 | Base del proyecto | ⬜ |
| 2 | Base de datos y permisos | ⬜ |
| 3 | Backend y API | ⬜ |
| 4 | Dirección de diseño (elige el usuario) | ⬜ |
| 5 | Sistema visual y web pública | ⬜ |
| 6 | Cuentas y reserva de citas | ⬜ |
| 7 | Panel de administración | ⬜ |
| 8 | Revisión de seguridad completa | ⬜ |
| 9 | Despliegue en Vercel | ⬜ |

## Parte 0 — 2026-12-22

Hecho: docs/ENCARGO.md (copia literal), docs/PROGRESO.md, docs/PENDIENTE.md, CLAUDE.md,
.gitignore, repositorio Git iniciado y primer commit.

Entorno comprobado: Node v26.13.0 (Next.js 16.5.3 pide ≥ 20.9.0), npm 11.20.0, pnpm disponible,
Git 2.43.0, Docker 29.8.0 funcionando. CLI de Supabase no instalada (se usará `npx supabase`
como dependencia de desarrollo en la Parte 2).

Skills y plugins: ver «Herramientas» abajo. Plugins `frontend-design` y `playwright` instalados por el
usuario en este proyecto.

## Decisiones

- Datos del negocio vacíos → ejemplo «Remolino Peluquería», Ruzafa (Valencia). Todo en docs/PENDIENTE.md.
- Gestor de paquetes: npm (viene con Node; uno solo para no liar).
- Duraciones de servicio en múltiplos de 15 min para encajar con la rejilla de reservas.
- Proyecto con fines educativos: no se tienen en cuenta planes de pago ni uso comercial
  (Vercel Hobby y Supabase gratuito valen).
- No se usa el correo de serie de Supabase. Propuesta (se decide en la Parte 6): en desarrollo,
  Supabase local con Docker, que atrapa los correos en un buzón local sin enviarlos; para la
  versión desplegada, un SMTP propio.

## Herramientas previstas

- Diseño UI/UX: plugin frontend-design, ecc:frontend-design-direction,
  ecc:make-interfaces-feel-better, ecc:motion-foundations / motion-patterns, ecc:design-system,
  design:design-critique, ecc:accessibility y design:accessibility-review.
- Navegador: Playwright como dependencia del proyecto (pruebas e2e), MCP chrome-devtools
  (capturas por tamaño y Lighthouse, ya conectado), plugin playwright para
  explorar páginas a mano. ecc:e2e-testing y ecc:browser-qa como guía.
- Seguridad: /security-review, ecc:security-review, ecc:security-bounty-hunter, agentes
  ecc:security-reviewer y ecc:database-reviewer, ecc:postgres-patterns.
- Documentación oficial: búsqueda web y lectura de las páginas de Next.js, Supabase, Tailwind y Vercel.

## Riesgos abiertos (ver respuesta de la Parte 0)

- Diseño condicionado por datos de ejemplo hasta tener nombre, barrio, estilo y fotos reales.
- Sin correo de Supabase: confirmación de email y recuperación de contraseña necesitan otra vía
  de envío (ver decisiones). Hay que elegirla antes de cerrar la Parte 6.
- Pruebas de permisos contra el proyecto remoto dejan datos; propuesta: además, Supabase local con Docker.
