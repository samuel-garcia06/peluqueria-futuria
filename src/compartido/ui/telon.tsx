"use client";

import { useEffect } from "react";
import { RUTAS } from "@/compartido/rutas";

const ID = "telon";

/** Pasa el corte por delante de la pantalla. Es decorativo: no espera nadie a que termine. */
export function correrTelon() {
  const telon = document.getElementById(ID);
  if (!telon) return;
  telon.removeAttribute("data-corre");
  void telon.offsetWidth; // reinicia la animación si ya estaba en marcha
  telon.setAttribute("data-corre", "");
}

// Se corre al pulsar cualquier enlace a la reserva, mientras Next.js ya está navegando.
export function Telon() {
  useEffect(() => {
    const alPulsar = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const enlace = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (!enlace || enlace.origin !== location.origin) return;
      if (enlace.pathname === RUTAS.reservar && location.pathname !== RUTAS.reservar) correrTelon();
    };
    document.addEventListener("click", alPulsar);
    return () => document.removeEventListener("click", alPulsar);
  }, []);
  return (
    <div
      id={ID}
      aria-hidden="true"
      className="telon"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget.lastChild) e.currentTarget.removeAttribute("data-corre");
      }}
    >
      <span />
      <span />
    </div>
  );
}
