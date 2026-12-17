import { useMemo, useState, type ReactNode } from "react";
import {
  degerlendir, ESLEME_ESIGI, LAB_PARAMETRELERI, urunBul, vakaOlustur, yapistirAyristir, type Bulgu,
} from "@eczay/engine";
import { bilgiTabani } from "../../../../kb";
import { bosForm, bosSatir, doluSatirlar, formdanHamVaka, type Form, type RaporTuru, type Satir } from "../form";
import { ornekler } from "../ornekler";
import { Alinti, DurumRozeti } from "../ortak";
import { Acilir, Sekmeler, Alan, Dugme, Girdi, Grup, Liste, alanSinifi, basHucre, cn, hucre } from "../ui/bilesenler";

// Bu ekranda hasta kimliği alanı YOKTUR (P1). Veri hiçbir yere gönderilmez; her şey tarayıcıda çalışır.

type Seviye = Bulgu["seviye"];

const bugun = () => new Date().toISOString().slice(0, 10);

const SEVIYE: Record<Seviye, { etiket: string; kisa: string; hucre: string }> = {
  engelleyici: { etiket: "Engelleyici", kisa: "ENGEL", hucre: "bg-engel-zemin text-engel" },
  dikkat: { etiket: "Dikkat", kisa: "DİKKAT", hucre: "bg-dikkat-zemin" },
  bilgi: { etiket: "Bilgi", kisa: "BİLGİ", hucre: "bg-bilgi-zemin text-bilgi" },
};

const RAPOR_TURLERI = [["uzman", "Uzman hekim raporu"], ["heyet", "Sağlık kurulu (heyet) raporu"]] as const;

const LAB_BIRIM: Record<string, string> = {
  LDL: "mg/dL", HbA1c: "%", eGFR: "mL/dk/1,73m²", kreatinin: "mg/dL", ALT: "U/L", AST: "U/L",
};

const BRANSLAR = [
  "Aile Hekimliği", "Acil Tıp", "Beyin ve Sinir Cerrahisi", "Çocuk Sağlığı ve Hastalıkları",
  "Dermatoloji", "Endokrinoloji", "Geriatri", "Göğüs Hastalıkları", "İç Hastalıkları",
  "Kalp ve Damar Cerrahisi", "Kardiyoloji", "Nefroloji", "Nöroloji", "Radyoloji",
];

/** Bulgu başlığı ilaç adını zaten gösterdiği için mesajın başındaki "İlaç: " önekini atar. */
function mesajGovdesi(b: Bulgu) {
  const adaylar = [b.ilgiliIlaclar.join(" + "), b.ilgiliIlaclar.join(", "), ...b.ilgiliIlaclar].filter(Boolean);
  const buyukBas = (s: string) => s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);
  for (const a of adaylar) if (b.mesaj.startsWith(`${a}: `)) return buyukBas(b.mesaj.slice(a.length + 2));
  return b.mesaj;
}

const kontrolAnahtari = (b: Bulgu) => `${b.kuralId}|${b.ilgiliIlaclar.join("+")}`;

interface Karar {
  tur: "engel" | "dikkat" | "temiz";
  baslik: string;
  alt: string;
}

/** Tek bakışta okunan sonuç. "Sorun yok" asla denmez (P7). */
function kararVer(sayac: Record<Seviye, number>, bekleyen: number, eslesmeyen: number): Karar {
  if (sayac.engelleyici > 0)
    return { tur: "engel", baslik: `${sayac.engelleyici} engel var`, alt: "Reçete bu hâliyle karşılanmamalı; aşağıdaki maddelere bakın." };
  if (eslesmeyen > 0)
    return { tur: "dikkat", baslik: `${eslesmeyen} ilaç kontrol edilemedi`, alt: "İlacı seçin ya da adını düzeltin; bu satırlar denetlenmedi." };
  if (sayac.dikkat > 0)
    return { tur: "dikkat", baslik: "Kontrol gerekli", alt: `${sayac.dikkat} dikkat uyarısı var.` };
  if (bekleyen > 0)
    return { tur: "dikkat", baslik: "Elle kontrol bekliyor", alt: `${bekleyen} madde işaretlenmedi.` };
  return { tur: "temiz", baslik: "Tanımlı kurallarda uyarı yok", alt: "Yalnızca bilgi tabanındaki kurallar için geçerlidir." };
}

const KARAR_STIL: Record<Karar["tur"], string> = {
  engel: "border-engel bg-engel-zemin text-engel",
  dikkat: "border-dikkat bg-dikkat-zemin text-dikkat",
  temiz: "border-tamam bg-tamam-zemin text-tamam",
};

export function Kontrol() {
  const [form, setForm] = useState<Form>(() => bosForm(bugun()));
  const [girisSekmesi, setGirisSekmesi] = useState("elle");
  const [yapistirMetni, setYapistirMetni] = useState("");
  const [yapistirNotu, setYapistirNotu] = useState("");
  const [isaretli, setIsaretli] = useState<Record<string, boolean>>({});
  const [kopyaNotu, setKopyaNotu] = useState("");
  const [secili, setSecili] = useState(0);

  const { tarih, yas, receteBrans, satirlar, raporVar, raporTuru, icd, brans, raporBas, raporBit, lab } = form;
  const degistir = (deg: Partial<Form>) => {
    setForm((f) => ({ ...f, ...deg }));
    setKopyaNotu("");
  };

  const dolu = doluSatirlar(form);
  const ham = useMemo(() => formdanHamVaka(form), [form]);
  const bulgular = useMemo(() => {
    if (ham.ilaclar.length === 0) return [];
    const { vaka } = vakaOlustur(ham, bilgiTabani);
    return degerlendir(vaka, bilgiTabani);
  }, [ham]);

  const uyarilar = bulgular.filter((b) => b.tur !== "kontrol");
  const kontroller = bulgular.filter((b) => b.tur === "kontrol");
  const ilacVar = ham.ilaclar.length > 0;
  const sayac: Record<Seviye, number> = {
    engelleyici: uyarilar.filter((b) => b.seviye === "engelleyici").length,
    dikkat: uyarilar.filter((b) => b.seviye === "dikkat").length,
    bilgi: uyarilar.filter((b) => b.seviye === "bilgi").length,
  };
  const tamamlanan = kontroller.filter((b) => isaretli[kontrolAnahtari(b)]).length;
  const eslesmeyen = bulgular.filter((b) => b.kuralId === "SIS/belirsiz" || b.kuralId === "SIS/taninmadi").length;
  const karar = kararVer(sayac, kontroller.length - tamamlanan, eslesmeyen);
  const seciliBulgu = uyarilar[Math.min(secili, uyarilar.length - 1)];

  const temizle = (yeni: Form = bosForm(bugun())) => {
    setForm(yeni);
    setIsaretli({});
    setYapistirMetni("");
    setYapistirNotu("");
    setKopyaNotu("");
    setSecili(0);
  };

  const ornekYukle = (yeni: Form) => {
    temizle(yeni);
    setGirisSekmesi("elle");
    window.scrollTo(0, 0);
  };

  const guncelle = (i: number, deg: Partial<Satir>) =>
    degistir({ satirlar: satirlar.map((x, j) => (j === i ? { ...x, ...deg } : x)) });

  const yapistir = () => {
    const sonuc = yapistirAyristir(yapistirMetni, bilgiTabani.urunler);
    const yeni = sonuc.ilaclar.map((h) => ({ ...bosSatir(), sorgu: h.sorgu ?? "", dozMetni: h.dozMetni ?? "" }));
    degistir({ satirlar: [...dolu, ...yeni, bosSatir()] });
    setYapistirMetni("");
    setYapistirNotu(
      `${yeni.length} ilaç eklendi` +
        (sonuc.atilanSatir ? `; ilaç olarak tanınmayan veya kimlik içerebilecek ${sonuc.atilanSatir} satır atıldı.` : "."),
    );
    // Eklenenleri gözden geçirmek için listeye geç
    if (yeni.length > 0) setGirisSekmesi("elle");
  };

  /** Düz metin özet. Formda kimlik alanı olmadığı için özette de kimlik bilgisi yoktur. */
  const ozetMetni = () =>
    [
      `eczay reçete kontrolü (DEMO) — reçete tarihi ${tarih.split("-").reverse().join(".")}`,
      `Sonuç: ${karar.baslik}`,
      "",
      ...uyarilar.map((b) => `[${SEVIYE[b.seviye].etiket}] ${b.ilgiliIlaclar.join(" + ") || "Genel"}: ${mesajGovdesi(b)} (${b.kaynak.referans})`),
      ...(kontroller.length ? ["", "Elle kontrol:"] : []),
      ...kontroller.map((b) => `[${isaretli[kontrolAnahtari(b)] ? "x" : " "}] ${b.ilgiliIlaclar.join(", ")}: ${mesajGovdesi(b)}`),
      "",
      `Bilgi tabanı: ${bilgiTabani.surum}. Kurallar taslak veya örnektir; mesleki değerlendirmenin yerine geçmez.`,
    ].join("\n");

  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(ozetMetni());
      setKopyaNotu("Özet panoya kopyalandı.");
    } catch {
      setKopyaNotu("Kopyalanamadı: tarayıcı panoya erişime izin vermedi.");
    }
  };

  const ilacAdlari = dolu.map((s) => s.sorgu || bilgiTabani.urunler.find((u) => u.id === s.urunId)?.ad).join(", ");

  return (
    <div>
      {/* Araç çubuğu */}
      <div className="flex flex-wrap items-center gap-2 px-3 pt-3 print:hidden">
        <Dugme onClick={() => temizle()}>Yeni reçete</Dugme>
        <Liste
          aria-label="Örnek reçete yükle"
          value=""
          className="!w-auto"
          onChange={(e) => {
            const o = ornekler(bugun()).find((x) => x.id === e.target.value);
            if (o) ornekYukle(o.form);
          }}
        >
          <option value="">Örnek reçete aç…</option>
          {ornekler(bugun()).map((o) => (
            <option key={o.id} value={o.id}>{o.baslik}</option>
          ))}
        </Liste>
        <span className="mx-1 hidden h-6 border-l border-acik-kenar sm:block" />
        <Dugme onClick={kopyala} disabled={!ilacVar}>Sonucu kopyala</Dugme>
        <Dugme onClick={() => window.print()} disabled={!ilacVar}>Yazdır</Dugme>
        {kopyaNotu && <span role="status" className="px-2">{kopyaNotu}</span>}
      </div>

      {/* Dar ekranda sonuç aşağıda kalır: yapışkan özet */}
      {ilacVar && (
        <button
          type="button"
          onClick={() => document.getElementById("sonuc")?.scrollIntoView({ behavior: "smooth" })}
          className={cn("sticky top-0 z-40 mt-2 flex w-full items-center gap-2 border-b-2 px-3 py-2 text-left font-bold lg:hidden print:hidden", KARAR_STIL[karar.tur])}
        >
          <span className="mr-auto">{karar.baslik}</span>
          <span className="tiklanir px-2.5 py-1 text-yazi">Sonuca git</span>
        </button>
      )}

      <datalist id="branslar">
        {BRANSLAR.map((b) => (
          <option key={b} value={b} />
        ))}
      </datalist>

      <main className="grid items-start gap-3 p-3 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] print:block">
        <div className="min-w-0 space-y-3 print:hidden">
          <Grup baslik="Reçete bilgisi">
            <div className="grid gap-2 sm:grid-cols-[9.5rem_4.5rem_1fr]">
              <Alan id="tarih" etiket="Reçete tarihi">
                <Girdi id="tarih" type="date" value={tarih} onChange={(e) => degistir({ tarih: e.target.value })} />
              </Alan>
              <Alan id="yas" etiket="Yaş">
                <Girdi id="yas" type="number" min={0} max={120} inputMode="numeric" value={yas} onChange={(e) => degistir({ yas: e.target.value })} />
              </Alan>
              <Alan id="rbrans" etiket="Yazan hekimin branşı">
                <Girdi id="rbrans" list="branslar" value={receteBrans} onChange={(e) => degistir({ receteBrans: e.target.value })} />
              </Alan>
            </div>
            <div className="pt-2">
              <Alan id="alerji" etiket="Bilinen ilaç alerjisi (virgülle)">
                <Girdi id="alerji" value={form.alerji} placeholder="ör. penisilin, aspirin" onChange={(e) => degistir({ alerji: e.target.value })} />
              </Alan>
            </div>
          </Grup>

          <Grup baslik={`İlaçlar (${dolu.length})`}>
            <Sekmeler etiket="İlaç giriş yöntemi" secenekler={[["elle", "İlaç listesi"], ["yapistir", "Ekrandan yapıştır"]]} secili={girisSekmesi} sec={setGirisSekmesi} />
            <div className="pt-2">
              {yapistirNotu && <p className="mb-1" role="status">{yapistirNotu}</p>}
              {girisSekmesi === "yapistir" ? (
                <div className="space-y-2">
                  <Alan id="yapistir" etiket="Reçete ekranından kopyalanan metin (kimlik satırları atılır)">
                    <textarea
                      id="yapistir"
                      rows={5}
                      value={yapistirMetni}
                      onChange={(e) => setYapistirMetni(e.target.value)}
                      className={cn(alanSinifi, "p-1.5 font-mono")}
                    />
                  </Alan>
                  <Dugme birincil onClick={yapistir} disabled={!yapistirMetni.trim()}>Ayrıştır ve ekle</Dugme>
                </div>
              ) : (
                <>
                  <div
                    className={cn("hidden gap-1 sm:grid", raporVar ? "sm:grid-cols-[1fr_4rem_3.5rem_5rem_2rem]" : "sm:grid-cols-[1fr_4rem_3.5rem_2rem]")}
                    aria-hidden
                  >
                    <span>İlaç adı / barkod</span><span>Doz</span><span>Kutu</span>{raporVar && <span>Rapor mg</span>}<span />
                  </div>
                  <ul className="space-y-2 sm:space-y-1">
                    {satirlar.map((s, i) => (
                      <IlacSatiri
                        key={i}
                        no={i + 1}
                        satir={s}
                        raporVar={raporVar}
                        onChange={(deg) => guncelle(i, deg)}
                        onSil={() => degistir({ satirlar: satirlar.length > 1 ? satirlar.filter((_, j) => j !== i) : [bosSatir()] })}
                      />
                    ))}
                  </ul>
                  <Dugme className="mt-2" onClick={() => degistir({ satirlar: [...satirlar, bosSatir()] })}>Satır ekle</Dugme>
                </>
              )}
            </div>
          </Grup>

          <Grup baslik="Rapor bilgisi">
            <label className="flex min-h-7 items-center gap-2">
              <input type="checkbox" className="size-4" checked={raporVar} onChange={(e) => degistir({ raporVar: e.target.checked })} />
              Rapor var
            </label>
            {raporVar && (
              <div className="mt-1 grid gap-2 sm:grid-cols-2">
                <Alan id="rtur" etiket="Rapor türü">
                  <Liste id="rtur" value={raporTuru ?? ""} onChange={(e) => degistir({ raporTuru: (e.target.value || undefined) as RaporTuru | undefined })}>
                    <option value="">Seçin…</option>
                    {RAPOR_TURLERI.map(([v, ad]) => (
                      <option key={v} value={v}>{ad}</option>
                    ))}
                  </Liste>
                </Alan>
                <Alan id="rdbrans" etiket="Raporu düzenleyen branş">
                  <Girdi id="rdbrans" list="branslar" value={brans} onChange={(e) => degistir({ brans: e.target.value })} />
                </Alan>
                <Alan id="icd" etiket="Tanı (ICD-10)" className="sm:col-span-2">
                  <Girdi id="icd" value={icd} onChange={(e) => degistir({ icd: e.target.value })} />
                </Alan>
                <Alan id="rbas" etiket="Başlangıç">
                  <Girdi id="rbas" type="date" value={raporBas} onChange={(e) => degistir({ raporBas: e.target.value })} />
                </Alan>
                <Alan id="rbit" etiket="Bitiş">
                  <Girdi id="rbit" type="date" value={raporBit} onChange={(e) => degistir({ raporBit: e.target.value })} />
                </Alan>
              </div>
            )}
          </Grup>

          <Grup baslik="Laboratuvar (isteğe bağlı)">
            <Acilir baslik="Değer gir">
              <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3">
                {LAB_PARAMETRELERI.map((p) => (
                  <Alan key={p} id={`lab-${p}`} etiket={`${p} (${LAB_BIRIM[p] ?? ""})`}>
                    <Girdi id={`lab-${p}`} inputMode="decimal" value={lab[p] ?? ""} onChange={(e) => degistir({ lab: { ...lab, [p]: e.target.value } })} />
                  </Alan>
                ))}
              </div>
            </Acilir>
          </Grup>
        </div>

        <div id="sonuc" className="min-w-0 scroll-mt-12 space-y-3">
          <Grup baslik="Kontrol sonucu">
            {!ilacVar ? (
              <p className="text-soluk">İlaç girin ya da araç çubuğundan bir örnek reçete açın.</p>
            ) : (
              <div className="space-y-2">
                <div role="status" className={cn("flex flex-wrap items-baseline gap-x-3 rounded-r-md border-l-4 px-3 py-2.5", KARAR_STIL[karar.tur])}>
                  <strong className="text-lg">{karar.baslik}</strong>
                  <span className="text-yazi">{karar.alt}</span>
                </div>
                <p className="hidden print:block">Reçete tarihi: {tarih.split("-").reverse().join(".")} · İlaçlar: {ilacAdlari}</p>
                <p>
                  Engel: <b>{sayac.engelleyici}</b> · Dikkat: <b>{sayac.dikkat}</b> · Bilgi: <b>{sayac.bilgi}</b>
                  {kontroller.length > 0 && <> · Elle kontrol: <b>{tamamlanan}/{kontroller.length}</b></>}
                </p>

                {uyarilar.length > 0 && (
                  <div className="cerceve max-h-72 overflow-auto print:max-h-none">
                    <table className="w-full border-collapse" aria-live="polite">
                      <thead className="sticky top-0">
                        <tr>
                          <th className={cn(basHucre, "w-20")}>Durum</th>
                          <th className={basHucre}>İlaç / açıklama</th>
                          <th className={cn(basHucre, "w-24 print:hidden")}><span className="sr-only">Ayrıntı</span></th>
                        </tr>
                      </thead>
                      <tbody>
                        {uyarilar.map((b, i) => {
                          const isaretliSatir = b === seciliBulgu;
                          return (
                            <tr key={`${b.kuralId}-${i}`} onClick={() => setSecili(i)} className={cn("cursor-pointer", isaretliSatir && "bg-secili print:bg-white")}>
                              <td className={cn(hucre, "font-bold", SEVIYE[b.seviye].hucre)}>{SEVIYE[b.seviye].kisa}</td>
                              <td className={hucre}>
                                <b>{b.ilgiliIlaclar.join(" + ") || "Genel"}</b>
                                <span className="block">{mesajGovdesi(b)}</span>
                                <span className="hidden text-xs print:block">{b.oneri} Kaynak: {b.kaynak.referans}</span>
                              </td>
                              <td className={cn(hucre, "text-right print:hidden")}>
                                <button
                                  type="button"
                                  aria-pressed={isaretliSatir}
                                  onClick={() => setSecili(i)}
                                  className={cn("tiklanir min-h-8 px-2.5", isaretliSatir && "!border-vurgu !bg-vurgu text-white")}
                                >
                                  Ayrıntı
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {seciliBulgu && (
                  <div className="border-t border-acik-kenar pt-3 print:hidden">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      Ayrıntı: {seciliBulgu.ilgiliIlaclar.join(" + ") || "Genel"} <DurumRozeti durum={seciliBulgu.kuralDurumu} />
                    </p>
                    <div className="mt-1 space-y-1.5">
                      {seciliBulgu.oneri && <p><b>Yapılacak:</b> {seciliBulgu.oneri}</p>}
                      <p><b>Gerekçe:</b> {seciliBulgu.gerekce}</p>
                      <Acilir key={seciliBulgu.kuralId} baslik="Kaynak ve SUT metni">
                          <p className="text-soluk">
                            {seciliBulgu.kaynak.ad} — {seciliBulgu.kaynak.referans} · Geçerlilik: {seciliBulgu.kaynak.gecerlilik} · {seciliBulgu.kuralId}
                          </p>
                          {seciliBulgu.kaynak.metin && <Alinti metin={seciliBulgu.kaynak.metin} />}
                      </Acilir>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Grup>

          {kontroller.length > 0 && (
            <Grup baslik={`Elle kontrol edilecekler (${tamamlanan}/${kontroller.length})`}>
              <p className="mb-1">Program bu şartları doğrulayamaz. Raporu inceleyip işaretleyin.</p>
              <ul className="cerceve">
                {kontroller.map((b) => {
                  const anahtar = kontrolAnahtari(b);
                  return (
                    <li key={anahtar} className="border-b border-acik-kenar last:border-b-0">
                      <label className="flex min-h-8 cursor-pointer items-start gap-2 px-2 py-1">
                        <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={!!isaretli[anahtar]} onChange={(e) => setIsaretli((m) => ({ ...m, [anahtar]: e.target.checked }))} />
                        <span className={cn(isaretli[anahtar] && "text-soluk line-through")}>
                          <b>{b.ilgiliIlaclar.join(", ")}:</b> {mesajGovdesi(b)} <DurumRozeti durum={b.kuralDurumu} />
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </Grup>
          )}
        </div>
      </main>
    </div>
  );
}

function IlacSatiri({ no, satir, raporVar, onChange, onSil }: {
  no: number;
  satir: Satir;
  raporVar: boolean;
  onChange: (d: Partial<Satir>) => void;
  onSil: () => void;
}) {
  const adaylar = useMemo(() => (satir.sorgu.trim() ? urunBul(satir.sorgu, bilgiTabani.urunler) : []), [satir.sorgu]);
  const secili = satir.urunId ? bilgiTabani.urunler.find((u) => u.id === satir.urunId) : undefined;
  const ilk = adaylar[0];

  let durum: ReactNode = null;
  if (secili) durum = <span className="text-tamam">✓ {secili.ad}</span>;
  else if (!satir.sorgu.trim()) durum = null;
  else if (ilk && ilk.guven >= ESLEME_ESIGI) durum = <span className="text-tamam">✓ {ilk.urun.ad}</span>;
  else if (ilk)
    durum = (
      <select
        aria-label={`${no}. ilaç: hangi ürün?`}
        className={cn(alanSinifi, "mt-1 bg-dikkat-zemin")}
        value=""
        onChange={(e) => onChange({ urunId: e.target.value })}
      >
        <option value="">Kesin eşleşmedi — hangisi? seçin…</option>
        {adaylar.slice(0, 5).map((a) => (
          <option key={a.urun.id} value={a.urun.id}>{a.urun.ad}</option>
        ))}
      </select>
    );
  else durum = <span className="text-engel">✗ tanınmadı</span>;

  return (
    <li
      className={cn(
        "grid grid-cols-[1fr_1fr_auto] items-start gap-1 border-b border-acik-kenar pb-2 sm:border-0 sm:pb-0",
        raporVar ? "sm:grid-cols-[1fr_4rem_3.5rem_5rem_2rem]" : "sm:grid-cols-[1fr_4rem_3.5rem_2rem]",
      )}
    >
      <div className="col-span-3 sm:col-span-1">
        <Girdi
          aria-label={`${no}. ilaç adı veya barkod`}
          list={`urunler-${no}`}
          value={satir.sorgu}
          onChange={(e) => onChange({ sorgu: e.target.value, urunId: undefined })}
                  />
        {/* Binlerce ürünün tamamı yerine yalnızca yazılana yakın olanlar önerilir. */}
        <datalist id={`urunler-${no}`}>
          {adaylar.slice(0, 12).map((a) => <option key={a.urun.id} value={a.urun.ad} />)}
        </datalist>
        {durum && <div className="mt-1 text-sm">{durum}</div>}
      </div>
      <Girdi aria-label={`${no}. ilaç dozu`} value={satir.dozMetni} onChange={(e) => onChange({ dozMetni: e.target.value })} placeholder="1x1" />
      <Girdi aria-label={`${no}. ilaç kutu adedi`} type="number" min={1} inputMode="numeric" value={satir.kutu} onChange={(e) => onChange({ kutu: e.target.value })} />
      {raporVar && (
        <Girdi
          aria-label={`${no}. ilaç raporlu doz (mg/gün)`}
          inputMode="decimal"
          value={satir.raporluDozMg}
          onChange={(e) => onChange({ raporluDozMg: e.target.value })}
          className="col-span-2 sm:col-span-1"
        />
      )}
      <Dugme onClick={onSil} aria-label={`${no}. satırı sil`} className="px-2 col-start-3 row-start-2 sm:col-start-auto sm:row-start-auto">X</Dugme>
    </li>
  );
}
