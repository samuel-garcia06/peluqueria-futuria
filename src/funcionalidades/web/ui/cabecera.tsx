import Link from "next/link";
import { negocio } from "@/config/negocio";
import { RUTAS, SIN_PRECARGA } from "@/compartido/rutas";
import { EnlaceBoton, estilosBoton } from "@/compartido/ui/boton";
import { IconoMenu } from "@/compartido/ui/iconos";
import { Logotipo } from "@/compartido/ui/logotipo";
import { unir } from "@/compartido/ui/unir";
import { SECCIONES } from "../enlaces";
import { CabeceraViva } from "./cabecera-viva";
import { MenuMovil } from "./menu-movil";

const FILA =
  "mx-auto flex h-full max-w-contenido items-center px-margen text-[clamp(1rem,1.1vw,1.3125rem)]";
const LOGO = "text-2xl max-[359px]:text-[1.1rem] lg:text-[clamp(1.5rem,2vw,2.375rem)]";
const NAV = "ml-auto hidden gap-[clamp(1.25rem,2.3vw,2.75rem)] font-semibold lg:flex";
const ENLACE =
  "flex min-h-11 items-center rounded-control underline-offset-[6px] decoration-2 hover:underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-grafito";
const RESERVAR = "ml-auto max-[359px]:px-3 lg:ml-[clamp(1.5rem,4vw,4.875rem)] lg:text-[1em]";

const TextoReservar = () => (
  <span>
    Reservar<span className="max-sm:sr-only"> cita</span>
  </span>
);

// Copia blanca de la fila, sin enlaces: solo se ve sobre la foto del hero (heroe.css).
function Copia({ lado }: { lado: "izquierda" | "derecha" }) {
  return (
    <div className={`cabecera-copia cabecera-${lado}`} aria-hidden="true">
      <div className={FILA}>
        <Logotipo className={LOGO} />
        <div className={NAV}>
          {[...SECCIONES.map((s) => s.texto), "Mi cuenta"].map((texto) => (
            <span key={texto} className={ENLACE}>
              {texto}
            </span>
          ))}
        </div>
        <span className={unir(estilosBoton("primario", "compacto"), RESERVAR, "invisible")}>
          <TextoReservar />
        </span>
        <span className="ml-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end gap-2 pl-2 font-semibold sm:ml-4 lg:hidden">
          <IconoMenu width={26} height={26} />
          <span className="max-sm:hidden">Menú</span>
        </span>
      </div>
    </div>
  );
}

// El botón de reservar se ve siempre, también en móvil. En la portada flota sobre la foto y
// se compacta al bajar.
export function Cabecera() {
  return (
    <CabeceraViva>
      <div className={FILA}>
        <Link
          href="/"
          className="flex min-h-11 items-center rounded-control focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-grafito"
        >
          <Logotipo className={LOGO} />
          <span className="sr-only">{negocio.nombre.replace(negocio.nombreCorto, "")}</span>
        </Link>
        <nav aria-label="Principal" className={NAV}>
          <ul className="contents">
            {SECCIONES.map((s) => (
              <li key={s.href}>
                <a href={s.href} className={ENLACE}>
                  {s.texto}
                </a>
              </li>
            ))}
            <li>
              <Link href={RUTAS.cuenta} {...SIN_PRECARGA} className={ENLACE}>
                Mi cuenta
              </Link>
            </li>
          </ul>
        </nav>
        <EnlaceBoton href={RUTAS.reservar} tamano="compacto" className={`relative z-1 ${RESERVAR}`}>
          <TextoReservar />
        </EnlaceBoton>
        <MenuMovil />
      </div>
      <Copia lado="derecha" />
      <Copia lado="izquierda" />
    </CabeceraViva>
  );
}
