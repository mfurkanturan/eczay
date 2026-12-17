import { useMemo, useState, type ReactNode } from "react";
import {
  degerlendir, ESLEME_ESIGI, LAB_PARAMETRELERI, urunBul, vakaOlustur, yapistirAyristir, type Bulgu,
} from "@eczay/engine";
import { bilgiTabani } from "../../../../kb";
import { bosForm, bosSatir, doluSatirlar, formdanHamVaka, type Form, type RaporTuru, type Satir } from "../form";
import { ornekler } from "../ornekler";
import { Alinti, DurumRozeti } from "../ortak";
import { Acilir, Sayfalama, Sekmeler, Alan, Dugme, Girdi, Grup, Liste, alanSinifi, cn } from "../ui/bilesenler";

// Bu ekranda hasta kimliği alanı YOKTUR (P1). Veri hiçbir yere gönderilmez; her şey tarayıcıda çalışır.

type Seviye = Bulgu["seviye"];

const SAYFA_BOYU = 5;

const bugun = () => new Date().toISOString().slice(0, 10);

const SEVIYE: Record<Seviye, { etiket: string; rozet: string; serit: string }> = {
  engelleyici: { etiket: "Verme", rozet: "bg-engel text-white", serit: "border-l-engel" },
  dikkat: { etiket: "Dikkat", rozet: "bg-dikkat-zemin text-dikkat", serit: "border-l-dikkat" },
  bilgi: { etiket: "Bilgi", rozet: "bg-bilgi-zemin text-bilgi", serit: "border-l-bilgi" },
};

type Cevap = "evet" | "hayir" | "yok";
const CEVAPLAR: ReadonlyArray<readonly [Cevap, string, string]> = [
  ["evet", "Evet", "!border-tamam !bg-tamam text-white"],
  ["hayir", "Hayır", "!border-engel !bg-engel text-white"],
  ["yok", "Bu hastada yok", "!border-marka !bg-marka text-white"],
];

const RAPOR_TURLERI = [["uzman", "Tek doktor raporu"], ["heyet", "Heyet raporu (birkaç doktor)"]] as const;

const LAB_BIRIM: Record<string, string> = {
  LDL: "mg/dL", HbA1c: "%", eGFR: "mL/dk/1,73m²", kreatinin: "mg/dL", ALT: "U/L", AST: "U/L",
};

const TEMEL_BRANSLAR = [
  "Acil Tıp", "Aile Hekimliği", "Alerji", "Algoloji", "Beyin ve Sinir Cerrahisi", "Dermatoloji", "Endokrinoloji", "Fiziksel Tıp ve Rehabilitasyon", "Geriatri", "Göz Hastalıkları", "Göğüs Cerrahisi", "Göğüs Hastalıkları", "Kadın Hastalıkları ve Doğum", "Kalp ve Damar Cerrahisi", "Kardiyoloji", "Nefroloji", "Nöroloji", "Ortopedi ve Travmatoloji", "Psikiyatri", "Radyoloji", "Romatoloji", "Tıbbi Ekoloji ve Hidroklimatoloji", "Tıbbi Onkoloji", "Çocuk Sağlığı ve Hastalıkları", "İç Hastalıkları",
];
// Kurallarda adı geçen her branş da seçilebilsin: motor adı birebir karşılaştırır.
const BRANSLAR = [...new Set([
  ...TEMEL_BRANSLAR,
  ...bilgiTabani.sutKurallari.flatMap((k) => [...(k.hekimBransHerhangi ?? []), ...(k.raporluReceteBranslari ?? []), ...(k.raporsuzReceteBranslari ?? [])]),
])].sort((a, b) => a.localeCompare(b, "tr"));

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
function kararVer(sayac: Record<Seviye, number>, bekleyen: number, eslesmeyen: number, hayir: number): Karar {
  const sorun = sayac.engelleyici + hayir;
  if (sorun > 0)
    return { tur: "engel", baslik: `Bu hâliyle verme: ${sorun} sorun var`, alt: hayir ? "“Hayır” dediğin şartlar ve kırmızı maddeler çözülmeli." : "Aşağıdaki kırmızı maddelere bak." };
  if (eslesmeyen > 0)
    return { tur: "dikkat", baslik: `${eslesmeyen} ilacı tanıyamadım`, alt: "İlacı listeden seç ya da adını düzelt. O ilaca hiç bakılmadı." };
  if (bekleyen > 0)
    return { tur: "dikkat", baslik: `Sıra sende: ${bekleyen} soru kaldı`, alt: "Rapora bakıp aşağıdaki soruları cevapla." };
  if (sayac.dikkat > 0)
    return { tur: "dikkat", baslik: "Vermeden önce bak", alt: `${sayac.dikkat} dikkat uyarısı var.` };
  return { tur: "temiz", baslik: "Bildiğim kurallarda sorun çıkmadı", alt: "Bu “her şey tamam” demek değil; yalnız kayıtlı kurallara bakılır." };
}

const KARAR_STIL: Record<Karar["tur"], { kutu: string; simge: string }> = {
  engel: { kutu: "bg-engel text-white", simge: "✕" },
  dikkat: { kutu: "bg-[#ffd45c] text-yazi", simge: "!" },
  temiz: { kutu: "bg-tamam text-white", simge: "✓" },
};

export function Kontrol() {
  const [bulguSayfasi, setBulguSayfasi] = useState(0);
  const [soruSayfasi, setSoruSayfasi] = useState(0);
  const [form, setForm] = useState<Form>(() => bosForm(bugun()));
  const [girisSekmesi, setGirisSekmesi] = useState("elle");
  const [yapistirMetni, setYapistirMetni] = useState("");
  const [yapistirNotu, setYapistirNotu] = useState("");
  const [cevaplar, setCevaplar] = useState<Record<string, Cevap>>({});
  const [kopyaNotu, setKopyaNotu] = useState("");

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
  const tamamlanan = kontroller.filter((b) => cevaplar[kontrolAnahtari(b)]).length;
  const hayir = kontroller.filter((b) => cevaplar[kontrolAnahtari(b)] === "hayir").length;
  const kontrolGruplari = [...new Set(kontroller.map((b) => b.ilgiliIlaclar.join(", ")))];
  const eslesmeyen = bulgular.filter((b) => b.kuralId === "SIS/belirsiz" || b.kuralId === "SIS/taninmadi").length;
  const karar = kararVer(sayac, kontroller.length - tamamlanan, eslesmeyen, hayir);

  // Liste kısalırsa son sayfada kal. Bulgular ağırdan hafife sıralıdır: kırmızılar ilk sayfadadır.
  const sayfala = (adet: number, istenen: number) => {
    const sayisi = Math.max(1, Math.ceil(adet / SAYFA_BOYU));
    const no = Math.min(istenen, sayisi - 1);
    return { no, sayisi, icinde: (i: number) => Math.floor(i / SAYFA_BOYU) === no };
  };
  const bulguS = sayfala(uyarilar.length, bulguSayfasi);
  const siraliSorular = kontrolGruplari.flatMap((g) => kontroller.filter((b) => b.ilgiliIlaclar.join(", ") === g));
  const soruS = sayfala(siraliSorular.length, soruSayfasi);

  const temizle = (yeni: Form = bosForm(bugun())) => {
    setForm(yeni);
    setCevaplar({});
    setBulguSayfasi(0);
    setSoruSayfasi(0);
    setYapistirMetni("");
    setYapistirNotu("");
    setKopyaNotu("");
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
      ...(kontroller.length ? ["", "Rapor soruları:"] : []),
      ...kontroller.map((b) => `[${CEVAPLAR.find(([c]) => c === cevaplar[kontrolAnahtari(b)])?.[1] ?? "cevaplanmadı"}] ${b.ilgiliIlaclar.join(", ")}: ${mesajGovdesi(b)}`),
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
      {/* Dar ekranda sonuç aşağıda kalır: üstte yapışkan özet */}
      {ilacVar && (
        <button
          type="button"
          onClick={() => document.getElementById("sonuc")?.scrollIntoView({ behavior: "smooth" })}
          className={cn("sticky top-0 z-40 mt-2 flex w-full items-center gap-2 px-3 py-2 text-left font-bold lg:hidden print:hidden", KARAR_STIL[karar.tur].kutu)}
        >
          <span className="mr-auto">{karar.baslik}</span>
          <span className="tiklanir px-2.5 py-1 text-yazi">Sonuca git ↓</span>
        </button>
      )}

      <datalist id="branslar">
        {BRANSLAR.map((b) => (
          <option key={b} value={b} />
        ))}
      </datalist>

      <main className="grid items-start gap-3 p-3 lg:grid-cols-[minmax(0,33rem)_minmax(0,1fr)] print:block">
        <div className="min-w-0 space-y-3 print:hidden">
          <Grup no={1} baslik="Hasta kim?">
            <div className="grid gap-2 sm:grid-cols-[9.5rem_4.5rem_1fr]">
              <Alan id="tarih" etiket="Reçetenin tarihi">
                <Girdi id="tarih" type="date" value={tarih} onChange={(e) => degistir({ tarih: e.target.value })} />
              </Alan>
              <Alan id="yas" etiket="Kaç yaşında?">
                <Girdi id="yas" type="number" min={0} max={120} inputMode="numeric" value={yas} onChange={(e) => degistir({ yas: e.target.value })} />
              </Alan>
              <Alan id="rbrans" etiket="İlacı hangi doktor yazdı?">
                <Girdi id="rbrans" list="branslar" value={receteBrans} onChange={(e) => degistir({ receteBrans: e.target.value })} />
              </Alan>
            </div>
            <div className="pt-2">
              <Alan id="alerji" etiket="Dokunan (alerji yapan) ilaç var mı?">
                <Girdi id="alerji" value={form.alerji} placeholder="ör. penisilin, aspirin" onChange={(e) => degistir({ alerji: e.target.value })} />
              </Alan>
            </div>
            <fieldset className="flex flex-wrap items-center gap-2 pt-3">
              <legend className="sr-only">Hastanın durumu</legend>
              {([["gebelik", "Gebe"], ["emzirme", "Emziriyor"], ["karaciger", "Karaciğer yetmezliği"]] as const).map(([alan, ad]) => (
                <label key={alan} className={cn("tiklanir flex min-h-10 items-center gap-2 px-3", form[alan] && "!border-vurgu !bg-secili")}>
                  <input type="checkbox" className="size-4" checked={form[alan]} onChange={(e) => degistir({ [alan]: e.target.checked })} />
                  {ad}
                </label>
              ))}
              {form.gebelik && (
                <Liste aria-label="Trimester" className="!w-auto" value={form.trimester} onChange={(e) => degistir({ trimester: e.target.value })}>
                  <option value="">Trimester?</option>
                  <option value="1">1. trimester</option>
                  <option value="2">2. trimester</option>
                  <option value="3">3. trimester</option>
                </Liste>
              )}
            </fieldset>
          </Grup>

          <Grup no={2} baslik={`Hangi ilaçlar yazılmış? (${dolu.length})`}>
            <Sekmeler etiket="İlaç giriş yöntemi" secenekler={[["elle", "Elle yaz"], ["yapistir", "Kopyala yapıştır"]]} secili={girisSekmesi} sec={setGirisSekmesi} />
            <div className="pt-2">
              {yapistirNotu && <p className="mb-1" role="status">{yapistirNotu}</p>}
              {girisSekmesi === "yapistir" ? (
                <div className="space-y-2">
                  <Alan id="yapistir" etiket="Reçete ekranından kopyaladığını buraya yapıştır (isim ve kimlik satırları silinir)">
                    <textarea
                      id="yapistir"
                      rows={5}
                      value={yapistirMetni}
                      onChange={(e) => setYapistirMetni(e.target.value)}
                      className={cn(alanSinifi, "p-1.5 font-mono")}
                    />
                  </Alan>
                  <Dugme birincil onClick={yapistir} disabled={!yapistirMetni.trim()}>İlaçları ekle</Dugme>
                </div>
              ) : (
                <>
                  <div
                    className={cn("hidden gap-1 sm:grid", raporVar ? "sm:grid-cols-[1fr_4rem_3.5rem_5rem_2rem]" : "sm:grid-cols-[1fr_4rem_3.5rem_2rem]")}
                    aria-hidden
                  >
                    <span>İlacın adı ya da barkodu</span><span>Günde</span><span>Kutu</span>{raporVar && <span>Raporda mg</span>}<span />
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
                  <Dugme className="mt-2" onClick={() => degistir({ satirlar: [...satirlar, bosSatir()] })}>+ Bir ilaç daha</Dugme>
                </>
              )}
            </div>
          </Grup>

          <Grup no={3} baslik="Raporu var mı?">
            <label className="flex min-h-7 items-center gap-2">
              <input type="checkbox" className="size-4" checked={raporVar} onChange={(e) => degistir({ raporVar: e.target.checked })} />
              Evet, raporu var
            </label>
            {raporVar && (
              <div className="mt-1 grid gap-2 sm:grid-cols-2">
                <Alan id="rtur" etiket="Nasıl bir rapor?">
                  <Liste id="rtur" value={raporTuru ?? ""} onChange={(e) => degistir({ raporTuru: (e.target.value || undefined) as RaporTuru | undefined })}>
                    <option value="">Seç…</option>
                    {RAPOR_TURLERI.map(([v, ad]) => (
                      <option key={v} value={v}>{ad}</option>
                    ))}
                  </Liste>
                </Alan>
                <Alan id="rdbrans" etiket="Raporu hangi doktor yazdı?">
                  <Girdi id="rdbrans" list="branslar" value={brans} onChange={(e) => degistir({ brans: e.target.value })} />
                </Alan>
                <Alan id="icd" etiket="Rapordaki hastalık kodu (ör. E11)" className="sm:col-span-2">
                  <Girdi id="icd" value={icd} onChange={(e) => degistir({ icd: e.target.value })} />
                </Alan>
                <Alan id="rbas" etiket="Rapor ne zaman başladı?">
                  <Girdi id="rbas" type="date" value={raporBas} onChange={(e) => degistir({ raporBas: e.target.value })} />
                </Alan>
                <Alan id="rbit" etiket="Ne zaman bitiyor?">
                  <Girdi id="rbit" type="date" value={raporBit} onChange={(e) => degistir({ raporBit: e.target.value })} />
                </Alan>
              </div>
            )}
          </Grup>

          <Grup no={4} baslik="Tahlil sonucu (biliyorsan)">
            <Acilir baslik="Tahlil sayısı yaz">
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

        <div id="sonuc" className="min-w-0 scroll-mt-12 space-y-3 lg:sticky lg:top-3 lg:max-h-[calc(100vh-1.5rem)] lg:overflow-y-auto print:max-h-none">
          {!ilacVar ? (
            <section className="cerceve bg-panel p-5">
              <h2 className="text-xl font-semibold">Sonuç burada çıkacak</h2>
              <p className="pt-1 text-soluk">Soldaki kutulara reçeteyi yaz. İlk kez mi? Hazır bir reçeteye bas, gör:</p>
              <ul className="grid gap-2 pt-3 sm:grid-cols-2">
                {ornekler(bugun()).map((o) => (
                  <li key={o.id}>
                    <button type="button" onClick={() => ornekYukle(o.form)} className="tiklanir h-full w-full p-3 text-left">
                      <span className="block font-semibold">{o.baslik}</span>
                      <span className="block text-sm font-normal text-soluk">{o.aciklama}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <Sayfalama no={bulguS.no} sayisi={bulguS.sayisi} git={setBulguSayfasi} />
            </section>
          ) : (
            <div className="space-y-3">
            <section aria-label="Kontrol sonucu" className="space-y-3">
              <div role="status" className={cn("flex items-center gap-4 rounded-xl px-5 py-4", KARAR_STIL[karar.tur].kutu)}>
                <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full border-[3px] border-current text-3xl font-bold">
                  {KARAR_STIL[karar.tur].simge}
                </span>
                <div>
                  <strong className="block text-2xl leading-tight">{karar.baslik}</strong>
                  <span>{karar.alt}</span>
                </div>
              </div>
              <p className="hidden print:block">Reçete tarihi: {tarih.split("-").reverse().join(".")} · İlaçlar: {ilacAdlari}</p>
              <p className="flex flex-wrap gap-2 text-sm font-medium">
                {(Object.keys(SEVIYE) as Seviye[]).filter((k) => sayac[k]).map((k) => (
                  <span key={k} className={cn("rounded-full px-3 py-0.5", SEVIYE[k].rozet)}>{SEVIYE[k].etiket} {sayac[k]}</span>
                ))}
                {kontroller.length > 0 && <span className="rounded-full bg-panel px-3 py-0.5">Cevaplanan soru {tamamlanan}/{kontroller.length}</span>}
              </p>

              {uyarilar.length > 0 && <h2 className="pt-1 text-base font-semibold">Bilgisayarın bulduğu</h2>}
              <ul className="space-y-2" aria-live="polite">
                {uyarilar.map((b, i) => (
                  <li key={`${b.kuralId}-${b.ilgiliIlaclar.join("+")}-${i}`} className={cn("cerceve border-l-[6px] bg-panel p-4", SEVIYE[b.seviye].serit, !bulguS.icinde(i) && "hidden print:block")}>
                    <p className="flex flex-wrap items-center gap-2">
                      <span className={cn("rounded px-2 text-xs font-bold uppercase", SEVIYE[b.seviye].rozet)}>{SEVIYE[b.seviye].etiket}</span>
                      <b>{b.ilgiliIlaclar.join(" + ") || "Genel"}</b>
                      <DurumRozeti durum={b.kuralDurumu} />
                    </p>
                    <p className="pt-1">{mesajGovdesi(b)}</p>
                    {b.oneri && <p className="pt-1 text-soluk"><b className="text-yazi">Ne yapmalı:</b> {b.oneri}</p>}
                    <p className="hidden text-xs print:block">Kaynak: {b.kaynak.referans}</p>
                    <div className="pt-2 print:hidden">
                      <Acilir baslik="Neden? Nereden biliyorsun?">
                        <p>{b.gerekce}</p>
                        <p className="break-words text-sm text-soluk">{b.kaynak.ad} — {b.kaynak.referans} · Geçerlilik: {b.kaynak.gecerlilik} · {b.kuralId}</p>
                        {b.kaynak.metin && <Alinti metin={b.kaynak.metin} />}
                      </Acilir>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
              <div className="flex flex-wrap gap-2 print:hidden">
                <Dugme onClick={kopyala}>Sonucu kopyala</Dugme>
                <Dugme onClick={() => window.print()}>Kâğıda bas</Dugme>
                <Dugme birincil onClick={() => { temizle(); window.scrollTo(0, 0); }}>Yeni reçete</Dugme>
                {kopyaNotu && <span role="status" className="w-full">{kopyaNotu}</span>}
              </div>
            </div>
          )}

          {kontroller.length > 0 && (
            <Grup baslik={`Şimdi sen bak (${tamamlanan}/${kontroller.length} cevaplandı)`}>
              <p>Bunları bilgisayar göremez. Rapora bak ve her soruyu cevapla. Tek bir “Hayır” bile reçeteyi durdurur.</p>
              <p className="pt-1 text-sm text-soluk">Sorular taslaktır; henüz bir eczacı onaylamadı.</p>
              {kontrolGruplari.map((ilac) => (
                <div key={ilac} className={cn("pt-3", !siraliSorular.some((b, i) => soruS.icinde(i) && b.ilgiliIlaclar.join(", ") === ilac) && "hidden print:block")}>
                  <h3 className="font-semibold">{ilac}</h3>
                  <ol className="space-y-2 pt-1">
                    {kontroller.filter((b) => b.ilgiliIlaclar.join(", ") === ilac).map((b) => {
                      const anahtar = kontrolAnahtari(b);
                      const cevap = cevaplar[anahtar];
                      return (
                        <li key={anahtar} className={cn("cerceve p-3", cevap === "hayir" && "!border-engel bg-engel-zemin", !soruS.icinde(siraliSorular.indexOf(b)) && "hidden print:block")}>
                          <p>{mesajGovdesi(b)}</p>
                          <div role="group" aria-label="Cevabın" className="flex flex-wrap gap-2 pt-2 print:hidden">
                            {CEVAPLAR.map(([deger, ad, secili]) => (
                              <button
                                key={deger}
                                type="button"
                                aria-pressed={cevap === deger}
                                onClick={() => setCevaplar((c) => ({ ...c, [anahtar]: deger }))}
                                className={cn("tiklanir min-h-10 px-4", cevap === deger && secili)}
                              >
                                {ad}
                              </button>
                            ))}
                          </div>
                          <p className="hidden print:block">Cevap: {CEVAPLAR.find(([c]) => c === cevap)?.[1] ?? "cevaplanmadı"}</p>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
              <Sayfalama no={soruS.no} sayisi={soruS.sayisi} git={setSoruSayfasi} />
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
        <option value="">Hangisi? Buradan seç…</option>
        {adaylar.slice(0, 5).map((a) => (
          <option key={a.urun.id} value={a.urun.id}>{a.urun.ad}</option>
        ))}
      </select>
    );
  else durum = <span className="text-engel">✗ bu ilacı tanımıyorum</span>;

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
      <Dugme onClick={onSil} aria-label={`${no}. ilacı sil`} className="px-2 col-start-3 row-start-2 sm:col-start-auto sm:row-start-auto">X</Dugme>
    </li>
  );
}
