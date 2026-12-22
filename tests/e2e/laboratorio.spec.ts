import { expect, test } from "@playwright/test";

// Parte 4: los tres heroes de prueba. Se borra junto con /laboratorio en la Parte 5.
for (const n of [1, 2, 3]) {
  test(`dirección ${n}: titular, botón de reservar a la vista y sin scroll horizontal`, async ({
    page,
  }) => {
    await page.goto(`/laboratorio/${n}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const reservar = page.getByRole("link", { name: "Reservar cita" });
    await expect(reservar).toBeInViewport();
    const desborde = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(desborde).toBe(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
}
