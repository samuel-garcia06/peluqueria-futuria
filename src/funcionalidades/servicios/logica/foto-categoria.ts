// La categoría la escribe la peluquera a mano en el panel, así que la foto se busca por
// palabras y no por el nombre exacto. Sin coincidencia, la web pone el símbolo de la marca.
const PALABRAS = {
  color: ["color", "mecha", "balayage", "tinte", "rubio"],
  peinado: ["peinad", "recogid", "novia", "evento", "secado"],
  tratamiento: ["tratamiento", "hidrata", "keratina", "alisado", "cuidado"],
  corte: ["corte", "barba", "flequillo", "infantil"],
} as const;

export type FotoCategoria = keyof typeof PALABRAS;

const sinTildes = (texto: string) => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function fotoDeCategoria(categoria: string): FotoCategoria | null {
  const nombre = sinTildes(categoria);
  const claves = Object.keys(PALABRAS) as FotoCategoria[];
  return claves.find((clave) => PALABRAS[clave].some((p) => nombre.includes(p))) ?? null;
}
