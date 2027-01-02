import "../../textos/zonas/letras";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { t, tClave } from "../../textos/index.ts";
import { Boton, Pictograma, Texto } from "../../textos/Texto";
import { Bandera } from "../../textos/Bandera";
import { cambiarIdioma, IDIOMAS_A_LA_VISTA, useIdioma } from "../../textos/idioma";
import { Ventana } from "../interfaz/Ventana";
import type { SoundKind } from "../partida/GameCanvas";
import { cssAssetUrl } from "../comun/assets";
import { CaminoDelLibro } from "./CaminoDelLibro";
import { sonidoDeLetra } from "./catalogo";
import { Dibujo } from "./Dibujo";
import { JuegoDeLetras } from "./JuegoDeLetras";
import { juegosDe, letrasHasta, LIBROS, librosPronto, marcaDe, paisajeDe, propinasDe, type JuegoId, type Libro } from "./libros";
import { hayRepaso, partidaDe, partidaDeRepaso, type CuentasDeLetras, type Turno } from "./rondas";
import { alCambiarLasVoces, callar, decir, faltaVoz, preparar } from "./voz";
import "./letras.css";
import "./libroPorDentro.css";

type Props = {
  /** Los juegos ya acabados (`marcaDe`). */
  hechos: readonly string[];
  muted: boolean;
  playSound: (kind: SoundKind) => void;
  onHecho: (marca: string) => void;
  /** Cómo va cada letra, para el repaso. */
  sabidas?: CuentasDeLetras;
  onLetra: (clave: string, aLaPrimera: boolean) => void;
  onVolver: () => void;
};

/** Los que no están aquí llevan unas letras, que están en sus textos. */
const DIBUJO_DE_JUEGO: Readonly<Partial<Record<JuegoId, string>>> = { conoce: "gafas", trazar: "lapiz", suena: "oreja", empieza: "lupa", juntar: "puzle", lee: "libro", perdido: "fantasma", rimas: "rana", parejas: "cartas", corral: "bloques", cuento: "pergamino" };
const conLetras = (juego: JuegoId) => juego === "inicial" || juego === "silabas" || juego === "escribe" || juego === "minusculas" || juego === "cuentito" ? t(`letras.juegos.${juego}.dibujo`) : "";

/** El color del libro y su paisaje detrás. */
const ambiente = (libro: Libro) => ({ className: "letras con-paisaje", style: { "--libro": libro.color, "--paisaje": cssAssetUrl(paisajeDe(libro.paisaje)) } as CSSProperties });

const SIN_LETRAS: CuentasDeLetras = {};

/** La balda de los libros de letras; dentro de cada uno, sus juegos, en el orden que Noa quiera. */
export function LibrosDeLetras({ hechos, sabidas = SIN_LETRAS, muted, playSound, onHecho, onLetra, onVolver }: Props) {
  const idioma = useIdioma();
  const sinVoz = useSyncExternalStore(alCambiarLasVoces, faltaVoz);
  const [libro, setLibro] = useState<Libro | null>(null);
  const [juego, setJuego] = useState<JuegoId | null>(null);
  /** Las rondas de lo que se está jugando. */
  const [partida, setPartida] = useState<readonly Turno[] | null>(null);
  /** Cada partida, desde el principio. */
  const [vuelta, setVuelta] = useState(0);
  const [acabado, setAcabado] = useState<"juego" | "libro" | "repaso" | null>(null);
  useEffect(() => callar, []);
  // En silencio no guía la voz; dentro de un juego queda el altavoz.
  const enLaBalda = !libro && !partida;
  useEffect(() => {
    if (muted || !enLaBalda) return;
    const espera = window.setTimeout(() => void decir("guia-balda"), 350);
    return () => window.clearTimeout(espera);
  }, [enLaBalda, idioma, muted]);
  const abrir = (este: Libro) => {
    setLibro(este);
    recienAbierto.current = true;
    preparar(letrasHasta(este).map(sonidoDeLetra));
  };
  const hecho = (en: Libro, cual: JuegoId) => hechos.includes(marcaDe(en, cual));
  const estaEntero = (en: Libro) => juegosDe(en).every((cual) => hecho(en, cual));
  /** Los juegos que se ven: los de propina, con el libro entero. */
  const losDe = (en: Libro) => [...juegosDe(en), ...(estaEntero(en) ? propinasDe(en) : [])];
  /** El primero sin su estrella. */
  const leToca = libro ? losDe(libro).find((cual) => !hecho(libro, cual)) : undefined;
  // En la página del libro, la voz dice cuál es y qué juego toca ahora.
  const recienAbierto = useRef(false);
  const enElLibro = libro && !juego ? libro.id : null;
  useEffect(() => {
    if (!enElLibro) return;
    const abierto = recienAbierto.current ? [`guia-${enElLibro}`] as const : [];
    recienAbierto.current = false;
    if (!muted) void decir([...abierto, ...(leToca ? ["guia-ahora", `guia-juego-${leToca}`] as const : ["guia-libro"] as const)]);
  }, [enElLibro, leToca, muted]);

  const jugar = (cual: JuegoId) => { if (!libro) return; setJuego(cual); setAcabado(null); setPartida(partidaDe(libro, cual)); setVuelta((antes) => antes + 1); };
  const repasar = () => { callar(); setAcabado(null); setPartida(partidaDeRepaso(idioma, sabidas)); setVuelta((antes) => antes + 1); };
  const alLibro = () => { callar(); setJuego(null); setPartida(null); setAcabado(null); };
  const aLaBalda = () => { alLibro(); setLibro(null); };
  const acabar = () => {
    playSound("goal");
    if (!libro || !juego) {
      setAcabado("repaso");
      if (!muted) void decir("guia-repasado", 500);
      return;
    }
    // Con su última estrella, el libro entero.
    const entero = !hecho(libro, juego) && !estaEntero(libro) && juegosDe(libro).every((cual) => cual === juego || hecho(libro, cual));
    onHecho(marcaDe(libro, juego));
    setAcabado(entero ? "libro" : "juego");
    if (!muted) void decir(entero ? "guia-entero" : "guia-premio", 500);
  };

  if (partida) return <section lang={idioma} {...ambiente(libro ?? partida[0].libro)}>
    <JuegoDeLetras key={vuelta} partida={partida} muted={muted} playSound={playSound} onLetra={onLetra} onAcabar={acabar} onSalir={alLibro} />
    {acabado === "repaso" && <Ventana id="letras-repasado" titulo="letras.partida.repasado.rotulo" celebracion esperaMs={500} onClose={alLibro}
      botones={<><Boton clave="letras.partida.repite.rotulo" onClick={repasar} /><Boton tipo="seguir" clave="letras.partida.sigue.rotulo" data-gamepad-default onClick={alLibro} /></>}>
      <p className="letras-premio" aria-hidden="true"><span><Dibujo nombre="gato" /></span><span><Dibujo nombre="noa" /></span></p>
      <p className="juntos">{t("letras.partida.repasado.juntos")}</p>
    </Ventana>}
    {acabado === "juego" && <Ventana id="letras-bien" titulo="letras.partida.bien.rotulo" celebracion esperaMs={500} onClose={alLibro}
      botones={<><Boton clave="letras.partida.repite.rotulo" onClick={() => juego && jugar(juego)} /><Boton tipo="seguir" clave="letras.partida.sigue.rotulo" data-gamepad-default onClick={alLibro} /></>}>
      <p className="letras-premio" aria-hidden="true"><span><Dibujo nombre="gato" /></span><span><Pictograma nombre="estrella" /></span><span><Dibujo nombre="gato" /></span></p>
      <p className="juntos">{t("letras.partida.bien.juntos")}</p>
    </Ventana>}
    {acabado === "libro" && libro && <Ventana id="letras-entero" titulo="letras.partida.entero.rotulo" celebracion esperaMs={500} onClose={aLaBalda}
      botones={<Boton tipo="seguir" clave="letras.partida.sigue.rotulo" data-gamepad-default onClick={aLaBalda} />}>
      <p className="letras-premio es-entero" aria-hidden="true"><span><Dibujo nombre={libro.amigo} /></span><span><Dibujo nombre="noa" /></span></p>
      <p className="juntos">{t("letras.partida.entero.juntos")}</p>
    </Ventana>}
  </section>;

  if (libro) {
    const juegos = losDe(libro);
    const siguiente = leToca ?? juegos[0];
    return <section lang={idioma} {...ambiente(libro)}>
      <h2 className="letras-cartel texto-noa titulo"><span aria-hidden="true"><Dibujo nombre={libro.tapa} /></span><Texto clave={`letras.libros.${libro.id}.rotulo`} /></h2>
      <CaminoDelLibro juegos={juegos} siguiente={siguiente} hecho={(cual) => hecho(libro, cual)} dibujoDe={(cual) => DIBUJO_DE_JUEGO[cual] ?? conLetras(cual)} onJugar={jugar} />
      <Boton className="letras-vuelve" clave="letras.libros.vuelve.rotulo" data-gamepad-back onClick={() => { callar(); setLibro(null); }} />
    </section>;
  }

  /** El primero sin todas sus estrellas: ahí espera Noa. */
  const leTocaEste = LIBROS[idioma].find((este) => juegosDe(este).some((cual) => !hecho(este, cual)));
  return <section lang={idioma} className="letras es-balda" style={{ "--cuarto": cssAssetUrl("./assets/worlds/casa-alcoba-v1.webp") } as CSSProperties} aria-label={t("letras.libros.titulo.oculto")}>
    <h2 className="letras-cartel texto-noa titulo"><Texto clave="letras.libros.titulo.rotulo" /></h2>
    <div className="letras-idiomas" role="group" aria-label={t("letras.idiomas.elige.oculto")}>
      {IDIOMAS_A_LA_VISTA.map((uno) => <button key={uno} type="button" lang={uno} className="letras-idioma texto-noa" aria-pressed={uno === idioma} onClick={() => { callar(); void cambiarIdioma(uno); }}><Bandera idioma={uno} />{t(`letras.idiomas.${uno}`)}</button>)}
    </div>
    {sinVoz && <p className="letras-sin-voz juntos">{t("letras.idiomas.sinVoz.juntos")}</p>}
    <div className="letras-balda">
      {LIBROS[idioma].map((este) => {
        const juegos = juegosDe(este);
        const n = juegos.filter((cual) => hecho(este, cual)).length;
        const nombre = tClave(`letras.libros.${este.id}.rotulo`);
        return <button key={este.id} type="button" className={`letras-tapa texto-noa${n === juegos.length ? " is-de-oro" : ""}${este === leTocaEste ? " is-siguiente" : ""}`} style={{ "--libro": este.color } as CSSProperties} data-gamepad-default={este === (leTocaEste ?? LIBROS[idioma][0]) || undefined}
          aria-label={t("letras.libros.abrir.oculto", { libro: nombre, n, total: juegos.length })} onClick={() => abrir(este)}>
          <span className="letras-tapa-dibujo" aria-hidden="true"><Dibujo nombre={este.tapa} /></span>{nombre}
          <span className="letras-tapa-letras">{este.letras.join(" ").toUpperCase()}</span>
          <span className="letras-tapa-estrellas"><Pictograma nombre="estrella" />{n}/{juegos.length}</span>
          {n === juegos.length && <span className="letras-tapa-amigo" aria-hidden="true"><Dibujo nombre={este.amigo} /></span>}
          {este === leTocaEste && <span className="letras-tapa-noa" aria-hidden="true"><Dibujo nombre="noa" /></span>}
        </button>;
      })}
      {librosPronto(idioma).map(({ id, tapa }) => <div key={id} className="letras-tapa texto-noa is-pronto" role="img" aria-label={t("letras.libros.pronto.oculto")}>
        <span className="letras-tapa-dibujo" aria-hidden="true"><Dibujo nombre={tapa} /></span><Texto clave={`letras.libros.${id}.rotulo`} /><Pictograma nombre="cerrado" />
      </div>)}
    </div>
    <div className="letras-pie">
      <Boton className="letras-vuelve" clave="letras.libros.vuelve.rotulo" data-gamepad-back onClick={onVolver} />
      {hayRepaso(idioma, sabidas) && <Boton className="letras-vuelve" clave="letras.libros.repasa.rotulo" onClick={repasar} />}
    </div>
  </section>;
}
