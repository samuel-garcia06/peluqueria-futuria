// Etiquetas de la caché de la web pública. Cuando la administradora cambia algo, la Server
// Action llama a updateTag con la etiqueta y la web pública se actualiza al momento.
export const ETIQUETAS = {
  servicios: "servicios",
  horario: "horario",
} as const;

/**
 * Red de seguridad: aunque nadie toque nada, la lista se rehace a los 5 minutos. Si dos cambios
 * coinciden en el mismo instante, Next.js puede guardar la copia anterior y, sin esto, la web
 * seguiría enseñándola hasta el siguiente cambio.
 */
export const CADA_POCO = { stale: 300, revalidate: 300, expire: 86_400 };
