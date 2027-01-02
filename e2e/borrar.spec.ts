import type { Page } from "@playwright/test";
import { boton, expect, test } from "./comun.ts";

const pasarPuerta = async (page: Page, respuesta?: string) => {
  const [a, b] = (await page.locator("label[for=puerta-respuesta]").innerText()).match(/\d+/g)!.map(Number);
  await page.getByLabel("Respuesta").fill(respuesta ?? String(a * b));
  await boton(page, "Seguir").click();
};

test("borrar la partida pide la puerta para adultos y se puede recuperar, también al volver a abrir el juego", async ({ page }, info) => {
  const superadas = () => page.evaluate(() => Object.values((JSON.parse(localStorage.getItem("super-noa-progress-v1")!) as { levelStats: Record<string, { completed: boolean }> }).levelStats).filter((n) => n.completed).length);
  await page.goto("");
  await page.getByRole("button", { name: /ajustes/i }).first().click();
  const antes = await superadas();
  expect(antes).toBeGreaterThan(0);

  await boton(page, "Abrir el borrado de la partida").click();
  await pasarPuerta(page, "1");
  await expect(boton(page, "Borrar la partida")).toBeHidden();
  await pasarPuerta(page);
  const apartado = page.locator("fieldset", { hasText: "Empezar de nuevo" });
  await apartado.scrollIntoViewIfNeeded();
  await apartado.screenshot({ path: `test-results/borrar-${info.project.name}.png` });
  await boton(page, "Borrar la partida").click();
  await expect(page.getByText("Partida borrada.")).toBeVisible();
  await expect.poll(superadas).toBe(0);
  await expect(boton(page, "Borrar la partida")).toBeHidden();
  await apartado.screenshot({ path: `test-results/borrada-${info.project.name}.png` });

  await page.reload();
  await page.getByRole("button", { name: /ajustes/i }).first().click();
  await expect(page.getByText("Hay una partida borrada")).toBeVisible();
  await boton(page, "Abrir el borrado de la partida").click();
  await pasarPuerta(page);
  await boton(page, "Recuperar la partida borrada").click();
  await expect.poll(superadas).toBe(antes);
  await expect(page.getByText("Hay una partida borrada")).toBeHidden();
});
