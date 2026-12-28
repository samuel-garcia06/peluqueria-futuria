"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { Fecha } from "@/funcionalidades/citas/logica/fechas";
import { enReloj, libreDesde, minutoEnAltura, PASO } from "../logica/apuntar";
import { crearEscala, enCss, type Tramo } from "../logica/rejilla";
import { rutaPanel, type Consulta } from "../logica/vista";

// La cita que se está apuntando se ve en el calendario mientras se rellena el formulario.

export type Borrador = {
  fecha: Fecha;
  desde: number;
  duracion: number;
  nombre: string;
  servicio: string;
};
const Contexto = createContext<{
  borrador: Borrador | null;
  ponerBorrador: (b: Borrador | null) => void;
} | null>(null);

export function ProveedorBorrador({ children }: { children: ReactNode }) {
  const [borrador, ponerBorrador] = useState<Borrador | null>(null);
  return <Contexto value={{ borrador, ponerBorrador }}>{children}</Contexto>;
}

export function useBorrador() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("Falta ProveedorBorrador");
  return contexto;
}

/**
 * Fondo de un día abierto: al pulsar un rato libre se apunta ahí una cita. Es un atajo para el
 * ratón y el dedo (por eso no lo ve el lector de pantalla): con teclado está «Apuntar cita».
 */
export function HuecosDelDia({
  fecha,
  libres,
  visibles,
  citas,
  consulta,
}: {
  fecha: Fecha;
  libres: Tramo[];
  visibles: { desde: number; hasta: number };
  /** Tramos de todas las citas dibujadas: deciden qué horas se estiran. */
  citas: Tramo[];
  consulta: Consulta;
}) {
  const router = useRouter();
  const { borrador } = useBorrador();
  const [encima, setEncima] = useState<number | null>(null);
  const escala = crearEscala(visibles, citas);
  const limites = { desde: visibles.desde * 60, hasta: visibles.hasta * 60 };
  const sitio = (desde: number, minutos: number) => ({
    top: enCss(escala.hastaMinuto(desde)),
    height: enCss(escala.alto({ desde, hasta: Math.min(desde + minutos, limites.hasta) })),
  });

  function minutoDe(e: { currentTarget: HTMLElement; clientY: number }) {
    const caja = e.currentTarget.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const minuto = minutoEnAltura(escala, limites, e.clientY - caja.top, caja.height, rem);
    return libreDesde(libres, minuto) >= PASO ? minuto : null;
  }
  const aqui = borrador?.fecha === fecha ? borrador : null;
  const bloque = useRef<HTMLDivElement>(null);
  const desde = aqui?.desde;
  // En el móvil el formulario tapa parte del calendario: el hueco se coloca por encima.
  useEffect(() => {
    if (desde !== undefined && window.matchMedia("(width < 48rem)").matches) {
      bloque.current?.scrollIntoView({ block: "start" });
    }
  }, [desde]);

  return (
    <div
      aria-hidden
      className="huecos"
      data-libre={encima !== null || undefined}
      onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse") setEncima(minutoDe(e));
      }}
      onPointerLeave={() => setEncima(null)}
      onClick={(e) => {
        const minuto = minutoDe(e);
        if (minuto === null) return;
        router.push(
          rutaPanel({
            ...consulta,
            fecha,
            cita: undefined,
            apuntar: true,
            hora: enReloj(minuto),
          }),
          { scroll: false },
        );
      }}
    >
      {encima !== null && encima !== aqui?.desde ? (
        <div className="hueco-encima" style={sitio(encima, 30)}>
          + {enReloj(encima)}
        </div>
      ) : null}
      {aqui ? (
        <div ref={bloque} className="borrador" style={sitio(aqui.desde, aqui.duracion)}>
          <span>
            <b>{enReloj(aqui.desde)}</b> {aqui.nombre || "Nueva cita"}
          </span>
          <span>{aqui.servicio}</span>
        </div>
      ) : null}
    </div>
  );
}
