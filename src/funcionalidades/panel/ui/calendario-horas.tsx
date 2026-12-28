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
import { BloqueCita, type DatosBloque } from "./bloque-cita";
import { HuecosDelDia } from "./borrador";

type Props = {
  dias: JornadaDia[];
  citas: CitaAdmin[];
  franjas: FranjaSemanal[];
  consulta: Consulta;
  zona: string;
  hoy: Fecha;
  ahora: number;
  /** Ratos en los que se puede apuntar una cita. */
  libresElDia: (fecha: Fecha) => Tramo[];
};

const hora = (minuto: number) =>
  `${Math.floor(minuto / 60)}:${String(minuto % 60).padStart(2, "0")}`;

// Semana y día: una columna por día y las citas a su hora. Las posiciones se calculan en el
// servidor (logica/rejilla.ts); el aspecto está en estilos/panel.css.
export function CalendarioHoras({
  dias,
  citas,
  franjas,
  consulta,
  zona,
  hoy,
  ahora,
  libresElDia,
}: Props) {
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
      // En el móvil la semana enseña solo el día elegido, con la tira de días para cambiar.
      data-otro-dia={consulta.fecha !== hoy || undefined}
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
        {horas.map((m) => (
          // La etiqueta de la hora actual taparía la de una hora en punto muy cercana.
          <span
            key={m}
            className={marcaAhora && Math.abs(m - minutoAhora) < 15 ? "tapada" : undefined}
            style={{ top: enCss(escala.hastaMinuto(m)) }}
          >
            {hora(m)}
          </span>
        ))}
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
          visibles={visibles}
          tramos={situadas.map(({ desde, hasta }) => ({ desde, hasta }))}
          libres={libresElDia(dia.fecha)}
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

const aBloque = (
  { cita, desde, hasta }: Situada,
  consulta: Consulta,
  zona: string,
): DatosBloque => ({
  id: cita.id,
  estado: cita.estado,
  nombre: cita.cliente.nombre,
  servicio: cita.servicioNombre,
  inicio: horaEn(cita.inicio, zona),
  fin: horaEn(cita.fin, zona),
  minutos: hasta - desde,
  href: rutaPanel({ ...consulta, cita: cita.id }),
  abierta: consulta.cita === cita.id,
  filtro: consulta.estado,
  detalle:
    consulta.vista === "dia"
      ? {
          duracion: formatearDuracion(cita.duracionMinutos),
          telefono: cita.cliente.telefono ? telefonoLegible(cita.cliente.telefono) : "",
        }
      : undefined,
});

function Columna({
  dia,
  citas,
  escala,
  limites,
  visibles,
  tramos,
  libres,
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
  visibles: { desde: number; hasta: number };
  tramos: Tramo[];
  libres: Tramo[];
  estrecha: boolean;
  rotularDescanso: boolean;
  minutoAhora: number | null;
  consulta: Consulta;
  zona: string;
  hoy: Fecha;
}) {
  const enSemana = consulta.vista === "semana";
  const elegido = dia.fecha === consulta.fecha;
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
  const rotulo = dia.cerrado && (!estrecha || elegido) ? ratoLibre(limites, citas, 45) : null;
  const nombre = diaLargo(dia.fecha);

  return (
    <section
      aria-label={`${nombre}${dia.cerrado ? `, cerrado${dia.motivo ? `, ${dia.motivo}` : ""}` : ""}`}
      data-elegido={elegido || undefined}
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
                {rotularDescanso || elegido ? (
                  <span className={rotularDescanso ? undefined : "md:hidden"}>Descanso</span>
                ) : null}
              </div>
            ))}
        {dia.cierres.filter(seVe).map((t) => (
          <div key={t.desde} className="rayado" style={sitio(t)}>
            <RotuloCierre motivo={t.motivo} />
          </div>
        ))}
        {rotulo ? (
          <div
            className={unir("absolute inset-x-0", estrecha && "md:hidden")}
            style={{ top: sitio(rotulo).top }}
          >
            <RotuloCierre motivo={dia.motivo} />
          </div>
        ) : null}
        {!citas.length && elegido && !dia.cerrado ? (
          <p
            className={unir("sin-citas", enSemana && "md:hidden")}
            style={{ top: sitio(dia.abierto[0]!).top }}
          >
            Ninguna cita este día.
          </p>
        ) : null}
        {libres.length ? (
          <HuecosDelDia
            fecha={dia.fecha}
            libres={libres}
            visibles={visibles}
            citas={tramos}
            consulta={consulta}
          />
        ) : null}
        <ol>
          {citas.map((c) => (
            <li
              key={c.cita.id}
              className="absolute"
              style={{ ...sitio(c), left: `${c.izquierda * 100}%`, width: `${c.ancho * 100}%` }}
            >
              <BloqueCita cita={aBloque(c, consulta, zona)} />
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
