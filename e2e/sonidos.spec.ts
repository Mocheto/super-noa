import { expect, test } from "@playwright/test";

test("la página de los sonidos: marcar, escribir de otra forma, grabar y conservarlo", async ({ page }) => {
  const errores: string[] = [];
  page.on("pageerror", (error) => errores.push(error.message));
  // Voz y micrófono de mentira: el navegador de las pruebas no tiene.
  await page.addInitScript(() => {
    const dicho: string[] = [];
    Object.assign(window, { dicho });
    Object.defineProperty(window, "speechSynthesis", { value: Object.assign(new EventTarget(), {
      getVoices: () => [], cancel: () => {}, speak: (frase: SpeechSynthesisUtterance) => { dicho.push(frase.text); setTimeout(() => frase.onend?.(new Event("end") as SpeechSynthesisEvent), 10); },
    }) });
    navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream;
  });
  await page.goto("sonidos.html");
  const ficha = page.getByRole("listitem").filter({ has: page.getByRole("button", { name: "Oír MA", exact: true }) });
  await ficha.getByRole("button", { name: "Oír MA" }).click();
  await ficha.getByRole("button", { name: "Cambiar" }).click();
  await ficha.getByRole("textbox").fill("maa");
  await ficha.getByRole("button", { name: "Oír MA" }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { dicho: string[] }).dicho)).toEqual(["ma", "maa"]);
  await ficha.getByRole("button", { name: "Grabar" }).click();
  await ficha.getByRole("button", { name: "Parar de grabar" }).click();
  await expect(ficha.getByText("Suena tu audio")).toBeVisible();
  await page.reload();
  await expect(ficha.getByText("Suena tu audio")).toBeVisible();
  const descarga = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar el archivo" }).click();
  expect((await descarga).suggestedFilename()).toBe("sonidos-noa.json");
  expect(errores).toEqual([]);
});
