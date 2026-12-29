/**
 * «LOS COFRES DE DON ALETA» (issue 641; reglas en `cofresAleta.ts`): su duelo de la A-3. Noa nada hacia el dedo (o con
 * flechas o mando), coge los cofres del fondo y los sube al barco. La escena se pinta en un lienzo; el barco y el
 * calamar son provisionales, por código, hasta montar su arte.
 */
import "../textos/zonas/minijuegos.cofres";
import { useCallback, useEffect, useRef, useState } from "react";
import { bossCatalog } from "./bosses";
import { adaptar, avanzar, completado, empezarCofres, HONDURA_BARCO, meta, MEDIO_BARCO, mundoPara, retoConseguido, type EstadoCofres, type Mundo, type Punto, type Suceso } from "./cofresAleta";
import { crearSonidoCofres, type SonidoCofres } from "./cofresAletaSonido";
import { Dialog } from "./Dialog";
import type { SoundKind } from "./GameCanvas";
import { firstConnectedGamepad } from "./gamepad";
import { PantallaPrevia, ResultadoMinijuego } from "./minijuegoComun";
import { dibujoDeNoa, type TrajeId } from "./trajes";
import { Ventana } from "./Ventana";
import { t, type ClaveTexto } from "../textos/index.ts";
import { Boton, BotonControl, Texto } from "../textos/Texto";
import "./cofresAleta.css";

type Props = {
  paused: boolean; muted: boolean; musicVolume: number; effectsVolume: number; reduceMotion: boolean; levelCompleted: boolean; traje: TrajeId;
  onAbandon: () => void; onWin: (challengeCompleted: boolean) => void; playSound: (kind: SoundKind) => void; friendlyReplay?: boolean;
};

const FONDO = "./assets/worlds/world-8.webp";
const BICHOS = "./assets/atlases/water-enemies-v1.webp";
const COFRE = "./assets/sprites/casa-pecera-cofre-v1.webp";
/** Parte del fondo que es cielo: su horizonte se pone en la superficie. */
const HORIZONTE = 0.205;
/** La pose 0 de Don Aleta trae debajo de los pies un resto de la vecina. */
const ALTO_ALETA = 480 / 512;

const imagen = (src: string) => { const img = new Image(); img.src = src; return img; };
const lista = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
type Arte = { fondo: HTMLImageElement; bichos: HTMLImageElement; cofre: HTMLImageElement; noa: HTMLImageElement; aleta: HTMLImageElement; contento: HTMLImageElement };

function pintarCofre(g: CanvasRenderingContext2D, arte: Arte, x: number, y: number, lado: number) {
  if (!lista(arte.cofre)) return;
  g.imageSmoothingEnabled = false;
  g.drawImage(arte.cofre, 0, 0, 64, 64, x - lado / 2, y - lado / 2, lado, lado);
  g.imageSmoothingEnabled = true;
}

function pintarCalamar(g: CanvasRenderingContext2D, tiempo: number) {
  g.fillStyle = "#e87fb0"; g.strokeStyle = "#5a1f4a"; g.lineWidth = 5; g.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const x = -24 + i * 12;
    g.beginPath(); g.moveTo(x, 12); g.quadraticCurveTo(x + Math.sin(tiempo * 5 + i) * 10, 30, x * 1.3, 50); g.stroke();
  }
  g.beginPath(); g.moveTo(0, -56); g.quadraticCurveTo(44, -20, 30, 18); g.quadraticCurveTo(0, 30, -30, 18); g.quadraticCurveTo(-44, -20, 0, -56); g.fill(); g.stroke();
  for (const x of [-12, 12]) {
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x, 0, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#2f1d33"; g.beginPath(); g.arc(x, 1, 5, 0, Math.PI * 2); g.fill();
  }
}

function pintar(g: CanvasRenderingContext2D, estado: EstadoCofres, arte: Arte, dedo: Punto | null, quieto: boolean) {
  const { mundo: { ancho, alto, agua }, noa, barco, tiempo } = estado;
  const vaiven = quieto ? 0 : 1;
  g.fillStyle = "#1c7fb8"; g.fillRect(0, 0, ancho, alto);
  if (lista(arte.fondo)) {
    const { naturalWidth: w, naturalHeight: h } = arte.fondo;
    const corte = h * HORIZONTE;
    const cielo = Math.max(ancho, agua * w / corte), mar = Math.max(ancho, (alto - agua) * w / (h - corte));
    g.drawImage(arte.fondo, 0, 0, w, corte, (ancho - cielo) / 2, 0, cielo, agua);
    g.drawImage(arte.fondo, 0, corte, w, h - corte, (ancho - mar) / 2, agua, mar, alto - agua);
  }

  const bx = barco.x, by = agua + Math.sin(tiempo * 2) * 4 * vaiven;
  const aleta = completado(estado) ? arte.contento : arte.aleta;
  const altura = Math.min(190, agua - 20);
  if (lista(aleta)) g.drawImage(aleta, 0, 0, aleta.naturalWidth, aleta.naturalHeight * ALTO_ALETA, bx - altura / 2, by - altura * ALTO_ALETA - 18, altura, altura * ALTO_ALETA);
  g.fillStyle = "#a5632c"; g.strokeStyle = "#4a2412"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(bx - 135, by - 28); g.lineTo(bx + 135, by - 28); g.quadraticCurveTo(bx + 100, by + 34, bx + 50, by + 34);
  g.lineTo(bx - 60, by + 34); g.quadraticCurveTo(bx - 115, by + 30, bx - 135, by - 28); g.fill(); g.stroke();
  for (let i = 0; i < estado.subidos; i++) pintarCofre(g, arte, bx - 100 + i * 40, by - 2, 44);
  if (estado.lleva !== null) {
    g.setLineDash([12, 10]); g.strokeStyle = "#ffe14a";
    g.strokeRect(bx - MEDIO_BARCO, agua + 4, MEDIO_BARCO * 2, HONDURA_BARCO); g.setLineDash([]);
  }

  for (const cofre of estado.cofres) if (cofre.id !== estado.lleva) {
    g.fillStyle = `rgba(255,225,74,${0.3 + 0.15 * Math.sin(tiempo * 4) * vaiven})`;
    g.beginPath(); g.ellipse(cofre.x, cofre.y + 24, 52, 18, 0, 0, Math.PI * 2); g.fill();
    pintarCofre(g, arte, cofre.x, cofre.y, 80);
  }

  for (const bicho of estado.bichos) {
    g.save();
    g.translate(bicho.x, bicho.y);
    if (bicho.tipo === "calamar") pintarCalamar(g, tiempo * vaiven);
    else if (lista(arte.bichos)) {
      const mitad = arte.bichos.naturalWidth / 2;
      if (bicho.tipo === "pez") g.scale(bicho.hacia, 1);
      g.drawImage(arte.bichos, bicho.tipo === "pez" ? 0 : mitad, 0, mitad, arte.bichos.naturalHeight, -58, -58, 116, 116);
    }
    g.restore();
  }

  const llevado = estado.cofres.find((cofre) => cofre.id === estado.lleva);
  if (llevado) pintarCofre(g, arte, llevado.x, llevado.y, 80);
  if (lista(arte.noa)) {
    const celda = arte.noa.naturalWidth / 2;
    g.save();
    g.translate(noa.x, noa.y);
    g.scale(noa.mira, 1);
    if (noa.respiro > 0) g.globalAlpha = quieto || Math.floor(tiempo * 10) % 2 ? 0.5 : 1;
    g.drawImage(arte.noa, (Math.floor(tiempo * 4) % 2) * celda, 0, celda, arte.noa.naturalHeight / 3, -65, -65, 130, 130);
    g.restore();
  }
  if (dedo) { g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 4; g.beginPath(); g.arc(dedo.x, dedo.y, 24, 0, Math.PI * 2); g.stroke(); }
}

type Modo = "juego" | "practica";
type Vista = { subidos: number; total: number; ganado: boolean; reto: boolean };
const ROTULOS: Record<Exclude<Suceso, "final">, ClaveTexto> = {
  coge: "minijuegos.cofres.compas.sube.rotulo", entrega: "minijuegos.cofres.compas.bien.rotulo",
  choca: "minijuegos.cofres.compas.uy.rotulo", travesura: "minijuegos.cofres.compas.ojo.rotulo",
};
const vistaDe = (estado: EstadoCofres): Vista => ({ subidos: estado.subidos, total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado) });
const FLECHAS: Record<string, Punto> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };

/** Hacia dónde empujan las flechas pulsadas y el mando. */
function direccionDe(teclas: ReadonlySet<string>): Punto | null {
  let x = 0, y = 0;
  for (const tecla of teclas) { x += FLECHAS[tecla].x; y += FLECHAS[tecla].y; }
  const pad = firstConnectedGamepad();
  if (pad) {
    const eje = (valor: number) => Math.abs(valor) > 0.25 ? valor : 0;
    x += eje(pad.axes[0] ?? 0) + (pad.buttons[15]?.pressed ? 1 : 0) - (pad.buttons[14]?.pressed ? 1 : 0);
    y += eje(pad.axes[1] ?? 0) + (pad.buttons[13]?.pressed ? 1 : 0) - (pad.buttons[12]?.pressed ? 1 : 0);
  }
  return x || y ? { x, y } : null;
}

export function CofresAletaGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay = false }: Props) {
  const boss = bossCatalog["shark-captain"];
  const [modo, setModo] = useState<Modo | null>(null);
  const [vista, setVista] = useState<Vista | null>(null);
  const [practicado, setPracticado] = useState(false);
  const [mostrarSalir, setMostrarSalir] = useState(false);
  const [aviso, setAviso] = useState<{ clave: ClaveTexto; uy: boolean } | null>(null);
  const estadoRef = useRef<EstadoCofres | null>(null);
  const mundoRef = useRef<Mundo>(mundoPara(0, 0));
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  const dedoRef = useRef<Punto | null>(null);
  const pulsadoRef = useRef<number | null>(null);
  const teclasRef = useRef(new Set<string>());
  const ganado = Boolean(vista?.ganado);
  const detenido = paused || mostrarSalir;
  const jugando = modo !== null && !detenido && !ganado;

  useEffect(() => {
    arteRef.current = {
      fondo: imagen(FONDO), bichos: imagen(BICHOS), cofre: imagen(COFRE), noa: imagen(dibujoDeNoa(traje, "nadar").src),
      aleta: imagen(`${boss.assetPrefix}-0.webp`), contento: imagen(`${boss.assetPrefix}-4.webp`),
    };
  }, [traje, boss.assetPrefix]);

  const sonidoRef = useRef<SonidoCofres | null>(null);
  const ajustesRef = useRef({ silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 });
  useEffect(() => {
    const sonido = crearSonidoCofres(ajustesRef.current);
    sonidoRef.current = sonido;
    return () => { sonido.cerrar(); sonidoRef.current = null; };
  }, []);
  useEffect(() => {
    ajustesRef.current = { silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 };
    sonidoRef.current?.ajustar(ajustesRef.current);
  }, [muted, musicVolume, effectsVolume]);
  // El vals suena mientras se juega: se para con la pausa y al terminar.
  useEffect(() => {
    if (jugando) sonidoRef.current?.empezarMusica();
    else sonidoRef.current?.pararMusica();
  }, [jugando]);

  const soltarMandos = useCallback(() => { dedoRef.current = null; pulsadoRef.current = null; teclasRef.current.clear(); }, []);
  useEffect(() => { if (!jugando) soltarMandos(); }, [jugando, soltarMandos]);

  const empezar = (nuevo: Modo) => {
    sonidoRef.current?.despertar();
    const estado = empezarCofres(mundoRef.current, nuevo === "practica");
    estadoRef.current = estado;
    setModo(nuevo); setVista(vistaDe(estado)); setAviso(null); setMostrarSalir(false);
  };
  const dejar = () => { estadoRef.current = null; setModo(null); setVista(null); setPracticado(true); setAviso(null); };

  // Un solo reloj: mide el hueco, avanza si se está jugando y pinta. Con la pestaña oculta no llegan cuadros.
  useEffect(() => {
    let cuadro = 0, antes: number | null = null;
    // Detrás de la ventana previa se ve el mar en calma.
    const calma = empezarCofres(mundoRef.current, true);
    let deFondo: EstadoCofres = { ...calma, bichos: [] };
    const paso = (ahora: number) => {
      cuadro = requestAnimationFrame(paso);
      const segundos = antes === null ? 0 : Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      const lienzo = lienzoRef.current, arte = arteRef.current, g = lienzo?.getContext("2d");
      if (!lienzo || !arte || !g || !lienzo.clientWidth) return;
      const mundo = mundoPara(lienzo.clientWidth, lienzo.clientHeight);
      mundoRef.current = mundo;
      const densidad = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(lienzo.clientWidth * densidad), h = Math.round(lienzo.clientHeight * densidad);
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; dedoRef.current = null; }
      let estado = estadoRef.current ? adaptar(estadoRef.current, mundo) : null;
      if (estado && jugando) {
        const direccion = direccionDe(teclasRef.current);
        if (direccion) dedoRef.current = null;
        const { estado: siguiente, sucesos } = avanzar(estado, segundos, { destino: dedoRef.current, direccion });
        estado = siguiente;
        for (const suceso of sucesos) {
          sonidoRef.current?.efecto(suceso);
          // Sin levantar el dedo sigue mandando él; con un toque suelto, el sitio al que iba ya no vale.
          if (pulsadoRef.current === null || suceso === "choca") dedoRef.current = null;
          if (suceso !== "final") setAviso({ clave: ROTULOS[suceso], uy: suceso === "choca" });
        }
        if (sucesos.length) setVista(vistaDe(estado));
        const dedo = dedoRef.current;
        if (dedo && pulsadoRef.current === null && Math.hypot(dedo.x - estado.noa.x, dedo.y - estado.noa.y) < 20) dedoRef.current = null;
      }
      if (estado) estadoRef.current = estado;
      else deFondo = adaptar(deFondo, mundo);
      g.setTransform(w / mundo.ancho, 0, 0, h / mundo.alto, 0, 0);
      pintar(g, estado ?? deFondo, arte, dedoRef.current, reduceMotion);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [jugando, reduceMotion]);

  useEffect(() => {
    if (!aviso) return;
    const temporizador = window.setTimeout(() => setAviso(null), 1200);
    return () => window.clearTimeout(temporizador);
  }, [aviso]);

  useEffect(() => {
    if (!jugando) return;
    const teclas = teclasRef.current;
    const pulsar = (event: KeyboardEvent) => { if (event.key in FLECHAS) { event.preventDefault(); teclas.add(event.key); } };
    const soltar = (event: KeyboardEvent) => { teclas.delete(event.key); };
    window.addEventListener("keydown", pulsar);
    window.addEventListener("keyup", soltar);
    window.addEventListener("blur", soltarMandos);
    return () => { window.removeEventListener("keydown", pulsar); window.removeEventListener("keyup", soltar); window.removeEventListener("blur", soltarMandos); };
  }, [jugando, soltarMandos]);

  const irA = (event: { clientX: number; clientY: number }) => {
    const caja = lienzoRef.current!.getBoundingClientRect();
    dedoRef.current = { x: (event.clientX - caja.left) / caja.width * mundoRef.current.ancho, y: (event.clientY - caja.top) / caja.height * mundoRef.current.alto };
  };
  const levantar = (event: { pointerId: number }) => { if (event.pointerId === pulsadoRef.current) pulsadoRef.current = null; };

  const leave = () => friendlyReplay && !modo ? onAbandon() : setMostrarSalir(true);
  const retrato = (pose: 0 | 4) => <img className="cofres-retrato" src={`${boss.assetPrefix}-${pose}.webp`} alt="" draggable={false} />;

  return <>
    <Dialog labelledBy="cofres-titulo" backdropClassName="boss-backdrop" className="boss-battle cofres-juego" gamepad={!jugando}>
      <h2 id="cofres-titulo" className="sr-only"><Texto clave="minijuegos.cofres.previa.nombre.rotulo" /></h2>
      <div className="cofres-marco">
        <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.cofres.escena.oculto", { n: vista?.subidos ?? 0, total: vista?.total ?? meta({ practica: false }) })}
          onPointerDown={(event) => {
            if (!jugando || event.button !== 0 || pulsadoRef.current !== null) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            pulsadoRef.current = event.pointerId;
            irA(event);
          }}
          onPointerMove={(event) => { if (jugando && event.pointerId === pulsadoRef.current) irA(event); }}
          onPointerUp={levantar} onPointerCancel={levantar} />
        {vista && <span className="cofres-cuenta" aria-hidden="true">{Array.from({ length: vista.total }, (_, i) => <i key={i} className={i < vista.subidos ? "is-si" : ""} />)}</span>}
        {aviso && jugando && <span className={`cofres-rotulo${aviso.uy ? " is-uy" : ""}`} role="status"><Texto clave={aviso.clave} /></span>}
      </div>

      {modo && <div className="cofres-controles">
        <BotonControl className="cofres-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />
        {modo === "practica" && <Boton clave="minijuegos.cofres.practica.termina.rotulo" onClick={dejar} />}
      </div>}
    </Dialog>

    {!modo && !mostrarSalir && <PantallaPrevia id="cofres-previa" nombre="minijuegos.cofres.previa.nombre.rotulo" guardian={retrato(0)}
      regla={`${t("minijuegos.cofres.previa.regla.juntos")} ${boss.challenge.label}`}
      practicaPrimero={!levelCompleted && !friendlyReplay && !practicado}
      onPracticar={() => empezar("practica")} onJugar={() => empezar("juego")} onSalir={leave} />}

    {ganado && vista && !mostrarSalir && <ResultadoMinijuego id="cofres-resultado" titulo="minijuegos.cofres.resultado.bravo.rotulo" gano onSalir={leave}
      dibujo={retrato(4)} frase={t(vista.reto ? "minijuegos.cofres.resultado.reto.juntos" : "minijuegos.cofres.resultado.bravo.juntos")}
      botones={<>
        {modo === "juego" && <Boton tipo="seguir" clave={friendlyReplay ? "minijuegos.cofres.resultado.amigos.rotulo" : "minijuegos.cofres.resultado.sigue.rotulo"} data-gamepad-default
          onClick={() => { playSound("goal"); onWin(vista.reto); }} />}
        {modo === "practica" && <Boton tipo="jugar" clave="minijuegos.comun.previa.jugar.rotulo" data-gamepad-default onClick={() => empezar("juego")} />}
        <Boton clave="minijuegos.cofres.resultado.otraVez.rotulo" onClick={() => empezar(modo ?? "juego")} />
      </>} />}

    {mostrarSalir && <Ventana id="cofres-salir" titulo={modo ? "partida.pausa.titulo.rotulo" : "minijuegos.cofres.salir.titulo.rotulo"} onClose={() => setMostrarSalir(false)}
      botones={<>
        <Boton tipo="seguir" clave="minijuegos.cofres.salir.seguir.rotulo" data-gamepad-default data-gamepad-back onClick={() => setMostrarSalir(false)} />
        <Boton clave={friendlyReplay ? "minijuegos.cofres.resultado.amigos.rotulo" : "minijuegos.cofres.resultado.mapa.rotulo"} onClick={onAbandon} />
      </>}>
      <p className="juntos">{t("minijuegos.cofres.salir.juntos.juntos")}</p>
    </Ventana>}
  </>;
}
