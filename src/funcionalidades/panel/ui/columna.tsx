import Link from "next/link";
import { IconoCerrar, IconoTelefono } from "@/compartido/ui/iconos";
import { unir } from "@/compartido/ui/unir";
import type { CitaAdmin } from "@/funcionalidades/citas/datos";
import {
  diaLargo,
  diaYHora,
  fechaDe,
  horaEn,
  sumarDias,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";
import { formatearDuracion } from "@/funcionalidades/servicios/logica/formato";
import { cuantas } from "../logica/textos";
import { dentroDe, MAX_ATRAS, rutaPanel, type Consulta } from "../logica/vista";
import { AccionesCita } from "./acciones-cita";
import { EnfocarAlAbrir } from "./enfocar-al-abrir";
import { EtiquetaEstado } from "./estado-cita";
import { TarjetaCita } from "./tarjeta-cita";

// Columna lateral del calendario: arriba, la próxima cita (o lo que se haya buscado o abierto);
// debajo, siempre, lo que falta por confirmar.

type Comunes = { consulta: Consulta; zona: string; hoy: Fecha; ahora: number };

const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);
const nombreDia = (dia: Fecha, hoy: Fecha) =>
  dia === hoy ? "Hoy" : dia === sumarDias(hoy, 1) ? "Mañana" : mayuscula(diaLargo(dia));

/** Abre la cita en su día, sin cambiar de vista (desde el mes, en la vista de día). */
const abrir = (cita: CitaAdmin, consulta: Consulta, zona: string) =>
  rutaPanel({
    ...consulta,
    vista: consulta.vista === "mes" ? "dia" : consulta.vista,
    fecha: fechaDe(cita.inicio, zona),
    cita: cita.id,
  });

const enlace =
  "rounded-control font-semibold underline decoration-1 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito";

export function ProximaCita({
  cita,
  pendientes,
  zona,
  hoy,
  ahora,
}: Comunes & { cita: CitaAdmin | undefined; pendientes: number }) {
  const dia = cita ? fechaDe(cita.inicio, zona) : hoy;
  return (
    <section aria-labelledby="titulo-proxima" className="proxima">
      <h2 id="titulo-proxima" className="cuando">
        Próxima cita
        {cita
          ? `, ${dia === hoy ? dentroDe(cita.inicio, ahora) : nombreDia(dia, hoy).toLowerCase()}`
          : null}
      </h2>
      {cita ? (
        <>
          <p className="reloj titular">{horaEn(cita.inicio, zona)}</p>
          <div className="quien">
            <p className="text-xl font-bold xl:text-2xl">{cita.cliente.nombre}</p>
            <p className="text-niebla">
              {cita.servicioNombre}, {formatearDuracion(cita.duracionMinutos)}
            </p>
            {cita.estado === "pendiente" ? (
              <EtiquetaEstado estado={cita.estado} className="mt-1 justify-self-start" />
            ) : null}
          </div>
          {cita.cliente.telefono ? (
            <a
              href={`tel:${cita.cliente.telefono}`}
              className="llamar inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-papel px-5 font-bold text-tinta transition-colors duration-(--media) hover:bg-humo focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-papel"
            >
              <IconoTelefono />
              Llamar
              <span className="sr-only"> a {cita.cliente.nombre}</span>
            </a>
          ) : null}
        </>
      ) : (
        <p className="quien text-lg font-semibold">No hay más citas por delante.</p>
      )}
      {pendientes ? (
        // Con la pantalla estrecha la lista queda debajo del calendario: aquí está el atajo.
        <a href="#por-confirmar" className="atajo">
          <span data-estado="pendiente" className="estado rounded-control px-2 tabular-nums">
            {pendientes}
          </span>
          por confirmar
        </a>
      ) : null}
    </section>
  );
}

export function PorConfirmar({
  citas,
  consulta,
  zona,
  hoy,
  ahora,
}: Comunes & { citas: CitaAdmin[] }) {
  // Primero las que se está a tiempo de contestar; al final, las que ya pasaron sin respuesta.
  const pasada = (c: CitaAdmin) => Date.parse(c.inicio) < ahora;
  const orden = [...citas.filter((c) => !pasada(c)), ...citas.filter(pasada)];
  return (
    <section id="por-confirmar" aria-labelledby="titulo-por-confirmar" className="por-confirmar">
      <h2
        id="titulo-por-confirmar"
        tabIndex={-1}
        className="flex items-center gap-3 text-tinta focus-visible:outline-none"
      >
        <span className="titular text-[1.75rem] leading-none">Por confirmar</span>
        <span
          data-estado={citas.length ? "pendiente" : "completada"}
          className="estado min-w-9 rounded-control px-2 py-1 text-center text-lg leading-none font-bold tabular-nums"
        >
          {citas.length}
        </span>
      </h2>
      {orden.length ? (
        <ul className="mt-4 grid gap-2.5 md:max-xl:grid-cols-2">
          {orden.map((cita) => (
            <li
              key={cita.id}
              className="flex items-center justify-between gap-3 rounded-panel border border-niebla p-4"
            >
              <div className="grid min-w-0 gap-0.5">
                <Link
                  href={abrir(cita, consulta, zona)}
                  scroll={false}
                  className={unir(enlace, "truncate text-lg text-tinta")}
                >
                  {cita.cliente.nombre}
                </Link>
                <p className="text-gris">
                  {nombreDia(fechaDe(cita.inicio, zona), hoy)}, {horaEn(cita.inicio, zona)}
                </p>
                <p className="truncate text-gris">{cita.servicioNombre}</p>
                {pasada(cita) ? (
                  <p className="text-sm font-semibold text-aviso">Ya ha pasado sin contestar</p>
                ) : null}
              </div>
              <AccionesCita
                soloConfirmar
                empezada={pasada(cita)}
                cita={{
                  id: cita.id,
                  estado: cita.estado,
                  cliente: cita.cliente.nombre,
                  cuando: diaYHora(cita.inicio, zona),
                }}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-gris">Todas las solicitudes están contestadas.</p>
      )}
    </section>
  );
}

export function CitaAbierta({ cita, consulta, zona, hoy, ahora }: Comunes & { cita: CitaAdmin }) {
  const cerrar = rutaPanel({ ...consulta, cita: undefined });
  return (
    <section aria-labelledby="titulo-cita" className="grid content-start gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="titulo-cita"
          tabIndex={-1}
          className="scroll-mt-28 text-lg font-bold text-tinta focus-visible:outline-none"
        >
          {nombreDia(fechaDe(cita.inicio, zona), hoy)}
        </h2>
        <Link
          href={cerrar}
          scroll={false}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 font-semibold hover:bg-espejo focus-visible:outline-3 focus-visible:outline-grafito"
        >
          {consulta.busqueda ? "Volver a los resultados" : "Cerrar"}
          <IconoCerrar />
        </Link>
      </div>
      <TarjetaCita cita={cita} zona={zona} ahora={ahora} />
      <EnfocarAlAbrir id="titulo-cita" clave={cita.id} />
    </section>
  );
}

export function Resultados({
  citas,
  consulta,
  zona,
  hoy,
  ahora,
}: Comunes & { citas: CitaAdmin[] }) {
  const viene = (c: CitaAdmin) => Date.parse(c.fin) > ahora;
  const grupos = [
    { titulo: "Próximas", lista: citas.filter(viene) },
    { titulo: "Anteriores", lista: citas.filter((c) => !viene(c)).reverse() },
  ].filter((g) => g.lista.length);
  const meses = 3 * consulta.atras;
  return (
    <section aria-labelledby="titulo-resultados" className="grid content-start gap-4">
      <div className="flex items-start justify-between gap-3">
        <h2
          id="titulo-resultados"
          tabIndex={-1}
          className="min-w-0 scroll-mt-28 text-lg font-bold wrap-anywhere text-tinta focus-visible:outline-none"
        >
          {citas.length ? cuantas(citas.length, "cita") : "Ninguna cita"} de «{consulta.busqueda}»
          {consulta.estado ? <span className="font-normal"> con el filtro puesto</span> : null}
        </h2>
        <Link
          href={rutaPanel({ ...consulta, busqueda: undefined, atras: undefined })}
          scroll={false}
          className="-mt-2 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-control px-2 font-semibold hover:bg-espejo focus-visible:outline-3 focus-visible:outline-grafito"
        >
          Quitar
          <span className="sr-only"> la búsqueda</span>
          <IconoCerrar />
        </Link>
      </div>
      {grupos.map(({ titulo, lista }) => (
        <div key={titulo} className="grid gap-1.5">
          <h3 className="font-semibold text-gris">{titulo}</h3>
          <ul className="grid border-t border-humo md:max-xl:grid-cols-2 md:max-xl:gap-x-6">
            {lista.map((cita) => (
              <li key={cita.id} className="border-b border-humo">
                <Link
                  href={abrir(cita, consulta, zona)}
                  scroll={false}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-control py-2.5 hover:bg-espejo focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-grafito"
                >
                  <span className="truncate font-bold text-tinta">{cita.cliente.nombre}</span>
                  <EtiquetaEstado estado={cita.estado} className="row-span-2" />
                  <span className="text-gris">
                    {nombreDia(fechaDe(cita.inicio, zona), hoy)}, {horaEn(cita.inicio, zona)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="text-gris">
        Busca en lo que viene y en los últimos {meses} meses.{" "}
        {consulta.atras < MAX_ATRAS ? (
          <Link
            href={rutaPanel({ ...consulta, atras: consulta.atras + 1 })}
            scroll={false}
            className={unir(enlace, "text-tinta")}
          >
            Buscar más atrás
          </Link>
        ) : null}
      </p>
      <EnfocarAlAbrir id="titulo-resultados" clave={`${consulta.busqueda}-${consulta.atras}`} />
    </section>
  );
}
