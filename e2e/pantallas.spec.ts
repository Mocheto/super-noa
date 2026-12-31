/**
 * Abre las 49 pantallas de campaña, las 3 acuáticas y las 6 del taller desde el mapa, las deja correr un momento andando y vuelve: falla
 * con cualquier error o dibujo que falte. Solo en tamaño tableta. Una prueba por mundo. El taller, con su interruptor.
 */
import { boton, expect, irAlMapa, test } from "./comun.ts";

const MUNDOS = [
  "MANZANOS", "GATITOS", "LOBOS", "LAGUNA", "JABALIES", "BARCOS", "CASTILLO", "DINOSAURIOS", "DRAGONES",
  "GIGANTES", "HIELO", "NAVIDAD", "DESIERTO", "TREN", "MUSICA", "CELESTE", "SECRETO", "POCIONES",
];

for (const mundo of MUNDOS) {
  test(`las pantallas de ${mundo} abren sin errores`, async ({ page }) => {
    test.setTimeout(120_000);
    await irAlMapa(page, mundo === "POCIONES" ? "?funciones=taller" : "");
    const cuantas = mundo === "SECRETO" ? 1 : mundo === "POCIONES" ? 6 : 3;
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
