// Hangi ilaç listesinin kullanıldığını söyler; TİTCK dosyasını yükletir.
import { useRef, useState } from "react";
import { bilgiTabani } from "../../../../kb";
import { kayitliListe, listeYukle, listeyiKaldir } from "../urun-listesi";
import { Dugme, Grup, Rozet } from "../ui/bilesenler";

export function ListeCubugu() {
  const girdi = useRef<HTMLInputElement>(null);
  const [durum, setDurum] = useState("");
  const liste = kayitliListe();
  const sayi = bilgiTabani.urunler.length.toLocaleString("tr-TR");

  async function sec(dosya: File | undefined) {
    if (!dosya) return;
    setDurum("Dosya okunuyor…");
    try {
      await listeYukle(dosya);
      location.reload();
    } catch (e) {
      setDurum(e instanceof Error ? e.message : "Bu dosya okunamadı.");
      if (girdi.current) girdi.current.value = "";
    }
  }

  return (
    <Grup
      className="print:hidden"
      baslik="İlaç listesi"
      sag={<Rozet tur={liste ? "tamam" : "kontrol"}>{liste ? `${sayi} ilaç` : `${sayi} örnek ilaç`}</Rozet>}
      govde="flex flex-col gap-2.5 p-4"
    >
      <p className="text-ikincil">
        {liste ? (
          <>Yüklü dosya: <span className="break-all">{liste.dosya.slice(0, 60)}</span></>
        ) : (
          <>
            Tüm ilaçları tanıması için{" "}
            <a className="text-vurgu underline" href="https://www.titck.gov.tr/dinamikmodul/43" target="_blank" rel="noreferrer">TİTCK sayfasından</a>{" "}
            güncel Excel listesini yükleyin. Dosya yalnız bu cihazda tutulur.
          </>
        )}
      </p>
      <input ref={girdi} type="file" accept=".xlsx" className="sr-only" tabIndex={-1} aria-label="TİTCK ilaç listesi dosyası" onChange={(e) => void sec(e.target.files?.[0])} />
      <div className="flex flex-wrap gap-2">
        <Dugme onClick={() => girdi.current?.click()}>{liste ? "Başka dosya yükle" : "Excel dosyası yükle"}</Dugme>
        {liste && <Dugme onClick={() => { listeyiKaldir(); location.reload(); }}>Listeyi kaldır</Dugme>}
      </div>
      {durum && <p role="status" className="text-engel">{durum}</p>}
    </Grup>
  );
}
