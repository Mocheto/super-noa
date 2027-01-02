import { boton, expect, test } from "./comun.ts";

test("elegir el catalán en la portada cambia todo el juego y se recuerda", async ({ page }) => {
  await page.goto("");
  await boton(page, "Idioma: Castellano").click();
  await expect(boton(page, "English")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(boton(page, "Català")).toHaveCount(0);
  await boton(page, "Idioma: Castellano").click();
  await boton(page, "Català").click();
  await expect(boton(page, "COM ES JUGA")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "ca");

  await page.reload();
  await expect(boton(page, "Idioma: Català")).toBeVisible();
  await boton(page, "MAPA").click();
  await expect(boton(page, "VESTITS")).toBeVisible();
  await boton(page, "Mostra POMERES").or(boton(page, "Explora POMERES")).focus();
  await page.keyboard.press("Enter");
  await boton(page, "Juga a CAMI").click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await boton(page, "Pausa").click();
  await expect(page.getByText("SEGUEIX")).toBeVisible();
  await boton(page, "MAPA").click();
  await boton(page, "CASA").click();
  await expect(boton(page, "Torna al mapa")).toBeVisible();
});
