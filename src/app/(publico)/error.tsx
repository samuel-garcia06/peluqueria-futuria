"use client";

import { useEffect } from "react";
import { negocio } from "@/config/negocio";
import { Boton } from "@/compartido/ui/boton";
import { enlaceTelefono } from "@/funcionalidades/web/enlaces";
import { PantallaMensaje } from "@/funcionalidades/web/ui/pantalla-mensaje";

export default function ErrorPublico({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Solo el tipo de error, sin datos de la persona.
    console.error("Error en la web pública:", error instanceof Error ? error.name : "desconocido");
  }, [error]);

  return (
    <PantallaMensaje
      codigo="Error"
      titulo="Algo no ha salido bien."
      acciones={
        <>
          <Boton onClick={retry} variante="oscuro" tamano="grande">
            Volver a intentarlo
          </Boton>
          <a href={enlaceTelefono} className="py-2 font-semibold underline underline-offset-[6px]">
            o llama al {negocio.contacto.telefonoVisible}
          </a>
        </>
      }
    >
      <p>No hemos podido cargar esta página. Prueba otra vez en unos segundos.</p>
    </PantallaMensaje>
  );
}
