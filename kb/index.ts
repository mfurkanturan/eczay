// Bilgi tabanı paketi (A1: JSON). İleride kb-builder bu dosyaları kaynaklardan üretecek.
import type { BilgiTabani } from "../packages/engine/src/types";
import meta from "./meta.json";
import ornekUrunler from "./urunler.json";
import etkilesimler from "./etkilesimler.json";
import sutKurallari from "./sut-kurallari.json";
import yasKurallari from "./yas-kurallari.json";
import organKurallari from "./organ-kurallari.json";
import { urunlereCevir, type TitckSatiri } from "./titck.mjs";

// SUT metni kombine ürünleri AÇIKÇA kapsayan kurallar. Listede olmayan kural, yalnız bileşenden
// eşleşirse elle kontrol maddesi üretir. Listeye ekleme kaynak metne bakılarak yapılır.
const KOMBINE_DAHIL = new Set([
  // 4.2.28.A-1(4): "… dozları (kombinasyonları dahil)"
  "SUT-4.2.28-A1-YD-ROSU", "SUT-4.2.28-A1-YD-ATOR", "SUT-4.2.28-A1-YD-SIMV", "SUT-4.2.28-A1-YD-PRAV", "SUT-4.2.28-A1-YD-FLUV",
  // 4.2.15.A: "Klopidogrel (kombinasyonları dahil)"
  "SUT-4.2.15-A-KLOP",
  // 4.2.38(4) ve (6): "… diğer oral antidiyabetiklerle kombine preperatları"
  "SUT-4.2.38-4-DPP4", "SUT-4.2.38-6-SGLT2",
]);

// DDInter yalnız bu bilgisayarda bulunur (kb/yerel depoya girmez); dosya yoksa tablo boş kalır.
// @ts-ignore — import.meta.glob derleyicisi Vite'tır.
const yerel = import.meta.glob("./yerel/etkilesim-ddinter.json", { eager: true, import: "default" }) as Record<string, BilgiTabani["genisEtkilesim"]>;

// Aynı ATC kodunda farklı kullanım için satılan ürünler: kural bunlara uygulanmaz.
const AD_HARIC: Record<string, string[]> = {
  // Denosumab 120 mg kanser içindir; osteoporoz kuralı 60 mg formunundur.
  "SUT-4.2.17.A-DENOSUMAB": ["xgeva", "120 mg"],
  // Onkolojide kullanılan ibandronat osteoporoz kuralına girmez.
  // Zoledronik asidin kanser formu (4 mg) da öyle; osteoporoz formu 5 mg/100 ml'dir.
  "SUT-4.2.17.A-BIFOSFONAT": ["bondronat", "6 mg/6", "zometa", "4 mg/"],
  // Nebül formu SUT 4.2.24.A(11), B(13): tüm hekimler raporsuz 1 kutu yazar; branş kısıtı yok.
  "SUT-4.2.24-LABA": ["nebul", "nebül"],
  // Klindamisin + tretinoin, SUT'ta sayılan kısıtlı karışımlardan değil.
  "SUT-EK4E-AKNE-KREM": ["clindatre"],
};

export const bilgiTabani: BilgiTabani = {
  genisEtkilesim: Object.values(yerel)[0],
  surum: meta.surum,
  urunler: ornekUrunler,
  etkilesimler: etkilesimler as BilgiTabani["etkilesimler"],
  sutKurallari: (sutKurallari as BilgiTabani["sutKurallari"]).map((k) =>
    ({ ...k, ...(KOMBINE_DAHIL.has(k.id) ? { kombineDahil: true } : {}), ...(AD_HARIC[k.id] ? { adHaric: AD_HARIC[k.id] } : {}) }),
  ),
  yasKurallari: yasKurallari as BilgiTabani["yasKurallari"],
  organKurallari: organKurallari as BilgiTabani["organKurallari"],
};

export const bilgiTabaniUyari: string = meta.uyari;

/** Yalnızca örnek ürünlerle: kural testleri, haftalık değişen ürün listesine bağlı kalmasın. */
export const ornekBilgiTabani: BilgiTabani = { ...bilgiTabani, urunler: ornekUrunler, genisEtkilesim: undefined };

/** Kullanıcının kendi yüklediği TİTCK listesi örneklerin arkasına eklenir (eşit eşleşmede örnek kayıt gösterilir). */
export function urunListesiKur(satirlar: TitckSatiri[]) {
  bilgiTabani.urunler = [...ornekUrunler, ...urunlereCevir(satirlar)];
}
