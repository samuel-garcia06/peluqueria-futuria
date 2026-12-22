import type { Metadata } from "next";
import { Selector } from "./_compartido/selector";

// Laboratorio de la Parte 4: tres propuestas de hero para elegir dirección visual.
// Se borra en la Parte 5. No se indexa en buscadores.
export const metadata: Metadata = {
  title: "Laboratorio de diseño",
  robots: { index: false, follow: false },
};

export default function LayoutLaboratorio({ children }: LayoutProps<"/laboratorio">) {
  return (
    <>
      {children}
      <Selector />
    </>
  );
}
