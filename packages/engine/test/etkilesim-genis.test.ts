import { describe, expect, it } from "vitest";
import { ornekBilgiTabani } from "../../../kb";
import { degerlendir, vakaOlustur } from "../src";

// Uydurma küçük tablo: gerçek veri yalnız yerelde bulunur, test ona bağlı değildir.
const bt = { ...ornekBilgiTabani, genisEtkilesim: { kodlar: { N06AB06: [0], B01AC04: [1] }, major: { 0: [1] }, orta: {} } };

describe("geniş etkileşim tablosu", () => {
  it("önemli kayıt dikkat üretir, engellemez", () => {
    const { vaka } = vakaOlustur(
      { degerlendirmeTarihi: "2026-12-17", yas: 40, ilaclar: [{ sorgu: "sertralin" }, { sorgu: "klopidogrel" }] },
      bt,
    );
    expect(degerlendir(vaka, bt).filter((b) => b.kuralId.startsWith("DDI/")).map((b) => b.seviye)).toEqual(["dikkat"]);
  });
});
