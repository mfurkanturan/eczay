import { describe, expect, it } from "vitest";
import { bilgiTabani } from "../../../kb";
import {
  degerlendir,
  dozAyristir,
  urunBul,
  vakaOlustur,
  yapistirAyristir,
  yasHesapla,
  type HamVaka,
} from "../src";

describe("doz ayrıştırma", () => {
  it.each([
    ["1x1", 40, 40],
    ["2x1", 40, 80],
    ["1x1/2", 10, 5],
    ["3 x 0,5", 100, 150],
    ["2X1", 500, 1000],
  ])("%s × %d mg → %d mg/gün", (metin, guc, beklenen) => {
    expect(dozAyristir(metin, guc)).toBe(beklenen);
  });

  it("ayrıştırılamayan doz 'bilinmiyor' döner", () => {
    expect(dozAyristir("gerektiğinde", 40)).toBe("bilinmiyor");
    expect(dozAyristir(undefined, 40)).toBe("bilinmiyor");
  });
});

describe("ürün eşleme", () => {
  it("Türkçe karakterden bağımsız eşler", () => {
    expect(urunBul("IBUPROFEN", bilgiTabani.urunler)[0]?.urun.id).toBe("U002");
    expect(urunBul("ibuprofen", bilgiTabani.urunler)[0]?.urun.id).toBe("U002");
  });
  it("aynı puanlı birden çok ürün varsa güven eşiğin altına düşer", () => {
    const sonuc = urunBul("metformin", bilgiTabani.urunler);
    expect(sonuc[0]!.guven).toBeLessThan(0.9);
  });
  it("güç belirtilince tek ürüne iner", () => {
    const sonuc = urunBul("metformin 1000", bilgiTabani.urunler);
    expect(sonuc[0]!.urun.id).toBe("U005");
    expect(sonuc[0]!.guven).toBe(1);
  });
});

describe("PII filtresi", () => {
  it("isim, TC ve doğum tarihi Vaka'ya geçmez", () => {
    const ham: HamVaka = {
      degerlendirmeTarihi: "2026-12-17",
      adSoyad: "TEST HASTA",
      tcKimlikNo: "11111111110",
      telefon: "05551234567",
      dogumTarihi: "1950-03-10",
      ilaclar: [{ sorgu: "diazepam", dozMetni: "1x1" }],
    };
    const { vaka } = vakaOlustur(ham, bilgiTabani);
    const metin = JSON.stringify(vaka);
    for (const yasak of ["TEST HASTA", "11111111110", "05551234567", "1950-03-10"]) {
      expect(metin).not.toContain(yasak);
    }
    expect(vaka.yas).toEqual({ yil: 76 });
  });

  it("2 yaş altında yaş ay olarak da hesaplanır", () => {
    expect(yasHesapla("2025-10-20", "2026-12-17")).toEqual({ yil: 1, ay: 13 });
  });
});

describe("canlı test bulguları (regresyon)", () => {
  const ham = (ek: Partial<HamVaka>): HamVaka => ({
    degerlendirmeTarihi: "2026-12-17",
    yas: 55,
    ilaclar: [{ sorgu: "simvastatin", dozMetni: "1x1", raporluDozMg: 40 }],
    ...ek,
  });
  const idler = (h: HamVaka) => degerlendir(vakaOlustur(h, bilgiTabani).vaka, bilgiTabani).map((b) => b.kuralId);

  it("kutu adedi gibi gürültü sayılar tek adayı belirsiz yapmaz", () => {
    const s = urunBul("IBUPROFEN 400 MG 20 FTB", bilgiTabani.urunler);
    expect(s[0]!.urun.id).toBe("U002");
    expect(s[0]!.guven).toBe(1);
  });

  it("yazılan güç ürünle çelişirse otomatik seçilmez", () => {
    expect(urunBul("warfarin 3 mg", bilgiTabani.urunler)[0]!.guven).toBeLessThan(0.9);
    expect(urunBul("SERTRALIN 50MG 28 FTB", bilgiTabani.urunler)[0]!.guven).toBe(1);
  });

  it("reçete tarihi boşsa kurallar sessizce atlanmaz", () => {
    expect(idler(ham({ degerlendirmeTarihi: "" }))).toEqual(["SIS/tarih-yok"]);
  });

  it("negatif veya aşırı yaş geçersiz sayılır", () => {
    expect(idler(ham({ yas: -5 }))).toContain("SIS/yas-yok");
    expect(idler(ham({ yas: 200 }))).toContain("SIS/yas-yok");
  });

  it("boş ICD engelleyici değil, 'kontrol edilemedi' bilgisi üretir", () => {
    const b = degerlendir(
      vakaOlustur(ham({ rapor: { icd10: [], hekimBrans: "Kardiyoloji", baslangic: "2026-06-01", bitis: "2027-05-31" } }), bilgiTabani).vaka,
      bilgiTabani,
    );
    expect(b.map((x) => x.kuralId)).toEqual(["SUT-ORN-001/icd-yok"]);
    expect(b[0]!.seviye).toBe("bilgi");
  });

  it("yaş yoksa aynı uyarı iki kez çıkmaz", () => {
    const { yas: _y, ...yassiz } = ham({});
    expect(idler(yassiz as HamVaka).filter((i) => i.includes("yas-yok"))).toEqual(["SIS/yas-yok"]);
  });
});

describe("yapıştır-ayrıştır", () => {
  it("etiketsiz isim, hekim adı ve reçete no satırlarını atar", () => {
    const metin = [
      "Hasta Adı: TEST KIŞİ",
      "TCKN: 11111111110",
      "Tel: 0555 123 45 67",
      "Adres: Örnek Mah. Test Sok. No:1",
      "TEST KIŞİ",
      "Dr. Ornek Hekim",
      "Reçete No: 2AB3C4D",
      "WARFARIN 5 MG 28 TB    1x1",
      "IBUPROFEN 400 MG 20 FTB   3x1",
      "SERTRALIN 50MG 28 FTB 1x1/2",
      "Bilinmeyenilac 10 mg 1x1",
    ].join("\n");
    const sonuc = yapistirAyristir(metin, bilgiTabani.urunler);
    expect(sonuc.ilaclar.map((i) => i.sorgu)).toEqual([
      "WARFARIN 5 MG 28 TB",
      "IBUPROFEN 400 MG 20 FTB",
      "SERTRALIN 50MG 28 FTB",
      "Bilinmeyenilac 10 mg", // dozu olduğu için tutulur, "tanınmadı" uyarısı alır
    ]);
    expect(sonuc.atilanSatir).toBe(7);
    const json = JSON.stringify(sonuc);
    for (const yasak of ["TEST", "Ornek", "2AB3C4D", "11111111110", "0555"]) expect(json).not.toContain(yasak);
  });

  it("kimlik satırlarını atar, ilaç ve dozu ayırır", () => {
    const metin = [
      "Ad Soyad: TEST HASTA",
      "T.C. 11111111110",
      "Doğum Tarihi: 10.03.1950",
      "SIMVASTATIN 40 MG 28 TABLET   1x1",
      "Klaritromisin 500 mg 2x1",
    ].join("\n");
    const sonuc = yapistirAyristir(metin, bilgiTabani.urunler);
    expect(sonuc.atilanSatir).toBe(3);
    expect(sonuc.ilaclar).toEqual([
      { sorgu: "SIMVASTATIN 40 MG 28 TABLET", dozMetni: "1x1" },
      { sorgu: "Klaritromisin 500 mg", dozMetni: "2x1" },
    ]);
    expect(JSON.stringify(sonuc)).not.toContain("TEST HASTA");
  });
});
