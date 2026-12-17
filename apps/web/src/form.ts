// Ekrandaki form durumu ve motor girdisine (HamVaka) çevrimi. Saf fonksiyonlar; testle sınanır.
import type { HamVaka } from "@eczay/engine";

export interface Satir {
  sorgu: string;
  urunId?: string;
  dozMetni: string;
  kutu: string;
  raporluDozMg: string;
}

export type RaporTuru = "uzman" | "heyet";

export interface Form {
  tarih: string;
  yas: string;
  receteBrans: string;
  alerji: string;
  gebelik: boolean;
  trimester: string;
  emzirme: boolean;
  karaciger: boolean;
  satirlar: Satir[];
  raporVar: boolean;
  raporTuru?: RaporTuru;
  icd: string;
  brans: string;
  raporBas: string;
  raporBit: string;
  lab: Record<string, string>;
}

export const bosSatir = (): Satir => ({ sorgu: "", dozMetni: "", kutu: "", raporluDozMg: "" });

export const bosForm = (tarih: string): Form => ({
  tarih, yas: "", receteBrans: "", alerji: "", gebelik: false, trimester: "", emzirme: false, karaciger: false, satirlar: [bosSatir()], raporVar: false,
  icd: "", brans: "", raporBas: "", raporBit: "", lab: {},
});

export const sayiyaCevir = (s: string) => Number(s.replace(",", "."));

export const doluSatirlar = (f: Form) => f.satirlar.filter((s) => s.sorgu.trim() || s.urunId);

export function formdanHamVaka(f: Form): HamVaka {
  const lab = Object.fromEntries(
    Object.entries(f.lab).filter(([, v]) => v.trim() !== "").map(([k, v]) => [k, sayiyaCevir(v)]),
  );
  return {
    degerlendirmeTarihi: f.tarih,
    ...(f.yas.trim() ? { yas: Number(f.yas) } : {}),
    ...(f.receteBrans.trim() ? { receteHekimBrans: f.receteBrans } : {}),
    lab,
    ...(f.gebelik ? { gebelik: true, ...(f.trimester ? { trimester: Number(f.trimester) } : {}) } : {}),
    ...(f.emzirme ? { emzirme: true } : {}),
    ...(f.karaciger ? { karacigerYetmezligi: true } : {}),
    ...(f.alerji.trim() ? { alerjiler: f.alerji.split(/[,;]+/).filter((a) => a.trim()) } : {}),
    ilaclar: doluSatirlar(f).map((s) => ({
      ...(s.urunId ? { urunId: s.urunId } : { sorgu: s.sorgu }),
      dozMetni: s.dozMetni,
      ...(s.kutu.trim() ? { kutu: Number(s.kutu) } : {}),
      ...(s.raporluDozMg.trim() ? { raporluDozMg: sayiyaCevir(s.raporluDozMg) } : {}),
    })),
    ...(f.raporVar
      ? {
          rapor: {
            ...(f.raporTuru ? { turu: f.raporTuru } : {}),
            icd10: f.icd.split(/[,\s;]+/).filter(Boolean),
            ...(f.brans ? { hekimBrans: f.brans } : {}),
            ...(f.raporBas ? { baslangic: f.raporBas } : {}),
            ...(f.raporBit ? { bitis: f.raporBit } : {}),
          },
        }
      : {}),
  };
}
