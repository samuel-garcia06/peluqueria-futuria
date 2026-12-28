import Link from "next/link";
import { IconoAnterior, IconoSiguiente } from "@/compartido/ui/iconos";
import { unir } from "@/compartido/ui/unir";
import type { CitaAdmin } from "@/funcionalidades/citas/datos";
import type { EstadoCita } from "@/funcionalidades/citas/logica/esquemas";
import {
  diaLargo,
  diaSemanaDe,
  sumarDias,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";
import type { JornadaDia } from "../logica/rejilla";
import { moverFecha, rutaPanel, tituloDe, type Consulta, type Vista } from "../logica/vista";
import { ESTADO_PANEL } from "./estado-cita";

const UNIDAD: Record<Vista, [string, string]> = {
  dia: ["Día anterior", "Día siguiente"],
  semana: ["Semana anterior", "Semana siguiente"],
  mes: ["Mes anterior", "Mes siguiente"],
};

const control =
  "grid min-h-11 min-w-11 place-items-center border border-niebla bg-papel font-semibold text-tinta transition-colors duration-(--media) hover:border-tinta hover:z-1 focus-visible:z-1 focus-visible:outline-3 focus-visible:outline-grafito";

export function CabeceraPeriodo({ consulta, hoy }: { consulta: Consulta; hoy: Fecha }) {
  // Al moverse por el calendario se cierra la cita abierta, pero la búsqueda sigue.
  const ir = (fecha: Fecha) => rutaPanel({ ...consulta, fecha, cita: undefined, hora: undefined });
  const [anterior, siguiente] = UNIDAD[consulta.vista];
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h1
        id="titulo-periodo"
        tabIndex={-1}
        className="titular text-[clamp(1.6rem,1.2rem+1.6vw,3rem)] leading-none text-tinta focus-visible:outline-none"
      >
        {consulta.vista === "semana" ? (
          <>
            <span className="max-md:hidden">{tituloDe(consulta, hoy)}</span>
            <span className="md:hidden">
              {tituloDe({ vista: "dia", fecha: consulta.fecha }, hoy)}
            </span>
          </>
        ) : (
          tituloDe(consulta, hoy)
        )}
      </h1>
      <nav
        aria-label="Moverse por el calendario"
        className={unir("flex *:-ml-px", consulta.vista !== "mes" && "max-md:hidden")}
      >
        <Link
          href={ir(moverFecha(consulta, -1))}
          scroll={false}
          className={unir(control, "rounded-l-control")}
        >
          <IconoAnterior />
          <span className="sr-only">{anterior}</span>
        </Link>
        <Link href={ir(hoy)} scroll={false} className={unir(control, "px-4")}>
          Hoy
        </Link>
        <Link
          href={ir(moverFecha(consulta, 1))}
          scroll={false}
          className={unir(control, "rounded-r-control")}
        >
          <IconoSiguiente />
          <span className="sr-only">{siguiente}</span>
        </Link>
      </nav>
    </div>
  );
}

/**
 * Solo en el móvil: los siete días de la semana, para cambiar de día con un toque. Sirve igual
 * para la vista de semana (que allí enseña un solo día) y la de día.
 */
export function TiraDias({
  consulta,
  hoy,
  dias,
  pendientes,
}: {
  consulta: Consulta;
  hoy: Fecha;
  dias: JornadaDia[];
  /** Fechas de las citas sin contestar. */
  pendientes: Fecha[];
}) {
  const ir = (fecha: Fecha) => rutaPanel({ ...consulta, fecha, cita: undefined, hora: undefined });
  const flecha =
    "grid min-h-13 place-items-center rounded-control focus-visible:outline-3 focus-visible:outline-grafito";
  return (
    <nav aria-label="Cambiar de día" className="semana-movil">
      <Link href={ir(sumarDias(consulta.fecha, -7))} scroll={false} className={flecha}>
        <IconoAnterior />
        <span className="sr-only">Semana anterior</span>
      </Link>
      {dias.map(({ fecha, cerrado }) => {
        const sinContestar = pendientes.filter((p) => p === fecha).length;
        return (
          <Link
            key={fecha}
            href={ir(fecha)}
            scroll={false}
            aria-current={fecha === consulta.fecha ? "date" : undefined}
            aria-label={[
              fecha === hoy ? "Hoy" : null,
              diaLargo(fecha),
              cerrado ? "cerrado" : null,
              sinContestar ? `${sinContestar} por confirmar` : null,
            ]
              .filter(Boolean)
              .join(", ")}
            data-cerrado={cerrado || undefined}
            data-hoy={fecha === hoy || undefined}
            className="dia-tira"
          >
            <span>{"LMXJVSD"[diaSemanaDe(fecha) - 1]}</span>
            <b>{Number(fecha.slice(8))}</b>
            {sinContestar ? <i data-estado="pendiente" className="estado" /> : null}
          </Link>
        );
      })}
      <Link href={ir(sumarDias(consulta.fecha, 7))} scroll={false} className={flecha}>
        <IconoSiguiente />
        <span className="sr-only">Semana siguiente</span>
      </Link>
    </nav>
  );
}

const FILTROS: EstadoCita[] = ["pendiente", "confirmada", "completada", "no_presentada"];

// Hace de leyenda (cada estado con su aspecto), de recuento del periodo y de filtro.
export function FiltroEstados({ consulta, citas }: { consulta: Consulta; citas: CitaAdmin[] }) {
  const cuantas = (e: EstadoCita) => citas.filter((c) => c.estado === e).length;
  const canceladas = cuantas("cancelada");
  const viendo = consulta.canceladas || consulta.estado === "cancelada";
  // En el móvil la semana enseña un solo día: el recuento de la semana confundiría.
  const recuento = unir("font-normal tabular-nums", consulta.vista === "semana" && "max-md:hidden");
  const opcion =
    "inline-flex min-h-11 whitespace-nowrap items-center gap-1.5 rounded-control px-2.5 text-[0.95rem] md:max-lg:px-2 md:max-lg:text-[0.9rem] font-semibold text-gris underline-offset-4 hover:text-tinta hover:underline focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-grafito aria-current:bg-humo aria-current:text-tinta";
  return (
    <div className="filtros-panel">
      <nav aria-label="Filtrar por estado" className="flex md:flex-wrap">
        {FILTROS.map((e) => {
          const puesto = consulta.estado === e;
          return (
            <Link
              key={e}
              // Volver a pulsar el filtro puesto lo quita.
              href={rutaPanel({ ...consulta, estado: puesto ? undefined : e, cita: undefined })}
              scroll={false}
              aria-current={puesto || undefined}
              className={opcion}
            >
              <span aria-hidden data-estado={e} className="estado size-4 rounded-[3px]" />
              {ESTADO_PANEL[e].plural}
              <span className={recuento}>{cuantas(e)}</span>
              {puesto ? <span className="sr-only">(quitar filtro)</span> : null}
            </Link>
          );
        })}
      </nav>
      <Link
        href={rutaPanel({
          ...consulta,
          canceladas: !viendo,
          estado: consulta.estado === "cancelada" ? undefined : consulta.estado,
          cita: undefined,
        })}
        scroll={false}
        className={unir(opcion, "underline decoration-1")}
      >
        {viendo ? "Ocultar canceladas" : "Ver canceladas"}
        <span className={recuento}>{canceladas}</span>
      </Link>
    </div>
  );
}
