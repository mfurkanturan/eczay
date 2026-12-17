import { describe, expect, it } from "vitest";
import { bilgiTabani } from "../../../kb";
import { dozAyristir, urunBul, vakaOlustur, yapistirAyristir, yasHesapla, type HamVaka } from "../src";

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

describe("yapıştır-ayrıştır", () => {
  it("kimlik satırlarını atar, ilaç ve dozu ayırır", () => {
    const metin = [
      "Ad Soyad: TEST HASTA",
      "T.C. 11111111110",
      "Doğum Tarihi: 10.03.1950",
      "SIMVASTATIN 40 MG 28 TABLET   1x1",
      "Klaritromisin 500 mg 2x1",
    ].join("\n");
    const sonuc = yapistirAyristir(metin);
    expect(sonuc.atilanSatir).toBe(3);
    expect(sonuc.ilaclar).toEqual([
      { sorgu: "SIMVASTATIN 40 MG 28 TABLET", dozMetni: "1x1" },
      { sorgu: "Klaritromisin 500 mg", dozMetni: "2x1" },
    ]);
    expect(JSON.stringify(sonuc)).not.toContain("TEST HASTA");
  });
});
