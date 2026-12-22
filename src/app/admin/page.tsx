import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ahoraMs } from "@/compartido/reloj";
import { RUTAS, rutaCitasPanel } from "@/compartido/rutas";
import { IconoTelefono } from "@/compartido/ui/iconos";
import { listarCitasAdminCon, type CitaAdmin } from "@/funcionalidades/citas/datos";
import { esActiva } from "@/funcionalidades/citas/logica/estados";
import {
  diaLargo,
  hoyEn,
  horaEn,
  sumarDias,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { exigirPanel } from "@/funcionalidades/panel/acceso";
import { agruparPorDia, rangoDia } from "@/funcionalidades/panel/logica/periodos";
import { cuantas, telefonoLegible } from "@/funcionalidades/panel/logica/textos";
import { EtiquetaEstado } from "@/funcionalidades/panel/ui/estado-cita";
import { TarjetaCita } from "@/funcionalidades/panel/ui/tarjeta-cita";
import { EsqueletoLista, TituloPanel, Vacio } from "@/funcionalidades/panel/ui/titulo-panel";

export const metadata: Metadata = { title: "Hoy" };

export default function PaginaHoy() {
  return (
    <Suspense fallback={<EsqueletoLista filas={4} />}>
      <Hoy />
    </Suspense>
  );
}

const DIA = 86_400_000;

async function Hoy() {
  const db = await exigirPanel();
  const [reglas, ahora] = await Promise.all([reglasReserva(), ahoraMs()]);
  const zona = reglas.zonaHoraria;
  const hoy = hoyEn(zona, new Date(ahora));
  const [deHoy, proximas] = await Promise.all([
    listarCitasAdminCon(db, rangoDia(hoy, zona)),
    // Lo que queda por delante (las reservas se abren con como mucho 60 días).
    listarCitasAdminCon(db, {
      desde: new Date(ahora).toISOString(),
      hasta: new Date(ahora + 62 * DIA).toISOString(),
    }),
  ]);
  if (!deHoy.ok || !proximas.ok) throw new Error("No se pudo cargar la agenda");

  const agenda = deHoy.datos.filter((c) => c.estado !== "cancelada");
  const canceladasHoy = deHoy.datos.length - agenda.length;
  const siguiente = proximas.datos.find((c) => esActiva(c.estado) && Date.parse(c.inicio) >= ahora);
  const porConfirmar = proximas.datos.filter((c) => c.estado === "pendiente");

  return (
    <>
      <TituloPanel
        titulo="Hoy"
        detalle={
          <>
            {diaLargo(hoy)} ·{" "}
            <a href="#agenda" className="underline decoration-1 underline-offset-4">
              {cuantas(agenda.length, "cita")}
            </a>
            {porConfirmar.length ? (
              <>
                {" "}
                ·{" "}
                <a
                  href="#por-confirmar"
                  className="font-semibold text-aviso underline decoration-1 underline-offset-4"
                >
                  {porConfirmar.length} por confirmar
                </a>
              </>
            ) : null}
          </>
        }
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-12">
        <div className="grid content-start gap-10 lg:order-2">
          <ProximaCita cita={siguiente} zona={zona} hoy={hoy} />
          <PorConfirmar citas={porConfirmar} zona={zona} hoy={hoy} ahora={ahora} />
        </div>
        <Agenda citas={agenda} canceladas={canceladasHoy} zona={zona} ahora={ahora} hoy={hoy} />
      </div>
    </>
  );
}

const nombreDia = (dia: Fecha, hoy: Fecha) =>
  dia === hoy ? "Hoy" : dia === sumarDias(hoy, 1) ? "Mañana" : diaLargo(dia);

function ProximaCita({
  cita,
  zona,
  hoy,
}: {
  cita: CitaAdmin | undefined;
  zona: string;
  hoy: Fecha;
}) {
  return (
    <section aria-labelledby="titulo-proxima" className="grid gap-3">
      <h2 id="titulo-proxima" className="text-xl font-bold text-tinta">
        Próxima cita
      </h2>
      {cita ? (
        <article className="grid gap-4 rounded-panel bg-grafito p-5 text-papel sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <p className="grid">
              <span className="text-sm font-semibold text-niebla first-letter:uppercase">
                {nombreDia(hoyEn(zona, new Date(cita.inicio)), hoy)}
              </span>
              <span className="text-5xl leading-none font-bold tracking-tight tabular-nums">
                {horaEn(cita.inicio, zona)}
              </span>
            </p>
            <EtiquetaEstado estado={cita.estado} className="bg-papel" />
          </div>
          <div className="grid gap-1">
            <p className="text-xl font-bold">{cita.cliente.nombre}</p>
            <p className="text-niebla">
              {cita.servicioNombre} · hasta las {horaEn(cita.fin, zona)}
            </p>
          </div>
          {cita.cliente.telefono ? (
            <a
              href={`tel:${cita.cliente.telefono}`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control border border-papel/40 font-bold tabular-nums hover:bg-papel hover:text-grafito focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-papel"
            >
              <IconoTelefono />
              <span className="sr-only">Llamar a {cita.cliente.nombre}: </span>
              {telefonoLegible(cita.cliente.telefono)}
            </a>
          ) : null}
        </article>
      ) : (
        <Vacio>No hay más citas por delante.</Vacio>
      )}
    </section>
  );
}

function PorConfirmar({
  citas,
  zona,
  hoy,
  ahora,
}: {
  citas: CitaAdmin[];
  zona: string;
  hoy: Fecha;
  ahora: number;
}) {
  const grupos = agruparPorDia(citas, zona);
  return (
    <section
      id="por-confirmar"
      aria-labelledby="titulo-por-confirmar"
      className="grid scroll-mt-20 gap-3"
    >
      <h2
        id="titulo-por-confirmar"
        className="flex items-baseline gap-2 text-xl font-bold text-tinta"
      >
        Por confirmar
        {citas.length ? (
          <span className="text-base font-semibold text-aviso">{citas.length}</span>
        ) : null}
      </h2>
      {citas.length ? (
        [...grupos].map(([dia, lista]) => (
          <div key={dia} className="grid gap-2">
            <h3 className="text-sm font-semibold text-gris first-letter:uppercase">
              {nombreDia(dia, hoy)}
            </h3>
            <ul className="grid gap-2">
              {lista.map((cita) => (
                <li key={cita.id}>
                  <TarjetaCita cita={cita} zona={zona} ahora={ahora} />
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <Vacio>Nada pendiente: todas las solicitudes están contestadas.</Vacio>
      )}
    </section>
  );
}

function Agenda({
  citas,
  canceladas,
  zona,
  ahora,
  hoy,
}: {
  citas: CitaAdmin[];
  canceladas: number;
  zona: string;
  ahora: number;
  hoy: Fecha;
}) {
  // La marca de «ahora» va antes de la primera cita que aún no ha terminado.
  const posicionAhora = citas.findIndex((c) => Date.parse(c.fin) > ahora);
  const marca = (
    <li key="ahora" className="relative flex items-center gap-3 py-1 pl-1">
      <span className="size-3 rounded-full bg-grafito ring-4 ring-espejo" />
      <span className="text-sm font-bold text-grafito tabular-nums">
        Ahora, {horaEn(new Date(ahora).toISOString(), zona)}
      </span>
      <span className="h-px flex-1 bg-grafito" />
    </li>
  );
  return (
    <section
      id="agenda"
      aria-labelledby="titulo-agenda"
      className="grid scroll-mt-20 content-start gap-3 lg:order-1"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="titulo-agenda" className="text-xl font-bold text-tinta">
          Agenda de hoy
        </h2>
        <Link
          href={rutaCitasPanel({ vista: "dia", fecha: hoy })}
          className="text-[0.95rem] font-semibold underline decoration-1 underline-offset-4"
        >
          Ver en Citas
        </Link>
      </div>
      {citas.length ? (
        <ol className="relative grid gap-3 before:absolute before:top-2 before:bottom-2 before:left-[0.69rem] before:w-px before:bg-niebla">
          {citas.flatMap((cita, i) => [
            i === posicionAhora ? marca : null,
            <li
              key={cita.id}
              className="relative pl-7 before:absolute before:top-7 before:left-[0.69rem] before:h-px before:w-3 before:bg-niebla"
            >
              <TarjetaCita cita={cita} zona={zona} ahora={ahora} />
            </li>,
          ])}
          {posicionAhora === -1 ? marca : null}
        </ol>
      ) : (
        <Vacio>Hoy no hay citas.</Vacio>
      )}
      {canceladas ? (
        <p className="text-sm text-gris">
          Y {cuantas(canceladas, "cita cancelada", "citas canceladas")} hoy (en{" "}
          <Link
            href={rutaCitasPanel({ vista: "dia", fecha: hoy })}
            className="underline underline-offset-4"
          >
            Citas
          </Link>
          ).
        </p>
      ) : null}
      <p className="text-sm text-gris">
        Las próximas semanas, en{" "}
        <Link href={RUTAS.panelCitas} className="underline underline-offset-4">
          Citas
        </Link>
        .
      </p>
    </section>
  );
}
