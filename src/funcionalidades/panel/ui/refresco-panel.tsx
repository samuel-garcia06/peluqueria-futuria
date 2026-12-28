"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const CADA = 60_000;

// La pantalla se queda abierta todo el día junto al sillón: cada minuto, y al volver a cogerla,
// se piden los datos de nuevo. Así avanza la línea de la hora y entran solas las citas nuevas.
export function RefrescoPanel() {
  const router = useRouter();
  useEffect(() => {
    const refrescar = async () => {
      if (document.visibilityState !== "visible") return;
      // Sin conexión, Next.js cambiaría el calendario por la página de error del navegador: se
      // comprueba antes con un archivo mínimo y, si no llega, se deja lo que hay en pantalla.
      const hayRed = await fetch("/icon.svg", { method: "HEAD", cache: "no-store" }).then(
        (r) => r.ok,
        () => false,
      );
      if (hayRed) router.refresh();
    };
    const reloj = setInterval(refrescar, CADA);
    document.addEventListener("visibilitychange", refrescar);
    return () => {
      clearInterval(reloj);
      document.removeEventListener("visibilitychange", refrescar);
    };
  }, [router]);
  return null;
}
