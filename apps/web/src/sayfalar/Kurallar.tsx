// Kural listesi: tür sekmesi, arama, grup başlıklı tablo; seçilen kuralın ayrıntısı sağ panelde.
import { Fragment, useState, type ReactNode } from "react";
import type { SutKural } from "@eczay/engine";
import { bilgiTabani } from "../../../../kb";
import { Alinti, DurumRozeti } from "../ortak";
import { Acilir, Dugme, Girdi, Liste, Rozet, SayfaBasligi, Sayfalama, Sekmeler, alanSinifi, basHucre, cn, sayfaSinifi } from "../ui/bilesenler";
import { csvIndir, useGeriBildirim, type GeriBildirim } from "../geri-bildirim";

const GRUPLAR = [
  ["SUT-4.2.28", "Kolesterol ilaçları"],
  ["SUT-4.2.15", "Kan sulandırıcılar"],
  ["SUT-4.2.38", "Diyabet ilaçları"],
  ["SUT-4.2.24", "Astım ve KOAH ilaçları"],
  ["SUT-4.2.25", "Epilepsi ilaçları"],
  ["SUT-4.2.35", "Sinir ağrısı ilaçları"],
  ["SUT-4.2.17", "Osteoporoz ilaçları"],
  ["SUT-4.2.9", "Kansızlık ilaçları"],
  ["SUT-4.2.11", "Göz ilaçları"],
] as const;

const SAYFA_BOYU = 20;

interface Satir {
  anahtar: string;
  grup: string;
  ad: string;
  ozet: string;
  sag: string;
  detay: ReactNode;
}

const ilkHarfBuyuk = (s: string) => s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);
/** "Ad — açıklama" veya "Ad: açıklama" biçimini ikiye böler. */
const bol = (s: string, ayrac: string) => {
  const [ad = s, ...kalan] = s.split(ayrac);
  return [ad, ilkHarfBuyuk(kalan.join(ayrac))] as const;
};
const madde = (k: SutKural) => k.kaynak.referans.split(/[;,]/)[0]!.replace("SUT ", "");

/** 366 → "En fazla 1 yıl", 731 → "En fazla 2 yıl". */
const sure = (gun?: number) =>
  !gun ? undefined : gun === 366 || gun === 365 ? "En fazla 1 yıl" : gun === 731 || gun === 730 ? "En fazla 2 yıl" : `En fazla ${gun} gün`;

/** Kuralın şartları düz cümlelerle. */
function Sartlar({ k }: { k: SutKural }) {
  const satirlar: Array<[string, string | undefined]> = [
    ["Rapor türü", k.raporTuru === "heyet" ? "Sağlık kurulu raporu" : k.raporTuru === "uzman" ? "Uzman hekim raporu" : k.raporGerekli ? "Gerekli" : undefined],
    ["Raporu düzenleyen", k.hekimBransHerhangi?.join(", ")],
    ["Raporla yazabilen", k.raporluReceteBranslari?.length ? k.raporluReceteBranslari.join(", ") : "Her hekim"],
    ["Raporsuz yazabilen", k.raporsuzReceteBranslari?.join(", ")],
    ["Rapor süresi", sure(k.raporSuresiGunMax)],
    ["Yaş", k.yasMin ? `${k.yasMin} ve üstü` : undefined],
  ];
  return (
    <table className="cerceve w-full border-separate border-spacing-0 overflow-hidden [&_tr:last-child>*]:border-b-0">
      <tbody>
        {satirlar.filter(([, v]) => v).map(([ad, v]) => (
          <Sira key={ad} ad={ad}>{v}</Sira>
        ))}
        {!!k.elleKontrol?.length && (
          <Sira ad="Eczacıya sorulur">
            <ul className={cn(k.elleKontrol.length > 1 && "list-disc space-y-1 pl-4")}>
              {k.elleKontrol.map((m) => <li key={m}>{m}</li>)}
            </ul>
          </Sira>
        )}
      </tbody>
    </table>
  );
}

function Sira({ ad, children }: { ad: string; children: ReactNode }) {
  return (
    <tr>
      <th scope="row" className="w-36 border-r border-b border-acik-kenar bg-yuz px-3 py-2 text-left align-top text-[13px] font-semibold">{ad}</th>
      <td className="border-b border-acik-kenar px-3 py-2 align-top">{children}</td>
    </tr>
  );
}

function SutAyrinti({ k }: { k: SutKural }) {
  return (
    <>
      <Sartlar k={k} />
      <Acilir baslik="Kaynak metnini göster">
        <p className="text-soluk">{k.kaynak.ad} — {k.kaynak.referans} · {k.id}</p>
        {k.not && <p>{k.not}</p>}
        {k.kaynak.metin && <Alinti metin={k.kaynak.metin} />}
      </Acilir>
    </>
  );
}

function sutSatirlari(): Satir[] {
  const { sutKurallari } = bilgiTabani;
  const yuksekDoz = sutKurallari.filter((k) => k.id.includes("-YD-"));
  const grupAdi = (id: string) => {
    if (id.includes("EK4F")) return "Ek liste 4/F (özel şartlı ilaçlar)";
    if (id.includes("EK4E")) return "Antibiyotikler (Ek liste 4/E)";
    const bolum = id.match(/^SUT-4\.2\.(\d+)/)?.[1];
    const ad = GRUPLAR.find(([onek]) => onek === `SUT-4.2.${bolum}`)?.[1];
    return ad ?? (bolum ? `SUT 4.2.${bolum}` : "Diğer");
  };
  const tekil: Satir[] = sutKurallari
    .filter((k) => !k.id.includes("-YD-"))
    .map((k) => {
      const [ad, ozet] = bol(k.ad, " — ");
      return { anahtar: k.id, grup: grupAdi(k.id), ad, ozet, sag: madde(k), detay: <SutAyrinti k={k} /> };
    });
  // Molekül başına ayrı olan yüksek doz statin kuralları aynı şartı taşır: tek satırda gösterilir.
  const ilk = yuksekDoz[0];
  if (ilk) {
    const molekuller = yuksekDoz.map((k) => bol(k.ad, " — ")[0].replace("Yüksek doz ", ""));
    tekil.splice(1, 0, {
      anahtar: "yuksek-doz",
      grup: grupAdi(ilk.id),
      ad: "Yüksek doz statin",
      ozet: molekuller.join(" · "),
      sag: madde(ilk),
      detay: <SutAyrinti k={ilk} />,
    });
  }
  return tekil;
}

const { etkilesimler, yasKurallari, sutKurallari, organKurallari = [] } = bilgiTabani;

const DURUM_AD = { bobrek: "Böbrek", karaciger: "Karaciğer", gebelik: "Gebelik", emzirme: "Emzirme" } as const;
const kaynakSatiri = (k: { id: string; kaynak: { ad: string; referans: string } }) => (
  <p className="break-words text-sm text-soluk">{k.kaynak.ad} — {k.kaynak.referans} · {k.id}</p>
);
const ornekNotu = (hepsi: ReadonlyArray<{ ornek?: boolean }>) =>
  hepsi.some((k) => k.ornek) ? "Bunlara henüz bir eczacı bakmadı. Bazıları yalnız deneme kuralı." : "Bunlara henüz bir eczacı bakmadı.";

const SEKMELER = [
  {
    id: "sut",
    ad: "Rapor şartları",
    not: sutKurallari.every((k) => k.durum === "taslak") ? "Bunlara henüz bir eczacı bakmadı." : null,
    satirlar: sutSatirlari(),
  },
  {
    id: "etkilesim",
    ad: "Etkileşimler",
    not: ornekNotu(etkilesimler),
    satirlar: etkilesimler.map((k): Satir => {
      const [ad, ozet] = bol(k.mekanizma, ": ");
      return { anahtar: k.id, grup: "", ad, ozet, sag: "", detay: <><p>{k.oneri}</p>{kaynakSatiri(k)}</> };
    }),
  },
  {
    id: "yas",
    ad: "Yaş",
    not: ornekNotu(yasKurallari),
    satirlar: yasKurallari.map((k): Satir => ({
      anahtar: k.id,
      grup: "",
      ad: k.mesaj,
      ozet: "",
      sag: k.yasAlt ? `${k.yasAlt} yaş ve üstü` : `${k.yasUst} yaş ve altı`,
      detay: <><p>{k.oneri}</p>{kaynakSatiri(k)}</>,
    })),
  },
  {
    id: "organ",
    ad: "Böbrek, karaciğer, gebelik",
    not: "Bunlara henüz bir eczacı bakmadı.",
    satirlar: (Object.keys(DURUM_AD) as Array<keyof typeof DURUM_AD>).flatMap((durum) =>
      organKurallari.filter((k) => k.durum === durum).map((k): Satir => ({
        anahtar: k.id,
        grup: DURUM_AD[durum],
        ad: k.mesaj,
        ozet: k.atcOnek.join(", "),
        sag: k.egfrAlt ? `eGFR ${k.egfrAlt} altı` : k.trimester ? `${k.trimester.join(", ")}. trimester` : "",
        detay: <><p>{k.oneri}</p>{kaynakSatiri(k)}</>,
      })),
    ),
  },
] as const;

const SUTUN_BASLIGI: Record<string, string> = { sut: "Madde", etkilesim: "", yas: "Yaş sınırı", organ: "Sınır" };

export function Kurallar() {
  const [sekme, setSekme] = useState<string>("sut");
  const [ara, setAra] = useState("");
  const [sayfa, setSayfa] = useState(0);
  const [seciliAnahtar, setSeciliAnahtar] = useState<string>();
  const [suzgec, setSuzgec] = useState<Suzgec>("hepsi");
  const gb = useGeriBildirim();
  const secili = SEKMELER.find((s) => s.id === sekme)!;
  const kucuk = (s: string) => s.toLocaleLowerCase("tr-TR");
  const gorunen = secili.satirlar.filter(
    (s) => kucuk(`${s.grup} ${s.ad} ${s.ozet} ${s.sag}`).includes(kucuk(ara.trim())) && suzgecteMi(suzgec, gb.kayitlar[s.anahtar]),
  );
  const isaretli = Object.values(gb.kayitlar);
  const hatali = isaretli.filter((g) => g.karar === "hatali").length;
  // Aynı gruptakiler yan yana dursun, sonra sayfalara bölünsün.
  const sirali = [...new Set(gorunen.map((s) => s.grup))].flatMap((g) => gorunen.filter((s) => s.grup === g));
  const sayfaSayisi = Math.max(1, Math.ceil(sirali.length / SAYFA_BOYU));
  const no = Math.min(sayfa, sayfaSayisi - 1);
  const sayfadaki = sirali.slice(no * SAYFA_BOYU, (no + 1) * SAYFA_BOYU);
  // Seçim sayfada yoksa sayfanın ilk kuralı gösterilir.
  const ayrinti = sayfadaki.find((s) => s.anahtar === seciliAnahtar) ?? sayfadaki[0];
  const sagBaslik = SUTUN_BASLIGI[sekme] ?? "";
  const git = (n: number) => {
    setSayfa(n);
    window.scrollTo(0, 0);
  };
  const sec = (anahtar: string) => {
    setSeciliAnahtar(anahtar);
    // Dar ekranda ayrıntı tablonun altındadır: oraya kaydır.
    if (window.matchMedia("(max-width: 1023px)").matches) document.getElementById("kural-ayrinti")?.scrollIntoView({ behavior: "smooth" });
  };
  /** İşaretledikten sonra sıradaki kurala geç: eczacı listeyi baştan sona hızlıca gezsin. */
  const sonrakine = (anahtar: string) => {
    const i = sirali.findIndex((s) => s.anahtar === anahtar);
    const sonraki = sirali[i + 1];
    if (!sonraki) return;
    setSayfa(Math.floor((i + 1) / SAYFA_BOYU));
    setSeciliAnahtar(sonraki.anahtar);
  };

  return (
    <main className={sayfaSinifi}>
      <SayfaBasligi
        baslik="Kurallar"
        aciklama={<>Programın baktığı {SEKMELER.reduce((t, s) => t + s.satirlar.length, 0)} kural. {secili.not}</>}
        eylem={
          <>
            <Liste aria-label="Değerlendirmeye göre süz" value={suzgec} onChange={(e) => { setSuzgec(e.target.value as Suzgec); setSayfa(0); }} className="!w-auto">
              <option value="hepsi">Bütün kurallar</option>
              <option value="bakilmadi">Bakılmamış</option>
              <option value="dogru">Doğru dedikleriniz</option>
              <option value="hatali">Hatalı dedikleriniz</option>
            </Liste>
            <Girdi aria-label="Kurallarda ara" type="search" placeholder="İlaç, etken madde ya da SUT maddesi" value={ara} onChange={(e) => { setAra(e.target.value); setSayfa(0); }} className="sm:!w-80" />
          </>
        }
      />

      {isaretli.length > 0 && (
        <section aria-label="Eczacı değerlendirmesi" className="cerceve flex flex-wrap items-center gap-x-4 gap-y-2 bg-panel px-4 py-3">
          <Rozet tur="tamam">{isaretli.length - hatali} doğru</Rozet>
          <Rozet tur="engel">{hatali} hatalı</Rozet>
          <p className="min-w-0 flex-[1_1_20rem] text-soluk">
            Değerlendirmeleriniz bu cihazda saklanıyor. Bitince dosyayı indirip programı geliştirene iletin; kurallar ona göre düzeltilir.
          </p>
          <Dugme birincil onClick={() => csvIndir(gb.kayitlar, bilgiTabani.surum)}>Değerlendirmeyi indir</Dugme>
          <Dugme onClick={() => { if (window.confirm(`${isaretli.length} değerlendirme bu cihazdan silinsin mi? Bu geri alınamaz.`)) gb.hepsiniSil(); }}>Hepsini sil</Dugme>
        </section>
      )}

      <Sekmeler
        etiket="Kural türü"
        secenekler={SEKMELER.map((s) => [s.id, <>{s.ad} <span className="font-normal text-soluk">{s.satirlar.length}</span></>] as const)}
        secili={sekme}
        sec={(id) => { setSekme(id); setSayfa(0); setSeciliAnahtar(undefined); }}
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-label="Kural listesi" className="cerceve min-w-0 overflow-x-auto bg-panel">
          {gorunen.length === 0 ? (
            <p className="p-4 text-soluk">Aramanıza uyan kural yok.</p>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th scope="col" className={basHucre}>Kural</th>
                  {sagBaslik && <th scope="col" className={cn(basHucre, "hidden sm:table-cell")}>{sagBaslik}</th>}
                </tr>
              </thead>
              <tbody>
                {sayfadaki.map((s, i) => {
                  const yeniGrup = s.grup && s.grup !== sayfadaki[i - 1]?.grup;
                  const acik = s.anahtar === ayrinti?.anahtar;
                  return (
                    <Fragment key={s.anahtar}>
                      {yeniGrup && (
                        <tr>
                          <th scope="colgroup" colSpan={2} className="border-b border-acik-kenar bg-yuz px-4 py-2 text-left text-[13px] font-semibold">{s.grup}</th>
                        </tr>
                      )}
                      <tr className={cn(acik ? "bg-secili" : "hover:bg-yuz")}>
                        <td className="border-b border-[#f2f4f7] p-0">
                          <button type="button" aria-pressed={acik} onClick={() => sec(s.anahtar)} className="block w-full px-4 py-3 text-left">
                            <span className="flex flex-wrap items-center gap-2 font-semibold">{s.ad}<OnayDurumu anahtar={s.anahtar} /><DegerlendirmeRozeti g={gb.kayitlar[s.anahtar]} /></span>
                            {s.ozet && <span className="block text-[13px] text-soluk">{s.ozet}</span>}
                          </button>
                        </td>
                        {sagBaslik && <td className="hidden whitespace-nowrap border-b border-[#f2f4f7] px-4 py-3 align-top font-mono text-[13px] text-ikincil sm:table-cell">{s.sag}</td>}
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
          <Sayfalama
            no={no}
            sayisi={sayfaSayisi}
            git={git}
            ozet={`${no * SAYFA_BOYU + 1}–${Math.min((no + 1) * SAYFA_BOYU, sirali.length)} / ${sirali.length} kural`}
          />
        </section>

        {ayrinti && (
          <aside id="kural-ayrinti" aria-labelledby="kural-baslik" className="cerceve min-w-0 scroll-mt-4 bg-panel lg:sticky lg:top-4">
            <div className="border-b border-acik-kenar px-4 py-4">
              <div className="ust-etiket">{[secili.ad, ayrinti.grup, ayrinti.sag].filter(Boolean).join(" · ")}</div>
              <h2 id="kural-baslik" className="pt-1 text-lg font-bold leading-snug">{ayrinti.ad}</h2>
              {ayrinti.ozet && <p className="pt-1 text-soluk">{ayrinti.ozet}</p>}
            </div>
            <div className="flex flex-col gap-3 p-4">{ayrinti.detay}</div>
            <Degerlendirme
              key={ayrinti.anahtar}
              g={gb.kayitlar[ayrinti.anahtar]}
              sonrakiVar={sirali.findIndex((s) => s.anahtar === ayrinti.anahtar) < sirali.length - 1}
              dogru={() => { gb.isaretle(ayrinti.anahtar, ayrinti.ad, "dogru"); sonrakine(ayrinti.anahtar); }}
              hatali={() => gb.isaretle(ayrinti.anahtar, ayrinti.ad, "hatali", gb.kayitlar[ayrinti.anahtar]?.not ?? "")}
              notYaz={(not) => gb.notYaz(ayrinti.anahtar, not)}
              gerial={() => gb.kaldir(ayrinti.anahtar)}
              sonraki={() => sonrakine(ayrinti.anahtar)}
            />
          </aside>
        )}
      </div>
    </main>
  );
}

/** Onaylanan kural listede ayrışsın; hepsi taslakken başlıktaki tek not yeterli. */
function OnayDurumu({ anahtar }: { anahtar: string }) {
  const k = bilgiTabani.sutKurallari.find((x) => x.id === anahtar);
  return k?.durum === "onayli" ? <DurumRozeti durum="onayli" onayliDaGoster /> : null;
}

type Suzgec = "hepsi" | "bakilmadi" | "dogru" | "hatali";
const suzgecteMi = (s: Suzgec, g?: GeriBildirim) =>
  s === "hepsi" || (s === "bakilmadi" ? !g : g?.karar === s);

function DegerlendirmeRozeti({ g }: { g?: GeriBildirim }) {
  if (!g) return null;
  return g.karar === "dogru" ? <Rozet tur="tamam">Doğru</Rozet> : <Rozet tur="engel">Hatalı</Rozet>;
}

/** Kural ayrıntısının altındaki eczacı değerlendirmesi. "Doğru" sıradaki kurala geçer; "Hatalı" not ister. */
function Degerlendirme({ g, sonrakiVar, dogru, hatali, notYaz, gerial, sonraki }: {
  g?: GeriBildirim;
  sonrakiVar: boolean;
  dogru: () => void;
  hatali: () => void;
  notYaz: (not: string) => void;
  gerial: () => void;
  sonraki: () => void;
}) {
  return (
    <div className="flex flex-col gap-2.5 border-t border-acik-kenar p-4 print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <span className="ust-etiket">Eczacı değerlendirmesi</span>
        <DegerlendirmeRozeti g={g} />
      </div>
      {!g && <p className="text-[13px] text-soluk">Kural SUT'a ve uygulamaya uyuyor mu? “Doğru” derseniz sıradaki kurala geçilir.</p>}
      <div className="flex flex-wrap gap-2">
        <Dugme birincil={g?.karar !== "hatali"} aria-pressed={g?.karar === "dogru"} onClick={dogru}>Kural doğru</Dugme>
        <Dugme aria-pressed={g?.karar === "hatali"} onClick={hatali} className={cn(g?.karar === "hatali" && "!border-engel !bg-engel-zemin text-engel")}>Hatalı, not yaz</Dugme>
        {g && <Dugme onClick={gerial}>Geri al</Dugme>}
        {g && sonrakiVar && <Dugme onClick={sonraki} className="ml-auto">Sıradaki kural →</Dugme>}
      </div>
      {g?.karar === "hatali" && (
        <label className="flex flex-col gap-1.5 text-[13px] font-medium">
          Neresi hatalı? Doğrusu ne olmalı?
          <textarea
            rows={3}
            defaultValue={g.not}
            onChange={(e) => notYaz(e.target.value)}
            placeholder="Örn. Çocuk nöroloğu da yazabilir; branş engeli yanlış."
            className={cn(alanSinifi, "py-2")}
          />
          <span className="font-normal text-soluk">Not kendiliğinden kaydedilir.</span>
        </label>
      )}
    </div>
  );
}
