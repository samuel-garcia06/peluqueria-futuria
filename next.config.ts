import type { NextConfig } from "next";
import { entorno, ErrorEntorno } from "./src/config/entorno";

// Comprobar las variables al arrancar (dev, build y start): si falta alguna, Next.js se
// detiene con un mensaje que dice cuál, en vez de fallar más tarde con un error confuso.
// `next typegen` (usado por `npm run typecheck`) también lee este archivo, pero solo genera
// tipos y no necesita las variables; por eso se salta la comprobación en ese caso.
if (!process.argv.includes("typegen")) {
  try {
    entorno();
  } catch (error) {
    if (!(error instanceof ErrorEntorno)) throw error;
    console.error(`\n\x1b[31m${error.message}\x1b[0m\n`);
    process.exit(1);
  }
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  poweredByHeader: false,
  turbopack: {
    // Raíz fija: en la carpeta personal hay otro package-lock.json que confunde la detección.
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
