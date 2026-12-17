import type { Urun } from "../packages/engine/src/types";

/** [barkod, ad, atc, etken adı, güç mg, bileşenler?] */
export type TitckSatiri = [string, string, string, string, number, Array<[string, string[]]>?];
export function satirlariOku(buf: Uint8Array, ac: (veri: Uint8Array) => Promise<Uint8Array> | Uint8Array): Promise<Array<Record<string, string>>>;
export function derle(satirlar: Array<Record<string, string>>, ornekUrunler: Urun[]): TitckSatiri[];
export function urunlereCevir(satirlar: TitckSatiri[]): Urun[];
export function gucOku(ad: string, atcAdi: string): number;
