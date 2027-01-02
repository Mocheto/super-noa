import { readFileSync } from "node:fs";
import { expect, test as base, type Page } from "@playwright/test";

/** El progreso con el que empieza cada prueba (lo genera `e2e/progreso-prueba.ts`). */
const PROGRESO = readFileSync(new URL("./progreso-prueba.json", import.meta.url), "utf8");

/** Hora y clima fijos para que la casa no dependa del momento en que corren las pruebas. */
export const CASA_FIJA = "?casaHora=12&casaClima=sol";

/**
 * Cada prueba empieza con el progreso de prueba y en silencio, y al acabar comprueba que no ha habido errores
 * en la consola ni en la página y que no ha fallado ninguna petición.
 */
export const test = base.extend<{ problemas: string[] }>({
  problemas: [async ({ page }, usar) => {
    const problemas: string[] = [];
    page.on("console", (mensaje) => { if (mensaje.type() === "error") problemas.push(`consola: ${mensaje.text()}`); });
    page.on("pageerror", (error) => problemas.push(`página: ${error.message}`));
    page.on("requestfailed", (peticion) => {
      // Un dibujo que se deja de cargar porque su estancia se cierra (net::ERR_ABORTED) no es un fallo;
      // uno que no existe llega como respuesta 404 y lo recoge el oyente de abajo.
      if (peticion.failure()?.errorText !== "net::ERR_ABORTED") problemas.push(`petición fallida: ${peticion.url()} (${peticion.failure()?.errorText})`);
    });
    page.on("response", (respuesta) => {
      if (respuesta.status() >= 400) problemas.push(`HTTP ${respuesta.status()}: ${respuesta.url()}`);
      // `vite preview` responde con la página (200, HTML) a lo que no existe: un recurso que llega como HTML falta.
      else if (new URL(respuesta.url()).pathname.includes("/assets/") && respuesta.headers()["content-type"]?.includes("text/html"))
        problemas.push(`no existe: ${respuesta.url()}`);
    });
    await page.addInitScript((guardado) => {
      // Solo la primera carga de la pestaña: así una recarga conserva lo jugado.
      if (sessionStorage.getItem("e2e-progreso")) return;
      sessionStorage.setItem("e2e-progreso", "1");
      localStorage.setItem("super-noa-progress-v1", guardado);
      localStorage.setItem("super-noa-muted", "true");
    }, PROGRESO);
    await usar(problemas);
    expect(problemas, "sin errores ni peticiones fallidas").toEqual([]);
  }, { auto: true }],
});

export { expect };

/** Un botón por su nombre accesible (empieza por `nombre`). */
export const boton = (page: Page, nombre: string) => page.getByRole("button", { name: new RegExp(`^${nombre}`) }).first();

/**
 * Pulsa un botón de la escena. Los de la casa y el bosque son botones de teclado sobre el dibujo, a veces animados
 * o fuera de la vista, así que se pulsan como lo haría el teclado, sin esperar a que estén quietos.
 */
export async function pulsarEnEscena(page: Page, nombre: string) {
  const elemento = boton(page, nombre);
  await expect(elemento).toBeAttached();
  await elemento.evaluate((nodo: HTMLElement) => nodo.click());
}

/** Abre el juego y llega al mapa. */
export async function irAlMapa(page: Page, busqueda = "") {
  await page.goto(busqueda);
  await boton(page, "MAPA").click();
  await expect(boton(page, "CASA")).toBeVisible();
}

/** Desde el mapa, abre la casa (en la habitación). */
export async function irALaCasa(page: Page) {
  await irAlMapa(page, CASA_FIJA);
  await boton(page, "CASA").click();
  await expect(boton(page, "Puerta: sal al jardín")).toBeAttached();
}

/** Cierra la ventana de llegada («¡HOLA!») si sale. */
export async function cerrarLlegada(page: Page) {
  const sigue = boton(page, "SIGUE");
  // La ventana puede tardar (el bosque se descarga al abrirlo) y `isVisible` no espera.
  if (await sigue.waitFor({ state: "visible", timeout: 3_000 }).then(() => true, () => false)) await sigue.click();
  await expect(sigue).toBeHidden();
}

/** Con sonido y con una voz de mentira, que el navegador de las pruebas no tiene. Devuelve cómo leer lo que ha dicho (con `conIdioma`, «ca-ES hola»). */
export async function vozDeMentira(page: Page, conIdioma = false) {
  await page.addInitScript((idioma) => {
    localStorage.setItem("super-noa-muted", "false");
    const dicho: string[] = [];
    Object.assign(window, { dicho });
    Object.defineProperty(window, "speechSynthesis", { value: Object.assign(new EventTarget(), {
      getVoices: () => [], cancel: () => {}, speak: (frase: SpeechSynthesisUtterance) => { dicho.push(idioma ? `${frase.lang} ${frase.text}` : frase.text); setTimeout(() => frase.onend?.(new Event("end") as SpeechSynthesisEvent), 10); },
    }) });
  }, conIdioma);
  return () => page.evaluate(() => (window as unknown as { dicho: string[] }).dicho);
}

/** Qué botones de `zona` se pisan, qué se sale de la pantalla y qué texto no cabe en su sitio. */
export const sePisanOSeSalen = (page: Page, zona: string) => page.locator(zona).evaluate(async (raiz) => {
  // A medio entrar, una página girada no está donde estará.
  await Promise.all(document.getAnimations().filter((una) => una.effect?.getComputedTiming().endTime !== Infinity).map((una) => una.finished.catch(() => {})));
  const mal: string[] = [], margen = 1;
  const nombre = (nodo: Element) => (nodo.getAttribute("aria-label") ?? nodo.textContent ?? "").trim() || nodo.className;
  // De las paradas del camino sale el tramo hasta la siguiente, y de las tapas asoma alguien.
  const botones = [...raiz.querySelectorAll("button")].filter((nodo) => nodo.checkVisibility({ visibilityProperty: true })).map((nodo) => ({ nodo, caja: nodo.getBoundingClientRect() }));
  botones.forEach(({ nodo, caja }, n) => {
    if (caja.left < -margen || caja.right > innerWidth + margen || caja.top < -margen || caja.bottom > innerHeight + margen) mal.push(`${nombre(nodo)} se sale`);
    if (!nodo.querySelector(".letras-tramo, .letras-tapa-noa, .letras-tapa-amigo") && nodo.scrollWidth > nodo.clientWidth + margen) mal.push(`${nombre(nodo)} no cabe`);
    for (const otro of botones.slice(n + 1)) {
      const ancho = Math.min(caja.right, otro.caja.right) - Math.max(caja.left, otro.caja.left), alto = Math.min(caja.bottom, otro.caja.bottom) - Math.max(caja.top, otro.caja.top);
      if (ancho > margen && alto > margen) mal.push(`${nombre(nodo)} pisa ${nombre(otro.nodo)}`);
    }
  });
  for (const nodo of raiz.querySelectorAll(".letras-trazar, .letras-ronda")) if (nodo.getBoundingClientRect().bottom > innerHeight + margen) mal.push(`${nodo.classList[0]} se sale ${Math.round(nodo.getBoundingClientRect().bottom - innerHeight)} px`);
  for (const nodo of raiz.querySelectorAll(".letras-palabra, .letras-frase, .letras-hoja")) {
    const caja = nodo.getBoundingClientRect();
    if (caja.left < -margen || caja.right > innerWidth + margen || nodo.scrollWidth > nodo.clientWidth + margen) mal.push(`${nombre(nodo)} no cabe`);
  }
  return mal;
});
