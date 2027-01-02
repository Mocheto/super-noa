import { boton, expect, test } from "./comun.ts";

test("la copia del progreso: guardar, cargar y deshacer desde Ajustes", async ({ page }, info) => {
  await page.goto("");
  await page.getByRole("button", { name: /ajustes/i }).first().click();
  await boton(page, "Abrir la copia del progreso").click();
  const pregunta = await page.locator("label[for=puerta-respuesta]").innerText();
  const [a, b] = pregunta.match(/\d+/g)!.map(Number);
  await page.getByLabel("Respuesta").fill(String(a * b));
  await boton(page, "Seguir").click();

  const descarga = page.waitForEvent("download");
  await boton(page, "Guardar copia").click();
  const archivo = await (await descarga).path();
  const copia = JSON.parse((await import("node:fs")).readFileSync(archivo, "utf8")) as { progreso: { levelStats: Record<string, { completed: boolean }> } };
  await expect(page.getByText("Copia preparada.")).toBeVisible();

  // Se carga una copia con menos jugado: se enseña el resumen, se sustituye y se deshace.
  const elegir = page.locator(".copia-cargar input");
  await elegir.setInputFiles({ name: "otra.txt", mimeType: "text/plain", buffer: Buffer.from("hola") });
  await expect(page.getByText("Ese archivo no es una copia de Super Noa.")).toBeVisible();
  const vacia = JSON.stringify({ ...copia, progreso: { version: 2, unlocked: 0, levelStats: {}, stickers: [] } });
  await elegir.setInputFiles({ name: "vacia.txt", mimeType: "text/plain", buffer: Buffer.from(vacia) });
  await expect(page.locator(".copia-resumen")).toBeVisible();
  await page.getByRole("group", { name: "Copia del progreso" }).screenshot({ path: `test-results/copia-resumen-${info.project.name}.png` });
  const superadas = () => page.evaluate(() => Object.values((JSON.parse(localStorage.getItem("super-noa-progress-v1")!) as { levelStats: Record<string, { completed: boolean }> }).levelStats).filter((n) => n.completed).length);
  const antes = await superadas();
  expect(antes).toBeGreaterThan(0);
  expect(Object.values(copia.progreso.levelStats).filter((n) => n.completed).length).toBe(antes);
  await boton(page, "Sustituir por la copia").click();
  await expect(page.getByText("Copia cargada.")).toBeVisible();
  await expect.poll(superadas).toBe(0);
  await boton(page, "Deshacer la última carga").click();
  await expect.poll(superadas).toBe(antes);
  await page.getByRole("group", { name: "Copia del progreso" }).screenshot({ path: `test-results/copia-${info.project.name}.png` });
});
