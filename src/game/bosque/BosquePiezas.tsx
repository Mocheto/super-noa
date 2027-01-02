/** Las piezas de la pantalla del bosque que solo enseñan algo: el tablero, los bocadillos, los carteles y la llegada. */
import "../../textos/zonas/casa";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { ANIMALES, animalesDe, bocadilloBosque, esMejorAmigoBosque, sitiosPorConocer, type BosqueProgress, type IdAnimalBosque, type NecesidadBosque, type Vista } from "./casaBosque.ts";
import { ARTE_BOSQUE, type AnimalDibujo } from "./casaBosqueArte.ts";
import { IconoAnimalito, IconoAro, IconoComida, IconoMiel, IconoPalo, IconoPluma, IconoTronco, RetratoAnimal } from "./casaBosqueDibujos.tsx";
import { reaccionDe } from "./casaBosqueElenco.ts";
import { ANIMALITOS } from "./casaBosqueMejoras.ts";
import { CORAZONES_MEJOR_AMIGO } from "../casa/casaProgreso.ts";
import type { Reacciones } from "./useCuidadosBosque.ts";
import type { Cartel } from "./useMejorasBosque.ts";
import { cssAssetUrl } from "../comun/assets";
import { Ventana } from "../interfaz/Ventana";
import { t, tClave } from "../../textos/index.ts";
import { Boton, Pictograma, Texto } from "../../textos/Texto";

/** Los dibujos de la casa que usan los bocadillos y el menú: la mano, el corazón y los objetos. */
export const ICONOS = {
  "--caricia": cssAssetUrl("./assets/sprites/casa-caricia-v1.webp"),
  "--corazon": cssAssetUrl("./assets/sprites/ui-heart-v1.webp"),
  "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp"),
  "--hiedra": cssAssetUrl(ARTE_BOSQUE.hiedra),
} as CSSProperties;

export const nombreDe = (id: IdAnimalBosque) => tClave(`casa.bosque.animal.${id}.rotulo`);

/** Un botón invisible sobre algo de la escena: con el dedo y con el teclado. */
export const Zona = ({ etiqueta, x, y, ancho, alto, onUsar, onDedo, clase = "" }: { etiqueta: string; x: number; y: number; ancho: number; alto: number; onUsar: () => void; onDedo?: (event: ReactPointerEvent<HTMLButtonElement>) => void; clase?: string }) =>
  <button type="button" className={`bosque-zona ${clase}`} aria-label={etiqueta} style={{ left: x - ancho / 2, top: y - alto / 2, width: ancho, height: alto }} onPointerDown={onDedo} onClick={onUsar} />;

function IconoNecesidad({ bosque, id, necesidad }: { bosque: BosqueProgress; id: IdAnimalBosque; necesidad: NecesidadBosque }) {
  if (necesidad === "mimos") return <i className="casa-objeto is-mano" />;
  const { especie, favorita } = ANIMALES[id];
  if (necesidad === "jugar") {
    if (especie === "oso") return <IconoTronco />;
    if (especie === "ciervo") return <IconoAro lado={44} />;
    if (especie === "lobo") return <IconoPalo lado={44} />;
    return id === "ulu" ? <IconoPluma lado={44} /> : <i className="casa-objeto is-pelota" />;
  }
  if (!animalesDe(bosque)[id]?.favoritaDescubierta) return <i className="casa-objeto is-cuenco" />;
  return favorita === "miel" ? <IconoMiel lado={44} /> : <IconoComida comida={favorita} lado={44} />;
}

type PropsTablero = {
  bosque: BosqueProgress; presentes: readonly IdAnimalBosque[]; levelStats: Parameters<typeof sitiosPorConocer>[1]; acostando: boolean;
  onVer: (id: IdAnimalBosque) => void; onVista: (vista: Vista) => void;
};
/** Encima de la escena, en la tableta vertical: una ficha por amigo del bosque y, por los que faltan, otra con su silueta que lleva a su sitio. */
export function TableroBosque({ bosque, presentes, levelStats, acostando, onVer, onVista }: PropsTablero) {
  const faltan = sitiosPorConocer(bosque, levelStats);
  return <nav className={`casa-tablero bosque-tablero${presentes.length + faltan.length > 6 ? " is-lleno" : ""}`} aria-label={t("casa.bosque.tablero.oculto")} style={ICONOS}>
    {presentes.map((id) => {
      const animal = animalesDe(bosque)[id]!;
      const pide = acostando ? null : bocadilloBosque(animal);
      return <button key={id} type="button" className="casa-tablero-ficha" onClick={() => onVer(id)}
        aria-label={t("casa.bosque.ficha.oculto", { nombre: nombreDe(id), corazones: animal.corazones })}>
        <span className="casa-tablero-cara bosque-cara" aria-hidden="true"><RetratoAnimal id={id} lado={80} /></span>
        {pide && <span className="casa-tablero-pide" role="img" aria-label={t("casa.bosque.pide.oculto")}><IconoNecesidad bosque={bosque} id={id} necesidad={pide} /></span>}
        <span className="texto-noa pequeno casa-tablero-nombre" aria-hidden="true">{nombreDe(id)}</span>
        <span className="casa-tablero-corazones" aria-hidden="true">
          {esMejorAmigoBosque(animal) ? <Pictograma nombre="reto" /> : Array.from({ length: CORAZONES_MEJOR_AMIGO }, (_, indice) => <i key={indice} className={indice < animal.corazones ? "is-lleno" : ""} />)}
        </span>
      </button>;
    })}
    {faltan.map(({ vista, cara, abierta }) => <button key={vista} type="button" className="casa-tablero-ficha is-por-conocer" disabled={!abierta} onClick={() => onVista(vista)}
      aria-label={vista === "copas" ? t("casa.bosque.subir.oculto") : t(`casa.bosque.salida.${vista}.${abierta ? "ir" : "tapada"}.oculto`)}>
      <span className="casa-tablero-cara bosque-cara" aria-hidden="true"><RetratoAnimal id={cara} lado={80} /></span>
      {!abierta && <span className="casa-tablero-puerta" aria-hidden="true"><Pictograma nombre="cerrado" /></span>}
      <span className="texto-noa pequeno casa-tablero-nombre" aria-hidden="true"><Texto clave={`casa.bosque.salida.${vista}.rotulo`} /></span>
    </button>)}
  </nav>;
}

type PropsSobre = {
  bosque: BosqueProgress; animales: readonly AnimalDibujo[]; reacciones: Reacciones; ahora: number; coro: boolean;
  duerme: (animal: AnimalDibujo) => boolean;
  puedePedir: (animal: AnimalDibujo) => boolean;
};
/** Bocadillos, respuestas y rótulos, sobre cada uno. */
export function SobreLosAnimales({ bosque, animales, reacciones, ahora, coro, duerme, puedePedir }: PropsSobre) {
  return animales.map((d) => {
    const reaccion = reaccionDe(reacciones, d.id, ahora);
    const pide = !duerme(d) && puedePedir(d) && !reaccion ? bocadilloBosque(animalesDe(bosque)[d.id]) : null;
    const arriba = d.y - (d.id === "ulu" || d.id === "castana" || d.id === "mora" ? 190 : 135);
    return <div key={d.id} className="bosque-sobre" style={{ left: d.x, top: arriba }}>
      {pide && <span className="casa-bocadillo bosque-bocadillo" aria-hidden="true"><IconoNecesidad bosque={bosque} id={d.id} necesidad={pide} /></span>}
      {reaccion?.nam && <span className="casa-nam texto-noa" aria-hidden="true"><Texto clave="casa.comida.nam.rotulo" /></span>}
      {reaccion?.ahoraNo && <span className="bosque-no" aria-hidden="true"><Pictograma nombre="espera" /></span>}
      {reaccion?.corazon && <span className="casa-corazon" aria-hidden="true" />}
      {coro && ANIMALES[d.id].especie === "lobo" && <span className="bosque-grito texto-noa pequeno" aria-hidden="true"><Texto clave="casa.bosque.aullido.rotulo" /></span>}
      {d.id === "ulu" && reaccion?.pose === "jugar" && <span className="bosque-grito texto-noa pequeno" aria-hidden="true"><Texto clave="casa.bosque.ulular.rotulo" /></span>}
    </div>;
  });
}

function claveDelCartel(tipo: Cartel["tipo"]) {
  switch (tipo) {
    case "donde": return "casa.bosque.escondite.donde.rotulo";
    case "pillado": return "casa.bosque.escondite.pillado.rotulo";
    case "amigo": return "casa.bosque.mejorAmigo.rotulo";
    case "aprendido": return "casa.bosque.truco.aprendido.rotulo";
    case "pata": case "voltereta": case "loca": case "salto": case "baile": return `casa.bosque.truco.${tipo}.rotulo` as const;
    default: return `casa.bosque.linterna.${tipo}.rotulo` as const;
  }
}
export function CartelBosque({ cartel, bajo }: { cartel: Cartel; bajo: boolean }) {
  const tarjeta = cartel.tipo === "amigo" || cartel.tipo === "aprendido";
  return <div className={`bosque-cartel${tarjeta ? " is-tarjeta" : ""}${bajo ? " is-bajo" : ""}`} role="status">
    {tarjeta && cartel.id && <RetratoAnimal id={cartel.id} lado={72} />}
    <p className="texto-noa"><Texto clave={claveDelCartel(cartel.tipo)} /></p>
  </div>;
}

/** Los animalitos que ha ido encontrando la linterna. */
export function ColeccionLinterna({ vistos }: { vistos: BosqueProgress["linterna"] }) {
  return <div className="bosque-coleccion" role="img" aria-label={t("casa.bosque.linterna.coleccion.oculto", { vistos: vistos?.length ?? 0, total: ANIMALITOS.length })}>
    {ANIMALITOS.map((id) => <span key={id} className={vistos?.includes(id) ? "is-visto" : ""}><IconoAnimalito id={id} lado={44} /></span>)}
  </div>;
}

const FAMILIAS = { lobo: "lobos", ciervo: "ciervos", oso: "osos" } as const;
export function LlegadaBosque({ llegando, onRecibir }: { llegando: readonly IdAnimalBosque[]; onRecibir: () => void }) {
  const familia = (Object.keys(FAMILIAS) as (keyof typeof FAMILIAS)[]).find((especie) => llegando.every((id) => ANIMALES[id].especie === especie));
  const quien = llegando.length === 1 && llegando[0] === "ulu" ? "buho" : familia ? FAMILIAS[familia] : "zorros";
  return <Ventana id="bosque-llegada" titulo="casa.bosque.llegada.titulo.rotulo" celebracion onClose={onRecibir}
    botones={<Boton tipo="seguir" clave="casa.bosque.llegada.sigue.rotulo" data-gamepad-default onClick={onRecibir} />}>
    <div className="ventana-dibujo bosque-llegada-dibujo">{llegando.map((id) => <RetratoAnimal key={id} id={id} lado={110} />)}</div>
    <p className="juntos">{tClave(`casa.bosque.llegada.${quien}.juntos`)}</p>
  </Ventana>;
}
