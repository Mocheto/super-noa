/**
 * Abre cada duelo (desde «Jefes amigos») y cada minijuego del mapa, lo empieza (la práctica, si la tiene) y sale: falla
 * con cualquier error o dibujo que falte. No los juega: el ritmo y la dificultad se prueban a mano.
 */
import { boton, expect, irAlMapa, test } from "./comun.ts";

const DUELOS = 25;

for (let duelo = 0; duelo < DUELOS; duelo++) {
  test(`el duelo ${duelo + 1} empieza y se sale al mapa`, async ({ page }) => {
    await irAlMapa(page);
    await boton(page, "Abrir jefes amigos").click();
    const revanchas = page.locator(".boss-friend-card button");
    await expect(revanchas).toHaveCount(DUELOS);
    await revanchas.nth(duelo).click();
    const jugar = boton(page, "¡A JUGAR!");
    await expect(jugar).toBeVisible();
    const practica = boton(page, "PRACTICA");
    if (await practica.isVisible()) {
      await practica.click();
      await page.waitForTimeout(2_000);
      // La práctica de memoria se para en cada pieza nueva con un SIGUE.
      const sigue = boton(page, "SIGUE");
      if (await sigue.isVisible()) await sigue.click();
      await boton(page, "TERMINA").click();
      await boton(page, "Volver al mapa").click();
    } else {
      await jugar.click();
      await page.waitForTimeout(2_000);
      // Los duelos por turnos se dejan con AMIGOS; las batallas de saltos, con MAPA.
      await boton(page, "AMIGOS").or(boton(page, "MAPA")).first().click();
    }
    await expect(boton(page, "CASA")).toBeVisible();
  });
}

test("la avioneta de las nubes empieza y se sale al mapa", async ({ page }) => {
  await irAlMapa(page);
  await boton(page, "La avioneta").focus();
  await page.keyboard.press("Enter");
  await boton(page, "¡A JUGAR!").click();
  await page.waitForTimeout(2_000);
  await boton(page, "MAPA").click();
  await expect(boton(page, "CASA")).toBeVisible();
});

test("la fiesta de los gatitos: la práctica empieza y se sale al mapa", async ({ page }) => {
  await irAlMapa(page);
  await boton(page, "Ver GATITOS:").focus();
  await page.keyboard.press("Enter");
  await boton(page, "FIESTA").click();
  await boton(page, "PRACTICA").click();
  await page.waitForTimeout(2_000);
  await boton(page, "TERMINA").click();
  await boton(page, "Volver al mapa").click();
  await expect(boton(page, "CASA")).toBeVisible();
});

for (const jefe of ["MAGO PUF", "PUF OTRA VEZ", "EL GRAN PUF"]) test(`pilla al mago (${jefe}): la práctica empieza y se sale al mapa`, async ({ page }) => {
  await irAlMapa(page);
  await boton(page, "Abrir jefes amigos").click();
  const revancha = page.locator(".boss-friend-card").filter({ hasText: jefe }).getByRole("button");
  await revancha.click();
  await boton(page, "PRACTICA").click();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(2_000);
  await page.keyboard.up("ArrowRight");
  await boton(page, "TERMINA").click();
  await boton(page, "Volver al mapa").click();
  await expect(boton(page, "CASA")).toBeVisible();
});
