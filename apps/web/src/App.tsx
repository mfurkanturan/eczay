import { useMemo, useState, type ReactNode } from "react";
import {
  degerlendir,
  ESLEME_ESIGI,
  LAB_PARAMETRELERI,
  urunBul,
  vakaOlustur,
  yapistirAyristir,
  type Bulgu,
  type HamVaka,
  type KuralDurumu,
} from "@eczay/engine";
import { bilgiTabani, bilgiTabaniUyari } from "../../../kb";

// Bu ekranda hasta kimliği alanı YOKTUR (P1). Veri hiçbir yere gönderilmez; her şey tarayıcıda çalışır.

interface Satir {
  sorgu: string;
  urunId?: string;
  dozMetni: string;
  kutu: string;
  raporluDozMg: string;
}

const bosSatir = (): Satir => ({ sorgu: "", dozMetni: "", kutu: "", raporluDozMg: "" });
const bugun = () => new Date().toISOString().slice(0, 10);

const SEVIYE_ETIKET: Record<Bulgu["seviye"], string> = {
  engelleyici: "Engelleyici",
  dikkat: "Dikkat",
  bilgi: "Bilgi",
};

const DURUM_ETIKET: Record<KuralDurumu, string | null> = {
  ornek: "ÖRNEK KURAL",
  taslak: "TASLAK — ONAYSIZ",
  onayli: null,
};

const LAB_BIRIM: Record<string, string> = {
  LDL: "mg/dL", HbA1c: "%", eGFR: "mL/dk/1,73m²", kreatinin: "mg/dL", ALT: "U/L", AST: "U/L",
};

const BRANSLAR = [
  "Aile Hekimliği", "Acil Tıp", "Beyin ve Sinir Cerrahisi", "Çocuk Sağlığı ve Hastalıkları",
  "Dermatoloji", "Endokrinoloji", "Geriatri", "Göğüs Hastalıkları", "İç Hastalıkları",
  "Kalp ve Damar Cerrahisi", "Kardiyoloji", "Nefroloji", "Nöroloji", "Radyoloji",
];

const sayiyaCevir = (s: string) => Number(s.replace(",", "."));

export function App() {
  const [tarih, setTarih] = useState(bugun());
  const [yas, setYas] = useState("");
  const [receteBrans, setReceteBrans] = useState("");
  const [satirlar, setSatirlar] = useState<Satir[]>([bosSatir()]);
  const [raporVar, setRaporVar] = useState(false);
  const [raporTuru, setRaporTuru] = useState<"" | "uzman" | "heyet">("");
  const [icd, setIcd] = useState("");
  const [brans, setBrans] = useState("");
  const [raporBas, setRaporBas] = useState("");
  const [raporBit, setRaporBit] = useState("");
  const [lab, setLab] = useState<Record<string, string>>({});
  const [yapistirMetni, setYapistirMetni] = useState("");
  const [yapistirNotu, setYapistirNotu] = useState("");
  const [isaretli, setIsaretli] = useState<Record<string, boolean>>({});

  const doluSatirlar = useMemo(() => satirlar.filter((s) => s.sorgu.trim() || s.urunId), [satirlar]);

  const ham: HamVaka = useMemo(() => {
    const labDegerleri = Object.fromEntries(
      Object.entries(lab)
        .filter(([, v]) => v.trim() !== "")
        .map(([k, v]) => [k, sayiyaCevir(v)]),
    );
    return {
      degerlendirmeTarihi: tarih,
      ...(yas.trim() ? { yas: Number(yas) } : {}),
      ...(receteBrans.trim() ? { receteHekimBrans: receteBrans } : {}),
      lab: labDegerleri,
      ilaclar: doluSatirlar.map((s) => ({
        ...(s.urunId ? { urunId: s.urunId } : { sorgu: s.sorgu }),
        dozMetni: s.dozMetni,
        ...(s.kutu.trim() ? { kutu: Number(s.kutu) } : {}),
        ...(s.raporluDozMg.trim() ? { raporluDozMg: sayiyaCevir(s.raporluDozMg) } : {}),
      })),
      ...(raporVar
        ? {
            rapor: {
              ...(raporTuru ? { turu: raporTuru } : {}),
              icd10: icd.split(/[,\s;]+/).filter(Boolean),
              ...(brans ? { hekimBrans: brans } : {}),
              ...(raporBas ? { baslangic: raporBas } : {}),
              ...(raporBit ? { bitis: raporBit } : {}),
            },
          }
        : {}),
    };
  }, [tarih, yas, receteBrans, lab, doluSatirlar, raporVar, raporTuru, icd, brans, raporBas, raporBit]);

  const bulgular = useMemo(() => {
    if (ham.ilaclar.length === 0) return [];
    const { vaka } = vakaOlustur(ham, bilgiTabani);
    return degerlendir(vaka, bilgiTabani);
  }, [ham]);

  const uyarilar = bulgular.filter((b) => b.tur !== "kontrol");
  const kontroller = bulgular.filter((b) => b.tur === "kontrol");

  const guncelle = (i: number, deg: Partial<Satir>) =>
    setSatirlar((s) => s.map((x, j) => (j === i ? { ...x, ...deg } : x)));

  const yapistir = () => {
    const sonuc = yapistirAyristir(yapistirMetni, bilgiTabani.urunler);
    const yeni = sonuc.ilaclar.map((h) => ({ ...bosSatir(), sorgu: h.sorgu ?? "", dozMetni: h.dozMetni ?? "" }));
    setSatirlar((s) => [...s.filter((x) => x.sorgu.trim() || x.urunId), ...yeni, bosSatir()]);
    setYapistirMetni("");
    setYapistirNotu(
      `${yeni.length} ilaç eklendi` +
        (sonuc.atilanSatir
          ? `; ilaç olarak tanınmayan veya kimlik içerebilecek ${sonuc.atilanSatir} satır atıldı.`
          : "."),
    );
  };

  const sayac = {
    engelleyici: uyarilar.filter((b) => b.seviye === "engelleyici").length,
    dikkat: uyarilar.filter((b) => b.seviye === "dikkat").length,
    bilgi: uyarilar.filter((b) => b.seviye === "bilgi").length,
  };
  const kontrolAnahtari = (b: Bulgu) => `${b.kuralId}|${b.ilgiliIlaclar.join("+")}`;
  const tamamlanan = kontroller.filter((b) => isaretli[kontrolAnahtari(b)]).length;

  return (
    <div className="sayfa">
      <div className="ornek-bant" role="alert">
        <strong>DENEME SÜRÜMÜ.</strong> {bilgiTabaniUyari}
      </div>

      <header>
        <h1>Reçete Kontrol</h1>
        <p className="alt">Rapor uygunluğu · etkileşim · yaş · mükerrer · Hasta kimliği girilmez, veri cihazdan çıkmaz.</p>
      </header>

      <main>
        <section className="panel giris">
          <h2>Vaka</h2>

          <datalist id="branslar">
            {BRANSLAR.map((b) => (
              <option key={b} value={b} />
            ))}
          </datalist>

          <div className="izgara">
            <label>
              Reçete tarihi
              <input type="date" value={tarih} onChange={(e) => setTarih(e.target.value)} />
            </label>
            <label>
              Yaş
              <input type="number" min={0} max={120} value={yas} onChange={(e) => setYas(e.target.value)} placeholder="ör. 67" />
            </label>
            <label className="genis">
              Reçeteyi yazan hekimin branşı
              <input list="branslar" value={receteBrans} onChange={(e) => setReceteBrans(e.target.value)} placeholder="ör. Aile Hekimliği" />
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
                <th>Kutu</th>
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
                Rapor türü
                <select value={raporTuru} onChange={(e) => setRaporTuru(e.target.value as typeof raporTuru)}>
                  <option value="">Seçin…</option>
                  <option value="uzman">Uzman hekim raporu</option>
                  <option value="heyet">Sağlık kurulu (heyet) raporu</option>
                </select>
              </label>
              <label>
                Raporu düzenleyen branş
                <input list="branslar" value={brans} onChange={(e) => setBrans(e.target.value)} />
              </label>
              <label className="genis">
                Tanı (ICD-10)
                <input value={icd} onChange={(e) => setIcd(e.target.value)} placeholder="ör. E78.0, I10" />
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

          <details className="yapistir">
            <summary>Laboratuvar değerleri (opsiyonel)</summary>
            <p className="not">Rapordaki veya tahlildeki değerler. Boş bırakılan şartlar kontrol listesine düşer.</p>
            <div className="izgara uclu">
              {LAB_PARAMETRELERI.map((p) => (
                <label key={p}>
                  {p} <span className="birim">({LAB_BIRIM[p] ?? ""})</span>
                  <input
                    inputMode="decimal"
                    value={lab[p] ?? ""}
                    onChange={(e) => setLab((l) => ({ ...l, [p]: e.target.value }))}
                  />
                </label>
              ))}
            </div>
          </details>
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
                {kontroller.length > 0 && (
                  <span className="rozet kontrol">
                    {tamamlanan}/{kontroller.length} elle kontrol
                  </span>
                )}
              </div>
              {uyarilar.length === 0 ? (
                <p className="temiz">
                  Tanımlı kurallara göre uyarı yok. Bu, yalnızca bilgi tabanındaki kurallar için geçerlidir.
                </p>
              ) : (
                <ul className="bulgular">
                  {uyarilar.map((b, i) => (
                    <BulguKarti key={`${b.kuralId}-${i}`} b={b} />
                  ))}
                </ul>
              )}

              {kontroller.length > 0 && (
                <div className="kontrol-listesi">
                  <h3>Elle kontrol edilecekler</h3>
                  <p className="not">Sistem bu şartları otomatik doğrulayamaz. Raporu inceleyip işaretleyin.</p>
                  <ul>
                    {kontroller.map((b) => {
                      const anahtar = kontrolAnahtari(b);
                      return (
                        <li key={anahtar}>
                          <label className="satir-label kontrol-madde">
                            <input
                              type="checkbox"
                              checked={!!isaretli[anahtar]}
                              onChange={(e) => setIsaretli((m) => ({ ...m, [anahtar]: e.target.checked }))}
                            />
                            <span>
                              <strong>{b.ilgiliIlaclar.join(", ")}:</strong> {b.mesaj.replace(`${b.ilgiliIlaclar[0]}: `, "")}
                              <DurumRozeti b={b} />
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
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
      <td>
        <input
          className="dar"
          type="number"
          min={1}
          value={satir.kutu}
          onChange={(e) => onChange({ kutu: e.target.value })}
          placeholder="kutu"
        />
      </td>
      {raporVar && (
        <td>
          <input
            className="kisa"
            inputMode="decimal"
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

function DurumRozeti({ b }: { b: Bulgu }) {
  const etiket = b.kuralDurumu ? DURUM_ETIKET[b.kuralDurumu] : null;
  return etiket ? <span className={`rozet durum-${b.kuralDurumu}`}>{etiket}</span> : null;
}

function BulguKarti({ b }: { b: Bulgu }) {
  return (
    <li className={`bulgu ${b.seviye}`}>
      <div className="bulgu-ust">
        <span className={`rozet ${b.seviye}`}>{SEVIYE_ETIKET[b.seviye]}</span>
        <code className="kural">{b.kuralId}</code>
        <DurumRozeti b={b} />
      </div>
      <p className="mesaj">{b.mesaj}</p>
      {b.oneri && <p className="oneri">→ {b.oneri}</p>}
      <details>
        <summary>Neden?</summary>
        <p>{b.gerekce}</p>
        <p className="kaynak">
          Kaynak: {b.kaynak.ad} — {b.kaynak.referans} · Geçerlilik: {b.kaynak.gecerlilik}
        </p>
        {b.kaynak.metin && <blockquote className="alinti">{b.kaynak.metin}</blockquote>}
      </details>
    </li>
  );
}
