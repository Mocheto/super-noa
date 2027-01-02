/** BOCETO (#894), de usar y tirar: las pantallas nuevas de la isla de la abeja, con el motor de la partida. */
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { GameCanvas } from "../../src/game/partida/GameCanvas";
import { HudEsquinas } from "../../src/game/interfaz/HudEsquinas";
import { useEfectos } from "../../src/game/comun/useSonidoJuego";
import { jardinDeNoche, laMiel, mezclarColores } from "../../src/game/niveles/islaAbejaMas";
import type { GameSnapshot, Level } from "../../src/game/comun/types";
import "../../src/styles.css";
import "../../src/interfaz.css";
import "./boceto.css";

const VACIO: GameSnapshot = { apples: 0, stickers: [], power: "normal", checkpoint: 0, paused: false };
const q = new URLSearchParams(location.search);
const PANTALLAS = [
  { base: laMiel, nombre: "LA MIEL QUE PEGA", dice: "Salta a la miel y te quedas pegada. Hacia la pared, subes. Con el salto, te sueltas." },
  { base: mezclarColores, nombre: "MEZCLAR COLORES", dice: "Lleva dos pólenes distintos al cuenco morado y saldrá un color nuevo. Encima de cada capullo está su receta." },
  { base: jardinDeNoche, nombre: "EL JARDIN DE NOCHE", dice: "Busca luciérnagas: te siguen y alumbran. Con bastantes, las flores de luz se encienden y sacan escalones." },
].map((p) => ({ ...p, nivel: { ...p.base, ...(q.get("x") ? { start: { x: Number(q.get("x")), y: Number(q.get("y")) || 380 } } : {}), title: p.nombre, subtitle: "" } as Level }));
const nada = () => undefined;

function Boceto() {
  const directa = q.get("p");
  const [cual, setCual] = useState<number | null>(directa === null ? null : Number(directa));
  const [lee, setLee] = useState(false);
  const [foto, setFoto] = useState(VACIO);
  const [vidas, setVidas] = useState(3);
  const [pausa, setPausa] = useState(false);
  const [fin, setFin] = useState(false);
  const [vez, setVez] = useState(0);
  const sonar = useEfectos({ muted: false, effectsVolume: .5 });
  const ir = (n: number, leer = true) => { setCual(n); setLee(leer); setFoto(VACIO); setVidas(3); setFin(false); setPausa(false); setVez((v) => v + 1); };
  const puesto = cual ?? 0, { nivel, nombre, dice } = PANTALLAS[puesto], menu = cual === null || pausa || fin || lee;
  return <main className={"app-shell abeja"}>
    <section className="play-screen">
      <GameCanvas key={vez} level={nivel} traje="peto" running={!menu} reduceMotion={false} playSound={sonar}
        hud={<HudEsquinas lives={vidas} maxLives={3} latidoVidas={0} snapshot={foto} starActive={false} displayedLevel={nivel} mostrarPausa onPausa={() => setPausa((p) => !p)} />}
        onLoseLife={() => setVidas((v) => Math.max(1, v - 1))} onSnapshot={setFoto} onComplete={(s) => { setFoto(s); setFin(true); }}
        onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada} />
      {lee ? <div className="aviso"><p>{nombre}</p><p className="cuenta">{dice}</p><button className="boton" onClick={() => setLee(false)}>EMPEZAR</button></div>
        : menu && <div className="aviso"><p>{fin ? "¡BIEN!" : pausa ? "PAUSA" : "ISLA DE LA ABEJA"}</p>
          {fin && <p className="cuenta">{foto.apples} {"GOTAS DE MIEL"}</p>}
          {pausa && <button className="boton" onClick={() => setPausa(false)}>SEGUIR</button>}
          {PANTALLAS.map((p, n) => <button key={p.nombre} className="boton" onClick={() => ir(n)}>{p.nombre}</button>)}</div>}
    </section>
    <p className="ayuda">{dice} Flechas para moverse, espacio para saltar (dos veces, más alto; mantenido, planea).</p>
  </main>;
}
createRoot(document.getElementById("root")!).render(<Boceto />);
