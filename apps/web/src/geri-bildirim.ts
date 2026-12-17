// Eczacının kural geri bildirimi: yalnız bu tarayıcıda saklanır, hiçbir yere gönderilmez.
// Eczacı işaretlediklerini tek dosya olarak indirir ve geliştiriciye iletir; kurallara elle işlenir.
import { useEffect, useState } from "react";

const ANAHTAR = "eczay-kural-geri-bildirim";

export type Karar = "dogru" | "hatali";

export interface GeriBildirim {
  karar: Karar;
  not: string;
  /** Kuralın listede görünen adı: dosyayı okuyan kimliğe bakmadan anlasın. */
  ad: string;
  tarih: string;
}

export type Kayitlar = Record<string, GeriBildirim>;

export function kayitlariOku(): Kayitlar {
  try {
    return (JSON.parse(localStorage.getItem(ANAHTAR) ?? "{}") as Kayitlar) ?? {};
  } catch {
    return {};
  }
}

const yaz = (k: Kayitlar) => localStorage.setItem(ANAHTAR, JSON.stringify(k));

// Aynı sayfadaki birden çok bileşen aynı kayda baksın diye küçük bir yayın.
const dinleyiciler = new Set<(k: Kayitlar) => void>();
const yayinla = (k: Kayitlar) => {
  yaz(k);
  dinleyiciler.forEach((f) => f(k));
};

export function useGeriBildirim() {
  const [kayitlar, setKayitlar] = useState<Kayitlar>(kayitlariOku);
  useEffect(() => {
    dinleyiciler.add(setKayitlar);
    return () => void dinleyiciler.delete(setKayitlar);
  }, []);
  return {
    kayitlar,
    isaretle: (id: string, ad: string, karar: Karar, not = "") =>
      yayinla({ ...kayitlariOku(), [id]: { karar, not, ad, tarih: new Date().toISOString().slice(0, 10) } }),
    notYaz: (id: string, not: string) => {
      const k = kayitlariOku();
      if (k[id]) yayinla({ ...k, [id]: { ...k[id], not } });
    },
    kaldir: (id: string) => {
      const { [id]: _, ...kalan } = kayitlariOku();
      yayinla(kalan);
    },
    hepsiniSil: () => yayinla({}),
  };
}

const hucre = (s: string) => `"${s.replace(/"/g, '""')}"`;

/** Excel'de açılan noktalı virgüllü CSV. Başta BOM: Türkçe harfler bozulmasın. */
export function csvMetni(k: Kayitlar, surum: string): string {
  const satirlar = Object.entries(k)
    .sort(([a], [b]) => a.localeCompare(b, "tr"))
    .map(([id, g]) => [id, g.ad, g.karar === "dogru" ? "Doğru" : "Hatalı", g.not, g.tarih, surum].map(hucre).join(";"));
  return "﻿" + ["kural_id;kural_adi;karar;not;tarih;kural_surumu", ...satirlar].join("\r\n");
}

export function csvIndir(k: Kayitlar, surum: string) {
  const url = URL.createObjectURL(new Blob([csvMetni(k, surum)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `eczay-kural-geri-bildirim-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
