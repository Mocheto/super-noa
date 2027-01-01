import type { Page } from "@playwright/test";
import { boton, expect, irAlMapa, test } from "./comun.ts";

/** Toca respuestas hasta acertar, ronda a ronda, como haría quien no sabe leer. */
async function acabarJuego(page: Page, juego: string) {
  await boton(page, juego).click();
  const bien = page.getByRole("heading", { name: "¡MUY BIEN!" });
  await expect(async () => {
    if (await bien.isVisible()) return;
    // Sin esperar a que esté quieta: la buena late tras dos fallos.
    for (const opcion of await page.locator(".letras-ronda:not([inert]) .letras-opcion:enabled").all()) await opcion.evaluate((nodo: HTMLElement) => nodo.click(), undefined, { timeout: 300 }).catch(() => {});
    expect(await bien.isVisible()).toBe(true);
  }).toPass({ timeout: 40_000, intervals: [100] });
  // La ventana no acepta toques en su primer medio segundo.
  await page.waitForTimeout(600);
  await boton(page, "SIGUE").click();
  await expect(boton(page, `${juego.replace("?", "\\?")}: hecho`)).toBeVisible();
}

test("los libros de letras: elegir, juntar y trazar, y conservar las estrellas", async ({ page }) => {
  await irAlMapa(page, "?funciones=letras");
  await boton(page, "LETRAS").click();
  await boton(page, "Libro BOSQUE").click();
  await acabarJuego(page, "LEE Y TOCA");
  await acabarJuego(page, "JUNTA LA PALABRA");

  await boton(page, "DIBUJA LA LETRA").click();
  const lienzo = page.locator(".letras-trazar");
  await expect(lienzo).toBeVisible();
  // La A, siguiendo cada trazo de la guía con el ratón.
  const trazos = await lienzo.locator(".letras-guia").evaluateAll((lineas: SVGPolylineElement[]) => lineas.map((linea) => [...linea.points].map((punto) => {
    const sitio = punto.matrixTransform(linea.getScreenCTM()!);
    return [sitio.x, sitio.y] as const;
  })));
  for (const trazo of trazos) {
    await page.mouse.move(...trazo[0]);
    await page.mouse.down();
    for (const sitio of trazo) await page.mouse.move(...sitio);
    await page.mouse.up();
  }
  await expect(page.getByRole("img", { name: "2 de 6" })).toBeVisible();
  await boton(page, "Volver al libro").click();
  await boton(page, "VUELVE").click();
  await expect(boton(page, "Libro BOSQUE: 2 de 7 juegos hechos")).toBeVisible();
});
