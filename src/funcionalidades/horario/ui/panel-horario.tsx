"use client";

import { useSyncExternalStore } from "react";
import {
  estadoApertura,
  fechaLocal,
  intervalosAbiertos,
  type FranjaSemanal,
} from "../logica/apertura";
import { describirEstado, fechaCierre, horarioPorDia } from "../logica/textos";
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
    <div className="grid content-start gap-8">
      <div aria-live="polite" className="min-h-[4.25rem]">
        {estado ? (
          <>
            <p className="flex items-center gap-2.5 text-destacado font-bold text-tinta">
              <span
                aria-hidden="true"
                className={`size-3 rounded-full ${estado.titulo === "Abierto ahora" ? "bg-exito" : "bg-gris"}`}
              />
              {estado.titulo}
            </p>
            <p className="mt-1 text-lg text-gris">{estado.detalle}</p>
          </>
        ) : null}
      </div>

      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Horario semanal</caption>
        <tbody>
          {horarioPorDia(franjas).map((d) => {
            const esHoy = d.diaSemana === hoy;
            return (
              <tr
                key={d.diaSemana}
                aria-current={esHoy ? "date" : undefined}
                className={`border-b border-niebla ${esHoy ? "font-bold text-tinta" : "text-grafito"}`}
              >
                <th scope="row" className="py-3 pr-4 font-[inherit]">
                  {d.nombre}
                  {esHoy ? <span className="sr-only"> (hoy)</span> : null}
                </th>
                <td className={`py-3 text-right ${d.horas === "Cerrado" ? "text-gris" : ""}`}>
                  <Horas texto={d.horas} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {proximosCierres.length > 0 ? (
        <div className="grid gap-2">
          <h4 className="font-bold">Próximos días cerrados</h4>
          <ul className="grid gap-1 text-gris">
            {proximosCierres.map((c) => (
              <li key={c.inicio} className="first-letter:uppercase">
                {fechaCierre(new Date(c.inicio), zona)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
