// HamVaka → Vaka: PII filtresi + normalizasyon.
// PII filtresi BEYAZ LİSTE ile çalışır: Vaka yalnızca açıkça izin verilen alanlardan kurulur,
// ham girdideki diğer her alan (isim, TC, doğum tarihi...) atılır. Bkz. §4.2

import { dozAyristir, ESLEME_ESIGI, urunBul } from "./normalize";
import type { BilgiTabani, HamVaka, Urun, Vaka, VakaIlac } from "./types";

/** Kurallarda kullanılabilen laboratuvar parametreleri (arayüz de bu listeyi kullanır). */
export const LAB_PARAMETRELERI = ["LDL", "HbA1c", "eGFR", "kreatinin", "ALT", "AST"];

export function yasHesapla(dogumTarihi: string, tarih: string): { yil: number; ay?: number } | null {
  const d = new Date(dogumTarihi);
  const t = new Date(tarih);
  if (Number.isNaN(d.getTime()) || Number.isNaN(t.getTime()) || d > t) return null;
  let aylar = (t.getFullYear() - d.getFullYear()) * 12 + (t.getMonth() - d.getMonth());
  if (t.getDate() < d.getDate()) aylar -= 1;
  const yil = Math.floor(aylar / 12);
  return yil < 2 ? { yil, ay: aylar } : { yil };
}

function urunGucu(urun: Urun): number | undefined {
  // Tek etken maddeli üründe güç = etken miktarı. Kombinelerde doz kontrolü A2'de.
  // 0 = güç ürün adından okunamadı.
  return urun.etkenler.length === 1 && !urun.bilesenler ? urun.etkenler[0]?.miktarMg || undefined : undefined;
}

export interface VakaSonucu {
  vaka: Vaka;
  /** Eşlemesi belirsiz satırlar ve adayları (arayüz eczacıya seçtirir). */
  belirsizler: Array<{ satir: number; adaylar: Urun[] }>;
}

export function vakaOlustur(ham: HamVaka, bt: BilgiTabani): VakaSonucu {
  const belirsizler: VakaSonucu["belirsizler"] = [];
  const raporluDozlar: Array<{ atc: string; gunlukDozMg: number }> = [];

  const ilaclar: VakaIlac[] = ham.ilaclar.map((h, satir) => {
    let urun: Urun | undefined;
    let guven = 0;

    if (h.urunId) {
      urun = bt.urunler.find((u) => u.id === h.urunId);
      guven = urun ? 1 : 0;
    } else if (h.sorgu) {
      const adaylar = urunBul(h.sorgu, bt.urunler);
      const ilk = adaylar[0];
      if (ilk && ilk.guven >= ESLEME_ESIGI) {
        urun = ilk.urun;
        guven = ilk.guven;
      } else if (ilk) {
        belirsizler.push({ satir, adaylar: adaylar.slice(0, 5).map((a) => a.urun) });
        return {
          ad: h.sorgu,
          atc: [],
          gunlukDozMg: "bilinmiyor",
          eslemeGuveni: ilk.guven,
          durum: "belirsiz",
        };
      }
    }

    if (!urun) {
      return {
        ad: h.sorgu ?? h.urunId ?? "?",
        atc: [],
        gunlukDozMg: "bilinmiyor",
        eslemeGuveni: 0,
        durum: "taninmadi",
      };
    }

    const gucMg = urunGucu(urun);
    const atc = urun.etkenler.map((e) => e.atc);
    if (ham.rapor && h.raporluDozMg !== undefined) {
      for (const a of atc) raporluDozlar.push({ atc: a, gunlukDozMg: h.raporluDozMg });
    }
    const bilesenAtc = (urun.bilesenler ?? []).flatMap((b) => b.atc).filter((a) => !atc.includes(a));
    const bilinmeyen = (urun.bilesenler ?? []).filter((b) => b.atc.length === 0).map((b) => b.ad);
    return {
      ad: urun.ad,
      urunId: urun.id,
      atc,
      ...(bilesenAtc.length ? { bilesenAtc: [...new Set(bilesenAtc)] } : {}),
      ...(bilinmeyen.length ? { bilinmeyenBilesen: bilinmeyen } : {}),
      gucMg,
      gunlukDozMg: dozAyristir(h.dozMetni, gucMg),
      kutu: h.kutu,
      eslemeGuveni: guven,
      durum: "eslesti",
    };
  });

  // Geçersiz yaş (negatif, 130 üstü, sayı değil) yok sayılır; motor "yaş girilmedi/geçersiz" der.
  const yasGecerli = (y: number) => Number.isFinite(y) && y >= 0 && y <= 130;
  const yas =
    ham.yas !== undefined
      ? yasGecerli(ham.yas)
        ? { yil: Math.floor(ham.yas) }
        : null
      : ham.dogumTarihi
        ? yasHesapla(ham.dogumTarihi, ham.degerlendirmeTarihi)
        : null;

  // Laboratuvar: yalnızca bilinen parametreler ve sonlu sayılar.
  const lab: Record<string, number> = {};
  for (const [k, deger] of Object.entries(ham.lab ?? {})) {
    if (LAB_PARAMETRELERI.includes(k) && Number.isFinite(deger)) lab[k] = deger;
  }

  // Beyaz liste: yalnızca bu alanlar Vaka'ya geçer.
  const vaka: Vaka = {
    degerlendirmeTarihi: ham.degerlendirmeTarihi,
    yas,
    ...(ham.cinsiyet ? { cinsiyet: ham.cinsiyet } : {}),
    ...(ham.kiloKg !== undefined ? { kiloKg: ham.kiloKg } : {}),
    ...(ham.receteHekimBrans?.trim() ? { receteHekimBrans: ham.receteHekimBrans.trim() } : {}),
    lab,
    ilaclar,
    ...(ham.gebelik ? { gebelik: true } : {}),
    ...(ham.gebelik && [1, 2, 3].includes(ham.trimester ?? 0) ? { trimester: ham.trimester } : {}),
    ...(ham.emzirme ? { emzirme: true } : {}),
    ...(ham.karacigerYetmezligi ? { karacigerYetmezligi: true } : {}),
    ...(ham.alerjiler?.length ? { alerjiler: ham.alerjiler.map((a) => a.trim()).filter(Boolean) } : {}),
    ...(ham.rapor
      ? {
          rapor: {
            ...(ham.rapor.turu ? { turu: ham.rapor.turu } : {}),
            icd10: ham.rapor.icd10.map((c) => c.trim().toUpperCase()).filter(Boolean),
            hekimBrans: ham.rapor.hekimBrans,
            baslangic: ham.rapor.baslangic,
            bitis: ham.rapor.bitis,
            raporluDozlar,
          },
        }
      : {}),
  };

  return { vaka, belirsizler };
}
