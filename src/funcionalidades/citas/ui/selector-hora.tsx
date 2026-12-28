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
      <div aria-hidden className="rejilla-horas pt-9">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="hora animate-pulse border-transparent bg-humo" />
        ))}
      </div>
    );
  }
  const grupos = agruparHuecos(huecos, zona);
  return (
    <div className="grid gap-7">
      {(
        [
          ["Mañana", grupos.manana],
          ["Tarde", grupos.tarde],
        ] as const
      ).map(([titulo, lista]) =>
        lista.length ? (
          <div key={titulo} role="group" aria-label={titulo} className="grid gap-3">
            <h4 className="font-semibold text-gris">{titulo}</h4>
            <div className="rejilla-horas">
              {lista.map((hueco) => (
                <button
                  key={hueco.inicio}
                  type="button"
                  aria-pressed={hueco.inicio === elegida}
                  onClick={() => onElegir(hueco.inicio)}
                  className={unir("hora", hueco.inicio === elegida && "hora-elegida")}
                >
                  {hueco.hora}
                </button>
              ))}
            </div>
          </div>
        ) : null,
      )}
    </div>
  );
}
