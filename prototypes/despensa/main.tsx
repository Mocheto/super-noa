/** BOCETO (#783), de usar y tirar: la primera pantalla de la isla de la ratoncita, con el motor de la partida. */
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { GameCanvas } from "../../src/game/partida/GameCanvas";
import { HudEsquinas } from "../../src/game/interfaz/HudEsquinas";
import { useEfectos } from "../../src/game/comun/useSonidoJuego";
import { alacena } from "../../src/game/niveles/despensa";
import { reinaRata } from "../../src/game/niveles/reinaRata";
import type { GameSnapshot } from "../../src/game/comun/types";
import "../../src/styles.css";
import "../../src/interfaz.css";
import "./boceto.css";

const VACIO: GameSnapshot = { apples: 0, stickers: [], power: "normal", checkpoint: 0, paused: false };
// Para probar un tramo: ?x=2620 empieza ahí.
const desde = Number(new URLSearchParams(location.search).get("x"));
if (desde) alacena.start.x = desde;
const PANTALLAS = [{ nivel: alacena, nombre: "LA ALACENA" }, { nivel: reinaRata, nombre: "LA RATA REINA" }];
const nada = () => undefined;

function Boceto() {
  const [foto, setFoto] = useState(VACIO);
  const [vidas, setVidas] = useState(3);
  const [pausa, setPausa] = useState(false);
  // Al abrir se elige qué probar; `?x` y `?reina` entran directos.
  const [elige, setElige] = useState(!location.search);
  const [fin, setFin] = useState(false);
  const [cual, setCual] = useState(new URLSearchParams(location.search).has("reina") ? 1 : 0);
  const [vez, setVez] = useState(0);
  const { nivel } = PANTALLAS[cual];
  const sonar = useEfectos({ muted: false, effectsVolume: .5 });
  const otra = () => { setFoto(VACIO); setVidas(3); setFin(false); setPausa(false); setVez((n) => n + 1); };
  const ir = (n: number) => { setCual(n); setElige(false); otra(); };
  return <main className="app-shell despensa">
    <section className="play-screen">
      <GameCanvas key={vez} level={nivel} traje="peto" running={!pausa && !fin && !elige} reduceMotion={false} playSound={sonar}
        hud={<HudEsquinas lives={vidas} maxLives={3} latidoVidas={0} snapshot={foto} starActive={false} displayedLevel={nivel} mostrarPausa onPausa={() => setPausa((p) => !p)} />}
        onLoseLife={() => setVidas((v) => Math.max(1, v - 1))} onSnapshot={setFoto} onComplete={(s) => { setFoto(s); setFin(true); }}
        onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada} />
      {elige && <div className="aviso"><p>¿QUÉ PROBAMOS?</p>{PANTALLAS.map(({ nombre }, n) => <button key={nombre} className="boton" onClick={() => ir(n)}>{nombre}</button>)}</div>}
      {(pausa || fin) && <div className="aviso"><p>{fin ? cual ? "¡TE PILLÉ!" : "¡BIEN!" : "PAUSA"}</p>
        {fin && cual === 0 && <p className="cuenta">{foto.apples} QUESOS · {foto.stickers.length} PEGATINA</p>}
        {pausa && <button className="boton" onClick={() => setPausa(false)}>SEGUIR</button>}
        <button className="boton" onClick={otra}>OTRA VEZ</button>
        <button className="boton" onClick={() => ir(1 - cual)}>{PANTALLAS[1 - cual].nombre}</button></div>}
    </section>
    <p className="ayuda">{cual ? "Roe el trozo de queso donde está la Rata Reina, cinco veces. Por las cucharas de los lados se sube. El queso vuelve a crecer. " : "Cuando venga el erizo, métete en un hueco. "}Flechas para andar, espacio para saltar (dos veces, más alto) y X para roer. Parada, X roe el suelo; saltando, el techo.</p>
  </main>;
}
createRoot(document.getElementById("root")!).render(<Boceto />);
