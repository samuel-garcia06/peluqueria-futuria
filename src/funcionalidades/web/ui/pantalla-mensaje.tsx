import type { ReactNode } from "react";

// Pantallas de 404 y de error con el mismo estilo que el resto de la web.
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
    <div className="mx-auto grid w-full max-w-contenido content-center gap-7 px-margen py-24 sm:py-32">
      <p className="text-lg font-semibold text-gris tabular-nums">{codigo}</p>
      <h1 className="max-w-[16ch] text-titular font-extrabold text-balance text-tinta">{titulo}</h1>
      <div className="max-w-[34rem] text-lg text-gris">{children}</div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">{acciones}</div>
    </div>
  );
}
