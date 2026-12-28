import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RUTAS, primerValor } from "@/compartido/rutas";
import { Aviso } from "@/compartido/ui/aviso";
import { obtenerMiPerfilCon } from "@/funcionalidades/cuentas/datos";
import { FormularioPerfil } from "@/funcionalidades/cuentas/ui/formulario-perfil";
import { exigirPanel, tituloDelPanel } from "@/funcionalidades/panel/acceso";
import { EsqueletoLista, TituloPanel } from "@/funcionalidades/panel/ui/titulo-panel";

export const generateMetadata = (): Promise<Metadata> => tituloDelPanel("Mis datos");

export default function PaginaDatos({ searchParams }: PageProps<"/admin/datos">) {
  return (
    <Suspense fallback={<EsqueletoLista filas={2} />}>
      <Datos parametros={searchParams} />
    </Suspense>
  );
}

async function Datos({ parametros }: { parametros: PageProps<"/admin/datos">["searchParams"] }) {
  const db = await exigirPanel();
  const [perfil, { aviso }] = await Promise.all([obtenerMiPerfilCon(db), parametros]);
  if (!perfil.ok) throw new Error("No se pudieron cargar los datos");
  return (
    <div className="grid gap-6">
      <TituloPanel titulo="Mis datos" />
      {primerValor(aviso) === "contrasena" ? (
        <Aviso tipo="exito">Contraseña cambiada. La próxima vez entra con la nueva.</Aviso>
      ) : null}
      <FormularioPerfil inicial={perfil.datos} />
      <p>
        <Link
          href={RUTAS.contrasena}
          prefetch={false}
          className="inline-flex min-h-11 items-center font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-3 focus-visible:outline-offset-2"
        >
          Cambiar contraseña
        </Link>
      </p>
    </div>
  );
}
