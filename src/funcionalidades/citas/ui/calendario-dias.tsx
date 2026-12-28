"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { IconoAnterior, IconoSiguiente } from "@/compartido/ui/iconos";
import { unir } from "@/compartido/ui/unir";
import {
  diaLargo,
  diaSemanaCorto,
  mesDe,
  nombreMes,
  sumarDias,
  sumarMeses,
  type Fecha,
} from "../logica/fechas";

type Props = {
  hoy: Fecha;
  ultimoDia: Fecha;
  /** null mientras carga. */
  disponibles: Set<Fecha> | null;
  elegido: Fecha | null;
  onElegir: (dia: Fecha) => void;
};

function diasEntre(desde: Fecha, hasta: Fecha) {
  const dias: Fecha[] = [];
  for (let dia = desde; dia <= hasta; dia = sumarDias(dia, 1)) dias.push(dia);
  return dias;
}

const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Todos los días reservables en una tira que se desliza: con el dedo, con los botones de
// semana y mes, o con las flechas del teclado, que saltan entre días libres. Los días sin
// horas salen estrechos y desactivados. En móvil los días se pasan con el dedo.
export function CalendarioDias({ hoy, ultimoDia, disponibles, elegido, onElegir }: Props) {
  const tira = useRef<HTMLDivElement>(null);
  const colocada = useRef(false);
  const [mesVisible, setMesVisible] = useState(mesDe(elegido ?? hoy));
  const [extremo, setExtremo] = useState({ inicio: true, fin: false });

  const dias = diasEntre(hoy, ultimoDia);
  const libres = dias.filter((d) => disponibles?.has(d));
  const conFoco = elegido && libres.includes(elegido) ? elegido : libres[0];

  const pieza = (dia: Fecha) =>
    tira.current?.querySelector<HTMLButtonElement>(`[data-fecha="${dia}"]`);

  function deslizarA(izquierda: number, suave = true) {
    tira.current?.scrollTo({
      left: izquierda,
      behavior: suave && !sinMovimiento() ? "smooth" : "instant",
    });
  }

  // El día elegido siempre a la vista. La primera vez, sin animar.
  useEffect(() => {
    const boton = elegido && disponibles ? pieza(elegido) : null;
    const caja = tira.current;
    if (!boton || !caja) return;
    const fuera =
      boton.offsetLeft < caja.scrollLeft ||
      boton.offsetLeft + boton.offsetWidth > caja.scrollLeft + caja.clientWidth;
    if (fuera) deslizarA(boton.offsetLeft - caja.clientWidth * 0.1, colocada.current);
    colocada.current = true;
  }, [elegido, disponibles]);

  function alDeslizar() {
    const caja = tira.current;
    if (!caja) return;
    const primera = [...caja.querySelectorAll<HTMLElement>("[data-fecha]")].find(
      (b) => b.offsetLeft + b.offsetWidth / 2 >= caja.scrollLeft,
    );
    if (primera) setMesVisible(mesDe(primera.dataset.fecha!));
    const inicio = caja.scrollLeft < 4;
    const fin = caja.scrollLeft + caja.clientWidth > caja.scrollWidth - 4;
    setExtremo((e) => (e.inicio === inicio && e.fin === fin ? e : { inicio, fin }));
  }

  const pasarSemana = (sentido: 1 | -1) => {
    const caja = tira.current;
    if (caja) deslizarA(caja.scrollLeft + sentido * caja.clientWidth * 0.85);
  };
  const irAlMes = (meses: number) => {
    const primero = `${sumarMeses(mesVisible, meses)}-01`;
    const boton = pieza(primero < hoy ? hoy : primero);
    if (boton) deslizarA(boton.offsetLeft);
  };

  function mover(evento: KeyboardEvent<HTMLDivElement>) {
    const actual = (evento.target as HTMLElement).dataset.fecha;
    const indice = actual ? libres.indexOf(actual) : -1;
    if (indice < 0) return;
    const destinos: Record<string, Fecha | undefined> = {
      ArrowRight: libres[indice + 1],
      ArrowLeft: libres[indice - 1],
      ArrowDown: libres.find((d) => d >= sumarDias(actual!, 7)),
      ArrowUp: libres.findLast((d) => d <= sumarDias(actual!, -7)),
      Home: libres[0],
      End: libres.at(-1),
    };
    if (!(evento.key in destinos)) return;
    evento.preventDefault();
    const destino = destinos[evento.key];
    if (destino) pieza(destino)?.focus();
  }

  const botonSemana =
    "grid size-11 place-items-center rounded-control border border-niebla text-grafito transition-colors duration-(--rapida) hover:border-grafito active:bg-humo focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito disabled:cursor-not-allowed disabled:border-humo disabled:text-niebla";
  const botonMes =
    "min-h-11 px-2 font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-3 focus-visible:outline-grafito";

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3
          className="mr-auto text-lg font-bold text-tinta first-letter:uppercase sm:mr-0 sm:min-w-[11.5rem]"
          aria-live="polite"
        >
          {nombreMes(mesVisible)}
        </h3>
        <div className="flex gap-2 max-sm:hidden">
          <button
            type="button"
            className={botonSemana}
            disabled={extremo.inicio}
            onClick={() => pasarSemana(-1)}
          >
            <IconoAnterior />
            <span className="sr-only">Días anteriores</span>
          </button>
          <button
            type="button"
            className={botonSemana}
            disabled={extremo.fin}
            onClick={() => pasarSemana(1)}
          >
            <IconoSiguiente />
            <span className="sr-only">Días siguientes</span>
          </button>
        </div>
        <div className="flex gap-2">
          {mesVisible > mesDe(hoy) ? (
            <button type="button" className={botonMes} onClick={() => irAlMes(-1)}>
              Mes anterior
            </button>
          ) : null}
          {mesVisible < mesDe(ultimoDia) ? (
            <button type="button" className={botonMes} onClick={() => irAlMes(1)}>
              Mes siguiente
            </button>
          ) : null}
        </div>
      </div>

      <div
        ref={tira}
        role="group"
        aria-label={`Días de ${nombreMes(mesDe(hoy))} a ${nombreMes(mesDe(ultimoDia))}`}
        onKeyDown={mover}
        onScroll={alDeslizar}
        className="tira-dias"
      >
        {dias.map((dia) => {
          if (!disponibles) {
            return <span key={dia} className="dia animate-pulse bg-humo" />;
          }
          const libre = disponibles.has(dia);
          return (
            <button
              key={dia}
              type="button"
              data-fecha={dia}
              disabled={!libre}
              tabIndex={dia === conFoco ? 0 : -1}
              aria-pressed={dia === elegido}
              aria-label={`${diaLargo(dia)}${dia === hoy ? ", hoy" : ""}${libre ? "" : ", sin horas libres"}`}
              onClick={() => onElegir(dia)}
              className={unir("dia", dia === elegido && "dia-elegido")}
            >
              <span className="first-letter:uppercase">
                {dia === hoy ? "Hoy" : diaSemanaCorto(dia)}
              </span>
              <span className="dia-numero titular">{Number(dia.slice(8))}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
