import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ahoraMs } from "@/compartido/reloj";
import { hoyEn } from "@/funcionalidades/citas/logica/fechas";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { exigirPanel } from "@/funcionalidades/panel/acceso";
import { rutaDesdeCitas } from "@/funcionalidades/panel/logica/vista";

// Dirección antigua: el calendario está ahora en /admin. Se comprueba el permiso antes de
// redirigir para que una clienta reciba lo mismo que en cualquier dirección que no existe.
export default function PaginaCitasAntigua({ searchParams }: PageProps<"/admin/citas">) {
  return (
    <Suspense fallback={null}>
      <AlCalendario parametros={searchParams} />
    </Suspense>
  );
}

async function AlCalendario({
  parametros,
}: {
  parametros: PageProps<"/admin/citas">["searchParams"];
}): Promise<never> {
  await exigirPanel();
  const [p, reglas, ahora] = await Promise.all([parametros, reglasReserva(), ahoraMs()]);
  redirect(rutaDesdeCitas(p, hoyEn(reglas.zonaHoraria, new Date(ahora))));
}
