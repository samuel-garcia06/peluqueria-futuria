import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // Resuelve el alias @/ de tsconfig.json (Vite ya lo hace sin plugin).
  resolve: {
    tsconfigPaths: true,
    // "server-only" falla fuera de Next.js; en las pruebas se sustituye por un módulo vacío.
    alias: { "server-only": fileURLToPath(new URL("./tests/soporte/vacio.ts", import.meta.url)) },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unidad",
          environment: "jsdom",
          include: ["src/**/*.test.{ts,tsx}"],
        },
      },
      {
        // Pruebas contra una base de datos Supabase real (local o de desarrollo): permisos
        // de la base de datos y operaciones del servidor. Van en serie: comparten usuarios
        // de prueba y sus citas.
        extends: true,
        test: {
          name: "integracion",
          environment: "node",
          include: ["tests/permisos/**/*.test.ts", "tests/servidor/**/*.test.ts"],
          fileParallelism: false,
          testTimeout: 30_000,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});
