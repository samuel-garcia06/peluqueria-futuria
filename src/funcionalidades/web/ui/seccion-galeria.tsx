import lavado from "@/compartido/fotos/lavado.jpg";
import melenaOndas from "@/compartido/fotos/melena-ondas.jpg";
import salonSillones from "@/compartido/fotos/salon-sillones.jpg";
import secadoCepillo from "@/compartido/fotos/secado-cepillo.jpg";
import tijeraYPeine from "@/compartido/fotos/tijera-y-peine.jpg";
import { EncabezadoSeccion } from "./encabezado-seccion";
import { Galeria, type FotoGaleria } from "./galeria";

// EJEMPLO: fotos de Unsplash hasta tener las del salón (ver docs/PENDIENTE.md).
const FOTOS: FotoGaleria[] = [
  { foto: lavado, alt: "Una peluquera lava el pelo a una clienta recostada en el lavacabezas" },
  {
    foto: tijeraYPeine,
    alt: "Un peluquero sujeta un mechón entre los dedos para cortarlo con tijera y peine",
  },
  { foto: melenaOndas, alt: "Melena larga con ondas y mechas rubias, vista de espaldas" },
  {
    foto: salonSillones,
    alt: "Sillones de peluquería frente a espejos redondos en una pared oscura",
  },
  { foto: secadoCepillo, alt: "Una estilista da forma a una melena con secador y cepillo redondo" },
];

export function SeccionGaleria() {
  return (
    <section id="galeria" aria-labelledby="titulo-galeria" className="py-seccion">
      <div className="mx-auto grid max-w-contenido gap-12 px-margen">
        <EncabezadoSeccion id="titulo-galeria" titulo="Manos a la obra">
          <p>Un vistazo al día a día del salón. Pulsa una foto para verla en grande y a color.</p>
        </EncabezadoSeccion>
        <Galeria fotos={FOTOS} />
      </div>
    </section>
  );
}
