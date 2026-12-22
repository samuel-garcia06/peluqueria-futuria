import { negocio } from "@/config/negocio";
import { RUTAS, SIN_PRECARGA } from "@/compartido/rutas";
import { EnlaceBoton } from "@/compartido/ui/boton";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { enlaceTelefono } from "../enlaces";

export async function LlamadaFinal() {
  const reglas = await reglasReserva();
  const horasCancelar = Math.round(reglas.antelacionCancelacionMinutos / 60);
  return (
    <section aria-labelledby="titulo-final" className="bg-grafito py-seccion text-papel">
      <div className="mx-auto grid max-w-contenido gap-10 px-margen lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div className="al-entrar grid gap-6">
          <h2 id="titulo-final" className="text-seccion font-extrabold">
            ¿Te vemos esta semana?
          </h2>
          <p className="max-w-[34rem] text-lg text-niebla">
            Eliges servicio, día y hora en un minuto. Si te surge algo, puedes cancelar desde tu
            cuenta hasta {horasCancelar} horas antes.
          </p>
        </div>
        <div className="al-entrar flex flex-wrap items-center gap-x-6 gap-y-3 lg:justify-end">
          <EnlaceBoton
            href={RUTAS.reservar}
            {...SIN_PRECARGA}
            tamano="grande"
            className="focus-visible:outline-papel"
          >
            Reservar cita
          </EnlaceBoton>
          <a
            href={enlaceTelefono}
            className="py-2 font-semibold underline decoration-1 underline-offset-[6px] hover:decoration-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-papel"
          >
            o llama al {negocio.contacto.telefonoVisible}
          </a>
        </div>
      </div>
    </section>
  );
}
