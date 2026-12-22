import { unir } from "@/compartido/ui/unir";
import type { ServicioPublico } from "@/funcionalidades/servicios/datos";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { diaLargo, horaEn, type Fecha } from "../logica/fechas";

type Props = {
  servicio: ServicioPublico | null;
  dia: Fecha | null;
  hora: string | null;
  zona: string;
  className?: string;
};

// Resumen de lo elegido: siempre a la vista, con huecos claros para lo que falta.
export function ResumenReserva({ servicio, dia, hora, zona, className }: Props) {
  const filas: [string, string | null][] = [
    ["Servicio", servicio?.nombre ?? null],
    ["Duración", servicio ? formatearDuracion(servicio.duracionMinutos) : null],
    ["Precio", servicio ? formatearPrecio(servicio.precioCentimos) : null],
    ["Día", dia ? diaLargo(dia) : null],
    ["Hora", hora ? horaEn(hora, zona) : null],
  ];
  return (
    <section
      aria-label="Resumen de tu cita"
      className={unir("rounded-panel border border-niebla bg-papel p-5", className)}
    >
      <h2 className="mb-3 font-bold text-tinta">Tu cita</h2>
      <dl className="grid gap-2.5">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="flex items-baseline justify-between gap-4">
            <dt className="text-gris">{etiqueta}</dt>
            <dd
              className={unir(
                "text-right font-semibold first-letter:uppercase",
                valor ? "text-tinta" : "text-gris",
              )}
            >
              {valor ?? "Sin elegir"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
