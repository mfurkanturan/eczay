// YaşKontrol: yaşlı ve pediatrik uygunsuzluklar.

import type { BilgiTabani, Bulgu, Vaka } from "../types";
import { atcUyar, gecerliMi, kaynakYaz, tumAtc } from "./ortak";

export function yasKontrol(v: Vaka, bt: BilgiTabani): Bulgu[] {
  if (!v.yas) return [];
  const yil = v.yas.yil;
  const out: Bulgu[] = [];

  for (const ilac of v.ilaclar) {
    if (ilac.durum !== "eslesti") continue;
    for (const k of bt.yasKurallari) {
      if (!gecerliMi(k.gecerlilik, v.degerlendirmeTarihi)) continue;
      if (!tumAtc(ilac).some((a) => atcUyar(a, k.atcOnek))) continue;
      if (k.yasAlt !== undefined && yil < k.yasAlt) continue;
      if (k.yasUst !== undefined && yil > k.yasUst) continue;
      out.push({
        seviye: k.seviye,
        modul: "yas",
        kuralId: k.id,
        ilgiliIlaclar: [ilac.ad],
        mesaj: `${ilac.ad} (hasta ${yil} yaş): ${k.mesaj}`,
        gerekce: k.mesaj,
        kaynak: kaynakYaz(k.kaynak, k.gecerlilik),
        ...(k.oneri ? { oneri: k.oneri } : {}),
        ...(k.ornek ? { kuralDurumu: "ornek" as const } : {}),
      });
    }
  }
  return out;
}
