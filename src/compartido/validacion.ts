import { z } from "zod";

// Piezas de validación comunes. Repiten las reglas de la base de datos para dar mensajes
// claros; la base de datos sigue siendo quien manda.

// Caracteres de control, invisibles o que cambian la dirección del texto: permitirían un
// nombre «en blanco» o que en el panel se leyera otra cosa.
const NO_VISIBLES = /[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/;

export const texto = (min: number, max: number, campo: string) =>
  z
    .string({ error: `Escribe ${campo}.` })
    .trim()
    .min(min, min <= 1 ? `Escribe ${campo}.` : `${campo} es demasiado corto.`)
    .max(max, `Máximo ${max} caracteres.`)
    .refine((valor) => !NO_VISIBLES.test(valor), "Contiene caracteres no válidos.");

// Acepta "600 11 22 33", "+34 600-112-233"… y lo guarda solo con dígitos (y + delante).
export const telefono = z
  .string({ error: "Escribe un teléfono." })
  .transform((valor) => valor.replace(/[\s().-]/g, ""))
  .pipe(z.string().regex(/^\+?[0-9]{9,15}$/, "Escribe un teléfono válido (al menos 9 cifras)."));

export const idNumerico = z.coerce
  .number({ error: "Identificador no válido." })
  .int("Identificador no válido.")
  .positive("Identificador no válido.")
  .max(Number.MAX_SAFE_INTEGER, "Identificador no válido.");

export const idUuid = z.uuid({ error: "Identificador no válido." });

// Fecha y hora con zona (p. ej. 2027-01-12T10:30:00+01:00 o …Z): sin zona sería ambiguo.
export const fechaHora = z.iso.datetime({ offset: true, error: "Fecha y hora no válidas." });

export const fecha = z.iso.date({ error: "Fecha no válida." });

export const horaDelDia = z
  .string()
  .regex(/^([01][0-9]|2[0-3]):[0-5][0-9]$/, "Hora no válida (formato HH:MM).");
