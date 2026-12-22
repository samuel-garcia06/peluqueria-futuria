import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { negocio } from "@/config/negocio";
import { ahoraMs } from "@/compartido/reloj";
import { RUTAS, conVuelta, primerValor } from "@/compartido/rutas";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { Aviso } from "@/compartido/ui/aviso";
import { EnlaceBoton } from "@/compartido/ui/boton";
import { unir } from "@/compartido/ui/unir";
import { listarMisCitasCon, type CitaCliente } from "@/funcionalidades/citas/datos";
import { diaYHora } from "@/funcionalidades/citas/logica/fechas";
import { TEXTO_ESTADO, sePuedeCancelar, textoMargen } from "@/funcionalidades/citas/logica/estados";
import { BotonCancelar } from "@/funcionalidades/citas/ui/boton-cancelar";
import { obtenerMiPerfilCon } from "@/funcionalidades/cuentas/datos";
import { exigirAdministradora } from "@/compartido/sesion";
import { BotonCerrarSesion } from "@/funcionalidades/cuentas/ui/boton-cerrar-sesion";
import { FormularioPerfil } from "@/funcionalidades/cuentas/ui/formulario-perfil";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { enlaceTelefono } from "@/funcionalidades/web/enlaces";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false } };

export default function PaginaCuenta({ searchParams }: PageProps<"/cuenta">) {
  return (
    <div className="mx-auto w-full max-w-contenido px-margen py-12 sm:py-16">
      <Suspense fallback={<EsqueletoCuenta />}>
        <Cuenta parametros={searchParams} />
      </Suspense>
    </div>
  );
}

const enlace = "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";

// La sesión se comprueba aquí (proxy.ts solo redirige por comodidad). Cada lectura vuelve a
// pasar por la capa de datos, que exige usuario, y por RLS en la base de datos.
async function Cuenta({ parametros }: { parametros: PageProps<"/cuenta">["searchParams"] }) {
  const db = await crearClienteServidor();
  const [perfil, citas, reglas, { aviso }, administradora] = await Promise.all([
    obtenerMiPerfilCon(db),
    listarMisCitasCon(db),
    reglasReserva(),
    parametros,
    exigirAdministradora(db),
  ]);
  if (!perfil.ok && perfil.codigo === "sin_sesion") redirect(conVuelta(RUTAS.entrar, RUTAS.cuenta));
  if (!perfil.ok || !citas.ok) throw new Error("No se pudo cargar la cuenta");

  const ahora = await ahoraMs();
  const nombre = perfil.datos.nombre.split(" ")[0];
  const { proximas, pasadas } = citas.datos;
  const margen = reglas.antelacionCancelacionMinutos;

  return (
    <div className="grid gap-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="grid gap-2">
          <h1 className="text-seccion font-extrabold text-tinta">
            {nombre ? `Hola, ${nombre}` : "Mi cuenta"}
          </h1>
          <p className="text-lg text-gris">Tus citas y tus datos, en un solo sitio.</p>
        </div>
        <EnlaceBoton href={RUTAS.reservar}>Reservar otra cita</EnlaceBoton>
      </div>

      {administradora.ok ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-panel bg-grafito p-5 text-papel">
          <p className="text-lg font-semibold">Citas, servicios y horario de la peluquería.</p>
          <Link
            href={RUTAS.panel}
            className="inline-flex min-h-12 items-center rounded-control bg-papel px-6 font-bold text-grafito hover:bg-humo focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-papel"
          >
            Abrir el panel
          </Link>
        </div>
      ) : null}

      {primerValor(aviso) === "contrasena" ? (
        <Aviso tipo="exito">Contraseña cambiada. La próxima vez entra con la nueva.</Aviso>
      ) : null}

      <section aria-labelledby="titulo-proximas" className="grid gap-5">
        <h2 id="titulo-proximas" className="text-destacado font-bold text-tinta">
          Próximas citas
        </h2>
        {proximas.length === 0 ? (
          <div className="grid justify-items-start gap-4 rounded-panel border border-dashed border-niebla p-6">
            <p className="text-lg">No tienes ninguna cita pendiente.</p>
            <EnlaceBoton href={RUTAS.reservar} variante="secundario" tamano="compacto">
              Reservar cita
            </EnlaceBoton>
          </div>
        ) : (
          <ul className="grid gap-4">
            {proximas.map((cita) => (
              <li key={cita.id}>
                <TarjetaCita cita={cita} zona={reglas.zonaHoraria}>
                  {sePuedeCancelar(cita, margen, ahora) ? (
                    <BotonCancelar
                      citaId={cita.id}
                      descripcion={`${cita.servicioNombre}, ${diaYHora(cita.inicio, reglas.zonaHoraria)}`}
                    />
                  ) : (
                    <p className="max-w-[60ch] border-t border-humo pt-4 text-[0.95rem] text-grafito sm:col-span-2">
                      Faltan menos de {textoMargen(margen)}: ya no se puede cancelar en línea. Si no
                      puedes venir, llámanos al{" "}
                      <a href={enlaceTelefono} className={unir(enlace, "text-grafito")}>
                        {negocio.contacto.telefonoVisible}
                      </a>
                      .
                    </p>
                  )}
                </TarjetaCita>
              </li>
            ))}
          </ul>
        )}
        <p className="text-[0.95rem] text-gris">
          Puedes cancelar en línea hasta {textoMargen(margen)} antes de la cita.
        </p>
      </section>

      {pasadas.length ? (
        <section aria-labelledby="titulo-pasadas" className="grid gap-5">
          <h2 id="titulo-pasadas" className="text-destacado font-bold text-tinta">
            Citas pasadas y canceladas
          </h2>
          <ul className="grid gap-3">
            {pasadas.slice(0, 20).map((cita) => (
              <li key={cita.id}>
                <TarjetaCita cita={cita} zona={reglas.zonaHoraria} apagada />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        aria-labelledby="titulo-datos"
        id="datos"
        className="grid gap-5 border-t border-niebla pt-12"
      >
        <h2 id="titulo-datos" className="text-destacado font-bold text-tinta">
          Tus datos
        </h2>
        <FormularioPerfil inicial={perfil.datos} />
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4">
          <Link href={RUTAS.contrasena} prefetch={false} className={unir(enlace, "py-2")}>
            Cambiar contraseña
          </Link>
          <BotonCerrarSesion />
        </div>
      </section>
    </div>
  );
}

function TarjetaCita({
  cita,
  zona,
  apagada = false,
  children,
}: {
  cita: CitaCliente;
  zona: string;
  apagada?: boolean;
  children?: React.ReactNode;
}) {
  const confirmada = cita.estado === "confirmada";
  return (
    <article
      className={unir(
        "grid gap-4 rounded-panel border p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6",
        apagada ? "border-humo bg-transparent" : "border-niebla bg-papel",
      )}
    >
      <div className="grid gap-1.5">
        <p
          className={unir(
            "inline-flex items-center gap-2 justify-self-start rounded-full px-3 py-0.5 text-sm font-semibold",
            confirmada ? "bg-exito-fondo text-exito" : "border border-niebla text-grafito",
          )}
        >
          <span
            aria-hidden
            className={unir("size-2 rounded-full", confirmada ? "bg-exito" : "bg-gris")}
          />
          {TEXTO_ESTADO[cita.estado]}
        </p>
        <h3
          className={unir(
            "text-lg font-bold first-letter:uppercase",
            apagada ? "text-grafito" : "text-tinta",
          )}
        >
          {diaYHora(cita.inicio, zona)}
        </h3>
        <p className="text-gris">
          {cita.servicioNombre}: {formatearDuracion(cita.duracionMinutos)},{" "}
          {formatearPrecio(cita.precioCentimos)}
        </p>
      </div>
      {children}
    </article>
  );
}

function EsqueletoCuenta() {
  return (
    <div aria-hidden className="grid gap-8">
      <div className="h-14 w-72 max-w-full rounded-control bg-humo" />
      <div className="h-28 animate-pulse rounded-panel bg-humo" />
      <div className="h-28 animate-pulse rounded-panel bg-humo" />
    </div>
  );
}
