import Link from "next/link";
import type { ComponentProps } from "react";
import { estilosBoton } from "@/compartido/ui/boton";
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
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { cuantas, enlaceWhatsapp, telefonoLegible } from "../logica/textos";
import { dentroDe, MAX_ATRAS, rutaPanel, type Consulta } from "../logica/vista";
import { AccionesCita, EstadoCitaAbierta } from "./acciones-cita";
import { EnfocarAlAbrir } from "./enfocar-al-abrir";
import { EtiquetaEstado } from "./estado-cita";
import { FormularioApuntar } from "./formulario-apuntar";
import { PanelLateral } from "./panel-lateral";
import type { Pendiente } from "./por-confirmar";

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
              <span className="max-md:sr-only">Llamar</span>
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

/** Lo que necesita la lista «Por confirmar», ya escrito para la pantalla. */
export function aPendientes(
  citas: CitaAdmin[],
  { consulta, zona, hoy, ahora }: Comunes,
): Pendiente[] {
  const lista = citas.map((cita) => ({
    id: cita.id,
    nombre: cita.cliente.nombre,
    dia: nombreDia(fechaDe(cita.inicio, zona), hoy),
    hora: horaEn(cita.inicio, zona),
    cuando: diaYHora(cita.inicio, zona),
    servicio: cita.servicioNombre,
    pasada: Date.parse(cita.inicio) < ahora,
    href: abrir(cita, consulta, zona),
  }));
  // Primero las que se está a tiempo de contestar; al final, las que ya pasaron sin respuesta.
  return [...lista.filter((c) => !c.pasada), ...lista.filter((c) => c.pasada)];
}

export function ApuntarCita({ consulta, hoy, ...resto }: ComponentProps<typeof FormularioApuntar>) {
  return (
    <PanelLateral
      idTitulo="titulo-apuntar"
      titulo={<span className="titular text-[1.9rem] leading-tight">Apuntar cita</span>}
      cerrar={rutaPanel({ ...consulta, apuntar: false, hora: undefined })}
      volverA="[data-apuntar]"
    >
      <FormularioApuntar consulta={consulta} hoy={hoy} {...resto} />
    </PanelLateral>
  );
}

export function CitaAbierta({ cita, consulta, zona, ahora }: Comunes & { cita: CitaAdmin }) {
  const { nombre, telefono } = cita.cliente;
  const whatsapp = telefono ? enlaceWhatsapp(telefono) : null;
  const paraAcciones = {
    id: cita.id,
    estado: cita.estado,
    cliente: nombre,
    cuando: diaYHora(cita.inicio, zona),
  };
  return (
    <PanelLateral
      idTitulo="titulo-cita"
      titulo={
        <>
          <span className="font-semibold text-gris">
            {mayuscula(diaLargo(fechaDe(cita.inicio, zona)))}
          </span>
          <span className="titular text-[clamp(1.9rem,1rem+1.4vw,2.9rem)] leading-none whitespace-nowrap">
            {horaEn(cita.inicio, zona)} a {horaEn(cita.fin, zona)}
          </span>
        </>
      }
      cerrar={rutaPanel({ ...consulta, cita: undefined })}
      textoCerrar={consulta.busqueda ? "Volver" : "Cerrar"}
      volverA={`[data-cita="${cita.id}"]`}
    >
      <div className="grid justify-items-start gap-1">
        <p className="text-2xl font-bold wrap-anywhere text-tinta">{nombre}</p>
        <p className="text-lg text-gris">
          {cita.servicioNombre}, {formatearDuracion(cita.duracionMinutos)},{" "}
          {formatearPrecio(cita.precioCentimos)}
        </p>
        <p className="text-lg tabular-nums">
          {telefono ? telefonoLegible(telefono) : <span className="text-gris">Sin teléfono</span>}
        </p>
        <div className="mt-2">
          <EstadoCitaAbierta key={cita.id} cita={paraAcciones} />
          {cita.porTelefono ? (
            <p className="mt-2 text-gris">La apuntaste tú, sin cuenta en la web.</p>
          ) : null}
        </div>
      </div>
      {telefono ? (
        <div className="flex gap-3 *:flex-1">
          <a href={`tel:${telefono}`} className={estilosBoton("secundario")}>
            <IconoTelefono />
            Llamar
            <span className="sr-only"> a {nombre}</span>
          </a>
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={estilosBoton("secundario")}
            >
              WhatsApp
              <span className="sr-only"> a {nombre} (se abre aparte)</span>
            </a>
          ) : null}
        </div>
      ) : null}
      {/* Con `key`, al abrir otra cita se cierra la confirmación que hubiera a medias: si no, el
          mismo diálogo pasaría a cancelar la cita nueva. */}
      <AccionesCita key={cita.id} cita={paraAcciones} empezada={Date.parse(cita.inicio) <= ahora} />
    </PanelLateral>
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
