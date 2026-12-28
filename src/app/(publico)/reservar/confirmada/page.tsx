import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { RUTAS, calendarioCita, conVuelta, primerValor } from "@/compartido/rutas";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import melenaOndas from "@/compartido/fotos/melena-ondas.jpg";
import { ahoraMs } from "@/compartido/reloj";
import { EnlaceBoton, estilosBoton } from "@/compartido/ui/boton";
import { unir } from "@/compartido/ui/unir";
import { obtenerMiCitaCon } from "@/funcionalidades/citas/datos";
import { eventoDeCita } from "@/funcionalidades/citas/evento";
import { enlaceGoogleCalendar } from "@/funcionalidades/citas/logica/calendario";
import {
  cuandoNosVemos,
  diaYMes,
  fechaDe,
  horaEn,
  hoyEn,
} from "@/funcionalidades/citas/logica/fechas";
import { textoMargen } from "@/funcionalidades/citas/logica/estados";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { direccionCompleta, enlaceComoLlegar } from "@/funcionalidades/web/enlaces";
import { FotoPartida } from "@/funcionalidades/web/ui/foto-partida";

export const metadata: Metadata = { title: "Cita solicitada", robots: { index: false } };

export default function PaginaConfirmada({ searchParams }: PageProps<"/reservar/confirmada">) {
  return (
    <Suspense fallback={<div aria-hidden className="confirmada min-h-[calc(100svh-4.5rem)]" />}>
      <Detalle parametros={searchParams} />
    </Suspense>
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
  const dia = fechaDe(cita.inicio, reglas.zonaHoraria);
  const hoy = hoyEn(reglas.zonaHoraria, new Date(await ahoraMs()));

  return (
    <>
      <div className="confirmada">
        <FotoPartida
          foto={melenaOndas}
          alt=""
          sizes="(min-width: 64rem) 52vw, 130vw"
          color
          urgente
          className="confirmada-foto"
        />
        <div className="confirmada-texto">
          <h1 className="confirmada-titulo titular">
            Nos vemos <span className="block">{cuandoNosVemos(dia, hoy)}.</span>
          </h1>
          <section
            aria-label="Detalles de la cita"
            className="grid gap-1.5 text-lg sm:text-xl lg:text-[clamp(1.25rem,1.6vw,1.9rem)]"
          >
            <p className="font-semibold">
              {cita.servicioNombre}, {diaYMes(dia)} a las {horaEn(cita.inicio, reglas.zonaHoraria)}
            </p>
            <p className="text-niebla">
              {formatearDuracion(cita.duracionMinutos)}, {formatearPrecio(cita.precioCentimos)} (se
              paga en el salón)
            </p>
            <p className="text-niebla">{direccionCompleta}</p>
            <p className="mt-2 flex items-center gap-2.5">
              <span aria-hidden className="size-3 rounded-full border-2 border-papel" />
              Pendiente de confirmar
            </p>
          </section>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={calendarioCita(cita.id)}
              download
              className={unir(
                estilosBoton("claro", "grande"),
                "bg-papel text-tinta hover:bg-niebla",
              )}
            >
              Añadir al calendario
            </a>
            <a
              href={enlaceComoLlegar}
              target="_blank"
              rel="noopener"
              className={estilosBoton("claro", "grande")}
            >
              Cómo llegar<span className="sr-only"> (abre Google Maps en otra pestaña)</span>
            </a>
            <a
              href={enlaceGoogleCalendar(eventoDeCita(cita))}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center px-2 font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-3 focus-visible:outline-papel"
            >
              Google Calendar<span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          </div>
        </div>
      </div>

      <div className="bg-papel">
        <div className="mx-auto grid max-w-contenido gap-x-16 gap-y-8 px-margen py-[clamp(3rem,5vw,5.5rem)] lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="grid max-w-[38rem] gap-3">
            <h2 className="titular text-destacado text-tinta">Cita solicitada</h2>
            <p className="text-lg text-pretty text-gris">
              La peluquería la revisará y la confirmará; verás el estado en tu cuenta. Si te surge
              algo, cancélala desde ahí hasta {textoMargen(reglas.antelacionCancelacionMinutos)}{" "}
              antes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <EnlaceBoton href={RUTAS.cuenta} prefetch={false} variante="oscuro" tamano="grande">
              Ver mis citas
            </EnlaceBoton>
            <EnlaceBoton href={RUTAS.inicio} variante="fantasma">
              Volver a la portada
            </EnlaceBoton>
          </div>
        </div>
      </div>
    </>
  );
}
