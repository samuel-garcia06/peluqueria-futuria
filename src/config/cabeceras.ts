// Cabeceras de seguridad de todas las respuestas. Las aplica next.config.ts.

const TURNSTILE = "https://challenges.cloudflare.com";

type Opciones = { sitio: string; supabase: string; desarrollo?: boolean };

// Política de contenido (CSP): qué puede cargar y ejecutar el navegador en esta web.
// Excepciones, explicadas en docs/SEGURIDAD.md:
//  - script-src 'unsafe-inline': Next.js incrusta scripts en páginas preparadas de antemano. La
//    alternativa (un código distinto por visita) es incompatible con esas páginas.
//  - style-src-attr 'unsafe-inline': next/image pone atributos style en las fotos.
export function politicaContenido({ sitio, supabase, desarrollo = false }: Opciones) {
  const directivas = [
    "default-src 'self'",
    // En desarrollo React usa eval para depurar; en producción no hace falta.
    `script-src 'self' 'unsafe-inline' ${TURNSTILE}${desarrollo ? " 'unsafe-eval'" : ""}`,
    "script-src-attr 'none'",
    `style-src 'self'${desarrollo ? " 'unsafe-inline'" : ""}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${new URL(supabase).origin}${desarrollo ? " ws:" : ""}`,
    `frame-src ${TURNSTILE}`,
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (sitio.startsWith("https://")) directivas.push("upgrade-insecure-requests");
  return directivas.join("; ");
}

export function cabecerasSeguridad(opciones: Opciones) {
  const cabeceras = [
    { key: "Content-Security-Policy", value: politicaContenido(opciones) },
    { key: "X-Frame-Options", value: "DENY" }, // navegadores antiguos sin frame-ancestors
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
  // Solo con https: obliga al navegador a no volver a usar http en esta web durante dos años.
  if (opciones.sitio.startsWith("https://")) {
    cabeceras.push({ key: "Strict-Transport-Security", value: "max-age=63072000" });
  }
  return cabeceras;
}
