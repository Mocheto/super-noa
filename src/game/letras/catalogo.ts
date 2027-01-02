import { LETRAS_POR_IDIOMA, type Idioma, type TextosDeLetras } from "../../textos/zonas/letras.ts";
import { LETRAS_JUNTAS, letrasHasta, VOCALES, type Libro } from "./libros.ts";
import type { PalabraId, SonidoId } from "./sonidos.ts";

/** Sin la tilde, que en catalán se ve, para comparar letras: la Ñ y la Ç son letras propias. */
export const sinTilde = (texto: string) => texto.toLowerCase().normalize("NFD").replace(/[\u0300\u0301\u0308]/g, "").normalize();

export const sonidoDePalabra = (palabra: PalabraId): SonidoId => `palabra-${palabra}`;
/** La letra por cómo suena: la vocal o la consonante suelta. */
export const sonidoDeLetra = (letra: string) => `${VOCALES.includes(sinTilde(letra)) ? "vocal" : "sonido"}-${sinTilde(letra)}` as SonidoId;

/** Las que ante E o I suenan de otra forma, o se escriben con otra letra. */
const SIN_E_NI_I: Readonly<Record<Idioma, readonly string[]>> = { es: ["c", "g", "z"], ca: ["c", "g", "z", "j"], en: [] };

/** Lo que se sabe de las letras, sílabas y palabras de un idioma, sin mirar cuál está puesto en el juego. */
function crearCatalogo(idioma: Idioma) {
  const { sonidos, palabras }: TextosDeLetras = LETRAS_POR_IDIOMA[idioma];
  const fichaDe = (palabra: PalabraId) => {
    if (!Object.hasOwn(palabras, palabra)) throw new Error(`Palabra sin ficha en «${idioma}»: ${palabra}`);
    return palabras[palabra];
  };

  const silabasDe = (palabra: PalabraId) => fichaDe(palabra).silabas.split(" ");
  const escrita = (palabra: PalabraId) => silabasDe(palabra).join("");
  const dibujoDe = (palabra: PalabraId): string => fichaDe(palabra).dibujo ?? palabra;
  /** Lo que se ve de un sonido y lo que lee la voz. */
  const textoDe = (id: SonidoId): { readonly rotulo: string; readonly voz: string } => {
    if (!id.startsWith("palabra-")) return sonidos[id];
    const palabra = id.slice("palabra-".length) as PalabraId;
    return { rotulo: escrita(palabra), voz: fichaDe(palabra).voz ?? escrita(palabra).toLowerCase() };
  };
  const haySonido = (id: SonidoId) => Object.hasOwn(sonidos, id);

  const juntas = new RegExp(`${LETRAS_JUNTAS[idioma].source}|\\p{L}`, "giu");
  /** La palabra en letras, con las dobles juntas: «LL A V E». */
  const letrasDe = (palabra: PalabraId): string[] => escrita(palabra).match(juntas) ?? [];
  const empiezaPor = (palabra: PalabraId) => sinTilde(letrasDe(palabra)[0]);
  /** En qué sílaba cae cada letra de `letrasDe`, para darle su color. */
  const silabaDeCadaLetra = (palabra: PalabraId): number[] => {
    const finales: number[] = [];
    for (const silaba of silabasDe(palabra)) finales.push((finales.at(-1) ?? 0) + silaba.length);
    let sitio = 0;
    return letrasDe(palabra).map((letra) => {
      const silaba = finales.findIndex((final) => sitio < final);
      sitio += letra.length;
      return silaba;
    });
  };
  /** Si un texto se puede leer con las letras de ese libro y de los anteriores; las que van juntas (RR, QU) cuentan como otra letra. */
  const seLee = (libro: Libro, texto: string) => {
    const sabidas = letrasHasta(libro);
    return (texto.match(juntas) ?? []).every((trozo) => sabidas.includes(sinTilde(trozo)));
  };

  /** Si en esa palabra la R no es la de ROSA, sino la de LORO o FLOR: fuerte solo al empezar y tras N, L o S. */
  const tieneErreSuave = (palabra: PalabraId) => /[^nls]r/.test(escrita(palabra).toLowerCase().replaceAll("rr", ""));
  /**
   * La letra dentro de una palabra: por cómo suena y, si no tiene ese sonido o es en inglés («A, for ant»), por su nombre.
   * La R suave también: su grabación es la de la fuerte, y L-O-R-O sonaría «lorro».
   */
  const sonidoAlDeletrear = (letra: string, palabra: PalabraId): SonidoId => {
    const suya = sinTilde(letra);
    const porSuNombre = idioma === "en" || (suya === "r" && tieneErreSuave(palabra)) || !haySonido(sonidoDeLetra(letra));
    return porSuNombre ? `nombre-${suya === "ñ" ? "enye" : suya}` as SonidoId : sonidoDeLetra(letra);
  };
  /** Una sílaba de una letra suena como su vocal, si no tiene sonido propio. */
  const sonidoDeSilaba = (silaba: string): SonidoId => {
    const suya = `silaba-${sinTilde(silaba)}` as SonidoId;
    return silaba.length > 1 || haySonido(suya) ? suya : sonidoDeLetra(silaba);
  };
  /** Las sílabas de una consonante con cada vocal. Sin las que no suenan como ella (CE, GI) ni la H, que no suena. */
  const silabasCon = (letra: string) => letra === "h" ? [] : VOCALES.filter((vocal) => !(SIN_E_NI_I[idioma].includes(letra) && "ei".includes(vocal))).map((vocal) => `${letra}${vocal}`);
  /** Una palabra despacio, por sílabas; si no se puede partir, letra a letra (`deletreada`) o entera. */
  const despacio = (palabra: PalabraId, deletreada = false): SonidoId[] => {
    const silabas = silabasDe(palabra).map(sonidoDeSilaba);
    if (silabas.length > 1 && silabas.every(haySonido)) return silabas;
    const letras = letrasDe(palabra).map((letra) => sonidoAlDeletrear(letra, palabra));
    return deletreada && letras.every(haySonido) ? letras : [sonidoDePalabra(palabra)];
  };
  /** Despacio y luego entera. */
  const despacioYEntera = (palabra: PalabraId): SonidoId[] => [...new Set([...despacio(palabra), sonidoDePalabra(palabra)])];
  const rotuloDeLetra = (letra: string) => textoDe(sonidoDeLetra(letra)).rotulo;

  return { idioma, silabasDe, escrita, dibujoDe, textoDe, letrasDe, empiezaPor, silabaDeCadaLetra, silabasCon, seLee, sonidoAlDeletrear, sonidoDeSilaba, despacio, despacioYEntera, rotuloDeLetra };
}
export type Catalogo = ReturnType<typeof crearCatalogo>;

const CATALOGOS: Readonly<Record<Idioma, Catalogo>> = { es: crearCatalogo("es"), ca: crearCatalogo("ca"), en: crearCatalogo("en") };
export const catalogoDe = (idioma: Idioma) => CATALOGOS[idioma];
