"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { RUTAS } from "@/compartido/rutas";

// Marca en la cabecera si la página ha bajado; el aspecto lo decide heroe.css. Escribe el
// atributo directamente para no volver a pintar React en cada movimiento.
export function CabeceraViva({ children }: { children: ReactNode }) {
  const cabecera = useRef<HTMLElement>(null);
  const enPortada = usePathname() === RUTAS.inicio;

  useEffect(() => {
    const nodo = cabecera.current;
    if (!nodo) return;
    const mirar = () => nodo.toggleAttribute("data-bajada", window.scrollY > 8);
    nodo.toggleAttribute("data-lista", true);
    mirar();
    window.addEventListener("scroll", mirar, { passive: true });
    return () => window.removeEventListener("scroll", mirar);
  }, []);

  return (
    <header ref={cabecera} className="cabecera" data-portada={enPortada || undefined}>
      {children}
    </header>
  );
}
