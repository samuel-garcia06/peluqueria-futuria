import { Bowlby_One, Onest } from "next/font/google";
import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import { negocio } from "@/config/negocio";
import peluqueraYClienta from "../_fotos/peluquera-y-clienta.jpg";
import salonDeColor from "../_fotos/salon-de-color.jpg";
import { BALDOSAS, DibujoBaldosa } from "./baldosas";
import e from "./estilos.module.css";

const titular = Bowlby_One({ subsets: ["latin"], weight: "400", variable: "--d2-titular" });
const texto = Onest({ subsets: ["latin"], variable: "--d2-texto" });

type Estilo = CSSProperties & Record<`--${string}`, string | number>;

// Una foto partida en 3 × 2 baldosas, con sus juntas, para que forme parte del suelo.
function FotoEnBaldosas({
  foto,
  descripcion,
  className,
  retraso,
}: {
  foto: StaticImageData;
  descripcion: string;
  className?: string;
  retraso: number;
}) {
  const piezas = [0, 1, 2, 3, 4, 5].map((i) => ({ x: i % 3, y: Math.floor(i / 3) }));
  return (
    <div role="img" aria-label={descripcion} className={`${e.foto} ${className}`}>
      {piezas.map(({ x, y }) => (
        <div
          key={`${x}-${y}`}
          className={e.trozo}
          style={{ "--x": x, "--y": y, "--orden": retraso + x + y } as Estilo}
        >
          <div className={e.trozoImagen}>
            <Image src={foto} alt="" sizes="(min-width: 960px) 45vw, 75vw" placeholder="blur" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DireccionMosaico() {
  return (
    <div className={`${titular.variable} ${texto.variable} ${e.pagina}`}>
      <header className={e.cabecera}>
        <a href="/laboratorio/2" className={e.marca}>
          <span className={e.sello} aria-hidden="true">
            <DibujoBaldosa motivo="cuarto" fondo="rosa" figura="verde" />
          </span>
          {negocio.nombreCorto}
        </a>
        <a href="/entrar" className={e.cuenta}>
          Mi cuenta
        </a>
      </header>

      <main className={e.hero}>
        <div className={e.textos}>
          <h1 className={e.titular}>
            Pelo bonito y trato de vecina, en {negocio.direccion.barrio}.
          </h1>
          <p className={e.entradilla}>
            Corte, color y peinado en la calle de Sueca. Trae una foto, una idea o ninguna: lo
            hablamos con calma.
          </p>
          {/* EJEMPLO: en la Parte 5 el horario se leerá de la base de datos. */}
          <p className={e.horario}>De lunes a viernes, mañana y tarde.</p>
        </div>

        <div className={e.mosaico}>
          <FotoEnBaldosas
            foto={peluqueraYClienta}
            descripcion="Una peluquera y su clienta se ríen mientras le pone la capa"
            className={e.fotoPrincipal}
            retraso={2}
          />
          <FotoEnBaldosas
            foto={salonDeColor}
            descripcion="Interior de un salón con una pared azul y una alfombra de colores"
            className={e.fotoSecundaria}
            retraso={8}
          />
          <a href="/reservar" className={e.reservar}>
            Reservar cita
          </a>
          {BALDOSAS.map((b, i) => (
            <div
              key={i}
              className={`${e.pieza} ${i >= 8 ? e.soloAncho : ""}`}
              style={{ "--orden": i } as Estilo}
            >
              <DibujoBaldosa {...b} />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
