"use client";

import { useState } from "react";
import { irRecargando } from "@/compartido/navegacion";
import { Boton } from "@/compartido/ui/boton";
import { cerrarSesion } from "../acciones";

// Tras cerrar sesión se recarga la web entera: así no queda en memoria ninguna página con
// datos de la cuenta (Next.js las guarda ocultas al navegar).
export function BotonCerrarSesion() {
  const [saliendo, setSaliendo] = useState(false);
  return (
    <Boton
      variante="fantasma"
      cargando={saliendo}
      textoCargando="Cerrando sesión…"
      onClick={async () => {
        setSaliendo(true);
        await cerrarSesion();
        irRecargando("/");
      }}
    >
      Cerrar sesión
    </Boton>
  );
}
