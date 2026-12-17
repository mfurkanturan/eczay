// Bilgi tabanı paketi (A1: JSON). İleride kb-builder bu dosyaları kaynaklardan üretecek.
import type { BilgiTabani } from "../packages/engine/src/types";
import meta from "./meta.json";
import urunler from "./urunler.json";
import etkilesimler from "./etkilesimler.json";
import sutKurallari from "./sut-kurallari.json";
import yasKurallari from "./yas-kurallari.json";

export const bilgiTabani: BilgiTabani = {
  surum: meta.surum,
  urunler,
  etkilesimler: etkilesimler as BilgiTabani["etkilesimler"],
  sutKurallari: sutKurallari as BilgiTabani["sutKurallari"],
  yasKurallari: yasKurallari as BilgiTabani["yasKurallari"],
};

export const bilgiTabaniUyari: string = meta.uyari;
