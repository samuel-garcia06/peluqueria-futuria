"use client";

import dynamic from "next/dynamic";
import Image, { type StaticImageData } from "next/image";
import { useRef, useState } from "react";
import { unir } from "@/compartido/ui/unir";

export type FotoGaleria = { foto: StaticImageData; alt: string };

// El visor (y Motion) solo se descargan cuando alguien abre una foto.
const Visor = dynamic(() => import("./visor"), { ssr: false });

// Composición asimétrica: en escritorio, dos filas de alturas distintas (7+5 y 3+4+5
// columnas); en móvil, dos columnas con piezas altas y anchas.
// `sizes` acompaña a cada pieza para que el navegador no descargue fotos más grandes de lo
// que ocupan (la primera va a todo el ancho en móvil; las demás, a media columna).
const DISPOSICION = [
  {
    clases: "col-span-2 row-span-2 lg:col-span-7 lg:row-span-1",
    sizes: "(min-width: 1024px) 50vw, 100vw",
  },
  { clases: "row-span-3 lg:col-span-5 lg:row-span-1", sizes: "(min-width: 1024px) 36vw, 50vw" },
  { clases: "row-span-3 lg:col-span-3 lg:row-span-1", sizes: "(min-width: 1024px) 22vw, 50vw" },
  { clases: "row-span-2 lg:col-span-4 lg:row-span-1", sizes: "(min-width: 1024px) 29vw, 50vw" },
  { clases: "row-span-2 lg:col-span-5 lg:row-span-1", sizes: "(min-width: 1024px) 36vw, 50vw" },
];

export function Galeria({ fotos }: { fotos: FotoGaleria[] }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);

  const cerrar = () => {
    const anterior = abierta;
    setAbierta(null);
    if (anterior !== null) botones.current[anterior]?.focus();
  };

  return (
    <>
      <ul className="grid auto-rows-[7.5rem] grid-cols-2 gap-2 sm:auto-rows-[11rem] sm:gap-3 lg:grid-cols-12 lg:grid-rows-[28rem_22rem]">
        {fotos.map((f, i) => (
          <li key={f.foto.src} className={unir("al-entrar", DISPOSICION[i]?.clases)}>
            <button
              type="button"
              ref={(el) => {
                botones.current[i] = el;
              }}
              onClick={() => setAbierta(i)}
              className="group relative block size-full cursor-zoom-in overflow-hidden rounded-control bg-humo focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-grafito"
            >
              <Image
                src={f.foto}
                alt=""
                fill
                placeholder="blur"
                sizes={DISPOSICION[i]?.sizes ?? "50vw"}
                className="object-cover grayscale transition-[filter,scale] duration-(--lenta) ease-salida group-hover:scale-[1.03] group-hover:grayscale-0 group-focus-visible:grayscale-0"
              />
              <span className="sr-only">Ampliar foto: {f.alt}</span>
            </button>
          </li>
        ))}
      </ul>
      {abierta !== null ? <Visor fotos={fotos} inicial={abierta} onCerrar={cerrar} /> : null}
    </>
  );
}
