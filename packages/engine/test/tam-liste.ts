// Tam TİTCK listesi depoda yoktur; `npm run urun:derle` ile yerelde üretilmişse testlerde kullanılır.
import { bilgiTabani as ornek } from "../../../kb";
import { urunlereCevir, type TitckSatiri } from "../../../kb/titck.mjs";

// @ts-ignore — import.meta.glob derleyicisi Vite'tır.
const yerel = import.meta.glob("../../../kb/yerel/urunler-titck.json", { eager: true, import: "default" }) as Record<string, TitckSatiri[]>;
const satirlar = Object.values(yerel)[0];

export const listeVar = !!satirlar;
export const bilgiTabani = { ...ornek, urunler: [...ornek.urunler, ...urunlereCevir(satirlar ?? [])] };
