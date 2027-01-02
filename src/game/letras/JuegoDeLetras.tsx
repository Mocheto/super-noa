import "../../textos/zonas/letras";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { puntos, t, tClave } from "../../textos/index.ts";
import { cssAssetUrl } from "../comun/assets";
import { Boton, BotonControl, Pictograma, Texto } from "../../textos/Texto";
import type { SoundKind } from "../partida/GameCanvas";
import { Dibujo } from "./Dibujo";
import { enEscena } from "./escena";
import { Gatita } from "./Gatita";
import { despacio, despacioYEntera, dibujoDe, empiezaPor, escrita, letrasDe, paisajeDe, silabaDeCadaLetra, silabasDe, sonidoAlDeletrear, sonidoDeLetra, sonidoDePalabra, sonidoDeSilaba, type JuegoId, type Libro, type PalabraId } from "./libros";
import { deEjemplo, rondasDe, type Opcion, type Ronda } from "./rondas";
import type { SonidoId } from "./sonidos";
import { TrazarLetra } from "./TrazarLetra";
import { frasesDe } from "./trazos";
import { usePista } from "./usePista";
import { alSonar, callar, decir, decirTexto, sonandoAhora } from "./voz";

type Props = { libro: Libro; juego: JuegoId; muted: boolean; playSound: (kind: SoundKind) => void; onAcabar: () => void; onSalir: () => void };
type PropsRonda<T extends Ronda["tipo"]> = { ronda: Extract<Ronda, { tipo: T }>; decirAlgo: (...ids: SonidoId[]) => void; playSound: (kind: SoundKind) => void; /** Con lo que se dice al acertar. */ onBien: (...ids: readonly SonidoId[]) => void; /** Se ha quedado parado: brilla la buena. */ brilla: boolean };

/** Lo que se queda a la vista lo acertado antes de la ronda siguiente. */
const CELEBRA_MS = 1700;
/** La voz no pisa el efecto de acertar: una vocal dura lo mismo y no se oiría. */
const TRAS_EL_EFECTO_MS = 450;
/** Si la voz no acaba, se sigue igual. */
const CELEBRA_MAXIMO_MS = 6000;
const FALLOS_CON_AYUDA = 2;

const rotuloDeLetra = (letra: string) => tClave(`letras.sonidos.${sonidoDeLetra(letra)}.rotulo`);
const guiaDe = (juego: JuegoId, ronda: Ronda): SonidoId => ronda.tipo === "trazar" && !ronda.guia ? "guia-sola" : ronda.tipo === "elegir" && ronda.muestra.pregunta ? "guia-pregunta"
  : ronda.voz && ronda.tipo === "frase" ? "guia-oye-cuento" : ronda.voz && juego === "lee" ? "guia-oye-palabra" : `guia-${juego}`;
const sonidoDe = (opcion: Opcion) => "letra" in opcion ? sonidoDeLetra(opcion.letra) : sonidoDePalabra(opcion.palabra);
const useSonando = () => useSyncExternalStore(alSonar, sonandoAhora);
/** La pregunta y sus respuestas, en un tablero; el papel de dibujar y la página del cuento ya lo son. */
const enTablero = (ronda: Ronda) => ronda.tipo !== "trazar" && ronda.tipo !== "frase";
const pausa = (ms: number) => new Promise((seguir) => window.setTimeout(seguir, ms));
const nombreDe = (opcion: Opcion) => "letra" in opcion ? rotuloDeLetra(opcion.letra) : escrita(opcion.palabra);

/** Leer una frase lleva su tiempo: se le deja el doble antes de ayudar. */
const LEYENDO_MS = 16_000;
/** Lo que se queda a la vista una letra que se presenta, aunque no haya voz. */
const PRESENTA_MS = 1800;

/** Los dibujos entre los que se elige, por su nombre. En «Lee y toca» no, que daría la respuesta. */
const esLeer = (ronda: Ronda) => ronda.tipo === "elegir" && !!ronda.muestra.escrita && !ronda.muestra.dibujo;
const nombresDe = (ronda: Ronda) => ronda.tipo === "elegir" && ronda.voz && !esLeer(ronda) ? ronda.opciones.flatMap((opcion) => "palabra" in opcion ? [sonidoDePalabra(opcion.palabra)] : []) : [];

/** La segunda ayuda a quien se queda parado: sin dar la respuesta, algo más de donde tirar. */
function pistaDe(ronda: Ronda, guia: SonidoId): readonly SonidoId[] {
  if (ronda.tipo === "juntar") return ronda.de === "letras" ? [...letrasDe(ronda.palabra).map((letra) => sonidoAlDeletrear(letra, ronda.palabra)), sonidoDePalabra(ronda.palabra)] : despacioYEntera(ronda.palabra);
  if (ronda.tipo !== "elegir") return ["guia-animo"];
  const { muestra, opciones, buena, voz } = ronda;
  // Leída despacio, pero sin decirla entera: juntarla le toca a quien lee.
  if (!voz) return [guia, ...despacio(muestra.escrita!, true)];
  if (muestra.letra) { const suya = opciones[buena]; return [voz, "guia-de", ...("palabra" in suya ? despacio(suya.palabra) : [])]; }
  const palabra = muestra.dibujo ?? muestra.escrita;
  return palabra ? despacioYEntera(palabra) : ronda.alAcertar;
}

/** Una palabra con sus sílabas en dos colores, que se encienden una tras otra mientras la voz la dice. */
function Silabas({ palabra }: { palabra: PalabraId }) {
  const suena = useSonando()?.que === sonidoDePalabra(palabra);
  return <>{silabasDe(palabra).map((silaba, n) => <span key={n} className={`letras-silaba${n % 2 ? " es-par" : ""}${suena ? " is-sonando" : ""}`} style={{ "--n": n } as CSSProperties}>{silaba}</span>)}</>;
}

/** Un juego de un libro, ronda a ronda: sin reloj ni vidas; fallar solo quita de en medio lo que no era. */
export function JuegoDeLetras({ libro, juego, muted, playSound, onAcabar, onSalir }: Props) {
  const [rondas] = useState(() => rondasDe(libro, juego));
  const [puesto, setPuesto] = useState(0);
  const [bien, setBien] = useState(false);
  const ronda = rondas[puesto];
  const vivo = useRef(false);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; callar(); }; }, []);
  const guia = guiaDe(juego, ronda);
  /** El trazo que toca al dibujar la letra; sin ella debajo, ninguno. */
  const trazo = useRef<SonidoId | null>(null);
  const alTrazo = useCallback((frase: SonidoId | null) => { trazo.current = frase; }, []);
  /** Ya se ha enseñado la letra de esta ronda. */
  const [presentada, setPresentada] = useState(-1);
  const presentando = ronda.tipo === "elegir" && ronda.presenta && presentada !== puesto ? ronda.presenta : null;
  const [brilla, setBrilla] = useState(false);
  const loQueSuena = useCallback((conGuia: boolean): SonidoId[] => [...(conGuia ? [guia] : []), ...(ronda.voz ? [ronda.voz] : []), ...(trazo.current ? [trazo.current] : []), ...nombresDe(ronda)], [guia, ronda]);
  const pregunta = useCallback(() => void decir(loQueSuena(true)), [loQueSuena]);
  // Qué hay que hacer se dice al empezar y cuando cambia; en silencio, solo si se pide con el altavoz.
  const conGuia = puesto === 0 || juego === "conoce" || guia !== guiaDe(juego, rondas[puesto - 1]);
  useEffect(() => {
    if (muted || presentando || (!conGuia && !ronda.voz)) return;
    const espera = window.setTimeout(() => void decir(loQueSuena(conGuia)), 350);
    return () => window.clearTimeout(espera);
  }, [ronda, conGuia, loQueSuena, muted, presentando]);

  const decirAlgo = useCallback((...ids: SonidoId[]) => { if (!muted) void decir(ids); }, [muted]);
  // En silencio solo brilla la buena, sin decir nada.
  const ayudar = (vez: number) => {
    if (ronda.tipo === "frase") decirAlgo("guia-tocala");
    else if (ronda.tipo === "trazar") decirAlgo(...(trazo.current ? ["guia-punto", trazo.current] as const : loQueSuena(true)));
    else if (vez === 1) decirAlgo(...loQueSuena(true));
    else if (vez === 2) decirAlgo(...pistaDe(ronda, guia));
    else { setBrilla(true); decirAlgo("guia-brilla"); }
  };
  usePista(ronda, !bien && !presentando, ayudar, ronda.tipo === "frase" ? 1 : ronda.tipo === "trazar" || ronda.tipo === "parejas" ? 2 : 3, ronda.tipo === "frase" ? LEYENDO_MS : undefined);

  const acertar = async (...ids: readonly SonidoId[]) => {
    if (bien) return;
    setBien(true);
    playSound("sticker");
    await Promise.all([pausa(CELEBRA_MS), muted ? null : Promise.race([decir(ids, TRAS_EL_EFECTO_MS), pausa(CELEBRA_MAXIMO_MS)])]);
    if (!vivo.current) return;
    if (puesto + 1 === rondas.length) { onAcabar(); return; }
    setBien(false);
    setBrilla(false);
    setPuesto(puesto + 1);
  };
  const comun = { decirAlgo, playSound, brilla, onBien: (...ids: readonly SonidoId[]) => void acertar(...ids) };

  return <div className="letras-partida">
    <header>
      <BotonControl pictograma="vuelve" etiqueta="letras.partida.salir.oculto" data-gamepad-back onClick={onSalir} />
      <span className="letras-avance" role="img" aria-label={t("letras.partida.avance.oculto", { n: puesto + 1, total: rondas.length })}>{puntos(puesto + (bien ? 1 : 0), rondas.length)}</span>
      <BotonControl className="letras-oir" pictograma="sonido" etiqueta="letras.partida.oir.oculto" onClick={() => ronda.tipo === "frase" ? void decir(ronda.frase) : presentando ? void decir(presentacion(presentando)) : pregunta()} />
    </header>
    <div className="letras-pregunta"><Gatita contenta={bien} brilla={brilla} /><div className="letras-bocadillo">{["guia-pregunta", "guia-oye-cuento", "guia-oye-palabra"].includes(guia)
      ? <><h2 className="texto-noa">{tClave(`letras.sonidos.${guia}.rotulo`)}</h2><p className="juntos">{tClave(`letras.sonidos.${guia}.voz`)}</p></>
      : <><h2 className="texto-noa"><Texto clave={`letras.juegos.${juego}.rotulo`} /></h2><p className="juntos">{ronda.tipo === "trazar" && !ronda.guia ? t("letras.partida.sola.juntos") : tClave(`letras.juegos.${juego}.juntos`)}</p></>}</div></div>
    <div key={presentando ? `${puesto}-presenta` : puesto} className={`letras-ronda${bien ? " is-bien" : ""}${enTablero(ronda) ? " en-tablero" : ""}`} inert={bien}>
      {presentando ? <Presenta {...presentando} muted={muted} onFin={() => setPresentada(puesto)} />
        : ronda.tipo === "trazar" ? <TrazarLetra letra={ronda.letra} palabra={deEjemplo(libro, ronda.letra)} guia={ronda.guia} playSound={playSound} onTrazo={alTrazo} frases={frasesDe(ronda.letra)} decirAlgo={decirAlgo} voz={ronda.voz} onBien={() => comun.onBien("guia-bien", ronda.voz, "guia-de", sonidoDePalabra(deEjemplo(libro, ronda.letra)))} />
        : ronda.tipo === "juntar" ? <Juntar ronda={ronda} {...comun} />
          : ronda.tipo === "parejas" ? <Parejas ronda={ronda} {...comun} />
          : ronda.tipo === "frase" ? <Frase ronda={ronda} libro={libro} pagina={puesto + 1} {...comun} />
          : <Elegir ronda={ronda} guia={guia} bien={bien} onOir={() => void decir(ronda.voz!)} {...comun} />}
    </div>
  </div>;
}

const presentacion = ({ letra, palabra }: { letra: string; palabra: PalabraId }): readonly SonidoId[] => ["guia-esta", sonidoDeLetra(letra), "guia-de", sonidoDePalabra(palabra)];

/** Una letra con su dibujo y su palabra, mientras la voz la presenta. */
function Presenta({ letra, palabra, muted, onFin }: { letra: string; palabra: PalabraId; muted: boolean; onFin: () => void }) {
  const alAcabar = useRef(onFin);
  useEffect(() => { alAcabar.current = onFin; });
  useEffect(() => {
    let vivo = true;
    void Promise.all([pausa(PRESENTA_MS), muted ? null : decir(presentacion({ letra, palabra }), 350)]).then(() => { if (vivo) alAcabar.current(); });
    return () => { vivo = false; };
  }, [letra, palabra, muted]);
  const [primera, ...resto] = letrasDe(palabra);
  return <div className="letras-muestra letras-presenta texto-noa">
    <span className="letras-grande">{rotuloDeLetra(letra)}</span>
    <span className="letras-dibujo" aria-hidden="true"><Dibujo nombre={dibujoDe(palabra)} /></span>
    <span className="letras-palabra" style={{ "--largo": escrita(palabra).length } as CSSProperties}><span className="is-hallada">{primera}</span><span>{resto.join("")}</span></span>
  </div>;
}

function Elegir({ ronda, guia, bien, brilla, decirAlgo, playSound, onBien, onOir }: PropsRonda<"elegir"> & { guia: SonidoId; bien: boolean; onOir: () => void }) {
  const sonando = useSonando()?.que;
  const [fallos, setFallos] = useState<readonly number[]>([]);
  const { muestra, opciones, buena } = ronda;
  const tocar = (n: number) => {
    if (n === buena) { onBien(...ronda.alAcertar); return; }
    setFallos([...fallos, n]);
    playSound("stomp");
    // Qué ha tocado y qué se busca; en «Lee y toca», sin decir la buena.
    const tocada = opciones[n];
    const busca: readonly SonidoId[] = muestra.pregunta ? ["guia-otra-vez", muestra.pregunta] : ronda.voz ? [Object.keys(muestra).length === 0 || ronda.presenta ? "guia-buscamos" : guia, ronda.voz] : ["guia-otra-vez"];
    decirAlgo("letra" in tocada ? "guia-esa" : "guia-eso", sonidoDe(tocada), ...(fallos.length + 1 >= FALLOS_CON_AYUDA ? ["guia-brilla"] as const : busca));
  };
  return <>
    <div className="letras-muestra texto-noa">
      {/* Sin nada que enseñar, lo que hay que mirar es el altavoz. */}
      {Object.keys(muestra).length === 0 && <BotonControl className="letras-altavoz" pictograma="sonido" etiqueta="letras.partida.oir.oculto" onClick={onOir} />}
      {muestra.pregunta && <FraseEscrita frase={muestra.pregunta} />}
      {muestra.dibujo && <span className="letras-dibujo" role="img" aria-label={bien ? escrita(muestra.dibujo) : undefined} aria-hidden={!bien}><Dibujo nombre={dibujoDe(muestra.dibujo)} /></span>}
      {muestra.letra && <span className="letras-grande">{rotuloDeLetra(muestra.letra)}</span>}
      {muestra.escrita && <span className="letras-palabra" style={{ "--largo": escrita(muestra.escrita).length } as CSSProperties}>{bien || (muestra.dibujo && muestra.falta === undefined) ? <Silabas palabra={muestra.escrita} /> : letrasDe(muestra.escrita).map((letra, n) => n === muestra.falta && !bien ? <i key={n} className="letras-hueco" /> : <span key={n} className={n === muestra.falta ? "is-hallada" : muestra.dibujo ? `letras-silaba${silabaDeCadaLetra(muestra.escrita!)[n] % 2 ? " es-par" : ""}` : undefined}>{letra}</span>)}</span>}
    </div>
    <div className={`letras-opciones${ronda.ranas ? " is-charca" : ""}`}>
      {opciones.map((opcion, n) => <button key={n} type="button" disabled={fallos.includes(n)} data-gamepad-default={n === 0 || undefined}
        className={`letras-opcion texto-noa${n === buena && (bien || brilla || fallos.length >= FALLOS_CON_AYUDA) ? " is-buena" : ""}${!bien && "palabra" in opcion && sonando === sonidoDe(opcion) ? " is-nombrada" : ""}`}
        aria-label={nombreDe(opcion)} onClick={() => tocar(n)}>{"letra" in opcion ? rotuloDeLetra(opcion.letra) : <span className="letras-dibujo"><Dibujo nombre={dibujoDe(opcion.palabra)} /></span>}{ronda.ranas && <span className="letras-rana"><Dibujo nombre="rana" /></span>}</button>)}
    </div>
  </>;
}

function Juntar({ ronda, brilla, decirAlgo, playSound, onBien }: PropsRonda<"juntar">) {
  const { enOrden, trozos } = ronda;
  const sonando = useSonando()?.que;
  const sonidoDelTrozo = (trozo: string) => ronda.de === "letras" ? sonidoAlDeletrear(trozo, ronda.palabra) : sonidoDeSilaba(trozo);
  const [puestas, setPuestas] = useState<readonly number[]>([]);
  const [mal, setMal] = useState<number | null>(null);
  /** Seguidos en la misma casilla. */
  const [fallos, setFallos] = useState(0);
  const toca = trozos.findIndex((trozo, n) => trozo === enOrden[puestas.length] && !puestas.includes(n));
  const tocar = (n: number) => {
    const trozo = trozos[n];
    if (trozo !== enOrden[puestas.length]) {
      setMal(n);
      setFallos(fallos + 1);
      playSound("stomp");
      decirAlgo(sonidoDelTrozo(trozo), ...(fallos + 1 >= FALLOS_CON_AYUDA ? ["guia-brilla"] as const : ["guia-va", sonidoDelTrozo(enOrden[puestas.length])] as const));
      return;
    }
    setMal(null);
    setFallos(0);
    setPuestas([...puestas, n]);
    if (puestas.length + 1 < enOrden.length) { decirAlgo(sonidoDelTrozo(trozo)); return; }
    onBien(sonidoDelTrozo(trozo), sonidoDePalabra(ronda.palabra));
  };
  return <>
    <div className="letras-muestra texto-noa">
      <span className="letras-dibujo" aria-hidden="true"><Dibujo nombre={dibujoDe(ronda.palabra)} /></span>
      <span className="letras-palabra" style={{ "--largo": enOrden.join("").length, "--casillas": enOrden.length } as CSSProperties}>{enOrden.map((trozo, n) => <span key={n} style={{ "--n": n } as CSSProperties} className={`letras-casilla${ronda.de === "silabas" ? ` en-silabas${n % 2 ? " es-par" : ""}` : ""}${sonando === sonidoDePalabra(ronda.palabra) && puestas.length === enOrden.length ? " is-sonando" : n === puestas.length - 1 && sonando === sonidoDelTrozo(trozo) ? " is-encendida" : ""}`}><span className={n < puestas.length ? undefined : "letras-casilla-vacia"}>{trozo}</span></span>)}</span>
    </div>
    <div className={`letras-opciones${trozos.length > 3 ? " son-muchas" : ""}`}>
      {trozos.map((trozo, n) => <button key={n} type="button" disabled={puestas.includes(n)} data-gamepad-default={n === 0 || undefined}
        className={`letras-opcion texto-noa${mal === n ? " is-mal" : ""}${(brilla || fallos >= FALLOS_CON_AYUDA) && n === toca ? " is-buena" : ""}`} onAnimationEnd={() => setMal(null)} aria-label={trozo} onClick={() => tocar(n)}><span>{trozo}</span></button>)}
    </div>
  </>;
}

/** Lo que se quedan a la vista dos cartas que no van juntas. */
const SE_TAPAN_MS = 1500;
const inicialDe = (carta: Opcion) => "letra" in carta ? carta.letra : empiezaPor(carta.palabra);

/** Girar cartas de dos en dos hasta juntar cada letra con su dibujo. Equivocarse solo las vuelve a tapar. */
function Parejas({ ronda, decirAlgo, playSound, onBien }: PropsRonda<"parejas">) {
  const { cartas } = ronda;
  const [giradas, setGiradas] = useState<readonly number[]>([]);
  const [halladas, setHalladas] = useState<readonly number[]>([]);
  const espera = useRef(0);
  useEffect(() => () => window.clearTimeout(espera.current), []);
  const girar = (n: number) => {
    if (halladas.includes(n) || (giradas.length === 1 && giradas[0] === n)) return;
    window.clearTimeout(espera.current);
    // Con dos a la vista, tocar otra, o una de ellas, no espera a que se tapen.
    if (giradas.length !== 1) { setGiradas([n]); playSound("yarn"); decirAlgo(sonidoDe(cartas[n])); return; }
    const dos = [giradas[0], n];
    if (inicialDe(cartas[dos[0]]) !== inicialDe(cartas[n])) {
      setGiradas(dos);
      playSound("yarn");
      decirAlgo(sonidoDe(cartas[n]));
      espera.current = window.setTimeout(() => setGiradas([]), SE_TAPAN_MS);
      return;
    }
    setGiradas([]);
    setHalladas([...halladas, ...dos]);
    const dicho = dos.map((cual) => cartas[cual]).sort((carta) => "letra" in carta ? -1 : 1).map(sonidoDe);
    if (halladas.length + 2 === cartas.length) { onBien(...dicho); return; }
    playSound("yarn");
    decirAlgo(...dicho);
  };
  return <div className={`letras-cartas${cartas.length > 6 ? " de-cuatro" : ""}`}>
    {cartas.map((carta, n) => {
      const vista = giradas.includes(n) || halladas.includes(n);
      return <button key={n} type="button" data-gamepad-default={n === 0 || undefined} aria-disabled={halladas.includes(n) || undefined}
        className={`letras-opcion letras-carta texto-noa${vista ? "" : " is-tapada"}${halladas.includes(n) ? " is-hallada" : ""}`}
        aria-label={vista ? nombreDe(carta) : t("letras.partida.carta.oculto", { n: n + 1 })} onClick={() => girar(n)}>
        {!vista ? <Pictograma nombre="por-descubrir" /> : "letra" in carta ? rotuloDeLetra(carta.letra) : <span className="letras-dibujo"><Dibujo nombre={dibujoDe(carta.palabra)} /></span>}
      </button>;
    })}
  </div>;
}

/** Una frase escrita, palabra a palabra: al tocar una se oye, y se enciende la que suena. */
function FraseEscrita({ frase }: { frase: SonidoId }) {
  const de = (hoja: "rotulo" | "voz") => tClave(`letras.sonidos.${frase}.${hoja}`).split(" ");
  const voces = de("voz");
  const sonando = useSonando();
  const [tocada, setTocada] = useState(0);
  // La palabra que se oye: la tocada o, al decir la frase entera, por la que va.
  const encendida = sonando?.que === frase ? sonando.palabra : sonando?.que === voces[tocada] ? tocada : -1;
  return <p className="letras-frase texto-noa">{de("rotulo").map((palabra, n) => <button key={n} type="button" className={n === encendida ? "is-encendida" : undefined} onClick={() => { setTocada(n); void decirTexto(voces[n]); }}>{palabra}</button>)}</p>;
}

/** Una frase de la historia: Noa la lee, toca la palabra que le cueste y, al decir que ya está, la oye entera para compararla. */
function Frase({ ronda, libro, pagina, onBien }: PropsRonda<"frase"> & { libro: Libro; pagina: number }) {
  return <>
    <div className="letras-hoja">
      <div className={`letras-lamina de-${libro.id}`} style={{ "--escena": cssAssetUrl(paisajeDe(libro.escena)) } as CSSProperties} aria-hidden="true">
        {ronda.escena.split(" ").map((dibujo, n) => <span key={n} className={`letras-personaje${enEscena(dibujo).alto ? " va-alto" : ""}`} style={{ "--talla": enEscena(dibujo).talla, "--n": n } as CSSProperties}><Dibujo nombre={dibujo} /></span>)}
      </div>
      <FraseEscrita frase={ronda.frase} />
      <span className="letras-folio texto-noa" aria-hidden="true">{pagina}</span>
    </div>
    <Boton tipo="seguir" clave="letras.partida.leida.rotulo" data-gamepad-default onClick={() => ronda.voz ? onBien() : onBien(ronda.frase)} />
  </>;
}
