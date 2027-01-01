/** BOCETO (#825), de usar y tirar: una pantalla de la isla final, con el motor de la partida. */
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { GameCanvas } from "../../src/game/partida/GameCanvas";
import { HudEsquinas } from "../../src/game/interfaz/HudEsquinas";
import { useEfectos } from "../../src/game/comun/useSonidoJuego";
import { islaFinal } from "../../src/game/niveles/islaFinal";
import type { GameSnapshot, Level } from "../../src/game/comun/types";
import "../../src/styles.css";
import "../../src/interfaz.css";
import "./boceto.css";

const VACIO: GameSnapshot = { apples: 0, stickers: [], power: "normal", checkpoint: 0, paused: false };
// Para mirar un sitio: ?x=4000&y=480.
const q = new URLSearchParams(location.search);
const nivel: Level = { ...islaFinal, title: "LA ISLA FINAL", ...(q.get("x") ? { start: { x: Number(q.get("x")), y: Number(q.get("y")) || 480 } } : {}) };
const nada = () => undefined;

function Boceto() {
  const [vez, setVez] = useState(0);
  const [menu, setMenu] = useState<"inicio" | "pausa" | "fin" | null>(q.get("x") ? null : "inicio");
  const [foto, setFoto] = useState(VACIO);
  const [vidas, setVidas] = useState(3);
  const sonar = useEfectos({ muted: false, effectsVolume: .5 });
  const empezar = () => { setVez((v) => v + 1); setFoto(VACIO); setVidas(3); setMenu(null); };
  return <main className="app-shell isla-final touch-controls-always">
    <section className="play-screen">
      <GameCanvas key={vez} level={nivel} traje="peto" running={!menu} reduceMotion={false} playSound={sonar}
        hud={<HudEsquinas lives={vidas} maxLives={3} latidoVidas={0} snapshot={foto} starActive={false} displayedLevel={nivel} mostrarPausa onPausa={() => setMenu((m) => m ? null : "pausa")} />}
        onLoseLife={() => setVidas((v) => Math.max(1, v - 1))} onSnapshot={setFoto} onComplete={(s) => { setFoto(s); setMenu("fin"); }}
        onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada} />
      {menu && <div className="aviso"><p>{menu === "fin" ? "¡BIEN!" : menu === "pausa" ? "PAUSA" : "LA ISLA FINAL"}</p>
        {menu === "fin" && <p className="cuenta">{foto.apples} MANZANAS</p>}
        {menu === "inicio" && <p className="cuenta">TOCA UNA CARA Y CAMBIA DE ANIMAL</p>}
        {menu === "pausa" && <button className="boton" onClick={() => setMenu(null)}>SEGUIR</button>}
        <button className="boton" onClick={empezar}>{menu === "inicio" ? "JUGAR" : "OTRA VEZ"}</button></div>}
    </section>
    <p className="ayuda">Flechas para moverse, espacio para saltar y X para roer o soplar. Del 1 al 4, o tocando las caras, se cambia de animal.</p>
  </main>;
}
createRoot(document.getElementById("root")!).render(<Boceto />);
