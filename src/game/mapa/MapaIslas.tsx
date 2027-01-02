import "../../textos/zonas/islas";
import { useState, type CSSProperties } from "react";
import { cssAssetUrl } from "../comun/assets";
import { islaCatalog, islasDeForma, estadoDeIsla, pantallaDeIslaAbierta, pantallasDeIsla, type Isla, type IslaDeForma } from "../niveles/islas";
import { nivelesIslas } from "../niveles/nivelesIndice";
import { lifetimeApples, type Progress } from "../progreso/progress";
import { saldoDe } from "../progreso/puesto";
import { dibujoDeNoa, type TrajeId } from "../progreso/trajes";
import { puntos, t } from "../../textos";
import { Boton, BotonControl, Pictograma, Texto } from "../../textos/Texto";
import { GameAssetIcon } from "../interfaz/GameAssetIcon";
import { Ventana } from "../interfaz/Ventana";
import "./mapaIslas.css";

/** Centro de cada isla, en porcentaje del mar: en vertical (`v`) y apaisado (`h`). */
const SITIO: Record<Isla["id"], { v: [number, number]; h: [number, number] }> = {
  ratoncita: { v: [27, 20], h: [14, 42] },
  dragoncita: { v: [73, 31], h: [32, 66] },
  abeja: { v: [27, 49], h: [50, 38] },
  pinguina: { v: [73, 60], h: [66, 62] },
  final: { v: [38, 81], h: [86, 40] },
};
const COLUMNA: Record<IslaDeForma["forma"], number> = { raton: 0, abeja: 1, pinguina: 2, dragona: 3 };

/** Las cuatro islas, en fila en su lámina y en el orden de `COLUMNA_ISLA`. */
const COLUMNA_ISLA: Record<IslaDeForma["id"], number> = { ratoncita: 0, dragoncita: 1, abeja: 2, pinguina: 3 };
/** La final va en su propia lámina: dormida y, ya ganada, sonriendo. */
const DibujoIsla = ({ isla, hecha }: { isla: Isla; hecha: boolean }) => isla.id === "final" ? <i className="isla-dibujo es-final" aria-hidden="true" style={{ backgroundImage: cssAssetUrl("./assets/sprites/isla-final-v1.webp"), backgroundPosition: `${hecha ? 100 : 0}% 0%` }} />
  : <i className="isla-dibujo" aria-hidden="true" style={{ backgroundImage: cssAssetUrl("./assets/sprites/isla-islas-v1.webp"), backgroundPosition: `${COLUMNA_ISLA[isla.id] / 3 * 100}% 0%` }} />;

/** La cara de su animal; en la isla final, las cuatro. */
const Cabeza = ({ isla }: { isla: Isla }) => isla.forma === undefined ? <span className="isla-cabezas" aria-hidden="true">{islasDeForma.map((una) => <Cabeza key={una.id} isla={una} />)}</span>
  : <i className="isla-cabeza" aria-hidden="true" style={{ backgroundImage: cssAssetUrl("./assets/sprites/taller-calderos-v1.webp"), backgroundPosition: `${COLUMNA[isla.forma] / 3 * 100}% 0%` }} />;

type Props = {
  progress: Progress;
  traje: TrajeId;
  /** Puesto de la pantalla en `nivelesIslas`. */
  onJugar: (puesto: number) => void;
  onVolver: () => void;
};

/** El mapa de las islas (boceto 781): un mar con las cinco a la vista; las que faltan, en la bruma. Tocar una abre sus pantallas o dice cómo llegar. */
export function MapaIslas({ progress, traje, onJugar, onVolver }: Props) {
  const [abierta, setAbierta] = useState<Isla | null>(null);
  const stats = progress.levelStats;
  const estado = abierta && estadoDeIsla(abierta, stats);
  const pantallas = abierta ? pantallasDeIsla(abierta.id) : [];
  const siguiente = pantallas.find(({ id }) => pantallaDeIslaAbierta(id, stats) && !stats[id]?.completed) ?? pantallas[0];
  // Noa espera en la primera isla que le queda por acabar; si no, en la última hecha.
  const suya = islaCatalog.find((isla) => estadoDeIsla(isla, stats) === "abierta") ?? islaCatalog.findLast((isla) => estadoDeIsla(isla, stats) === "hecha");
  const manzanas = saldoDe(progress.puesto, lifetimeApples(progress));
  return <section className="map-screen mapa-islas" aria-label={t("islas.titulo.oculto")}>
    <div className="islas-cabecera"><h2 className="texto-noa titulo"><Texto clave="islas.titulo.rotulo" /></h2><span className="apple-total" role="img" aria-label={t("mapa.manzanas.oculto", { n: manzanas })}><GameAssetIcon kind="apple" /> {manzanas}</span></div>
    {(["v", "h"] as const).map((giro) => <svg key={giro} className={`islas-ruta es-${giro}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={islaCatalog.map(({ id }) => SITIO[id][giro].join()).join(" ")} />
    </svg>)}
    {islaCatalog.map((isla) => {
      const como = estadoDeIsla(isla, stats), suyas = pantallasDeIsla(isla.id), cerrada = como === "cerrada" || como === "pronto";
      const { v, h } = SITIO[isla.id], hechas = suyas.filter(({ id }) => stats[id]?.completed).length;
      return <button key={isla.id} type="button" className={`isla is-${como}`} data-gamepad-default={isla === suya || undefined}
        style={{ "--vx": `${v[0]}%`, "--vy": `${v[1]}%`, "--hx": `${h[0]}%`, "--hy": `${h[1]}%` } as CSSProperties}
        aria-label={cerrada ? t("islas.cerrada.oculto") : t(`islas.isla.${isla.id}.oculto`, { n: hechas, total: suyas.length })} onClick={() => setAbierta(isla)}>
        <span className="isla-flota"><DibujoIsla isla={isla} hecha={como === "hecha"} /><Cabeza isla={isla} /></span>
        {cerrada && <span className="isla-bruma" />}
        {isla === suya && <span className="isla-noa" style={{ backgroundImage: cssAssetUrl(dibujoDeNoa(traje, "hoja").src) }} />}
        <span className="isla-cartel texto-noa">{cerrada ? <Pictograma nombre="cerrado" /> : <><Texto clave={`islas.isla.${isla.id}.rotulo`} /> {puntos(hechas, suyas.length)}</>}</span>
      </button>;
    })}
    <div className="map-noa-botones"><Boton tipo="seguir" clave="islas.volver.rotulo" data-gamepad-back onClick={onVolver} /></div>
    {abierta && <Ventana id="isla-titulo" titulo={estado === "cerrada" || estado === "pronto" ? "islas.ventana.cerrada.rotulo" : `islas.isla.${abierta.id}.rotulo`} onClose={() => setAbierta(null)}
      botones={<BotonControl className="ventana-cerrar" pictograma="cerrar" etiqueta="islas.ventana.cerrar.oculto" data-gamepad-back onClick={() => setAbierta(null)} />}>
      {estado === "cerrada" || estado === "pronto"
        ? <div className="isla-pista"><Cabeza isla={abierta} /><div className="rotulo-con-frase">
          <p className="texto-noa">{estado === "pronto" ? <Texto clave="islas.ventana.pronto.rotulo" /> : abierta.mundo === undefined ? <Texto clave="islas.ventana.guardianes.rotulo" /> : <Texto clave="islas.ventana.gana.rotulo" variables={{ mundo: t(`mundos.${abierta.mundo}.nombre.rotulo`) }} />}</p>
          <p className="juntos">{estado === "pronto" ? t("islas.ventana.pronto.juntos") : abierta.mundo === undefined ? t("islas.ventana.guardianes.juntos") : t("islas.ventana.gana.juntos")}</p></div></div>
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
