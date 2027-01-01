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
  // Con sonido y voz de mentira: el navegador de las pruebas no tiene.
  await page.addInitScript(() => {
    localStorage.setItem("super-noa-muted", "false");
    const dicho: string[] = [];
    Object.assign(window, { dicho });
    Object.defineProperty(window, "speechSynthesis", { value: Object.assign(new EventTarget(), {
      getVoices: () => [], cancel: () => {}, speak: (frase: SpeechSynthesisUtterance) => { dicho.push(frase.text); setTimeout(() => frase.onend?.(new Event("end") as SpeechSynthesisEvent), 10); },
    }) });
  });
  const dicho = () => page.evaluate(() => (window as unknown as { dicho: string[] }).dicho);
  await irAlMapa(page, "?funciones=letras");
  await boton(page, "LETRAS").click();
  await boton(page, "Libro BOSQUE").click();
  await expect.poll(dicho).toContain("¿A qué jugamos?");
  await acabarJuego(page, "LEE Y TOCA");
  expect(await dicho()).toContain("¡Muy bien! Has ganado una estrella.");
  await acabarJuego(page, "JUNTA LA PALABRA");

  await boton(page, "DIBUJA LA LETRA").click();
  const lienzo = page.locator(".letras-trazar");
  await expect(lienzo).toBeVisible();
  // La A, siguiendo cada trazo de la guía con el ratón.
  const trazos = await lienzo.locator(".letras-guia").evaluateAll((lineas: SVGPolylineElement[]) => lineas.map((linea) => [...linea.points].map((punto) => {
    const sitio = punto.matrixTransform(linea.getScreenCTM()!);
    return [sitio.x, sitio.y] as const;
  })));
  await expect.poll(async () => (await dicho()).slice(-2)).toEqual(["Dibuja esta letra con el dedo. Empieza en el punto verde.", "a"]);
  const antes = (await dicho()).length;
  for (const trazo of trazos) {
    await page.mouse.move(...trazo[0]);
    await page.mouse.down();
    for (const sitio of trazo) await page.mouse.move(...sitio);
    await page.mouse.up();
  }
  await expect(page.getByRole("img", { name: "2 de 6" })).toBeVisible();
  // Al acabar el trazo se dice la letra, antes de pasar a la siguiente.
  await expect.poll(async () => (await dicho()).slice(antes)).toEqual(["Levanta el dedo y sigue desde el punto verde.", "a", "e"]);
  await boton(page, "Volver al libro").click();
  await boton(page, "VUELVE").click();
  await expect(boton(page, "Libro BOSQUE: 2 de 7 juegos hechos")).toBeVisible();
});
