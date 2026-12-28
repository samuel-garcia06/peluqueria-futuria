import Image, { type StaticImageData } from "next/image";
import { unir } from "@/compartido/ui/unir";

/**
 * Foto partida en dos por el corte de la marca, con el segundo trozo deslizado como en el
 * hero. Ocupa todo su contenedor, que debe tener `relative`; el sitio del corte se cambia con
 * --x1 y --x2 (src/app/estilos/secciones.css). La foto se pinta dos veces y se descarga una.
 */
export function FotoPartida({
  foto,
  alt,
  sizes,
  encuadre,
  color = false,
  urgente = false,
  className,
}: {
  foto: StaticImageData;
  alt: string;
  sizes: string;
  encuadre?: string;
  color?: boolean;
  /** Foto visible nada más cargar la página. */
  urgente?: boolean;
  className?: string;
}) {
  return (
    <div className={unir("partida", className)} data-color={color || undefined}>
      {["partida-a", "partida-b"].map((trozo, i) => (
        <div key={trozo} className={trozo}>
          <div>
            <Image
              src={foto}
              alt={i === 0 ? alt : ""}
              fill
              sizes={sizes}
              preload={urgente && i === 0}
              loading={urgente && i === 1 ? "eager" : undefined}
              style={{ objectPosition: encuadre }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
