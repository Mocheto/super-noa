/** Los suelos de las pantallas vistas desde arriba (D-4 y D-5). Las letras se explican en `suelo.ts`. */
import type { SalaSuelo } from "./suelo.ts";

/** Una ola: cada turno, una fila más abajo es lava. */
const OLA = ["a", "b", "c", "d", "e", "f", "g"];

export const SUELOS: Record<"D-4" | "D-5", readonly SalaSuelo[]> = {
  "D-4": [
    // La lava no se mueve: se aprende a andar y a pisar las azules.
    { id: "d4s1", truco: "azul", filas: [
      "##*##~~",
      "#~~~##~",
      "##~~~#*",
      "~#*~~##",
      "~~#~~#~",
      "*~##~#~",
      "#~~####",
      "####~~*",
      "~~#I#~~",
    ], guindillas: [[0, 0], [5, 4], [1, 7]] },
    // Dos mitades que se turnan, con rocas en medio para esperar.
    { id: "d4s2", truco: "tiembla", turno: 3, turnos: ["a", "b"], filas: [
      "*#####*",
      "aaa#bbb",
      "aaa#bbb",
      "#######",
      "bBb#aAa",
      "bbb#aaa",
      "#######",
      "aaa#bbb",
      "###I###",
    ], guindillas: [[1, 1], [5, 1], [3, 3]] },
    // La ola: se espera en un hueco de roca a que pase.
    { id: "d4s3", truco: "ola", turno: 1, turnos: OLA, filas: [
      "##*#*##",
      "aaaaaaa",
      "b#bbb#b",
      "ccc#ccc",
      "dD#d#Dd",
      "eee#eee",
      "f#fff#f",
      "gggGggg",
      "###I###",
    ], guindillas: [[3, 1], [3, 4], [6, 6]] },
    // Según se pisa, se vuelve lava.
    { id: "d4s4", truco: "hunde", filas: [
      "~~#*#~~",
      "~.....~",
      "..o.o..",
      ".......",
      "#..#..#",
      ".......",
      "o.....o",
      "~.....~",
      "~~#I#~~",
    ], guindillas: [[0, 2], [6, 2], [3, 5]] },
  ],
  "D-5": [
    // El camino se ve un momento y luego lo tapa la ceniza.
    { id: "d5s1", truco: "recuerda", filas: [
      "~~#*#~~",
      "!!!?!!!",
      "!??+!!!",
      "!?!!!!!",
      "##*####",
      "!!!!?!!",
      "!!??+!!",
      "!!?!!!!",
      "~##I#~~",
    ], guindillas: [[1, 3], [2, 6], [6, 4]] },
    // Tres grupos en diagonal. Entre lava y lava hay un respiro: sin él, la lava solo dejaría andar hacia un lado.
    { id: "d5s2", truco: "tiembla", turno: 1.8, turnos: ["a", "", "b", "", "c", ""], filas: [
      "##*#*##",
      "abcabca",
      "bcAbcab",
      "cab#abc",
      "abcabCa",
      "bCabcab",
      "cab#abc",
      "abcabca",
      "###I###",
    ], guindillas: [[0, 1], [6, 2], [2, 5]] },
    // La ola va de lado, y las losas del medio se hunden.
    { id: "d5s3", truco: "ola", turno: 1, turnos: ["a", "b", "c", "d", "e", "", ""], filas: [
      "#*###*#",
      "#abcde#",
      "#abCde#",
      "#abcde#",
      "###.###",
      "~o...o~",
      "~.....~",
      "~..o..~",
      "##.I.##",
    ], guindillas: [[3, 1], [1, 6], [5, 6]] },
    // El remate: todo junto.
    { id: "d5s4", truco: "todo", turno: 2.6, turnos: ["a", "b"], filas: [
      "#*#~#*#",
      "aab~baa",
      "abB~Bba",
      "###.###",
      "~...o.~",
      "###.###",
      "!?!#!?!",
      "!+?#?+!",
      "~~#I#~~",
    ], guindillas: [[0, 0], [6, 0], [1, 4], [3, 6]] },
  ],
};
