import type { Catalogo } from "../../index.ts";

export const nieve = {
  previa: {
    nombre: { rotulo: "BOLES DE NEU" },
    regla: { juntos: "Toca qui tregui el cap i la Noa li llançarà una bola. Si te'n llancen una, toca un altre mur per apartar-te. Amb cada encert creix un ninot de neu: fes-los tots tres! Si et toquen, només t'espolses la neu." },
  },
  compas: {
    lanza: { rotulo: "LLANÇA!" },
    aparta: { rotulo: "{pictograma:camina} APARTA'T!" },
    bien: { rotulo: "BE!" },
    uy: { rotulo: "UI!" },
    ojo: { rotulo: "COMPTE!" },
  },
  escena: { oculto: "El cim nevat. Encerts: {n} de {total}. Es llança tocant un mur, o amb les fletxes i la barra espaiadora." },
  resultado: {
    bravo: { juntos: "Els tres ninots de neu estan a punt i l'Ossa Boreal riu sota l'aurora." },
    reto: { juntos: "Que bé que t'apartes! Has aconseguit el marc de flocs." },
  },
  salir: { juntos: "Podràs tornar a jugar amb la neu quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["nieve"];
