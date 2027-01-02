import "../../textos/zonas/letras";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { t, tClave } from "../../textos/index.ts";
import { Boton, Pictograma, Texto } from "../../textos/Texto";
import { Bandera } from "../../textos/Bandera";
import { cambiarIdioma, IDIOMAS_A_LA_VISTA, useIdioma } from "../../textos/idioma";
import { Ventana } from "../interfaz/Ventana";
import type { SoundKind } from "../partida/GameCanvas";
import { cssAssetUrl } from "../comun/assets";
import { funciones } from "../comun/funciones";
import { CaminoDelLibro } from "./CaminoDelLibro";
import { Dibujo } from "./Dibujo";
import { JuegoDeLetras } from "./JuegoDeLetras";
import { JUEGOS_COMUNES, juegosDe, LIBROS, librosPronto, marcaDe, paisajeDe, type JuegoId, type Libro } from "./libros";
import { alCambiarLasVoces, callar, decir, faltaVoz } from "./voz";
import "./letras.css";
import "./librosVivos.css";

type Props = {
  /** Los juegos ya acabados (`marcaDe`). */
  hechos: readonly string[];
  muted: boolean;
  playSound: (kind: SoundKind) => void;
  onHecho: (marca: string) => void;
  onVolver: () => void;
};

/** «¿Por cuál empieza?» lleva una letra. */
const DIBUJO_DE_JUEGO: Readonly<Record<Exclude<JuegoId, "inicial">, string>> = { conoce: "gafas", trazar: "lapiz", suena: "oreja", empieza: "lupa", juntar: "puzle", lee: "libro", perdido: "fantasma", rimas: "rana", parejas: "cartas", corral: "bloques", cuento: "pergamino" };

/** El color del libro y, con `librosVivos`, su paisaje detrás. */
const ambiente = (libro: Libro) => ({ className: `letras${funciones.librosVivos ? " con-paisaje" : ""}`, style: { "--libro": libro.color, "--paisaje": cssAssetUrl(paisajeDe(libro.paisaje)) } as CSSProperties });

/** La balda de los libros de letras; dentro de cada uno, sus juegos, en el orden que Noa quiera. */
export function LibrosDeLetras({ hechos, muted, playSound, onHecho, onVolver }: Props) {
  const idioma = useIdioma();
  const sinVoz = useSyncExternalStore(alCambiarLasVoces, faltaVoz);
  const [libro, setLibro] = useState<Libro | null>(null);
  const [juego, setJuego] = useState<JuegoId | null>(null);
  /** Cada partida nueva baraja otra vez. */
  const [vuelta, setVuelta] = useState(0);
  const [acabado, setAcabado] = useState(false);
  useEffect(() => callar, []);
  // En silencio no guía la voz; dentro de un juego queda el altavoz.
  const enLaBalda = !libro;
  useEffect(() => {
    if (muted || !enLaBalda) return;
    const espera = window.setTimeout(() => void decir("guia-balda"), 350);
    return () => window.clearTimeout(espera);
  }, [enLaBalda, idioma, muted]);
  const abrir = (este: Libro) => {
    setLibro(este);
    recienAbierto.current = true;
  };
  const hecho = (en: Libro, cual: JuegoId) => hechos.includes(marcaDe(en, cual));
  /** El primero sin su estrella. */
  const leToca = libro ? juegosDe(libro).find((cual) => !hecho(libro, cual)) : undefined;
  // En la página del libro, la voz dice cuál es y qué juego toca ahora.
  const recienAbierto = useRef(false);
  const enElLibro = libro && !juego ? libro.id : null;
  useEffect(() => {
    if (!enElLibro) return;
    const abierto = recienAbierto.current ? [`guia-${enElLibro}`] as const : [];
    recienAbierto.current = false;
    if (!muted) void decir([...abierto, ...(leToca ? ["guia-ahora", `guia-juego-${leToca}`] as const : ["guia-libro"] as const)]);
  }, [enElLibro, leToca, muted]);

  const jugar = (cual: JuegoId) => { setJuego(cual); setAcabado(false); setVuelta((antes) => antes + 1); };
  const alLibro = () => { callar(); setJuego(null); setAcabado(false); };
  const acabar = () => {
    if (!libro || !juego) return;
    playSound("goal");
    onHecho(marcaDe(libro, juego));
    setAcabado(true);
    if (!muted) void decir("guia-premio", 500);
  };

  if (libro && juego) return <section lang={idioma} {...ambiente(libro)}>
    <JuegoDeLetras key={vuelta} libro={libro} juego={juego} muted={muted} playSound={playSound} onAcabar={acabar} onSalir={alLibro} />
    {acabado && <Ventana id="letras-bien" titulo="letras.partida.bien.rotulo" celebracion esperaMs={500} onClose={alLibro}
      botones={<><Boton clave="letras.partida.repite.rotulo" onClick={() => jugar(juego)} /><Boton tipo="seguir" clave="letras.partida.sigue.rotulo" data-gamepad-default onClick={alLibro} /></>}>
      <p className="letras-premio" aria-hidden="true"><span><Dibujo nombre="gato" /></span><span><Pictograma nombre="estrella" /></span><span><Dibujo nombre="gato" /></span></p>
      <p className="juntos">{t("letras.partida.bien.juntos")}</p>
    </Ventana>}
  </section>;

  if (libro) {
    const juegos = juegosDe(libro);
    const siguiente = leToca ?? juegos[0];
    return <section lang={idioma} {...ambiente(libro)}>
      <h2 className="letras-cartel texto-noa titulo"><span aria-hidden="true"><Dibujo nombre={libro.tapa} /></span><Texto clave={`letras.libros.${libro.id}.rotulo`} /></h2>
      {funciones.librosVivos ? <CaminoDelLibro libro={libro} siguiente={siguiente} hecho={(cual) => hecho(libro, cual)} dibujoDe={(cual) => cual === "inicial" ? "" : DIBUJO_DE_JUEGO[cual]} onJugar={jugar} /> : <div className="letras-pagina">
        {juegos.map((cual) => <button key={cual} type="button" data-gamepad-default={cual === siguiente || undefined}
          className={`letras-juego texto-noa${(JUEGOS_COMUNES as readonly JuegoId[]).includes(cual) ? " is-comun" : ""}${cual === "cuento" ? " is-cuento" : ""}${cual === siguiente ? " is-siguiente" : ""}`}
          aria-label={tClave(`letras.juegos.${hecho(libro, cual) ? "hecho" : "jugar"}.oculto`, { juego: tClave(`letras.juegos.${cual}.rotulo`) })} onClick={() => jugar(cual)}>
          <span className="letras-juego-dibujo" aria-hidden="true"><Dibujo nombre={cual === "inicial" ? t("letras.sonidos.vocal-a.rotulo") : DIBUJO_DE_JUEGO[cual]} /></span>
          <Texto clave={`letras.juegos.${cual}.rotulo`} />
          <span className={`letras-estrella${hecho(libro, cual) ? " is-hecha" : ""}`}><Pictograma nombre="estrella" /></span>
        </button>)}
      </div>}
      <Boton className="letras-vuelve" clave="letras.libros.vuelve.rotulo" data-gamepad-back onClick={() => { callar(); setLibro(null); }} />
    </section>;
  }

  return <section lang={idioma} className="letras" aria-label={t("letras.libros.titulo.oculto")}>
    <h2 className="letras-cartel texto-noa titulo"><Texto clave="letras.libros.titulo.rotulo" /></h2>
    <div className="letras-idiomas" role="group" aria-label={t("letras.idiomas.elige.oculto")}>
      {IDIOMAS_A_LA_VISTA.map((uno) => <button key={uno} type="button" lang={uno} className="letras-idioma texto-noa" aria-pressed={uno === idioma} onClick={() => { callar(); void cambiarIdioma(uno); }}><Bandera idioma={uno} />{t(`letras.idiomas.${uno}`)}</button>)}
    </div>
    {sinVoz && <p className="letras-sin-voz juntos">{t("letras.idiomas.sinVoz.juntos")}</p>}
    <div className="letras-balda">
      {LIBROS[idioma].map((este, puesto) => {
        const juegos = juegosDe(este);
        const n = juegos.filter((cual) => hecho(este, cual)).length;
        const nombre = tClave(`letras.libros.${este.id}.rotulo`);
        return <button key={este.id} type="button" className="letras-tapa texto-noa" style={{ "--libro": este.color } as CSSProperties} data-gamepad-default={puesto === 0 || undefined}
          aria-label={t("letras.libros.abrir.oculto", { libro: nombre, n, total: juegos.length })} onClick={() => abrir(este)}>
          <span className="letras-tapa-dibujo" aria-hidden="true"><Dibujo nombre={este.tapa} /></span>{nombre}
          <span className="letras-tapa-letras">{este.letras.join(" ").toUpperCase()}</span>
          <span className="letras-tapa-estrellas"><Pictograma nombre="estrella" />{n}/{juegos.length}</span>
        </button>;
      })}
      {librosPronto(idioma).map(({ id, tapa }) => <div key={id} className="letras-tapa texto-noa is-pronto" role="img" aria-label={t("letras.libros.pronto.oculto")}>
        <span className="letras-tapa-dibujo" aria-hidden="true"><Dibujo nombre={tapa} /></span><Texto clave={`letras.libros.${id}.rotulo`} /><Pictograma nombre="cerrado" />
      </div>)}
    </div>
    <Boton className="letras-vuelve" clave="letras.libros.vuelve.rotulo" data-gamepad-back onClick={onVolver} />
  </section>;
}
