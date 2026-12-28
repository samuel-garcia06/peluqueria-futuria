"use client";

import type { Route } from "next";
import Form from "next/form";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { RUTAS } from "@/compartido/rutas";
import { estilosBoton } from "@/compartido/ui/boton";
import { IconoAnterior, IconoBuscar, IconoMas } from "@/compartido/ui/iconos";
import { Logotipo } from "@/compartido/ui/logotipo";
import { unir } from "@/compartido/ui/unir";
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
        <Logotipo className="text-[1.6rem] max-md:text-[1.3rem]" />
        <span className="sr-only">, panel: ir a hoy</span>
      </Link>
      {enCalendario ? (
        <ControlesCalendario />
      ) : (
        <Link
          href={RUTAS.panel}
          className="flex min-h-11 items-center gap-1.5 justify-self-start rounded-control pr-2 font-semibold whitespace-nowrap underline-offset-4 [grid-area:vistas] hover:underline focus-visible:outline-3 focus-visible:outline-grafito"
        >
          <IconoAnterior />
          <span>
            Volver<span className="max-md:sr-only"> al calendario</span>
          </span>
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
  // En el móvil el buscador ocupa una fila solo cuando se pide.
  const [buscando, setBuscando] = useState(false);
  const id = useId();
  // Al cambiar de vista se conserva el día y los filtros, no la cita abierta ni la búsqueda.
  const conservar = ["fecha", "estado", "canceladas"].flatMap((nombre) => {
    const valor = parametros.get(nombre);
    return valor ? [[nombre, valor]] : [];
  });
  const apuntando = parametros.get("apuntar") === "1" && !parametros.get("cita");
  const conFormulario = ["apuntar", "hora"].flatMap((nombre) => {
    const valor = parametros.get(nombre);
    return apuntando && valor ? [[nombre, valor]] : [];
  });
  const ir = (valor: string) =>
    `${RUTAS.panel}?${new URLSearchParams([["vista", valor], ...conservar, ...conFormulario])}` as Route;
  return (
    <>
      <nav aria-label="Vista" className="selector-vista">
        {VISTAS.map(([valor, nombre]) => (
          <Link
            key={valor}
            href={ir(valor)}
            aria-current={valor === vista ? "page" : undefined}
            // En el móvil no hay vista de semana: enseña el día elegido, así que ahí se llama Día.
            data-solo={
              valor === "semana" || (valor === "dia" && vista === "semana") ? "grande" : undefined
            }
          >
            {nombre}
          </Link>
        ))}
        {vista === "semana" ? (
          <Link href={ir("semana")} aria-current="page" data-solo="movil">
            Día
          </Link>
        ) : null}
      </nav>
      <button
        type="button"
        aria-expanded={buscando || !!busqueda}
        aria-controls={id}
        onClick={() => {
          setBuscando(!buscando);
          if (!buscando) requestAnimationFrame(() => document.getElementById(`${id}-q`)?.focus());
        }}
        className="grid size-11 place-items-center rounded-control border border-niebla bg-papel text-tinta [grid-area:lupa] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-grafito md:hidden"
      >
        <IconoBuscar width={22} height={22} />
        <span className="sr-only">Buscar una cita</span>
      </button>
      <Link
        href={
          `${RUTAS.panel}?${new URLSearchParams([["vista", vista === "mes" ? "semana" : vista], ...conservar, ["apuntar", "1"]])}` as Route
        }
        scroll={false}
        data-apuntar
        data-solo="grande"
        aria-current={apuntando || undefined}
        className={unir(estilosBoton("oscuro", "compacto"), "[grid-area:apuntar]")}
      >
        <IconoMas className="max-lg:hidden" />
        <span>
          Apuntar<span className="max-lg:sr-only"> cita</span>
        </span>
      </Link>
      <Form
        id={id}
        action={RUTAS.panel}
        role="search"
        className="buscador"
        data-solo={buscando || busqueda ? undefined : "grande"}
        key={busqueda}
      >
        <input type="hidden" name="vista" value={vista} />
        {conservar.map(([nombre, valor]) => (
          <input key={nombre} type="hidden" name={nombre} value={valor} />
        ))}
        <IconoBuscar className="pointer-events-none absolute left-3 text-gris" />
        <input
          id={`${id}-q`}
          type="search"
          name="q"
          defaultValue={busqueda}
          aria-label="Buscar por nombre o teléfono"
          placeholder="Buscar"
          maxLength={60}
          enterKeyHint="search"
          autoComplete="off"
          className="min-h-11 w-full rounded-control border border-apagado bg-papel pr-3 pl-10 text-base text-tinta placeholder:text-gris hover:border-tinta focus-visible:border-grafito focus-visible:ring-3 focus-visible:ring-grafito/20 focus-visible:outline-none"
        />
      </Form>
    </>
  );
}
