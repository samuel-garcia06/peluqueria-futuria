import type { ReactNode } from "react";

// Marco común de las pantallas de cuenta (entrar, registro, recuperar…): columna estrecha
// alineada a la rejilla de la web.
export function MarcoCuenta({
  titulo,
  entradilla,
  children,
}: {
  titulo: string;
  entradilla?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-contenido px-margen py-14 sm:py-20">
      <div className="grid max-w-[28rem] gap-8">
        <div className="grid gap-3">
          <h1 className="text-seccion font-extrabold text-tinta">{titulo}</h1>
          {entradilla ? <div className="text-lg text-gris">{entradilla}</div> : null}
        </div>
        {children}
      </div>
    </div>
  );
}

/** Hueco con la forma de un formulario mientras carga (evita saltos de diseño). */
export function EsqueletoFormulario({ campos = 2 }: { campos?: number }) {
  return (
    <div aria-hidden className="grid gap-5">
      {Array.from({ length: campos }, (_, i) => (
        <div key={i} className="grid gap-1.5">
          <div className="h-5 w-24 rounded-control bg-humo" />
          <div className="h-12 rounded-control bg-humo" />
        </div>
      ))}
      <div className="h-14 rounded-control bg-humo" />
    </div>
  );
}
