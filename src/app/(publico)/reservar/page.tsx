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
    <div className="mx-auto w-full max-w-contenido px-margen py-12 sm:py-16">
      <h1 className="mb-8 text-seccion font-extrabold text-tinta sm:mb-10">Reserva tu cita</h1>
      <Suspense fallback={<EsqueletoReserva />}>
        <Reserva parametros={searchParams} />
      </Suspense>
    </div>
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

function EsqueletoReserva() {
  return (
    <div aria-hidden className="grid gap-6">
      <div className="h-8 w-80 max-w-full rounded-control bg-humo" />
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-control bg-humo" />
      ))}
    </div>
  );
}
