"use client";

import { unir } from "@/compartido/ui/unir";
import { agruparHuecos } from "../logica/fechas";

type Props = {
  /** null mientras carga. */
  huecos: string[] | null;
  zona: string;
  elegida: string | null;
  onElegir: (inicio: string) => void;
};

// Horas libres del día, en dos grupos (mañana y tarde).
export function SelectorHora({ huecos, zona, elegida, onElegir }: Props) {
  if (!huecos) {
    return (
      <div aria-hidden className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-12 animate-pulse rounded-control bg-humo" />
        ))}
      </div>
    );
  }
  const grupos = agruparHuecos(huecos, zona);
  return (
    <div className="grid gap-6">
      {(
        [
          ["Mañana", grupos.manana],
          ["Tarde", grupos.tarde],
        ] as const
      ).map(([titulo, lista]) =>
        lista.length ? (
          <div key={titulo} role="group" aria-label={titulo} className="grid gap-2.5">
            <h4 className="font-semibold text-gris">{titulo}</h4>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {lista.map((hueco) => {
                const esElegida = hueco.inicio === elegida;
                return (
                  <button
                    key={hueco.inicio}
                    type="button"
                    aria-pressed={esElegida}
                    onClick={() => onElegir(hueco.inicio)}
                    className={unir(
                      "min-h-12 rounded-control text-base font-semibold tabular-nums",
                      "transition-colors duration-(--rapida)",
                      "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito",
                      esElegida
                        ? "bg-grafito text-papel"
                        : "border border-niebla bg-papel text-tinta hover:border-grafito",
                    )}
                  >
                    {hueco.hora}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null,
      )}
    </div>
  );
}
