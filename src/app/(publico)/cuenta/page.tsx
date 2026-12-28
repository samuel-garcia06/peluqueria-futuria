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
import { cuandoNosVemos, diaYHora, fechaDe, hoyEn } from "@/funcionalidades/citas/logica/fechas";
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
    <Suspense fallback={<EsqueletoCuenta />}>
      <Cuenta parametros={searchParams} />
    </Suspense>
  );
}

const enlace =
  "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-3 focus-visible:outline-offset-2";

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
  // La administradora no reserva: su sitio es el calendario, y sus datos están en Ajustes.
  if (administradora.ok) {
    redirect(
      primerValor(aviso) === "contrasena" ? `${RUTAS.panelDatos}?aviso=contrasena` : RUTAS.panel,
    );
  }
  if (!perfil.ok || !citas.ok) throw new Error("No se pudo cargar la cuenta");

  const ahora = await ahoraMs();
  const nombre = perfil.datos.nombre.split(" ")[0];
  const { proximas, pasadas } = citas.datos;
  const margen = reglas.antelacionCancelacionMinutos;
  const zona = reglas.zonaHoraria;

  const [siguiente, ...otras] = proximas;
  const cancelacion = (cita: CitaCliente) =>
    sePuedeCancelar(cita, margen, ahora) ? (
      <BotonCancelar
        citaId={cita.id}
        descripcion={`${cita.servicioNombre}, ${diaYHora(cita.inicio, zona)}`}
      />
    ) : (
      <p className="max-w-[44ch] text-niebla">
        Faltan menos de {textoMargen(margen)}: ya no se puede cancelar en línea. Si no puedes venir,
        llámanos al{" "}
        <a href={enlaceTelefono} className={unir(enlace, "text-papel")}>
          {negocio.contacto.telefonoVisible}
        </a>
        .
      </p>
    );

  return (
    <>
      <div className="bg-tinta text-papel">
        <div className="mx-auto grid max-w-contenido gap-[clamp(2.5rem,5vw,5rem)] px-margen py-[clamp(2rem,4vw,4rem)] pb-[clamp(3rem,6vw,6rem)]">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <h1 className="titular text-destacado">{nombre ? `Hola, ${nombre}` : "Mi cuenta"}</h1>
          </div>

          {primerValor(aviso) === "contrasena" ? (
            <Aviso tipo="exito">Contraseña cambiada. La próxima vez entra con la nueva.</Aviso>
          ) : null}

          <section aria-label="Próximas citas" className="grid gap-[clamp(2.5rem,5vw,4.5rem)]">
            {siguiente ? (
              <div className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-[1fr_auto]">
                <div className="grid gap-5">
                  <h2 className="titular text-titular">
                    Nos vemos{" "}
                    <span className="block">
                      {cuandoNosVemos(
                        fechaDe(siguiente.inicio, zona),
                        hoyEn(zona, new Date(ahora)),
                      )}
                      .
                    </span>
                  </h2>
                  <div className="grid gap-1 text-lg sm:text-xl">
                    <p className="font-semibold">
                      {siguiente.servicioNombre}, {diaYHora(siguiente.inicio, zona)}
                    </p>
                    <p className="text-niebla">
                      {formatearDuracion(siguiente.duracionMinutos)},{" "}
                      {formatearPrecio(siguiente.precioCentimos)}
                    </p>
                    <Estado cita={siguiente} />
                  </div>
                </div>
                {cancelacion(siguiente)}
              </div>
            ) : (
              <div className="grid justify-items-start gap-5">
                <h2 className="titular text-titular">
                  ¿Para <span className="block">cuándo?</span>
                </h2>
                <p className="text-xl text-niebla">No tienes ninguna cita pendiente.</p>
              </div>
            )}
            {otras.length ? (
              <div>
                <h2 className="mb-3 text-lg font-bold">Y después</h2>
                <ul>
                  {otras.map((cita) => (
                    <li
                      key={cita.id}
                      className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-papel/25 py-5"
                    >
                      <div className="grid gap-1">
                        <h3 className="text-xl font-bold first-letter:uppercase">
                          {diaYHora(cita.inicio, zona)}
                        </h3>
                        <p className="text-niebla">
                          {cita.servicioNombre}: {formatearDuracion(cita.duracionMinutos)},{" "}
                          {formatearPrecio(cita.precioCentimos)}
                        </p>
                        <Estado cita={cita} />
                      </div>
                      {cancelacion(cita)}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {proximas.some((cita) => sePuedeCancelar(cita, margen, ahora)) ? (
              <p className="text-niebla">
                Puedes cancelar en línea hasta {textoMargen(margen)} antes de la cita.
              </p>
            ) : null}
            <EnlaceBoton
              href={RUTAS.reservar}
              tamano="grande"
              className="justify-self-start focus-visible:outline-papel"
            >
              {siguiente ? "Reservar otra cita" : "Reservar cita"}
            </EnlaceBoton>
          </section>
        </div>
      </div>

      <div className="bg-papel">
        <div className="mx-auto grid max-w-contenido gap-x-[8vw] gap-y-16 px-margen py-[clamp(3.5rem,6vw,6.5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
          {pasadas.length ? (
            <section aria-labelledby="titulo-pasadas" className="grid content-start gap-4">
              <h2 id="titulo-pasadas" className="titular text-destacado text-tinta">
                Citas pasadas y canceladas
              </h2>
              <ul>
                {pasadas.slice(0, 20).map((cita) => (
                  <li
                    key={cita.id}
                    className="flex items-baseline justify-between gap-6 border-t border-niebla py-4"
                  >
                    <div>
                      <h3 className="font-semibold text-grafito first-letter:uppercase">
                        {diaYHora(cita.inicio, zona)}
                      </h3>
                      <p className="text-gris">
                        {cita.servicioNombre}, {formatearPrecio(cita.precioCentimos)}
                      </p>
                    </div>
                    <p className="shrink-0 text-gris">{TEXTO_ESTADO[cita.estado]}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section
            aria-labelledby="titulo-datos"
            id="datos"
            className={unir("grid content-start gap-6", pasadas.length > 0 && "lg:col-start-2")}
          >
            <h2 id="titulo-datos" className="titular text-destacado text-tinta">
              Tus datos
            </h2>
            <FormularioPerfil inicial={perfil.datos} />
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-niebla pt-5">
              <Link href={RUTAS.contrasena} prefetch={false} className={unir(enlace, "py-2.5")}>
                Cambiar contraseña
              </Link>
              <BotonCerrarSesion />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

// Sobre negro. Punto lleno = confirmada; vacío = pendiente. El texto lo dice siempre.
function Estado({ cita }: { cita: CitaCliente }) {
  return (
    <p className="mt-1 flex items-center gap-2.5 text-base">
      <span
        aria-hidden
        className={unir(
          "size-3 rounded-full border-2 border-papel",
          cita.estado === "confirmada" && "bg-papel",
        )}
      />
      {TEXTO_ESTADO[cita.estado]}
    </p>
  );
}

function EsqueletoCuenta() {
  return (
    <div role="status" className="bg-tinta">
      <span className="sr-only">Cargando tu cuenta…</span>
      <div
        aria-hidden
        className="mx-auto grid min-h-svh max-w-contenido animate-pulse content-start gap-8 px-margen py-[clamp(2rem,4vw,4rem)]"
      >
        <div className="h-8 w-44 rounded-control bg-grafito" />
        <div className="mt-8 h-40 max-w-2xl rounded-control bg-grafito" />
        <div className="h-6 w-72 max-w-full rounded-control bg-grafito" />
      </div>
    </div>
  );
}
