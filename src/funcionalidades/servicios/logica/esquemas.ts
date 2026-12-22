import { z } from "zod";
import { idNumerico, texto } from "@/compartido/validacion";

const camposServicio = z.object({
  nombre: texto(1, 80, "el nombre"),
  descripcion: texto(0, 500, "la descripción"),
  categoria: texto(1, 40, "la categoría"),
  precioCentimos: z.coerce
    .number({ error: "Escribe un precio." })
    .int("El precio debe ir en céntimos enteros.")
    .min(0, "El precio no puede ser negativo.")
    .max(1_000_000, "Precio demasiado alto."),
  duracionMinutos: z.coerce
    .number({ error: "Escribe la duración." })
    .int("La duración debe ser un número entero de minutos.")
    .min(5, "Mínimo 5 minutos.")
    .max(600, "Máximo 10 horas.")
    .multipleOf(5, "La duración debe ir de 5 en 5 minutos."),
  orden: z.coerce.number().int().min(0).max(100_000),
  activo: z.boolean(),
});

// Al crear se rellenan los opcionales. Al editar NO: un valor por defecto pisaría lo que ya
// hay (cambiar solo el nombre reiniciaría el orden y reactivaría el servicio).
export const esquemaServicio = camposServicio.extend({
  descripcion: camposServicio.shape.descripcion.default(""),
  orden: camposServicio.shape.orden.default(0),
  activo: camposServicio.shape.activo.default(true),
});

export const esquemaActualizacionServicio = camposServicio
  .partial()
  .extend({ id: idNumerico })
  .refine((datos) => Object.keys(datos).length > 1, "No hay nada que cambiar.");

export const esquemaActivacionServicio = z.object({ id: idNumerico, activo: z.boolean() });

export const esquemaOrdenServicios = z.object({
  ids: z
    .array(idNumerico)
    .min(1)
    .max(200)
    .refine((ids) => new Set(ids).size === ids.length, "Hay servicios repetidos."),
});

export type EntradaServicio = z.input<typeof esquemaServicio>;
export type EntradaActualizacionServicio = z.input<typeof esquemaActualizacionServicio>;
