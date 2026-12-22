import { afterAll, beforeAll } from "vitest";
import { iniciarSesion, type Sesion } from "./clientes";
import { entorno } from "./entorno";
import { cancelarCitasActivas, completarPerfil } from "./utilidades";

export type Usuarios = { a: Sesion; b: Sesion; admin: Sesion };

// Inicia sesión con los tres usuarios de prueba y deja a A y B sin citas activas antes y
// después de cada archivo, para que las pruebas no dependan unas de otras.
export function prepararUsuarios(): Usuarios {
  const usuarios = {} as Usuarios;

  beforeAll(async () => {
    usuarios.a = await iniciarSesion(entorno.clienteA);
    usuarios.b = await iniciarSesion(entorno.clienteB);
    usuarios.admin = await iniciarSesion(entorno.administradora);
    await completarPerfil(usuarios.a, "Cliente A Prueba", "600000001");
    await completarPerfil(usuarios.b, "Cliente B Prueba", "600000002");
    await cancelarCitasActivas(usuarios.admin, [usuarios.a.id, usuarios.b.id]);
  });

  afterAll(async () => {
    await cancelarCitasActivas(usuarios.admin, [usuarios.a.id, usuarios.b.id]);
  });

  return usuarios;
}
