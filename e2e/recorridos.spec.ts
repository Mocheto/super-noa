import { boton, cerrarLlegada, expect, irALaCasa, irAlMapa, pulsarEnEscena, test } from "./comun.ts";

test("abrir el juego y llegar al mapa", async ({ page }) => {
  await irAlMapa(page);
  await expect(boton(page, "TRAJES")).toBeVisible();
  await expect(boton(page, "Ver MANZANOS")).toBeAttached();
});

test("cambiar de traje en el mapa", async ({ page }) => {
  await irAlMapa(page);
  await boton(page, "TRAJES").click();
  const pirata = page.getByRole("radio", { name: "PIRATA" });
  await pirata.click();
  await expect(pirata).toBeChecked();
  await boton(page, "¡LISTO!").click();
  await boton(page, "TRAJES").click();
  await expect(page.getByRole("radio", { name: "PIRATA" })).toBeChecked();
});

test("probar un traje de pago, salir sin comprarlo y comprarlo", async ({ page }) => {
  await page.addInitScript(() => {
    const progreso = JSON.parse(localStorage.getItem("super-noa-progress-v1")!) as Record<string, unknown>;
    if (!progreso.puesto) localStorage.setItem("super-noa-progress-v1", JSON.stringify({ ...progreso, totalApples: 200 }));
  });
  await irAlMapa(page);
  const astronauta = page.getByRole("radio", { name: /^ASTRONAUTA/ });
  await boton(page, "TRAJES").click();
  await astronauta.click();
  await boton(page, "VUELVE").click();
  await boton(page, "TRAJES").click();
  await expect(page.getByRole("radio", { name: "PETO" })).toBeChecked();
  await astronauta.click();
  await boton(page, "COMPRA").click();
  await boton(page, "¡LISTO!").click();
  await boton(page, "TRAJES").click();
  await expect(astronauta).toBeChecked();
});

test("la ventana TRAJES cabe sin desplazar en cualquier tamaño", async ({ page }) => {
  await irAlMapa(page);
  await boton(page, "TRAJES").click();
  const ventana = page.locator(".ventana-trajes");
  // Con un traje en venta a la vista salen también las manzanas y los dos botones: es cuando más ocupa.
  await page.getByRole("radio", { name: /^BOMBERA/ }).click();
  for (const [width, height] of [[1823, 1289], [2560, 1440], [1366, 650], [1024, 768], [1920, 545], [800, 1280], [600, 900], [390, 844], [360, 640], [844, 390], [600, 400]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => ventana.evaluate((nodo) => [nodo.scrollWidth - nodo.clientWidth, nodo.scrollHeight - nodo.clientHeight]), `${width} × ${height}`).toEqual([0, 0]);
  }
});

test("jugar un rato la pantalla 1-1, pausar y volver al mapa", async ({ page }) => {
  await irAlMapa(page);
  // El mapa sigue a Noa con su cámara: el mundo se enfoca y se abre con el teclado, como con el mando.
  await boton(page, "Ver MANZANOS").focus();
  await page.keyboard.press("Enter");
  await boton(page, "Jugar SENDERO").click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(1_500);
  await page.keyboard.up("ArrowRight");
  await boton(page, "Pausa").click();
  await boton(page, "MAPA").click();
  await expect(boton(page, "CASA")).toBeVisible();
});

test("la habitación: deslizar la vista, la pecera y la jaula de hámsters", async ({ page }) => {
  await irALaCasa(page);
  await expect(boton(page, "Pecera: toca el agua")).toBeAttached();
  const escena = page.locator(".casa-fondo").first();
  const caja = await escena.boundingBox();
  if (caja) {
    // Deslizar la habitación con el dedo hacia la ampliación de la izquierda.
    await page.mouse.move(caja.x + caja.width * 0.3, caja.y + caja.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(caja.x + caja.width * 0.8, caja.y + caja.height * 0.5, { steps: 10 });
    await page.mouse.up();
  }
  await pulsarEnEscena(page, "Ir a ver a los hámsters");
  await expect(boton(page, "Saco de semillas")).toBeVisible();
  await expect(boton(page, "Jarra")).toBeVisible();
  await pulsarEnEscena(page, "Volver con los gatitos");
  await expect(boton(page, "Saco de semillas")).toBeHidden();
});

test("Noa en la casa: saluda y lee un cuento en su alcoba", async ({ page }) => {
  await irALaCasa(page);
  await cerrarLlegada(page);
  await pulsarEnEscena(page, "Noa: saludar");
  await pulsarEnEscena(page, "Estantería: Noa lee un cuento");
  await expect(page.getByRole("img", { name: "Noa lee un cuento" })).toBeVisible();
});

test("la hora de dormir de Noa: se la arropa en su cama", async ({ page }) => {
  await irAlMapa(page, "?casaHora=20&casaClima=sol");
  await boton(page, "CASA").click();
  await cerrarLlegada(page);
  await pulsarEnEscena(page, "Hora de dormir");
  await expect(boton(page, "Arropar a Noa")).toBeAttached();
  await pulsarEnEscena(page, "Arropar a Noa");
  await expect(boton(page, "Arropar a Noa")).toBeHidden();
});

test("el jardín y la madriguera", async ({ page }) => {
  await irALaCasa(page);
  await pulsarEnEscena(page, "Puerta: sal al jardín");
  await expect(boton(page, "Regadera")).toBeVisible();
  await pulsarEnEscena(page, "Bajar a la madriguera");
  await expect(boton(page, "Decorar las cuevas")).toBeVisible();
  await expect(boton(page, "Dormitorio de los conejos")).toBeAttached();
  await pulsarEnEscena(page, "Subir de la madriguera");
  await expect(boton(page, "Decorar las cuevas")).toBeHidden();
});

test("el bosque y sus copas", async ({ page }) => {
  await irALaCasa(page);
  await pulsarEnEscena(page, "Puerta: sal al jardín");
  await pulsarEnEscena(page, "Portillo del bosque");
  await expect(boton(page, "Una rana del estanque")).toBeAttached();
  await boton(page, "La tortuga de la orilla").click();
  await boton(page, "La tortuga del agua").click();
  await boton(page, "Ir con los lobitos").click();
  await cerrarLlegada(page);
  await expect(boton(page, "Palo para los lobitos")).toBeVisible();
  await boton(page, "Volver al claro").first().click();
  await boton(page, "Ir con los zorritos").click();
  await cerrarLlegada(page);
  await expect(boton(page, "Pelota para los zorritos")).toBeVisible();
  await boton(page, "Volver al claro").first().click();
  await boton(page, "Ir con los ciervos").click();
  await cerrarLlegada(page);
  await boton(page, "Aro de flores para los ciervos").press("Enter");
  await boton(page, "Volver al claro").first().click();
  await boton(page, "Ir con los osos").click();
  await cerrarLlegada(page);
  await boton(page, "El panal: tócalo").press("Enter");
  await boton(page, "Tarrito de miel").press("Enter");
  await boton(page, "Tronco rodante").press("Enter");
  await boton(page, "Volver al claro").first().click();
  await pulsarEnEscena(page, "Subir a las copas");
  await cerrarLlegada(page);
  await expect(boton(page, "Pluma para Ulu")).toBeVisible();
  await pulsarEnEscena(page, "Bajar al claro");
  await expect(boton(page, "Ir con los lobitos")).toBeVisible();
});

test("hacer una foto de la casa y verla en el álbum", async ({ page }) => {
  await irALaCasa(page);
  await boton(page, "Hacer una foto de la casa").click();
  await page.waitForTimeout(1_000);
  await boton(page, "Volver al mapa").click();
  await boton(page, "Abrir álbum de pegatinas").click();
  await page.getByRole("tab", { name: "FOTOS" }).or(boton(page, "FOTOS")).first().click();
  await expect(page.locator(".fotos-casa-rejilla canvas").first()).toBeVisible();
  await expect(page.locator(".fotos-casa-vacio")).toBeHidden();
});

test("el puesto de manzanas: comprar una tarta y el trenecito, y dar la tarta", async ({ page }) => {
  await page.addInitScript(() => {
    const progreso = JSON.parse(localStorage.getItem("super-noa-progress-v1")!) as Record<string, unknown>;
    if (!progreso.puesto) localStorage.setItem("super-noa-progress-v1", JSON.stringify({ ...progreso, totalApples: 200 }));
  });
  await irAlMapa(page, "?casaHora=12&casaClima=sol");
  await boton(page, "CASA").click();
  await cerrarLlegada(page);
  await expect(boton(page, "Cesta del puesto")).toBeHidden();
  await pulsarEnEscena(page, "Puerta: sal al jardín");
  await pulsarEnEscena(page, "Puesto de manzanas");
  await expect(boton(page, "COMPRA")).toBeDisabled();
  await boton(page, "Tarta de manzana, 5").click();
  await boton(page, "COMPRA").click();
  await boton(page, "Trenecito, 40").click();
  await boton(page, "COMPRA").click();
  // El juguete se estrena en la habitación.
  await expect(boton(page, "Llamar a un gatito al trenecito")).toBeAttached();
  await boton(page, "Cesta del puesto").click();
  await boton(page, "Dar Tarta de manzana").press("Enter");
  await expect(page.locator(".casa-tarta")).toBeVisible();
  await expect(boton(page, "Cesta del puesto")).toBeHidden();
});

test("un encargo encontrado: darlo en el mapa y ver el recuerdo en la casa", async ({ page }) => {
  await page.addInitScript(() => {
    const progreso = JSON.parse(localStorage.getItem("super-noa-progress-v1")!) as Record<string, unknown>;
    if (!progreso.encargos) localStorage.setItem("super-noa-progress-v1", JSON.stringify({ ...progreso, encargos: { recuerdos: [], encontrados: 1, devueltos: 0, ultimo: "gorro" } }));
  });
  await irAlMapa(page, "?casaHora=12&casaClima=sol");
  await expect(page.getByRole("dialog", { name: "¡GRACIAS, NOA!" })).toBeVisible();
  // Las ventanas de premio no aceptan toques el primer medio segundo.
  await page.waitForTimeout(700);
  await page.getByRole("dialog").getByRole("button", { name: "A CASA" }).click();
  await cerrarLlegada(page);
  const recuerdos = page.getByRole("dialog", { name: "RECUERDOS" });
  await expect(recuerdos.getByRole("button", { name: "El gorro del pingüino." })).toHaveAttribute("aria-pressed", "true");
  await recuerdos.getByRole("button", { name: "VUELVE" }).click();
  await expect(boton(page, "Estantería de recuerdos de los amigos: 1 de 10")).toBeAttached();
});

test("desde el inicio, CONTINUAR abre de un toque la pantalla que toca", async ({ page }) => {
  await page.goto("");
  await boton(page, "Continuar:").click();
  await expect(page.locator("canvas").first()).toBeVisible();
});

test("los carteles del mapa caben en su marco y el menú para adultos, en la pantalla", async ({ page }) => {
  await irAlMapa(page);
  const seSalen = await page.locator(".map-node").evaluateAll((carteles) => carteles.filter((cartel) => {
    const marco = cartel.getBoundingClientRect();
    return [...cartel.querySelectorAll(".map-node-badge, .map-node-name, .map-node-count")].some((dentro) => {
      const caja = dentro.getBoundingClientRect();
      return caja.left < marco.left || caja.right > marco.right || caja.top < marco.top || caja.bottom > marco.bottom;
    });
  }).map((cartel) => cartel.textContent));
  expect(seSalen).toEqual([]);
  await boton(page, "Menú para adultos").click();
  for (const nombre of ["Ajustes", "LISTA", "Alejar mapa", "Acercar mapa", "TODO"]) {
    await expect(boton(page, nombre)).toBeInViewport({ ratio: 1 });
    // Un clic de verdad: falla si otro botón lo tapa.
    await boton(page, nombre).click({ trial: true });
  }
});

test("el álbum se lee (letra y contraste) y sus páginas se pasan", async ({ page }, info) => {
  await page.addInitScript(() => {
    const progreso = JSON.parse(localStorage.getItem("super-noa-progress-v1")!) as Record<string, unknown>;
    localStorage.setItem("super-noa-progress-v1", JSON.stringify({ ...progreso, stickers: ["sticker-1-1", "sticker-1-2", "sticker-1-3"] }));
  });
  await irAlMapa(page);
  await boton(page, "Abrir álbum de pegatinas").click();
  const ventana = page.locator(".ventana-coleccion");
  // Con el mundo 1 completo, se abre por el 2.
  const visible = page.locator(".album-pagina:not([inert])");
  await expect(visible).toHaveAttribute("aria-label", "GATITOS");
  await expect(visible).toBeInViewport({ ratio: .5 });
  for (const pestana of ["PEGATINAS", "JEFES", "POSTALES"]) {
    await boton(page, pestana).click();
    const contraste = await ventana.locator(".pestana.is-active").evaluate((nodo) => {
      const luz = (color: string) => {
        const [r, g, b] = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map((valor) => Number(valor) / 255).map((canal) => canal <= .03928 ? canal / 12.92 : ((canal + .055) / 1.055) ** 2.4);
        return .2126 * r + .7152 * g + .0722 * b;
      };
      const { color, backgroundColor } = getComputedStyle(nodo);
      const [clara, oscura] = [luz(color), luz(backgroundColor)].sort((a, b) => b - a);
      return (clara + .05) / (oscura + .05);
    });
    expect(contraste, pestana).toBeGreaterThan(4.5);
    if (info.project.name !== "tableta") continue;
    const pequenas = await ventana.evaluate((raiz) => [...raiz.querySelectorAll<HTMLElement>("*")]
      .filter((nodo) => nodo.getClientRects().length > 0 && [...nodo.childNodes].some((hijo) => hijo.nodeType === 3 && hijo.textContent?.trim()) && parseFloat(getComputedStyle(nodo).fontSize) < 14)
      .map((nodo) => `${nodo.className || nodo.tagName}: ${nodo.textContent}`));
    expect(pequenas, pestana).toEqual([]);
  }
  await boton(page, "PEGATINAS").click();
  const primera = await visible.getAttribute("aria-label");
  await boton(page, "Página siguiente").click();
  await expect(visible).not.toHaveAttribute("aria-label", primera ?? "");
  await expect(visible.locator(".sticker-card")).not.toHaveCount(0);
});

test("con mando se entra en la casa, se mueve el foco y B devuelve al mapa", async ({ page }) => {
  await page.addInitScript(() => {
    const mando = { index: 0, connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
    Object.defineProperty(navigator, "getGamepads", { value: () => [mando] });
    Object.assign(window, { mando });
  });
  const pulsar = async (numero: number) => {
    for (const pressed of [true, false]) {
      await page.evaluate(({ numero, pressed }) => { (window as unknown as { mando: { buttons: { pressed: boolean }[] } }).mando.buttons[numero].pressed = pressed; }, { numero, pressed });
      await page.waitForTimeout(80);
    }
  };
  const A = 0, B = 1, ABAJO = 13;
  await irALaCasa(page);
  await cerrarLlegada(page);
  await pulsar(ABAJO);
  await expect(page.locator(".casa-gatitos .gamepad-focus")).toHaveCount(1);
  await pulsarEnEscena(page, "Puerta: sal al jardín");
  await pulsarEnEscena(page, "Portillo del bosque");
  await cerrarLlegada(page);
  await expect(page.locator(".bosque-escena")).toBeVisible();
  for (let veces = 0; veces < 6 && !await boton(page, "TRAJES").isVisible(); veces++) await pulsar(B);
  await expect(boton(page, "TRAJES")).toBeVisible();
  // Y en el mapa, A sigue eligiendo.
  await boton(page, "CASA").focus();
  await pulsar(A);
  await expect(page.locator(".casa-gatitos")).toBeVisible();
});
