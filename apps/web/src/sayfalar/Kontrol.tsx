import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  degerlendir, ESLEME_ESIGI, LAB_PARAMETRELERI, urunBul, vakaOlustur, yapistirAyristir, type Bulgu,
} from "@eczay/engine";
import { bilgiTabani } from "../../../../kb";
import { bosForm, bosSatir, doluSatirlar, formdanHamVaka, type Form, type RaporTuru, type Satir } from "../form";
import { ornekler } from "../ornekler";
import { Alinti, DurumRozeti } from "../ortak";
import { ListeCubugu } from "./ListeCubugu";
import { Acilir, Alan, Dugme, Girdi, Grup, Liste, Rozet, SayfaBasligi, Sayfalama, Sekmeler, alanSinifi, cn, type RozetTuru } from "../ui/bilesenler";

// Bu ekranda hasta kimliği alanı YOKTUR (P1). Veri hiçbir yere gönderilmez; her şey tarayıcıda çalışır.

type Seviye = Bulgu["seviye"];

const SAYFA_BOYU = 5;

const bugun = () => new Date().toISOString().slice(0, 10);
const trTarih = (iso: string) => iso.split("-").reverse().join(".");

/** Her ekranda aynı üç durum adı ve rengi. */
const SEVIYE: Record<Seviye, { etiket: string; rozet: RozetTuru }> = {
  engelleyici: { etiket: "Engel", rozet: "engel" },
  dikkat: { etiket: "Dikkat", rozet: "kontrol" },
  bilgi: { etiket: "Bilgi", rozet: "bilgi" },
};

type Cevap = "evet" | "hayir" | "yok";
const CEVAPLAR: ReadonlyArray<readonly [Cevap, string, string]> = [
  ["evet", "Evet", "!border-tamam !bg-tamam text-white"],
  ["hayir", "Hayır", "!border-engel !bg-engel text-white"],
  ["yok", "Uygulanmaz", "!border-ikincil !bg-ikincil text-white"],
];

const RAPOR_SECENEKLERI = [["", "Rapor yok"], ["uzman", "Uzman hekim raporu"], ["heyet", "Sağlık kurulu raporu"]] as const;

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
    return { tur: "engel", baslik: "Bu hâliyle vermeyin", alt: `${sorun} engel var.${hayir ? " “Hayır” cevabı verilen şartlar da engel sayılır." : ""} Engeli çözmeden ilacı vermeyin.` };
  if (eslesmeyen > 0)
    return { tur: "dikkat", baslik: `${eslesmeyen} ilaç tanınmadı`, alt: "İlacı listeden seçin ya da adını düzeltin. Tanınmayan ilaca hiç bakılmadı." };
  if (bekleyen > 0)
    return { tur: "dikkat", baslik: "Kontrol tamamlanmadı", alt: `${bekleyen} soruyu cevaplamanız gerekiyor.` };
  if (sayac.dikkat > 0)
    return { tur: "dikkat", baslik: "Vermeden önce bakın", alt: `${sayac.dikkat} dikkat uyarısı var.` };
  return { tur: "temiz", baslik: "Program engel bulmadı", alt: "Yalnız kayıtlı kurallara bakıldı. Son karar sizindir; program “sorun yok” demez." };
}

const KARAR_RENK: Record<Karar["tur"], { serit: string; yazi: string }> = {
  engel: { serit: "border-t-engel", yazi: "text-engel" },
  dikkat: { serit: "border-t-dikkat", yazi: "text-dikkat" },
  temiz: { serit: "border-t-tamam", yazi: "text-tamam" },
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
  const raporPenceresi = useRef<HTMLDialogElement>(null);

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

  /** İlaç satırındaki kısa durum: en ağır sorun ya da cevapsız soru sayısı. */
  const ilacDurumu = (ad: string): ReactNode => {
    const ilgili = bulgular.filter((b) => b.ilgiliIlaclar.includes(ad));
    const uyari = ilgili.filter((b) => b.tur !== "kontrol");
    if (uyari.some((b) => b.seviye === "engelleyici")) return <Rozet tur="engel">Engel</Rozet>;
    const soru = ilgili.filter((b) => b.tur === "kontrol");
    if (soru.some((b) => cevaplar[kontrolAnahtari(b)] === "hayir")) return <Rozet tur="engel">Hayır cevabı</Rozet>;
    if (uyari.some((b) => b.seviye === "dikkat")) return <Rozet tur="kontrol">Dikkat</Rozet>;
    const acik = soru.filter((b) => !cevaplar[kontrolAnahtari(b)]).length;
    if (acik) return <Rozet tur="kontrol">{acik} soru</Rozet>;
    return <Rozet tur="tamam">Sorun yok</Rozet>;
  };

  // Liste kısalırsa son sayfada kal. Bulgular ağırdan hafife sıralıdır: engeller ilk sayfadadır.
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
      `eczay reçete kontrolü (deneme) — reçete tarihi ${trTarih(tarih)}`,
      `Sonuç: ${karar.baslik}. ${karar.alt}`,
      "",
      ...uyarilar.map((b) => `[${SEVIYE[b.seviye].etiket}] ${b.ilgiliIlaclar.join(" + ") || "Genel"}: ${mesajGovdesi(b)} (${b.kaynak.referans})`),
      ...(kontroller.length ? ["", "Kontrol soruları:"] : []),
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
  const doluLab = LAB_PARAMETRELERI.filter((p) => lab[p]?.trim());
  const raporOzeti = raporVar
    ? [RAPOR_SECENEKLERI.find(([v]) => v === (raporTuru ?? ""))?.[1] ?? "Rapor var", brans, icd, raporBas && raporBit ? `${trTarih(raporBas)} – ${trTarih(raporBit)}` : ""].filter(Boolean).join(" · ")
    : "Rapor yok";
  const engeller = uyarilar.filter((b) => b.seviye === "engelleyici");

  return (
    <div>
      {/* Dar ekranda sonuç aşağıda kalır: üstte yapışkan özet */}
      {ilacVar && (
        <button
          type="button"
          onClick={() => document.getElementById("sonuc")?.scrollIntoView({ behavior: "smooth" })}
          className={cn("sticky top-0 z-40 flex w-full items-center gap-2 border-b border-t-4 border-acik-kenar bg-panel px-4 py-2.5 text-left lg:hidden print:hidden", KARAR_RENK[karar.tur].serit)}
        >
          <strong className={cn("mr-auto text-base", KARAR_RENK[karar.tur].yazi)}>{karar.baslik}</strong>
          <span className="tiklanir px-3 py-1.5">Sonuca git ↓</span>
        </button>
      )}

      <datalist id="branslar">
        {BRANSLAR.map((b) => (
          <option key={b} value={b} />
        ))}
      </datalist>

      <main className="grid items-start gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] print:block">
        {/* Ortak düzen: başlık iki sütunun üstünde; sağ sütun soldaki ilk kartla aynı hizadan başlar. */}
        <SayfaBasligi
          className="lg:col-span-2 print:hidden"
          baslik="Reçete kontrolü"
          aciklama="Bilgileri girdikçe sonuç kendiliğinden hesaplanır. Hasta adı ve kimlik numarası istenmez."
        />
        <div className="flex min-w-0 flex-col gap-4 print:hidden">

          <Grup no={1} baslik="Hasta">
            <div className="grid gap-3.5 sm:grid-cols-[10rem_5rem_1fr]">
              <Alan id="tarih" etiket="Reçete tarihi">
                <Girdi id="tarih" type="date" value={tarih} onChange={(e) => degistir({ tarih: e.target.value })} />
              </Alan>
              <Alan id="yas" etiket="Yaş">
                <Girdi id="yas" type="number" min={0} max={120} inputMode="numeric" value={yas} onChange={(e) => degistir({ yas: e.target.value })} />
              </Alan>
              <Alan id="rbrans" etiket="Reçeteyi yazan doktorun branşı">
                <Girdi id="rbrans" list="branslar" placeholder="Örn. İç Hastalıkları" value={receteBrans} onChange={(e) => degistir({ receteBrans: e.target.value })} />
              </Alan>
              <Alan id="alerji" etiket="Alerjisi olduğu ilaç" className="sm:col-span-3">
                <Girdi id="alerji" value={form.alerji} placeholder="Yoksa boş bırakın. Örn. penisilin, aspirin" onChange={(e) => degistir({ alerji: e.target.value })} />
              </Alan>
            </div>
            <fieldset className="flex flex-wrap items-center gap-2 pt-3.5">
              <legend className="sr-only">Hastanın durumu</legend>
              {([["gebelik", "Gebe"], ["emzirme", "Emziriyor"], ["karaciger", "Karaciğer yetmezliği"]] as const).map(([alan, ad]) => (
                <label key={alan} className={cn("tiklanir flex min-h-9 items-center gap-2 px-3", form[alan] && "!border-vurgu !bg-secili")}>
                  <input type="checkbox" className="size-4" checked={form[alan]} onChange={(e) => degistir({ [alan]: e.target.checked })} />
                  {ad}
                </label>
              ))}
              {form.gebelik && (
                <Liste aria-label="Gebelik dönemi" className="!w-auto" value={form.trimester} onChange={(e) => degistir({ trimester: e.target.value })}>
                  <option value="">Kaçıncı trimester?</option>
                  <option value="1">1. trimester</option>
                  <option value="2">2. trimester</option>
                  <option value="3">3. trimester</option>
                </Liste>
              )}
            </fieldset>
          </Grup>

          <Grup no={2} baslik={`İlaçlar (${dolu.length})`}>
            <Sekmeler etiket="İlaç giriş yöntemi" secenekler={[["elle", "Tek tek yaz"], ["yapistir", "Listeden yapıştır"]]} secili={girisSekmesi} sec={setGirisSekmesi} />
            <div className="pt-3">
              {yapistirNotu && <p className="mb-2" role="status">{yapistirNotu}</p>}
              {girisSekmesi === "yapistir" ? (
                <div className="space-y-2">
                  <Alan id="yapistir" etiket="Reçete ekranından kopyaladığınız metni yapıştırın" ipucu="Ad ve kimlik içerebilecek satırlar otomatik silinir.">
                    <textarea
                      id="yapistir"
                      rows={5}
                      value={yapistirMetni}
                      onChange={(e) => setYapistirMetni(e.target.value)}
                      className={cn(alanSinifi, "py-2 font-mono")}
                    />
                  </Alan>
                  <Dugme birincil onClick={yapistir} disabled={!yapistirMetni.trim()}>İlaçları ekle</Dugme>
                </div>
              ) : (
                <>
                  <div
                    className={cn("hidden gap-2 pb-1 text-xs font-semibold text-soluk sm:grid", raporVar ? "sm:grid-cols-[1fr_4.5rem_3.5rem_5rem_2.25rem]" : "sm:grid-cols-[1fr_4.5rem_3.5rem_2.25rem]")}
                    aria-hidden
                  >
                    <span>İlaç adı ya da barkod</span><span>Günde</span><span>Kutu</span>{raporVar && <span>Raporda mg</span>}<span />
                  </div>
                  <ul className="space-y-3 sm:space-y-2">
                    {satirlar.map((s, i) => (
                      <IlacSatiri
                        key={i}
                        no={i + 1}
                        satir={s}
                        raporVar={raporVar}
                        durumu={ilacDurumu}
                        onChange={(deg) => guncelle(i, deg)}
                        onSil={() => degistir({ satirlar: satirlar.length > 1 ? satirlar.filter((_, j) => j !== i) : [bosSatir()] })}
                      />
                    ))}
                  </ul>
                  <Dugme className="mt-3" onClick={() => degistir({ satirlar: [...satirlar, bosSatir()] })}>+ İlaç ekle</Dugme>
                </>
              )}
            </div>
          </Grup>

          <Grup no={3} baslik="Rapor ve tahlil" sag="Raporlu ilaçlarda gerekir">
            <dl className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-1">
              <dt className="text-soluk">Rapor</dt>
              <dd className="font-medium">{raporOzeti}</dd>
              <dt className="text-soluk">Tahlil</dt>
              <dd className="font-medium">{doluLab.length ? doluLab.map((p) => `${p} ${lab[p]}`).join(" · ") : "Girilmedi"}</dd>
            </dl>
            <Dugme className="mt-3" onClick={() => raporPenceresi.current?.showModal()}>
              {raporVar || doluLab.length ? "Rapor / tahlil bilgisini düzenle" : "Rapor / tahlil ekle"}
            </Dugme>
          </Grup>

          {ilacVar && <ListeCubugu />}
        </div>

        <div id="sonuc" className="flex min-w-0 scroll-mt-14 flex-col gap-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto print:max-h-none">
          {!ilacVar ? (
            <>
              <Grup baslik="Program neye bakar?" govde="flex flex-col gap-2.5 p-4">
                <ul className="flex list-disc flex-col gap-1 pl-5 text-ikincil">
                  <li>SUT rapor şartları</li>
                  <li>Birlikte verilmeyen ilaçlar</li>
                  <li>Yaş, böbrek, karaciğer, gebelik</li>
                  <li>Alerji ve aynı etken maddenin tekrarı</li>
                </ul>
                <p className="text-[13px] text-soluk">Reçeteden okuyamadığı koşulları size soru olarak sorar. Sonuç, ilaç girildiğinde burada görünür.</p>
              </Grup>
              <ListeCubugu />
              <Grup baslik="Örnek reçeteyle deneyin" govde="">
                <ul>
                  {ornekler(bugun()).map((o) => (
                    <li key={o.id} className="border-b border-[#f2f4f7] last:border-0">
                      <button type="button" onClick={() => ornekYukle(o.form)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-yuz">
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium">{o.baslik}</span>
                          <span className="block text-[13px] text-soluk">{o.aciklama}</span>
                        </span>
                        <span aria-hidden className="text-soluk">→</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Grup>
            </>
          ) : (
            <>
              <section role="status" aria-label="Kontrol sonucu" className={cn("cerceve border-t-4 bg-panel p-5", KARAR_RENK[karar.tur].serit)}>
                <div className="flex flex-wrap items-start gap-4">
                  <div className="min-w-0 flex-[1_1_18rem]">
                    <div className="ust-etiket">Sonuç</div>
                    <h2 className={cn("pt-1 text-2xl font-bold leading-tight", KARAR_RENK[karar.tur].yazi)}>{karar.baslik}</h2>
                    <p className="pt-1 text-soluk">{karar.alt}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 print:hidden">
                    <Dugme onClick={() => window.print()}>Yazdır</Dugme>
                    <Dugme onClick={kopyala}>Kopyala</Dugme>
                    <Dugme birincil onClick={() => { temizle(); window.scrollTo(0, 0); }}>Yeni reçete</Dugme>
                  </div>
                </div>
                {kopyaNotu && <p role="status" className="pt-2 print:hidden">{kopyaNotu}</p>}
                <p className="hidden pt-2 print:block">Reçete tarihi: {trTarih(tarih)} · İlaçlar: {ilacAdlari}</p>
                <dl className="grid grid-cols-3 gap-2 pt-4">
                  <Sayac ad="Engel" deger={sayac.engelleyici + hayir} sinif="bg-engel-zemin text-engel" />
                  <Sayac ad="Açık soru" deger={kontroller.length - tamamlanan} sinif="bg-dikkat-zemin text-dikkat" />
                  <Sayac ad="Cevaplanan" deger={`${tamamlanan} / ${kontroller.length}`} sinif="bg-bilgi-zemin text-bilgi" />
                </dl>
              </section>

              {uyarilar.length > 0 && (
                <Grup
                  baslik={engeller.length ? "Önce bunları çözün" : "Vermeden önce bakın"}
                  rozet={<Rozet tur={engeller.length ? "engel" : "kontrol"}>{engeller.length ? "Engel" : "Dikkat"}</Rozet>}
                  sag={`${uyarilar.length} bulgu`}
                  govde=""
                >
                  <ul aria-live="polite">
                    {uyarilar.map((b, i) => (
                      <li key={`${b.kuralId}-${b.ilgiliIlaclar.join("+")}-${i}`} className={cn("border-b border-acik-kenar px-4 py-4 last:border-0", !bulguS.icinde(i) && "hidden print:block")}>
                        <p className="flex flex-wrap items-center gap-2 pb-2.5">
                          <Rozet tur={SEVIYE[b.seviye].rozet}>{SEVIYE[b.seviye].etiket}</Rozet>
                          <b>{b.ilgiliIlaclar.join(" + ") || "Genel"}</b>
                          <DurumRozeti durum={b.kuralDurumu} />
                        </p>
                        <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
                          <dt className="text-soluk">Sorun</dt>
                          <dd className="font-semibold">{mesajGovdesi(b)}</dd>
                          {b.gerekce && b.gerekce.trim() !== mesajGovdesi(b).trim() && b.gerekce.trim() !== b.mesaj.trim() && (<><dt className="text-soluk">Neden</dt><dd>{b.gerekce}</dd></>)}
                          {b.oneri && (<><dt className="text-soluk">Ne yapmalı</dt><dd>{b.oneri}</dd></>)}
                          <dt className="text-soluk">Kaynak</dt>
                          <dd className="break-words text-soluk">
                            {b.kaynak.ad} — {b.kaynak.referans} · {b.kuralId}
                            {b.kaynak.metin && (
                              <span className="block print:hidden">
                                <Acilir baslik="Kaynak metnini göster"><Alinti metin={b.kaynak.metin} /></Acilir>
                              </span>
                            )}
                          </dd>
                        </dl>
                      </li>
                    ))}
                  </ul>
                  <Sayfalama no={bulguS.no} sayisi={bulguS.sayisi} git={setBulguSayfasi} />
                </Grup>
              )}

              {kontroller.length > 0 && (
                <Grup
                  baslik="Sizin kontrol etmeniz gerekenler"
                  rozet={<Rozet tur="kontrol">Kontrol</Rozet>}
                  sag="Program bunları reçeteden okuyamaz."
                  govde=""
                >
                  {kontrolGruplari.map((ilac) => {
                    const gruptakiler = kontroller.filter((b) => b.ilgiliIlaclar.join(", ") === ilac);
                    return (
                      <div key={ilac} className={cn("border-b border-acik-kenar", !gruptakiler.some((b) => soruS.icinde(siraliSorular.indexOf(b))) && "hidden print:block")}>
                        <h3 className="bg-yuz px-4 py-2.5 text-[13px] font-semibold">{ilac}</h3>
                        <ol>
                          {gruptakiler.map((b) => {
                            const anahtar = kontrolAnahtari(b);
                            const cevap = cevaplar[anahtar];
                            const sira = siraliSorular.indexOf(b) + 1;
                            return (
                              <li key={anahtar} className={cn("flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t border-[#f2f4f7] px-4 py-3", cevap === "hayir" && "bg-engel-zemin", !soruS.icinde(sira - 1) && "hidden print:flex")}>
                                <span aria-hidden className="grid size-[22px] shrink-0 place-items-center rounded-full bg-bilgi-zemin text-xs font-semibold text-ikincil">{sira}</span>
                                <p className="min-w-0 flex-[1_1_16rem]">{mesajGovdesi(b)}</p>
                                <div role="group" aria-label={`${sira}. sorunun cevabı`} className="flex gap-1.5 print:hidden">
                                  {CEVAPLAR.map(([deger, ad, secili]) => (
                                    <button
                                      key={deger}
                                      type="button"
                                      aria-pressed={cevap === deger}
                                      onClick={() => setCevaplar((c) => ({ ...c, [anahtar]: deger }))}
                                      className={cn("tiklanir min-h-9 min-w-16 px-3 text-[13px] font-semibold", cevap === deger && secili)}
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
                    );
                  })}
                  <Sayfalama no={soruS.no} sayisi={soruS.sayisi} git={setSoruSayfasi} />
                  <p className="px-4 py-3 text-[13px] text-soluk">
                    “Hayır” cevabı engel sayılır. “Uygulanmaz” bu hastada o koşulun söz konusu olmadığı anlamına gelir. Sorular taslaktır; henüz bir eczacı onaylamadı.
                  </p>
                </Grup>
              )}
            </>
          )}
        </div>
      </main>

      <dialog
        ref={raporPenceresi}
        aria-labelledby="rapor-baslik"
        className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-full w-full max-w-[520px] bg-panel p-0 text-yazi shadow-[-8px_0_24px_rgba(17,24,39,.12)] backdrop:bg-[rgba(17,24,39,.35)]"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-start gap-3 border-b border-acik-kenar px-6 py-4">
            <div className="flex-1">
              <h2 id="rapor-baslik" className="text-lg font-bold">Rapor ve tahlil</h2>
              <p className="text-[13px] text-soluk">Bilmediğiniz alanı boş bırakın; program o şartı size soru olarak sorar.</p>
            </div>
            <button type="button" aria-label="Kapat" onClick={() => raporPenceresi.current?.close()} className="grid size-9 place-items-center rounded-md text-xl text-soluk hover:bg-dugme-ustu">×</button>
          </div>
          <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">
            <fieldset className="flex flex-col gap-3.5">
              <legend className="ust-etiket pb-2.5">Rapor</legend>
              <div role="radiogroup" aria-label="Rapor türü" className="flex flex-wrap gap-2">
                {RAPOR_SECENEKLERI.map(([v, ad]) => {
                  const secili = v === "" ? !raporVar : raporVar && raporTuru === v;
                  return (
                    <label key={v} className={cn("tiklanir flex min-h-9 items-center gap-2 px-3", secili && "!border-vurgu !bg-secili")}>
                      <input
                        type="radio"
                        name="rapor-turu"
                        checked={secili}
                        onChange={() => degistir(v === "" ? { raporVar: false, raporTuru: undefined } : { raporVar: true, raporTuru: v as RaporTuru })}
                      />
                      {ad}
                    </label>
                  );
                })}
              </div>
              {raporVar && (
                <>
                  <Alan id="rdbrans" etiket="Raporu düzenleyen branş">
                    <Girdi id="rdbrans" list="branslar" value={brans} onChange={(e) => degistir({ brans: e.target.value })} />
                  </Alan>
                  <Alan id="icd" etiket="Tanı kodu (ICD-10)" ipucu="Örn. E11. Birden çok kodu virgülle ayırın.">
                    <Girdi id="icd" value={icd} onChange={(e) => degistir({ icd: e.target.value })} />
                  </Alan>
                  <div className="grid grid-cols-2 gap-3.5">
                    <Alan id="rbas" etiket="Başlangıç tarihi">
                      <Girdi id="rbas" type="date" value={raporBas} onChange={(e) => degistir({ raporBas: e.target.value })} />
                    </Alan>
                    <Alan id="rbit" etiket="Bitiş tarihi">
                      <Girdi id="rbit" type="date" value={raporBit} onChange={(e) => degistir({ raporBit: e.target.value })} />
                    </Alan>
                  </div>
                  <p className="text-[13px] text-soluk">Raporda yazan günlük dozu, ilaç listesindeki “Raporda mg” sütununa girin.</p>
                </>
              )}
            </fieldset>
            <fieldset className="flex flex-col gap-3.5">
              <legend className="ust-etiket pb-2.5">Tahlil sonuçları</legend>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                {LAB_PARAMETRELERI.map((p) => (
                  <Alan key={p} id={`lab-${p}`} etiket={`${p} (${LAB_BIRIM[p] ?? ""})`}>
                    <Girdi id={`lab-${p}`} inputMode="decimal" value={lab[p] ?? ""} onChange={(e) => degistir({ lab: { ...lab, [p]: e.target.value } })} />
                  </Alan>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="flex justify-end gap-2 border-t border-acik-kenar px-6 py-3.5">
            <Dugme birincil onClick={() => raporPenceresi.current?.close()}>Tamam</Dugme>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function Sayac({ ad, deger, sinif }: { ad: string; deger: ReactNode; sinif: string }) {
  return (
    <div className={cn("rounded-lg px-3 py-2.5", sinif)}>
      <dt className="text-xs">{ad}</dt>
      <dd className="text-[22px] font-bold leading-tight">{deger}</dd>
    </div>
  );
}

function IlacSatiri({ no, satir, raporVar, durumu, onChange, onSil }: {
  no: number;
  satir: Satir;
  raporVar: boolean;
  durumu: (ad: string) => ReactNode;
  onChange: (d: Partial<Satir>) => void;
  onSil: () => void;
}) {
  const adaylar = useMemo(() => (satir.sorgu.trim() ? urunBul(satir.sorgu, bilgiTabani.urunler) : []), [satir.sorgu]);
  const secili = satir.urunId ? bilgiTabani.urunler.find((u) => u.id === satir.urunId) : undefined;
  const ilk = adaylar[0];

  let durum: ReactNode = null;
  const taninan = (ad: string) => (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="text-tamam">✓ {ad}</span>
      {durumu(ad)}
    </span>
  );
  if (secili) durum = taninan(secili.ad);
  else if (!satir.sorgu.trim()) durum = null;
  else if (ilk && ilk.guven >= ESLEME_ESIGI) durum = taninan(ilk.urun.ad);
  else if (ilk)
    durum = (
      <select
        aria-label={`${no}. ilaç: hangi ürün?`}
        className={cn(alanSinifi, "mt-1 border-dikkat-kenar bg-dikkat-zemin")}
        value=""
        onChange={(e) => onChange({ urunId: e.target.value })}
      >
        <option value="">Hangisi? Listeden seçin…</option>
        {adaylar.slice(0, 5).map((a) => (
          <option key={a.urun.id} value={a.urun.id}>{a.urun.ad}</option>
        ))}
      </select>
    );
  else durum = <span className="text-engel">✕ Bu ilaç tanınmadı</span>;

  return (
    <li
      className={cn(
        "grid grid-cols-[1fr_1fr_auto] items-start gap-2 border-b border-acik-kenar pb-3 sm:border-0 sm:pb-0",
        raporVar ? "sm:grid-cols-[1fr_4.5rem_3.5rem_5rem_2.25rem]" : "sm:grid-cols-[1fr_4.5rem_3.5rem_2.25rem]",
      )}
    >
      <div className="col-span-3 sm:col-span-1">
        <Girdi
          aria-label={`${no}. ilaç adı veya barkod`}
          list={`urunler-${no}`}
          placeholder="İlaç adı ya da barkod"
          value={satir.sorgu}
          onChange={(e) => onChange({ sorgu: e.target.value, urunId: undefined })}
        />
        {/* Binlerce ürünün tamamı yerine yalnızca yazılana yakın olanlar önerilir. */}
        <datalist id={`urunler-${no}`}>
          {adaylar.slice(0, 12).map((a) => <option key={a.urun.id} value={a.urun.ad} />)}
        </datalist>
        {durum && <div className="mt-1 text-[13px]">{durum}</div>}
      </div>
      <Girdi aria-label={`${no}. ilaç günlük doz`} value={satir.dozMetni} onChange={(e) => onChange({ dozMetni: e.target.value })} placeholder="1x1" />
      <Girdi aria-label={`${no}. ilaç kutu adedi`} type="number" min={1} inputMode="numeric" placeholder="1" value={satir.kutu} onChange={(e) => onChange({ kutu: e.target.value })} />
      {raporVar && (
        <Girdi
          aria-label={`${no}. ilaç raporda yazan günlük doz (mg)`}
          inputMode="decimal"
          value={satir.raporluDozMg}
          onChange={(e) => onChange({ raporluDozMg: e.target.value })}
          className="col-span-2 sm:col-span-1"
        />
      )}
      <button
        type="button"
        onClick={onSil}
        aria-label={`${no}. ilacı sil`}
        className="col-start-3 row-start-2 grid size-9 place-items-center rounded-md text-lg text-soluk hover:bg-dugme-ustu hover:text-engel sm:col-start-auto sm:row-start-auto"
      >
        ×
      </button>
    </li>
  );
}
