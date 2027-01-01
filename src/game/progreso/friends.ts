import "../../textos/zonas/amigos.ts";
import { conTextos } from "../../textos/index.ts";
import { friendData, type FriendDatos } from "./friendData.ts";

/** Los animales amigos con su nombre: los usan los visitantes de la casa y los encargos. */
export type { FriendFood } from "./friendData.ts";
export type FriendEntry = FriendDatos & { name: string };

export const friendCatalog: FriendEntry[] = friendData.map((amigo) => conTextos({ ...amigo }, { name: `amigos.${amigo.kind}.nombre.rotulo` }) as FriendEntry);
