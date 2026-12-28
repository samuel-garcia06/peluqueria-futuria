import { Anybody, Schibsted_Grotesk } from "next/font/google";

// Textos e interfaz.
const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

// Titulares. Con el eje de ancho, porque la marca usa la letra al 88 % (ver «titular» en globals.css).
const anybody = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-anybody",
  display: "swap",
});

export const clasesFuentes = `${schibsted.variable} ${anybody.variable}`;
