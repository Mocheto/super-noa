import "../../textos/zonas/trajes";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { t } from "../../textos";
import { Boton, Pictograma, Texto } from "../../textos/Texto";
import { PRECIO_TRAJE, saldoDe, tieneTraje, type PuestoProgress } from "./puesto";
import { dibujoDeNoa, esDePago, trajesDisponibles, type TrajeId } from "./trajes";
import { Ventana } from "../interfaz/Ventana";
import "./elegidorTrajes.css";

/** Noa quieta con un traje (la primera celda de su hoja) o, al saltar, con su pose de salto. */
function NoaConTraje({ traje, salta = false }: { traje: TrajeId; salta?: boolean }) {
  const { src } = dibujoDeNoa(traje, salta ? "salto" : "hoja");
  return <span className={`traje-noa${salta ? " salta" : ""}`} style={{ backgroundImage: `url("${src}")` }} aria-hidden="true" />;
}

type Props = {
  /** El que lleva en sus viajes. */
  llevado: TrajeId;
  /** Lo comprado y gastado, y las manzanas de siempre: de ahí sale el saldo, el mismo que el del puesto. */
  compras: PuestoProgress | undefined;
  manzanas: number;
  /** Se guarda al tocar uno suyo; «¡LISTO!» solo cierra. */
  onPoner: (traje: TrajeId) => void;
  /** Compra y pone uno de pago; sin él, no se ofrecen. */
  onComprar?: (traje: TrajeId) => void;
  onClose: () => void;
  reduceMotion: boolean;
};

/**
 * El elegidor de trajes del mapa (bocetos 474 y 764): Noa grande ante el espejo y los trajes debajo, como botones de
 * opción. Tocar uno de pago sin comprar solo lo prueba en el espejo: no se guarda, y al salir sigue con el suyo.
 */
export function ElegidorTrajes({ llevado, compras, manzanas, onPoner, onComprar, onClose, reduceMotion }: Props) {
  const [salto, setSalto] = useState(0);
  const [probado, setProbado] = useState<TrajeId | null>(null);
  const opciones = useRef<HTMLDivElement>(null);
  const suyo = (traje: TrajeId) => tieneTraje(compras, traje);
  const disponibles = trajesDisponibles().filter((traje) => onComprar || suyo(traje));
  const filas = [disponibles.filter((traje) => !esDePago(traje)), disponibles.filter(esDePago)].filter((fila) => fila.length > 0);
  const conVenta = filas.length > 1;
  const enVenta = probado && !suyo(probado) ? probado : null;
  const visto = enVenta ?? llevado;
  const saldo = saldoDe(compras, manzanas);

  useEffect(() => {
    if (!salto) return;
    const id = window.setTimeout(() => setSalto(0), 550);
    return () => window.clearTimeout(id);
  }, [salto]);

  const saltar = () => { if (!reduceMotion) setSalto((n) => n + 1); };
  const enfocar = (traje: TrajeId) => opciones.current?.querySelector<HTMLButtonElement>(`[data-traje="${traje}"]`)?.focus();
  const elegir = (traje: TrajeId) => {
    setProbado(suyo(traje) ? null : traje);
    if (suyo(traje)) onPoner(traje);
    saltar();
  };
  const comprar = (traje: TrajeId) => {
    onComprar?.(traje);
    setProbado(null);
    saltar();
    // COMPRA desaparece: el foco vuelve al traje recién comprado.
    enfocar(traje);
  };

  const conFlechas = (event: KeyboardEvent) => {
    const paso = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!paso) return;
    event.preventDefault();
    const siguiente = disponibles[(disponibles.indexOf(visto) + paso + disponibles.length) % disponibles.length];
    elegir(siguiente);
    enfocar(siguiente);
  };

  return <Ventana id="trajes-titulo" titulo="trajes.titulo.rotulo" className={`ventana-trajes${conVenta ? " con-venta" : ""}`} onClose={onClose}
    botones={enVenta ? <>
      <Boton tipo="seguir" clave="trajes.compra.rotulo" disabled={saldo < PRECIO_TRAJE} onClick={() => comprar(enVenta)} />
      <Boton clave="trajes.vuelve.rotulo" data-gamepad-back onClick={onClose} />
    </> : <Boton tipo="seguir" clave="trajes.listo.rotulo" onClick={onClose} />}>
    {conVenta && <p className="trajes-saldo texto-noa" role="status" aria-label={t("trajes.saldo.oculto", { cuantas: saldo })}><Pictograma nombre="manzana" />{saldo}</p>}
    {!conVenta && <p className="juntos">{t("trajes.titulo.juntos")}</p>}
    <div className="trajes-cuerpo">
      <div className="trajes-espejo">
        <NoaConTraje key={salto} traje={visto} salta={salto > 0} />
        {enVenta && <span className="trajes-cartel texto-noa pequeno" aria-hidden="true"><Texto clave={`trajes.${enVenta}.rotulo`} /></span>}
      </div>
      <div className="trajes-lado">
        <div className="trajes-opciones" role="radiogroup" tabIndex={-1} aria-label={t("trajes.elegir.oculto")} ref={opciones} onKeyDown={conFlechas}>
          {filas.map((fila) => <div key={fila[0]} className="trajes-fila" role="presentation">
            {fila.map((traje) => <button key={traje} type="button" role="radio" className={`traje-opcion${suyo(traje) ? "" : " en-venta"}`} data-traje={traje}
              aria-checked={traje === visto} aria-label={suyo(traje) ? undefined : t("trajes.precio.oculto", { nombre: t(`trajes.${traje}.rotulo`), precio: PRECIO_TRAJE })}
              tabIndex={traje === visto ? 0 : -1} data-gamepad-default={traje === visto || undefined} onClick={() => elegir(traje)}>
              <NoaConTraje traje={traje} />
              <span className="texto-noa pequeno"><Texto clave={`trajes.${traje}.rotulo`} /></span>
              {suyo(traje) ? <span className={`traje-puesto texto-noa pequeno${traje === llevado ? " es-el-suyo" : ""}`}><Texto clave="trajes.puesto.rotulo" /></span>
                : <span className="traje-precio texto-noa"><Pictograma nombre="manzana" />{PRECIO_TRAJE}</span>}
            </button>)}
          </div>)}
        </div>
        {conVenta && <div className="trajes-cuenta">
          {enVenta && <div className="trajes-manzanas" aria-hidden="true">
            {Array.from({ length: PRECIO_TRAJE }, (_, indice) => <span key={indice} className={indice < saldo ? undefined : "es-falta"}><Pictograma nombre="manzana" /></span>)}
          </div>}
          <p className="juntos" role="status">{!enVenta ? t("trajes.titulo.juntos")
            : saldo < PRECIO_TRAJE ? t("trajes.faltan.juntos", { n: PRECIO_TRAJE - saldo }) : t("trajes.cuesta.juntos", { n: PRECIO_TRAJE })}</p>
        </div>}
      </div>
    </div>
  </Ventana>;
}
