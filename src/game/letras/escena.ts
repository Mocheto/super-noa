type Sitio = { /** Veces el tamaño de Noa. */ talla: number; /** En el cielo, y no en el suelo. */ alto?: boolean };

/** Cómo entra cada dibujo en las escenas de las historias; el que no está, como Noa. */
const SITIOS: Readonly<Record<string, Sitio>> = {
  oso: { talla: 1.15 }, lobo: { talla: 0.95 }, sirena: { talla: 1.05 }, pulpo: { talla: 0.95 }, dragon: { talla: 1.25 }, dino: { talla: 1.25 }, barco: { talla: 1.25 }, isla: { talla: 1.25 }, lancha: { talla: 1.1 }, volcan: { talla: 1.3 },
  gato: { talla: 0.75 }, raton: { talla: 0.6 }, mapa: { talla: 0.7 }, bandera: { talla: 0.75 }, manzana: { talla: 0.45 }, corazon: { talla: 0.5 }, cometa: { talla: 0.8, alto: true }, perro: { talla: 0.85 }, rana: { talla: 0.7 }, tortuga: { talla: 0.8 }, pez: { talla: 0.65 }, loro: { talla: 0.8 }, pollito: { talla: 0.65 }, huevo: { talla: 0.75 }, caja: { talla: 0.85 },
  uva: { talla: 0.5 }, seta: { talla: 0.5 }, flor: { talla: 0.6 }, rosa: { talla: 0.55 }, fresa: { talla: 0.5 }, tomate: { talla: 0.5 }, naranja: { talla: 0.5 }, lupa: { talla: 0.55 }, llave: { talla: 0.6 }, joya: { talla: 0.6 }, hoja: { talla: 0.7 }, chocolate: { talla: 0.55 },
  sol: { talla: 0.7, alto: true }, luna: { talla: 0.8, alto: true }, globo: { talla: 0.7, alto: true }, cohete: { talla: 1, alto: true },
};
export const enEscena = (dibujo: string): Sitio => SITIOS[dibujo] ?? { talla: 1 };
