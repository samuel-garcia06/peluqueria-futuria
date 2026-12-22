import type { Metadata } from "next";
import { negocio } from "@/config/negocio";
import "./globals.css";

// Provisional: la identidad visual (tipografías, colores) se decide en la Parte 4.
export const metadata: Metadata = {
  title: negocio.nombre,
  description: negocio.descripcion,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
