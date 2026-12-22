import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { entorno } from "@/config/entorno";
import { negocio } from "@/config/negocio";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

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
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f3f4f5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${schibsted.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
