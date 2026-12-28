"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import { RUTAS } from "@/compartido/rutas";
import { IconoCitas, IconoHoy, IconoReloj, IconoTijeras } from "@/compartido/ui/iconos";
import { Logotipo } from "@/compartido/ui/logotipo";
import { unir } from "@/compartido/ui/unir";
import { BotonCerrarSesion } from "@/funcionalidades/cuentas/ui/boton-cerrar-sesion";

type Seccion = { ruta: Route; nombre: string; Icono: ComponentType<SVGProps<SVGSVGElement>> };

const SECCIONES: Seccion[] = [
  { ruta: RUTAS.panel, nombre: "Hoy", Icono: IconoHoy },
  { ruta: RUTAS.panelCitas, nombre: "Citas", Icono: IconoCitas },
  { ruta: RUTAS.panelServicios, nombre: "Servicios", Icono: IconoTijeras },
  { ruta: RUTAS.panelHorario, nombre: "Horario", Icono: IconoReloj },
];

const esActual = (ruta: string, actual: string) =>
  ruta === RUTAS.panel ? actual === ruta : actual === ruta || actual.startsWith(`${ruta}/`);

// Navegación del panel. En el móvil, pestañas fijas abajo (al alcance del pulgar, trabajando
// de pie); en pantallas grandes, arriba.
export function BarraPanel() {
  const actual = usePathname();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-humo bg-espejo/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-margen lg:h-16">
          <Link href={RUTAS.panel} className="flex items-center gap-2.5 text-tinta">
            <Logotipo className="text-xl" />
            <span className="font-semibold text-gris">Panel</span>
          </Link>
          <nav aria-label="Panel" className="hidden lg:block">
            <ul className="flex gap-1">
              {SECCIONES.map(({ ruta, nombre, Icono }) => {
                const marcada = esActual(ruta, actual);
                return (
                  <li key={ruta}>
                    <Link
                      href={ruta}
                      aria-current={marcada ? "page" : undefined}
                      className={unir(
                        "flex min-h-11 items-center gap-2 rounded-control px-3.5 font-semibold transition-colors duration-(--media)",
                        "focus-visible:outline-3 focus-visible:outline-grafito",
                        marcada ? "bg-grafito text-papel" : "text-grafito hover:bg-humo",
                      )}
                    >
                      <Icono />
                      {nombre}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex items-center gap-5 text-[0.95rem]">
            <Link href={RUTAS.inicio} className="font-semibold underline underline-offset-4">
              Ver la web
            </Link>
            <span className="hidden lg:inline">
              <BotonCerrarSesion />
            </span>
          </div>
        </div>
      </header>

      <nav
        aria-label="Panel"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-niebla bg-papel pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="grid grid-cols-4">
          {SECCIONES.map(({ ruta, nombre, Icono }) => {
            const marcada = esActual(ruta, actual);
            return (
              <li key={ruta}>
                <Link
                  href={ruta}
                  aria-current={marcada ? "page" : undefined}
                  className={unir(
                    "relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.8rem] font-semibold",
                    "focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-grafito",
                    marcada ? "text-tinta" : "text-gris",
                  )}
                >
                  {marcada ? (
                    <span aria-hidden className="absolute inset-x-5 top-0 h-[3px] bg-grafito" />
                  ) : null}
                  <Icono width={24} height={24} />
                  {nombre}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
