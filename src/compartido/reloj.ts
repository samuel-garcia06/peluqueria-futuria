import "server-only";
import { connection } from "next/server";

// Hora actual en el servidor. `connection()` hace que Next.js la lea en cada petición y no
// la congele al preparar la parte fija de la página.
export async function ahoraMs() {
  await connection();
  return Date.now();
}
