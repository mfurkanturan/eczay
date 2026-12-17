// Rapor modülünün her dalı, üretim bilgi tabanından bağımsız bir fikstürle sınanır.
// (Üretim kuralları değiştikçe bu testler kırılmasın; altın vakalar gerçek kuralları sınar.)

import { describe, expect, it } from "vitest";
import { degerlendir, vakaOlustur, type BilgiTabani, type HamVaka, type SutKural } from "../src";

const kural = (ek: Partial<SutKural>): SutKural => ({
  id: "SUT-T",
  ad: "Test kuralı",
  atcOnek: ["T01AA"],
  raporGerekli: true,
  kaynak: { ad: "TEST", referans: "fikstür" },
  gecerlilik: { baslangic: "2026-01-01", bitis: null },
  durum: "ornek",
  ...ek,
});

const bt = (k: SutKural): BilgiTabani => ({
  surum: "test",
  urunler: [
    { id: "P10", ad: "Testilac 10 mg tablet", form: "tablet", etkenler: [{ ad: "testilac", atc: "T01AA01", miktarMg: 10 }] },
    { id: "P40", ad: "Testilac 40 mg tablet", form: "tablet", etkenler: [{ ad: "testilac", atc: "T01AA01", miktarMg: 40 }] },
  ],
  etkilesimler: [],
  sutKurallari: [k],
  yasKurallari: [],
});

const rapor = { turu: "uzman" as const, icd10: ["E78.0"], hekimBrans: "Kardiyoloji", baslangic: "2026-06-01", bitis: "2027-05-31" };
const ham = (ek: Partial<HamVaka> = {}): HamVaka => ({
  degerlendirmeTarihi: "2026-12-17",
  yas: 50,
  ilaclar: [{ urunId: "P40", dozMetni: "1x1", raporluDozMg: 40 }],
  rapor,
  ...ek,
});
const calistir = (k: SutKural, h: HamVaka) => degerlendir(vakaOlustur(h, bt(k)).vaka, bt(k));
const idler = (k: SutKural, h: HamVaka) => calistir(k, h).map((b) => b.kuralId).sort();

describe("rapor modülü (fikstür)", () => {
  it("tüm şartları sağlayan vaka bulgu üretmez", () => {
    const k = kural({
      raporTuru: "heyet", icd10Herhangi: ["E78"], hekimBransHerhangi: ["Kardiyoloji"], raporluDozKarsilar: true,
      raporSuresiGunMax: 365, raporluReceteBranslari: ["Aile Hekimliği"], maxGunlukDozMg: 80, maxKutu: 2,
      labSartlari: [{ parametre: "LDL", operator: ">=", deger: 190, birim: "mg/dL" }],
    });
    expect(idler(k, ham({ rapor: { ...rapor, turu: "heyet" }, receteHekimBrans: "aile hekimliği", lab: { LDL: 200 },
      ilaclar: [{ urunId: "P40", dozMetni: "1x1", kutu: 2, raporluDozMg: 40 }] }))).toEqual([]);
  });

  it("ICD: uyuşmazlık engelleyici, boş tanı bilgi", () => {
    const k = kural({ icd10Herhangi: ["I21"] });
    expect(idler(k, ham())).toEqual(["SUT-T/icd"]);
    const b = calistir(k, ham({ rapor: { ...rapor, icd10: [] } }));
    expect(b.map((x) => [x.kuralId, x.seviye])).toEqual([["SUT-T/icd-yok", "bilgi"]]);
  });

  it("rapor branşı: uyuşmazlık ve eksiklik", () => {
    const k = kural({ hekimBransHerhangi: ["Nöroloji"] });
    expect(idler(k, ham())).toEqual(["SUT-T/brans"]);
    expect(idler(k, ham({ rapor: { ...rapor, hekimBrans: undefined } }))).toEqual(["SUT-T/brans-yok"]);
  });

  it("rapor türü: heyet gerekirken uzman raporu", () => {
    const k = kural({ raporTuru: "heyet" });
    expect(idler(k, ham())).toEqual(["SUT-T/tur"]);
    expect(idler(k, ham({ rapor: { ...rapor, turu: undefined } }))).toEqual(["SUT-T/tur-yok"]);
  });

  it("raporlu doz: aşım ve eksik doz", () => {
    const k = kural({ raporluDozKarsilar: true });
    expect(idler(k, ham({ ilaclar: [{ urunId: "P40", dozMetni: "2x1", raporluDozMg: 40 }] }))).toEqual(["SUT-T/doz"]);
    expect(idler(k, ham({ ilaclar: [{ urunId: "P40", dozMetni: "gerektiğinde", raporluDozMg: 40 }] }))).toEqual(["SUT-T/doz-yok"]);
  });

  it("en yüksek günlük doz ve kutu sınırı", () => {
    const k = kural({ maxGunlukDozMg: 40, maxKutu: 1 });
    expect(idler(k, ham({ ilaclar: [{ urunId: "P40", dozMetni: "2x1", kutu: 3 }] }))).toEqual(["SUT-T/kutu", "SUT-T/max-doz"]);
  });

  it("laboratuvar şartı: değer yoksa kontrol listesi, sağlanmıyorsa engelleyici", () => {
    const k = kural({ labSartlari: [{ parametre: "LDL", operator: ">=", deger: 190, birim: "mg/dL" }] });
    const yok = calistir(k, ham());
    expect(yok.map((b) => [b.kuralId, b.tur])).toEqual([["SUT-T/lab-1", "kontrol"]]);
    const dusuk = calistir(k, ham({ lab: { LDL: 150 } }));
    expect(dusuk.map((b) => [b.kuralId, b.seviye])).toEqual([["SUT-T/lab-1", "engelleyici"]]);
  });

  it("bilinmeyen laboratuvar anahtarı Vaka'ya geçmez", () => {
    const { vaka } = vakaOlustur(ham({ lab: { LDL: 100, adSoyad: 5 } as Record<string, number> }), bt(kural({})));
    expect(vaka.lab).toEqual({ LDL: 100 });
  });

  it("reçete eden branş yetkisi", () => {
    const k = kural({ raporluReceteBranslari: ["Kardiyoloji"] });
    expect(idler(k, ham({ receteHekimBrans: "Dermatoloji" }))).toEqual(["SUT-T/recete-brans"]);
    expect(idler(k, ham())).toEqual(["SUT-T/recete-brans-yok"]);
  });

  it("raporsuz yol: yetkili branş geçer, yetkisiz engellenir, branş yoksa dikkat", () => {
    const k = kural({ raporsuzReceteBranslari: ["Endokrinoloji"], elleKontrol: ["Madde"] });
    const raporsuz = (b?: string) => ham({ rapor: undefined, ...(b ? { receteHekimBrans: b } : {}) });
    expect(idler(k, raporsuz("Endokrinoloji"))).toEqual(["SUT-T/elle-1"]);
    const yetkisiz = calistir(k, raporsuz("Aile Hekimliği"));
    expect(yetkisiz.map((b) => [b.kuralId, b.seviye])).toEqual([["SUT-T/rapor-yok", "engelleyici"]]);
    const bransiz = calistir(k, raporsuz());
    expect(bransiz.map((b) => [b.kuralId, b.seviye])).toEqual([["SUT-T/rapor-yok", "dikkat"]]);
  });

  it("güç kapsamı: minGucMg altındaki ürüne kural uygulanmaz", () => {
    const k = kural({ minGucMg: 20, hekimBransHerhangi: ["Nöroloji"] });
    expect(idler(k, ham({ ilaclar: [{ urunId: "P10", dozMetni: "1x1" }] }))).toEqual([]);
    expect(idler(k, ham())).toEqual(["SUT-T/brans"]);
  });

  it("geçerlilik tarihi dışındaki kural uygulanmaz", () => {
    const k = kural({ hekimBransHerhangi: ["Nöroloji"], gecerlilik: { baslangic: "2027-01-01", bitis: null } });
    expect(idler(k, ham())).toEqual([]);
  });

  it("elle kontrol maddeleri 'kontrol' türünde ve kural durumunu taşır", () => {
    const k = kural({ elleKontrol: ["A", "B"], durum: "taslak" });
    const b = calistir(k, ham());
    expect(b.map((x) => [x.kuralId, x.tur, x.kuralDurumu])).toEqual([
      ["SUT-T/elle-1", "kontrol", "taslak"],
      ["SUT-T/elle-2", "kontrol", "taslak"],
    ]);
  });
});
