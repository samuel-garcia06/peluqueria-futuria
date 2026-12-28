import type { ReactNode } from "react";

// Pantallas de 404 y de error: la palabra enorme, cortada en dos y con un trozo resbalado.
export function PantallaMensaje({
  codigo,
  titulo,
  children,
  acciones,
}: {
  codigo: string;
  titulo: string;
  children: ReactNode;
  acciones: ReactNode;
}) {
  return (
    <div className="mx-auto grid w-full max-w-contenido content-center items-center gap-x-[4vw] gap-y-10 px-margen py-[clamp(3rem,7vw,7rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="tajo titular text-tinta lg:order-2" aria-hidden="true">
        <span>{codigo}</span>
        <span>{codigo}</span>
      </div>
      <div className="grid gap-6">
        <h1 className="titular text-seccion text-balance text-tinta">{titulo}</h1>
        <div className="max-w-[34rem] text-lg text-pretty text-gris">{children}</div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">{acciones}</div>
      </div>
    </div>
  );
}
