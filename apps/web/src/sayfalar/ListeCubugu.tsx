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
    setDurum("Okuyorum…");
    try {
      await listeYukle(dosya);
      location.reload();
    } catch (e) {
      setDurum(e instanceof Error ? e.message : "Bu dosyayı okuyamadım.");
      if (girdi.current) girdi.current.value = "";
    }
  }

  return (
    <div className="cerceve mx-3 mt-3 flex flex-wrap items-center gap-2 bg-panel px-4 py-2 print:hidden">
      <p className="mr-auto min-w-0">
        {liste ? (
          <><strong>{bilgiTabani.urunler.length.toLocaleString("tr-TR")} ilaç</strong> tanıyorum <span className="text-soluk">({liste.dosya.slice(0, 40)})</span></>
        ) : (
          <>
            Şimdi yalnız <strong>{bilgiTabani.urunler.length} örnek ilaç</strong> tanıyorum. Hepsini tanımam için{" "}
            <a className="text-vurgu underline" href="https://www.titck.gov.tr/dinamikmodul/43" target="_blank" rel="noreferrer">şu sayfadan</a>{" "}
            en yeni Excel dosyasını indir, sonra düğmeye bas. Dosya bu cihazda kalır.
          </>
        )}
      </p>
      <input ref={girdi} type="file" accept=".xlsx" className="sr-only" tabIndex={-1} aria-label="TİTCK ilaç listesi dosyası" onChange={(e) => void sec(e.target.files?.[0])} />
      <Dugme onClick={() => girdi.current?.click()}>{liste ? "Başka dosya seç" : "İlaç dosyasını seç"}</Dugme>
      {liste && <Dugme onClick={() => { listeyiKaldir(); location.reload(); }}>Listeyi sil</Dugme>}
      {durum && <p role="status" className="w-full text-engel">{durum}</p>}
    </div>
  );
}
