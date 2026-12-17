// RaporKontrol (SUT): MVP'nin çekirdek modülü. Bkz. §4.4

import { metniNormallestir } from "../normalize";
import type { BilgiTabani, Bulgu, Seviye, Vaka } from "../types";
import { atcUyar, gecerliMi, gunFarki, kaynakYaz, trTarih } from "./ortak";

export function raporKontrol(v: Vaka, bt: BilgiTabani): Bulgu[] {
  const out: Bulgu[] = [];
  const tarih = v.degerlendirmeTarihi;

  for (const ilac of v.ilaclar) {
    if (ilac.durum !== "eslesti") continue;

    const kurallar = bt.sutKurallari.filter(
      (k) => gecerliMi(k.gecerlilik, tarih) && ilac.atc.some((a) => atcUyar(a, k.atcOnek)),
    );

    for (const k of kurallar) {
      const ekle = (alt: string, seviye: Seviye, mesaj: string, oneri?: string) =>
        out.push({
          seviye,
          modul: "rapor",
          kuralId: `${k.id}/${alt}`,
          ilgiliIlaclar: [ilac.ad],
          mesaj,
          gerekce: k.ad,
          kaynak: kaynakYaz(k.kaynak, k.gecerlilik),
          ...(oneri ? { oneri } : {}),
          ...(k.ornek ? { ornek: true } : {}),
        });

      // Yaş şartı (yaş yoksa motorun SIS/yas-yok bulgusu bunu zaten bildirir)
      if (v.yas) {
        if (k.yasMin !== undefined && v.yas.yil < k.yasMin)
          ekle("yas", "engelleyici", `${ilac.ad}: kural ${k.yasMin} yaş ve üstünü kapsıyor (hasta ${v.yas.yil}).`);
        if (k.yasMax !== undefined && v.yas.yil > k.yasMax)
          ekle("yas", "engelleyici", `${ilac.ad}: kural ${k.yasMax} yaş ve altını kapsıyor (hasta ${v.yas.yil}).`);
      }

      if (!k.raporGerekli) continue;

      const r = v.rapor;
      if (!r) {
        ekle("rapor-yok", "dikkat", `${ilac.ad} rapor gerektirir; rapor bilgisi girilmedi.`, "Rapor bilgilerini girip tekrar kontrol edin.");
        continue;
      }

      // Tanı (ICD-10)
      if (k.icd10Herhangi?.length && r.icd10.length === 0) {
        ekle("icd-yok", "bilgi", `${ilac.ad}: rapor tanısı (ICD-10) girilmedi, kontrol edilemedi.`);
      } else if (k.icd10Herhangi?.length) {
        const uyar = r.icd10.some((c) => k.icd10Herhangi!.some((p) => c.startsWith(p)));
        if (!uyar)
          ekle(
            "icd",
            "engelleyici",
            `Rapordaki tanı (${r.icd10.join(", ")}) ${ilac.ad} için gereken tanılarla uyuşmuyor.`,
            `Gereken tanı kodları: ${k.icd10Herhangi.join(", ")}`,
          );
      }

      // Hekim branşı
      if (k.hekimBransHerhangi?.length) {
        if (!r.hekimBrans) {
          ekle("brans-yok", "bilgi", `${ilac.ad}: rapor hekim branşı girilmedi, kontrol edilemedi.`);
        } else {
          const b = metniNormallestir(r.hekimBrans);
          if (!k.hekimBransHerhangi.some((x) => metniNormallestir(x) === b))
            ekle(
              "brans",
              "engelleyici",
              `Rapor branşı (${r.hekimBrans}) ${ilac.ad} için yetkili branşlar arasında değil.`,
              `Yetkili branşlar: ${k.hekimBransHerhangi.join(", ")}`,
            );
        }
      }

      // Rapor süresi
      if (r.baslangic && r.bitis) {
        if (tarih < r.baslangic || tarih > r.bitis)
          ekle(
            "sure",
            "engelleyici",
            `Rapor ${trTarih(r.baslangic)} – ${trTarih(r.bitis)} arasında geçerli; reçete tarihi (${trTarih(tarih)}) bu aralıkta değil.`,
          );
        if (k.raporSuresiGunMax !== undefined && gunFarki(r.baslangic, r.bitis) > k.raporSuresiGunMax)
          ekle("sure-max", "engelleyici", `Rapor süresi ${gunFarki(r.baslangic, r.bitis)} gün; bu ilaç için en fazla ${k.raporSuresiGunMax} gün.`);
      } else {
        ekle("sure-yok", "bilgi", `${ilac.ad}: rapor tarihleri girilmedi, süre kontrol edilemedi.`);
      }

      // Doz
      if (k.raporluDozKarsilar) {
        const rd = r.raporluDozlar.find((d) => ilac.atc.includes(d.atc));
        if (ilac.gunlukDozMg === "bilinmiyor" || !rd) {
          ekle("doz-yok", "bilgi", `${ilac.ad}: reçete veya rapor dozu eksik, doz kontrol edilemedi.`);
        } else if (ilac.gunlukDozMg > rd.gunlukDozMg) {
          ekle(
            "doz",
            "engelleyici",
            `${ilac.ad}: reçete dozu ${ilac.gunlukDozMg} mg/gün, rapordaki doz ${rd.gunlukDozMg} mg/gün.`,
            "Rapor dozu güncellenmeli veya reçete dozu rapora uygun olmalı.",
          );
        }
      }
    }
  }
  return out;
}
