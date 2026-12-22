import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { primerValor, rutaInterna } from "@/compartido/rutas";
import { usuarioActual } from "@/compartido/sesion";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { Aviso } from "@/compartido/ui/aviso";
import { MENSAJES_AUTH } from "@/funcionalidades/cuentas/logica/errores-auth";
import { FormularioEntrar } from "@/funcionalidades/cuentas/ui/formulario-entrar";
import { EsqueletoFormulario, MarcoCuenta } from "@/funcionalidades/cuentas/ui/marco-cuenta";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entra en tu cuenta para reservar y gestionar tus citas.",
  robots: { index: false },
};

export default function PaginaEntrar({ searchParams }: PageProps<"/entrar">) {
  return (
    <MarcoCuenta
      titulo="Entrar"
      entradilla="Con tu cuenta reservas en un minuto y ves o cancelas tus citas."
    >
      <Suspense fallback={<EsqueletoFormulario />}>
        <Contenido parametros={searchParams} />
      </Suspense>
    </MarcoCuenta>
  );
}

async function Contenido({ parametros }: { parametros: PageProps<"/entrar">["searchParams"] }) {
  const { siguiente, aviso } = await parametros;
  const destino = rutaInterna(primerValor(siguiente));
  if (await usuarioActual(await crearClienteServidor())) redirect(destino);
  return (
    <div className="grid gap-5">
      {primerValor(aviso) === "enlace" ? <Aviso tipo="error">{MENSAJES_AUTH.enlace}</Aviso> : null}
      <FormularioEntrar siguiente={destino} />
    </div>
  );
}
