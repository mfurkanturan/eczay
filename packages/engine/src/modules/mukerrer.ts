// Mükerrer: aynı etken madde (tam ATC) birden fazla satırda.

import type { Bulgu, Vaka } from "../types";

export function mukerrerKontrol(v: Vaka): Bulgu[] {
  const harita = new Map<string, string[]>();
  for (const ilac of v.ilaclar) {
    for (const atc of new Set(ilac.atc)) {
      harita.set(atc, [...(harita.get(atc) ?? []), ilac.ad]);
    }
  }
  const out: Bulgu[] = [];
  for (const [atc, adlar] of harita) {
    if (adlar.length < 2) continue;
    out.push({
      seviye: "dikkat",
      modul: "mukerrer",
      kuralId: `MUK/${atc}`,
      ilgiliIlaclar: adlar,
      mesaj: `Aynı etken madde (${atc}) ${adlar.length} satırda: ${adlar.join(", ")}.`,
      gerekce: "Aynı etken maddenin birden fazla üründen verilmesi doz aşımına yol açabilir.",
      kaynak: { ad: "Sistem kuralı", referans: "Mükerrer etken madde", gecerlilik: "—" },
      oneri: "Satırlardan birinin gerekli olup olmadığını kontrol edin.",
    });
  }
  return out;
}
