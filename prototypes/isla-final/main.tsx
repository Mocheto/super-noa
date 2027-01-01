/** BOCETO (#825), de usar y tirar: las cinco pantallas de la isla final y su guardiana, la tortuga, con el motor de la partida. */
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { GameCanvas } from "../../src/game/partida/GameCanvas";
import { HudEsquinas } from "../../src/game/interfaz/HudEsquinas";
import { useEfectos } from "../../src/game/comun/useSonidoJuego";
import { islaFinalLevels } from "../../src/game/niveles/islaFinal";
import { avanzarTortuga, crearTortuga, despierta, FORMA_DE, guia, playaDeLaTortuga } from "../../src/game/duelos/tortuga";
import { drawAvisosTortuga, drawTortuga } from "../../src/game/duelos/tortugaPintura";
import type { DueloEnPartida } from "../../src/game/partida/dueloEnPartida";
import type { GameSnapshot, Level } from "../../src/game/comun/types";
import "../../src/styles.css";
import "../../src/interfaz.css";
import "./boceto.css";

const VACIO: GameSnapshot = { apples: 0, stickers: [], power: "normal", checkpoint: 0, paused: false };
// Para mirar un sitio: ?n=3&x=4000&y=480.
const q = new URLSearchParams(location.search);
const NOMBRES = ["LOS CUATRO", "LA TORRE", "EL RELEVO", "EN EL AIRE", "LA GRAN VUELTA", "LA TORTUGA"];
const inicial = Math.max(0, Math.min(5, Number(q.get("n") ?? 1) - 1));
const niveles: Level[] = [...islaFinalLevels, playaDeLaTortuga as Level].map((nivel, i) => ({ ...nivel, title: NOMBRES[i], ...(i === inicial && q.get("x") ? { start: { x: Number(q.get("x")), y: Number(q.get("y")) || 480 } } : {}) }));
const nada = () => undefined;

function Boceto() {
  const [vez, setVez] = useState(0);
  const [cual, setCual] = useState(inicial);
  const nivel = niveles[cual];
  const [menu, setMenu] = useState<"inicio" | "pausa" | "fin" | null>(q.get("x") ? null : "inicio");
  const [foto, setFoto] = useState(VACIO);
  const [vidas, setVidas] = useState(3);
  const sonar = useEfectos({ muted: false, effectsVolume: .5 });
  const montar = (practica: boolean): DueloEnPartida => {
    const tortuga = crearTortuga(practica);
    // Para mirar una ronda: ?n=6&ronda=6.
    if (q.get("ronda")) { tortuga.ronda = Number(q.get("ronda")) - 2; tortuga.fase = "calma"; }
    return {
      avanzar: (mundo) => {
        for (const suceso of avanzarTortuga(tortuga, mundo)) {
          if (suceso === "sale") sonar("countdown");
          if (suceso === "nuca") sonar("block");
          if (suceso === "despierta") sonar("snort");
          if (suceso === "quita") { sonar("checkpoint"); mundo.lanzar(mundo.player.x + 21, mundo.player.y); }
          if (suceso === "gana") { sonar("goal"); setMenu("fin"); }
        }
      },
      empujon: () => sonar("hurt"),
      dibujar: (c, vista, t) => drawTortuga(c, tortuga, vista, t, false),
      rotular: (c, vista, t) => drawAvisosTortuga(c, tortuga, vista, t, false),
      pide: () => { const toca = guia(tortuga); return toca && (!despierta(tortuga) || tortuga.espera > 9) ? FORMA_DE[toca.tipo] : null; },
    };
  };
  const [duelo, setDuelo] = useState(() => montar(false));
  const empezar = (i: number, practica = false) => { setDuelo(montar(practica)); setCual(i); setVez((v) => v + 1); setFoto(VACIO); setVidas(3); setMenu(null); };
  return <main className="app-shell isla-final touch-controls-always">
    <section className="play-screen">
      <GameCanvas key={`${cual}-${vez}`} level={nivel} duelo={cual === 5 ? duelo : undefined} traje="peto" running={!menu} reduceMotion={false} playSound={sonar}
        hud={<HudEsquinas lives={vidas} maxLives={3} latidoVidas={0} snapshot={foto} starActive={false} displayedLevel={nivel} mostrarPausa onPausa={() => setMenu((m) => m ? null : "pausa")} />}
        onLoseLife={() => cual < 5 && setVidas((v) => Math.max(1, v - 1))} onSnapshot={setFoto} onComplete={(s) => { setFoto(s); setMenu("fin"); }}
        onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada} />
      {menu && <div className="aviso"><p>{menu === "fin" ? "¡BIEN!" : menu === "pausa" ? "PAUSA" : "LA ISLA FINAL"}</p>
        {menu === "fin" && <p className="cuenta">{cual === 5 ? "¡LA ISLA ERA UNA TORTUGA!" : `${foto.apples} MANZANAS`}</p>}
        {menu === "inicio" && <p className="cuenta">TOCA UNA CARA Y CAMBIA DE ANIMAL</p>}
        {menu === "pausa" && <button className="boton" onClick={() => setMenu(null)}>SEGUIR</button>}
        {menu === "fin" && cual < 5 && <button className="boton" onClick={() => empezar(cual + 1)}>SIGUIENTE</button>}
        <div className="pantallas">{NOMBRES.map((nombre, i) => <button key={nombre} className={`boton${i === cual && menu !== "inicio" ? " is-esta" : ""}`} onClick={() => empezar(i)}>{i + 1}. {nombre}</button>)}
          <button className="boton" onClick={() => empezar(5, true)}>PRACTICAR CON LA TORTUGA</button></div></div>}
    </section>
    <p className="ayuda">Flechas para moverse, espacio para saltar y X para roer o soplar. Del 1 al 4, o tocando las caras, se cambia de animal.</p>
  </main>;
}
createRoot(document.getElementById("root")!).render(<Boceto />);
