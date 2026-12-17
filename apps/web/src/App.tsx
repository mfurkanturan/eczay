import { useMemo, useState, type ReactNode } from "react";
import {
  degerlendir,
  ESLEME_ESIGI,
  urunBul,
  vakaOlustur,
  yapistirAyristir,
  type Bulgu,
  type HamVaka,
} from "@eczay/engine";
import { bilgiTabani, bilgiTabaniUyari } from "../../../kb";

// Bu ekranda hasta kimliği alanı YOKTUR (P1). Veri hiçbir yere gönderilmez; her şey tarayıcıda çalışır.

interface Satir {
  sorgu: string;
  urunId?: string;
  dozMetni: string;
  raporluDozMg: string;
}

const bosSatir = (): Satir => ({ sorgu: "", dozMetni: "", raporluDozMg: "" });
const bugun = () => new Date().toISOString().slice(0, 10);

const SEVIYE_ETIKET: Record<Bulgu["seviye"], string> = {
  engelleyici: "Engelleyici",
  dikkat: "Dikkat",
  bilgi: "Bilgi",
};

const BRANSLAR = ["Kardiyoloji", "İç Hastalıkları", "Endokrinoloji", "Nöroloji", "Aile Hekimliği", "Dermatoloji"];

export function App() {
  const [tarih, setTarih] = useState(bugun());
  const [yas, setYas] = useState("");
  const [satirlar, setSatirlar] = useState<Satir[]>([bosSatir()]);
  const [raporVar, setRaporVar] = useState(false);
  const [icd, setIcd] = useState("");
  const [brans, setBrans] = useState("");
  const [raporBas, setRaporBas] = useState("");
  const [raporBit, setRaporBit] = useState("");
  const [yapistirMetni, setYapistirMetni] = useState("");
  const [yapistirNotu, setYapistirNotu] = useState("");

  const doluSatirlar = useMemo(() => satirlar.filter((s) => s.sorgu.trim() || s.urunId), [satirlar]);

  const ham: HamVaka = useMemo(
    () => ({
      degerlendirmeTarihi: tarih,
      ...(yas.trim() ? { yas: Number(yas) } : {}),
      ilaclar: doluSatirlar.map((s) => ({
        ...(s.urunId ? { urunId: s.urunId } : { sorgu: s.sorgu }),
        dozMetni: s.dozMetni,
        ...(s.raporluDozMg.trim() ? { raporluDozMg: Number(s.raporluDozMg) } : {}),
      })),
      ...(raporVar
        ? {
            rapor: {
              icd10: icd.split(/[,\s;]+/).filter(Boolean),
              ...(brans ? { hekimBrans: brans } : {}),
              ...(raporBas ? { baslangic: raporBas } : {}),
              ...(raporBit ? { bitis: raporBit } : {}),
            },
          }
        : {}),
    }),
    [tarih, yas, doluSatirlar, raporVar, icd, brans, raporBas, raporBit],
  );

  const bulgular = useMemo(() => {
    if (ham.ilaclar.length === 0) return [];
    const { vaka } = vakaOlustur(ham, bilgiTabani);
    return degerlendir(vaka, bilgiTabani);
  }, [ham]);

  const guncelle = (i: number, deg: Partial<Satir>) =>
    setSatirlar((s) => s.map((x, j) => (j === i ? { ...x, ...deg } : x)));

  const yapistir = () => {
    const sonuc = yapistirAyristir(yapistirMetni, bilgiTabani.urunler);
    const yeni = sonuc.ilaclar.map((h) => ({ ...bosSatir(), sorgu: h.sorgu ?? "", dozMetni: h.dozMetni ?? "" }));
    setSatirlar((s) => [...s.filter((x) => x.sorgu.trim() || x.urunId), ...yeni, bosSatir()]);
    setYapistirMetni("");
    setYapistirNotu(
      `${yeni.length} ilaç eklendi` + (sonuc.atilanSatir
          ? `; ilaç olarak tanınmayan veya kimlik içerebilecek ${sonuc.atilanSatir} satır atıldı.`
          : "."),
    );
  };

  const sayac = {
    engelleyici: bulgular.filter((b) => b.seviye === "engelleyici").length,
    dikkat: bulgular.filter((b) => b.seviye === "dikkat").length,
    bilgi: bulgular.filter((b) => b.seviye === "bilgi").length,
  };

  return (
    <div className="sayfa">
      <div className="ornek-bant" role="alert">
        <strong>ÖRNEK VERİ.</strong> {bilgiTabaniUyari}
      </div>

      <header>
        <h1>Reçete Kontrol</h1>
        <p className="alt">Rapor uygunluğu · etkileşim · yaş · mükerrer · Hasta kimliği girilmez, veri cihazdan çıkmaz.</p>
      </header>

      <main>
        <section className="panel giris">
          <h2>Vaka</h2>

          <div className="izgara">
            <label>
              Reçete tarihi
              <input type="date" value={tarih} onChange={(e) => setTarih(e.target.value)} />
            </label>
            <label>
              Yaş
              <input type="number" min={0} max={120} value={yas} onChange={(e) => setYas(e.target.value)} placeholder="ör. 67" />
            </label>
          </div>

          <h3>İlaçlar</h3>
          <datalist id="urunler">
            {bilgiTabani.urunler.map((u) => (
              <option key={u.id} value={u.ad} />
            ))}
          </datalist>
          <table className="ilaclar">
            <thead>
              <tr>
                <th>İlaç (ad veya barkod)</th>
                <th>Doz</th>
                {raporVar && <th>Raporlu doz (mg/gün)</th>}
                <th />
              </tr>
            </thead>
            <tbody>
              {satirlar.map((s, i) => (
                <IlacSatiri
                  key={i}
                  satir={s}
                  raporVar={raporVar}
                  onChange={(deg) => guncelle(i, deg)}
                  onSil={() => setSatirlar((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : [bosSatir()]))}
                />
              ))}
            </tbody>
          </table>
          <button className="ikincil" onClick={() => setSatirlar((s) => [...s, bosSatir()])}>
            + İlaç ekle
          </button>

          <details className="yapistir">
            <summary>Ekrandan yapıştır</summary>
            <textarea
              rows={5}
              value={yapistirMetni}
              onChange={(e) => setYapistirMetni(e.target.value)}
              placeholder={"SIMVASTATIN 40 MG 28 TABLET   1x1\nKlaritromisin 500 mg 2x1"}
            />
            <button className="ikincil" onClick={yapistir} disabled={!yapistirMetni.trim()}>
              Ayrıştır ve ekle
            </button>
            {yapistirNotu && <p className="not">{yapistirNotu}</p>}
          </details>

          <h3>
            <label className="satir-label">
              <input type="checkbox" checked={raporVar} onChange={(e) => setRaporVar(e.target.checked)} /> Rapor var
            </label>
          </h3>
          {raporVar && (
            <div className="izgara">
              <label>
                Tanı (ICD-10)
                <input value={icd} onChange={(e) => setIcd(e.target.value)} placeholder="ör. E78.0, I10" />
              </label>
              <label>
                Hekim branşı
                <input list="branslar" value={brans} onChange={(e) => setBrans(e.target.value)} />
                <datalist id="branslar">
                  {BRANSLAR.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </label>
              <label>
                Rapor başlangıç
                <input type="date" value={raporBas} onChange={(e) => setRaporBas(e.target.value)} />
              </label>
              <label>
                Rapor bitiş
                <input type="date" value={raporBit} onChange={(e) => setRaporBit(e.target.value)} />
              </label>
            </div>
          )}
        </section>

        <section className="panel sonuc">
          <h2>Sonuç</h2>
          {ham.ilaclar.length === 0 ? (
            <p className="bos">İlaç girildiğinde kontrol sonuçları burada görünür.</p>
          ) : (
            <>
              <div className="sayaclar">
                <span className="rozet engelleyici">{sayac.engelleyici} engelleyici</span>
                <span className="rozet dikkat">{sayac.dikkat} dikkat</span>
                <span className="rozet bilgi">{sayac.bilgi} bilgi</span>
              </div>
              {bulgular.length === 0 ? (
                <p className="temiz">
                  Tanımlı kurallara göre uyarı yok. Bu, yalnızca bilgi tabanındaki kurallar için geçerlidir.
                </p>
              ) : (
                <ul className="bulgular">
                  {bulgular.map((b, i) => (
                    <BulguKarti key={`${b.kuralId}-${i}`} b={b} />
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      </main>

      <footer>
        Bilgi tabanı: <code>{bilgiTabani.surum}</code> · Karar destek aracıdır; mesleki değerlendirmenin yerine geçmez.
      </footer>
    </div>
  );
}

function IlacSatiri({
  satir,
  raporVar,
  onChange,
  onSil,
}: {
  satir: Satir;
  raporVar: boolean;
  onChange: (d: Partial<Satir>) => void;
  onSil: () => void;
}) {
  const adaylar = useMemo(() => (satir.sorgu.trim() ? urunBul(satir.sorgu, bilgiTabani.urunler) : []), [satir.sorgu]);
  const secili = satir.urunId ? bilgiTabani.urunler.find((u) => u.id === satir.urunId) : undefined;
  const ilk = adaylar[0];

  let durum: ReactNode = null;
  if (secili) durum = <span className="esleme ok">✓ {secili.ad}</span>;
  else if (!satir.sorgu.trim()) durum = null;
  else if (ilk && ilk.guven >= ESLEME_ESIGI) durum = <span className="esleme ok">✓ {ilk.urun.ad}</span>;
  else if (ilk)
    durum = (
      <select className="esleme sec" value="" onChange={(e) => onChange({ urunId: e.target.value })}>
        <option value="">Hangisi? seçin…</option>
        {adaylar.slice(0, 5).map((a) => (
          <option key={a.urun.id} value={a.urun.id}>
            {a.urun.ad}
          </option>
        ))}
      </select>
    );
  else durum = <span className="esleme yok">✗ tanınmadı</span>;

  return (
    <tr>
      <td>
        <input
          list="urunler"
          value={satir.sorgu}
          onChange={(e) => onChange({ sorgu: e.target.value, urunId: undefined })}
          placeholder="ör. simvastatin 40"
        />
        <div>{durum}</div>
      </td>
      <td>
        <input className="kisa" value={satir.dozMetni} onChange={(e) => onChange({ dozMetni: e.target.value })} placeholder="1x1" />
      </td>
      {raporVar && (
        <td>
          <input
            className="kisa"
            type="number"
            placeholder="raporlu mg/gün"
            value={satir.raporluDozMg}
            onChange={(e) => onChange({ raporluDozMg: e.target.value })}
          />
        </td>
      )}
      <td>
        <button className="sil" onClick={onSil} aria-label="Satırı sil">
          ×
        </button>
      </td>
    </tr>
  );
}

function BulguKarti({ b }: { b: Bulgu }) {
  return (
    <li className={`bulgu ${b.seviye}`}>
      <div className="bulgu-ust">
        <span className={`rozet ${b.seviye}`}>{SEVIYE_ETIKET[b.seviye]}</span>
        <code className="kural">{b.kuralId}</code>
        {b.ornek && <span className="rozet ornek">ÖRNEK KURAL</span>}
      </div>
      <p className="mesaj">{b.mesaj}</p>
      {b.oneri && <p className="oneri">→ {b.oneri}</p>}
      <details>
        <summary>Neden?</summary>
        <p>{b.gerekce}</p>
        <p className="kaynak">
          Kaynak: {b.kaynak.ad} — {b.kaynak.referans} · Geçerlilik: {b.kaynak.gecerlilik}
        </p>
      </details>
    </li>
  );
}
