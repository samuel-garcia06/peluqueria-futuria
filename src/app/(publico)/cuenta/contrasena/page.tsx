import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RUTAS, conVuelta } from "@/compartido/rutas";
import { usuarioActual } from "@/compartido/sesion";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { FormularioContrasena } from "@/funcionalidades/cuentas/ui/formulario-contrasena";
import { EsqueletoFormulario, MarcoCuenta } from "@/funcionalidades/cuentas/ui/marco-cuenta";

export const metadata: Metadata = { title: "Cambiar contraseña", robots: { index: false } };

export default function PaginaContrasena() {
  return (
    <MarcoCuenta titulo="Elige una contraseña nueva">
      <Suspense fallback={<EsqueletoFormulario />}>
        <Contenido />
      </Suspense>
    </MarcoCuenta>
  );
}

// Comprobación de sesión en la propia página: proxy.ts solo redirige por comodidad.
async function Contenido() {
  if (!(await usuarioActual(await crearClienteServidor()))) {
    redirect(conVuelta(RUTAS.entrar, RUTAS.contrasena));
  }
  return <FormularioContrasena />;
}
