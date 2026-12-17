// Böbrek, karaciğer, gebelik ve emzirme kontrolleri.
import { describe, expect, it } from "vitest";
import { ornekBilgiTabani as bt } from "../../../kb";
import { degerlendir, vakaOlustur, type HamVaka } from "../src";

const calistir = (sorgu: string, ek: Partial<HamVaka> = {}) =>
  degerlendir(vakaOlustur({ degerlendirmeTarihi: "2026-12-17", yas: 50, ilaclar: [{ sorgu }], ...ek }, bt).vaka, bt).filter((b) => b.modul === "organ");

describe("organ kontrolleri", () => {
  it("eGFR eşiğin altındaysa metforminde engel, tek bulgu", () => {
    const b = calistir("Metformin 500", { lab: { eGFR: 25 } });
    expect(b.map((x) => x.seviye)).toEqual(["engelleyici"]);
  });
  it("eGFR girilmediyse sessiz kalmaz", () => {
    expect(calistir("Metformin 500").map((x) => x.kuralId)).toEqual(["ORG/egfr-yok"]);
  });
  it("eGFR normalse uyarı yok", () => expect(calistir("Metformin 500", { lab: { eGFR: 90 } })).toEqual([]));
  it("gebelik işaretli değilse gebelik kuralı çalışmaz", () => {
    expect(calistir("Warfarin 5 mg")).toEqual([]);
    expect(calistir("Warfarin 5 mg", { gebelik: true }).length).toBe(1);
  });
  it("trimestere özgü kural, trimester bilinmiyorsa susmaz", () => {
    expect(calistir("İbuprofen 400", { gebelik: true }).length).toBeGreaterThan(0);
  });
});
