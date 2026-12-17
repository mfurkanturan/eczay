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
  const adlar = [brans, ...anaDallar(brans)].map(tekAd);
  return liste.some((x) => adlar.includes(tekAd(x)));
}

/** Aynı dalın farklı yazılışları: her satırın ilk adı esas alınır. */
const ES_ADLAR = [
  ["Anesteziyoloji ve Reanimasyon", "Anestezi ve Reanimasyon"],
  ["Enfeksiyon Hastalıkları ve Klinik Mikrobiyoloji", "Enfeksiyon Hastalıkları"],
  ["Kulak Burun Boğaz Hastalıkları", "Kulak Burun Boğaz", "KBB"],
  ["Plastik, Rekonstrüktif ve Estetik Cerrahi", "Plastik Cerrahi", "Plastik ve Rekonstrüktif Cerrahi"],
  ["İmmünoloji ve Alerji Hastalıkları", "İmmünoloji ve Alerji"],
  ["Çocuk Metabolizma Hastalıkları", "Çocuk Metabolizma"],
  // 1219 s. Kanun EK-1/EK-3'teki resmî adlar.
  ["Psikiyatri", "Ruh Sağlığı ve Hastalıkları"],
  ["Dermatoloji", "Deri ve Zührevi Hastalıkları"],
  ["Endokrinoloji", "Endokrinoloji ve Metabolizma Hastalıkları"],
  ["Jinekolojik Onkoloji", "Jinekolojik Onkoloji Cerrahisi"],
].map((satir) => satir.map(metniNormallestir));

function tekAd(brans: string): string {
  const b = metniNormallestir(brans);
  return ES_ADLAR.find((s) => s.includes(b))?.[0] ?? b;
}

const IC = "İç Hastalıkları";
const COCUK = "Çocuk Sağlığı ve Hastalıkları";
/** SUT 4.1.1(9): bir dal adı, aksi yazmadıkça erişkin ve çocuk yan dallarını birlikte ifade eder. */
const COCUK_KARSILIKLARI: [string, string[]][] = [
  ["Çocuk Nörolojisi", ["Nöroloji"]],
  ["Çocuk Endokrinolojisi", ["Endokrinoloji"]],
  ["Çocuk Endokrinolojisi ve Metabolizma Hastalıkları", ["Endokrinoloji", "Metabolizma Hastalıkları"]],
  ["Çocuk Metabolizma Hastalıkları", ["Metabolizma Hastalıkları"]],
  ["Çocuk Metabolizma", ["Metabolizma Hastalıkları"]],
  ["Çocuk Gastroenterolojisi", ["Gastroenteroloji"]],
  ["Çocuk Nefrolojisi", ["Nefroloji"]],
  ["Çocuk Romatolojisi", ["Romatoloji"]],
  ["Çocuk Hematolojisi", ["Hematoloji"]],
  ["Çocuk Hematolojisi ve Onkolojisi", ["Hematoloji", "Tıbbi Onkoloji"]],
  ["Çocuk Onkolojisi", ["Tıbbi Onkoloji"]],
  ["Çocuk Kardiyolojisi", ["Kardiyoloji"]],
  ["Çocuk Göğüs Hastalıkları", ["Göğüs Hastalıkları"]],
  ["Çocuk Enfeksiyon Hastalıkları", ["Enfeksiyon Hastalıkları"]],
  ["Çocuk Alerjisi", ["Alerji", "İmmünoloji ve Alerji"]],
  ["Çocuk İmmünolojisi ve Alerji Hastalıkları", ["Alerji", "İmmünoloji ve Alerji"]],
];

const IC_YAN_DALLARI = ["Endokrinoloji", "Nefroloji", "Gastroenteroloji", "Hematoloji", "Romatoloji", "Tıbbi Onkoloji", "Geriatri", "İmmünoloji ve Alerji", "İmmünoloji ve Alerji Hastalıkları"];
const DIGER_YAN_DALLAR: [string, string[]][] = [
  ["Neonatoloji", [COCUK]],
  ["Perinatoloji", ["Kadın Hastalıkları ve Doğum"]],
  ["Jinekolojik Onkoloji", ["Kadın Hastalıkları ve Doğum"]],
  ["Cerrahi Onkoloji", ["Genel Cerrahi"]],
  ["Gastroenteroloji Cerrahisi", ["Genel Cerrahi"]],
  ["El Cerrahisi", ["Genel Cerrahi", "Ortopedi ve Travmatoloji", "Plastik, Rekonstrüktif ve Estetik Cerrahi"]],
  // Çocuk Ürolojisi, Çocuk Sağlığı'nın değil Üroloji ve Çocuk Cerrahisi'nin yan dalıdır.
  ["Çocuk Ürolojisi", ["Üroloji", "Çocuk Cerrahisi"]],
  // Adı "Çocuk" ile başlasa da Çocuk Sağlığı'na değil erişkin dala bağlı olanlar (1219 s. Kanun EK-3).
  ["Çocuk Kalp ve Damar Cerrahisi", ["Kalp ve Damar Cerrahisi"]],
  ["Çocuk Radyolojisi", ["Radyoloji"]],
  // Adı "Çocuk" ile başlamasa da Çocuk Sağlığı'na bağlı olanlar.
  ["Sosyal Pediatri", [COCUK]],
  ["Gelişimsel Pediatri", [COCUK]],
  ["Çocuk Endokrinolojisi ve Metabolizma Hastalıkları", ["Çocuk Endokrinolojisi", "Çocuk Metabolizma Hastalıkları", COCUK]],
];
/** Adı "Çocuk …" ile başlasa da ayrı ana dal olanlar. */
const COCUK_ANA_DAL = ["Çocuk Cerrahisi", "Çocuk ve Ergen Ruh Sağlığı ve Hastalıkları", COCUK];

/** Yan dal uzmanı ana dalının yetkisini taşır (SUT 4.1.1(7)). Tersi geçerli değildir. */
export function anaDallar(brans: string): string[] {
  // Resmî ya da eski adla gelen dal önce programdaki adına çevrilir.
  const b = tekAd(brans);
  const ayni = (x: string) => metniNormallestir(x) === b;
  const diger = DIGER_YAN_DALLAR.find(([ad]) => ayni(ad))?.[1] ?? [];
  const eriskin = COCUK_KARSILIKLARI.find(([ad]) => ayni(ad))?.[1] ?? [];
  if (diger.length) return [...diger, ...eriskin];
  if (IC_YAN_DALLARI.some(ayni)) return [IC];
  if (b.startsWith(metniNormallestir("Çocuk ")) && !COCUK_ANA_DAL.some(ayni)) return [COCUK, ...eriskin];
  return [];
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
        !k.adHaric?.some((x) => metniNormallestir(ilac.ad).includes(metniNormallestir(x))) &&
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
          `${ilac.ad} kombine ürün: "${k.ad}" kuralı bileşenlerinden biri için yazılmış, SUT metni bu karışık ilacı açıkça kapsamıyor. Kuralın şartlarını ve karışık ilaca özel SUT maddesini kontrol ettin mi, uygun mu?`,
          undefined,
          "kontrol",
        );
        continue;
      }

      if (k.minGucMg !== undefined && ilac.gucMg === undefined) {
        ekle("guc", "bilgi", `${ilac.ad}: ilacın kaç mg olduğunu okuyamadım. ${k.minGucMg} mg ve üstüyse "${k.ad}" şartları sağlanıyor mu?`, undefined, "kontrol");
        continue;
      }

      // ---- 1. İlaca özgü sınırlar ----
      if (v.yas) {
        if (k.yasMin !== undefined && v.yas.yil < k.yasMin)
          ekle("yas", "engelleyici", `${ilac.ad}: bu ilaç için hasta en az ${k.yasMin} yaşında olmalı. Hasta ${v.yas.yil} yaşında.`);
        if (k.yasMax !== undefined && v.yas.yil > k.yasMax)
          ekle("yas", "engelleyici", `${ilac.ad}: bu ilaç en fazla ${k.yasMax} yaşındaki hastaya yazılır. Hasta ${v.yas.yil} yaşında.`);
      }

      if (k.maxGunlukDozMg !== undefined && typeof ilac.gunlukDozMg === "number" && ilac.gunlukDozMg > k.maxGunlukDozMg)
        ekle("max-doz", "engelleyici", `${ilac.ad}: günde ${ilac.gunlukDozMg} mg yazılmış. En fazla ${k.maxGunlukDozMg} mg olabilir.`);

      if (k.maxKutu !== undefined && ilac.kutu !== undefined && ilac.kutu > k.maxKutu)
        ekle("kutu", "engelleyici", `${ilac.ad}: ${ilac.kutu} kutu yazılmış. En fazla ${k.maxKutu} kutu olabilir.`);

      (k.labSartlari ?? []).forEach((s, i) => {
        const sart = `${s.parametre} ${s.operator} ${s.deger} ${s.birim}`;
        const deger = v.lab[s.parametre];
        if (deger === undefined)
          ekle(`lab-${i + 1}`, "bilgi", `${ilac.ad}: raporda ya da tahlilde şu sağlanıyor mu: ${sart}?`, undefined, "kontrol");
        else if (!labKarsilar(deger, s))
          ekle(`lab-${i + 1}`, "engelleyici", `${ilac.ad}: tahlil uymuyor. ${s.parametre} ${deger} ${s.birim}, olması gereken: ${sart}.`);
      });

      // ---- 2. Rapor yolu ----
      const r = v.rapor;
      const receteBrans = v.receteHekimBrans;

      if (k.raporGerekli && !r) {
        const raporsuz = k.raporsuzReceteBranslari ?? [];
        if (raporsuz.length === 0) {
          ekle("rapor-yok", "dikkat", `${ilac.ad}: bu ilaç için rapor gerekir. Rapor bilgisi girmedin.`, "Rapor varsa bilgilerini yaz.");
          continue;
        }
        if (!receteBrans) {
          ekle(
            "rapor-yok",
            "dikkat",
            `${ilac.ad}: rapor girmedin. Raporsuz yalnız şu doktorlar yazabilir: ${raporsuz.join(", ")}.`,
            "İlacı yazan doktorun dalını ya da rapor bilgisini yaz.",
          );
          continue;
        }
        if (!bransIcinde(receteBrans, raporsuz)) {
          ekle(
            "rapor-yok",
            "engelleyici",
            `${ilac.ad}: rapor yok. ${receteBrans} doktoru bu ilacı raporsuz yazamaz.`,
            `Raporsuz yazabilenler: ${raporsuz.join(", ")}`,
          );
          continue;
        }
        // Raporsuz yazmaya yetkili branş: rapor içeriği kontrolleri atlanır, kontrol listesine geçilir.
      }

      // Rapor istemeyen ama yazabilecek doktoru sınırlayan kural (ör. "yalnız uzman yazar").
      const yalniz = k.raporsuzReceteBranslari ?? [];
      if (!k.raporGerekli && yalniz.length) {
        if (!receteBrans)
          ekle("recete-brans-yok", "bilgi", `${ilac.ad}: ilacı hangi doktorun yazdığını girmedin, bakamadım. Yazabilenler: ${yalniz.join(", ")}.`);
        else if (!bransIcinde(receteBrans, yalniz))
          ekle("recete-brans", "engelleyici", `${ilac.ad}: ${receteBrans} doktoru bu ilacı yazamaz.`, `Yazabilenler: ${yalniz.join(", ")}`);
      }

      // ---- 3. Rapor içeriği ----
      // Raporsuz yazabilen doktorda rapora bakılmaz: girilen rapor başka bir ilacın olabilir.
      const raporsuzYazar = !!receteBrans && bransIcinde(receteBrans, k.raporsuzReceteBranslari ?? []);
      if (k.raporGerekli && r && !raporsuzYazar) {
        if (k.raporTuru === "heyet") {
          if (!r.turu) ekle("tur-yok", "bilgi", `${ilac.ad}: heyet raporu gerekir. Rapor türünü seçmedin.`);
          else if (r.turu !== "heyet")
            ekle("tur", "engelleyici", `${ilac.ad}: heyet raporu gerekir. Bu rapor tek doktor raporu.`);
        }

        if (k.icd10Herhangi?.length && r.icd10.length === 0) {
          ekle("icd-yok", "bilgi", `${ilac.ad}: rapordaki hastalık kodunu yazmadın, bakamadım.`);
        } else if (k.icd10Herhangi?.length) {
          const uyar = r.icd10.some((c) => k.icd10Herhangi!.some((p) => c.startsWith(p)));
          if (!uyar)
            ekle(
              "icd",
              "engelleyici",
              `Rapordaki hastalık kodu (${r.icd10.join(", ")}) ${ilac.ad} için uygun değil.`,
              `Uygun kodlar: ${k.icd10Herhangi.join(", ")}`,
            );
        }

        if (k.hekimBransHerhangi?.length) {
          if (!r.hekimBrans) {
            ekle("brans-yok", "bilgi", `${ilac.ad}: raporu hangi doktorun yazdığını girmedin, bakamadım.`);
          } else if (!bransIcinde(r.hekimBrans, k.hekimBransHerhangi)) {
            ekle(
              "brans",
              "engelleyici",
              `${r.hekimBrans} doktoru ${ilac.ad} için rapor yazamaz.`,
              `Raporu şu doktorlar yazabilir: ${k.hekimBransHerhangi.join(", ")}. Yan dal uzmanı da ana dalı gibi sayılır (SUT 4.1.1(7)).`,
            );
          }
        }

        if (r.baslangic && r.bitis) {
          if (tarih < r.baslangic || tarih > r.bitis)
            ekle(
              "sure",
              "engelleyici",
              `Raporun tarihi uymuyor. Rapor ${trTarih(r.baslangic)} – ${trTarih(r.bitis)} arası geçerli, reçete ${trTarih(tarih)} tarihli.`,
            );
          if (k.raporSuresiGunMax !== undefined && gunFarki(r.baslangic, r.bitis) > k.raporSuresiGunMax)
            ekle("sure-max", "engelleyici", `Rapor ${gunFarki(r.baslangic, r.bitis)} günlük yazılmış. Bu ilaçta en fazla ${k.raporSuresiGunMax} gün olabilir.`);
        } else {
          ekle("sure-yok", "bilgi", `${ilac.ad}: raporun tarihlerini yazmadın, süresine bakamadım.`);
        }

        if (k.raporluDozKarsilar) {
          const rd = r.raporluDozlar.find((d) => ilac.atc.includes(d.atc));
          if (ilac.gunlukDozMg === "bilinmiyor" || !rd) {
            ekle("doz-yok", "bilgi", `${ilac.ad}: doz bilgisi eksik, doza bakamadım.`);
          } else if (ilac.gunlukDozMg > rd.gunlukDozMg) {
            ekle(
              "doz",
              "engelleyici",
              `${ilac.ad}: reçetede günde ${ilac.gunlukDozMg} mg, raporda ${rd.gunlukDozMg} mg yazıyor.`,
              "Ya rapor yenilenmeli ya da reçete rapordaki doza inmeli.",
            );
          }
        }

        if (k.raporluReceteBranslari?.length) {
          if (!receteBrans)
            ekle("recete-brans-yok", "bilgi", `${ilac.ad}: ilacı hangi doktorun yazdığını girmedin, bakamadım.`);
          else if (!bransIcinde(receteBrans, k.raporluReceteBranslari))
            ekle(
              "recete-brans",
              "engelleyici",
              `${ilac.ad}: ${receteBrans} doktoru bu raporla bu ilacı yazamaz.`,
              `Yazabilenler: ${k.raporluReceteBranslari.join(", ")}. Yan dal uzmanı da ana dalı gibi sayılır (SUT 4.1.1(7)).`,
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
