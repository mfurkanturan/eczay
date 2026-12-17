// Kombine ürünler: kurallar bileşenlere de uygulanır; emin olunmayan yerde elle kontrol çıkar.
import { describe, expect, it } from "vitest";
import { bilgiTabani, listeVar } from "./tam-liste";
import { degerlendir, vakaOlustur, type HamVaka } from "../src";

/** Verilen ATC kodlu ilk listedeki ürün. */
const urun = (atc: string) => bilgiTabani.urunler.find((u) => u.etkenler.length === 1 && u.etkenler[0]!.atc === atc)!.id;
const calistir = (atclar: string[], ek: Partial<HamVaka> = {}) => {
  const ham: HamVaka = { degerlendirmeTarihi: "2026-12-17", yas: 50, ilaclar: atclar.map((a) => ({ urunId: urun(a) })), ...ek };
  return degerlendir(vakaOlustur(ham, bilgiTabani).vaka, bilgiTabani);
};
const kimlikler = (atclar: string[], ek?: Partial<HamVaka>) => calistir(atclar, ek).map((b) => b.kuralId);

describe.skipIf(!listeVar)("kombine ürünler", () => {
  it("SUT metni kombineyi kapsamıyorsa engel yok, elle kontrol var", () => {
    const b = calistir(["C10BA06"]);
    expect(b.filter((x) => x.kuralId.startsWith("SUT-4.2.28-A1-STATIN/")).map((x) => [x.kuralId, x.seviye, x.tur])).toEqual([
      ["SUT-4.2.28-A1-STATIN/kombine", "bilgi", "kontrol"],
    ]);
    expect(b.filter((x) => x.seviye === "engelleyici")).toEqual([]);
  });
  it("metni 'kombinasyonları dahil' diyen yüksek doz şartı güç bilinmediği için elle kontrole düşer", () => {
    expect(kimlikler(["C10BA06"])).toContain("SUT-4.2.28-A1-YD-ROSU/guc");
  });
  it("kombinasyon kodu kuralda yazılıysa bulgu bir kez çıkar", () => {
    const k = kimlikler(["A10BD07"]).filter((x) => x.startsWith("SUT-4.2.38-4-DPP4/"));
    expect(k).toContain("SUT-4.2.38-4-DPP4/rapor-yok");
    expect(new Set(k).size).toBe(k.length);
  });
  it("kodu kuralda yazmayan DPP-4 + SGLT2 kombinasyonu iki kurala da girer", () => {
    const k = kimlikler(["A10BD19"]);
    expect(k).toContain("SUT-4.2.38-4-DPP4/rapor-yok");
    expect(k).toContain("SUT-4.2.38-6-SGLT2/rapor-yok");
  });
  it("etkileşim bileşenden yakalanır", () => {
    expect(kimlikler(["C10AA01", "A02BD07"])).toContain("ETK-101");
    expect(kimlikler(["B01AA03", "N02BA51"])).toContain("ETK-003");
    expect(kimlikler(["C09BA02", "C03DA01"])).toContain("ETK-125");
  });
  it("tekli + kombine aynı etken mükerrer sayılır", () => {
    expect(kimlikler(["C10AA07", "C10BA06"])).toContain("MUK/C10AA07");
  });
  it("aynı kombine iki kez: tek mükerrer bulgusu", () => {
    expect(kimlikler(["C10BA06", "C10BA06"]).filter((x) => x.startsWith("MUK/"))).toEqual(["MUK/C10BA06"]);
  });
  it("tanımlanamayan bileşen açıkça söylenir", () => {
    const b = calistir(["B01AC30"]).find((x) => x.kuralId === "SIS/bilesen")!;
    expect(b.mesaj).toContain("adı belirtilmeyen");
  });
});
