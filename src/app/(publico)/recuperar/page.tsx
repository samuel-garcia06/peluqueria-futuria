import type { Metadata } from "next";
import { FormularioRecuperar } from "@/funcionalidades/cuentas/ui/formulario-recuperar";
import { MarcoCuenta } from "@/funcionalidades/cuentas/ui/marco-cuenta";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  description: "Te enviamos un enlace para elegir una contraseña nueva.",
  robots: { index: false },
};

export default function PaginaRecuperar() {
  return (
    <MarcoCuenta
      titulo="Recupera tu contraseña"
      entradilla="Escribe el email de tu cuenta y te enviaremos un enlace para elegir una nueva."
    >
      <FormularioRecuperar />
    </MarcoCuenta>
  );
}
