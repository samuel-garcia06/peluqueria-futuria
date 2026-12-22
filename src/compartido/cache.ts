// Etiquetas de la caché de la web pública. Cuando la administradora cambia algo, la Server
// Action llama a updateTag con la etiqueta y la web pública se actualiza al momento.
export const ETIQUETAS = {
  servicios: "servicios",
  horario: "horario",
} as const;
