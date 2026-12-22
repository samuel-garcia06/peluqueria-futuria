"use client";

import { useEffect } from "react";
import { Boton } from "@/compartido/ui/boton";
import { IconoAlerta } from "@/compartido/ui/iconos";

export default function ErrorPanel({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("Error en el panel:", error instanceof Error ? error.name : "desconocido");
  }, [error]);

  return (
    <div
      role="alert"
      className="grid max-w-lg gap-4 rounded-panel border border-error/40 bg-error-fondo p-6"
    >
      <p className="flex items-center gap-2 text-xl font-bold text-error">
        <IconoAlerta width={24} height={24} />
        No se ha podido cargar esta pantalla
      </p>
      <p className="text-grafito">
        Puede ser la conexión. Tus datos están a salvo: prueba otra vez en unos segundos.
      </p>
      <Boton variante="oscuro" onClick={retry} className="justify-self-start">
        Volver a intentarlo
      </Boton>
    </div>
  );
}
