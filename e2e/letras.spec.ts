import type { Page } from "@playwright/test";
import { boton, expect, irAlMapa, sePisanOSeSalen, test, vozDeMentira } from "./comun.ts";

/** Toca respuestas hasta acertar, ronda a ronda, como haría quien no sabe leer. */
async function acertarTodo(page: Page, juego: string, titulo: string) {
  await boton(page, juego).click();
  const bien = page.getByRole("heading", { name: titulo });
  await expect(async () => {
    if (await bien.isVisible()) return;
    // Sin esperar a que esté quieta: la buena late tras dos fallos.
    for (const opcion of await page.locator(".letras-ronda:not([inert]) .letras-opcion:enabled").all()) await opcion.evaluate((nodo: HTMLElement) => nodo.click(), undefined, { timeout: 300 }).catch(() => {});
    expect(await bien.isVisible()).toBe(true);
  }).toPass({ timeout: 40_000, intervals: [100] });
  // La ventana no acepta toques en su primer medio segundo.
  await page.waitForTimeout(600);
}
async function acabarJuego(page: Page, juego: string, textos = { bien: "¡MUY BIEN!", sigue: "SIGUE", hecho: "hecho" }) {
  await acertarTodo(page, juego, textos.bien);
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
  const dicho = await vozDeMentira(page);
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
  await expect(boton(page, "Libro BOSQUE: 2 de 13 juegos hechos")).toBeVisible();
});

test("conocer las letras: la presenta, la pide, explica el fallo y ayuda a quien se queda parado", async ({ page }) => {
  const todo = await vozDeMentira(page);
  const dicho = async (ultimas: number) => (await todo()).slice(-ultimas);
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
  // Con las vocales solas aún no se puede leer: se escucha. Desde el segundo libro, no dice la palabra.
  expect((await dicho(2))[0]).toBe("Escucha la palabra, mira cómo se escribe y toca su dibujo.");
  await boton(page, "Volver al libro").click();
  await boton(page, "VUELVE").click();
  await boton(page, "Libro MAR").click();
  await boton(page, "LEE Y TOCA").click();
  await page.waitForTimeout(900);
  expect(await dicho(1)).toEqual(["Lee la palabra y toca su dibujo."]);
});

const JUEGOS = ["CONOCE LAS LETRAS", "DIBUJA LA LETRA", "¿QUE LETRA SUENA", "BUSCA EL DIBUJO", "PAREJAS", "JUNTA LA PALABRA", "RANAS QUE RIMAN", "LEE Y TOCA", "¿POR CUAL EMPIEZA", "EL SONIDO PERDIDO", "LETRA A LETRA", "ESCRIBE LA PALABRA", "LEE EL CUENTO"];
/** No están en Bosque. */
const CON_CONSONANTES = ["¿QUE SILABA SUENA"];

/** Acierta la ronda a la vista, tocándolo todo desde dentro. `false` si es de dibujar. */
const acertarRonda = (page: Page) => page.evaluate(async () => {
  const ronda = document.querySelector(".letras-ronda")!;
  const tocar = async (nodo: HTMLElement) => { nodo.click(); await new Promise((seguir) => setTimeout(seguir, 5)); };
  const quedan = (que: string) => ronda.hasAttribute("inert") ? [] : [...ronda.querySelectorAll<HTMLElement>(que)];
  if (ronda.querySelector(".letras-trazar")) return false;
  for (let vez = 0; vez < 12 && !ronda.hasAttribute("inert"); vez++) {
    const cartas = quedan(".letras-carta");
    for (const una of cartas) for (const otra of cartas) if (una !== otra) for (const carta of [una, otra]) if (!carta.matches(".is-hallada")) await tocar(carta);
    for (const nodo of quedan(".letras-opcion:not(.letras-carta):enabled")) await tocar(nodo);
    if (quedan(".letras-hoja").length) await tocar(quedan("button").at(-1)!);
  }
  return true;
});

/** Los de una tableta, de pie y tumbada, también con la barra del navegador a la vista, y los de una pequeña. */
const TABLETAS = [[800, 1280], [800, 1160], [820, 1050], [768, 930], [753, 1037], [712, 1000], [601, 905], [600, 800], [1280, 800], [1280, 690], [1024, 640], [960, 540]] as const;

/** Abre la balda, el camino y todos los juegos de un libro, ronda a ronda y en todos los tamaños, mirando que nada se pise ni se salga. */
async function mirarLibro(page: Page, libro: string, tamanos: readonly (readonly [number, number])[]) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  // Siempre las mismas palabras.
  await page.addInitScript(() => { let semilla = 7919; Math.random = () => (semilla = (semilla * 48271) % 2147483647) / 2147483647; });
  const mal: string[] = [];
  const mirar = async (donde: string) => {
    for (const [width, height] of tamanos) {
      await page.setViewportSize({ width, height });
      mal.push(...(await sePisanOSeSalen(page, ".letras")).map((que) => `${width}x${height} ${donde}: ${que}`));
    }
  };
  await irAlMapa(page, "");
  await boton(page, "LETRAS").click();
  await mirar("balda");
  await boton(page, `Libro ${libro}`).click();
  await expect(page.locator(".letras-parada").first()).toBeVisible();
  await mirar("camino");
  for (const juego of libro === "BOSQUE" ? JUEGOS : [...JUEGOS, ...CON_CONSONANTES]) {
    await boton(page, juego.replace("?", "\\?")).click();
    for (let n = 1; ; n++) {
      if (juego === "CONOCE LAS LETRAS") { await mirar(`${juego} ${n}, al presentarla`); await page.clock.fastForward(2000); }
      await expect(page.locator(".letras-ronda:not([inert]) :is(.letras-opcion, .letras-trazar, .letras-hoja)").first()).toBeVisible();
      await mirar(`${juego} ${n}`);
      if (!await acertarRonda(page)) break;
      await page.clock.fastForward(2000);
      if (await page.getByRole("img", { name: new RegExp(`^${n} de ${n}$`) }).count()) break;
      await expect(page.getByRole("img", { name: new RegExp(`^${n + 1} de `) })).toBeVisible();
    }
    const sigue = boton(page, "SIGUE");
    if (await sigue.count()) { await page.clock.fastForward(1000); await sigue.click(); } else await boton(page, "Volver al libro").click();
  }
  expect(mal).toEqual([]);
}
// El de las palabras más cortas, el de las más largas y uno de en medio.
for (const libro of ["BOSQUE", "MAR", "DINOS"]) test(`nada se pisa ni se sale en el libro ${libro}`, ({ page }, info) => {
  test.slow();
  return mirarLibro(page, libro, info.project.name === "tableta" ? TABLETAS : [[740, 340]]);
});

test("con la última estrella, el libro es de oro", async ({ page }) => {
  await page.addInitScript(() => {
    const guardado = JSON.parse(localStorage.getItem("super-noa-progress-v1")!);
    guardado.letras ??= ["conoce", "trazar", "suena", "empieza", "parejas", "juntar", "rimas", "inicial", "perdido", "corral", "escribe", "cuento"].map((juego) => `bosque:${juego}`);
    localStorage.setItem("super-noa-progress-v1", JSON.stringify(guardado));
  });
  await irAlMapa(page, "");
  await boton(page, "LETRAS").click();
  await boton(page, "Libro BOSQUE").click();
  await acertarTodo(page, "LEE Y TOCA", "¡LIBRO ENTERO!");
  await boton(page, "SIGUE").click();
  await expect(boton(page, "Libro BOSQUE: 13 de 13 juegos hechos")).toHaveClass(/is-de-oro/);
  await expect(boton(page, "Libro MAR")).toHaveClass(/is-siguiente/);
  // Entero, trae las minúsculas: las parejas y el cuento como en un libro de papel.
  await boton(page, "Libro BOSQUE").click();
  await expect(page.locator(".letras-parada")).toHaveCount(15);
  await boton(page, "CUENTO EN PEQUEÑO").click();
  await expect(page.locator(".letras-frase")).toHaveText("Noaveunoso.");
  await boton(page, "Volver al libro").click();
  await boton(page, "GRANDES Y PEQUEÑAS").click();
  await juntarParejas(page);
  await expect(page.getByRole("heading", { name: "¡MUY BIEN!" })).toBeVisible({ timeout: 10_000 });
});

test("las sílabas, y el repaso de las letras que ya han salido", async ({ page }) => {
  await irAlMapa(page, "");
  await boton(page, "LETRAS").click();
  await expect(boton(page, "REPASO")).toHaveCount(0);
  await boton(page, "Libro MAR").click();
  await acabarJuego(page, "¿QUE SILABA SUENA?");
  await acabarJuego(page, "¿QUE LETRA SUENA?");
  await boton(page, "VUELVE").click();
  await boton(page, "REPASO").click();
  await expect(page.getByRole("img", { name: "1 de 6" })).toBeVisible();
  await boton(page, "Volver al libro").click();
  await expect(boton(page, "Libro MAR: 2 de 14 juegos hechos")).toBeVisible();
});

test("escribir NOA: letra a letra, con la voz, y la palabra al acabar", async ({ page }) => {
  const dicho = await vozDeMentira(page);
  await irAlMapa(page, "");
  await boton(page, "LETRAS").click();
  await boton(page, "Libro BOSQUE").click();
  await boton(page, "ESCRIBE LA PALABRA").click();
  await expect.poll(async () => (await dicho()).slice(-3)).toEqual(["Escribe la palabra con el dedo, letra a letra.", "Noa", "Baja recto."]);
  for (const letra of ["N", "O", "A"]) {
    await expect(page.locator(".letras-escribir:not([inert])").getByRole("img", { name: `letra ${letra} ` })).toBeVisible();
    for (const trazo of await trazosALaVista(page)) await dibujar(page, trazo);
  }
  await expect.poll(async () => (await dicho()).slice(-2)).toEqual(["a", "Noa"]);
  await expect(page.getByRole("img", { name: "2 de 3" })).toBeVisible({ timeout: 10_000 });
});

test("los libros en catalán: juegos nuevos, su voz y sus estrellas aparte", async ({ page }) => {
  const dicho = await vozDeMentira(page, true);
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
  await expect(boton(page, "Llibre BOSC: 3 de 13 jocs fets")).toBeVisible();
  await boton(page, "Castellano").click();
  await expect(boton(page, "Libro BOSQUE: 0 de 13 juegos hechos")).toBeVisible();
  // El inglés, hecho pero escondido. El idioma elegido se recuerda.
  await expect(boton(page, "English")).toHaveCount(0);
  await boton(page, "Català").click();
  await boton(page, "TORNA").click();
  // El idioma es el de todo el juego: el mapa también ha cambiado.
  await boton(page, "LLETRES").click();
  await expect(boton(page, "Llibre BOSC: 3 de 13 jocs fets")).toBeVisible();
});

test("un libro nuevo: la historia se lee frase a frase, con la voz de cada palabra, y las letras dobles van juntas", async ({ page }) => {
  const dicho = await vozDeMentira(page);
  await irAlMapa(page);
  await boton(page, "LETRAS").click();
  await boton(page, "Libro PIRATAS").click();
  await boton(page, "LEE EL CUENTO").click();
  await expect.poll(async () => (await dicho()).at(-1)).toBe("Lee el cuento. Si una palabra te cuesta, tócala y la oirás. Al acabar, toca el botón verde.");
  await boton(page, "BARCO").click();
  await expect.poll(async () => (await dicho()).at(-1)).toBe("barco");
  for (const frase of ["El barco llega a la isla.", "El loro tiene un mapa.", "El mapa marca una caja.", "¡La caja tiene una bandera!"]) {
    await page.locator(".letras-ronda:not([inert])").getByRole("button", { name: "LEIDO" }).click();
    await expect.poll(dicho).toContain(frase);
  }
  // La pregunta del final: fallar la repite, y al acertar se oye la frase que lo contaba.
  await expect.poll(dicho).toContain("¿Qué hay en la caja?");
  await page.locator(".letras-ronda:not([inert]) .letras-opcion[aria-label='MAPA']").click();
  await expect.poll(async () => (await dicho()).slice(-2)).toEqual(["Prueba otra vez.", "¿Qué hay en la caja?"]);
  await boton(page, "BANDERA").click();
  await expect.poll(async () => (await dicho()).slice(-2)).toEqual(["bandera", "¡La caja tiene una bandera!"]);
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
  await expect(page.locator(".letras-parada")).toHaveCount(13);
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
