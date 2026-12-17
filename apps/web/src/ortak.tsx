// Birden fazla sayfanın kullandığı küçük parçalar.
import type { KuralDurumu } from "@eczay/engine";

const DURUM_ETIKET: Record<KuralDurumu, string> = { ornek: "DENEME KURALI", taslak: "ECZACI BAKMADI", onayli: "ECZACI ONAYLADI" };

/** Kural durumu etiketi. Bulgularda onaylı kural etiket göstermez; kural listesinde gösterir. */
export function DurumRozeti({ durum, onayliDaGoster }: { durum?: KuralDurumu; onayliDaGoster?: boolean }) {
  if (!durum || (durum === "onayli" && !onayliDaGoster)) return null;
  return <span className="cerceve whitespace-nowrap px-1.5 text-xs font-medium text-soluk">{DURUM_ETIKET[durum]}</span>;
}

/**
 * Mevzuat metnindeki satır sonları PDF kırılımıdır, cümle ortasına düşer. Ekranda satırları birleştirir;
 * yalnızca fıkra başlarını "(4) …" ve bölüm ayraçlarını "--- SUT … ---" yeni satırda bırakır.
 * Kaydedilen alıntı değişmez (birebirlik korunur); bu yalnız gösterimdir.
 */
export const alintiDuzenle = (m: string) =>
  m.replace(/\n(?!\s*(?:---|\(\d+\)\s))/g, " ").replace(/\n{2,}/g, "\n\n").replace(/ {2,}/g, " ");

export function Alinti({ metin }: { metin: string }) {
  return (
    <blockquote className="max-h-56 overflow-y-auto whitespace-pre-line border-l-2 border-acik-kenar pl-3 leading-relaxed text-soluk">
      {alintiDuzenle(metin)}
    </blockquote>
  );
}
