import type { Catalogo } from "../../index.ts";

export const oso = {
  titulo: { rotulo: "L'OS LLAMINER" },
  regla: { juntos: "L'os vol robar la mel dels pots. Mira a quin va la seva grapa i de quin color és el coixinet. Agafa pol·len d'aquest color i, quan obri la mà, toca-la: pessigolles! Compte, que a vegades t'enganya!" },
  aviso: {
    duda: { rotulo: "O NO?" },
    tantea: { rotulo: "CORRE!" },
    relame: { rotulo: "QUE BONA!" },
    risa: { rotulo: "HI HI HI!" },
    color: { rotulo: "AQUEST COLOR NO" },
    puno: { rotulo: "ENCARA NO" },
    fiesta: { rotulo: "HA HA HA!" },
  },
  guia: {
    polen: { rotulo: "AGAFA AQUEST POLLEN" },
    gota: { rotulo: "SALTA A LA GOTA" },
    tarro: { rotulo: "ESPERA AQUI" },
    zarpa: { rotulo: "TOCA LA GRAPA" },
  },
  escena: { oculto: "El rusc de l'Os Llaminer. Li has fet pessigolles {n} de {total} vegades." },
  bravo: { juntos: "L'os riu tant que ja no vol robar. Ara demana la mel si us plau." },
  reto: { juntos: "Gairebé no ha robat mel! Has aconseguit el marc de mel." },
  salir: { juntos: "Podràs tornar a fer pessigolles a l'os quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["oso"];
