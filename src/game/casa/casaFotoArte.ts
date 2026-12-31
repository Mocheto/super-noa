/**
 * Dibujar una foto de la casa (mapa «Cámara de fotos de la casa»): se vuelve a pintar en un lienzo con las mismas piezas
 * que la casa (fondo vacío con la pared de su tono, muebles en su versión, gatitos con su hoja y su cuadro o su pose de
 * arropado, sus accesorios, y noche). Las cuentas de dónde va cada cosa son puras; el dibujo usa el lienzo del navegador.
 */
import type { FotoCasa, GatitoEnFoto } from "./casaFoto.ts";
import { DELANTE_DE_LA_VENTANA, MUEBLES, MUEBLES_CASA, VERSIONES, type MuebleId } from "./casaDecoracion.ts";
import { dibujoDeColor, fondoConPared } from "./casaDecoracionArte.ts";
import { pintarClima, ZONA_HABITACION, ZONA_JARDIN } from "./casaClimaArte.ts";
import { ANIMACIONES_GATO, CUADRO_GATO, hojaDeGatito, modeloDibujado } from "./casaGatoArte.ts";
import { arropadoDe, CUADROS_ARROPADO } from "./casaDormirArte.ts";
import { escalaEnSuelo, HABITACION_CASA as HABITACION } from "./casaHabitacion.ts";
import { crearPecera, PECERA } from "./casaPecera.ts";
import { conejosDeFoto, FONDO_PRADERA, HOJAS_CONEJO, pintarConejo } from "./casaMadrigueraArte.ts";
import { pintarJaulaEnFoto, saleLaJaula } from "./casaHamstersFoto.ts";
import { CAPA_VISIBLE, laminaDePieza, piezasEnCuadro, type PiezaEnCuadro } from "./casaVestidorArte.ts";
import { conComplemento } from "./casaComplementos.ts";
import { CELDAS_MACETEROS, HOJA_MACETEROS, JARDIN, luciernagasDelJardin } from "./casaJardin.ts";
import { ESCENA_BOSQUE, SITIOS_BOSQUE } from "../bosque/casaBosque.ts";
import { estanqueDeFoto } from "../bosque/casaEstanque.ts";
import { tortugasDeFoto } from "../bosque/casaFauna.ts";
import { ALTO_BALDA, BALDAS, ESTANTERIA, LADO_RECUERDO, recuerdosConCelda, sitioDelRecuerdo } from "./casaEstanteria.ts";
import { COLUMNAS_ENCARGOS, LAMINA_ENCARGOS } from "../progreso/encargos.ts";
import { CASTILLO, ESTRELLAS, PROYECTOR, PUESTO, TREN, trenEn } from "./casaPuesto.ts";
import { ALCOBA, CAMA_NOA, CELDA_NOA, hojaDeNoa, PIES_NOA } from "./casaNoa.ts";
import { cargarArteBosque, pintarClaro, pintarCopas, pintarPantalla, pintarPajarito, pintarArdilla, pintarPortillo } from "../bosque/casaBosqueArte.ts";
import { esperarImagen, recordarPromesa } from "../comun/cargaImagenes.ts";

/** Fila de los pies dentro del cuadro del gato (la misma que en la casa). */
export const PIES_GATITO = 152;
/** Alto de la escena de la casa. */
const ALTO = HABITACION.alto;

export type Caja = { x: number; y: number; ancho: number; alto: number };

/**
 * Caja del cuadro del gato en la escena, como la dibuja la casa: el cuadro de 160 × 160 con los pies en su sitio,
 * centrado en `x` y escalado por la profundidad desde el 95 % de su alto.
 */
export function cajaDeGatito(gatito: Pick<GatitoEnFoto, "x" | "y">, enJardin = false): Caja {
  const escala = escalaEnSuelo(enJardin ? JARDIN : HABITACION, gatito.y);
  const lado = CUADRO_GATO * escala;
  const arriba = gatito.y - PIES_GATITO + CUADRO_GATO * 0.95 * (1 - escala);
  return { x: gatito.x - lado / 2, y: arriba, ancho: lado, alto: lado };
}

/** Pasa una caja de la escena a la foto: la vista empieza en `vista.x` y la foto mide `anchoFoto` px de ancho. */
export function aFoto(caja: Caja, foto: Pick<FotoCasa, "vista">, anchoFoto: number): Caja {
  const escala = anchoFoto / foto.vista.ancho;
  return { x: (caja.x - foto.vista.x) * escala, y: caja.y * escala, ancho: caja.ancho * escala, alto: caja.alto * escala };
}

/** Alto de la foto dibujada a `anchoFoto` px de ancho. */
export const altoDeFoto = (foto: Pick<FotoCasa, "vista">, anchoFoto: number) => Math.round(ALTO * anchoFoto / foto.vista.ancho);

const imagenes = new Map<string, Promise<HTMLImageElement>>();
const cargar = (src: string) => recordarPromesa(imagenes, src, () => esperarImagen(src));

/** La foto del bosque se vuelve a pintar entera por código, con Avellana y los pajaritos en una pose fija. */
function pintarBosqueEnFoto(contexto: CanvasRenderingContext2D, foto: FotoCasa, escala: number) {
  const { vista, animales, nido } = foto.bosque!;
  contexto.save();
  contexto.setTransform(escala, 0, 0, escala, -foto.vista.x * escala, 0);
  const comun = { noche: foto.noche, clima: foto.clima ?? "sol", t: 0, calma: true } as const;
  const cosas = SITIOS_BOSQUE.filter((sitio) => sitio.vista === vista).map(({ comida, x, y }) => ({ comida, x, y }));
  const dibujos = animales.map((a) => ({ ...a }));
  if (vista === "claro") {
    pintarClaro(contexto, { ...comun, animales: dibujos, cosas, estanque: { ...estanqueDeFoto(), tortugas: tortugasDeFoto(comun.noche, comun.clima) }, ciervos: foto.bosque!.ciervos, osos: foto.bosque!.osos });
  } else if (vista !== "copas") {
    pintarPantalla(contexto, { ...comun, vista, animales: dibujos, ...(vista === "osos" ? { osos: { tronco: { x: ESCENA_BOSQUE.tronco.x, rueda: 0 }, melisa: foto.noche ? null : 0, tarrito: false } } : {}) });
  } else {
    const ulu = dibujos.find((a) => a.id === "ulu");
    pintarCopas(contexto, { ...comun, ulu: ulu ? { ...ulu, despierto: ulu.despierto } : null, nido, cosas, ardilla: null, dejado: null, pajaritos: [] });
    pintarArdilla(contexto, 860, ESCENA_BOSQUE.rama.y - 8, -1, 0, null);
    if (!foto.noche) [[430, 130], [860, 175], [700, 220]].forEach(([x, y], color) => pintarPajarito(contexto, x, y, 1, 0, color));
  }
  contexto.restore();
}

/** La vía del tren, en px de escena (como en `casa.css`). */
function pintarVia(contexto: CanvasRenderingContext2D) {
  const { x, y, rx, ry } = TREN.via;
  for (const [ancho, color] of [[14, "#6b4a35"], [8, "#e8d6b8"], [3, "#8a8fa3"]] as const) {
    contexto.lineWidth = ancho;
    contexto.strokeStyle = color;
    contexto.beginPath();
    contexto.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    contexto.stroke();
  }
}

/** Dibuja la foto en el lienzo, a lo ancho que tenga; ajusta su alto. */
export async function dibujarFoto(lienzo: HTMLCanvasElement, foto: FotoCasa): Promise<void> {
  const ancho = lienzo.width;
  lienzo.height = altoDeFoto(foto, ancho);
  const contexto = lienzo.getContext("2d");
  if (!contexto) return;
  contexto.imageSmoothingEnabled = false;
  const escala = ancho / foto.vista.ancho;
  if (foto.bosque) {
    await cargarArteBosque();
    pintarBosqueEnFoto(contexto, foto, escala);
    return;
  }
  const pintar = (imagen: CanvasImageSource, origen: Caja, destino: Caja, voltear = false) => {
    const d = aFoto(destino, foto, ancho);
    contexto.save();
    if (voltear) {
      contexto.translate(d.x + d.ancho, d.y);
      contexto.scale(-1, 1);
      contexto.drawImage(imagen, origen.x, origen.y, origen.ancho, origen.alto, 0, 0, d.ancho, d.alto);
    } else {
      contexto.drawImage(imagen, origen.x, origen.y, origen.ancho, origen.alto, d.x, d.y, d.ancho, d.alto);
    }
    contexto.restore();
  };

  const enJardin = Boolean(foto.jardin);
  if (foto.jardin) {
    // En el jardín: su fondo, la colchoneta y cada macetero como estaba.
    const fondo = await cargar(JARDIN.fondo);
    // El jardín dibujado empieza en x = 0; a su izquierda, la ampliación con la madriguera.
    if (foto.vista.x < 0) {
      const pradera = await cargar(FONDO_PRADERA.imagen);
      contexto.drawImage(pradera, (FONDO_PRADERA.x - foto.vista.x) * escala, 0, FONDO_PRADERA.ancho * escala, FONDO_PRADERA.alto * escala);
    }
    contexto.drawImage(fondo, 0, 0, JARDIN.ancho, ALTO, -foto.vista.x * escala, 0, JARDIN.ancho * escala, ALTO * escala);
    // La ampliación del portillo, si la foto la coge.
    if (foto.vista.x + foto.vista.ancho > JARDIN.ancho) {
      await cargarArteBosque();
      contexto.save();
      contexto.setTransform(escala, 0, 0, escala, -foto.vista.x * escala, 0);
      pintarPortillo(contexto, { abierto: true, asoma: 0 });
      contexto.restore();
      contexto.imageSmoothingEnabled = false;
    }
    if (foto.puesto) pintar(await cargar(PUESTO.imagen), { x: 0, y: 0, ancho: PUESTO.width, alto: PUESTO.height }, { x: PUESTO.left, y: PUESTO.top, ancho: PUESTO.width, alto: PUESTO.height });
    const colchoneta = await cargar(JARDIN.colchoneta.imagen);
    const { left, top, width, height } = JARDIN.colchoneta;
    pintar(colchoneta, { x: 0, y: 0, ancho: colchoneta.naturalWidth, alto: colchoneta.naturalHeight }, { x: left, y: top, ancho: width, alto: height });
    const lamina = await cargar(HOJA_MACETEROS);
    const celda = lamina.naturalWidth / CELDAS_MACETEROS;
    foto.jardin.maceteros.forEach((indice, i) => {
      const caja = JARDIN.maceteros[i];
      if (caja) pintar(lamina, { x: celda * indice, y: 0, ancho: celda, alto: lamina.naturalHeight }, { x: caja.left, y: caja.top, ancho: caja.width, alto: caja.height });
    });
  }

  // Fondo con la pared de su tono.
  const fondo = enJardin ? null : await cargar(await fondoConPared(HABITACION.fondo, foto.decoracion.pared));
  // El fondo de la habitación empieza en x = -ampliacion de la escena (la ampliación de la izquierda).
  if (fondo) contexto.drawImage(fondo, foto.vista.x + HABITACION.ampliacion, 0, foto.vista.ancho, ALTO, 0, 0, ancho, ALTO * escala);
  // La alcoba de Noa, a la derecha, con la pared del mismo tono, y su cama.
  if (!enJardin && foto.vista.x + foto.vista.ancho > ALCOBA.left) {
    const alcoba = await cargar(await fondoConPared(ALCOBA.imagen, foto.decoracion.pared));
    pintar(alcoba, { x: 0, y: 0, ancho: alcoba.naturalWidth, alto: alcoba.naturalHeight }, { x: ALCOBA.left, y: 0, ancho: ALCOBA.width, alto: ALTO });
  }
  const cama = enJardin ? null : await cargar(CAMA_NOA.imagen);
  const acostada = foto.noa?.cuadro === 13;
  const cajaCama = { x: CAMA_NOA.left, y: CAMA_NOA.top, ancho: CAMA_NOA.width, alto: CAMA_NOA.height };
  if (cama) pintar(cama, { x: acostada ? CAMA_NOA.width : 0, y: 0, ancho: CAMA_NOA.width, alto: CAMA_NOA.height }, cajaCama);
  // La jaula de hámsters, a la izquierda de la pecera.
  if (saleLaJaula(foto)) await pintarJaulaEnFoto(contexto, foto, escala, cargar);
  // La pecera de la ampliación: el mueble, los cuatro peces como al empezar y el cristal por delante.
  if (!enJardin && foto.vista.x < PECERA.left + PECERA.ancho) {
    const caja = { x: PECERA.left, y: PECERA.top, ancho: PECERA.ancho, alto: PECERA.alto };
    const entera = (imagen: HTMLImageElement) => ({ x: 0, y: 0, ancho: imagen.naturalWidth, alto: imagen.naturalHeight });
    const fondoPecera = await cargar(await dibujoDeColor(PECERA.fondo, "mueblePecera", foto.decoracion.mueblePecera));
    pintar(fondoPecera, entera(fondoPecera), caja);
    const adorno = await cargar(PECERA.adornos[foto.decoracion.adornoPecera]);
    pintar(adorno, entera(adorno), caja);
    const hojaPeces = await cargar(PECERA.peces);
    const { ancho: anchoPez, alto: altoPez } = PECERA.cuadroPez;
    const hojaCaballito = await cargar(PECERA.caballito.hoja);
    const { cuadro: cuadroCaballito, mostrar: ladoCaballito } = PECERA.caballito;
    for (const pez of crearPecera(0, () => 0.5).peces) {
      if (pez.especie === 4) {
        pintar(hojaCaballito, { x: 0, y: 0, ancho: cuadroCaballito, alto: cuadroCaballito }, { x: PECERA.left + pez.x - ladoCaballito / 2, y: PECERA.top + pez.y - ladoCaballito / 2, ancho: ladoCaballito, alto: ladoCaballito }, pez.mira < 0);
        continue;
      }
      pintar(hojaPeces, { x: 0, y: pez.especie * altoPez, ancho: anchoPez, alto: altoPez }, { x: PECERA.left + pez.x - anchoPez / 2, y: PECERA.top + pez.y - altoPez / 2, ancho: anchoPez, alto: altoPez }, pez.mira < 0);
    }
    const hojaCofre = await cargar(PECERA.cofre.hoja);
    pintar(hojaCofre, { x: 0, y: 0, ancho: hojaCofre.naturalHeight, alto: hojaCofre.naturalHeight }, { x: PECERA.left + PECERA.cofre.izquierda, y: PECERA.top + PECERA.cofre.arriba, ancho: PECERA.cofre.mostrar, alto: PECERA.cofre.mostrar });
    const cristal = await cargar(PECERA.cristal);
    pintar(cristal, entera(cristal), caja);
  }

  // Muebles en su versión (las cortinas, más abajo: delante de la ventana de noche y del clima).
  const pintarMueble = async (mueble: MuebleId) => {
    const dibujo = MUEBLES_CASA[mueble].dibujo;
    if (!dibujo) return;
    const hoja = await cargar(dibujo.imagen);
    const celda = hoja.naturalWidth / VERSIONES.length;
    pintar(hoja, { x: celda * foto.decoracion[mueble], y: 0, ancho: celda, alto: hoja.naturalHeight }, dibujo);
  };
  for (const mueble of enJardin ? [] : MUEBLES) if (!DELANTE_DE_LA_VENTANA.includes(mueble)) await pintarMueble(mueble);

  // De noche, la ventana de noche encima de la de día.
  if (foto.noche && !enJardin) {
    const ventana = HABITACION.ventanaNoche;
    const imagen = await cargar(ventana.imagen);
    pintar(imagen, { x: 0, y: 0, ancho: imagen.naturalWidth, alto: imagen.naturalHeight }, { x: ventana.left, y: ventana.top, ancho: ventana.width, alto: ventana.height });
  }

  // El clima que se veía, quieto.
  if (foto.clima) {
    contexto.save();
    contexto.scale(escala, escala);
    contexto.translate(-foto.vista.x, 0);
    pintarClima(contexto, foto.clima, enJardin ? ZONA_JARDIN : ZONA_HABITACION, 0, true);
    contexto.restore();
  }
  for (const mueble of enJardin ? [] : DELANTE_DE_LA_VENTANA) await pintarMueble(mueble);

  // La estantería de recuerdos.
  if (!enJardin && foto.recuerdos) {
    contexto.save();
    contexto.scale(escala, escala);
    contexto.translate(-foto.vista.x, 0);
    for (const y of BALDAS) {
      contexto.fillStyle = "#3d2030";
      contexto.fillRect(ESTANTERIA.left, ESTANTERIA.top + y, ESTANTERIA.width, ALTO_BALDA);
      contexto.fillStyle = "#a9683a";
      contexto.fillRect(ESTANTERIA.left + 4, ESTANTERIA.top + y + 4, ESTANTERIA.width - 8, ALTO_BALDA - 8);
    }
    contexto.restore();
    const lamina = foto.recuerdos.length ? await cargar(LAMINA_ENCARGOS) : null;
    if (lamina) recuerdosConCelda(foto.recuerdos).forEach(({ celda }, n) => {
      const lado = lamina.naturalWidth / COLUMNAS_ENCARGOS;
      const { x, y } = sitioDelRecuerdo(n);
      pintar(lamina, { x: (celda % COLUMNAS_ENCARGOS) * lado, y: Math.floor(celda / COLUMNAS_ENCARGOS) * lado, ancho: lado, alto: lado },
        { x: ESTANTERIA.left + x, y: ESTANTERIA.top + y, ancho: LADO_RECUERDO, alto: LADO_RECUERDO });
    });
  }

  // Los juguetes del puesto: el proyector, en su estante; el castillo y el tren, entre los gatitos según su profundidad.
  const juguetes = enJardin ? [] : foto.puesto?.juguetes ?? [];
  if (juguetes.includes("proyector")) pintar(await cargar(PROYECTOR.imagen), { x: 0, y: 0, ancho: PROYECTOR.width, alto: PROYECTOR.height }, { x: PROYECTOR.left, y: PROYECTOR.top, ancho: PROYECTOR.width, alto: PROYECTOR.height });
  const deJuguetes: { z: number; pintar: () => void }[] = [];
  if (juguetes.includes("castillo")) {
    const castillo = await cargar(CASTILLO.imagen);
    deJuguetes.push({ z: CASTILLO.z, pintar: () => pintar(castillo, { x: 0, y: 0, ancho: CASTILLO.width, alto: CASTILLO.height }, { x: CASTILLO.left, y: CASTILLO.top, ancho: CASTILLO.width, alto: CASTILLO.height }) });
  }
  if (juguetes.includes("tren")) {
    const tren = await cargar(TREN.imagen);
    contexto.save();
    contexto.setTransform(escala, 0, 0, escala, -foto.vista.x * escala, 0);
    pintarVia(contexto);
    contexto.restore();
    const { maquina, vagon } = trenEn(foto.puesto!.tren);
    [maquina, vagon].forEach((coche, indice) => deJuguetes.push({ z: coche.y, pintar: () => pintar(tren, { x: indice * TREN.ancho, y: 0, ancho: TREN.ancho, alto: TREN.alto },
      { x: coche.x - TREN.ancho / 2, y: coche.y - TREN.alto + TREN.ruedas, ancho: TREN.ancho, alto: TREN.alto }, coche.mira < 0) }));
  }
  deJuguetes.sort((a, b) => a.z - b.z);
  /** Pinta los que quedan por detrás de `z`. */
  const pintarJuguetesHasta = (z: number) => { while (deJuguetes.length && deJuguetes[0].z <= z) deJuguetes.shift()!.pintar(); };

  // Noa, entre los gatitos según su profundidad (dormida, debajo de los de la cama).
  const pintarNoa = async () => {
    const noa = foto.noa;
    if (!noa) return;
    const hoja = await cargar(hojaDeNoa(noa.cuadro === 13 ? "pijama" : noa.ropa));
    const escala = noa.cuadro === 13 ? 1 : escalaEnSuelo(enJardin ? JARDIN : HABITACION, noa.y);
    const caja = { x: noa.x - CELDA_NOA.ancho * escala / 2, y: noa.y - PIES_NOA * escala, ancho: CELDA_NOA.ancho * escala, alto: CELDA_NOA.alto * escala };
    pintar(hoja, { x: noa.cuadro * CELDA_NOA.ancho, y: 0, ancho: CELDA_NOA.ancho, alto: CELDA_NOA.alto }, caja, noa.cuadro === 13 || noa.mira < 0);
    if (cama && noa.arropada && noa.cuadro === 13) {
      // La manta, por encima de ella: la parte de los pies de la cama hecha.
      const desde = { x: CAMA_NOA.width * 0.32, y: CAMA_NOA.height * 0.34 };
      pintar(cama, { x: desde.x, y: desde.y, ancho: CAMA_NOA.width - desde.x, alto: CAMA_NOA.height - desde.y },
        { x: CAMA_NOA.left + desde.x, y: CAMA_NOA.top + desde.y, ancho: CAMA_NOA.width - desde.x, alto: CAMA_NOA.height - desde.y });
    }
  };
  let faltaNoa = Boolean(foto.noa);
  const zNoa = foto.noa && (foto.noa.cuadro === 13 ? CAMA_NOA.z : foto.noa.y);
  // Gatitos, de atrás adelante; los arropados, con su pose propia (cabeza fuera y mantita de su color).
  // El que se acurruca en la cama va por delante de ella.
  const zDe = (gatito: GatitoEnFoto) => !enJardin && gatito.x > CAMA_NOA.left && gatito.x < CAMA_NOA.left + CAMA_NOA.width && gatito.y < CAMA_NOA.z && gatito.y > CAMA_NOA.top + 80 ? CAMA_NOA.z + 2 : gatito.y;
  for (const gatito of [...foto.gatitos].sort((a, b) => zDe(a) - zDe(b))) {
    pintarJuguetesHasta(faltaNoa ? Math.min(zDe(gatito), zNoa!) : zDe(gatito));
    if (faltaNoa && zDe(gatito) > zNoa!) { faltaNoa = false; await pintarNoa(); pintarJuguetesHasta(zDe(gatito)); }
    const variante = { sucio: gatito.sucio, mejorAmigo: gatito.mejorAmigo, ...(gatito.arcoiris === undefined ? {} : { arcoiris: gatito.arcoiris }) };
    const caja = cajaDeGatito(gatito, enJardin);
    if (gatito.arropado) {
      const hoja = await cargar(await arropadoDe(gatito.mundo, variante));
      pintar(hoja, { x: (gatito.cuadro % CUADROS_ARROPADO) * CUADRO_GATO, y: 0, ancho: CUADRO_GATO, alto: CUADRO_GATO }, caja, gatito.mira < 0);
      continue;
    }
    const puestas = conComplemento(gatito.ropa ?? {}, gatito.mundo);
    // Con algo en la cabeza, el lazo de mejor amigo queda debajo (como en la casa).
    const hoja = await cargar(await hojaDeGatito(gatito.mundo, { ...variante, mejorAmigo: variante.mejorAmigo && !puestas.sombrero }));
    const { fila } = ANIMACIONES_GATO[gatito.animacion];
    // Sus accesorios, en su sitio de ese cuadro (como en la casa): alas y capa detrás del gatito, lo demás delante.
    const piezas = piezasEnCuadro(puestas, gatito.animacion, gatito.cuadro, modeloDibujado(gatito.mundo));
    const pintarPieza = async ({ tipo, pieza, caja: enCuadro }: PiezaEnCuadro) => {
      const lamina = laminaDePieza(tipo, pieza);
      const imagen = await cargar(lamina.imagen);
      const ancho = caja.ancho * enCuadro.width / 100;
      const izquierda = gatito.mira < 0 ? caja.x + caja.ancho * (1 - (enCuadro.left + enCuadro.width) / 100) : caja.x + caja.ancho * enCuadro.left / 100;
      // La capa, cortada a la altura de las patas como en la escena.
      const parte = tipo === "capa" ? CAPA_VISIBLE : 1;
      pintar(imagen, { x: lamina.columna * lamina.celda.ancho, y: lamina.fila * lamina.celda.alto, ancho: lamina.celda.ancho, alto: lamina.celda.alto * parte },
        { x: izquierda, y: caja.y + caja.alto * enCuadro.top / 100, ancho, alto: caja.alto * enCuadro.height / 100 * parte }, gatito.mira < 0);
    };
    for (const pieza of piezas) if (pieza.detras) await pintarPieza(pieza);
    pintar(hoja, { x: gatito.cuadro * CUADRO_GATO, y: fila * CUADRO_GATO, ancho: CUADRO_GATO, alto: CUADRO_GATO }, caja, gatito.mira < 0);
    for (const pieza of piezas) if (!pieza.detras) await pintarPieza(pieza);
  }

  if (faltaNoa) { pintarJuguetesHasta(zNoa!); await pintarNoa(); }
  pintarJuguetesHasta(Infinity);

  // Canela y Algodón, si la foto coge su ampliación de día.
  const conejos = conejosDeFoto(foto);
  if (conejos.length) {
    const hojas = await Promise.all(conejos.map(({ id }) => cargar(HOJAS_CONEJO[id])));
    contexto.save();
    contexto.setTransform(escala, 0, 0, escala, -foto.vista.x * escala, 0);
    conejos.forEach((conejo, i) => pintarConejo(contexto, hojas[i], conejo));
    contexto.restore();
    contexto.imageSmoothingEnabled = false;
  }

  // El visitante del jardín, delante de los gatitos (que se le acercan a olerlo), con su dibujo de amigo (como en la escena: 200 px de ancho, los pies abajo en el centro).
  const visitante = foto.jardin?.visitante;
  if (visitante) {
    const { pintarAmigo } = await import("../progreso/DibujoAmigo.tsx");
    const prueba = document.createElement("canvas").getContext("2d");
    // La primera vez carga las imágenes de su mundo: se espera un momento antes de pintarlo de verdad.
    if (prueba && pintarAmigo(prueba, visitante.animal, { x: 100, y: 160 }, 200)) await new Promise((listo) => window.setTimeout(listo, 400));
    contexto.save();
    contexto.setTransform(escala, 0, 0, escala, -foto.vista.x * escala, 0);
    pintarAmigo(contexto, visitante.animal, visitante, 200);
    contexto.restore();
    contexto.imageSmoothingEnabled = false;
  }

  // De noche en el jardín: su capa oscura y las luciérnagas donde estaban al hacerla.
  if (foto.noche && enJardin) {
    contexto.fillStyle = "rgba(11, 18, 69, 0.77)";
    contexto.fillRect(0, 0, ancho, lienzo.height);
    const momento = Date.parse(foto.hecha);
    for (const { x, y } of luciernagasDelJardin(() => momento)) {
      const centro = { x: (x - foto.vista.x) * escala, y: y * escala };
      const brillo = contexto.createRadialGradient(centro.x, centro.y, 0, centro.x, centro.y, 16 * escala);
      brillo.addColorStop(0, "rgba(255, 246, 168, 1)");
      brillo.addColorStop(0.3, "rgba(255, 233, 106, 0.7)");
      brillo.addColorStop(1, "rgba(255, 233, 106, 0)");
      contexto.fillStyle = brillo;
      contexto.fillRect(centro.x - 16 * escala, centro.y - 16 * escala, 32 * escala, 32 * escala);
    }
    return;
  }
  // Capa de noche: azul con el halo de la lámpara, o más oscura con la lámpara apagada.
  if (foto.noche) {
    if (foto.apagada) {
      contexto.fillStyle = "rgba(5, 8, 38, 0.8)";
      contexto.fillRect(0, 0, ancho, lienzo.height);
    } else {
      const centro = { x: (HABITACION.lampara.x - foto.vista.x) * escala, y: HABITACION.lampara.y * escala };
      const halo = contexto.createRadialGradient(centro.x, centro.y, 90 * escala, centro.x, centro.y, 300 * escala);
      halo.addColorStop(0, "rgba(255, 217, 112, 0.12)");
      halo.addColorStop(1, "rgba(11, 18, 69, 0.6)");
      contexto.fillStyle = halo;
      contexto.fillRect(0, 0, ancho, lienzo.height);
    }
    // Las estrellas del proyector, por encima de la oscuridad.
    if (foto.puesto?.estrellas && juguetes.includes("proyector")) for (const { x, y, lado, color } of ESTRELLAS) {
      contexto.fillStyle = color;
      contexto.beginPath();
      for (let punta = 0; punta < 10; punta++) {
        const radio = (punta % 2 ? 0.22 : 0.5) * lado * escala;
        const angulo = (punta * Math.PI) / 5 - Math.PI / 2;
        contexto.lineTo((x + lado / 2 - foto.vista.x) * escala + Math.cos(angulo) * radio, (y + lado / 2) * escala + Math.sin(angulo) * radio);
      }
      contexto.fill();
    }
  }
}
