/**
 * La ventana del puesto de manzanas: el saldo, tres comidas y tres juguetes. Tocar uno lo elige y enseña su precio con
 * manzanas dibujadas, en filas de diez (las que faltan, en silueta); se compra con un segundo toque, en COMPRA.
 */
import "../../textos/zonas/casa";
import { useState } from "react";
import { DibujoEspecial } from "./PuestoCasa";
import { CASTILLO, PROYECTOR, TREN } from "./casaPuesto";
import { cssAssetUrl } from "../comun/assets";
import { Ventana } from "../interfaz/Ventana";
import { ARTICULOS, esJuguete, impedimento, MAX_ESPECIAL, PRECIOS, quedan, saldoDe, type Articulo, type Juguete, type PuestoProgress } from "../progreso/puesto";
import { t } from "../../textos/index.ts";
import { Boton, Pictograma, Texto } from "../../textos/Texto";

const IMAGEN_JUGUETE: Readonly<Record<Juguete, string>> = { castillo: CASTILLO.imagen, proyector: PROYECTOR.imagen, tren: TREN.imagen };

function DibujoArticulo({ articulo }: { articulo: Articulo }) {
  return esJuguete(articulo) ? <i className="casa-puesto-juguete" aria-hidden="true" style={{ backgroundImage: cssAssetUrl(IMAGEN_JUGUETE[articulo]) }} />
    : <DibujoEspecial especial={articulo} />;
}

export function VentanaPuesto({ puesto, total, onComprar, onCerrar }: {
  puesto: PuestoProgress | undefined;
  /** Las manzanas de siempre; el saldo sale de aquí y de lo gastado. */
  total: number;
  onComprar: (articulo: Articulo) => void;
  onCerrar: () => void;
}) {
  const [elegido, setElegido] = useState<Articulo | null>(null);
  const saldo = saldoDe(puesto, total);
  const pega = elegido && impedimento(puesto, total, elegido);
  const precio = elegido ? PRECIOS[elegido] : 0;
  return <Ventana id="casa-puesto" titulo="casa.puesto.titulo.rotulo" className="casa-ventana-puesto" onClose={onCerrar}
    botones={<>
      <Boton tipo="seguir" clave="casa.puesto.compra.rotulo" disabled={!elegido || pega !== null} onClick={() => { if (elegido) onComprar(elegido); }} />
      <Boton clave="casa.puesto.vuelve.rotulo" data-gamepad-back onClick={onCerrar} />
    </>}>
    <p className="casa-puesto-saldo texto-noa" role="status" aria-label={t("casa.puesto.saldo.oculto", { cuantas: saldo })}><Pictograma nombre="manzana" />{saldo}</p>
    <div className="casa-puesto-cosas">
      {ARTICULOS.map((articulo) => {
        const suyo = esJuguete(articulo) && impedimento(puesto, total, articulo) === "tuyo";
        const guardadas = esJuguete(articulo) ? 0 : quedan(puesto, articulo);
        return <button key={articulo} type="button" aria-pressed={elegido === articulo} onClick={() => setElegido(articulo)}
          className={`casa-ficha casa-puesto-cosa${elegido === articulo ? " is-elegida" : ""}${suyo ? " is-tuya" : ""}`}
          aria-label={t(suyo ? "casa.puesto.cosa.tuya.oculto" : "casa.puesto.cosa.precio.oculto", { nombre: t(`casa.puesto.${articulo}.juntos`), precio: PRECIOS[articulo] })}>
          <DibujoArticulo articulo={articulo} />
          <span className="texto-noa pequeno"><Texto clave={`casa.puesto.${articulo}.rotulo`} /></span>
          <span className="casa-puesto-precio texto-noa">{suyo ? <Pictograma nombre="si" /> : <><Pictograma nombre="manzana" />{PRECIOS[articulo]}</>}</span>
          {guardadas > 0 && <b key={guardadas} className="casa-cuantas texto-noa">{guardadas}</b>}
        </button>;
      })}
    </div>
    <div className="casa-puesto-cuenta" aria-hidden="true">
      {elegido && pega !== "tuyo" && Array.from({ length: precio }, (_, indice) => <span key={indice} className={indice < saldo ? undefined : "is-falta"}><Pictograma nombre="manzana" /></span>)}
    </div>
    <p className="juntos">{!elegido ? t("casa.puesto.elige.juntos")
      : pega === "tuyo" ? t("casa.puesto.tuyo.juntos")
        : pega === "lleno" ? t("casa.puesto.lleno.juntos", { maximo: MAX_ESPECIAL })
          : pega === "faltan" ? t("casa.puesto.faltan.juntos", { n: precio - saldo })
            : t(`casa.puesto.${elegido}.que.juntos`)}</p>
  </Ventana>;
}
