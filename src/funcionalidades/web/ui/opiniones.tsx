import { EncabezadoSeccion } from "./encabezado-seccion";

// EJEMPLO: no son opiniones reales y la web lo dice. Sustituir por reseñas de clientas
// (con su permiso) antes de publicar; ver docs/PENDIENTE.md.
const OPINIONES = [
  {
    texto:
      "Llegué con una foto y muchas dudas. Me explicó qué iba a quedar bien con mi remolino y qué no, y acertó de pleno: por las mañanas me peino en dos minutos.",
    detalle: "Corte y peinado",
  },
  {
    texto: "Cero prisas y ni un centímetro de más. Por fin un corte que crece bien.",
    detalle: "Corte",
  },
  {
    texto:
      "Me cambié el color después de años y salí sin miedo: me lo enseñó todo antes de empezar.",
    detalle: "Color completo",
  },
];

export function Opiniones() {
  const [principal, ...resto] = OPINIONES;
  return (
    <section id="opiniones" aria-labelledby="titulo-opiniones" className="bg-papel py-seccion">
      <div className="mx-auto grid max-w-contenido gap-12 px-margen">
        <EncabezadoSeccion id="titulo-opiniones" titulo="Lo que nos cuentan">
          <p>
            <strong className="font-semibold text-grafito">Textos de ejemplo.</strong> Aquí irán
            reseñas reales de clientas en cuanto las tengamos.
          </p>
        </EncabezadoSeccion>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          {principal ? (
            <figure className="al-entrar m-0 grid content-start gap-6 lg:col-span-7">
              <blockquote className="text-destacado font-semibold text-tinta lg:text-[2.15rem] lg:leading-[1.2]">
                <p>«{principal.texto}»</p>
              </blockquote>
              <figcaption className="text-gris">
                Opinión de ejemplo, {principal.detalle.toLowerCase()}
              </figcaption>
            </figure>
          ) : null}
          <div className="grid content-start gap-10 lg:col-span-5 lg:border-l lg:border-niebla lg:pl-16">
            {resto.map((o) => (
              <figure key={o.texto} className="al-entrar m-0 grid gap-4">
                <blockquote className="text-xl font-semibold text-tinta">
                  <p>«{o.texto}»</p>
                </blockquote>
                <figcaption className="text-gris">
                  Opinión de ejemplo, {o.detalle.toLowerCase()}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
