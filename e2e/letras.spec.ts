import type { Page } from "@playwright/test";
import { boton, expect, irAlMapa, test } from "./comun.ts";

/** Toca respuestas hasta acertar, ronda a ronda, como haría quien no sabe leer. */
async function acabarJuego(page: Page, juego: string, textos = { bien: "¡MUY BIEN!", sigue: "SIGUE", hecho: "hecho" }) {
  await boton(page, juego).click();
  const bien = page.getByRole("heading", { name: textos.bien });
  await expect(async () => {
    if (await bien.isVisible()) return;
    // Sin esperar a que esté quieta: la buena late tras dos fallos.
    for (const opcion of await page.locator(".letras-ronda:not([inert]) .letras-opcion:enabled").all()) await opcion.evaluate((nodo: HTMLElement) => nodo.click(), undefined, { timeout: 300 }).catch(() => {});
    expect(await bien.isVisible()).toBe(true);
  }).toPass({ timeout: 40_000, intervals: [100] });
  // La ventana no acepta toques en su primer medio segundo.
  await page.waitForTimeout(600);
  await boton(page, textos.sigue).click();
  await expect(boton(page, `${juego.replace("?", "\\?")}: ${textos.hecho}`)).toBeVisible();
}

/** Gira todas las parejas posibles hasta acabar los tableros. */
async function juntarParejas(page: Page) {
  const tablero = () => page.locator(".letras-ronda:not([inert]) .letras-carta");
  for (let ronda = 0; ronda < 2; ronda++) {
    await expect(page.locator(".letras-ronda:not([inert]) .letras-carta.is-tapada").first()).toBeVisible();
    const total = await tablero().count();
    for (let a = 0; a < total; a++) for (let b = a + 1; b < total; b++) {
      if (await page.locator(".letras-ronda[inert]").count()) break;
      if (await page.locator(".letras-carta.is-hallada").and(tablero().nth(a).or(tablero().nth(b))).count()) continue;
      for (const n of [a, b]) await tablero().nth(n).evaluate((nodo: HTMLElement) => nodo.click(), undefined, { timeout: 300 }).catch(() => {});
    }
    await expect(page.locator(".letras-carta:not(.is-hallada)")).toHaveCount(0);
    if (ronda === 0) await expect(page.locator(".letras-ronda:not([inert]) .letras-carta.is-tapada").first()).toBeVisible({ timeout: 10_000 });
  }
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
  await irAlMapa(page, "");
  await boton(page, "LETRAS").click();
  await boton(page, "Libro BOSQUE").click();
  await expect.poll(async () => (await dicho()).slice(-3)).toEqual(["El bosque.", "Ahora toca…", "Conoce las letras."]);
  await acabarJuego(page, "LEE Y TOCA");
  expect(await dicho()).toContain("¡Muy bien! Has ganado una estrella.");
  await acabarJuego(page, "JUNTA LA PALABRA");

  await boton(page, "DIBUJA LA LETRA").click();
  const lienzo = page.locator(".letras-trazar");
  await expect(lienzo).toBeVisible();
  const trazos = await lienzo.locator(".letras-guia").evaluateAll((lineas: SVGPolylineElement[]) => lineas.map((linea) => [...linea.points].map((punto) => {
    const sitio = punto.matrixTransform(linea.getScreenCTM()!);
    return [sitio.x, sitio.y] as const;
  })));
  const dibujar = async (sitios: readonly (readonly [number, number])[]) => {
    await page.mouse.move(...sitios[0]);
    await page.mouse.down();
    for (const sitio of sitios) await page.mouse.move(...sitio);
    await page.mouse.up();
  };
  await expect.poll(async () => (await dicho()).slice(-3)).toEqual(["Dibuja con el dedo, encima de la letra.", "a", "Baja torcido por un lado."]);
  // Un garabato no vale, y se dice.
  const { x, y, width, height } = (await lienzo.boundingBox())!;
  await dibujar(Array.from({ length: 16 }, (_, n) => [x + width * (n % 2 ? 0.9 : 0.1), y + height * (0.1 + n * 0.05)] as const));
  await expect.poll(async () => (await dicho()).slice(-3)).toEqual(["¡Casi! Te has salido de la letra. Prueba otra vez.", "a", "Baja torcido por un lado."]);
  // Trazo a trazo: al hacer uno, dice el siguiente. Entera y algo torcida: se dice la letra, antes de pasar a la siguiente.
  const torcidos = trazos.map((trazo) => trazo.map(([a, b], n) => [a + 6 * Math.sin(n / 3), b + 5] as const));
  await dibujar(torcidos[0]);
  await expect.poll(async () => (await dicho()).at(-1)).toBe("Ahora, por el otro lado.");
  const antes = (await dicho()).length;
  await dibujar(torcidos[1]);
  await dibujar(torcidos[2]);
  await expect(page.getByRole("img", { name: "2 de 6" })).toBeVisible();
  await expect.poll(async () => (await dicho()).slice(antes).filter((frase) => !frase.startsWith("Una raya en medio"))).toEqual(["¡Muy bien!", "a", "de…", "abeja", "e", "Baja recto."]);
  await boton(page, "Volver al libro").click();
  await boton(page, "VUELVE").click();
  await expect(boton(page, "Libro BOSQUE: 2 de 12 juegos hechos")).toBeVisible();
});

test("conocer las letras: la presenta, la pide, explica el fallo y ayuda a quien se queda parado", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("super-noa-muted", "false");
    const dicho: string[] = [];
    Object.assign(window, { dicho });
    Object.defineProperty(window, "speechSynthesis", { value: Object.assign(new EventTarget(), {
      getVoices: () => [], cancel: () => {}, speak: (frase: SpeechSynthesisUtterance) => { dicho.push(frase.text); setTimeout(() => frase.onend?.(new Event("end") as SpeechSynthesisEvent), 10); },
    }) });
  });
  const dicho = (ultimas: number) => page.evaluate((n) => (window as unknown as { dicho: string[] }).dicho.slice(-n), ultimas);
  await irAlMapa(page, "");
  await boton(page, "LETRAS").click();
  await boton(page, "Libro BOSQUE").click();
  await boton(page, "CONOCE LAS LETRAS").click();
  await expect.poll(() => dicho(6)).toEqual(["Esta es la…", "a", "de…", "abeja", "Toca la…", "a"]);
  await page.locator(".letras-opcion").filter({ hasNotText: /^A$/ }).click();
  await expect.poll(async () => (await dicho(4)).filter((_, n) => n !== 1)).toEqual(["Esa es la…", "Buscamos la…", "a"]);
  await expect.poll(() => dicho(2), { timeout: 12_000 }).toEqual(["Toca la…", "a"]);
  await page.locator(".letras-opcion").filter({ hasText: /^A$/ }).click();
  await expect.poll(() => dicho(4), { timeout: 10_000 }).toEqual(["Esta es la…", "e", "de…", "erizo"]);
  await boton(page, "Volver al libro").click();
  // Los dibujos entre los que se elige dicen su nombre; en «Lee y toca», no.
  await boton(page, "BUSCA EL DIBUJO").click();
  await expect.poll(async () => (await dicho(5))[0]).toBe("Busca el dibujo que empieza por esta letra.");
  await boton(page, "Volver al libro").click();
  await boton(page, "LEE Y TOCA").click();
  await page.waitForTimeout(900);
  expect(await dicho(1)).toEqual(["Lee la palabra y toca su dibujo."]);
});

test("las cartas de las parejas no se pisan ni se salen", async ({ page }) => {
  await irAlMapa(page, "");
  await boton(page, "LETRAS").click();
  await boton(page, "Libro BOSQUE").click();
  await boton(page, "PAREJAS").click();
  const cartas = await page.locator(".letras-carta").evaluateAll((todas) => todas.map((carta) => { const { left, right, top, bottom } = carta.getBoundingClientRect(); return { left, right, top, bottom }; }));
  expect(cartas).toHaveLength(6);
  for (const [n, una] of cartas.entries()) {
    expect(una.left >= 0 && una.right <= page.viewportSize()!.width).toBe(true);
    for (const otra of cartas.slice(n + 1)) expect(una.right <= otra.left || otra.right <= una.left || una.bottom <= otra.top || otra.bottom <= una.top, JSON.stringify([una, otra])).toBe(true);
  }
});

test("los libros en catalán: juegos nuevos, su voz y sus estrellas aparte", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("super-noa-muted", "false");
    const dicho: string[] = [];
    Object.assign(window, { dicho });
    Object.defineProperty(window, "speechSynthesis", { value: Object.assign(new EventTarget(), {
      getVoices: () => [], cancel: () => {}, speak: (frase: SpeechSynthesisUtterance) => { dicho.push(`${frase.lang} ${frase.text}`); setTimeout(() => frase.onend?.(new Event("end") as SpeechSynthesisEvent), 10); },
    }) });
  });
  const dicho = () => page.evaluate(() => (window as unknown as { dicho: string[] }).dicho);
  await irAlMapa(page, "");
  await boton(page, "LETRAS").click();
  await boton(page, "Català").click();
  await expect.poll(dicho).toContain("ca-ES Tria un llibre.");
  await boton(page, "Llibre BOSC").click();
  await boton(page, "PARELLES").click();
  await juntarParejas(page);
  await expect(page.getByRole("heading", { name: "MOLT BE!" })).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(600);
  await boton(page, "SEGUEIX").click();
  for (const juego of ["GRANOTES QUE RIMEN", "LLETRA A LLETRA"]) await acabarJuego(page, juego, { bien: "MOLT BE!", sigue: "SEGUEIX", hecho: "fet" });
  await boton(page, "TORNA").click();
  await expect(boton(page, "Llibre BOSC: 3 de 12 jocs fets")).toBeVisible();
  await boton(page, "Castellano").click();
  await expect(boton(page, "Libro BOSQUE: 0 de 12 juegos hechos")).toBeVisible();
  // El inglés, hecho pero escondido. El idioma elegido se recuerda.
  await expect(boton(page, "English")).toHaveCount(0);
  await boton(page, "Català").click();
  await boton(page, "TORNA").click();
  // El idioma es el de todo el juego: el mapa también ha cambiado.
  await boton(page, "LLETRES").click();
  await expect(boton(page, "Llibre BOSC: 3 de 12 jocs fets")).toBeVisible();
});

test("un libro nuevo: la historia se lee frase a frase, con la voz de cada palabra, y las letras dobles van juntas", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("super-noa-muted", "false");
    const dicho: string[] = [];
    Object.assign(window, { dicho });
    Object.defineProperty(window, "speechSynthesis", { value: Object.assign(new EventTarget(), {
      getVoices: () => [], cancel: () => {}, speak: (frase: SpeechSynthesisUtterance) => { dicho.push(frase.text); setTimeout(() => frase.onend?.(new Event("end") as SpeechSynthesisEvent), 10); },
    }) });
  });
  const dicho = () => page.evaluate(() => (window as unknown as { dicho: string[] }).dicho);
  await irAlMapa(page);
  await boton(page, "LETRAS").click();
  await boton(page, "Libro PIRATAS").click();
  await boton(page, "LEE EL CUENTO").click();
  await expect.poll(async () => (await dicho()).at(-1)).toBe("Lee el cuento. Si una palabra te cuesta, tócala y la oirás. Al acabar, toca el botón verde.");
  await boton(page, "BARCO").click();
  await expect.poll(async () => (await dicho()).at(-1)).toBe("barco");
  for (const frase of ["El barco llega a la isla.", "El loro tiene una llave.", "La llave abre una caja.", "¡Hay una joya!"]) {
    await page.locator(".letras-ronda:not([inert])").getByRole("button", { name: "LEIDO" }).click();
    await expect.poll(dicho).toContain(frase);
  }
  // La pregunta del final: fallar la repite, y al acertar se oye la frase que lo contaba.
  await expect.poll(dicho).toContain("¿Qué hay en la caja?");
  await page.locator(".letras-ronda:not([inert]) .letras-opcion[aria-label='LLAVE']").click();
  await expect.poll(async () => (await dicho()).slice(-2)).toEqual(["Prueba otra vez.", "¿Qué hay en la caja?"]);
  await boton(page, "JOYA").click();
  await expect.poll(async () => (await dicho()).slice(-2)).toEqual(["joya", "¡Hay una joya!"]);
  await expect(page.getByRole("heading", { name: "¡MUY BIEN!" })).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(600);
  await boton(page, "SIGUE").click();
  await boton(page, "¿POR CUAL EMPIEZA").click();
  await expect(page.locator(".letras-opcion", { hasText: "LL" })).toBeVisible();
});

/** Los trazos de la letra que se ve debajo, en la pantalla. */
const trazosALaVista = (page: Page) => page.locator(".letras-ronda:not([inert]) .letras-guia").evaluateAll((lineas: SVGPolylineElement[]) => lineas.map((linea) => [...linea.points].map((punto) => {
  const sitio = punto.matrixTransform(linea.getScreenCTM()!);
  return [sitio.x, sitio.y] as const;
})));
async function dibujar(page: Page, trazo: readonly (readonly [number, number])[]) {
  await page.mouse.move(...trazo[0]);
  await page.mouse.down();
  for (const sitio of trazo) await page.mouse.move(...sitio);
  await page.mouse.up();
}

test("un libro por dentro: el camino, la página del cuento y la letra que trae su dibujo", async ({ page }) => {
  await irAlMapa(page, "");
  await boton(page, "LETRAS").click();
  await boton(page, "Libro BOSQUE").click();
  await expect(page.locator(".letras-parada")).toHaveCount(12);
  await expect(page.locator(".is-siguiente .letras-parada-noa")).toBeVisible();
  // Se puede ir al último sin pasar por los demás.
  await boton(page, "LEE EL CUENTO").click();
  await expect(page.locator(".letras-hoja .letras-personaje")).toHaveCount(2);
  await boton(page, "Volver al libro").click();
  await boton(page, "DIBUJA LA LETRA").click();
  await expect(page.locator(".letras-punto")).toHaveCount(1);
  const trazos = await trazosALaVista(page);
  for (const [n, trazo] of trazos.entries()) {
    await dibujar(page, trazo);
    await expect(page.locator(".letras-punto")).toHaveCount(n < 2 ? 1 : 0);
  }
  await expect(page.locator(".letras-viva")).toHaveText("ABEJA");
  // La última es de memoria: no está debajo, pero sí en pequeño, para saber cuál es.
  await expect(page.locator(".letras-ejemplo")).toHaveCount(0);
  for (const letra of ["E", "I", "O", "U"]) {
    await expect(page.locator(".letras-ronda:not([inert])").getByRole("img", { name: `letra ${letra} ` })).toBeVisible({ timeout: 10_000 });
    for (const trazo of await trazosALaVista(page)) await dibujar(page, trazo);
  }
  await expect(page.locator(".letras-ejemplo")).toBeVisible({ timeout: 10_000 });
  await expect(page.locator(".letras-guia")).toHaveCount(0);
});
