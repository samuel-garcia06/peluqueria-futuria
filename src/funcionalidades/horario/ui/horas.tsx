/** «9:30–14:00 y 16:00–20:00» sin que un tramo se parta entre dos líneas. */
export function Horas({ texto }: { texto: string }) {
  const tramos = texto.split(" y ");
  return tramos.map((t, i) => (
    <span key={t}>
      <span className="whitespace-nowrap">{t}</span>
      {i < tramos.length - 1 ? " y " : null}
    </span>
  ));
}
