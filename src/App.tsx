import { lazy, Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState, type ComponentProps } from "react";
import { CAT_PARTY_LEVEL_ID } from "./game/minijuegos/catPartyNivel";
import { vigilarAudio } from "./game/comun/audio";
import { Dialog } from "./game/interfaz/Dialog";
import { bossCatalog } from "./game/duelos/bosses";
import { GameAssetIcon } from "./game/interfaz/GameAssetIcon";
import { PixelIcon } from "./game/interfaz/PixelIcon";
import { MUNDO_DE_ISLA, nivelesCampana as levels, nivelesIslas, type NivelResumen } from "./game/niveles/nivelesIndice";
import { campaignLevels, levelIndex, nextLevelIndex } from "./game/niveles/routes";
import { testScreens } from "./game/niveles/testScreens";

/** Solo en desarrollo: `?prueba=salas` abre una pantalla de prueba de los motores de formato y `?prueba=12-2`, una
 * pantalla de la campaña, para revisarlas sin recorrer el mapa. */
const devTestName = import.meta.env.DEV ? new URLSearchParams(window.location.search).get("prueba") ?? "" : "";
/** En desarrollo, `?prueba=<pantalla>&duelo` abre directamente el duelo del guardián de esa pantalla, `?prueba=fiesta` la fiesta de los gatitos y `?prueba=casa` la casa de los gatitos (con `&paletas`, las paletas de sus gatitos, y con `&gatitos=6`, con los gatitos de los mundos 1 a 6). */
/** En desarrollo, `?prueba=vuelo` y `?prueba=nido` abren directamente los duelos de memoria de Aurora Celeste y de la Reina Tricera. */
const devMemoria = devTestName === "vuelo" ? "aurora-celeste" : devTestName === "nido" ? "triceratops-queen" : devTestName === "fruta" ? "bramble-king" : devTestName === "cofres" ? "shark-captain" : devTestName === "tiovivo" ? "vampire-count" : devTestName === "puente" ? "great-wolf" : devTestName === "nieve" ? "polar-bear" : devTestName === "rueda" ? "rainbow-queen" : devTestName === "lava" ? "ruby-dragon" : devTestName === "ruta" ? "sky-captain" : null;
const devDuel = import.meta.env.DEV && (new URLSearchParams(window.location.search).has("duelo") || devMemoria !== null);
const devTestLevel = devMemoria ? levels.find((level) => level.boss === devMemoria)
  : devTestName ? testScreens[devTestName] ?? [...levels, ...detourLevels, ...restStopLevels, ...nivelesIslas].find((level) => level.id === devTestName) : undefined;
import { stickerCatalog } from "./game/progreso/stickers";
import { useMandoEnMenus, usePausaAutomatica } from "./game/interfaz/usePausaAutomatica";
import { musicaDePantalla } from "./game/interfaz/musicaDePantalla";
import { useEfectos, useMusicaDeFondo } from "./game/comun/useSonidoJuego";
import { lifetimeApples } from "./game/progreso/progress";
import { worldCatalog } from "./game/mapa/worldMapData";
import { useTablon } from "./game/progreso/useTablon";
import type { GameSnapshot, Level } from "./game/comun/types";
import { detourLevel, detourLevels } from "./game/niveles/detours";
import { restStopFor, restStopIndex, restStopResumenes as restStopLevels, restStopUnlocked } from "./game/niveles/restStops";
import { hayIslaAbierta, pantallaDeIslaAbierta, siguienteDeIsla } from "./game/niveles/islas";
import { funciones } from "./game/comun/funciones";
import { trajePuesto } from "./game/progreso/trajes";
import { casaAbierta, conMundosCompletos, llegadasPorVer, mundoCompleto } from "./game/casa/casaRescate";
import { completarPantalla, ganarRegaloDePantalla } from "./game/progreso/progressAcciones";
import { pantallaConCaldero } from "./game/progreso/calderos";
import { encargoDeHoy, sitioDelEncargo } from "./game/progreso/encargos";
import { regaloEsperando } from "./game/progreso/regalos";
import "./game/casa/regaloArte";
import { t } from "./textos";
import { Boton, BotonControl, Pictograma, Texto } from "./textos/Texto";
import { Medalla, Ventana } from "./game/interfaz/Ventana";
import { Avisos } from "./game/interfaz/Avisos";
import { HudEsquinas } from "./game/interfaz/HudEsquinas";
import { PantallaInicio } from "./game/interfaz/PantallaInicio";
import { DueloDelGuardian } from "./game/duelos/DueloDelGuardian";
import { VentanaAjustes } from "./game/interfaz/VentanaAjustes";
import type { Progress } from "./game/progreso/progress";
import { useAjustes } from "./game/interfaz/useAjustes";
import { useProgreso } from "./game/progreso/useProgreso";
import { conReloj, partidaInicial, pasoDePartida, VIDAS, type AccionPartida } from "./game/partida/partidaEstado";
import { useVentanas } from "./game/interfaz/useVentanas";
import { precargarAlbum, VentanaAlbum } from "./game/interfaz/VentanaAlbum";
import { VentanaTablon } from "./game/interfaz/VentanaTablon";
const AvionetaGame = lazy(() => import("./game/minijuegos/AvionetaGame").then((module) => ({ default: module.AvionetaGame })));

const WorldMap = lazy(() => import("./game/mapa/WorldMap").then((module) => ({ default: module.WorldMap })));
// La partida recibe el resumen de la pantalla y busca su geometría completa en un bloque que se carga con ella.
const GameCanvas = lazy(() => Promise.all([import("./game/partida/GameCanvas"), import("./game/niveles/nivelCompleto")]).then(([juego, niveles]) => ({
  default: function GameCanvasConNivel({ level, ...props }: Omit<ComponentProps<typeof juego.GameCanvas>, "level"> & { level: NivelResumen | Level }) {
    return <juego.GameCanvas {...props} level={niveles.nivelCompleto(level)} />;
  },
})));
// Las pantallas del Taller de las Pociones no las juega el lienzo de la campaña, sino el de sus salas.
const TallerGame = lazy(() => Promise.all([import("./game/taller/TallerGame"), import("./game/taller/tallerNiveles")]).then(([juego, { tallerLevels }]) => ({
  default: function TallerGameConNivel({ level, ...props }: Omit<ComponentProps<typeof juego.TallerGame>, "level"> & { level: NivelResumen | Level }) {
    const completa = tallerLevels.find(({ id }) => id === level.id);
    return completa ? <juego.TallerGame {...props} level={completa} /> : null;
  },
})));
// Las de «El suelo es lava» se ven desde arriba y tienen su propio lienzo.
const SueloLavaGame = lazy(() => Promise.all([import("./game/suelo/SueloLavaGame"), import("./game/suelo/sueloNiveles")]).then(([juego, { sueloLevels }]) => ({
  default: function SueloLavaGameConNivel({ level, ...props }: Omit<ComponentProps<typeof juego.SueloLavaGame>, "level"> & { level: NivelResumen | Level }) {
    const completa = sueloLevels.find(({ id }) => id === level.id);
    return completa ? <juego.SueloLavaGame {...props} level={completa} /> : null;
  },
})));
const MapaIslas = lazy(() => import("./game/mapa/MapaIslas").then((module) => ({ default: module.MapaIslas })));
const CasaGatitos = lazy(() => import("./game/casa/CasaGatitos").then((module) => ({ default: module.CasaGatitos })));
const PruebaPaletas = lazy(() => import("./game/casa/PruebaPaletas").then((module) => ({ default: module.PruebaPaletas })));
/** En desarrollo, `?prueba=casa&paletas` enseña los gatitos de la casa con su paleta, en vez de la casa. */
const devPaletas = import.meta.env.DEV && new URLSearchParams(window.location.search).has("paletas");
/** En desarrollo, `?prueba=casa&gatitos=6` abre la casa como si los mundos 1 a 6 estuvieran completos (y la casa lo guarda). */
const devGatitos = import.meta.env.DEV ? Number(new URLSearchParams(window.location.search).get("gatitos")) || (new URLSearchParams(window.location.search).has("bosque") ? 12 : 0) : 0;
const VentanaEncargoHallado = lazy(() => import("./game/partida/VentanaEncargoHallado").then((module) => ({ default: module.VentanaEncargoHallado })));
const CatParty = lazy(() => import("./game/minijuegos/CatPartyGame").then((module) => ({ default: module.CatParty })));

type Completar = Extract<AccionPartida, { tipo: "completar" }>;
// Los índices del guardado conservan las 18 pantallas originales y continúan con las nuevas aventuras.
/** Dónde empiezan las pantallas de las islas en la lista de la partida. */
const primeraIsla = levels.length + detourLevels.length + restStopLevels.length;
const campaignLevelCount = campaignLevels.length;
const bossLevels = [...levels.map((level, index) => ({ level, index })), ...(funciones.islas ? nivelesIslas.map((level, n) => ({ level, index: primeraIsla + n })) : [])]
  .flatMap(({ level, index }) => level.boss ? [{ level, index, boss: bossCatalog[level.boss] }] : []);
vigilarAudio();

export default function App() {
  const [partida, mandar] = useReducer(pasoDePartida, devTestLevel ? (devDuel && devTestLevel.boss ? "boss" : "game") : devTestName === "fiesta" ? "cat-party" : devTestName === "casa" ? "casa" : "home", partidaInicial);
  const { pantalla: screen, nivel: activeIndex, intento: levelRun, vidas: lives, pausa: paused, marcador: snapshot, revancha: bossReplay, desvio: activeDetour } = partida;
  const irA = (a: Extract<AccionPartida, { tipo: "ir" }>["a"]) => mandar({ tipo: "ir", a });
  const setPaused = useCallback((valor: boolean | ((antes: boolean) => boolean)) => mandar({ tipo: "pausa", valor }), []);
  const screenRef = useRef(screen);
  const { progress, progressRef, saveError, avisoGuardado, casaVersion, acciones } = useProgreso(screenRef);
  // Menú para adultos del mapa (issue 333): ajustes, tablón, borrar progreso, lista, zoom y ayuda.
  const [menuMapa, setMenuMapa] = useState(false);
  // Cada vida perdida hace caer su corazón del chip de vidas, que tiembla (issue 338): la clave nueva reinicia la animación.
  const [latidoVidas, setLatidoVidas] = useState(0);
  const vidasAntes = useRef(lives);
  useEffect(() => {
    const perdida = lives < vidasAntes.current;
    vidasAntes.current = lives;
    if (!perdida) return;
    setLatidoVidas((latido) => latido + 1);
    // Después de la caída se quita la marca, para que un HUD nuevo (otra pantalla) no la repita al aparecer.
    const fin = window.setTimeout(() => setLatidoVidas(0), 650);
    return () => window.clearTimeout(fin);
  }, [lives]);
  const ventanas = useVentanas();
  const { abrir, cerrar, abrirColeccion: openCollection } = ventanas;
  const tablon = useTablon({ progress, progressRef, pantalla: screen, algunaVentana: ventanas.algunaAbierta, abrir, cerrar });
  // Avisos para adultos que ya se han ido (solos o al tocarlos); uno nuevo, con otro texto, vuelve a salir.
  const [avisosCerrados, setAvisosCerrados] = useState<ReadonlySet<string>>(() => new Set());
  const cerrarAviso = useCallback((id: string) => setAvisosCerrados((cerrados) => new Set(cerrados).add(id)), []);
  const { muted, musicVolume, effectsVolume, reduceMotion, reduceMotionAjuste, touchControls, alternarSonido, ajustarVolumen, setReduceMotion, setTouchControls } = useAjustes();
  const starActive = screen === "game" && (snapshot.starSeconds ?? 0) > 0;
  const secretTransitionRef = useRef({ target: -1, remaining: 1800 });
  const playScreenRef = useRef<HTMLElement | null>(null);
  const activeLevel = devTestLevel ?? levels[activeIndex] ?? detourLevels[activeIndex - levels.length] ?? restStopLevels[activeIndex - levels.length - detourLevels.length] ?? nivelesIslas[activeIndex - primeraIsla];
  const traje = trajePuesto(progress.traje, funciones.trajes);
  const forestComplete = Boolean(progress.levelStats[CAT_PARTY_LEVEL_ID]?.completed);
  const displayedLevel = activeDetour ? detourLevel(activeDetour) : activeLevel;
  // Lo que ha perdido un amigo en esta pantalla, y la ventana de haberlo encontrado, un poco después de cogerlo.
  const [encargoHallado, setEncargoHallado] = useState<string | null>(null);
  const [abrirRecuerdos, setAbrirRecuerdos] = useState(false);
  const esperaHallado = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(esperaHallado.current), [levelRun, screen]);
  const encargoDeAhora = funciones.encargos ? encargoDeHoy(progress.encargos, progress.levelStats, new Date()) : null;
  const encargoAqui = encargoDeAhora?.pantalla === activeLevel.id ? { id: encargoDeAhora.id, ...sitioDelEncargo(encargoDeAhora, progress.encargos) } : null;
  const enseñaHallado = encargoHallado !== null && screen === "game" && !paused;
  const handleEncargo = useCallback((id: string) => {
    acciones.encontrarEncargo(id);
    esperaHallado.current = window.setTimeout(() => setEncargoHallado(id), 700);
  }, [acciones]);
  const playSound = useEfectos({ muted, effectsVolume });
  const audioMessage = useMusicaDeFondo(musicaDePantalla(screen, activeLevel, { shopActive: partida.enTienda, paused, muted, musicVolume, starActive }));

  useEffect(() => { screenRef.current = screen; }, [screen]);
  // En el mapa, cuando el navegador está libre, se descargan la pestaña Amigos y las fotos para que el álbum no espere.
  useEffect(() => {
    if (screen !== "map") return;
    const precargar = precargarAlbum;
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(precargar, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(precargar, 1500);
    return () => window.clearTimeout(id);
  }, [screen]);

  usePausaAutomatica(screen, conReloj(screen), setPaused);
  useMandoEnMenus(!((screen === "game" || screen === "boss") && !paused && !enseñaHallado && !ventanas.ajustes && !ventanas.ayuda && !ventanas.creditos && !ventanas.album), screen, ajustarVolumen);

  useEffect(() => {
    if (screen !== "secret-transition" || paused) return;
    const transition = secretTransitionRef.current;
    const started = performance.now();
    const timeout = window.setTimeout(() => {
      mandar({ tipo: "empezar", nivel: transition.target });
    }, transition.remaining);
    return () => {
      window.clearTimeout(timeout);
      transition.remaining = Math.max(0, transition.remaining - (performance.now() - started));
    };
  }, [paused, screen]);

  const totalApples = lifetimeApples(progress);
  const albumStickers = stickerCatalog.filter((sticker) => (sticker.world !== 7 || progress.secretUnlocked) && (sticker.world !== 8 || progress.waterUnlocked));
  const knownBosses = bossLevels.filter(({ level }) => progress.levelStats[level.id]?.completed).length;
  const completedLevels = campaignLevels.filter((level) => progress.levelStats[level.id]?.completed).length;
  const worldProgress = useMemo(() => Object.fromEntries(worldCatalog.map((world) => {
    const worldLevels = levels.filter((level) => level.world === world.id);
    const complete = worldLevels.filter((level) => progress.levelStats[level.id]?.completed).length;
    const stickers = stickerCatalog.filter((sticker) => sticker.world === world.id && progress.stickers.includes(sticker.id)).length;
    const flawless = worldLevels.filter((level) => progress.levelStats[level.id]?.flawless).length;
    const bossLevel = worldLevels.find((level) => level.boss);
    const bossFriend = bossLevel ? Boolean(progress.levelStats[bossLevel.id]?.completed) : false;
    const remembered = mundoCompleto(progress.levelStats, world.id);
    return [world.id, { complete, total: worldLevels.length, stickers, stickerTotal: stickerCatalog.filter((sticker) => sticker.world === world.id).length, flawless, bossFriend, remembered }];
  })), [progress.levelStats, progress.stickers]);

  const isLevelUnlocked = (index: number) => {
    const level = levels[index] ?? detourLevels[index - levels.length] ?? restStopLevels[index - levels.length - detourLevels.length] ?? nivelesIslas[index - primeraIsla];
    if (!level) return false;
    if (level.isla) return funciones.islas && pantallaDeIslaAbierta(level.id, progress.levelStats);
    if (level.detour) return progress.detours?.[level.detour]?.discovered === true;
    if (level.restStop) return funciones.paseos && restStopUnlocked(level.restStop, progress.levelStats);
    if (level.world === 7) return progress.secretUnlocked;
    if (level.world === 8) return progress.waterUnlocked && (!level.route?.required || Boolean(progress.levelStats[level.route.required]?.completed));
    return campaignLevels.findIndex((entry) => entry.id === level.id) <= progress.unlocked;
  };

  const replayBoss = (index: number) => {
    const level = bossLevels.find((jefe) => jefe.index === index)?.level;
    if (!level || !progress.levelStats[level.id]?.completed) return;
    cerrar("album");
    mandar({ tipo: "revancha", nivel: index });
  };

  const finishBossReplay = (challengeCompleted = false) => {
    if (challengeCompleted && activeLevel.boss) acciones.retoDeJefe(activeLevel.boss);
    openCollection("bosses");
    mandar({ tipo: "fin-revancha" });
  };

  const beginLevel = (index: number) => {
    if (isLevelUnlocked(index)) mandar({ tipo: "empezar", nivel: index });
  };

  const handleLoseLife = useCallback(() => mandar({ tipo: "perder-vida" }), []);

  const handleSnapshot = useCallback((next: GameSnapshot) => {
    mandar({ tipo: "marcador", marcador: next });
    if (next.stickers.length === 0) return;
    acciones.pegatinas(next.stickers);
  }, [acciones]);

  const handleAppleCollected = acciones.manzanas;
  const handleShopActive = useCallback((activa: boolean) => mandar({ tipo: "tienda", activa }), []);
  const handleDetourActive = useCallback((desvio: typeof activeDetour) => mandar({ tipo: "desvio", desvio }), []);
  const handleShopVisit = acciones.visitarTienda;
  const handleShopWin = acciones.ganarTienda;
  const handleDetourVisit = acciones.visitarDesvio;
  const handleFriendGreeted = acciones.saludar;
  const handleDetourComplete = acciones.completarDesvio;
  const handleDetourReveal = acciones.revelarDesvios;

  const handleComplete = useCallback((challengeCompleted = false, finalSnapshot = snapshot) => {
    const terminar = (a: Completar["a"], extras: Pick<Completar, "invitacionFiesta" | "regaloNuevo"> = {}) => mandar({ tipo: "completar", marcador: finalSnapshot, a, ...extras });
    if (activeLevel.detour) {
      acciones.completarDesvio(activeLevel.detour);
      terminar("map");
      return;
    }
    if (activeLevel.restStop) {
      acciones.visitarPaseo(activeLevel.restStop);
      terminar("map");
      return;
    }
    const como = { sinCaer: lives === VIDAS, reto: challengeCompleted, transformada: funciones.transformaciones && pantallaConCaldero(activeLevel.id) };
    acciones.completarPantalla(activeLevel, finalSnapshot, como);
    let regaloNuevo = false;
    if (funciones.regalos) {
      const ahora = new Date();
      const despues = completarPantalla(progress, activeLevel, finalSnapshot, como);
      regaloNuevo = ganarRegaloDePantalla(despues, ahora) !== despues;
      acciones.ganarRegaloDePantalla(ahora);
    }
    // La primera vez que se vence a la Reina Arcoíris, ella regala la avioneta y el vuelo empieza solo.
    const estrenaAvioneta = activeLevel.world === 7 && activeLevel.boss && !progress.avioneta?.flown;
    terminar(estrenaAvioneta ? "avioneta" : activeLevel.route?.finale ? "finished" : "complete", { invitacionFiesta: activeLevel.id === CAT_PARTY_LEVEL_ID && !forestComplete, regaloNuevo });
  }, [acciones, activeLevel, forestComplete, lives, snapshot, progress]);

  const handleCanvasComplete = useCallback((finalSnapshot: GameSnapshot) => handleComplete(false, finalSnapshot), [handleComplete]);

  const handleWaterExit = useCallback(() => {
    const target = levelIndex(activeLevel.route?.waterExit ?? "");
    if (target < 0) return;
    acciones.desbloquearAgua();
    mandar({ tipo: "empezar", nivel: target });
  }, [acciones, activeLevel]);

  const handleBossEncounter = useCallback((finalSnapshot: GameSnapshot) => {
    handleSnapshot(finalSnapshot);
    mandar({ tipo: "guardian", marcador: finalSnapshot });
  }, [handleSnapshot]);

  const handleSecretExit = useCallback(() => {
    const target = levelIndex(activeLevel.route?.secretExit ?? "");
    if (target < 0) return;
    acciones.desbloquearSecreto();
    secretTransitionRef.current = { target, remaining: 1800 };
    mandar({ tipo: "subir-al-secreto" });
  }, [acciones, activeLevel]);

  const spendBossApple = useCallback(() => mandar({ tipo: "gastar-manzana" }), []);
  const restartBossLevel = useCallback(() => mandar({ tipo: "repetir-antes-del-guardian" }), []);
  const enIsla = Boolean(activeLevel.isla);
  const volverAlMapa = useCallback(() => mandar({ tipo: "al-mapa", islas: enIsla }), [enIsla]);
  const siguienteIsla = activeLevel.isla ? siguienteDeIsla(activeLevel.id) : -1;
  const openCatParty = () => mandar({ tipo: "fiesta" });
  const leaveCatParty = () => mandar({ tipo: "al-mapa", mundo: 2 });

  const nextLevel = () => {
    if (siguienteIsla >= 0) { beginLevel(primeraIsla + siguienteIsla); return; }
    const nextIndex = nextLevelIndex(activeLevel);
    if (nextIndex < 0) { irA("map"); return; }
    beginLevel(nextIndex);
  };

  const resetProgress = () => {
    if (!window.confirm(t("adultos.app.empezar-de-nuevo-se"))) return;
    acciones.borrar();
    mandar({ tipo: "de-cero" });
  };

  /** Al cargar una copia (o deshacerlo): el progreso cambia entero y el mapa vuelve a empezar desde él. */
  const sustituirProgreso = (nuevo: Progress) => {
    acciones.sustituir(nuevo);
    mandar({ tipo: "de-cero" });
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void (playScreenRef.current ?? document.documentElement).requestFullscreen?.().catch(() => undefined);
  };

  const albumFound = progress.stickers.filter((id) => albumStickers.some((sticker) => sticker.id === id)).length;
  const hudEsquinas = !bossReplay && <HudEsquinas lives={lives} maxLives={VIDAS} latidoVidas={latidoVidas} snapshot={snapshot} starActive={starActive}
    displayedLevel={displayedLevel} mostrarPausa={screen === "game" || screen === "boss"} onPausa={() => setPaused((value) => !value)} />;

  return (
    <main className={`app-shell ${reduceMotion ? "reduce-motion" : ""} ${touchControls === "always" ? "touch-controls-always" : ""}`}>
      <Avisos esperar={(screen === "game" || screen === "boss") && !paused} cerrados={avisosCerrados} onCerrar={cerrarAviso} avisos={[
        ...(saveError ? [{ id: "guardar", clase: "save-warning", rol: "alert" as const, contenido: t("adultos.app.no-se-pudo-guardar") }] : []),
        ...(avisoGuardado ? [{ id: `guardado-${avisoGuardado}`, clase: "save-warning", rol: "alert" as const, contenido: t(`adultos.app.guardado-${avisoGuardado}`) }] : []),
        ...(tablon.activo && tablon.device && tablon.syncState === "pending" ? [{ id: `tablon-pendiente:${tablon.syncMessage}`, clase: "ranking-sync-warning", rol: "status" as const, contenido: <>{t("adultos.app.tus-logros-del-tablon")} {tablon.syncMessage} {saveError ? t("adultos.app.puedes-seguir-jugando-aunque") : t("adultos.app.tu-partida-sigue-guardada")} <button type="button" onClick={tablon.reintentarEnvio}>{t("adultos.app.reintentar-envio")}</button></> }] : []),
        ...(audioMessage && !muted && musicVolume > 0 ? [{ id: `musica:${audioMessage}`, clase: "audio-warning", rol: "status" as const, contenido: audioMessage }] : []),
      ]} />
      {screen === "home" && <PantallaInicio albumFound={albumFound} albumTotal={albumStickers.length} knownBosses={knownBosses} jefesTotal={bossLevels.length} muted={muted}
        partidaEmpezada={progress.unlocked > 0} secretUnlocked={progress.secretUnlocked} saveError={saveError} completedLevels={completedLevels} campaignLevelCount={campaignLevelCount}
        onJugar={() => irA("map")} onAyuda={() => abrir("ayuda")} onColeccion={openCollection} onSonido={alternarSonido}
        onAjustes={() => abrir("ajustes")} onTablon={tablon.activo ? tablon.abrirTablon : undefined} onCreditos={() => abrir("creditos")} />}

      {screen === "map" && (
        <section className="map-screen">
          {/* Mapa a pantalla completa (issue 333): arriba flotan los contadores, el inicio y el menú para adultos. */}
          <header className="map-header">
            <h2 className="sr-only"><Texto clave="mapa.cabecera.rotulo" /></h2>
            <div className="map-actions">
              <span className="apple-total"><GameAssetIcon kind="apple" /> {totalApples}</span>
              <button className="album-button" type="button" onClick={() => openCollection("stickers")} aria-label={t("mapa.abrirAlbum.oculto")}><PixelIcon kind="sparkle" /> {progress.stickers.filter((id) => albumStickers.some((sticker) => sticker.id === id)).length}/{albumStickers.length}</button>
              <button className="album-button" type="button" onClick={() => openCollection("bosses")} aria-label={t("mapa.abrirJefes.oculto")}>★ {knownBosses}/{bossLevels.length}</button>
            </div>
            <div className="map-actions">
              <button className="icon-button" type="button" aria-expanded={menuMapa} onClick={() => setMenuMapa((abierto) => !abierto)} aria-label={t("mapa.menuAdultos.oculto")}>⚙</button>
              <button className="icon-button" type="button" data-gamepad-back onClick={() => irA("home")} aria-label={t("mapa.volverInicio.oculto")}>⌂</button>
            </div>
            {menuMapa && <div className="map-menu-adultos">
              <button className="album-button" type="button" onClick={() => abrir("ajustes")}>{t("mapa.ajustes")}</button>
              {tablon.activo && <button className="album-button" type="button" onClick={tablon.abrirTablon}>{t("adultos.app.tablon")}</button>}
              <button className="text-button reset-button" type="button" onClick={resetProgress}>{t("mapa.borrarProgreso")}</button>
            </div>}
          </header>
          <Suspense fallback={<p className="lazy-loading" role="status"><Texto clave="partida.hud.cargando.rotulo" /></p>}>
            <WorldMap key={progress.unlocked === 0 ? "new-adventure" : "adventure"} progress={progress} startingWorld={partida.mundoDelMapa ?? (levelRun > 0 ? displayedLevel.world : undefined)} summaries={worldProgress} isLevelUnlocked={isLevelUnlocked} onBeginLevel={beginLevel} onOpenCatParty={openCatParty} onOpenAvioneta={() => mandar({ tipo: "avioneta" })} reduceMotion={reduceMotion} onDetourReveal={handleDetourReveal}
              onDevolverEncargo={funciones.encargos ? () => acciones.devolverEncargo(new Date()) : undefined}
              onVerRecuerdos={funciones.casa && casaAbierta(progress.levelStats) ? () => { setAbrirRecuerdos(true); irA("casa"); } : undefined}
              onOpenCasa={funciones.casa && casaAbierta(progress.levelStats) ? () => { setAbrirRecuerdos(false); irA("casa"); } : undefined} regaloEnCasa={funciones.regalos && regaloEsperando(progress.regalos)} onPonerTraje={funciones.trajes ? acciones.ponerTraje : undefined} onComprarTraje={funciones.puesto ? acciones.comprarTraje : undefined} menuAdultos={menuMapa}
              onOpenIslas={funciones.islas && hayIslaAbierta(progress.levelStats) ? () => irA("islas") : undefined} />
          </Suspense>
        </section>
      )}

      {screen === "islas" && <Suspense fallback={<p className="lazy-loading" role="status"><Texto clave="partida.hud.cargando.rotulo" /></p>}>
        <MapaIslas progress={progress} traje={traje} onJugar={(puesto) => beginLevel(primeraIsla + puesto)} onVolver={() => irA("map")} />
      </Suspense>}

      {screen === "avioneta" && <Suspense fallback={<p className="lazy-loading" role="status"><Texto clave="partida.hud.cargando.rotulo" /></p>}>
        <AvionetaGame paused={paused} muted={muted} musicVolume={musicVolume / 100} reduceMotion={reduceMotion} gift={partida.avionetaRegalada}
          bestStars={progress.avioneta?.bestStars ?? 0} playSound={playSound}
          onExit={(stars) => {
            // Rendirse no pierde nada; al cruzar el arcoíris se guarda la mejor marca. El marcador queda abierto en
            // cuanto se vence a la Reina Arcoíris, aunque no se complete el vuelo.
            acciones.terminarVuelo(stars);
            mandar({ tipo: "al-mapa" });
          }} />
      </Suspense>}
      {screen === "casa" && <Suspense fallback={<p className="lazy-loading" role="status"><Texto clave="partida.hud.cargando.rotulo" /></p>}>
        {devPaletas ? <PruebaPaletas /> : <CasaGatitos traje={traje} key={`casa-${casaVersion}`} casa={progress.casa} levelStats={devGatitos ? conMundosCompletos(progress.levelStats, devGatitos) : progress.levelStats} reduceMotion={reduceMotion} muted={muted} effectsVolume={effectsVolume} musicVolume={musicVolume}
          onGuardar={acciones.guardarCasa} regalos={progress.regalos} onGuardarRegalos={acciones.guardarRegalos}
          puesto={progress.puesto} manzanas={lifetimeApples(progress)} onComprar={acciones.comprarEnPuesto} onDarEspecial={acciones.darEspecialDelPuesto} recuerdos={funciones.encargos ? progress.encargos?.recuerdos ?? [] : undefined} abrirRecuerdos={abrirRecuerdos} onAmistad={acciones.amistad} onSalir={() => irA("map")} />}
      </Suspense>}
      {screen === "cat-party" && <Suspense fallback={<p className="lazy-loading" role="status"><Texto clave="partida.hud.cargando.rotulo" /></p>}>
        <CatParty paused={paused} muted={muted} musicVolume={musicVolume} effectsVolume={effectsVolume} reduceMotion={reduceMotion}
          onPause={() => setPaused(true)} onExit={leaveCatParty} />
      </Suspense>}

      {screen === "secret-transition" && (
        <section className="secret-transition" aria-live="polite">
          <img className="secret-vine-rise" src="./assets/sprites/secret-vine-transition-v1.webp" alt="" aria-hidden="true" />
          <p className="eyebrow texto-noa"><Texto clave="ventanas.subidaSecreta.secreto.rotulo" /></p>
          <h2 className="texto-noa titulo pictograma-doble"><Texto clave="ventanas.subidaSecreta.arriba.rotulo" /></h2>
          <p className="juntos">{t("ventanas.subidaSecreta.arriba.juntos")}</p>
          <div className="transition-clouds" aria-hidden="true">☁ ☁ ☁</div>
        </section>
      )}

      {(screen === "game" || screen === "boss" || screen === "complete" || screen === "gameover" || screen === "finished") && (
        <section className="play-screen" ref={playScreenRef}>
          {!bossReplay && <Suspense fallback={<p className="lazy-loading lazy-loading-game" role="status"><Texto clave="partida.hud.cargando.rotulo" /></p>}>
            {activeLevel.world === 18 ? <TallerGame traje={traje} key={`taller-${activeLevel.id}-${levelRun}`} level={activeLevel} hud={screen === "boss" ? null : hudEsquinas} running={screen === "game" && !paused} reduceMotion={reduceMotion}
              onComplete={handleCanvasComplete} onBossEncounter={handleBossEncounter} onSnapshot={handleSnapshot} onAppleCollected={handleAppleCollected} playSound={playSound} />
            : activeLevel.suelo ? <SueloLavaGame key={`suelo-${activeLevel.id}-${levelRun}`} level={activeLevel} hud={hudEsquinas} running={screen === "game" && !paused} reduceMotion={reduceMotion}
              onLoseLife={handleLoseLife} onComplete={handleCanvasComplete} onSnapshot={handleSnapshot} onAppleCollected={handleAppleCollected} playSound={playSound} />
            : <GameCanvas traje={traje} key={`game-${activeLevel.id}-${levelRun}`} level={activeLevel} encargo={encargoAqui} onEncargo={handleEncargo} hud={hudEsquinas} running={screen === "game" && !paused && !enseñaHallado} onLoseLife={handleLoseLife} onComplete={handleCanvasComplete} onBossEncounter={handleBossEncounter} onSecretExit={handleSecretExit} onWaterExit={handleWaterExit} onSnapshot={handleSnapshot} onAppleCollected={handleAppleCollected} onShopVisit={handleShopVisit} onShopWin={handleShopWin} onShopActiveChange={handleShopActive} onDetourVisit={handleDetourVisit} onDetourComplete={handleDetourComplete} onDetourActiveChange={handleDetourActive} onFriendGreeted={handleFriendGreeted} onReturn={() => irA("map")} reduceMotion={reduceMotion} playSound={playSound} />}
          </Suspense>}

          {enseñaHallado && <Suspense fallback={null}><VentanaEncargoHallado id={encargoHallado}
            onDar={() => { setEncargoHallado(null); volverAlMapa(); }} onSeguir={() => setEncargoHallado(null)} /></Suspense>}

          {screen === "boss" && activeLevel.boss && <DueloDelGuardian traje={traje} level={{ id: activeLevel.id, boss: activeLevel.boss }} levelRun={levelRun} paused={paused} muted={muted}
            musicVolume={musicVolume} effectsVolume={effectsVolume} reduceMotion={reduceMotion} levelCompleted={Boolean(progress.levelStats[activeLevel.id]?.completed)}
            apples={snapshot.apples} power={snapshot.power} bossReplay={bossReplay} onSpendApple={spendBossApple} onRestartLevel={restartBossLevel}
            onAbandon={volverAlMapa} onFinishReplay={finishBossReplay} onWin={handleComplete} playSound={playSound} />}

          {screen === "complete" && (
            <Ventana id="complete-title" titulo="ventanas.completada.titulo.rotulo" celebracion esperaMs={500} onClose={volverAlMapa}
              botones={<>
                {partida.invitacionFiesta && <Boton tipo="seguir" clave="ventanas.completada.fiesta.rotulo" data-gamepad-default onClick={openCatParty} />}
                {!partida.invitacionFiesta && activeLevel.world !== 7 && (!enIsla || siguienteIsla >= 0) && <Boton tipo="seguir" clave="ventanas.completada.siguiente.rotulo" data-gamepad-default onClick={nextLevel} />}
                {funciones.casa && (partida.regaloNuevo || llegadasPorVer(progress.casa, progress.levelStats).includes(activeLevel.world)) && <Boton clave="ventanas.completada.casa.rotulo" onClick={() => irA("casa")} />}
                {funciones.paseos && !enIsla && activeLevel.boss && restStopFor(activeLevel.world) && <Boton clave="ventanas.completada.paseo.rotulo" onClick={() => beginLevel(levels.length + detourLevels.length + restStopIndex(activeLevel.world))} />}
                <Boton tipo={activeLevel.world === 7 || (enIsla && siguienteIsla < 0) ? "seguir" : "secundario"} clave="ventanas.completada.mapa.rotulo" data-gamepad-back onClick={volverAlMapa} />
              </>}>
              <div className="ventana-dibujo">{activeLevel.boss ? <img className="completion-trophy" src="./assets/sprites/completion-trophy-v1.webp" alt={t("ventanas.completada.trofeo.oculto")} /> : <img className="completion-cat" src={(activeLevel.isla ? `./assets/sprites/world-cat-${MUNDO_DE_ISLA[activeLevel.isla.id]}-v1.webp` : worldCatalog.find((world) => world.id === activeLevel.world)?.catAsset) ?? "./assets/sprites/completion-cat-v1.webp"} alt={t("ventanas.completada.gatito.oculto")} />}</div>
              <div className="medallas" role="group" aria-label={t("ventanas.completada.medallas.oculto")}>
                <Medalla clave="ventanas.completada.meta.rotulo" conseguida />
                {activeLevel.items.some(({ kind }) => kind === "sticker") && <Medalla clave="ventanas.completada.pegatina.rotulo" conseguida={snapshot.stickers.length > 0 || progress.stickers.includes(activeLevel.items.find((item) => item.kind === "sticker")?.id ?? "")} />}
                <Medalla clave="ventanas.completada.sinCaer.rotulo" conseguida={lives === VIDAS} />
              </div>
              {snapshot.stickers.length > 0 && <div className="rotulo-con-frase"><p className="texto-noa"><Texto clave="ventanas.completada.insignia.rotulo" /></p><p className="juntos">{t("ventanas.completada.insignia.juntos", { n: snapshot.stickers.length })}</p></div>}
              <p className="juntos">{t("ventanas.completada.manzanas.juntos", { n: snapshot.apples })} {t(activeLevel.world === 7 ? "ventanas.completada.reina.juntos" : activeLevel.boss ? "ventanas.completada.guardian.juntos" : enIsla ? "ventanas.completada.isla.juntos" : "ventanas.completada.siguienteAventura.juntos")}</p>
              {partida.regaloNuevo && <div className="rotulo-con-frase aviso-regalo"><i className="dibujo-regalo" aria-hidden="true" /><p className="texto-noa"><Texto clave="ventanas.completada.regalo.rotulo" /></p><p className="juntos">{t("ventanas.completada.regalo.juntos")}</p></div>}
              {partida.invitacionFiesta && <p className="juntos">{t("ventanas.completada.fiesta.juntos")}</p>}
              {!partida.invitacionFiesta && activeLevel.world !== 7 && activeLevel.route?.nextLabel && <p className="juntos">{activeLevel.route.nextLabel}</p>}
            </Ventana>
          )}

          {screen === "gameover" && (
            <Ventana id="gameover-title" titulo="ventanas.otraOportunidad.titulo.rotulo" esperaMs={500} onClose={volverAlMapa}
              botones={<>
                <Boton tipo="seguir" clave="ventanas.otraOportunidad.otraVez.rotulo" data-gamepad-default onClick={() => beginLevel(activeIndex)} />
                <Boton clave="ventanas.otraOportunidad.mapa.rotulo" data-gamepad-back onClick={volverAlMapa} />
              </>}>
              <div className="ventana-dibujo corazones" aria-hidden="true">{Array.from({ length: VIDAS }, (_, vida) => <GameAssetIcon key={vida} kind="heart" />)}</div>
              <p className="juntos">{t("ventanas.otraOportunidad.vidas.juntos")}</p>
            </Ventana>
          )}

          {screen === "finished" && (
            <Ventana id="finished-title" titulo="ventanas.final.titulo.rotulo" className="finale" celebracion esperaMs={500} onClose={() => irA("map")}
              botones={<>
                <Boton tipo="seguir" clave="ventanas.final.mapa.rotulo" data-gamepad-default onClick={() => irA("map")} />
                <Boton clave="ventanas.final.inicio.rotulo" data-gamepad-back onClick={() => irA("home")} />
              </>}>
              <div className="ventana-dibujo cat-party" aria-hidden="true">
                <img src="./assets/sprites/world-cat-1-v1.webp" alt="" />
                <GameAssetIcon kind="apple" />
                <img src="./assets/sprites/world-cat-2-v1.webp" alt="" />
                <img className="party-yarn" src={"./assets/sprites/yarn-ball-v1.webp"} alt="" />
                <img src="./assets/sprites/world-cat-6-v1.webp" alt="" />
              </div>
              <p className="juntos">{t("ventanas.final.amigos.juntos")}</p>
            </Ventana>
          )}
        </section>
      )}

      {paused && conReloj(screen) && (
        <Ventana id="pause-title" titulo="partida.pausa.titulo.rotulo" className="ventana-pausa" onClose={() => setPaused(false)}
          botones={<>
            <Boton tipo="seguir" clave="partida.pausa.seguir.rotulo" data-gamepad-default onClick={() => setPaused(false)} />
            {screen !== "cat-party" && <Boton clave="partida.pausa.otraVez.rotulo" onClick={() => mandar({ tipo: "otra-vez" })} />}
            <Boton clave="partida.pausa.mapa.rotulo" data-gamepad-back onClick={screen === "cat-party" ? leaveCatParty : volverAlMapa} />
            <div className="pausa-controles">
              <BotonControl pictograma={muted ? "sin-sonido" : "sonido"} etiqueta={muted ? "partida.hud.sonido.oculto" : "partida.hud.silencio.oculto"} aria-pressed={!muted} onClick={alternarSonido} />
              <BotonControl pictograma="pantalla-grande" etiqueta="partida.hud.pantallaGrande.oculto" onClick={toggleFullscreen} />
            </div>
          </>} />
      )}

      {ventanas.ajustes && <VentanaAjustes musicVolume={musicVolume} effectsVolume={effectsVolume} reduceMotion={reduceMotionAjuste} touchControls={touchControls}
        tablonActivo={tablon.activo} onTablonActivo={(activo) => { if (activo) cerrar("ajustes"); tablon.activar(activo); }}
        onMusicVolume={(volumen) => ajustarVolumen("musica", volumen)} onEffectsVolume={(volumen) => ajustarVolumen("efectos", volumen)}
        onReduceMotion={setReduceMotion} onTouchControls={setTouchControls} progress={progress} onSustituirProgreso={sustituirProgreso} onClose={() => cerrar("ajustes")} />}

      {ventanas.ayuda && (
        <Ventana id="help-title" titulo="inicio.ayuda.titulo.rotulo" className="ventana-ayuda" onClose={() => cerrar("ayuda")}
          botones={<Boton tipo="seguir" clave="inicio.ayuda.lista.rotulo" data-gamepad-default onClick={() => { cerrar("ayuda"); irA("map"); }} />}>
          <BotonControl className="ventana-cerrar" pictograma="cerrar" etiqueta="inicio.ayuda.cerrar.oculto" data-gamepad-back onClick={() => cerrar("ayuda")} />
          <div className="ayuda-tarjetas">
              <div className="ayuda-tarjeta"><Pictograma nombre="camina" doble /><div className="rotulo-con-frase"><p className="texto-noa"><Texto clave="inicio.ayuda.camina.rotulo" /></p><p className="juntos">{t("inicio.ayuda.camina.juntos")}</p></div></div>
              <div className="ayuda-tarjeta"><Pictograma nombre="salta" doble /><div className="rotulo-con-frase"><p className="texto-noa"><Texto clave="inicio.ayuda.dobleSalto.rotulo" /></p><p className="juntos">{t("inicio.ayuda.dobleSalto.juntos")}</p></div></div>
              <div className="ayuda-tarjeta"><Pictograma nombre="caja" doble /><div className="rotulo-con-frase"><p className="texto-noa"><Texto clave="inicio.ayuda.caja.rotulo" /></p><p className="juntos">{t("inicio.ayuda.caja.juntos")}</p></div></div>
              <div className="ayuda-tarjeta"><Pictograma nombre="lana" doble /><div className="rotulo-con-frase"><p className="texto-noa"><Texto clave="inicio.ayuda.lana.rotulo" /></p><p className="juntos">{t("inicio.ayuda.lana.juntos")}</p></div></div>
              <div className="ayuda-tarjeta"><Pictograma nombre="manzana" doble /><div className="rotulo-con-frase"><p className="texto-noa"><Texto clave="inicio.ayuda.manzana.rotulo" /></p><p className="juntos">{t("inicio.ayuda.manzana.juntos")}</p></div></div>
              <div className="ayuda-tarjeta"><Pictograma nombre="reto" doble /><div className="rotulo-con-frase"><p className="texto-noa"><Texto clave="inicio.ayuda.reto.rotulo" /></p><p className="juntos">{t("inicio.ayuda.reto.juntos")}</p></div></div>
              <div className="ayuda-tarjeta"><Pictograma nombre="pegatina" doble /><div className="rotulo-con-frase"><p className="texto-noa"><Texto clave="inicio.ayuda.arriba.rotulo" /></p><p className="juntos">{t("inicio.ayuda.arriba.juntos")}</p></div></div>
          </div>
          <p className="juntos">{t("inicio.ayuda.movil.juntos")}</p>
          <p className="texto-adultos">{t("inicio.ayuda.teclado")}</p>
        </Ventana>
      )}

      {ventanas.creditos && (
        <Dialog labelledBy="credits-title" className="game-modal credits-modal" onClose={() => cerrar("creditos")}>
          <button className="modal-close" type="button" data-gamepad-back onClick={() => cerrar("creditos")} aria-label={t("adultos.app.cerrar.oculto")}>×</button>
          <p className="eyebrow">{t("adultos.app.hecho-con-carino")}</p><h2 id="credits-title">{t("adultos.app.creditos")}</h2>
          <p><strong>{t("adultos.app.super-noa")}</strong> {t("adultos.app.es-un-juego-original")}</p>
          <p>{t("adultos.app.personaje-creado-para-este")}</p>
          <p>{t("adultos.app.todas-las-aventuras-tienen")} <a href="https://opengameart.org/content/platformer-chiptunes" target="_blank" rel="noreferrer">{t("adultos.app.platformer-chiptunes")}</a>{t("adultos.app.de-guy-g-gamerson")}</p>
          <p>{t("adultos.app.los-guardianes-finales-y")}</p>
          <button className="pixel-button primary" type="button" onClick={() => cerrar("creditos")}>{t("adultos.app.cerrar-2")}</button>
        </Dialog>
      )}

      {ventanas.album && <VentanaAlbum progress={progress} collectionTab={ventanas.pestana} albumStickers={albumStickers} albumHints={ventanas.pistas} setAlbumHints={ventanas.setPistas}
        bossLevels={bossLevels} knownBosses={knownBosses} worldProgress={worldProgress} onTab={ventanas.setPestana} onReplayBoss={replayBoss}
        onHeart={acciones.amistad} onClose={() => cerrar("album")} />}
      {ventanas.tablon && <VentanaTablon tablon={tablon} campaignLevelCount={campaignLevelCount} />}
    </main>
  );
}
