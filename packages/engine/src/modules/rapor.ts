// RaporKontrol (SUT): MVP'nin çekirdek modülü. Bkz. docs/ARCHITECTURE.md §4.4
//
// Bir kural, bir ilaca uygulanınca şu sırayla değerlendirilir:
//   1. İlaca özgü sınırlar (yaş, en yüksek günlük doz, kutu, laboratuvar şartı)
//   2. Rapor yolu: rapor var mı? Yoksa raporsuz yazabilecek branş mı yazmış?
//   3. Rapor içeriği (tür, tanı, rapor branşı, süre, raporlu doz, reçete eden branş)
//   4. Otomatik doğrulanamayan şartlar → eczacıya kontrol listesi

import { metniNormallestir } from "../normalize";
import type { BilgiTabani, Bulgu, LabSarti, Seviye, Vaka } from "../types";
import { atcUyar, gecerliMi, gunFarki, kaynakYaz, trTarih, tumAtc } from "./ortak";

function bransIcinde(brans: string, liste: string[]): boolean {
  const b = metniNormallestir(brans);
  return liste.some((x) => metniNormallestir(x) === b);
}

function labKarsilar(deger: number, s: LabSarti): boolean {
  switch (s.operator) {
    case ">=": return deger >= s.deger;
    case "<=": return deger <= s.deger;
    case ">": return deger > s.deger;
    case "<": return deger < s.deger;
  }
}

export function raporKontrol(v: Vaka, bt: BilgiTabani): Bulgu[] {
  const out: Bulgu[] = [];
  const tarih = v.degerlendirmeTarihi;

  for (const ilac of v.ilaclar) {
    if (ilac.durum !== "eslesti") continue;

    const kurallar = bt.sutKurallari.filter(
      (k) =>
        gecerliMi(k.gecerlilik, tarih) &&
        tumAtc(ilac).some((a) => atcUyar(a, k.atcOnek)) &&
        // Güç kapsamı: gücü bilinmeyen üründe kural uygulanmaz, aşağıda elle kontrole düşer.
        (k.minGucMg === undefined || ilac.gucMg === undefined || ilac.gucMg >= k.minGucMg),
    );

    for (const k of kurallar) {
      const ekle = (alt: string, seviye: Seviye, mesaj: string, oneri?: string, tur?: "kontrol") =>
        out.push({
          seviye,
          modul: "rapor",
          kuralId: `${k.id}/${alt}`,
          ilgiliIlaclar: [ilac.ad],
          mesaj,
          gerekce: k.ad,
          kaynak: kaynakYaz(k.kaynak, k.gecerlilik),
          ...(oneri ? { oneri } : {}),
          ...(tur ? { tur } : {}),
          kuralDurumu: k.durum,
        });

      // Yalnız bileşenden eşleşen ve metni kombineleri açıkça kapsamayan kural: karar verilmez, eczacıya bırakılır.
      // (Kombine ürünün kendi ATC kodu kuralda yazılıysa kural olduğu gibi uygulanır.)
      if (!k.kombineDahil && !ilac.atc.some((a) => atcUyar(a, k.atcOnek))) {
        ekle(
          "kombine",
          "bilgi",
          `${ilac.ad} kombine ürün: "${k.ad}" kuralı bileşenlerinden biri için yazılmış, SUT metni kombine ürünü açıkça kapsamıyor. Bu şartları ve kombinasyona özel SUT maddesini elle kontrol edin.`,
          undefined,
          "kontrol",
        );
        continue;
      }

      if (k.minGucMg !== undefined && ilac.gucMg === undefined) {
        ekle("guc", "bilgi", `${ilac.ad}: ilacın gücü okunamadı. ${k.minGucMg} mg ve üstüyse "${k.ad}" şartlarını kontrol edin.`, undefined, "kontrol");
        continue;
      }

      // ---- 1. İlaca özgü sınırlar ----
      if (v.yas) {
        if (k.yasMin !== undefined && v.yas.yil < k.yasMin)
          ekle("yas", "engelleyici", `${ilac.ad}: kural ${k.yasMin} yaş ve üstünü kapsıyor (hasta ${v.yas.yil}).`);
        if (k.yasMax !== undefined && v.yas.yil > k.yasMax)
          ekle("yas", "engelleyici", `${ilac.ad}: kural ${k.yasMax} yaş ve altını kapsıyor (hasta ${v.yas.yil}).`);
      }

      if (k.maxGunlukDozMg !== undefined && typeof ilac.gunlukDozMg === "number" && ilac.gunlukDozMg > k.maxGunlukDozMg)
        ekle("max-doz", "engelleyici", `${ilac.ad}: günlük doz ${ilac.gunlukDozMg} mg; bu ilaç için en fazla ${k.maxGunlukDozMg} mg/gün.`);

      if (k.maxKutu !== undefined && ilac.kutu !== undefined && ilac.kutu > k.maxKutu)
        ekle("kutu", "engelleyici", `${ilac.ad}: ${ilac.kutu} kutu yazılmış; en fazla ${k.maxKutu} kutu.`);

      (k.labSartlari ?? []).forEach((s, i) => {
        const sart = `${s.parametre} ${s.operator} ${s.deger} ${s.birim}`;
        const deger = v.lab[s.parametre];
        if (deger === undefined)
          ekle(`lab-${i + 1}`, "bilgi", `${ilac.ad}: "${sart}" şartını rapordan/tahlilden doğrulayın.`, undefined, "kontrol");
        else if (!labKarsilar(deger, s))
          ekle(`lab-${i + 1}`, "engelleyici", `${ilac.ad}: ${s.parametre} değeri ${deger} ${s.birim}; şart: ${sart}.`);
      });

      // ---- 2. Rapor yolu ----
      const r = v.rapor;
      const receteBrans = v.receteHekimBrans;

      if (k.raporGerekli && !r) {
        const raporsuz = k.raporsuzReceteBranslari ?? [];
        if (raporsuz.length === 0) {
          ekle("rapor-yok", "dikkat", `${ilac.ad} rapor gerektirir; rapor bilgisi girilmedi.`, "Rapor bilgilerini girip tekrar kontrol edin.");
          continue;
        }
        if (!receteBrans) {
          ekle(
            "rapor-yok",
            "dikkat",
            `${ilac.ad}: rapor girilmedi. Raporsuz yalnızca şu branşlar yazabilir: ${raporsuz.join(", ")}.`,
            "Reçete eden hekimin branşını veya rapor bilgilerini girin.",
          );
          continue;
        }
        if (!bransIcinde(receteBrans, raporsuz)) {
          ekle(
            "rapor-yok",
            "engelleyici",
            `${ilac.ad}: rapor yok ve reçete eden branş (${receteBrans}) raporsuz yazabilecekler arasında değil.`,
            `Raporsuz yazabilecek branşlar: ${raporsuz.join(", ")}`,
          );
          continue;
        }
        // Raporsuz yazmaya yetkili branş: rapor içeriği kontrolleri atlanır, kontrol listesine geçilir.
      }

      // ---- 3. Rapor içeriği ----
      if (k.raporGerekli && r) {
        if (k.raporTuru === "heyet") {
          if (!r.turu) ekle("tur-yok", "bilgi", `${ilac.ad}: sağlık kurulu (heyet) raporu gerekir; rapor türü girilmedi.`);
          else if (r.turu !== "heyet")
            ekle("tur", "engelleyici", `${ilac.ad}: sağlık kurulu (heyet) raporu gerekir; girilen rapor uzman hekim raporu.`);
        }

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

        if (k.hekimBransHerhangi?.length) {
          if (!r.hekimBrans) {
            ekle("brans-yok", "bilgi", `${ilac.ad}: rapor hekim branşı girilmedi, kontrol edilemedi.`);
          } else if (!bransIcinde(r.hekimBrans, k.hekimBransHerhangi)) {
            ekle(
              "brans",
              "engelleyici",
              `Rapor branşı (${r.hekimBrans}) ${ilac.ad} için yetkili branşlar arasında değil.`,
              `Rapor düzenleyebilecek branşlar: ${k.hekimBransHerhangi.join(", ")}. Yan dal uzmanları ana dalın yetkisini taşır (SUT 4.1.1(7)).`,
            );
          }
        }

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

        if (k.raporluReceteBranslari?.length) {
          if (!receteBrans)
            ekle("recete-brans-yok", "bilgi", `${ilac.ad}: reçete eden hekim branşı girilmedi, yetki kontrol edilemedi.`);
          else if (!bransIcinde(receteBrans, k.raporluReceteBranslari))
            ekle(
              "recete-brans",
              "engelleyici",
              `${ilac.ad}: reçete eden branş (${receteBrans}) bu rapora dayanarak yazmaya yetkili değil.`,
              `Yetkili branşlar: ${k.raporluReceteBranslari.join(", ")}. Yan dal uzmanları ana dalın yetkisini taşır (SUT 4.1.1(7)).`,
            );
        }
      }

      // ---- 4. Elle kontrol listesi ----
      (k.elleKontrol ?? []).forEach((madde, i) =>
        ekle(`elle-${i + 1}`, "bilgi", madde, undefined, "kontrol"),
      );
    }
  }
  return out;
}
