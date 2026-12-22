import { z } from "zod";
import { esCodigoError, MENSAJES, type CodigoError } from "./mensajes";
import { registrarError } from "./registro";

// Formato único de respuesta de todas las operaciones del servidor.
export type Fallo = {
  ok: false;
  codigo: CodigoError;
  mensaje: string;
  // Errores por campo del formulario, cuando la entrada no pasa la validación.
  campos?: Partial<Record<string, string[]>>;
};

export type Resultado<T> = { ok: true; datos: T } | Fallo;

export const exito = <T>(datos: T): Resultado<T> => ({ ok: true, datos });

export const fallo = (codigo: CodigoError): Fallo => ({
  ok: false,
  codigo,
  mensaje: MENSAJES[codigo],
});

export function falloValidacion(error: z.ZodError): Fallo {
  const campos: Partial<Record<string, string[]>> = z.flattenError(error).fieldErrors;
  return { ...fallo("datos_no_validos"), campos };
}

type ErrorSupabase = { code?: string; message: string };

// Traduce un error de Supabase a un mensaje para el usuario. Lo inesperado se registra.
export function falloBaseDatos(operacion: string, error: ErrorSupabase): Fallo {
  if (esCodigoError(error.message)) return fallo(error.message);
  const conocidos: Record<string, CodigoError> = {
    "42501": "sin_permiso", // sin GRANT o bloqueado por RLS
    "23514": "datos_no_validos", // violación de CHECK
    "22P02": "datos_no_validos", // tipo de dato inválido
    "23P01": "franja_solapada", // restricción de exclusión (horarios)
    PGRST116: "no_encontrado", // .single() sin filas
  };
  const codigo = (error.code && conocidos[error.code]) || "error_inesperado";
  if (codigo === "error_inesperado") registrarError(operacion, error);
  return fallo(codigo);
}
