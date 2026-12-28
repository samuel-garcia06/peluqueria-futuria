import Link from "next/link";
import type { CSSProperties } from "react";
import { unir } from "@/compartido/ui/unir";
import type { CitaAdmin } from "@/funcionalidades/citas/datos";
import {
  diaLargo,
  diaSemanaCorto,
  horaEn,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";
import type { FranjaSemanal } from "@/funcionalidades/horario/logica/apertura";
import { formatearDuracion } from "@/funcionalidades/servicios/logica/formato";
import {
  conTramo,
  crearEscala,
  enCss,
  horasVisibles,
  minutosEn,
  ratoLibre,
  repartir,
  type Colocada,
  type Escala,
  type JornadaDia,
  type Tramo,
} from "../logica/rejilla";
import { telefonoLegible } from "../logica/textos";
import { rutaPanel, type Consulta } from "../logica/vista";
import { ESTADO_PANEL } from "./estado-cita";

type Props = {
  dias: JornadaDia[];
  citas: CitaAdmin[];
  franjas: FranjaSemanal[];
  consulta: Consulta;
  zona: string;
  hoy: Fecha;
  ahora: number;
};

const hora = (minuto: number) =>
  `${Math.floor(minuto / 60)}:${String(minuto % 60).padStart(2, "0")}`;

// Semana y día: una columna por día y las citas a su hora. Las posiciones se calculan en el
// servidor (logica/rejilla.ts); el aspecto está en estilos/panel.css.
export function CalendarioHoras({ dias, citas, franjas, consulta, zona, hoy, ahora }: Props) {
  const situadas = conTramo(citas, zona).map((c) => ({
    ...c,
    cancelada: c.cita.estado === "cancelada",
  }));
  const visibles = horasVisibles(franjas, situadas);
  const escala = crearEscala(visibles, situadas);
  const limites: Tramo = { desde: visibles.desde * 60, hasta: visibles.hasta * 60 };
  const horas = Array.from(
    { length: visibles.hasta - visibles.desde + 1 },
    (_, i) => limites.desde + i * 60,
  );
  const minutoAhora = minutosEn(new Date(ahora).toISOString(), zona);
  const marcaAhora =
    dias.some((d) => d.fecha === hoy) &&
    minutoAhora >= limites.desde &&
    minutoAhora <= limites.hasta;

  const delDia = (fecha: Fecha) => situadas.filter((c) => c.fecha === fecha);
  // Los días que nunca se abre (el fin de semana) se quedan en una tira, salvo que tengan citas.
  const estrecho = (d: JornadaDia) =>
    dias.length > 1 && d.sinHorario && !delDia(d.fecha).length && dias.some((x) => !x.sinHorario);
  const conRotulo = dias.find((d) => !d.cerrado && d.descansos.length)?.fecha;

  return (
    <div
      className="rejilla"
      data-vista={consulta.vista}
      style={
        {
          "--horas": visibles.hasta - visibles.desde,
          "--alto": enCss(escala.hastaMinuto(limites.hasta)),
          gridTemplateColumns: `var(--eje) ${dias
            .map((d) => (estrecho(d) ? "var(--estrecha)" : "minmax(var(--minima), 1fr)"))
            .join(" ")}`,
        } as CSSProperties
      }
    >
      <div aria-hidden className="eje">
        {horas.map((m) =>
          // La etiqueta de la hora actual taparía la de una hora en punto muy cercana.
          marcaAhora && Math.abs(m - minutoAhora) < 15 ? null : (
            <span key={m} style={{ top: enCss(escala.hastaMinuto(m)) }}>
              {hora(m)}
            </span>
          ),
        )}
        {marcaAhora ? (
          <span className="etiqueta-ahora" style={{ top: enCss(escala.hastaMinuto(minutoAhora)) }}>
            {hora(minutoAhora)}
          </span>
        ) : null}
      </div>
      <div aria-hidden className="lineas">
        {horas.map((m) => (
          <span key={m} style={{ top: enCss(escala.hastaMinuto(m)) }} />
        ))}
      </div>
      {dias.map((dia) => (
        <Columna
          key={dia.fecha}
          dia={dia}
          citas={repartir(delDia(dia.fecha))}
          escala={escala}
          limites={limites}
          estrecha={estrecho(dia)}
          rotularDescanso={dia.fecha === conRotulo}
          minutoAhora={marcaAhora && dia.fecha === hoy ? minutoAhora : null}
          consulta={consulta}
          zona={zona}
          hoy={hoy}
        />
      ))}
    </div>
  );
}

type Situada = Colocada<{
  cita: CitaAdmin;
  fecha: Fecha;
  desde: number;
  hasta: number;
  cancelada: boolean;
}>;

function Columna({
  dia,
  citas,
  escala,
  limites,
  estrecha,
  rotularDescanso,
  minutoAhora,
  consulta,
  zona,
  hoy,
}: {
  dia: JornadaDia;
  citas: Situada[];
  escala: Escala;
  limites: Tramo;
  estrecha: boolean;
  rotularDescanso: boolean;
  minutoAhora: number | null;
  consulta: Consulta;
  zona: string;
  hoy: Fecha;
}) {
  const enSemana = consulta.vista === "semana";
  const sitio = (t: Tramo) => ({
    top: enCss(escala.hastaMinuto(Math.max(t.desde, limites.desde))),
    height: enCss(
      escala.alto({
        desde: Math.max(t.desde, limites.desde),
        hasta: Math.min(t.hasta, limites.hasta),
      }),
    ),
  });
  const seVe = (t: Tramo) => t.desde < limites.hasta && t.hasta > limites.desde;
  // Antes de abrir y después de cerrar: mismo gris que el descanso, sin rótulo.
  const extremos: Tramo[] = dia.cerrado
    ? []
    : [
        {
          desde: limites.desde,
          hasta: Math.min(dia.abierto[0]!.desde, ...dia.cierres.map((c) => c.desde)),
        },
        {
          desde: Math.max(dia.abierto.at(-1)!.hasta, ...dia.cierres.map((c) => c.hasta)),
          hasta: limites.hasta,
        },
      ].filter((t) => t.hasta > t.desde);
  const rotulo = dia.cerrado && !estrecha ? ratoLibre(limites, citas, 45) : null;
  const nombre = diaLargo(dia.fecha);

  return (
    <section
      aria-label={`${nombre}${dia.cerrado ? `, cerrado${dia.motivo ? `, ${dia.motivo}` : ""}` : ""}`}
      className={unir("dia-rejilla", estrecha && "dia-estrecho")}
    >
      {enSemana ? (
        <h2 className="cabeza-dia">
          <Link
            href={rutaPanel({ ...consulta, vista: "dia", fecha: dia.fecha, cita: undefined })}
            aria-label={`Ver ${dia.fecha === hoy ? "hoy, " : ""}${nombre}`}
            aria-current={dia.fecha === hoy ? "date" : undefined}
          >
            <span>{dia.fecha === hoy ? "Hoy" : diaSemanaCorto(dia.fecha)}</span>
            <b>{Number(dia.fecha.slice(8))}</b>
          </Link>
        </h2>
      ) : null}
      <div className="cuerpo-dia">
        {dia.cerrado ? <div className="rayado inset-0" /> : null}
        {extremos.map((t) => (
          <div key={t.desde} className="fuera" style={sitio(t)} />
        ))}
        {dia.cerrado
          ? null
          : dia.descansos.map((t) => (
              <div key={t.desde} className="fuera" style={sitio(t)}>
                {rotularDescanso ? <span>Descanso</span> : null}
              </div>
            ))}
        {dia.cierres.filter(seVe).map((t) => (
          <div key={t.desde} className="rayado" style={sitio(t)}>
            <RotuloCierre motivo={t.motivo} />
          </div>
        ))}
        {rotulo ? (
          <div className="absolute inset-x-0" style={{ top: sitio(rotulo).top }}>
            <RotuloCierre motivo={dia.motivo} />
          </div>
        ) : null}
        {!citas.length && !enSemana && !dia.cerrado ? (
          <p className="sin-citas" style={{ top: sitio(dia.abierto[0]!).top }}>
            Ninguna cita este día.
          </p>
        ) : null}
        <ol>
          {citas.map((c) => (
            <li
              key={c.cita.id}
              className="absolute"
              style={{ ...sitio(c), left: `${c.izquierda * 100}%`, width: `${c.ancho * 100}%` }}
            >
              <BloqueCita situada={c} consulta={consulta} zona={zona} />
            </li>
          ))}
        </ol>
        {minutoAhora === null ? null : (
          <div
            aria-hidden
            className="linea-ahora"
            style={{ top: enCss(escala.hastaMinuto(minutoAhora)) }}
          />
        )}
      </div>
    </section>
  );
}

const RotuloCierre = ({ motivo }: { motivo: string }) => (
  <p className="rotulo-cierre">
    <b>Cerrado</b>
    {motivo ? <span>{motivo}</span> : null}
  </p>
);

function BloqueCita({
  situada: { cita, desde, hasta },
  consulta,
  zona,
}: {
  situada: Situada;
  consulta: Consulta;
  zona: string;
}) {
  const minutos = hasta - desde;
  const estado = ESTADO_PANEL[cita.estado].texto;
  const enDia = consulta.vista === "dia";
  const inicio = horaEn(cita.inicio, zona);
  return (
    <Link
      href={rutaPanel({ ...consulta, cita: cita.id })}
      scroll={false}
      data-estado={cita.estado}
      data-alto={minutos < 45 ? "linea" : minutos < 90 ? "medio" : "bloque"}
      // Con un filtro puesto, las demás no desaparecen: parecería que hay hueco.
      data-atenuada={(consulta.estado && consulta.estado !== cita.estado) || undefined}
      aria-current={consulta.cita === cita.id || undefined}
      aria-label={`${inicio} ${cita.cliente.nombre}, ${cita.servicioNombre}, hasta las ${horaEn(cita.fin, zona)}, ${estado.toLowerCase()}`}
      className="cita estado"
    >
      <span className="quien">
        <b>{inicio}</b> {cita.cliente.nombre}
      </span>
      {cita.estado === "no_presentada" && !enDia ? <span className="falta">no vino</span> : null}
      <span className="que">
        {cita.servicioNombre}
        {enDia ? `, ${formatearDuracion(cita.duracionMinutos)}` : null}
      </span>
      {enDia ? (
        <>
          <span className="telefono">
            {cita.cliente.telefono ? telefonoLegible(cita.cliente.telefono) : null}
          </span>
          <span className="como">{estado}</span>
        </>
      ) : null}
    </Link>
  );
}
