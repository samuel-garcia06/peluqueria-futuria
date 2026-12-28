import type { Metadata } from "next";
import { Suspense } from "react";
import { ahoraMs } from "@/compartido/reloj";
import { EnlaceBoton } from "@/compartido/ui/boton";
import { serviciosPublicos } from "@/funcionalidades/servicios/publico";
import { Aviso } from "@/compartido/ui/aviso";
import type { CitaAdmin } from "@/funcionalidades/citas/datos";
import { esActiva } from "@/funcionalidades/citas/logica/estados";
import {
  fechaDe,
  hoyEn,
  lunesDe,
  sumarDias,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";
import { listarCierresAdminCon, listarHorarioCon } from "@/funcionalidades/horario/datos";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { exigirPanel, tituloDelPanel } from "@/funcionalidades/panel/acceso";
import { buscarCitas, citasEntre, citasPorDelante } from "@/funcionalidades/panel/datos";
import { ratosLibres } from "@/funcionalidades/panel/logica/apuntar";
import { conTramo, jornadaDe, minutosEn } from "@/funcionalidades/panel/logica/rejilla";
import { diasDeVista, leerConsulta, rutaPanel } from "@/funcionalidades/panel/logica/vista";
import {
  CabeceraPeriodo,
  FiltroEstados,
  TiraDias,
} from "@/funcionalidades/panel/ui/cabecera-periodo";
import { ProveedorBorrador } from "@/funcionalidades/panel/ui/borrador";
import { ProveedorCambios } from "@/funcionalidades/panel/ui/cambios";
import { CalendarioHoras } from "@/funcionalidades/panel/ui/calendario-horas";
import { CalendarioMes } from "@/funcionalidades/panel/ui/calendario-mes";
import {
  aPendientes,
  ApuntarCita,
  CitaAbierta,
  ProximaCita,
  Resultados,
} from "@/funcionalidades/panel/ui/columna";
import { PorConfirmar } from "@/funcionalidades/panel/ui/por-confirmar";

export const generateMetadata = (): Promise<Metadata> => tituloDelPanel("Calendario");

export default function PaginaCalendario({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<EsqueletoCalendario />}>
      <Calendario parametros={searchParams} />
    </Suspense>
  );
}

async function Calendario({ parametros }: { parametros: PageProps<"/admin">["searchParams"] }) {
  const db = await exigirPanel();
  const [p, reglas, ahora] = await Promise.all([parametros, reglasReserva(), ahoraMs()]);
  const zona = reglas.zonaHoraria;
  const hoy = hoyEn(zona, new Date(ahora));
  const pedida = leerConsulta(p, hoy);
  // Solo se apunta desde hoy hasta donde llega la reserva: fuera de ahí, el día más cercano.
  const ultimoDia = sumarDias(hoy, reglas.diasVista);
  const dentro = pedida.fecha < hoy ? hoy : pedida.fecha > ultimoDia ? ultimoDia : pedida.fecha;
  const consulta =
    pedida.apuntar && dentro !== pedida.fecha
      ? { ...pedida, fecha: dentro, hora: undefined }
      : pedida;
  const { primero, cuantos } = diasDeVista(consulta);

  const [citas, porDelante, franjas, cierres, resultados, servicios] = await Promise.all([
    citasEntre(db, primero, cuantos, zona),
    citasPorDelante(db, ahora),
    listarHorarioCon(db),
    listarCierresAdminCon(db),
    consulta.busqueda ? buscarCitas(db, consulta, hoy, zona) : null,
    consulta.apuntar ? serviciosPublicos() : null,
  ]);
  if (!citas.ok || !porDelante.ok || !franjas.ok || !cierres.ok) {
    throw new Error("No se pudo cargar el calendario");
  }

  const dias = Array.from({ length: cuantos }, (_, i) =>
    jornadaDe(sumarDias(primero, i), franjas.datos, cierres.datos, zona),
  );
  const conCanceladas = consulta.canceladas || consulta.estado === "cancelada";
  const visibles = citas.datos.filter((c) => conCanceladas || c.estado !== "cancelada");
  const abierta = consulta.cita ? citas.datos.find((c) => c.id === consulta.cita) : undefined;
  const { pendientes, confirmadas } = porDelante.datos;
  const siguiente = [...pendientes, ...confirmadas]
    .filter((c) => esActiva(c.estado) && Date.parse(c.inicio) >= ahora)
    .sort((a: CitaAdmin, b: CitaAdmin) => Date.parse(a.inicio) - Date.parse(b.inicio))[0];
  const comunes = { consulta, zona, hoy, ahora };
  const libresElDia = (fecha: Fecha) =>
    fecha < hoy || fecha > ultimoDia
      ? []
      : ratosLibres(
          dias.find((d) => d.fecha === fecha)?.abierto ?? [],
          conTramo(citas.datos, zona).filter((c) => c.fecha === fecha && esActiva(c.cita.estado)),
          fecha === hoy ? minutosEn(new Date(ahora).toISOString(), zona) : 0,
        );

  // Para saltar desde un día sin huecos (hoy, al final de la jornada).
  const siguienteAbierto = Array.from({ length: 30 }, (_, i) => sumarDias(consulta.fecha, i + 1))
    .filter((fecha) => fecha <= ultimoDia)
    .find((fecha) => !jornadaDe(fecha, franjas.datos, cierres.datos, zona).cerrado);

  return (
    <ProveedorCambios>
      <ProveedorBorrador>
        <div className="panel-calendario">
          <div className="columna-panel">
            {abierta ? <CitaAbierta cita={abierta} {...comunes} /> : null}
            {servicios ? (
              <ApuntarCita
                servicios={servicios}
                consulta={consulta}
                libres={libresElDia(consulta.fecha)}
                hoy={hoy}
                ultimoDia={ultimoDia}
                siguienteAbierto={siguienteAbierto}
                zona={zona}
              />
            ) : null}
            <div className="arriba-panel">
              {resultados ? (
                resultados.ok ? (
                  <Resultados citas={resultados.datos} {...comunes} />
                ) : (
                  <Aviso tipo="error">
                    {resultados.campos?.busqueda?.[0] ?? resultados.mensaje}
                  </Aviso>
                )
              ) : (
                <ProximaCita cita={siguiente} pendientes={pendientes.length} {...comunes} />
              )}
            </div>
            <PorConfirmar
              citas={aPendientes(pendientes, comunes)}
              acciones={
                <EnlaceBoton
                  href={rutaPanel({
                    ...consulta,
                    vista: consulta.vista === "mes" ? "dia" : consulta.vista,
                    cita: undefined,
                    apuntar: true,
                    hora: undefined,
                  })}
                  scroll={false}
                  data-apuntar
                  variante="oscuro"
                  className="min-h-13 flex-1 px-3"
                >
                  Apuntar cita
                </EnlaceBoton>
              }
            />
          </div>
          <div className="grid min-w-0 content-start [grid-area:calendario]">
            <CabeceraPeriodo consulta={consulta} hoy={hoy} />
            {consulta.vista === "mes" ? null : (
              <TiraDias
                consulta={consulta}
                hoy={hoy}
                dias={Array.from({ length: 7 }, (_, i) =>
                  jornadaDe(
                    sumarDias(lunesDe(consulta.fecha), i),
                    franjas.datos,
                    cierres.datos,
                    zona,
                  ),
                )}
                pendientes={pendientes.map((c) => fechaDe(c.inicio, zona))}
              />
            )}
            <FiltroEstados consulta={consulta} citas={citas.datos} />
            {consulta.vista === "mes" ? (
              <CalendarioMes dias={dias} citas={visibles} franjas={franjas.datos} {...comunes} />
            ) : (
              <CalendarioHoras
                dias={dias}
                citas={visibles}
                franjas={franjas.datos}
                libresElDia={libresElDia}
                {...comunes}
              />
            )}
          </div>
        </div>
      </ProveedorBorrador>
    </ProveedorCambios>
  );
}

function EsqueletoCalendario() {
  return (
    <div aria-hidden className="grid gap-5 p-6 xl:grid-cols-[1fr_22rem]">
      <div className="h-[80svh] animate-pulse rounded-panel bg-espejo" />
      <div className="hidden h-72 animate-pulse rounded-panel bg-espejo xl:block" />
    </div>
  );
}
