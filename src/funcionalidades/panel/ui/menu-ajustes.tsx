"use client";

import Link from "next/link";
import { useRef } from "react";
import { RUTAS } from "@/compartido/rutas";
import { IconoAjustes } from "@/compartido/ui/iconos";
import { BotonCerrarSesion } from "@/funcionalidades/cuentas/ui/boton-cerrar-sesion";

const ENLACES = [
  [RUTAS.panelServicios, "Servicios y precios"],
  [RUTAS.panelHorario, "Horario y cierres"],
  [RUTAS.panelDatos, "Mi nombre y teléfono"],
  [RUTAS.inicio, "Ver la web"],
] as const;

const ID = "menu-ajustes";

// Menú con el popover del navegador: se cierra solo con Escape o al pulsar fuera, y devuelve
// el foco al botón.
export function MenuAjustes() {
  const menu = useRef<HTMLDivElement>(null);
  return (
    <div className="[grid-area:ajustes]">
      <button
        type="button"
        popoverTarget={ID}
        className="grid size-11 place-items-center rounded-control border border-niebla bg-papel text-tinta transition-colors duration-(--media) hover:border-tinta focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-grafito"
      >
        <IconoAjustes width={22} height={22} />
        <span className="sr-only">Ajustes</span>
      </button>
      <div ref={menu} id={ID} popover="auto" className="menu-ajustes">
        <ul>
          {ENLACES.map(([ruta, nombre]) => (
            <li key={ruta}>
              <Link
                href={ruta}
                onClick={() => menu.current?.hidePopover()}
                className="flex min-h-12 items-center rounded-control px-3 font-semibold hover:bg-espejo focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-grafito"
              >
                {nombre}
              </Link>
            </li>
          ))}
          <li className="mt-1 flex min-h-12 items-center border-t border-humo px-3 pt-1">
            <BotonCerrarSesion />
          </li>
        </ul>
      </div>
    </div>
  );
}
