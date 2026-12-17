// Geniş etkileşim tablosu (isteğe bağlı, yalnız yerel). Doğrulanmamış dış veri:
// hiçbir zaman "engelleyici" üretmez.

import type { BilgiTabani, Bulgu, Vaka } from "../types";
import { tumAtc } from "./ortak";

export function genisEtkilesimKontrol(v: Vaka, bt: BilgiTabani, mevcut: Bulgu[]): Bulgu[] {
  const g = bt.genisEtkilesim;
  if (!g) return [];
  const out: Bulgu[] = [];
  const ilaclar = v.ilaclar.filter((i) => i.durum === "eslesti");
  const sira = (atc: string[]) => atc.flatMap((a) => g.kodlar[a] ?? []);
  const var_ = (tablo: Record<string, number[]>, a: number, b: number) => tablo[Math.min(a, b)]?.includes(Math.max(a, b));

  ilaclar.forEach((x, i) => {
    for (const y of ilaclar.slice(i + 1)) {
      // Elle yazılmış kural aynı çifti zaten anlatıyorsa tekrar etme.
      if (mevcut.some((b) => b.ilgiliIlaclar.includes(x.ad) && b.ilgiliIlaclar.includes(y.ad))) continue;
      const ciftler = sira(tumAtc(x)).flatMap((a) => sira(tumAtc(y)).map((b) => [a, b] as const));
      const onemli = ciftler.some(([a, b]) => var_(g.major, a, b));
      if (!onemli && !ciftler.some(([a, b]) => var_(g.orta, a, b))) continue;
      out.push({
        seviye: onemli ? "dikkat" : "bilgi",
        modul: "etkilesim",
        kuralId: `DDI/${onemli ? "major" : "orta"}`,
        ilgiliIlaclar: [x.ad, y.ad],
        mesaj: `${x.ad} + ${y.ad}: ${onemli ? "önemli" : "orta düzeyde"} etkileşim kaydı var.`,
        gerekce: "DDInter veritabanında kayıtlı. Mekanizma ve öneri bu dosyalarda yok.",
        kaynak: { ad: "DDInter", referans: "CC BY-NC-SA 4.0, doğrulanmadı", gecerlilik: "—" },
        oneri: "Güvenilir bir kaynaktan kontrol edin.",
        kuralDurumu: "ornek",
      });
    }
  });
  return out;
}
