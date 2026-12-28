import type { Metadata, Viewport } from "next";
import { entorno } from "@/config/entorno";
import { negocio } from "@/config/negocio";
import { clasesFuentes } from "./fuentes";
import "./globals.css";

const descripcion = `Peluquería en ${negocio.direccion.barrio}, ${negocio.direccion.ciudad}: corte, color y peinado. Reserva tu cita online en un minuto.`;

export const metadata: Metadata = {
  metadataBase: new URL(entorno().NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${negocio.nombre} en ${negocio.direccion.barrio}, ${negocio.direccion.ciudad}`,
    template: `%s | ${negocio.nombre}`,
  },
  description: descripcion,
  applicationName: negocio.nombre,
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: negocio.nombre,
    description: descripcion,
  },
  // La demostración no debe aparecer en Google como si fuera un negocio real.
  ...(entorno().NEXT_PUBLIC_DEMO ? { robots: { index: false, follow: false } } : {}),
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${clasesFuentes} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
