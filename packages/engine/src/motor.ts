// Kural motoru: saf fonksiyon. Aynı Vaka + aynı bilgi tabanı → her zaman aynı Bulgu listesi.

import { alerjiKontrol } from "./modules/alerji";
import { genisEtkilesimKontrol } from "./modules/etkilesim-genis";
import { etkilesimKontrol } from "./modules/etkilesim";
import { mukerrerKontrol } from "./modules/mukerrer";
import { organKontrol } from "./modules/organ";
import { raporKontrol } from "./modules/rapor";
import { yasKontrol } from "./modules/yas";
import type { BilgiTabani, Bulgu, Seviye, Vaka } from "./types";

const SIRA: Record<Seviye, number> = { engelleyici: 0, dikkat: 1, bilgi: 2 };

function sistemKontrol(v: Vaka): Bulgu[] {
  const out: Bulgu[] = [];
  const kaynak = { ad: "Sistem kuralı", referans: "Güvenli varsayılan (P7)", gecerlilik: "—" };
  for (const ilac of v.ilaclar) {
    if (ilac.durum === "taninmadi")
      out.push({
        seviye: "bilgi",
        modul: "sistem",
        kuralId: "SIS/taninmadi",
        ilgiliIlaclar: [ilac.ad],
        mesaj: `"${ilac.ad}" tanınmadı; bu ilaç için hiçbir kontrol yapılamadı.`,
        gerekce: "İlaç bilgi tabanında bulunamadı. Sorun yok anlamına gelmez.",
        kaynak,
      });
    if (ilac.durum === "belirsiz")
      out.push({
        seviye: "bilgi",
        modul: "sistem",
        kuralId: "SIS/belirsiz",
        ilgiliIlaclar: [ilac.ad],
        mesaj: `"${ilac.ad}" bir ürünle kesin eşleşmedi; listeden seçim yapılana kadar kontrol edilmedi.`,
        gerekce:
          "Birden çok ürüne benziyor veya yazılan güç ürünle uyuşmuyor. Eşleme güveni eşiğin altındayken otomatik seçim yapılmaz.",
        kaynak,
      });
    if (ilac.bilinmeyenBilesen) {
      const adlar = ilac.bilinmeyenBilesen.map((b) => (/combination/.test(b) ? "adı belirtilmeyen diğer bileşen" : b));
      out.push({
        seviye: "bilgi",
        modul: "sistem",
        kuralId: "SIS/bilesen",
        ilgiliIlaclar: [ilac.ad],
        mesaj: `"${ilac.ad}" kombine ürün; şu bileşenler için kontrol yapılamadı: ${[...new Set(adlar)].join(", ")}.`,
        gerekce: "Bileşenin tekli ATC kodu bilinmiyor. Sorun yok anlamına gelmez.",
        kaynak,
      });
    }
  }
  if (v.yas === null && v.ilaclar.length > 0)
    out.push({
      seviye: "bilgi",
      modul: "sistem",
      kuralId: "SIS/yas-yok",
      ilgiliIlaclar: [],
      mesaj: "Yaş girilmedi veya geçersiz; yaşa bağlı kontroller yapılmadı.",
      gerekce: "Yaş kontrolleri yaş bilgisi olmadan çalışmaz.",
      kaynak,
    });
  return out;
}

export function tarihGecerliMi(t: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(new Date(t).getTime());
}

export function degerlendir(v: Vaka, bt: BilgiTabani): Bulgu[] {
  // Kurallar tarihe bağlı (P5). Tarih yoksa hiçbir kural değerlendirilemez; bunu açıkça söyle (P7).
  if (!tarihGecerliMi(v.degerlendirmeTarihi)) {
    return [
      {
        seviye: "dikkat",
        modul: "sistem",
        kuralId: "SIS/tarih-yok",
        ilgiliIlaclar: [],
        mesaj: "Reçete tarihi girilmedi veya geçersiz; hiçbir kural değerlendirilmedi.",
        gerekce: "Kuralların geçerliliği reçete tarihine bağlıdır.",
        kaynak: { ad: "Sistem kuralı", referans: "Güvenli varsayılan (P7)", gecerlilik: "—" },
        oneri: "Reçete tarihini girin.",
      },
    ];
  }
  const elle = etkilesimKontrol(v, bt);
  const hepsi = [
    ...sistemKontrol(v),
    ...alerjiKontrol(v, bt),
    ...raporKontrol(v, bt),
    ...elle,
    ...genisEtkilesimKontrol(v, bt, elle),
    ...yasKontrol(v, bt),
    ...organKontrol(v, bt),
    ...mukerrerKontrol(v),
  ];
  const gorulen = new Set<string>();
  return hepsi
    .filter((b) => {
      const anahtar = `${b.kuralId}|${b.ilgiliIlaclar.join("+")}`;
      if (gorulen.has(anahtar)) return false;
      gorulen.add(anahtar);
      return true;
    })
    .sort((a, b) => SIRA[a.seviye] - SIRA[b.seviye]);
}
