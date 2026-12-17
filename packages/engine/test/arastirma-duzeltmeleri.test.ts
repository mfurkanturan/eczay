// 17.12.2026 SUT araştırmasından çıkan düzeltmeler (docs/arastirma/eczaci-sorulari-arastirma.md).
// Gerçek kurallar, listeden bağımsız uydurma ürünlerle sınanır.
import { describe, expect, it } from "vitest";
import { ornekBilgiTabani } from "../../../kb";
import { anaDallar } from "../src/modules/rapor";
import { degerlendir, vakaOlustur, type BilgiTabani, type HamVaka, type Urun } from "../src";

const urun = (id: string, ad: string, atc: string, miktarMg?: number): Urun => ({
  id, ad, form: "", etkenler: [{ ad, atc, ...(miktarMg ? { miktarMg } : {}) }],
});
const bt: BilgiTabani = {
  ...ornekBilgiTabani,
  urunler: [
    urun("NEB", "Formoterol 20 mcg/2 ml nebül", "R03AC13"),
    urun("INH", "Formoterol 12 mcg inhalasyon kapsülü", "R03AC13"),
    urun("ZOL5", "Zoledronik asit 5 mg/100 ml infüzyon çözeltisi", "M05BA08"),
    urun("ZOL4", "Zoledronik asit 4 mg/5 ml konsantre", "M05BA08"),
  ],
};
const kimlikler = (urunId: string, ek: Partial<HamVaka> = {}) => {
  const ham: HamVaka = { degerlendirmeTarihi: "2026-12-17", yas: 50, ilaclar: [{ urunId }], ...ek };
  return degerlendir(vakaOlustur(ham, bt).vaka, bt).map((b) => b.kuralId);
};
const kuralIcin = (id: string, urunId: string, ek?: Partial<HamVaka>) => kimlikler(urunId, ek).filter((k) => k.startsWith(id + "/"));
const kural = (id: string) => bt.sutKurallari.find((k) => k.id === id)!;

describe("araştırma düzeltmeleri", () => {
  it("Çocuk Ürolojisi, Çocuk Sağlığı'na değil Üroloji ve Çocuk Cerrahisi'ne bağlı", () => {
    expect(anaDallar("Çocuk Ürolojisi")).toEqual(expect.arrayContaining(["Üroloji", "Çocuk Cerrahisi"]));
    expect(anaDallar("Çocuk Ürolojisi")).not.toContain("Çocuk Sağlığı ve Hastalıkları");
  });

  it("El Cerrahisi uzmanı, plastik cerrahinin resmî adıyla eşleşir", () => {
    expect(anaDallar("El Cerrahisi")).toContain("Plastik, Rekonstrüktif ve Estetik Cerrahi");
  });

  it("LABA nebül formunda raporsuz branş engeli çıkmaz (SUT 4.2.24.A(11))", () => {
    expect(kuralIcin("SUT-4.2.24-LABA", "NEB", { receteHekimBrans: "Aile Hekimliği" })).toEqual([]);
    expect(kuralIcin("SUT-4.2.24-LABA", "INH", { receteHekimBrans: "Aile Hekimliği" })).toContain("SUT-4.2.24-LABA/rapor-yok");
  });

  it("osteoporoz zoledronik asidi bifosfonat kuralına girer, kanser formu girmez", () => {
    expect(kuralIcin("SUT-4.2.17.A-BIFOSFONAT", "ZOL5")).toContain("SUT-4.2.17.A-BIFOSFONAT/rapor-yok");
    expect(kuralIcin("SUT-4.2.17.A-BIFOSFONAT", "ZOL4")).toEqual([]);
  });

  it("süresi yazılmayan onkoloji kurul raporları en fazla bir yıl (SUT 4.2.14.C(3))", () => {
    const bos = bt.sutKurallari.filter((k) => k.id.startsWith("SUT-4.2.14.C") && k.raporGerekli && k.raporSuresiGunMax === undefined);
    expect(bos.map((k) => k.id)).toEqual([]);
    expect(kural("SUT-4.2.14.C-PEMETREKSED").raporSuresiGunMax).toBe(366);
  });

  it("hepatit B ilacı HIV için yazıldıysa sorular uygulanmaz diye belirtilir", () => {
    expect(kural("SUT-4.2.13.1-HBV").elleKontrol?.[0]).toContain("HIV");
  });

  it("roksadustat reçetesinde diyaliz türüne göre yetkili doktor sorulur (SUT 4.2.9.A(2))", () => {
    expect(kural("SUT-4.2.9.A-ROKSADUSTAT").elleKontrol?.join(" ")).toContain("karın diyalizinde böbrek uzmanı");
  });
});
