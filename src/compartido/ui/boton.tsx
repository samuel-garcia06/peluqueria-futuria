import type { Route } from "next";
import Link from "next/link";
import type { AnchorHTMLAttributes, ComponentPropsWithRef, ReactNode } from "react";
import { IconoCargando } from "./iconos";
import { unir } from "./unir";

export type Variante =
  "primario" | "secundario" | "fantasma" | "oscuro" | "claro" | "peligro" | "peligro-suave";
export type Tamano = "normal" | "compacto" | "grande";

// Estados: normal, ratón encima, foco (anillo visible solo con teclado), pulsado,
// desactivado y cargando. El rojo es exclusivo de la acción principal.
const VARIANTES: Record<Variante, string> = {
  primario:
    "bg-rotulador text-papel hover:bg-rotulador-oscuro active:bg-rotulador-oscuro disabled:bg-gris",
  secundario:
    "border border-grafito text-grafito hover:bg-grafito hover:text-papel active:bg-tinta active:text-papel disabled:border-niebla disabled:text-gris disabled:hover:bg-transparent",
  fantasma:
    "text-grafito underline decoration-1 underline-offset-[6px] hover:decoration-2 active:text-tinta disabled:text-gris",
  // Acción principal que no es reservar (entrar, guardar, panel): el rojo no le toca.
  oscuro: "bg-grafito text-papel hover:bg-tinta active:bg-tinta disabled:bg-gris",
  // Secundario sobre fondo negro.
  claro:
    "border border-papel/50 text-papel hover:border-papel hover:bg-papel hover:text-tinta active:bg-niebla active:text-tinta focus-visible:outline-papel disabled:text-niebla",
  // Confirmar algo que no se puede deshacer (cancelar una cita, quitar un cierre).
  peligro: "bg-error text-papel hover:bg-[#7f170e] active:bg-[#7f170e] disabled:bg-gris",
  // Abre esa confirmación.
  "peligro-suave":
    "border border-error/50 text-error hover:border-error hover:bg-error hover:text-papel disabled:border-niebla disabled:text-gris",
};

const TAMANOS: Record<Tamano, string> = {
  compacto: "min-h-11 px-4 text-[0.95rem]",
  normal: "min-h-12 px-6 text-base",
  grande: "min-h-14 px-8 text-lg",
};

export function estilosBoton(variante: Variante = "primario", tamano: Tamano = "normal") {
  return unir(
    "inline-flex select-none items-center justify-center gap-2 rounded-control font-bold whitespace-nowrap",
    "transition-[background-color,color,border-color,translate] duration-(--media) ease-salida",
    "hover:-translate-y-px active:translate-y-px active:duration-(--rapida)",
    "focus-visible:outline-3 focus-visible:outline-offset-3",
    variante !== "claro" && "focus-visible:outline-grafito",
    "disabled:cursor-not-allowed disabled:hover:translate-y-0 aria-busy:cursor-progress",
    VARIANTES[variante],
    variante !== "fantasma" && TAMANOS[tamano],
  );
}

type Comunes = { variante?: Variante; tamano?: Tamano; className?: string; children: ReactNode };

type PropsBoton = Comunes &
  ComponentPropsWithRef<"button"> & {
    /** Mientras es true el botón no se puede pulsar y lo anuncia a los lectores de pantalla. */
    cargando?: boolean;
    textoCargando?: string;
  };

export function Boton({
  variante,
  tamano,
  className,
  cargando = false,
  textoCargando = "Un momento…",
  disabled,
  children,
  type = "button",
  ...resto
}: PropsBoton) {
  return (
    <button
      type={type}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      className={unir(estilosBoton(variante, tamano), className)}
      {...resto}
    >
      {cargando ? (
        <>
          <IconoCargando />
          <span>{textoCargando}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

type PropsEnlace = Comunes &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    href: Route;
    prefetch?: boolean;
    scroll?: boolean;
  };

/** Enlace con aspecto de botón (navega, así que es un <a>, no un <button>). */
export function EnlaceBoton({
  variante,
  tamano,
  className,
  href,
  children,
  ...resto
}: PropsEnlace) {
  return (
    <Link href={href} className={unir(estilosBoton(variante, tamano), className)} {...resto}>
      {children}
    </Link>
  );
}
