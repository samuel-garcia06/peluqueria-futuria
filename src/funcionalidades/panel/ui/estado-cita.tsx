import type { EstadoCita } from "@/funcionalidades/citas/logica/esquemas";
import { unir } from "@/compartido/ui/unir";

// Cómo ve la peluquera cada estado. Texto siempre visible: el color solo acompaña.
export const ESTADO_PANEL: Record<EstadoCita, { texto: string; estilo: string; punto: string }> = {
  pendiente: {
    texto: "Por confirmar",
    estilo: "bg-aviso-fondo text-aviso border-aviso/30",
    punto: "border-2 border-aviso bg-transparent",
  },
  confirmada: {
    texto: "Confirmada",
    estilo: "bg-exito-fondo text-exito border-exito/30",
    punto: "bg-exito",
  },
  completada: {
    texto: "Completada",
    estilo: "bg-humo text-grafito border-niebla",
    punto: "bg-grafito",
  },
  cancelada: {
    texto: "Cancelada",
    estilo: "bg-transparent text-gris border-niebla",
    punto: "bg-niebla",
  },
  no_presentada: {
    texto: "No vino",
    estilo: "bg-error-fondo text-error border-error/30",
    punto: "bg-error",
  },
};

export function EtiquetaEstado({ estado, className }: { estado: EstadoCita; className?: string }) {
  const { texto, estilo, punto } = ESTADO_PANEL[estado];
  return (
    <span
      className={unir(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap",
        estilo,
        className,
      )}
    >
      <span aria-hidden className={unir("size-2 rounded-full", punto)} />
      {texto}
    </span>
  );
}
