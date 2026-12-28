import type { ReactNode } from "react";
import { Simbolo } from "@/compartido/ui/logotipo";
import type { ServicioPublico } from "@/funcionalidades/servicios/datos";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { diaLargo, horaEn, type Fecha } from "../logica/fechas";

type Props = {
  servicio: ServicioPublico | null;
  dia: Fecha | null;
  hora: string | null;
  zona: string;
  /** Aviso y botones, debajo del resumen. */
  children?: ReactNode;
};

// Se va llenando según se elige. En pantallas anchas es una columna con el borde inclinado;
// en el resto, una barra pegada abajo. Es el mismo bloque: solo cambia el CSS (reserva.css).
export function ResumenReserva({ servicio, dia, hora, zona, children }: Props) {
  const filas = [
    ["servicio", "Servicio", servicio?.nombre],
    ["duracion", "Duración", servicio && formatearDuracion(servicio.duracionMinutos)],
    ["precio", "Precio", servicio && formatearPrecio(servicio.precioCentimos)],
    ["dia", "Día", servicio && dia && diaLargo(dia)],
    ["hora", "Hora", hora && horaEn(hora, zona)],
  ].filter((fila): fila is [string, string, string] => !!fila[2]);
  return (
    <aside className="resumen" data-vacio={filas.length === 0 || undefined}>
      <Simbolo className="resumen-simbolo" />
      <div className="resumen-contenido">
        <section aria-label="Resumen de tu cita">
          {filas.length ? (
            <dl className="resumen-datos">
              {filas.map(([clave, etiqueta, valor]) => (
                // La clave lleva el valor: al cambiar, el dato vuelve a entrar.
                <div key={`${clave}-${valor}`} className={`resumen-${clave}`}>
                  <dt>{etiqueta}</dt>
                  <dd className="first-letter:uppercase">{valor}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-xl text-niebla">Elige un servicio y tu cita se irá montando aquí.</p>
          )}
        </section>
        {children}
      </div>
    </aside>
  );
}
