import type { Gecerlilik, Kaynak } from "../types";

export function gecerliMi(g: Gecerlilik, tarih: string): boolean {
  return g.baslangic <= tarih && (g.bitis === null || tarih <= g.bitis);
}

export function kaynakYaz(k: Kaynak, g: Gecerlilik) {
  return { ...k, gecerlilik: `${g.baslangic} → ${g.bitis ?? "…"}` };
}

export function atcUyar(atc: string, onekler: string[]): boolean {
  return onekler.some((o) => atc.startsWith(o));
}

export function gunFarki(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000);
}
