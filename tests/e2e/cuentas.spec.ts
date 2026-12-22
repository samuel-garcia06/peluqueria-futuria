import { expect, test } from "@playwright/test";
import { enlaceDelCorreo } from "../soporte/correo";
import { aviso, buzon, entrar, hayDatosLocales, usuarioPara } from "./soporte";

test.skip(!hayDatosLocales, "Necesita Supabase local: npm run test:e2e");

// Los correos van a Mailpit (Supabase local): no salen a internet. El enlace apunta a la
// dirección configurada en Supabase; se abre en la web que se está probando.
const abrirEnlace = async (page: import("@playwright/test").Page, enlace: URL) =>
  page.goto(`${enlace.pathname}${enlace.search}`);

test("registro: se confirma el email con el enlace del correo y se entra en la cuenta", async ({
  page,
}) => {
  const email = `nueva-${crypto.randomUUID().slice(0, 8)}@example.com`;
  await page.goto("/registro");
  await page.getByLabel("Nombre").fill("Marta Ruiz");
  await page.getByLabel("Teléfono").fill("611 22 33 44");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Contraseña").fill("una frase bastante larga");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByText("Revisa tu correo")).toBeVisible();

  // Sin confirmar no se puede entrar.
  await entrarFallido(page, email, "una frase bastante larga", "confirma tu email");

  await abrirEnlace(page, await enlaceDelCorreo(buzon(), email, "email"));
  await expect(page).toHaveURL(/\/cuenta/);
  await expect(page.getByRole("heading", { name: "Hola, Marta" })).toBeVisible();
});

test("registrarse con un email que ya tiene cuenta no lo delata", async ({ page }, info) => {
  await page.goto("/registro");
  await page.getByLabel("Nombre").fill("Alguien");
  await page.getByLabel("Teléfono").fill("611223344");
  await page.getByLabel("Email").fill(usuarioPara(info, 1).email);
  await page.getByLabel("Contraseña").fill("otra frase bastante larga");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByText("Revisa tu correo")).toBeVisible();
});

test("al entrar, email inexistente y contraseña mal dan el mismo mensaje", async ({
  page,
}, info) => {
  const mensaje = "El email o la contraseña no son correctos.";
  await entrarFallido(page, "nadie-123@example.com", "lo-que-sea-1", mensaje);
  await entrarFallido(page, usuarioPara(info, 1).email, "contraseña-mal-1", mensaje);
});

test("tras entrar solo se vuelve a rutas de la propia web", async ({ page }, info) => {
  await page.goto("/entrar?siguiente=https://otra-web.example/robar");
  const usuario = usuarioPara(info, 1);
  await page.getByLabel("Email").fill(usuario.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(usuario.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/localhost:3100\/cuenta$/);
});

test("recuperar la contraseña con el enlace del correo", async ({ page }, info) => {
  const usuario = usuarioPara(info, 6);
  await page.goto("/recuperar");
  await page.getByLabel("Email de tu cuenta").fill(usuario.email);
  await page.getByRole("button", { name: "Enviarme el enlace" }).click();
  await expect(page.getByText("Si hay una cuenta con ese email")).toBeVisible();

  await abrirEnlace(page, await enlaceDelCorreo(buzon(), usuario.email, "recovery"));
  await expect(page.getByRole("heading", { name: "Elige una contraseña nueva" })).toBeVisible();
  const nueva = `nueva-${crypto.randomUUID()}`;
  await page.getByLabel("Contraseña nueva").fill(nueva);
  await page.getByLabel("Repite la contraseña").fill(nueva);
  await page.getByRole("button", { name: "Guardar contraseña" }).click();
  await expect(page.getByText("Contraseña cambiada")).toBeVisible();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
  await entrar(page, { email: usuario.email, password: nueva });
  await expect(page).toHaveURL(/\/cuenta/);
});

test("un enlace caducado o inventado lleva a entrar con un aviso", async ({ page }) => {
  await page.goto("/auth/confirmar?token_hash=inventado&type=email");
  await expect(page).toHaveURL(/\/entrar\?aviso=enlace/);
  await expect(aviso(page)).toContainText("El enlace ha caducado o ya se usó");
});

test("Mi cuenta sin sesión lleva a entrar y vuelve después", async ({ page }, info) => {
  await page.goto("/cuenta");
  await expect(page).toHaveURL(/\/entrar\?siguiente=%2Fcuenta/);
  const usuario = usuarioPara(info, 1);
  await page.getByLabel("Email").fill(usuario.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(usuario.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: /Hola,/ })).toBeVisible();
});

// Next.js guarda ocultas las páginas ya visitadas: aquí se navega con clics, sin recargar,
// como hace una persona, para que salga a la luz cualquier estado que se quede pegado.
test("salir y volver a entrar sin recargar la página", async ({ page, isMobile }, info) => {
  const usuario = usuarioPara(info, 1);
  await entrar(page, usuario);
  await page.goto("/cuenta");
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
  // Tras salir no queda nada de la cuenta en la página, ni siquiera oculto.
  await expect(page.getByText("Guardar cambios")).toHaveCount(0);

  if (isMobile) await page.getByRole("button", { name: "Menú", exact: true }).click();
  await page.getByRole("link", { name: "Mi cuenta" }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/entrar\?siguiente=%2Fcuenta/);
  await page.getByLabel("Email").fill(usuario.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(usuario.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: /Hola,/ })).toBeVisible();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
  await page.goBack();
  await expect(page.getByRole("heading", { name: /Hola,/ })).toHaveCount(0);
});

async function entrarFallido(
  page: import("@playwright/test").Page,
  email: string,
  password: string,
  mensaje: string,
) {
  await page.goto("/entrar");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(aviso(page)).toContainText(new RegExp(mensaje, "i"));
}
