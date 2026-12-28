import type { EstadoCita } from "@/funcionalidades/citas/logica/esquemas";
import { unir } from "@/compartido/ui/unir";

// Cómo ve la peluquera cada estado. Texto siempre visible: el color solo acompaña.
// Mismo aspecto que el bloque de la cita en el calendario (.cita en panel.css).
export const ESTADO_PANEL: Record<EstadoCita, { texto: string; plural: string }> = {
  pendiente: { texto: "Por confirmar", plural: "Por confirmar" },
  confirmada: { texto: "Confirmada", plural: "Confirmadas" },
  completada: { texto: "Completada", plural: "Completadas" },
  no_presentada: { texto: "No vino", plural: "No vino" },
  cancelada: { texto: "Cancelada", plural: "Canceladas" },
};

export function EtiquetaEstado({ estado, className }: { estado: EstadoCita; className?: string }) {
  return (
    <span
      data-estado={estado}
      className={unir(
        "estado inline-flex rounded-control px-2 py-0.5 text-sm font-semibold whitespace-nowrap",
        className,
      )}
    >
      {ESTADO_PANEL[estado].texto}
    </span>
  );
}
