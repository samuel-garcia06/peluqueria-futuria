import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { primerValor, rutaInterna } from "@/compartido/rutas";
import { usuarioActual } from "@/compartido/sesion";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { FormularioRegistro } from "@/funcionalidades/cuentas/ui/formulario-registro";
import { EsqueletoFormulario, MarcoCuenta } from "@/funcionalidades/cuentas/ui/marco-cuenta";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta para reservar cita en la peluquería.",
  robots: { index: false },
};

export default function PaginaRegistro({ searchParams }: PageProps<"/registro">) {
  return (
    <MarcoCuenta
      titulo="Crea tu cuenta"
      entradilla="Cuatro datos y listo. No te enviaremos publicidad."
    >
      <Suspense fallback={<EsqueletoFormulario campos={4} />}>
        <Contenido parametros={searchParams} />
      </Suspense>
    </MarcoCuenta>
  );
}

async function Contenido({ parametros }: { parametros: PageProps<"/registro">["searchParams"] }) {
  const destino = rutaInterna(primerValor((await parametros).siguiente));
  if (await usuarioActual(await crearClienteServidor())) redirect(destino);
  return <FormularioRegistro siguiente={destino} />;
}
