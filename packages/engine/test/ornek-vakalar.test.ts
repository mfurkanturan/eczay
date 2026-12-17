// Arayüzdeki demo vakaları motorla sınanır: kural değişirse demo sessizce bozulmasın.
import { describe, expect, it } from "vitest";
import { bilgiTabani } from "../../../kb";
import { formdanHamVaka } from "../../../apps/web/src/form";
import { ornekler } from "../../../apps/web/src/ornekler";
import { degerlendir, vakaOlustur } from "../src";

const bulgular = (id: string) => {
  const o = ornekler("2026-12-17").find((x) => x.id === id)!;
  return degerlendir(vakaOlustur(formdanHamVaka(o.form), bilgiTabani).vaka, bilgiTabani);
};
const engeller = (id: string) => bulgular(id).filter((b) => b.seviye === "engelleyici").map((b) => b.kuralId);

describe("demo örnek vakaları", () => {
  it("hiçbir örnekte tanınmayan veya belirsiz ilaç yok", () => {
    for (const o of ornekler("2026-12-17"))
      expect(bulgular(o.id).filter((b) => b.kuralId === "SIS/taninmadi" || b.kuralId === "SIS/belirsiz")).toEqual([]);
  });
  it("branş örneği rapor branşından engellenir", () => {
    expect(engeller("brans")).toContain("SUT-4.2.38-4-DPP4/brans");
  });
  it("etkileşim örneği ETK-002 üretir", () => {
    expect(engeller("etkilesim")).toContain("ETK-002");
  });
  it("raporsuz örneği engellenir", () => {
    expect(engeller("raporsuz")).toContain("SUT-4.2.15-A-KLOP/rapor-yok");
  });
  it("uygun örnek uyarı üretmez, yalnız kontrol maddesi çıkar", () => {
    const b = bulgular("uygun");
    expect(b.filter((x) => x.tur !== "kontrol")).toEqual([]);
    expect(b.length).toBeGreaterThan(0);
  });
});
