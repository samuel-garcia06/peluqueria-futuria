"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Boton } from "@/compartido/ui/boton";
import { IconoCerrar } from "@/compartido/ui/iconos";
import { useEstados } from "./cambios";

export type Pendiente = {
  id: string;
  nombre: string;
  dia: string;
  hora: string;
  cuando: string;
  servicio: string;
  pasada: boolean;
  href: Route;
};

// Lo que falta por confirmar, de cualquier fecha. En pantallas grandes está siempre a la vista;
// en el móvil es una hoja que sube al pulsar el botón de la barra de abajo.
export function PorConfirmar({
  citas,
  acciones,
}: {
  citas: Pendiente[];
  /** Más botones para la barra del móvil. */
  acciones?: ReactNode;
}) {
  const { estados, fallos, cambiar } = useEstados();
  const [abierta, setAbierta] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const quedan = citas.filter((c) => !estados[c.id]);

  useEffect(() => {
    if (!abierta) return;
    titulo.current?.focus({ preventScroll: true });
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAbierta(false);
      boton.current?.focus();
    };
    document.addEventListener("keydown", alPulsar);
    return () => document.removeEventListener("keydown", alPulsar);
  }, [abierta]);

  function confirmar(id: string) {
    cambiar(id, "confirmada", "Cita confirmada.");
    // La tarjeta desaparece de la lista: el foco pasa al título, que dice cuántas quedan.
    titulo.current?.focus({ preventScroll: true });
  }
  const numero = (
    <span
      data-estado={quedan.length ? "pendiente" : "completada"}
      className="estado min-w-9 rounded-control px-2 py-1 text-center text-lg leading-none font-bold tabular-nums"
    >
      {quedan.length}
    </span>
  );

  return (
    <>
      <section
        id="por-confirmar"
        aria-labelledby="titulo-por-confirmar"
        data-abierta={abierta || undefined}
        className="por-confirmar"
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            ref={titulo}
            id="titulo-por-confirmar"
            tabIndex={-1}
            className="flex items-center gap-3 text-tinta focus-visible:outline-none"
          >
            <span className="titular text-[1.75rem] leading-none whitespace-nowrap max-md:text-2xl">
              Por confirmar
            </span>
            {numero}
          </h2>
          <button
            type="button"
            onClick={() => {
              setAbierta(false);
              boton.current?.focus();
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 font-semibold focus-visible:outline-3 focus-visible:outline-grafito md:hidden"
          >
            Cerrar
            <IconoCerrar />
          </button>
        </div>
        {quedan.length ? (
          <ul className="mt-4 grid gap-2.5 md:max-xl:grid-cols-2">
            {quedan.map((cita) => (
              <li key={cita.id} className="grid gap-2 rounded-panel border border-niebla p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="grid min-w-0 gap-0.5">
                    <Link
                      href={cita.href}
                      scroll={false}
                      onClick={() => setAbierta(false)}
                      className="truncate rounded-control text-lg font-semibold text-tinta underline decoration-1 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito"
                    >
                      {cita.nombre}
                    </Link>
                    <p className="text-gris">
                      {cita.dia}, {cita.hora}
                    </p>
                    <p className="truncate text-gris">{cita.servicio}</p>
                    {cita.pasada ? (
                      <p className="text-sm font-semibold text-aviso">Ya ha pasado sin contestar</p>
                    ) : null}
                  </div>
                  <Boton variante="oscuro" tamano="compacto" onClick={() => confirmar(cita.id)}>
                    Confirmar
                    <span className="sr-only">
                      {" "}
                      la cita de {cita.nombre}, {cita.cuando}
                    </span>
                  </Boton>
                </div>
                {fallos[cita.id] ? (
                  <p role="alert" className="text-sm font-semibold text-error">
                    {fallos[cita.id]}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-gris">Todas las solicitudes están contestadas.</p>
        )}
      </section>
      <div className="barra-movil">
        {acciones}
        <button
          ref={boton}
          type="button"
          aria-expanded={abierta}
          aria-controls="por-confirmar"
          onClick={() => setAbierta(!abierta)}
          className="inline-flex min-h-13 flex-1 items-center justify-center gap-2.5 rounded-control border border-tinta bg-papel px-3 font-bold text-tinta focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito"
        >
          Por confirmar
          {numero}
        </button>
      </div>
    </>
  );
}
