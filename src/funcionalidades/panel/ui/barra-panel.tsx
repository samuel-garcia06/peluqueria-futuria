"use client";

import type { Route } from "next";
import Form from "next/form";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { RUTAS } from "@/compartido/rutas";
import { IconoAnterior, IconoBuscar } from "@/compartido/ui/iconos";
import { Logotipo } from "@/compartido/ui/logotipo";
import { MenuAjustes } from "./menu-ajustes";

const VISTAS = [
  ["dia", "Día"],
  ["semana", "Semana"],
  ["mes", "Mes"],
] as const;

// Cabecera del panel. En el calendario lleva las vistas y la búsqueda; en los ajustes, la vuelta.
export function BarraPanel() {
  const enCalendario = usePathname() === RUTAS.panel;
  return (
    <header className="barra-panel">
      <Link
        href={RUTAS.panel}
        className="flex min-h-11 items-center rounded-control text-tinta focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-grafito"
      >
        <Logotipo className="text-[1.6rem]" />
        <span className="sr-only">, panel: ir a esta semana</span>
      </Link>
      {enCalendario ? (
        <ControlesCalendario />
      ) : (
        <Link
          href={RUTAS.panel}
          className="flex min-h-11 items-center gap-1.5 justify-self-start rounded-control pr-2 font-semibold underline-offset-4 [grid-area:vistas] hover:underline focus-visible:outline-3 focus-visible:outline-grafito"
        >
          <IconoAnterior />
          Volver al calendario
        </Link>
      )}
      <MenuAjustes />
    </header>
  );
}

function ControlesCalendario() {
  const parametros = useSearchParams();
  const vista = parametros.get("vista") ?? "semana";
  const busqueda = parametros.get("q") ?? "";
  // Al cambiar de vista se conserva el día y los filtros, no la cita abierta ni la búsqueda.
  const conservar = ["fecha", "estado", "canceladas"].flatMap((nombre) => {
    const valor = parametros.get(nombre);
    return valor ? [[nombre, valor]] : [];
  });
  return (
    <>
      <nav aria-label="Vista" className="selector-vista">
        {VISTAS.map(([valor, nombre]) => (
          <Link
            key={valor}
            href={
              `${RUTAS.panel}?${new URLSearchParams([["vista", valor], ...conservar])}` as Route
            }
            aria-current={valor === vista ? "page" : undefined}
          >
            {nombre}
          </Link>
        ))}
      </nav>
      <Form action={RUTAS.panel} role="search" className="buscador" key={busqueda}>
        <input type="hidden" name="vista" value={vista} />
        {conservar.map(([nombre, valor]) => (
          <input key={nombre} type="hidden" name={nombre} value={valor} />
        ))}
        <IconoBuscar className="pointer-events-none absolute left-3 text-gris" />
        <input
          type="search"
          name="q"
          defaultValue={busqueda}
          aria-label="Buscar por nombre o teléfono"
          placeholder="Nombre o teléfono"
          maxLength={60}
          enterKeyHint="search"
          autoComplete="off"
          className="min-h-11 w-full rounded-control border border-apagado bg-papel pr-3 pl-10 text-base text-tinta placeholder:text-gris hover:border-tinta focus-visible:border-grafito focus-visible:ring-3 focus-visible:ring-grafito/20 focus-visible:outline-none"
        />
      </Form>
    </>
  );
}
