import { negocio } from "@/config/negocio";

// Traduce los errores de Supabase Auth a mensajes claros. Regla de seguridad: ningún mensaje
// revela si un email tiene cuenta. Por eso «ya registrado», «no existe» y «contraseña mal»
// acaban en el mismo texto, y la recuperación responde siempre lo mismo.

export type ErrorAuth = { code?: string; status?: number; message?: string } | null | undefined;
export type Formulario = "entrar" | "registro" | "recuperar" | "contrasena";

export const MENSAJES_AUTH = {
  credenciales: "El email o la contraseña no son correctos.",
  sinConfirmar:
    "Antes de entrar, confirma tu email con el enlace que te enviamos al crear la cuenta.",
  captcha: "No hemos podido comprobar que no eres un robot. Vuelve a intentarlo.",
  demasiados: "Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.",
  debil: "Esa contraseña es demasiado fácil de adivinar. Prueba con otra más larga.",
  igual: "La nueva contraseña tiene que ser distinta de la anterior.",
  enlace: "El enlace ha caducado o ya se usó. Pide uno nuevo.",
  conexion: "No hay conexión. Revisa tu internet y vuelve a intentarlo.",
  inesperado: `Algo ha fallado. Inténtalo de nuevo o llámanos al ${negocio.contacto.telefonoVisible}.`,
} as const;

/** Texto que ve la persona tras registrarse, exista o no ya una cuenta con ese email. */
export const AVISO_REVISA_CORREO =
  "Te hemos enviado un correo para confirmar tu cuenta. Abre el enlace y ya podrás reservar. Si ya tenías cuenta con ese email, inicia sesión.";

/** Texto tras pedir el cambio de contraseña, exista o no la cuenta. */
export const AVISO_RECUPERAR =
  "Si hay una cuenta con ese email, te llegará en unos minutos un enlace para elegir una contraseña nueva. Revisa también la carpeta de spam.";

/**
 * Mensaje para un error de Auth, o `null` cuando el resultado debe mostrarse como si todo
 * hubiera ido bien (para no delatar si el email existe).
 */
export function mensajeErrorAuth(error: ErrorAuth, formulario: Formulario): string | null {
  if (!error) return null;
  const codigo = error.code ?? "";

  if (codigo === "captcha_failed") return MENSAJES_AUTH.captcha;
  if (
    error.status === 429 ||
    ["over_request_rate_limit", "over_email_send_rate_limit"].includes(codigo)
  ) {
    return MENSAJES_AUTH.demasiados;
  }
  if (codigo === "weak_password") return MENSAJES_AUTH.debil;
  if (codigo === "same_password") return MENSAJES_AUTH.igual;
  if (error.status === 0 || error.message === "Failed to fetch") return MENSAJES_AUTH.conexion;

  if (formulario === "entrar") {
    if (codigo === "email_not_confirmed") return MENSAJES_AUTH.sinConfirmar;
    if (["invalid_credentials", "user_not_found", "user_banned"].includes(codigo)) {
      return MENSAJES_AUTH.credenciales;
    }
  }
  // Registro con un email ya usado, o recuperación de un email sin cuenta: se responde
  // exactamente igual que si hubiera ido bien.
  if (formulario === "registro" && ["user_already_exists", "email_exists"].includes(codigo)) {
    return null;
  }
  if (formulario === "recuperar" && ["user_not_found", "email_address_invalid"].includes(codigo)) {
    return null;
  }
  if (formulario === "contrasena" && codigo === "session_not_found") return MENSAJES_AUTH.enlace;
  return MENSAJES_AUTH.inesperado;
}
