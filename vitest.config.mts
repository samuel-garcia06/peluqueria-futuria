import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // Resuelve el alias @/ de tsconfig.json (Vite ya lo hace sin plugin).
  resolve: { tsconfigPaths: true },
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
        // Pruebas de permisos contra una base de datos Supabase real (local o de desarrollo).
        // Van en serie: comparten usuarios de prueba y sus citas.
        extends: true,
        test: {
          name: "permisos",
          environment: "node",
          include: ["tests/permisos/**/*.test.ts"],
          fileParallelism: false,
          testTimeout: 30_000,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});
