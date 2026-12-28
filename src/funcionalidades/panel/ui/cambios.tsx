"use client";

import {
  createContext,
  startTransition,
  useContext,
  useOptimistic,
  useState,
  type ReactNode,
} from "react";
import type { Fallo } from "@/compartido/resultado";
import { cambiarEstadoCita } from "@/funcionalidades/citas/acciones";
import type { EstadoCita } from "@/funcionalidades/citas/logica/esquemas";

type Estados = Record<string, EstadoCita>;
type Contexto = {
  /** Estados que se enseñan ya, antes de que conteste el servidor. */
  estados: Estados;
  fallos: Record<string, string>;
  cambiar: (id: string, estado: EstadoCita, anuncio: string) => void;
  anunciar: (texto: string) => void;
};

const NINGUNO: Estados = {};
const Cambios = createContext<Contexto | null>(null);

function useCambios() {
  const contexto = useContext(Cambios);
  if (!contexto) throw new Error("Falta ProveedorCambios");
  return contexto;
}

// Al pulsar, la cita cambia a la vez en el calendario, la ficha y la lista. Si el servidor lo
// rechaza, React deshace el cambio solo y queda el motivo junto a la cita.
export function ProveedorCambios({ children }: { children: ReactNode }) {
  const [estados, aplicar] = useOptimistic(NINGUNO, (previos: Estados, nuevos: Estados) => ({
    ...previos,
    ...nuevos,
  }));
  const [fallos, setFallos] = useState<Record<string, string>>({});
  const [anuncio, setAnuncio] = useState("");

  const cambiar: Contexto["cambiar"] = (id, estado, texto) => {
    setAnuncio("");
    setFallos((previos) => Object.fromEntries(Object.entries(previos).filter(([k]) => k !== id)));
    startTransition(async () => {
      aplicar({ [id]: estado });
      const resultado = await cambiarEstadoCita({ citaId: id, estado }).catch(
        (): Pick<Fallo, "ok" | "mensaje"> => ({
          ok: false,
          mensaje: "No se ha guardado. Comprueba la conexión e inténtalo de nuevo.",
        }),
      );
      if (resultado.ok) setAnuncio(texto);
      else setFallos((previos) => ({ ...previos, [id]: resultado.mensaje }));
    });
  };

  return (
    <Cambios value={{ estados, fallos, cambiar, anunciar: setAnuncio }}>
      {children}
      <p className="sr-only" role="status">
        {anuncio}
      </p>
    </Cambios>
  );
}

/** Estado que toca enseñar de una cita y cómo cambiarlo. */
export function useCita(id: string, guardado: EstadoCita) {
  const { estados, fallos, cambiar } = useCambios();
  return {
    estado: estados[id] ?? guardado,
    fallo: fallos[id],
    cambiar: (estado: EstadoCita, anuncio: string) => cambiar(id, estado, anuncio),
  };
}

export const useEstados = () => useCambios();
