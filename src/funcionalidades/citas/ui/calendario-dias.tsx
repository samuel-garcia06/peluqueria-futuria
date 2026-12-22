"use client";

import type { KeyboardEvent } from "react";
import { IconoAnterior, IconoSiguiente } from "@/compartido/ui/iconos";
import { unir } from "@/compartido/ui/unir";
import {
  casillasDelMes,
  diaLargo,
  nombreMes,
  sumarDias,
  sumarMeses,
  type Fecha,
  type Mes,
} from "../logica/fechas";

const DIAS_SEMANA = ["L", "M", "X", "J", "V", "S", "D"];

type Props = {
  mes: Mes;
  mesMinimo: Mes;
  mesMaximo: Mes;
  hoy: Fecha;
  /** null mientras carga. */
  disponibles: Set<Fecha> | null;
  elegido: Fecha | null;
  onElegir: (dia: Fecha) => void;
  onCambiarMes: (mes: Mes) => void;
};

// Calendario de un mes. Los días sin horas libres salen desactivados. Con teclado: Tab entra
// en el día elegido (o el primero libre) y las flechas se mueven entre días libres.
export function CalendarioDias(props: Props) {
  const { mes, mesMinimo, mesMaximo, hoy, disponibles, elegido, onElegir, onCambiarMes } = props;
  const casillas = casillasDelMes(mes);
  const libres = casillas.filter((d): d is Fecha => !!d && !!disponibles?.has(d));
  const conFoco = elegido && libres.includes(elegido) ? elegido : libres[0];

  function mover(evento: KeyboardEvent<HTMLDivElement>) {
    const actual = (evento.target as HTMLElement).dataset.fecha;
    const indice = actual ? libres.indexOf(actual) : -1;
    if (indice < 0) return;
    const saltos: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    let destino: Fecha | undefined;
    if (evento.key in saltos) destino = libres[indice + saltos[evento.key]!];
    else if (evento.key === "ArrowDown") destino = libres.find((d) => d >= sumarDias(actual!, 7));
    else if (evento.key === "ArrowUp")
      destino = libres.findLast((d) => d <= sumarDias(actual!, -7));
    else if (evento.key === "Home") destino = libres[0];
    else if (evento.key === "End") destino = libres.at(-1);
    else return;
    evento.preventDefault();
    if (destino) {
      evento.currentTarget.querySelector<HTMLButtonElement>(`[data-fecha="${destino}"]`)?.focus();
    }
  }

  const botonMes =
    "grid size-11 place-items-center rounded-control text-grafito hover:bg-humo focus-visible:outline-3 focus-visible:outline-grafito disabled:cursor-not-allowed disabled:text-niebla disabled:hover:bg-transparent";

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold first-letter:uppercase" aria-live="polite">
          {nombreMes(mes)}
        </h3>
        <div className="flex gap-1">
          <button
            type="button"
            className={botonMes}
            disabled={mes <= mesMinimo}
            onClick={() => onCambiarMes(sumarMeses(mes, -1))}
          >
            <IconoAnterior />
            <span className="sr-only">Mes anterior</span>
          </button>
          <button
            type="button"
            className={botonMes}
            disabled={mes >= mesMaximo}
            onClick={() => onCambiarMes(sumarMeses(mes, 1))}
          >
            <IconoSiguiente />
            <span className="sr-only">Mes siguiente</span>
          </button>
        </div>
      </div>

      <div aria-hidden className="grid grid-cols-7 text-center text-sm font-semibold text-gris">
        {DIAS_SEMANA.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div
        role="group"
        aria-label={`Días de ${nombreMes(mes)}`}
        onKeyDown={mover}
        className="grid grid-cols-7 gap-1"
      >
        {casillas.map((dia, i) => {
          if (!dia) return <span key={`vacia-${i}`} />;
          if (!disponibles) {
            return (
              <span key={dia} className="aspect-square animate-pulse rounded-control bg-humo" />
            );
          }
          const libre = disponibles.has(dia);
          const esElegido = dia === elegido;
          return (
            <button
              key={dia}
              type="button"
              data-fecha={dia}
              disabled={!libre}
              tabIndex={dia === conFoco ? 0 : -1}
              aria-pressed={esElegido}
              aria-label={`${diaLargo(dia)}${dia === hoy ? ", hoy" : ""}${libre ? "" : ", sin horas libres"}`}
              onClick={() => onElegir(dia)}
              className={unir(
                "relative grid aspect-square min-h-11 place-items-center rounded-control text-base font-semibold tabular-nums",
                "transition-colors duration-(--rapida)",
                "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito",
                esElegido
                  ? "bg-grafito text-papel"
                  : libre
                    ? "border border-niebla bg-papel text-tinta hover:border-grafito"
                    : "cursor-not-allowed text-niebla",
              )}
            >
              {Number(dia.slice(8))}
              {dia === hoy ? (
                <span
                  aria-hidden
                  className={unir(
                    "absolute bottom-1.5 size-1 rounded-full",
                    esElegido ? "bg-papel" : "bg-gris",
                  )}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
