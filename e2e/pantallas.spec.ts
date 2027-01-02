/**
 * Abre las 49 pantallas de campaña, las 3 acuáticas y las 13 del taller desde el mapa, las deja correr un momento andando y vuelve: falla
 * con cualquier error o dibujo que falte. Solo en tamaño tableta. Una prueba por mundo.
 */
import { boton, expect, irAlMapa, test } from "./comun.ts";

const MUNDOS = [
  "MANZANOS", "GATITOS", "LOBOS", "LAGUNA", "JABALIES", "BARCOS", "CASTILLO", "DINOSAURIOS", "DRAGONES",
  "GIGANTES", "HIELO", "NAVIDAD", "DESIERTO", "TREN", "MUSICA", "CELESTE", "SECRETO", "POCIONES",
];

for (const mundo of MUNDOS) {
  test(`las pantallas de ${mundo} abren sin errores`, async ({ page }) => {
    test.setTimeout(120_000);
    await irAlMapa(page);
    const cuantas = mundo === "SECRETO" ? 1 : mundo === "POCIONES" ? 13 : 3;
    for (let pantalla = 0; pantalla < cuantas; pantalla++) {
      // El mapa sigue a Noa con su cámara: el mundo se enfoca y se abre con el teclado, como con el mando.
      await boton(page, `Ver ${mundo}:`).focus();
      await page.keyboard.press("Enter");
      const jugar = page.getByRole("button", { name: /^Jugar / });
      await expect(jugar).toHaveCount(cuantas);
      await jugar.nth(pantalla).click();
      await expect(page.locator("canvas").first()).toBeVisible();
      await page.keyboard.down("ArrowRight");
      await page.waitForTimeout(1_500);
      await page.keyboard.up("ArrowRight");
      await boton(page, "Pausa").click();
      await boton(page, "MAPA").click();
      await expect(boton(page, "CASA")).toBeVisible();
    }
  });
}

test("las pantallas con transformación abren sin errores", async ({ page }) => {
  await irAlMapa(page);
  await boton(page, "Ver CASTILLO:").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("img", { name: "Aquí Noa se transforma" }).first()).toBeVisible();
  const calderos = page.waitForResponse(/taller-calderos/);
  await page.getByRole("button", { name: /^Jugar / }).first().click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await calderos;
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(1_500);
  await page.keyboard.up("ArrowRight");
});

test("las pantallas de las islas se abren desde su mapa", async ({ page }) => {
  await irAlMapa(page);
  await boton(page, "ISLAS").click();
  // Las cinco tienen ya sus pantallas: ninguna queda en la bruma.
  await expect(boton(page, "Isla de la pingüina")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Isla en la bruma/ })).toHaveCount(0);
  await boton(page, "Isla de la ratoncita").click();
  await page.getByRole("button", { name: /^Jugar / }).first().click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(1_500);
  await page.keyboard.up("ArrowRight");
  await boton(page, "Pausa").click();
  await boton(page, "MAPA").click();
  await expect(boton(page, "Isla de la ratoncita")).toBeVisible();
  await boton(page, "Isla de la dragoncita").click();
  await page.getByRole("button", { name: /^Jugar / }).first().click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(1_500);
  await page.keyboard.up("ArrowRight");
  await boton(page, "Pausa").click();
  await boton(page, "MAPA").click();
  await boton(page, "Isla de la abeja").click();
  await page.getByRole("button", { name: /^Jugar / }).first().click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(1_500);
  await page.keyboard.up("ArrowRight");
  await boton(page, "Pausa").click();
  await boton(page, "MAPA").click();
  await boton(page, "Isla de la pingüina").click();
  await page.getByRole("button", { name: /^Jugar / }).first().click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(1_500);
  await page.keyboard.up("ArrowRight");
  await boton(page, "Pausa").click();
  await boton(page, "MAPA").click();
  // La isla final: se cambia de animal con su cara y con la tecla.
  await boton(page, "Isla final").click();
  await page.getByRole("button", { name: /^Jugar / }).first().click();
  await expect(page.locator("canvas").first()).toBeVisible();
  const caras = page.locator(".boton-forma");
  await expect(caras).toHaveCount(4);
  await caras.nth(2).click();
  await expect(caras.nth(2)).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Digit4");
  await expect(caras.nth(3)).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(1_500);
  await page.keyboard.up("ArrowRight");
  await boton(page, "Pausa").click();
  await boton(page, "MAPA").click();
  // «El suelo es lava» tiene su propio lienzo.
  await boton(page, "Isla de la dragoncita").click();
  await boton(page, "Jugar EL SUELO ES LAVA").click();
  await expect(page.locator(".suelo-vista canvas")).toBeVisible();
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(500);
  await boton(page, "Pausa").click();
  await boton(page, "MAPA").click();
  // Las de detrás de los guardianes.
  for (const [isla, titulo] of [["Isla de la ratoncita", "QUESOS QUE CAEN"], ["Isla de la abeja", "MIEL QUE PEGA"], ["Isla de la pingüina", "EL TOBOGAN"]] as const) {
    await boton(page, isla).click();
    await boton(page, `Jugar ${titulo}`).click();
    await expect(page.locator("canvas").first()).toBeVisible();
    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(1_500);
    await page.keyboard.up("ArrowRight");
    await boton(page, "Pausa").click();
    await boton(page, "MAPA").click();
  }
  await boton(page, "MAPA").click();
  await expect(boton(page, "CASA")).toBeVisible();
});
