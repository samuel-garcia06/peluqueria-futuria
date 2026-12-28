import { negocio } from "@/config/negocio";
import perfilCorto from "@/compartido/fotos/perfil-corto.jpg";
import { RUTAS } from "@/compartido/rutas";
import { EnlaceBoton } from "@/compartido/ui/boton";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { enlaceTelefono } from "../enlaces";
import { FotoPartida } from "./foto-partida";

// Cierre: el corte del hero en negativo.
export async function LlamadaFinal() {
  const reglas = await reglasReserva();
  const horasCancelar = Math.round(reglas.antelacionCancelacionMinutos / 60);
  return (
    <section aria-labelledby="titulo-final" className="cierre">
      <FotoPartida
        foto={perfilCorto}
        alt="Mujer de perfil con corte pixie moreno y flequillo ladeado"
        sizes="(min-width: 64rem) 60vw, 130vw"
        className="cierre-foto"
      />
      <div className="cierre-texto">
        <h2 id="titulo-final" className="titular text-titular">
          ¿Te vemos <span className="block">esta semana?</span>
        </h2>
        <p className="mt-6 max-w-[30rem] text-lg text-niebla">
          Eliges servicio, día y hora en un minuto. Si te surge algo, puedes cancelar desde tu
          cuenta hasta {horasCancelar} horas antes.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <EnlaceBoton
            href={RUTAS.reservar}
            tamano="grande"
            className="focus-visible:outline-papel sm:min-h-16 sm:text-xl"
          >
            Reservar cita
          </EnlaceBoton>
          <a
            href={enlaceTelefono}
            className="py-2.5 font-semibold underline decoration-1 underline-offset-[6px] hover:decoration-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-papel"
          >
            o llama al {negocio.contacto.telefonoVisible}
          </a>
        </div>
      </div>
    </section>
  );
}
