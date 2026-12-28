import Link from "next/link";
import type { CitaAdmin } from "@/funcionalidades/citas/datos";
import {
  casillasDelMes,
  diaLargo,
  diaSemanaDe,
  horaEn,
  mesDe,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";
import type { FranjaSemanal } from "@/funcionalidades/horario/logica/apertura";
import { nombreDia } from "@/funcionalidades/horario/logica/textos";
import { conTramo, horasVisibles, type JornadaDia, type Tramo } from "../logica/rejilla";
import { cuantas } from "../logica/textos";
import { rutaPanel, type Consulta } from "../logica/vista";

const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);
const POR_CONFIRMAR_A_LA_VISTA = 2;

// El mes: cuántas citas hay cada día, cuáles esperan respuesta y una tira con la jornada (de
// la apertura al cierre) donde se ve qué ratos están ocupados.
export function CalendarioMes({
  dias,
  citas,
  franjas,
  consulta,
  zona,
  hoy,
}: {
  dias: JornadaDia[];
  citas: CitaAdmin[];
  franjas: FranjaSemanal[];
  consulta: Consulta;
  zona: string;
  hoy: Fecha;
}) {
  const situadas = conTramo(citas, zona);
  const visibles = horasVisibles(franjas, situadas);
  const jornada: Tramo = { desde: visibles.desde * 60, hasta: visibles.hasta * 60 };
  const porFecha = new Map(dias.map((d) => [d.fecha, d]));
  // Una columna que no se abre nunca y no tiene citas se estrecha, como en la semana.
  const estrechas = [1, 2, 3, 4, 5, 6, 7].map((n) => {
    const suyos = dias.filter((d) => diaSemanaDe(d.fecha) === n);
    return (
      suyos.every((d) => d.sinHorario) &&
      !situadas.some((c) => suyos.some((d) => d.fecha === c.fecha))
    );
  });
  const columnas = estrechas.every(Boolean) ? estrechas.map(() => false) : estrechas;
  return (
    <div
      className="mes"
      style={{
        gridTemplateColumns: columnas
          .map((e) => (e ? "var(--estrecha)" : "minmax(0, 1fr)"))
          .join(" "),
      }}
    >
      {columnas.map((estrecha, i) => (
        <span key={i} aria-hidden className="cabeza-mes">
          <span className={estrecha ? "hidden" : "max-lg:hidden"}>
            {mayuscula(nombreDia(i + 1))}
          </span>
          <span className={estrecha ? undefined : "lg:hidden"}>
            {mayuscula(nombreDia(i + 1)).slice(0, 3)}
          </span>
        </span>
      ))}
      {casillasDelMes(mesDe(consulta.fecha)).map((fecha, i) =>
        fecha ? (
          <Casilla
            key={fecha}
            dia={porFecha.get(fecha)!}
            citas={situadas.filter((c) => c.fecha === fecha)}
            jornada={jornada}
            estrecha={columnas[i % 7]!}
            consulta={consulta}
            zona={zona}
            hoy={hoy}
          />
        ) : (
          <span key={`vacia-${i}`} />
        ),
      )}
    </div>
  );
}

function Casilla({
  dia,
  citas,
  jornada,
  estrecha,
  consulta,
  zona,
  hoy,
}: {
  dia: JornadaDia;
  citas: ({ cita: CitaAdmin } & Tramo)[];
  jornada: Tramo;
  estrecha: boolean;
  consulta: Consulta;
  zona: string;
  hoy: Fecha;
}) {
  const pendientes = citas.filter((c) => c.cita.estado === "pendiente");
  const porciento = (minutos: number) =>
    `${((minutos / (jornada.hasta - jornada.desde)) * 100).toFixed(2)}%`;
  const cierre = `Cerrado${dia.motivo ? `, ${dia.motivo}` : ""}`;
  const resumen = [
    dia.fecha === hoy ? "Hoy" : null,
    diaLargo(dia.fecha),
    dia.cerrado ? cierre.toLowerCase() : null,
    dia.cerrado && !citas.length ? null : cuantas(citas.length, "cita"),
    pendientes.length ? `${pendientes.length} por confirmar` : null,
  ].filter(Boolean);
  return (
    <Link
      href={rutaPanel({ ...consulta, vista: "dia", fecha: dia.fecha, cita: undefined })}
      aria-label={resumen.join(", ")}
      aria-current={dia.fecha === hoy ? "date" : undefined}
      data-cerrado={dia.cerrado || undefined}
      className="casilla-mes"
    >
      <span className="numero">
        <b>{Number(dia.fecha.slice(8))}</b>
        {estrecha ? null : citas.length ? (
          <span>
            {citas.length}
            <span className="max-md:hidden"> {citas.length === 1 ? "cita" : "citas"}</span>
          </span>
        ) : dia.cerrado ? (
          <span className="max-md:hidden">Cerrado</span>
        ) : null}
      </span>
      {dia.cerrado && dia.motivo && !estrecha ? (
        <span className="motivo max-md:hidden">{citas.length ? cierre : dia.motivo}</span>
      ) : null}
      {estrecha ? null : (
        <span className="tira">
          {/* Fondo: solo los ratos abiertos; el descanso y los cierres quedan en blanco. */}
          {dia.abierto.map((t) => (
            <i
              key={t.desde}
              style={{
                left: porciento(t.desde - jornada.desde),
                width: porciento(t.hasta - t.desde),
              }}
            />
          ))}
          {citas.map(({ cita, desde, hasta }) => (
            <span
              key={cita.id}
              data-estado={cita.estado}
              data-atenuada={(consulta.estado && consulta.estado !== cita.estado) || undefined}
              style={{ left: porciento(desde - jornada.desde), width: porciento(hasta - desde) }}
            />
          ))}
        </span>
      )}
      {pendientes.slice(0, POR_CONFIRMAR_A_LA_VISTA).map(({ cita }) => (
        <span key={cita.id} data-estado="pendiente" className="estado pendiente-mes">
          <b>{horaEn(cita.inicio, zona)}</b>
          <span className="max-md:hidden"> {cita.cliente.nombre}</span>
        </span>
      ))}
      {pendientes.length > POR_CONFIRMAR_A_LA_VISTA ? (
        <span className="mas-mes">
          {pendientes.length - POR_CONFIRMAR_A_LA_VISTA} más
          <span className="max-md:hidden"> por confirmar</span>
        </span>
      ) : null}
    </Link>
  );
}
