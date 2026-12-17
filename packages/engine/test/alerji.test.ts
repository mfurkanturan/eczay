import { describe, expect, it } from "vitest";
import { bilgiTabani } from "../../../kb";
import { degerlendir, vakaOlustur } from "../src";

const sonuc = (sorgu: string, alerji: string) => {
  const { vaka } = vakaOlustur(
    { degerlendirmeTarihi: "2026-12-17", yas: 40, alerjiler: [alerji], ilaclar: [{ sorgu }] },
    bilgiTabani,
  );
  return degerlendir(vaka, bilgiTabani).filter((b) => b.modul === "alerji").map((b) => `${b.seviye}:${b.kuralId}`);
};

describe("alerji", () => {
  it("aynı etken engeller", () => expect(sonuc("ibuprofen 400", "İbuprofen")).toEqual(["engelleyici:ALR/ibuprofen"]));
  it("grup adı engeller", () => {
    const urun = { id: "T1", ad: "Amoksisilin 1000 mg tablet", form: "", etkenler: [{ ad: "amoksisilin", atc: "J01CA04", miktarMg: 1000 }] };
    const bt = { ...bilgiTabani, urunler: [urun] };
    const { vaka } = vakaOlustur({ degerlendirmeTarihi: "2026-12-17", yas: 40, alerjiler: ["penisilin"], ilaclar: [{ urunId: "T1" }] }, bt);
    expect(degerlendir(vaka, bt).map((b) => b.kuralId)).toContain("ALR/penisilin");
  });
  it("ilgisiz ilaçta uyarı yok", () => expect(sonuc("klopidogrel 75", "penisilin")).toEqual([]));
  it("aynı gruptan başka ilaç dikkat üretir", () =>
    expect(sonuc("ibuprofen 400", "aspirin")).toEqual(["dikkat:ALR/capraz-aspirin"]));
  it("tanınmayan alerji sessiz geçilmez", () =>
    expect(sonuc("ibuprofen 400", "bilinmeyenmadde")).toEqual(["dikkat:ALR/taninmadi-bilinmeyenmadde"]));
});
