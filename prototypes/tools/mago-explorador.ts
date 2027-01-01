/**
 * Explorador de las torres del Mago Puf: comprueba, jugando al azar, que a cada escondite se llega con su caldero en cualquiera de sus sitios
 * (los calderos se barajan) y dice lo que se tarda. Sin dobles ni huidas.
 *   node --experimental-strip-types prototypes/tools/mago-explorador.ts <primera|pompas|alta> [escondite]
 */
import { empezarMago, formaPara, pasoMago, TORRE, TORRE_ALTA, TORRE_POMPAS, type EstadoMago, type Escondite } from "../../src/game/taller/magoPuf.ts";

const torre = { primera: TORRE, pompas: TORRE_POMPAS, alta: TORRE_ALTA }[process.argv[2]] ?? TORRE, SEGUNDOS = 6;
let semilla = 7;
const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
const copia = (e: EstadoMago): EstadoMago => ({ ...e, noa: { ...e.noa, hielos: e.noa.hielos.map((h) => ({ ...h })), llamas: e.noa.llamas.map((l) => ({ ...l })), luces: [], recogidos: [] } });
for (const sitio of Object.keys(torre.escondites) as Escondite[]) if (!process.argv[3] || process.argv[3] === sitio) for (let puesto = 0; puesto < 4; puesto++) {
  const inicio = empezarMago(true, azar, torre), formas = inicio.noa.calderos.map(({ forma }) => forma), suya = formas.indexOf(formaPara(torre, sitio));
  [formas[suya], formas[puesto]] = [formas[puesto], formas[suya]];
  Object.assign(inicio, { sitio }); inicio.noa.calderos = inicio.noa.calderos.map((caldero, i) => ({ ...caldero, forma: formas[i] }));
  const vistos = new Map<string, EstadoMago>(), claves: string[] = [];
  const apuntar = (e: EstadoMago) => { const { x, y, forma, pisa, saltos, llamas, t } = e.noa, k = [Math.round(x / 50), Math.round(y / 50), forma, pisa, saltos, llamas.length > 0].join(), antes = vistos.get(k); if (!antes) claves.push(k); if (!antes || antes.noa.t > t + 1) vistos.set(k, copia(e)); };
  apuntar(inicio);
  let mejor = Infinity;
  const fin = Date.now() + SEGUNDOS * 1000;
  while (Date.now() < fin) {
    const e = copia(vistos.get(claves[Math.floor((azar() < .5 ? 1 - azar() ** 3 : azar()) * claves.length)] ?? claves[0])!);
    for (let i = 0; i < 6 && !e.pillado; i++) {
      const derecha = azar() < .5, mandos = { derecha, izquierda: !derecha && azar() < .85, salto: azar() < .6, fuego: azar() < .25 };
      for (let n = 4 + azar() * 30; n > 0 && !e.pillado; n--) pasoMago(e, mandos, azar);
      if (!e.pillado) apuntar(e);
    }
    if (e.pillado) mejor = Math.min(mejor, e.noa.t);
  }
  console.log(`${sitio}, caldero ${puesto + 1}: ${mejor < Infinity ? `${mejor.toFixed(1)} s` : "NO SE LLEGA"}`);
}
