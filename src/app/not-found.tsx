import type { Metadata } from "next";
import { negocio } from "@/config/negocio";
import { RUTAS } from "@/compartido/rutas";
import { EnlaceBoton } from "@/compartido/ui/boton";
import { enlaceTelefono } from "@/funcionalidades/web/enlaces";
import { Cabecera } from "@/funcionalidades/web/ui/cabecera";
import { PantallaMensaje } from "@/funcionalidades/web/ui/pantalla-mensaje";
import { Pie } from "@/funcionalidades/web/ui/pie";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NoEncontrada() {
  return (
    <>
      <Cabecera />
      <main id="contenido" className="flex flex-1">
        <PantallaMensaje
          codigo="Error 404"
          titulo="Aquí no hay nada que cortar."
          acciones={
            <>
              <EnlaceBoton href={RUTAS.inicio}>Ir a la portada</EnlaceBoton>
              <a
                href={enlaceTelefono}
                className="py-2 font-semibold underline underline-offset-[6px]"
              >
                o llama al {negocio.contacto.telefonoVisible}
              </a>
            </>
          }
        >
          <p>La página que buscas no existe o ha cambiado de dirección.</p>
        </PantallaMensaje>
      </main>
      <Pie />
    </>
  );
}
