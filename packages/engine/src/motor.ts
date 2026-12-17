// Kural motoru: saf fonksiyon. Aynı Vaka + aynı bilgi tabanı → her zaman aynı Bulgu listesi.

import { etkilesimKontrol } from "./modules/etkilesim";
import { mukerrerKontrol } from "./modules/mukerrer";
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
        mesaj: `"${ilac.ad}" birden çok ürüne benziyor; seçim yapılana kadar kontrol edilmedi.`,
        gerekce: "Eşleme güveni eşiğin altında; otomatik seçim yapılmaz.",
        kaynak,
      });
  }
  if (v.yas === null && v.ilaclar.length > 0)
    out.push({
      seviye: "bilgi",
      modul: "sistem",
      kuralId: "SIS/yas-yok",
      ilgiliIlaclar: [],
      mesaj: "Yaş girilmedi; yaşa bağlı kontroller yapılmadı.",
      gerekce: "Yaş kontrolleri yaş bilgisi olmadan çalışmaz.",
      kaynak,
    });
  return out;
}

export function degerlendir(v: Vaka, bt: BilgiTabani): Bulgu[] {
  const hepsi = [
    ...sistemKontrol(v),
    ...raporKontrol(v, bt),
    ...etkilesimKontrol(v, bt),
    ...yasKontrol(v, bt),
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
