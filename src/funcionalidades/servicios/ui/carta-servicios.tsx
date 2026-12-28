"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import cepilladoMojado from "@/compartido/fotos/cepillado-mojado.jpg";
import melenaOndas from "@/compartido/fotos/melena-ondas.jpg";
import ondasMarcadas from "@/compartido/fotos/ondas-marcadas.jpg";
import tijeraYPeine from "@/compartido/fotos/tijera-y-peine.jpg";
import { reservarServicio } from "@/compartido/rutas";
import { Simbolo } from "@/compartido/ui/logotipo";
import { unir } from "@/compartido/ui/unir";
import type { ServicioPublico } from "../datos";
import { formatearDuracion, formatearPrecio } from "../logica/formato";
import { fotoDeCategoria, type FotoCategoria } from "../logica/foto-categoria";

// EJEMPLO: fotos de banco hasta tener las del salón (ver docs/PENDIENTE.md). «posicion» es el
// punto de la foto que se conserva al recortarla y «escala», cuánto se acerca.
const FOTOS: Record<FotoCategoria, { foto: StaticImageData; posicion: string; escala?: number }> = {
  corte: { foto: tijeraYPeine, posicion: "50% 62%" },
  peinado: { foto: ondasMarcadas, posicion: "50% 50%" },
  color: { foto: melenaOndas, posicion: "50% 55%", escala: 1.22 },
  tratamiento: { foto: cepilladoMojado, posicion: "52% 50%" },
};

type Grupo = { categoria: string; servicios: ServicioPublico[] };

function ImagenCategoria({ categoria }: { categoria: string }) {
  const clave = fotoDeCategoria(categoria);
  const imagen = clave && FOTOS[clave];
  return (
    <div
      className={unir("carta-imagen", !imagen && "carta-sin-foto")}
      data-color={clave === "color" || undefined}
      aria-hidden="true"
    >
      <div className="carta-corte">
        <div className="carta-foto">
          {imagen ? (
            <Image
              src={imagen.foto}
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              style={{ objectPosition: imagen.posicion, scale: imagen.escala }}
              className="object-cover"
            />
          ) : (
            <Simbolo />
          )}
        </div>
      </div>
    </div>
  );
}

function Fila({ servicio: s, orden }: { servicio: ServicioPublico; orden: number }) {
  return (
    <li style={{ "--i": orden } as CSSProperties}>
      <Link href={reservarServicio(s.id)} className="carta-fila">
        <span className="carta-nombre">{s.nombre}</span>
        <span className="carta-precio titular">{formatearPrecio(s.precioCentimos)}</span>
        <span className="carta-detalle">{s.descripcion}</span>
        <span className="carta-duracion">{formatearDuracion(s.duracionMinutos)}</span>
        <span className="sr-only">. Reservar este servicio</span>
      </Link>
    </li>
  );
}

// Una categoría abierta cada vez. En ordenador, los nombres a la izquierda, la foto cortada en
// el centro y la lista a la derecha; en móvil, la foto y la lista se abren bajo su nombre.
export function CartaServicios({ grupos }: { grupos: Grupo[] }) {
  const id = useId();
  const [abierta, setAbierta] = useState(0);
  const [anterior, setAnterior] = useState<number | null>(null);
  const pulsado = useRef<{ boton: HTMLElement; arriba: number } | null>(null);
  // Si desde el panel quitan la última categoría, el índice guardado puede no existir.
  const activa = Math.min(abierta, grupos.length - 1);

  // En móvil, al cerrarse la categoría de arriba todo sube: se compensa para que el nombre
  // que se acaba de tocar siga bajo el dedo.
  useLayoutEffect(() => {
    if (!pulsado.current) return;
    const { boton, arriba } = pulsado.current;
    pulsado.current = null;
    const salto = boton.getBoundingClientRect().top - arriba;
    if (Math.abs(salto) > 1) window.scrollBy({ top: salto, behavior: "instant" });
  }, [activa]);

  const abrir = (i: number, boton: HTMLElement) => {
    if (i === activa) return;
    pulsado.current = { boton, arriba: boton.getBoundingClientRect().top };
    setAnterior(activa);
    setAbierta(i);
  };

  return (
    <div className="carta" style={{ "--n": grupos.length } as CSSProperties}>
      {grupos.map(({ categoria, servicios }, i) => (
        <div
          key={categoria}
          className="carta-grupo"
          data-abierta={i === activa || undefined}
          data-saliente={(i === anterior && i !== activa) || undefined}
          data-cambio={anterior !== null || undefined}
        >
          <h3 className="carta-categoria titular" style={{ gridRow: i + 1 }}>
            <button
              type="button"
              aria-expanded={i === activa}
              aria-controls={`${id}-${i}`}
              onClick={(e) => abrir(i, e.currentTarget)}
            >
              {categoria}
            </button>
          </h3>
          <div id={`${id}-${i}`} className="carta-panel">
            <ImagenCategoria categoria={categoria} />
            <div className="carta-lista">
              <ul>
                {servicios.map((s, orden) => (
                  <Fila key={s.id} servicio={s} orden={orden} />
                ))}
              </ul>
              <p className="carta-ayuda">Elige un servicio y pasas a escoger día y hora.</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
