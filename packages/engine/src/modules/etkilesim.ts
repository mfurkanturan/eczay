// Etkileşim: tüm ilaç ikilileri için matris araması. n ilaç → n(n−1)/2 kontrol.

import type { BilgiTabani, Bulgu, Vaka } from "../types";
import { gecerliMi, kaynakYaz, tumAtc } from "./ortak";

export function etkilesimKontrol(v: Vaka, bt: BilgiTabani): Bulgu[] {
  const out: Bulgu[] = [];
  const kurallar = bt.etkilesimler.filter((k) => gecerliMi(k.gecerlilik, v.degerlendirmeTarihi));
  const gorulen = new Set<string>();

  for (let i = 0; i < v.ilaclar.length; i++) {
    for (let j = i + 1; j < v.ilaclar.length; j++) {
      const a = v.ilaclar[i]!;
      const b = v.ilaclar[j]!;
      for (const k of kurallar) {
        const eslesir = tumAtc(a).some((x) =>
          tumAtc(b).some(
            (y) =>
              (x.startsWith(k.atcA) && y.startsWith(k.atcB)) ||
              (x.startsWith(k.atcB) && y.startsWith(k.atcA)),
          ),
        );
        const anahtar = `${k.id}|${i}|${j}`;
        if (!eslesir || gorulen.has(anahtar)) continue;
        gorulen.add(anahtar);
        out.push({
          seviye: k.seviye,
          modul: "etkilesim",
          kuralId: k.id,
          ilgiliIlaclar: [a.ad, b.ad],
          mesaj: `${a.ad} + ${b.ad}: ${k.mekanizma}`,
          gerekce: k.mekanizma,
          kaynak: kaynakYaz(k.kaynak, k.gecerlilik),
          oneri: k.oneri,
          ...(k.ornek ? { kuralDurumu: "ornek" as const } : {}),
        });
      }
    }
  }
  return out;
}
