import { describe, expect, it } from "vitest";
import { ornekBilgiTabani as bilgiTabani } from "../../../kb";
import vakalar from "../../../kb/golden-cases/altin-vakalar.json";
import { degerlendir, vakaOlustur, type HamVaka } from "../src";

describe("altın vaka seti", () => {
  for (const g of vakalar) {
    it(`${g.id}: ${g.aciklama}`, () => {
      const { vaka } = vakaOlustur(g.ham as HamVaka, bilgiTabani);
      const bulgular = degerlendir(vaka, bilgiTabani).map((b) => b.kuralId).sort();
      expect(bulgular).toEqual([...g.beklenen].sort());
    });
  }

  it("her kuralın en az bir altın vakası var (§12)", () => {
    const kapsanan = new Set(vakalar.flatMap((g) => g.beklenen.map((k) => k.split("/")[0])));
    const kurallar = [
      ...bilgiTabani.etkilesimler.map((k) => k.id),
      ...bilgiTabani.sutKurallari.map((k) => k.id),
      ...bilgiTabani.yasKurallari.map((k) => k.id),
    ];
    const eksik = kurallar.filter((id) => !kapsanan.has(id));
    expect(eksik).toEqual([]);
  });
});
