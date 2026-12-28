import { entorno } from "@/config/entorno";
import { unir } from "@/compartido/ui/unir";

/** Solo en la web de demostración: el salón no existe y no hay que dejar datos de verdad. */
export function AvisoDemo({ enCaja }: { enCaja?: boolean }) {
  if (!entorno().NEXT_PUBLIC_DEMO) return null;
  return (
    <p
      className={unir(
        "border-aviso/40 bg-aviso-fondo py-3 font-semibold text-aviso",
        enCaja ? "max-w-[28rem] rounded-panel border px-4" : "border-y px-margen text-center",
      )}
    >
      Web de demostración: esta peluquería no existe. No dejes datos personales reales.
    </p>
  );
}
