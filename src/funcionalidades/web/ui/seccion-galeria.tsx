import lavado from "@/compartido/fotos/lavado.jpg";
import melenaOndas from "@/compartido/fotos/melena-ondas.jpg";
import perfilBarba from "@/compartido/fotos/perfil-barba.jpg";
import puntasTijera from "@/compartido/fotos/puntas-tijera.jpg";
import secadoRedondo from "@/compartido/fotos/secado-redondo.jpg";
import { Galeria, type FotoGaleria } from "./galeria";

// EJEMPLO: fotos de banco hasta tener las del salón (ver docs/PENDIENTE.md). El orden decide
// el sitio de cada una en src/app/estilos/galeria.css.
const FOTOS: FotoGaleria[] = [
  {
    foto: perfilBarba,
    alt: "Hombre de perfil con el pelo peinado hacia atrás y barba larga",
    sizes: "(min-width: 48rem) 42vw, 80vw",
    encuadre: "50% 30%",
  },
  {
    foto: lavado,
    alt: "Una peluquera lava el pelo a una clienta recostada en el lavacabezas",
    sizes: "(min-width: 48rem) 53vw, 88vw",
  },
  {
    foto: melenaOndas,
    alt: "Melena larga con ondas y mechas rubias, vista de espaldas",
    sizes: "(min-width: 48rem) 23vw, 59vw",
  },
  {
    foto: puntasTijera,
    alt: "Unas manos igualan las puntas de una melena con tijera y peine",
    sizes: "(min-width: 48rem) 33vw, 71vw", // recorte vertical de una foto apaisada
    encuadre: "46% 50%",
  },
  {
    foto: secadoRedondo,
    alt: "Un estilista seca un mechón largo con cepillo redondo y secador",
    sizes: "(min-width: 48rem) 25vw, 68vw",
  },
];

export function SeccionGaleria() {
  return (
    <section id="galeria" aria-labelledby="titulo-galeria" className="galeria">
      <h2 id="titulo-galeria" className="galeria-titulo titular">
        Manos <span className="block">a la obra</span>
      </h2>
      <Galeria fotos={FOTOS} />
      <p className="galeria-nota">
        El día a día del salón. Pulsa una foto para verla en grande y a color.
      </p>
    </section>
  );
}
