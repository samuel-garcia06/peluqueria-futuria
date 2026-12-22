import type { ReactNode } from "react";
import { IconoAlerta, IconoHecho, IconoInfo } from "./iconos";
import { unir } from "./unir";

type Tipo = "error" | "exito" | "info";

const ESTILOS: Record<Tipo, string> = {
  error: "border-error/40 bg-error-fondo text-error",
  exito: "border-exito/40 bg-exito-fondo text-exito",
  info: "border-niebla bg-papel text-grafito",
};
const ICONOS = { error: IconoAlerta, exito: IconoHecho, info: IconoInfo };

/** Mensaje en bloque. Los errores se anuncian al momento (role="alert"); el resto, con calma. */
export function Aviso({
  tipo = "info",
  titulo,
  children,
  className,
}: {
  tipo?: Tipo;
  titulo?: string;
  children: ReactNode;
  className?: string;
}) {
  const Icono = ICONOS[tipo];
  return (
    <div
      role={tipo === "error" ? "alert" : "status"}
      className={unir(
        "flex gap-3 rounded-panel border p-4 text-[0.95rem]",
        ESTILOS[tipo],
        className,
      )}
    >
      <Icono className="mt-0.5 shrink-0" />
      <div className="grid gap-1">
        {titulo ? <p className="font-bold">{titulo}</p> : null}
        <div className="text-grafito">{children}</div>
      </div>
    </div>
  );
}
