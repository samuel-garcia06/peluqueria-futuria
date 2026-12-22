/** Junta clases CSS ignorando las vacías: unir("a", cond && "b") → "a b" o "a". */
export const unir = (...clases: (string | false | null | undefined)[]) =>
  clases.filter(Boolean).join(" ");
