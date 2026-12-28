"use client";

import { useSyncExternalStore } from "react";
import {
  estadoApertura,
  fechaLocal,
  intervalosAbiertos,
  type FranjaSemanal,
} from "../logica/apertura";
import { describirEstado, fechaCierre, horarioAgrupado, nombreDia } from "../logica/textos";
import { Horas } from "./horas";

type CierrePublico = { inicio: string; fin: string };

const minutoActual = () => Math.floor(Date.now() / 60_000) * 60_000;
function suscribirAlReloj(avisar: () => void) {
  const reloj = setInterval(avisar, 15_000);
  return () => clearInterval(reloj);
}

// Depende de la hora actual, así que se calcula en el navegador: la página puede seguir
// siendo estática y cacheada para todos. Se actualiza al cambiar de minuto.
export function PanelHorario({
  franjas,
  cierres,
  zona,
}: {
  franjas: FranjaSemanal[];
  cierres: CierrePublico[];
  zona: string;
}) {
  // En el servidor no hay «ahora» (null); en el navegador, la hora redondeada al minuto.
  const minuto = useSyncExternalStore(suscribirAlReloj, minutoActual, () => null);
  const ahora = minuto === null ? null : new Date(minuto);

  const estado = ahora
    ? describirEstado(
        estadoApertura(intervalosAbiertos(franjas, cierres, ahora, 21, zona), ahora),
        ahora,
        zona,
      )
    : null;
  const hoy = ahora ? fechaLocal(ahora, zona).diaSemana : null;
  const limite = ahora ? ahora.getTime() + 45 * 86_400_000 : 0;
  const proximosCierres = ahora
    ? cierres
        .filter((c) => new Date(c.fin) > ahora && new Date(c.inicio).getTime() < limite)
        .slice(0, 3)
    : [];

  return (
    <div className="grid content-start gap-[clamp(1.75rem,3vw,3rem)]">
      {/* Reserva su sitio: el estado llega con el reloj del navegador y no debe empujar nada. */}
      <div aria-live="polite" className="min-h-[calc(var(--text-titular)*0.94+2.75rem)]">
        {estado ? (
          <div className="horario-estado">
            <p className="titular text-titular text-tinta">{estado.titulo}</p>
            <p className="mt-3 flex items-center gap-2.5 text-destacado text-gris">
              <span
                aria-hidden="true"
                className={`size-3 rounded-full ${estado.titulo === "Abierto ahora" ? "bg-exito" : "bg-apagado"}`}
              />
              {estado.detalle}
            </p>
          </div>
        ) : null}
      </div>

      <table className="w-full border-collapse text-left sm:text-lg xl:text-xl">
        <caption className="sr-only">Horario semanal</caption>
        <tbody>
          {horarioAgrupado(franjas).map((l) => {
            const esHoy = hoy !== null && l.desde <= hoy && hoy <= l.hasta;
            return (
              <tr
                key={l.desde}
                aria-current={esHoy ? "date" : undefined}
                className={`border-t ${esHoy ? "border-tinta font-bold text-tinta" : "border-niebla text-gris"}`}
              >
                <th
                  scope="row"
                  className={`py-4 pr-4 align-top ${esHoy ? "font-bold" : "font-normal"}`}
                >
                  {l.dias}
                  {esHoy ? (
                    <span className="block text-base font-normal text-grafito">
                      Hoy{l.desde === l.hasta ? "" : `, ${nombreDia(hoy)}`}
                    </span>
                  ) : null}
                </th>
                <td className="py-4 text-right align-top">
                  <Horas texto={l.horas} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {proximosCierres.length > 0 ? (
        <p className="text-gris">
          <span className="font-semibold text-grafito">Próximos días cerrados: </span>
          {proximosCierres.map((c) => fechaCierre(new Date(c.inicio), zona)).join("; ")}.
        </p>
      ) : null}
    </div>
  );
}
