import { z } from "zod";
import { telefono, texto } from "@/compartido/validacion";

export const esquemaPerfil = z.object({
  nombre: texto(1, 80, "tu nombre"),
  telefono,
});

export type EntradaPerfil = z.input<typeof esquemaPerfil>;
