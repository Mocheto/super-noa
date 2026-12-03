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
  await boton(page, "¡A JUGAR!").click();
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
