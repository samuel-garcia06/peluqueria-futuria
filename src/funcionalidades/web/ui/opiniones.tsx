// EJEMPLO: no son opiniones reales y la web lo dice. Sustituir por reseñas de clientas
// (con su permiso) antes de publicar; ver docs/PENDIENTE.md.
const OPINIONES = [
  {
    texto: "Cero prisas y ni un centímetro de más. Por fin un corte que crece bien.",
    detalle: "Corte",
  },
  {
    texto:
      "Llegué con una foto y muchas dudas. Me explicó qué iba a quedar bien con mi remolino y qué no, y acertó de pleno: por las mañanas me peino en dos minutos.",
    detalle: "Corte y peinado",
  },
  {
    texto:
      "Me cambié el color después de años y salí sin miedo: me lo enseñó todo antes de empezar.",
    detalle: "Color completo",
  },
];

// Un momento de calma: solo texto. La cita grande se va entintando al bajar por ella.
export function Opiniones() {
  const [principal, ...resto] = OPINIONES;
  return (
    <section id="opiniones" aria-labelledby="titulo-opiniones" className="py-seccion">
      <div className="mx-auto max-w-contenido px-margen">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
          <h2 id="titulo-opiniones" className="titular text-destacado text-tinta">
            Lo que nos cuentan
          </h2>
          <p className="flex max-w-[34rem] items-baseline gap-2.5 text-gris">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full border-2 border-gris"
            />
            <span>
              <strong className="font-semibold text-grafito">Textos de ejemplo.</strong> Aquí irán
              reseñas reales de clientas.
            </span>
          </p>
        </div>
        {principal ? (
          <figure className="m-0 mt-[clamp(2.5rem,6vw,6rem)]">
            <blockquote className="opinion-grande titular">
              <p>
                <span>«{principal.texto}»</span>
              </p>
            </blockquote>
            <figcaption className="mt-6 text-lg text-gris">
              Opinión de ejemplo, {principal.detalle.toLowerCase()}
            </figcaption>
          </figure>
        ) : null}
        <div className="mt-[clamp(3.5rem,8vw,8rem)] grid gap-10 sm:grid-cols-2 lg:ml-auto lg:max-w-[66%] lg:gap-16">
          {resto.map((o) => (
            <figure key={o.texto} className="m-0 grid content-start gap-3">
              <blockquote className="text-lg leading-relaxed text-pretty text-grafito xl:text-xl xl:leading-relaxed">
                <p>«{o.texto}»</p>
              </blockquote>
              <figcaption className="text-gris">
                Opinión de ejemplo, {o.detalle.toLowerCase()}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
