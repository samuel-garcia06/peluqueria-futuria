import type { Metadata } from "next";
import { Suspense } from "react";
import { ahoraMs } from "@/compartido/reloj";
import { Aviso } from "@/compartido/ui/aviso";
import type { CitaAdmin } from "@/funcionalidades/citas/datos";
import { esActiva } from "@/funcionalidades/citas/logica/estados";
import { hoyEn, sumarDias } from "@/funcionalidades/citas/logica/fechas";
import { listarCierresAdminCon, listarHorarioCon } from "@/funcionalidades/horario/datos";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { exigirPanel } from "@/funcionalidades/panel/acceso";
import { buscarCitas, citasEntre, citasPorDelante } from "@/funcionalidades/panel/datos";
import { jornadaDe } from "@/funcionalidades/panel/logica/rejilla";
import { diasDeVista, leerConsulta } from "@/funcionalidades/panel/logica/vista";
import { CabeceraPeriodo, FiltroEstados } from "@/funcionalidades/panel/ui/cabecera-periodo";
import { CalendarioHoras } from "@/funcionalidades/panel/ui/calendario-horas";
import { CalendarioMes } from "@/funcionalidades/panel/ui/calendario-mes";
import {
  CitaAbierta,
  PorConfirmar,
  ProximaCita,
  Resultados,
} from "@/funcionalidades/panel/ui/columna";

export const metadata: Metadata = { title: "Calendario" };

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
  const consulta = leerConsulta(p, hoy);
  const { primero, cuantos } = diasDeVista(consulta);

  const [citas, porDelante, franjas, cierres, resultados] = await Promise.all([
    citasEntre(db, primero, cuantos, zona),
    citasPorDelante(db, ahora),
    listarHorarioCon(db),
    listarCierresAdminCon(db),
    consulta.busqueda ? buscarCitas(db, consulta, hoy, zona) : null,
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

  return (
    <div className="panel-calendario">
      <div className="columna-panel">
        {abierta ? (
          <CitaAbierta cita={abierta} {...comunes} />
        ) : resultados ? (
          resultados.ok ? (
            <Resultados citas={resultados.datos} {...comunes} />
          ) : (
            <Aviso tipo="error">{resultados.campos?.busqueda?.[0] ?? resultados.mensaje}</Aviso>
          )
        ) : (
          <ProximaCita cita={siguiente} pendientes={pendientes.length} {...comunes} />
        )}
        <PorConfirmar citas={pendientes} {...comunes} />
      </div>
      <div className="grid min-w-0 content-start [grid-area:calendario]">
        <CabeceraPeriodo consulta={consulta} hoy={hoy} />
        <FiltroEstados consulta={consulta} citas={citas.datos} />
        {consulta.vista === "mes" ? (
          <CalendarioMes dias={dias} citas={visibles} franjas={franjas.datos} {...comunes} />
        ) : (
          <CalendarioHoras dias={dias} citas={visibles} franjas={franjas.datos} {...comunes} />
        )}
      </div>
    </div>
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
