import type { Gecerlilik, Kaynak, VakaIlac } from "../types";

export function gecerliMi(g: Gecerlilik, tarih: string): boolean {
  return g.baslangic <= tarih && (g.bitis === null || tarih <= g.bitis);
}

export function kaynakYaz(k: Kaynak, g: Gecerlilik) {
  return { ...k, gecerlilik: `${trTarih(g.baslangic)} → ${g.bitis ? trTarih(g.bitis) : "…"}` };
}

export function atcUyar(atc: string, onekler: string[]): boolean {
  // Glukozamin M01A altında durur ama NSAİİ değildir.
  return onekler.some((o) => atc.startsWith(o) && !(o === "M01A" && atc === "M01AX05"));
}

/** Ürünün kendi ATC kodu ve (kombineyse) bileşenlerinin kodları. */
export function tumAtc(ilac: VakaIlac): string[] {
  return [...ilac.atc, ...(ilac.bilesenAtc ?? [])];
}

/** "2026-12-01" → "01.12.2026" */
export function trTarih(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
}

export function gunFarki(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000);
}
