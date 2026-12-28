"use client";

import Image, { getImageProps, type StaticImageData } from "next/image";
import { useRef, useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import type { PropsVisor } from "./visor";

export type FotoGaleria = {
  foto: StaticImageData;
  alt: string;
  /** Ancho que ocupa en pantalla, para no descargar más de lo necesario. */
  sizes: string;
  /** Punto de la foto que no debe salirse del recorte. */
  encuadre?: string;
};

/** Mismos tamaños en la precarga y en el visor: si difieren, la foto se descarga dos veces. */
export const SIZES_VISOR = "100vw";
const NOMBRE = "foto-galeria";
const ESPERA_MAXIMA = 350;

const cargarVisor = () => import("./visor").then((m) => m.default);

// Deja la foto grande descargada antes de abrir, para que la miniatura crezca ya nítida. Si
// tarda, se abre igual con la versión borrosa de mientras.
function precargar({ foto }: FotoGaleria) {
  const { props } = getImageProps({ src: foto, alt: "", sizes: SIZES_VISOR });
  const imagen = new window.Image();
  imagen.sizes = SIZES_VISOR;
  imagen.srcset = props.srcSet ?? "";
  imagen.src = props.src;
  const espera = new Promise((listo) => setTimeout(listo, ESPERA_MAXIMA));
  return Promise.race([imagen.decode().catch(() => undefined), espera]);
}

/** Aplica el cambio dentro de una transición del navegador; sin soporte, el cambio directo. */
function conTransicion(cambio: () => void) {
  const quieta = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || quieta) {
    cambio();
    return null;
  }
  return document.startViewTransition(cambio);
}

// La posición de cada pieza está en src/app/estilos/galeria.css. El visor (y Motion) solo se
// descargan cuando alguien se acerca a una foto.
export function Galeria({ fotos }: { fotos: FotoGaleria[] }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const [Visor, setVisor] = useState<ComponentType<PropsVisor> | null>(null);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const abriendo = useRef(false);

  const nombrar = (i: number, nombre: string) => {
    const boton = botones.current[i];
    if (boton) boton.style.viewTransitionName = nombre;
  };

  async function abrir(i: number) {
    if (abriendo.current) return;
    abriendo.current = true;
    try {
      const [componente] = await Promise.all([cargarVisor(), precargar(fotos[i]!)]);
      nombrar(i, NOMBRE);
      conTransicion(() => {
        nombrar(i, "");
        flushSync(() => {
          setVisor(() => componente);
          setAbierta(i);
        });
      });
    } finally {
      abriendo.current = false;
    }
  }

  // Si al cerrar se ve la misma foto que se abrió, vuelve a su sitio; si no, solo se funde.
  function cerrar(ultima: number) {
    const inicial = abierta;
    if (inicial === null) return;
    const transicion = conTransicion(() => {
      flushSync(() => setAbierta(null));
      if (ultima === inicial) nombrar(inicial, NOMBRE);
      botones.current[inicial]?.focus({ preventScroll: true });
    });
    if (transicion) void transicion.finished.finally(() => nombrar(inicial, ""));
    else nombrar(inicial, "");
  }

  return (
    <>
      <ul className="galeria-fotos">
        {fotos.map((f, i) => (
          <li key={f.foto.src} className="galeria-pieza">
            <button
              type="button"
              ref={(el) => {
                botones.current[i] = el;
              }}
              onPointerEnter={() => void cargarVisor()}
              onFocus={() => void cargarVisor()}
              onClick={() => void abrir(i)}
              className="galeria-boton"
            >
              {/* La misma foto dos veces (una sola descarga): la de color entra con el corte. */}
              {["galeria-gris", "galeria-color"].map((capa) => (
                <Image
                  key={capa}
                  src={f.foto}
                  alt=""
                  fill
                  sizes={f.sizes}
                  className={capa}
                  style={{ objectPosition: f.encuadre }}
                />
              ))}
              <span className="sr-only">Ampliar foto: {f.alt}</span>
            </button>
          </li>
        ))}
      </ul>
      {Visor && abierta !== null ? (
        <Visor fotos={fotos} inicial={abierta} nombre={NOMBRE} onCerrar={cerrar} />
      ) : null}
    </>
  );
}
