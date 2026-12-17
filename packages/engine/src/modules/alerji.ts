// Alerji: bildirilen ilaç alerjisi reçetedeki etkenlerle karşılaştırılır.
// Grup eşleştirmeleri örnek niteliğindedir ve alan uzmanı onayı bekler.

import { metniNormallestir } from "../normalize";
import type { BilgiTabani, Bulgu, Seviye, Vaka } from "../types";
import { atcUyar, tumAtc } from "./ortak";

interface Grup {
  adlar: string[];
  atc: string[];
  /** Çapraz duyarlılık olasılığı: "dikkat" üretir. */
  capraz?: string[];
}

const GRUPLAR: Grup[] = [
  { adlar: ["penisilin", "penicillin"], atc: ["J01C"], capraz: ["J01D"] },
  { adlar: ["sefalosporin", "cephalosporin"], atc: ["J01DB", "J01DC", "J01DD", "J01DE"], capraz: ["J01C"] },
  { adlar: ["nsaii", "nsai", "agri kesici"], atc: ["M01A", "N02BA", "B01AC06"] },
];

/** Listede İngilizce geçen, Türkçe yazılması beklenen sık alerjenler. */
const ES_ADLAR: Record<string, string[]> = {
  amoksisilin: ["J01CA04", "J01CR02"],
  ampisilin: ["J01CA01"],
  aspirin: ["B01AC06", "N02BA01"],
  "asetilsalisilik asit": ["B01AC06", "N02BA01"],
};

function etkenKodlari(terim: string, bt: BilgiTabani): string[] {
  const kodlar = new Set(ES_ADLAR[terim] ?? []);
  for (const u of bt.urunler) {
    for (const e of u.etkenler) if (metniNormallestir(e.ad) === terim) kodlar.add(e.atc);
    for (const b of u.bilesenler ?? []) if (metniNormallestir(b.ad) === terim) b.atc.forEach((a) => kodlar.add(a));
  }
  return [...kodlar];
}

export function alerjiKontrol(v: Vaka, bt: BilgiTabani): Bulgu[] {
  const out: Bulgu[] = [];
  const kaynak = { ad: "Sistem kuralı", referans: "Alerji eşleştirmesi (uzman onayı yok)", gecerlilik: "—" };
  const ekle = (alt: string, seviye: Seviye, ilaclar: string[], mesaj: string, oneri: string) =>
    out.push({
      seviye, modul: "alerji", kuralId: `ALR/${alt}`, ilgiliIlaclar: ilaclar, mesaj, oneri,
      gerekce: "Hastada bildirilen ilaç alerjisi.", kaynak, kuralDurumu: "ornek",
    });

  for (const yazilan of v.alerjiler ?? []) {
    const terim = metniNormallestir(yazilan);
    const grup = GRUPLAR.find((g) => g.adlar.includes(terim));
    const dogrudan = grup ? grup.atc : etkenKodlari(terim, bt);
    if (dogrudan.length === 0) {
      ekle(`taninmadi-${terim}`, "dikkat", [], `"${yazilan}" alerjisi tanınmadı; bu alerji için kontrol yapılamadı.`,
        "Etken madde adını ya da grubu (penisilin, sefalosporin, NSAİİ) yazın, ya da elle kontrol edin.");
      continue;
    }
    // Tek bir etken yazıldıysa aynı gruptaki diğer ilaçlar da sorulmalıdır.
    const yakin = grup
      ? (grup.capraz ?? [])
      : GRUPLAR.filter((g) => dogrudan.some((a) => atcUyar(a, g.atc))).flatMap((g) => [...g.atc, ...(g.capraz ?? [])]);

    for (const ilac of v.ilaclar) {
      const kodlar = tumAtc(ilac);
      if (kodlar.some((a) => atcUyar(a, dogrudan)))
        ekle(terim, "engelleyici", [ilac.ad], `${ilac.ad}: hastada "${yazilan}" alerjisi bildirilmiş.`,
          "Hekimle görüşmeden vermeyin.");
      else if (kodlar.some((a) => atcUyar(a, yakin)))
        ekle(`capraz-${terim}`, "dikkat", [ilac.ad], `${ilac.ad}: "${yazilan}" alerjisiyle çapraz duyarlılık olabilir.`,
          "Hastaya önceki tepkiyi sorun, gerekirse hekime danışın.");
    }
  }
  return out;
}
