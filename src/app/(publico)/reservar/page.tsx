import type { Metadata } from "next";
import { Suspense } from "react";
import { ahoraMs } from "@/compartido/reloj";
import { primerValor } from "@/compartido/rutas";
import { usuarioActual } from "@/compartido/sesion";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { fecha, fechaHora } from "@/compartido/validacion";
import { hoyEn, sumarDias } from "@/funcionalidades/citas/logica/fechas";
import { AsistenteReserva } from "@/funcionalidades/citas/ui/asistente-reserva";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { serviciosPublicos } from "@/funcionalidades/servicios/publico";

export const metadata: Metadata = {
  title: "Reservar cita",
  description: "Elige servicio, día y hora y reserva tu cita en un minuto.",
  alternates: { canonical: "/reservar" },
};

export default function PaginaReservar({ searchParams }: PageProps<"/reservar">) {
  return (
    <Suspense fallback={<EsqueletoReserva />}>
      <Reserva parametros={searchParams} />
    </Suspense>
  );
}

async function Reserva({ parametros }: { parametros: PageProps<"/reservar">["searchParams"] }) {
  const [p, servicios, reglas, db] = await Promise.all([
    parametros,
    serviciosPublicos(),
    reglasReserva(),
    crearClienteServidor(),
  ]);
  const conSesion = (await usuarioActual(db)) !== null;
  const ahora = await ahoraMs();
  const hoy = hoyEn(reglas.zonaHoraria, new Date(ahora));

  // Lo que llega por la URL se valida: un valor raro se ignora en vez de romper la página.
  const idServicio = Number(primerValor(p.servicio));
  const servicio = servicios.some((s) => s.id === idServicio) ? idServicio : null;
  const dia = fecha.safeParse(primerValor(p.dia));
  const diaValido =
    servicio && dia.success && dia.data >= hoy && dia.data <= sumarDias(hoy, reglas.diasVista)
      ? dia.data
      : null;
  const hora = fechaHora.safeParse(primerValor(p.hora));

  return (
    <AsistenteReserva
      servicios={servicios}
      zona={reglas.zonaHoraria}
      hoy={hoy}
      diasVista={reglas.diasVista}
      horasCancelacion={Math.round(reglas.antelacionCancelacionMinutos / 60)}
      conSesion={conSesion}
      ahora={ahora}
      inicial={{
        servicio,
        dia: diaValido,
        hora: diaValido && hora.success ? hora.data : null,
      }}
    />
  );
}

// Misma forma que la pantalla real, para que nada salte al llegar los datos.
function EsqueletoReserva() {
  return (
    <div className="reserva" role="status">
      <span className="sr-only">Cargando la reserva…</span>
      <div aria-hidden className="reserva-principal animate-pulse">
        <div className="h-[clamp(2.6rem,6.15vw,7.4rem)] max-w-[80%] rounded-control bg-humo" />
        <div className="h-8 w-56 rounded-control bg-humo" />
        <div className="mt-6 h-[clamp(6.75rem,9.2vw,11rem)] rounded-control bg-humo" />
        <div className="mt-6 h-40 rounded-control bg-humo" />
      </div>
      <div aria-hidden className="resumen" data-vacio />
    </div>
  );
}
