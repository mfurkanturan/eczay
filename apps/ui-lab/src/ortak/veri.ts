// Dört kütüphanenin de çizdiği sabit örnek: motor çıktısının biçimi, gerçek kural sonucu değildir.
export type Seviye = "engelleyici" | "dikkat" | "bilgi";

export interface OrnekBulgu {
  id: string;
  seviye: Seviye;
  ilac: string;
  mesaj: string;
  oneri: string;
  kuralAd: string;
  kaynak: string;
  alinti: string;
  taslak: boolean;
}

export const BULGULAR: OrnekBulgu[] = [
  {
    id: "SUT-4.2.38-4-DPP4/brans",
    seviye: "engelleyici",
    ilac: "Sitagliptin 100 mg tablet",
    mesaj: "Rapor branşı (Dermatoloji) yetkili branşlar arasında değil.",
    oneri: "Rapor düzenleyebilecek branşlar: Endokrinoloji, İç Hastalıkları.",
    kuralAd: "DPP-4 antagonistleri — endokrinoloji/iç hastalıkları",
    kaynak: "SUT 4.2.38(4) · Geçerli: 02.10.2026 →",
    alinti:
      "DPP-4 antagonistleri (sitagliptin, vildagliptin, saksagliptin, linagliptin, alogliptin), DPP-4 antagonistlerinin diğer oral antidiyabetiklerle kombine preperatları; metformin ve/veya sülfonilürelerin maksimum tolere edilebilir dozlarında yeterli glisemik kontrol sağlanamamış hastalarda; endokrinoloji uzman hekimleri ile iç hastalıkları uzman hekimlerince veya bu hekimlerce düzenlenen uzman hekim raporu ile tüm hekimlerce reçete edilebilir.",
    taslak: true,
  },
  {
    id: "ETK-002",
    seviye: "dikkat",
    ilac: "Simvastatin 40 mg + Klaritromisin 500 mg",
    mesaj: "CYP3A4 inhibisyonu: statin düzeyi artar, miyopati riski.",
    oneri: "Tedavi süresince statine ara verilmesi veya alternatif makrolid düşünülebilir.",
    kuralAd: "Simvastatin – klaritromisin",
    kaynak: "ÖRNEK kural · biçim gösterimi",
    alinti: "Bu bir biçim örneğidir; gerçek kaynak değildir.",
    taslak: false,
  },
  {
    id: "SIS/yas-yok",
    seviye: "bilgi",
    ilac: "—",
    mesaj: "Yaş girilmedi; yaşa bağlı kurallar kontrol edilemedi.",
    oneri: "Yaşı girin.",
    kuralAd: "Güvenli varsayılan",
    kaynak: "Sistem",
    alinti: "",
    taslak: false,
  },
];

export const KONTROLLER = [
  "Metformin ve/veya sülfonilürelerin maksimum tolere edilebilir dozunda yeterli glisemik kontrol sağlanamadığı belirtilmiş mi?",
  "GLP-1 analoğu ile birlikte yazılmamış olmalı.",
  "Tek başına saksagliptin 2,5 mg veya alogliptin 12,5 mg ise: yalnız kronik böbrek yetmezliği hastasında mı?",
];

export const SEVIYE_ETIKET: Record<Seviye, string> = { engelleyici: "Engelleyici", dikkat: "Dikkat", bilgi: "Bilgi" };

export const ORNEK_YAPISTIR = "SITAGLIPTIN 100 MG 28 FTB   1x1\nKlaritromisin 500 mg 2x1";

export const sayac = (s: Seviye) => BULGULAR.filter((b) => b.seviye === s).length;
