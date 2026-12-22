import Link from "next/link";
import { negocio } from "@/config/negocio";
import { RUTAS, SIN_PRECARGA } from "@/compartido/rutas";
import { EnlaceBoton } from "@/compartido/ui/boton";
import { SECCIONES } from "../enlaces";
import { MenuMovil } from "./menu-movil";

const enlace =
  "rounded-control py-2 font-semibold underline-offset-[6px] decoration-1 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito";

// Cabecera fija: el botón de reservar se ve siempre, también en móvil.
export function Cabecera() {
  return (
    <header className="sticky top-0 z-40 border-b border-niebla/70 bg-espejo">
      <div className="mx-auto flex h-16 max-w-contenido items-center justify-between gap-6 px-margen lg:h-[4.5rem]">
        <Link
          href="/"
          className="rounded-control text-[1.05rem] font-extrabold tracking-tight [word-spacing:0.12em] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-grafito"
        >
          {negocio.nombreCorto}
          <span className="max-sm:sr-only"> Peluquería</span>
        </Link>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex gap-7">
            {SECCIONES.map((s) => (
              <li key={s.href}>
                <a href={s.href} className={enlace}>
                  {s.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 sm:gap-5">
          <Link href={RUTAS.cuenta} {...SIN_PRECARGA} className={`${enlace} hidden lg:inline`}>
            Mi cuenta
          </Link>
          <EnlaceBoton href={RUTAS.reservar} {...SIN_PRECARGA} tamano="compacto">
            <span>
              Reservar<span className="max-sm:sr-only"> cita</span>
            </span>
          </EnlaceBoton>
          <MenuMovil />
        </div>
      </div>
    </header>
  );
}
