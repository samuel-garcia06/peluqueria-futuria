import { IconoTelefono } from "@/compartido/ui/iconos";
import { unir } from "@/compartido/ui/unir";
import type { CitaAdmin } from "@/funcionalidades/citas/datos";
import { diaYHora, horaEn } from "@/funcionalidades/citas/logica/fechas";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { telefonoLegible } from "../logica/textos";
import { AccionesCita } from "./acciones-cita";
import { EtiquetaEstado } from "./estado-cita";

// Una cita en el panel: hora, clienta, teléfono pulsable, servicio y estado, con sus acciones.
export function TarjetaCita({
  cita,
  zona,
  ahora,
  className,
}: {
  cita: CitaAdmin;
  zona: string;
  ahora: number;
  className?: string;
}) {
  const apagada = cita.estado === "cancelada";
  const empezada = Date.parse(cita.inicio) <= ahora;
  return (
    // La disposición depende del ancho de la tarjeta, no de la pantalla: en Hoy va en una
    // columna estrecha también en ordenador.
    <article
      className={unir(
        "@container rounded-panel border p-4 sm:p-5",
        apagada ? "border-humo bg-transparent" : "border-niebla bg-papel",
        className,
      )}
    >
      <div className="grid grid-cols-[4.25rem_1fr] gap-x-4 gap-y-3 @xl:grid-cols-[5rem_1fr_auto]">
        <p className="grid content-start tabular-nums">
          <span
            className={unir("text-xl font-bold", apagada ? "text-gris line-through" : "text-tinta")}
          >
            {horaEn(cita.inicio, zona)}
          </span>
          <span className="text-sm text-gris">{horaEn(cita.fin, zona)}</span>
        </p>
        <div className="grid min-w-0 content-start gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className={unir("text-lg font-bold", apagada ? "text-gris" : "text-tinta")}>
              {cita.cliente.nombre}
            </h3>
            <EtiquetaEstado estado={cita.estado} />
          </div>
          <p className="text-gris">
            {cita.servicioNombre} · {formatearDuracion(cita.duracionMinutos)} ·{" "}
            {formatearPrecio(cita.precioCentimos)}
          </p>
          {cita.cliente.telefono ? (
            <a
              href={`tel:${cita.cliente.telefono}`}
              className="-ml-1 inline-flex min-h-11 items-center gap-2 justify-self-start rounded-control px-1 font-semibold text-grafito tabular-nums underline decoration-1 underline-offset-4 focus-visible:outline-3 focus-visible:outline-grafito"
            >
              <IconoTelefono />
              <span className="sr-only">Llamar a {cita.cliente.nombre}: </span>
              {telefonoLegible(cita.cliente.telefono)}
            </a>
          ) : (
            <p className="text-sm text-gris">Sin teléfono</p>
          )}
        </div>
        <div className="col-span-2 @xl:col-span-1 @xl:col-start-3 @xl:row-start-1 @xl:justify-self-end">
          {/* Con `key`, al abrir otra cita se cierra la confirmación que hubiera a medias: si no,
              el mismo diálogo pasaría a cancelar la cita nueva. */}
          <AccionesCita
            key={cita.id}
            cita={{
              id: cita.id,
              estado: cita.estado,
              cliente: cita.cliente.nombre,
              cuando: diaYHora(cita.inicio, zona),
            }}
            empezada={empezada}
          />
        </div>
      </div>
    </article>
  );
}
