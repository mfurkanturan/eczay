// Hangi ilaç listesinin kullanıldığını söyler; TİTCK dosyasını yükletir.
import { useRef, useState } from "react";
import { bilgiTabani } from "../../../../kb";
import { kayitliListe, listeYukle, listeyiKaldir } from "../urun-listesi";
import { Dugme } from "../ui/bilesenler";

export function ListeCubugu() {
  const girdi = useRef<HTMLInputElement>(null);
  const [durum, setDurum] = useState("");
  const liste = kayitliListe();

  async function sec(dosya: File | undefined) {
    if (!dosya) return;
    setDurum("Okunuyor…");
    try {
      await listeYukle(dosya);
      location.reload();
    } catch (e) {
      setDurum(e instanceof Error ? e.message : "Dosya okunamadı.");
      if (girdi.current) girdi.current.value = "";
    }
  }

  return (
    <div className="cerceve mx-3 mt-3 flex flex-wrap items-center gap-2 bg-panel px-4 py-2 print:hidden">
      <p className="mr-auto min-w-0">
        {liste ? (
          <>İlaç listesi: <strong>{bilgiTabani.urunler.length.toLocaleString("tr-TR")} ürün</strong> <span className="text-soluk">({liste.dosya.slice(0, 40)})</span></>
        ) : (
          <>
            Şu an yalnız <strong>{bilgiTabani.urunler.length} örnek ilaç</strong> tanınıyor. Tam liste için{" "}
            <a className="text-vurgu underline" href="https://www.titck.gov.tr/dinamikmodul/43" target="_blank" rel="noreferrer">TİTCK sayfasından</a>{" "}
            güncel Excel dosyasını indirip yükleyin; dosya cihazınızdan çıkmaz.
          </>
        )}
      </p>
      <input ref={girdi} type="file" accept=".xlsx" className="sr-only" tabIndex={-1} aria-label="TİTCK ilaç listesi dosyası" onChange={(e) => void sec(e.target.files?.[0])} />
      <Dugme onClick={() => girdi.current?.click()}>{liste ? "Listeyi değiştir" : "İlaç listesi yükle"}</Dugme>
      {liste && <Dugme onClick={() => { listeyiKaldir(); location.reload(); }}>Kaldır</Dugme>}
      {durum && <p role="status" className="w-full text-engel">{durum}</p>}
    </div>
  );
}
