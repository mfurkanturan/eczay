// Kullanıcının yüklediği TİTCK listesi: yalnız bu tarayıcıda saklanır, hiçbir yere gönderilmez.
import { urunListesiKur } from "../../../kb";
import ornekUrunler from "../../../kb/urunler.json";
import { derle, satirlariOku, type TitckSatiri } from "../../../kb/titck.mjs";

const ANAHTAR = "eczay-urun-listesi";

export interface Liste {
  dosya: string;
  satirlar: TitckSatiri[];
}

export function kayitliListe(): Liste | null {
  try {
    return JSON.parse(localStorage.getItem(ANAHTAR) ?? "null") as Liste | null;
  } catch {
    return null;
  }
}

/** Sayfa çizilmeden önce çağrılır. */
export function listeyiKur() {
  const l = kayitliListe();
  if (l) urunListesiKur(l.satirlar);
}

const ac = async (veri: Uint8Array) =>
  new Uint8Array(await new Response(new Blob([veri as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());

export async function listeYukle(dosya: File) {
  const satirlar = derle(await satirlariOku(new Uint8Array(await dosya.arrayBuffer()), ac), ornekUrunler);
  if (satirlar.length < 1000) throw new Error(`Dosyada yalnızca ${satirlar.length} ürün bulundu; güncel "E-Reçete İlaç Listesi"ni seçin.`);
  localStorage.setItem(ANAHTAR, JSON.stringify({ dosya: dosya.name, satirlar } satisfies Liste));
}

export const listeyiKaldir = () => localStorage.removeItem(ANAHTAR);
