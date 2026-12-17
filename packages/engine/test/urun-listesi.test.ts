// Tam ürün listesiyle (TİTCK) eşleme: yanlış ilacı sessizce seçmemeli.
import { describe, expect, it } from "vitest";
import { bilgiTabani, listeVar } from "./tam-liste";
import { degerlendir, urunBul, vakaOlustur, yapistirAyristir, ESLEME_ESIGI } from "../src";

const ilk = (q: string) => urunBul(q, bilgiTabani.urunler)[0];
const kesin = (q: string) => (ilk(q)?.guven ?? 0) >= ESLEME_ESIGI;
const etkenler = (q: string) => ilk(q)!.urun.etkenler.map((e) => `${e.atc}:${e.miktarMg}`);

describe.skipIf(!listeVar)("tam ürün listesi", () => {
  it("binlerce ürün yüklü", () => expect(bilgiTabani.urunler.length).toBeGreaterThan(7000));
  it("barkod tanınır", () => {
    const u = bilgiTabani.urunler.find((x) => x.ad.startsWith("WARFMADIN 5 MG"))!;
    expect(ilk(u.barkod!)).toMatchObject({ guven: 1, urun: { id: u.id } });
  });
  it("marka adıyla etken ve güç bulunur", () => {
    expect(kesin("PLASORIN 5 MG")).toBe(true);
    expect(etkenler("PLASORIN 5 MG")).toEqual(["B01AA03:5"]);
  });
  it("etken adı + güç, kombine ürünlere takılmadan eşleşir", () => {
    expect(etkenler("Sitagliptin 100 mg")).toEqual(["A10BH01:100"]);
    expect(kesin("Sitagliptin 100 mg")).toBe(true);
    expect(kesin("klaritromisin 500")).toBe(true);
  });
  it("gram yazımı mg olarak anlaşılır", () => expect(etkenler("LARGOPEN 1 G")).toEqual(["J01CA04:1000"]));
  it("birden çok güç varsa sorulur, varsayılmaz", () => {
    expect(kesin("warfarin")).toBe(false);
    expect(kesin("metformin")).toBe(false);
  });
  it("tanınmayan sözcük varsa otomatik seçilmez", () => expect(kesin("Uydurmaad warfarin 5 mg")).toBe(false));
  it("dozsuz ve sayısız satır ilaç sayılmaz", () => {
    expect(yapistirAyristir("Deva Nur", bilgiTabani.urunler).ilaclar).toEqual([]);
  });
  it("gücü okunamayan statinde yüksek doz şartı elle kontrole düşer", () => {
    const u = bilgiTabani.urunler.find((x) => x.etkenler.length === 1 && x.etkenler[0]!.atc === "C10AA07" && !x.etkenler[0]!.miktarMg);
    const urun = u ?? { id: "T1", ad: "Gücü okunamayan statin", form: "", etkenler: [{ ad: "rosuvastatin", atc: "C10AA07", miktarMg: 0 }] };
    const bt = { ...bilgiTabani, urunler: [urun] };
    const { vaka } = vakaOlustur({ degerlendirmeTarihi: "2026-12-17", ilaclar: [{ urunId: urun.id }] }, bt);
    expect(degerlendir(vaka, bt).map((b) => b.kuralId)).toContain("SUT-4.2.28-A1-YD-ROSU/guc");
  });
});
