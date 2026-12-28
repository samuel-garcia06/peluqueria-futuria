import type { ReactNode } from "react";

export function TituloPanel({
  titulo,
  detalle,
  acciones,
}: {
  titulo: string;
  detalle?: ReactNode;
  acciones?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-2">
        <h1 className="titular text-[clamp(1.9rem,1.4rem+2vw,3rem)] leading-none text-tinta">
          {titulo}
        </h1>
        {detalle ? <p className="text-lg text-gris first-letter:uppercase">{detalle}</p> : null}
      </div>
      {acciones}
    </header>
  );
}

export function Vacio({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-panel border border-dashed border-niebla px-5 py-8 text-center text-gris">
      {children}
    </p>
  );
}

export function EsqueletoLista({ filas = 3 }: { filas?: number }) {
  return (
    <div aria-hidden className="grid gap-3">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-panel bg-humo" />
      ))}
    </div>
  );
}
