// OrganKontrol: böbrek, karaciğer, gebelik ve emzirme uygunsuzlukları.

import type { BilgiTabani, Bulgu, OrganKural, Seviye, Vaka } from "../types";
import { atcUyar, gecerliMi, kaynakYaz, tumAtc } from "./ortak";

const AD = { bobrek: "böbrek", karaciger: "karaciğer yetmezliği", gebelik: "gebelik", emzirme: "emzirme" } as const;
const AGIRLIK: Record<Seviye, number> = { engelleyici: 0, dikkat: 1, bilgi: 2 };

export function organKontrol(v: Vaka, bt: BilgiTabani): Bulgu[] {
  const out: Bulgu[] = [];
  const egfr = v.lab.eGFR;
  const egfrsiz: Array<{ ad: string; k: OrganKural }> = [];

  for (const ilac of v.ilaclar) {
    if (ilac.durum !== "eslesti") continue;
    const kurallar = (bt.organKurallari ?? []).filter(
      (k) => gecerliMi(k.gecerlilik, v.degerlendirmeTarihi) && tumAtc(ilac).some((a) => atcUyar(a, k.atcOnek)),
    );
    const uygun = (k: OrganKural) => {
      if (k.durum === "bobrek") return egfr !== undefined && k.egfrAlt !== undefined && egfr < k.egfrAlt;
      if (k.durum === "karaciger") return !!v.karacigerYetmezligi;
      if (k.durum === "emzirme") return !!v.emzirme;
      return !!v.gebelik && (!k.trimester || !v.trimester || k.trimester.includes(v.trimester));
    };

    for (const durum of Object.keys(AD) as Array<keyof typeof AD>) {
      // Aynı durum için birden çok eşik varsa en ağır olan gösterilir.
      const k = kurallar
        .filter((x) => x.durum === durum && uygun(x))
        .sort((a, b) => AGIRLIK[a.seviye] - AGIRLIK[b.seviye])[0];
      if (!k) continue;
      // Kural belirli trimestere özgü ama trimester girilmediyse engel denmez.
      const belirsiz = durum === "gebelik" && !!k.trimester && !v.trimester;
      out.push({
        seviye: belirsiz && k.seviye === "engelleyici" ? "dikkat" : k.seviye,
        modul: "organ",
        kuralId: k.id,
        ilgiliIlaclar: [ilac.ad],
        mesaj: `${ilac.ad} (${AD[durum]}${durum === "bobrek" ? `, eGFR ${egfr}` : ""}): ${k.mesaj}${belirsiz ? " Gebeliğin kaçıncı döneminde olduğunu seçmedin." : ""}`,
        gerekce: k.mesaj,
        kaynak: kaynakYaz(k.kaynak, k.gecerlilik),
        ...(k.oneri ? { oneri: k.oneri } : {}),
        kuralDurumu: "taslak",
      });
    }

    const bobrek = kurallar.find((k) => k.durum === "bobrek");
    if (egfr === undefined && bobrek) egfrsiz.push({ ad: ilac.ad, k: bobrek });
  }

  // eGFR girilmediyse böbrek kuralı olan ilaçları tek maddede söyle (P7): sessiz kalma, ekranı da doldurma.
  const ilk = egfrsiz[0];
  if (ilk)
    out.push({
      seviye: "bilgi",
      modul: "organ",
      kuralId: "ORG/egfr-yok",
      ilgiliIlaclar: egfrsiz.map((e) => e.ad),
      mesaj: `${egfrsiz.map((e) => e.ad).join(", ")}: bu ilaçta böbreğe bakmak gerek. Böbrek tahlili (eGFR) yazmadığın için bakamadım.`,
      gerekce: "Sorun yok demek değil.",
      kaynak: kaynakYaz(ilk.k.kaynak, ilk.k.gecerlilik),
      oneri: "Biliyorsan eGFR sayısını yaz.",
    });
  return out;
}
