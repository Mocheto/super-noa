/** BOCETOS (#852 y #853), de usar y tirar: las pantallas nuevas de las islas, con el motor de la partida. */
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { GameCanvas } from "../../src/game/partida/GameCanvas";
import { HudEsquinas } from "../../src/game/interfaz/HudEsquinas";
import { useEfectos } from "../../src/game/comun/useSonidoJuego";
import { gatoDormilon, quesosQueCaen, ratoneras } from "../../src/game/niveles/islaRatoncitaMas";
import { elTobogan, laBallena, pinguinitos } from "../../src/game/niveles/islaPinguinaMas";
import type { GameSnapshot, Level } from "../../src/game/comun/types";
import "../../src/styles.css";
import "../../src/interfaz.css";
import "./boceto.css";

declare const __ISLA__: "ratoncita" | "pinguina";
const VACIO: GameSnapshot = { apples: 0, stickers: [], power: "normal", checkpoint: 0, paused: false };
const TODAS = {
  ratoncita: [
    { base: quesosQueCaen, nombre: "QUESOS QUE CAEN", dice: "Roe el queso de abajo y el de encima caerá. Si te quedas sin quesos, toca la campana y vuelven." },
    { base: gatoDormilon, nombre: "EL GATO DORMILON", dice: "Corre mientras ronca. Cuando abra un ojo, métete debajo de una mesita. Los cascabeles lo despiertan: sáltalos." },
    { base: ratoneras, nombre: "LAS RATONERAS", dice: "Entra por una ratonera (flecha arriba o el botón ENTRA) y saldrás por la del mismo dibujo. Busca las tres llaves." },
  ],
  pinguina: [
    { base: elTobogan, nombre: "EL TOBOGAN", dice: "Baja de tripa y salta para coger los pescaditos." },
    { base: pinguinitos, nombre: "PINGUINITOS PERDIDOS", dice: "Toca a cada pingüinito para que te siga y llévalos al nido. La flecha te dice dónde queda uno." },
    { base: laBallena, nombre: "LA BALLENA AMIGA", dice: "Súbete a la ballena: las flechas la llevan, y al saltar su chorro te sube muy alto." },
  ],
};
const q = new URLSearchParams(location.search), isla = (q.get("isla") as typeof __ISLA__) ?? __ISLA__;
const PANTALLAS = TODAS[isla].map((p) => ({ ...p, nivel: { ...p.base, ...(q.get("x") ? { start: { x: Number(q.get("x")), y: Number(q.get("y")) || 380 } } : {}), title: p.nombre, subtitle: "" } as Level }));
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
  return <main className={`app-shell ${isla}`}>
    <section className="play-screen">
      <GameCanvas key={vez} level={nivel} traje="peto" running={!menu} reduceMotion={false} playSound={sonar}
        hud={<HudEsquinas lives={vidas} maxLives={3} latidoVidas={0} snapshot={foto} starActive={false} displayedLevel={nivel} mostrarPausa onPausa={() => setPausa((p) => !p)} />}
        onLoseLife={() => setVidas((v) => Math.max(1, v - 1))} onSnapshot={setFoto} onComplete={(s) => { setFoto(s); setFin(true); }}
        onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada} />
      {lee ? <div className="aviso"><p>{nombre}</p><p className="cuenta">{dice}</p><button className="boton" onClick={() => setLee(false)}>EMPEZAR</button></div>
        : menu && <div className="aviso"><p>{fin ? "¡BIEN!" : pausa ? "PAUSA" : isla === "ratoncita" ? "ISLA DE LA RATONCITA" : "ISLA DE LA PINGUINA"}</p>
          {fin && <p className="cuenta">{foto.apples} {isla === "ratoncita" ? "QUESOS" : "PESCADITOS"}</p>}
          {pausa && <button className="boton" onClick={() => setPausa(false)}>SEGUIR</button>}
          {PANTALLAS.map((p, n) => <button key={p.nombre} className="boton" onClick={() => ir(n)}>{p.nombre}</button>)}</div>}
    </section>
    <p className="ayuda">{dice} Flechas para moverse, espacio para saltar{isla === "ratoncita" ? " (dos veces, más alto) y X para roer" : ""}.</p>
  </main>;
}
createRoot(document.getElementById("root")!).render(<Boceto />);
