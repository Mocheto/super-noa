/** Lo que pasa cuando falla la red o el guardado: estas pruebas provocan el fallo, así que no usan la vigilancia común. */
import { expect, test, type Page } from "@playwright/test";
import { boton } from "./comun.ts";

const CLAVE = "super-noa-progress-v1";
const guardar = (page: Page, datos: Record<string, string>) => page.addInitScript((entradas) => {
  if (sessionStorage.getItem("e2e")) return;
  sessionStorage.setItem("e2e", "1");
  for (const [clave, valor] of Object.entries(entradas)) localStorage.setItem(clave, valor);
}, { "super-noa-muted": "true", ...datos });
const jugado = JSON.stringify({ version: 2, regalosDesde: 1, unlocked: 3, levelStats: { "1-1": { completed: true, bestApples: 2 } }, stickers: [] });

test("si no llega un trozo del juego, sale OTRA VEZ y al volver la red se recarga", async ({ page }) => {
  await guardar(page, { [CLAVE]: jugado });
  await page.goto("");
  let cortada = true;
  await page.route(/assets\/WorldMap-.*\.js/, (ruta) => cortada ? ruta.abort() : ruta.continue());
  await boton(page, "¡A JUGAR!").click();
  await expect(boton(page, "OTRA VEZ")).toBeVisible();
  await page.context().setOffline(true);
  await boton(page, "OTRA VEZ").click();
  await expect(page.getByText("No hay conexión.")).toBeVisible();
  await page.context().setOffline(false);
  cortada = false;
  await boton(page, "OTRA VEZ").click();
  await boton(page, "¡A JUGAR!").click();
  await expect(boton(page, "Ver MANZANOS:")).toBeVisible();
});

test("un guardado dañado se aparta y el juego sigue desde el respaldo", async ({ page }) => {
  const roto = jugado.slice(0, -20);
  await guardar(page, { [CLAVE]: roto, "super-noa-progress-respaldo": jugado });
  await page.goto("");
  await expect(page.getByText("El progreso guardado estaba dañado.")).toBeVisible();
  const leer = (clave: string) => page.evaluate((nombre) => localStorage.getItem(nombre), clave);
  expect(await leer("super-noa-progress-danado")).toBe(roto);
  await expect.poll(async () => (JSON.parse(await leer(CLAVE) ?? "{}") as { unlocked?: number }).unlocked).toBe(3);
});

test("un dibujo que falla no se pide sin parar y se ve en cuanto llega", async ({ page }) => {
  await guardar(page, { [CLAVE]: jugado });
  let pedidas = 0, cortada = true;
  await page.route(/enemies-v1\.webp/, (ruta) => { pedidas += 1; return cortada ? ruta.fulfill({ status: 503 }) : ruta.continue(); });
  await page.goto("");
  await boton(page, "¡A JUGAR!").click();
  await boton(page, "Ver MANZANOS:").focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /^Jugar / }).first().click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.waitForTimeout(2_500);
  expect(pedidas).toBeLessThan(12);
  cortada = false;
  const llega = page.waitForResponse((respuesta) => respuesta.url().includes("enemies-v1.webp") && respuesta.ok(), { timeout: 20_000 });
  expect((await llega).ok()).toBe(true);
});

test("un error del juego queda apuntado en Ajustes, con su pantalla, y se puede borrar", async ({ page }) => {
  await guardar(page, { [CLAVE]: jugado });
  await page.goto("");
  await boton(page, "¡A JUGAR!").waitFor();
  await page.evaluate(() => { window.setTimeout(() => { throw new Error("fallo de prueba"); }, 0); });
  await expect.poll(() => page.evaluate(() => localStorage.getItem("super-noa-errores"))).toContain("fallo de prueba");
  await page.getByRole("button", { name: /ajustes/i }).first().click();
  const errores = page.locator("fieldset", { hasText: "Últimos errores" });
  await expect(errores).toContainText("home");
  await expect(errores).toContainText("fallo de prueba");
  await boton(page, "Borrar").click();
  await expect(errores).toBeHidden();
});
