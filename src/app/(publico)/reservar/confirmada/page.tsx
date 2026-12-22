import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { RUTAS, calendarioCita, conVuelta, primerValor } from "@/compartido/rutas";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { EnlaceBoton } from "@/compartido/ui/boton";
import { IconoHecho } from "@/compartido/ui/iconos";
import { obtenerMiCitaCon } from "@/funcionalidades/citas/datos";
import { eventoDeCita } from "@/funcionalidades/citas/evento";
import { enlaceGoogleCalendar } from "@/funcionalidades/citas/logica/calendario";
import { diaYHora } from "@/funcionalidades/citas/logica/fechas";
import { textoMargen } from "@/funcionalidades/citas/logica/estados";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { direccionCompleta, enlaceComoLlegar } from "@/funcionalidades/web/enlaces";

export const metadata: Metadata = { title: "Cita solicitada", robots: { index: false } };

export default function PaginaConfirmada({ searchParams }: PageProps<"/reservar/confirmada">) {
  return (
    <div className="mx-auto w-full max-w-contenido px-margen py-14 sm:py-20">
      <Suspense
        fallback={
          <div aria-hidden className="h-96 max-w-2xl animate-pulse rounded-panel bg-humo" />
        }
      >
        <Detalle parametros={searchParams} />
      </Suspense>
    </div>
  );
}

async function Detalle({
  parametros,
}: {
  parametros: PageProps<"/reservar/confirmada">["searchParams"];
}) {
  const id = primerValor((await parametros).cita) ?? "";
  const [resultado, reglas] = await Promise.all([
    obtenerMiCitaCon(await crearClienteServidor(), { citaId: id }),
    reglasReserva(),
  ]);
  if (!resultado.ok && resultado.codigo === "sin_sesion") {
    redirect(conVuelta(RUTAS.entrar, `/reservar/confirmada?cita=${encodeURIComponent(id)}`));
  }
  if (!resultado.ok) notFound();
  const cita = resultado.datos;
  const enlace = "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";

  return (
    <div className="grid max-w-2xl gap-10">
      <div className="grid gap-4">
        <span className="grid size-14 place-items-center rounded-full bg-exito-fondo text-exito">
          <IconoHecho width={30} height={30} />
        </span>
        <h1 className="text-seccion font-extrabold text-tinta">Cita solicitada</h1>
        <p className="text-lg text-gris">
          Te esperamos. La peluquería revisará tu cita y la confirmará; verás el estado en tu
          cuenta.
        </p>
      </div>

      <section
        aria-label="Detalles de la cita"
        className="grid gap-5 rounded-panel bg-papel p-6 sm:p-8"
      >
        <p className="inline-flex items-center gap-2 justify-self-start rounded-full border border-niebla px-3 py-1 text-sm font-semibold">
          <span aria-hidden className="size-2 rounded-full bg-gris" />
          Pendiente de confirmar
        </p>
        <p className="text-2xl font-bold text-tinta first-letter:uppercase">
          {diaYHora(cita.inicio, reglas.zonaHoraria)}
        </p>
        <dl className="grid gap-3 sm:grid-cols-[auto_1fr] sm:gap-x-8">
          <dt className="text-gris">Servicio</dt>
          <dd className="font-semibold">{cita.servicioNombre}</dd>
          <dt className="text-gris">Duración</dt>
          <dd className="font-semibold">{formatearDuracion(cita.duracionMinutos)}</dd>
          <dt className="text-gris">Precio</dt>
          <dd className="font-semibold">
            {formatearPrecio(cita.precioCentimos)}, se paga en el salón
          </dd>
          <dt className="text-gris">Dónde</dt>
          <dd className="font-semibold">
            {direccionCompleta}.{" "}
            <a href={enlaceComoLlegar} target="_blank" rel="noopener" className={enlace}>
              Cómo llegar<span className="sr-only"> (abre Google Maps en otra pestaña)</span>
            </a>
          </dd>
        </dl>
        <div className="flex flex-wrap gap-3 border-t border-humo pt-5">
          <a
            href={calendarioCita(cita.id)}
            download
            className="inline-flex min-h-12 items-center rounded-control border border-grafito px-6 font-bold hover:bg-grafito hover:text-papel focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-grafito"
          >
            Añadir al calendario
          </a>
          <a
            href={enlaceGoogleCalendar(eventoDeCita(cita))}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-12 items-center px-2 font-semibold underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            Google Calendar<span className="sr-only"> (se abre en otra pestaña)</span>
          </a>
        </div>
      </section>

      <div className="grid gap-4">
        <p className="text-gris">
          Si te surge algo, cancélala desde tu cuenta hasta{" "}
          {textoMargen(reglas.antelacionCancelacionMinutos)} antes.
        </p>
        <div className="flex flex-wrap gap-3">
          <EnlaceBoton href={RUTAS.cuenta} prefetch={false}>
            Ver mis citas
          </EnlaceBoton>
          <EnlaceBoton href={RUTAS.inicio} variante="fantasma">
            Volver a la portada
          </EnlaceBoton>
        </div>
      </div>
    </div>
  );
}
