"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { IconoCerrar } from "@/compartido/ui/iconos";

// Lo que se abre junto al calendario (la ficha de una cita): columna en pantallas grandes,
// cajón a la derecha en tableta y hoja desde abajo en el móvil. No tapa todo ni atrapa el foco:
// el calendario sigue ahí. Se cierra con Escape, y el foco vuelve a donde estaba.
export function PanelLateral({
  idTitulo,
  titulo,
  cerrar,
  textoCerrar = "Cerrar",
  volverA,
  children,
}: {
  idTitulo: string;
  titulo: ReactNode;
  cerrar: Route;
  textoCerrar?: string;
  /** Selector de lo que recibe el foco al cerrar. */
  volverA: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    document.getElementById(idTitulo)?.focus({ preventScroll: true });
    panel.current?.scrollTo(0, 0);
    panel.current?.parentElement?.scrollTo(0, 0);
    // En el móvil la hoja tapa media pantalla: la cita se coloca por encima.
    if (window.matchMedia("(width < 48rem)").matches) {
      document.querySelector(volverA)?.scrollIntoView({ block: "start" });
    }
    return () => {
      // Al quitarse el panel, el navegador deja el foco en ninguna parte.
      if (document.activeElement && document.activeElement !== document.body) return;
      const destino =
        // Puede haber dos botones iguales, uno para cada tamaño de pantalla.
        [...document.querySelectorAll<HTMLElement>(volverA)].find((e) => e.checkVisibility()) ??
        document.getElementById("titulo-periodo");
      destino?.focus({ preventScroll: true });
    };
  }, [idTitulo, volverA]);

  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      // Con un diálogo o el menú abiertos, Escape cierra eso y no la ficha.
      if (e.key !== "Escape" || document.querySelector("dialog[open], :popover-open")) return;
      router.push(cerrar, { scroll: false });
    };
    document.addEventListener("keydown", alPulsar);
    return () => document.removeEventListener("keydown", alPulsar);
  }, [cerrar, router]);

  return (
    <section ref={panel} aria-labelledby={idTitulo} className="panel-lateral">
      <div className="flex items-start justify-between gap-3">
        <h2
          id={idTitulo}
          tabIndex={-1}
          className="grid gap-1.5 text-tinta focus-visible:outline-none"
        >
          {titulo}
        </h2>
        <Link
          href={cerrar}
          scroll={false}
          className="-mt-2 -mr-2 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-control px-2 font-semibold hover:bg-espejo focus-visible:outline-3 focus-visible:outline-grafito"
        >
          {textoCerrar}
          <IconoCerrar />
        </Link>
      </div>
      {children}
    </section>
  );
}
