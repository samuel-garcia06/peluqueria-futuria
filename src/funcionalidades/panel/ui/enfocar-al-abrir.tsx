"use client";

import { useEffect } from "react";

// Lo que se abre en la columna recibe el foco: el lector de pantalla lo anuncia y, si queda
// fuera de la vista, el navegador baja o sube hasta ello.
export function EnfocarAlAbrir({ id, clave }: { id: string; clave: string }) {
  useEffect(() => {
    document.getElementById(id)?.focus();
  }, [id, clave]);
  return null;
}
