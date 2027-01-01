import "../../textos/zonas/islas";
import { useId, useState, type CSSProperties } from "react";
import { cssAssetUrl } from "../comun/assets";
import { islaCatalog, estadoDeIsla, pantallaDeIslaAbierta, pantallasDeIsla, type Isla } from "../niveles/islas";
import { nivelesIslas } from "../niveles/nivelesIndice";
import { lifetimeApples, type Progress } from "../progreso/progress";
import { dibujoDeNoa, type TrajeId } from "../progreso/trajes";
import { puntos, t } from "../../textos";
import { Boton, BotonControl, Pictograma, Texto } from "../../textos/Texto";
import { GameAssetIcon } from "../interfaz/GameAssetIcon";
import { Ventana } from "../interfaz/Ventana";
import { mapLandscape } from "./worldMapData";
import "./mapaIslas.css";

/** Centro de cada isla, en porcentaje del mar: en vertical (`v`) y apaisado (`h`). Y el trozo del mapa de mundos que la viste mientras no tiene lámina. */
const SITIO: Record<Isla["id"], { v: [number, number]; h: [number, number]; recorte?: string }> = {
  ratoncita: { v: [29, 27], h: [18, 46] },
  dragoncita: { v: [70, 40], h: [43, 64], recorte: "455 172 220 173" },
  abeja: { v: [29, 56], h: [60, 32], recorte: "205 225 240 120" },
  pinguina: { v: [70, 71], h: [83, 50], recorte: "20 178 195 157" },
};
const COLUMNA: Record<Isla["forma"], number> = { raton: 0, abeja: 1, pinguina: 2, dragona: 3 };

/** La isla del queso, dibujada por código. */
const Queso = () => <>
  <path d="M0 0h400v260H0z" fill="#ffe9b0" /><path d="M0 120q90-50 200-20t200-10v170H0z" fill="#8fce6a" />
  <path d="M70 200 250 70q80 26 84 130z" fill="#ffd34a" stroke="#3d1430" strokeWidth="6" strokeLinejoin="round" /><path d="M70 200h264v34H70z" fill="#f4b62c" stroke="#3d1430" strokeWidth="6" />
  <g stroke="#3d1430" strokeWidth="5"><circle cx="238" cy="118" r="17" fill="#e39b1d" /><circle cx="284" cy="160" r="13" fill="#fff3a8" /><circle cx="165" cy="168" r="12" fill="#fff3a8" /><path d="M206 234v-38a19 19 0 0 1 38 0v38z" fill="#7a4a2c" /></g>
</>;

function DibujoIsla({ isla }: { isla: Isla }) {
  const id = useId(), { recorte } = SITIO[isla.id];
  return <svg viewBox="0 0 400 350" aria-hidden="true">
    <defs><path id={`${id}-costa`} d="M14 226Q0 150 50 96 110 20 200 22 300 20 352 96 400 150 386 226 300 268 200 266 100 268 14 226z" /><clipPath id={id}><use href={`#${id}-costa`} /></clipPath></defs>
    <path d="M14 222 52 290l46-6 34 42 40-14 36 30 40-34 48 12 30-36 32-4 28-58z" fill="#8a6a55" stroke="#3d1430" strokeWidth="6" strokeLinejoin="round" />
    <g clipPath={`url(#${id})`}>{recorte ? <svg x="-10" y="5" width="420" height="270" viewBox={recorte} preserveAspectRatio="xMidYMid slice"><image href={mapLandscape} width="1100" height="733" /></svg> : <Queso />}</g>
    <use href={`#${id}-costa`} fill="none" stroke="#3d1430" strokeWidth="6" />
  </svg>;
}

const Cabeza = ({ isla }: { isla: Isla }) => <i className="isla-cabeza" aria-hidden="true" style={{ backgroundImage: cssAssetUrl("./assets/sprites/taller-calderos-v1.webp"), backgroundPosition: `${COLUMNA[isla.forma] / 3 * 100}% 0%` }} />;

type Props = {
  progress: Progress;
  traje: TrajeId;
  /** Puesto de la pantalla en `nivelesIslas`. */
  onJugar: (puesto: number) => void;
  onVolver: () => void;
};

/** El mapa de las islas (boceto 781): un mar con todas a la vista; las que faltan, en la bruma. Tocar una abre sus pantallas o dice cómo llegar. */
export function MapaIslas({ progress, traje, onJugar, onVolver }: Props) {
  const [abierta, setAbierta] = useState<Isla | null>(null);
  const stats = progress.levelStats;
  const estado = abierta && estadoDeIsla(abierta, stats);
  const pantallas = abierta ? pantallasDeIsla(abierta.id) : [];
  const siguiente = pantallas.find(({ id }) => pantallaDeIslaAbierta(id, stats) && !stats[id]?.completed) ?? pantallas[0];
  return <section className="map-screen mapa-islas" aria-label={t("islas.titulo.oculto")}>
    <div className="islas-cabecera"><h2 className="texto-noa titulo"><Texto clave="islas.titulo.rotulo" /></h2><span className="apple-total"><GameAssetIcon kind="apple" /> {lifetimeApples(progress)}</span></div>
    {(["v", "h"] as const).map((giro) => <svg key={giro} className={`islas-ruta es-${giro}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={islaCatalog.map(({ id }) => SITIO[id][giro].join()).join(" ")} />
    </svg>)}
    {islaCatalog.map((isla) => {
      const como = estadoDeIsla(isla, stats), suyas = pantallasDeIsla(isla.id), cerrada = como === "cerrada" || como === "pronto";
      const { v, h } = SITIO[isla.id], hechas = suyas.filter(({ id }) => stats[id]?.completed).length;
      return <button key={isla.id} type="button" className={`isla is-${como}`} data-gamepad-default={como === "abierta" || undefined}
        style={{ "--vx": `${v[0]}%`, "--vy": `${v[1]}%`, "--hx": `${h[0]}%`, "--hy": `${h[1]}%` } as CSSProperties}
        aria-label={cerrada ? t("islas.cerrada.oculto") : t(`islas.isla.${isla.id}.oculto`, { n: hechas, total: suyas.length })} onClick={() => setAbierta(isla)}>
        <span className="isla-flota"><DibujoIsla isla={isla} /><Cabeza isla={isla} /></span>
        {cerrada && <span className="isla-bruma" />}
        {isla.id === "ratoncita" && !cerrada && <span className="isla-noa" style={{ backgroundImage: cssAssetUrl(dibujoDeNoa(traje, "hoja").src) }} />}
        <span className="isla-cartel texto-noa">{cerrada ? <Pictograma nombre="cerrado" /> : <><Texto clave={`islas.isla.${isla.id}.rotulo`} /> {puntos(hechas, suyas.length)}</>}</span>
      </button>;
    })}
    <div className="map-noa-botones"><Boton tipo="seguir" clave="islas.volver.rotulo" data-gamepad-back onClick={onVolver} /></div>
    {abierta && <Ventana id="isla-titulo" titulo={estado === "cerrada" || estado === "pronto" ? "islas.ventana.cerrada.rotulo" : `islas.isla.${abierta.id}.rotulo`} onClose={() => setAbierta(null)}
      botones={<BotonControl className="ventana-cerrar" pictograma="cerrar" etiqueta="islas.ventana.cerrar.oculto" data-gamepad-back onClick={() => setAbierta(null)} />}>
      {estado === "cerrada" || estado === "pronto"
        ? <div className="isla-pista"><Cabeza isla={abierta} /><div className="rotulo-con-frase">
          <p className="texto-noa">{estado === "pronto" ? <Texto clave="islas.ventana.pronto.rotulo" /> : <Texto clave="islas.ventana.gana.rotulo" variables={{ mundo: t(`mundos.${abierta.mundo}.nombre.rotulo`) }} />}</p>
          <p className="juntos">{estado === "pronto" ? t("islas.ventana.pronto.juntos") : t("islas.ventana.gana.juntos")}</p></div></div>
        : <div className="isla-pantallas">{pantallas.map((nivel) => {
          const libre = pantallaDeIslaAbierta(nivel.id, stats), hecha = Boolean(stats[nivel.id]?.completed);
          return <button key={nivel.id} type="button" className={`isla-pantalla texto-noa${nivel === siguiente ? " is-siguiente" : ""}`} disabled={!libre} data-gamepad-default={nivel === siguiente || undefined}
            aria-label={t("islas.ventana.jugar.oculto", { titulo: nivel.title })} onClick={() => onJugar(nivelesIslas.indexOf(nivel))}>
            <b>{nivel.screen}</b><span>{nivel.title}</span><Pictograma nombre={!libre ? "cerrado" : hecha ? "si" : "jugar"} />
          </button>;
        })}</div>}
    </Ventana>}
  </section>;
}
