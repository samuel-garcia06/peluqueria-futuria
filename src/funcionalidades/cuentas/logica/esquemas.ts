import { z } from "zod";
import { telefono, texto } from "@/compartido/validacion";

export const esquemaPerfil = z.object({
  nombre: texto(1, 80, "tu nombre"),
  telefono,
});

export type EntradaPerfil = z.input<typeof esquemaPerfil>;

// Los formularios de cuenta se validan en el navegador con estos esquemas antes de llamar a
// Supabase Auth, que vuelve a aplicar sus propias reglas (longitud mínima, formato…).

const email = z.email({ error: "Escribe un email válido." }).trim().toLowerCase().max(254);

// 10 como mínimo (lo exige Supabase) y 72 como máximo (más allá no se tiene en cuenta).
export const contrasena = z
  .string({ error: "Escribe una contraseña." })
  .min(10, "La contraseña debe tener al menos 10 caracteres.")
  .max(72, "La contraseña puede tener como mucho 72 caracteres.")
  .refine(
    (valor) => !/^(\d+|(.)\2+)$/.test(valor),
    "Es demasiado fácil de adivinar. Usa una frase.",
  );

export const esquemaEntrar = z.object({
  email,
  contrasena: z.string().min(1, "Escribe tu contraseña."),
});

export const esquemaRegistro = esquemaPerfil.extend({ email, contrasena });

export const esquemaRecuperar = z.object({ email });

export const esquemaNuevaContrasena = z
  .object({ contrasena, repetir: z.string() })
  .refine(({ contrasena, repetir }) => contrasena === repetir, {
    path: ["repetir"],
    message: "Las dos contraseñas no coinciden.",
  });
