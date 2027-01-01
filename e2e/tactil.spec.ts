/**
 * Los botones táctiles no dejan que el móvil elija texto ni amplíe la página al mantenerlos pulsados (en el iPhone eso
 * cortaba el paso de Noa). Aquí corre Chromium: se comprueba lo que se le pide al navegador, no el gesto de Safari.
 */
import { boton, expect, irAlMapa, test } from "./comun.ts";

test.use({ hasTouch: true });

test("mantener pulsado un botón táctil no elige texto ni corta la pulsación", async ({ page }) => {
  await irAlMapa(page);
  await boton(page, "Ver MANZANOS:").focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /^Jugar / }).first().click();
  const flecha = page.locator(".touch-direction").last();
  await expect(flecha).toBeVisible();
  // Nada de la partida se puede elegir, tampoco los textos que hay junto a los botones.
  expect(await page.locator(".game-frame, .game-frame *").evaluateAll((nodos) => nodos.filter((nodo) => getComputedStyle(nodo).userSelect !== "none").length)).toBe(0);

  await page.evaluate(() => {
    const visto: string[] = [];
    Object.assign(window, { visto });
    for (const tipo of ["touchstart", "pointerdown", "pointerup", "pointercancel", "contextmenu"])
      window.addEventListener(tipo, (event) => visto.push(`${tipo}${tipo === "touchstart" ? `:${event.defaultPrevented}` : ""}`));
  });
  const visto = () => page.evaluate(() => (window as unknown as { visto: string[] }).visto);
  const caja = (await flecha.boundingBox())!;
  const dedo = await page.context().newCDPSession(page);
  await dedo.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: caja.x + caja.width / 2, y: caja.y + caja.height / 2 }] });
  await page.waitForTimeout(1_200);
  expect(await visto()).toEqual(["pointerdown", "touchstart:true"]);
  await dedo.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(visto).toEqual(["pointerdown", "touchstart:true", "pointerup"]);
});
