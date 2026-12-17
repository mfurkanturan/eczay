// Her SUT, etkileşim ve yaş kuralı, koduna uyan ilaçlarla gerçekten tetikleniyor mu?
// Yazım/ATC hatasını yakalar; kuralın klinik doğruluğunu SINAMAZ.
import { describe, expect, it } from "vitest";
import { ornekBilgiTabani as bt } from "../../../kb";
import { degerlendir, vakaOlustur, type Urun } from "../src";

const urun = (id: string, atc: string): Urun => ({ id, ad: id, form: "", etkenler: [{ ad: id, atc, miktarMg: 0 }] });
const calistir = (atclar: string[], yas: number) => {
  const tabani = { ...bt, urunler: atclar.map((a, i) => urun(`T${i}`, a)) };
  const ham = { degerlendirmeTarihi: "2026-12-17", yas, ilaclar: tabani.urunler.map((u) => ({ urunId: u.id })) };
  return degerlendir(vakaOlustur(ham, tabani).vaka, tabani).map((b) => b.kuralId);
};

describe("kural tetikleme", () => {
  it.each(bt.sutKurallari.map((k) => [k.id, k] as const))("%s", (id, k) => {
    for (const atc of k.atcOnek) {
      const tabani = { ...bt, urunler: [{ ...urun("T0", atc), etkenler: [{ ad: "T0", atc, miktarMg: k.minGucMg ?? 0 }] }] };
      // Geçerliliği bitmiş kural, geçerli olduğu son günde sınanır.
      const tarih = k.gecerlilik.bitis && k.gecerlilik.bitis < "2026-12-17" ? k.gecerlilik.bitis : "2026-12-17";
      const ham = { degerlendirmeTarihi: tarih, yas: 40, receteHekimBrans: "Deneme Branşı", ilaclar: [{ urunId: "T0" }] };
      const bulunan = degerlendir(vakaOlustur(ham, tabani).vaka, tabani).map((b) => b.kuralId.split("/")[0]);
      // Yalnız raporla ilgili şartı olan kural, rapor girilmeden bir şey söylemeyebilir.
      if (k.raporGerekli || k.elleKontrol?.length || k.raporsuzReceteBranslari?.length) expect(bulunan).toContain(id);
    }
  });
  it.each(bt.etkilesimler.map((k) => [k.id, k] as const))("%s", (id, k) => {
    expect(calistir([k.atcA, k.atcB], 50)).toContain(id);
  });
  it.each(bt.yasKurallari.map((k) => [k.id, k] as const))("%s", (id, k) => {
    for (const atc of k.atcOnek) expect(calistir([atc], k.yasAlt ?? k.yasUst!)).toContain(id);
  });
});
