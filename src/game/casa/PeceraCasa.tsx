import "../../textos/zonas/casa";
import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from "react";
import {
  apagarLuz, aspectoDe, avanzar, cambiarLuz, crearPecera, encenderLuz, enLaPecera, llamar, OBJETO, PECERA, pezEn, posicionDe, soltarComida, tocarPez, zonaDe,
  type Entorno, type Pecera, type SonidoPecera, type TipoEfecto,
} from "./casaPecera";
import { cssAssetUrl } from "../comun/assets";
import type { MandosRincon } from "../niveles/rincones";
import { tClave } from "../../textos/index.ts";
import { hojaPintada, MODELOS_GATITO, modeloDibujado } from "./casaGatoArte";

/**
 * Lo que la casa le pide a la pecera: el contrato de los rincones. Los puntos van en px de escena. Las puertas del
 * mueble son del escondite y las atiende la casa antes.
 */
export type MandosPecera = MandosRincon;

type Props = {
  ref: Ref<MandosPecera>;
  /** De noche la pecera se apaga sola (duermen); Noa puede encender su luz y se ve brillar. */
  noche: boolean;
  /** Movimiento tranquilo: sin saltos ni volteretas. */
  reduceMotion: boolean;
  /** Dónde está (x del dibujo) el gatito que mira la pecera sentado delante, o `null`. */
  gatoMirando: number | null;
  onSonido: (sonido: SonidoPecera) => void;
  /** El dibujo del mueble, en el color elegido al decorar. */
  fondo: string;
  /** La capa del adorno elegido, entre el fondo y el cofre. */
  adorno: string;
  /** Decorando no se juega con la pecera: tampoco con el teclado. */
  decorando: boolean;
  /** El escondite del mueble: puertas abiertas, gatito de dentro (por su mundo), si va sucio y si brilla porque Noa lleva uno. */
  escondite: { abierto: boolean; gatito: number | null; sucio: boolean; brilla: boolean };
  /** La capa de las puertas abiertas, en el color elegido al decorar. */
  puertas: string;
  /** Con el teclado: abrir o cerrar las puertas y esconder un gatito (a la hora de dormir no hay botón). */
  onPuertas: () => void;
  onEsconder: (() => void) | null;
  /** Al llegar el foco del teclado a los botones del mueble, para llevar allí la vista. */
  onFocoMueble: () => void;
};

/** Tamaño en pantalla de cada objeto de la hoja (la hoja es de 48 px por cuadro): burbujas, gotas y copos, a la mitad; el resto, a ¾. */
const LADO_EFECTO: Readonly<Record<TipoEfecto, number>> = { burbuja: 24, corazon: 36, copo: 24, brillo: 36, zeta: 36, gota: 24 };
const CUADROS_OBJETO = 6;

const objetoEn = (indice: number, lado: number): CSSProperties => ({
  width: lado, height: lado, backgroundImage: cssAssetUrl(PECERA.objetos), backgroundSize: `${lado * CUADROS_OBJETO}px ${lado}px`, backgroundPosition: `${-indice * lado}px 0`,
});

/**
 * La pecera de la habitación (mapa «Pecera en la casa»): el mueble con sus cuatro peces, que nadan solos, se comen los
 * copos del bote, hacen su gracia al tocarlos y duermen con la luz apagada. Solo dibuja y lleva el reloj; las reglas
 * están en `casaPecera.ts`. Cada pez y cada efecto es un elemento propio para que se muevan con `transform`.
 */
export function PeceraCasa({ ref: mandos, noche, reduceMotion, gatoMirando, onSonido, fondo, adorno, decorando, escondite, puertas, onPuertas, onEsconder, onFocoMueble }: Props) {
  const [pecera, setPecera] = useState<Pecera>(() => crearPecera(performance.now()));
  const [ahora, setAhora] = useState(() => performance.now());
  const ref = useRef(pecera);
  const entornoRef = useRef<Entorno>({ azar: Math.random });
  const sonidoRef = useRef(onSonido);
  // Lo que cambia con la casa (movimiento tranquilo, gatito mirando, sonido) lo ve el reloj sin reiniciarse.
  useEffect(() => {
    entornoRef.current = { azar: Math.random, suave: reduceMotion, gatoMirando };
    sonidoRef.current = onSonido;
  }, [reduceMotion, gatoMirando, onSonido]);

  const meter = (salida: { pecera: Pecera; sonidos: SonidoPecera[] }) => {
    ref.current = salida.pecera;
    setPecera(salida.pecera);
    salida.sonidos.forEach((sonido) => sonidoRef.current(sonido));
  };

  // El reloj: un cuadro tras otro mientras la casa está abierta (el navegador lo para con la pestaña oculta).
  useEffect(() => {
    let cuadro = 0;
    const paso = (momento: number) => {
      const salida = avanzar(ref.current, momento, entornoRef.current);
      ref.current = salida.pecera;
      salida.sonidos.forEach((sonido) => sonidoRef.current(sonido));
      setPecera(salida.pecera);
      setAhora(momento);
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, []);

  // De noche se apaga sola (los peces duermen); de día, encendida.
  useEffect(() => {
    const momento = performance.now();
    meter(noche ? apagarLuz(ref.current) : encenderLuz(ref.current, momento));
  }, [noche]);

  // Un toque: el bote da comida, el interruptor cambia la luz, un pez hace su gracia y el agua llama a los peces.
  useImperativeHandle(mandos, () => ({
    tocar: (punto) => {
      const dentro = enLaPecera(punto.x, punto.y);
      if (!dentro) return false;
      const momento = performance.now();
      const actual = ref.current;
      const zona = zonaDe(dentro.x, dentro.y);
      if (zona === "bote") meter(soltarComida(actual, momento, Math.random));
      else if (zona === "interruptor") meter(cambiarLuz(actual, momento));
      else if (zona === "agua") {
        const pez = pezEn(actual, dentro.x, dentro.y, momento);
        meter(pez >= 0 ? tocarPez(actual, pez, momento, entornoRef.current) : llamar(actual, dentro.x, dentro.y, momento, Math.random));
      }
      // Todo su dibujo es suyo, aunque ahí no haya nada.
      return true;
    },
  }));

  const abierto = pecera.luz && pecera.peces.every((pez) => pez.llenoHasta > ahora);
  const claseLuz = pecera.luz ? (noche ? " is-brilla" : "") : " is-apagada";
  return (
    <div className={`casa-pecera${claseLuz}`} style={{ left: PECERA.left, top: PECERA.top, width: PECERA.ancho, height: PECERA.alto }}>
      <img className="casa-pecera-fondo" src={fondo} alt="" draggable={false} />
      <MuebleEscondite fondo={fondo} puertas={puertas} escondite={escondite} />
      <img className="casa-pecera-adorno" src={adorno} alt="" draggable={false} />
      {pecera.copos.filter((copo) => copo.comidoEn === null && ahora >= copo.nace).map((copo) => (
        <i key={copo.id} className="casa-pecera-copo" style={{ left: copo.x, top: copo.y, ...objetoEn(OBJETO.copo, 24) }} />
      ))}
      {/* El cofre se abre cuando todos los peces están llenos (la fiesta de los copos). */}
      <i className={`casa-pecera-cofre${abierto ? " is-abierto" : ""}`} style={{
        left: PECERA.cofre.izquierda, top: PECERA.cofre.arriba, width: PECERA.cofre.mostrar, height: PECERA.cofre.mostrar,
        backgroundImage: cssAssetUrl(PECERA.cofre.hoja), backgroundSize: `${2 * PECERA.cofre.mostrar}px ${PECERA.cofre.mostrar}px`,
      }} />
      {pecera.peces.map((pez, indice) => {
        const sitio = posicionDe(pez, ahora);
        const aspecto = aspectoDe(pez, ahora);
        const caballito = pez.especie === 4;
        const lado = PECERA.caballito.mostrar;
        const hoja: CSSProperties = caballito
          ? { width: lado, height: lado, backgroundImage: cssAssetUrl(PECERA.caballito.hoja), backgroundSize: `${5 * lado}px ${lado}px`, backgroundPosition: `${-aspecto.cuadro * lado}px 0px` }
          : { width: PECERA.cuadroPez.ancho, height: PECERA.cuadroPez.alto, backgroundImage: cssAssetUrl(PECERA.peces), backgroundPosition: `${-aspecto.cuadro * PECERA.cuadroPez.ancho}px ${-pez.especie * PECERA.cuadroPez.alto}px` };
        return (
          <i key={indice} className={`casa-pez is-${pez.accion}`} style={{
            left: sitio.x + aspecto.sacude, top: sitio.y, ...hoja,
            visibility: aspecto.visible ? "visible" : "hidden",
            transform: `translate(-50%, -50%) scaleX(${pez.mira}) rotate(${aspecto.giro}deg) scale(${aspecto.escala})`,
          }} />
        );
      })}
      <div className="casa-pecera-oscuro" />
      <div className="casa-pecera-luz" />
      <img className="casa-pecera-cristal" src={PECERA.cristal} alt="" draggable={false} />
      <i className="casa-pecera-led" />
      {pecera.efectos.filter((efecto) => ahora >= efecto.nace).map((efecto) => (
        <i key={efecto.id} className={`casa-pecera-efecto is-${efecto.tipo}`}
          style={{ left: efecto.x, top: efecto.y, "--dx": `${efecto.dx}px`, animationDuration: `${efecto.dura}ms`, ...objetoEn(OBJETO[efecto.tipo], LADO_EFECTO[efecto.tipo]) } as CSSProperties} />
      ))}
      {!decorando && <>
        <button type="button" className="casa-pecera-zona is-puertas" aria-label={tClave("casa.escondite.puertas.oculto")} aria-pressed={escondite.abierto}
          style={{ left: PECERA.puertas.izquierda, top: PECERA.puertas.arriba, width: PECERA.puertas.derecha - PECERA.puertas.izquierda, height: PECERA.puertas.abajo - PECERA.puertas.arriba }}
          onFocus={onFocoMueble} onClick={(evento) => { if (evento.detail === 0) onPuertas(); }} />
        {onEsconder && <button type="button" className="casa-pecera-zona is-esconder" aria-disabled={escondite.gatito !== null} aria-label={tClave("casa.escondite.meter.oculto")}
          style={{ left: PECERA.puertas.izquierda, top: PECERA.alto - 24, width: PECERA.puertas.derecha - PECERA.puertas.izquierda, height: 24 }}
          onFocus={onFocoMueble} onClick={(evento) => { if (evento.detail === 0) onEsconder(); }} />}
        {/* Para el teclado y el lector de pantalla: los toques con el dedo los recoge la escena. */}
        <button type="button" className="casa-pecera-zona is-agua" aria-label={tClave("casa.pecera.agua.oculto")}
          style={{ left: PECERA.agua.izquierda, top: PECERA.agua.superficie, width: PECERA.agua.derecha - PECERA.agua.izquierda, height: PECERA.agua.arena - PECERA.agua.superficie }}
          onClick={(evento) => { if (evento.detail === 0) meter(llamar(ref.current, 150, 140, performance.now(), Math.random)); }} />
        <button type="button" className="casa-pecera-zona" aria-label={tClave("casa.pecera.comida.oculto")}
          style={{ left: PECERA.bote.izquierda, top: PECERA.bote.arriba, width: PECERA.bote.derecha - PECERA.bote.izquierda, height: PECERA.bote.abajo - PECERA.bote.arriba }}
          onClick={(evento) => { if (evento.detail === 0) meter(soltarComida(ref.current, performance.now(), Math.random)); }} />
        <button type="button" className="casa-pecera-zona" aria-label={tClave("casa.pecera.luz.oculto")}
          style={{ left: PECERA.interruptor.izquierda, top: PECERA.interruptor.arriba, width: PECERA.interruptor.derecha - PECERA.interruptor.izquierda, height: PECERA.interruptor.abajo - PECERA.interruptor.arriba }}
          onClick={(evento) => { if (evento.detail === 0) meter(cambiarLuz(ref.current, performance.now())); }} />
      </>}
    </div>
  );
}

/**
 * La cola que asoma con alguien dentro: la de su modelo, pintada con su paleta, sus marcas y su barro (como la hoja del
 * gato). Se mece por código.
 */
function Cola({ mundo, sucio }: { mundo: number; sucio: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    void hojaPintada(PECERA.escondite.colas, mundo, { sucio, mejorAmigo: false }).then((pintada) => { if (vivo) setUrl(pintada); });
    return () => { vivo = false; };
  }, [mundo, sucio]);
  if (!url) return null;
  const { ancho, alto, izquierda, arriba } = PECERA.escondite.cola;
  return <i className="casa-cola" style={{ left: izquierda, top: arriba, width: ancho, height: alto, backgroundImage: `url("${url}")`,
    backgroundSize: `${MODELOS_GATITO.length * ancho}px ${alto}px`, backgroundPosition: `${-MODELOS_GATITO.indexOf(modeloDibujado(mundo)) * ancho}px 0` }} />;
}

/**
 * Las puertas del mueble de la pecera, que esconden un gatito. Cerradas son las del propio dibujo; abiertas, el interior
 * y las dos hojas hacia los lados (en el color elegido al decorar, como el mueble). Con alguien dentro y cerradas, le
 * asoma la cola.
 */
function MuebleEscondite({ fondo, puertas, escondite }: { fondo: string; puertas: string; escondite: Props["escondite"] }) {
  const { izquierda, derecha, arriba, abajo } = PECERA.puertas;
  return <>
    {escondite.brilla && <div className="casa-mueble-brillo" style={{ left: 0, top: 0, width: PECERA.ancho, height: PECERA.alto }}>
      <img src={fondo} alt="" draggable={false} />
    </div>}
    {escondite.abierto && <>
      <img className="casa-escondite" src={PECERA.escondite.dentro} alt="" draggable={false} style={{ left: izquierda, top: arriba, width: derecha - izquierda, height: abajo - arriba }} />
      {/* Cada puerta se abre desde su bisagra: la misma capa, recortada a su lado. */}
      <img className="casa-puertecita is-izquierda" src={puertas} alt="" draggable={false} />
      <img className="casa-puertecita is-derecha" src={puertas} alt="" draggable={false} />
    </>}
    {escondite.gatito !== null && !escondite.abierto && <Cola mundo={escondite.gatito} sucio={escondite.sucio} />}
  </>;
}
