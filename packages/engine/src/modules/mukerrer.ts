// Mükerrer: aynı etken madde (tam ATC) birden fazla satırda. Kombine ürünlerin bileşenleri de sayılır.

import type { Bulgu, Vaka } from "../types";
import { tumAtc } from "./ortak";

/** Sınıf adları ("diuretics" gibi) aynı maddeyi göstermez; mükerrer sayılmaz. */
const SINIF_ADI = /combination|diuretics|thiazides|inhibitor|estrogen|progestogen|antiinfectives|antibiotics|antiseptics|psycholeptics|corticosteroids|agents|drugs|preparations|analgesics|vitamin|mineral|electrolytes|carbohydrates|amino acids|various/;

export function mukerrerKontrol(v: Vaka): Bulgu[] {
  // etken (ATC; kodu yoksa bileşen adı) → geçtiği satırlar
  const harita = new Map<string, number[]>();
  v.ilaclar.forEach((ilac, satir) => {
    const adlar = (ilac.bilinmeyenBilesen ?? []).filter((b) => !SINIF_ADI.test(b));
    for (const etken of new Set([...tumAtc(ilac), ...adlar])) harita.set(etken, [...(harita.get(etken) ?? []), satir]);
  });
  // Aynı satırlarda birden çok etken tekrarlanıyorsa (aynı kombine iki kez) tek bulgu çıkar.
  const gruplar = new Map<string, { satirlar: number[]; etkenler: string[] }>();
  for (const [etken, satirlar] of harita) {
    if (satirlar.length < 2) continue;
    const g = gruplar.get(satirlar.join()) ?? { satirlar, etkenler: [] };
    g.etkenler.push(etken);
    gruplar.set(satirlar.join(), g);
  }
  return [...gruplar.values()].map(({ satirlar, etkenler }) => {
    const adlar = satirlar.map((i) => v.ilaclar[i]!.ad);
    return {
      seviye: "dikkat",
      modul: "mukerrer",
      kuralId: `MUK/${etkenler[0]}`,
      ilgiliIlaclar: adlar,
      mesaj: `Aynı etken madde (${etkenler.join(", ")}) ${adlar.length} satırda: ${adlar.join(", ")}.`,
      gerekce: "Aynı etken maddenin birden fazla üründen verilmesi doz aşımına yol açabilir.",
      kaynak: { ad: "Sistem kuralı", referans: "Mükerrer etken madde", gecerlilik: "—" },
      oneri: "Satırlardan birinin gerekli olup olmadığını kontrol edin.",
    };
  });
}
