import type { Catalogo } from "../index.ts";

export const mundos = {
  "1": {
    nombre: { rotulo: "POMERES", juntos: "El Prat de les Pomes. Sol, branques amples i pomes cruixents." },
    gato: { rotulo: "MEL" },
  },
  "2": {
    nombre: { rotulo: "GATETS", juntos: "El Bosc dels Gatets. Cuques de llum, cristalls, ratpenats i una cova de lava." },
    gato: { rotulo: "BRUMA" },
  },
  "3": {
    nombre: { rotulo: "LLOPS", juntos: "El Bosc dels Llops. Pins, lluna plena i llops dormilegues que avisen abans de despertar-se." },
    gato: { rotulo: "PI" },
  },
  "8": {
    nombre: { rotulo: "LLACUNA", juntos: "La Llacuna dels Coralls. Un gorg entre els boscos: peixos entremaliats, eriçons i el palau del Senyor Aleta." },
    gato: { rotulo: "PERLA" },
  },
  "4": {
    nombre: { rotulo: "SENGLARS", juntos: "El Bosc dels Senglars. Glans, capçades altes i senglars salvatges." },
    gato: { rotulo: "GLA" },
  },
  "5": {
    nombre: { rotulo: "VAIXELLS", juntos: "La Flota dels Núvols. Vaixells voladors, pirates, lloros i canons." },
    gato: { rotulo: "NUVOL" },
  },
  "6": {
    nombre: { rotulo: "CASTELL", juntos: "El Castell Encantat. Gossets de coure encadenats, trampes amb punxes i fantasmes entremaliats." },
    gato: { rotulo: "LLUNA" },
  },
  "9": {
    nombre: { rotulo: "DINOSAURES", juntos: "L'Illa dels Dinosaures. Selva tropical, aigua perillosa, petits t-rex i pterodàctils juganers." },
    gato: { rotulo: "AMBRE" },
  },
  "10": {
    nombre: { rotulo: "DRACS", juntos: "El Volcà dels Dracs. Lava brillant, cristalls vermells i petits dracs valents." },
    gato: { rotulo: "ESPURNA" },
  },
  "11": {
    nombre: { rotulo: "GEGANTS", juntos: "La Vall dels Gegants. Flors que obren ponts de pètals, gotes de rosada i bestioles gegants." },
    gato: { rotulo: "BOTO" },
  },
  "12": {
    nombre: { rotulo: "GEL", juntos: "La Muntanya de Gel. Neu suau, coves blaves i camins molt relliscosos." },
    gato: { rotulo: "FLOC" },
  },
  "13": {
    nombre: { rotulo: "NADAL", juntos: "El Món del Pare Noel. Neu, follets, joguines i regals per repartir." },
    gato: { rotulo: "ESTRELLA" },
  },
  "14": {
    nombre: { rotulo: "DESERT", juntos: "El Desert dels Miratges. Dunes, oasis, guèisers de sorra i ruïnes daurades." },
    gato: { rotulo: "DUNA" },
  },
  "15": {
    nombre: { rotulo: "TREN", juntos: "El Tren de les Estacions. Andanes, vagons veloços, vapor i una locomotora alegre." },
    gato: { rotulo: "VIA" },
  },
  "16": {
    nombre: { rotulo: "MUSICA", juntos: "El Regne de la Música. Tambors, campanes, ones musicals i un gran teatre brillant." },
    gato: { rotulo: "TEMPO" },
  },
  "17": {
    nombre: { rotulo: "CELESTE", juntos: "El Regne Celeste. Una pujada vertical per núvols màgics fins a la porta de les estrelles." },
    gato: { rotulo: "CELESTE" },
  },
  "18": {
    nombre: { rotulo: "POCIONS", juntos: "El Taller de les Pocions. Calderons de colors que transformen la Noa i una torre plena de sales per pensar." },
    gato: { rotulo: "BOMBOLLA" },
  },
  "19": { gato: { rotulo: "ENGRUNA" } },
  "20": { gato: { rotulo: "BRASA" } },
  "21": { gato: { rotulo: "MELOSA" } },
  "22": { gato: { rotulo: "GEBRE" } },
  "23": { gato: { rotulo: "CORALL" } },
  "7": {
    nombre: { rotulo: "SECRET", juntos: "El Regne Secret. Núvols màgics i columnes d'aire per pujar al costat d'ocells i unicorns." },
    gato: { rotulo: "IRIS" },
  },
} as const satisfies Catalogo["mundos"];
