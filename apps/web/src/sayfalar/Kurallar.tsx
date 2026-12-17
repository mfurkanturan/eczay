// Neyin kontrol edildiğinin sade listesi: tür sekmesi, hasta grubu başlığı, tek satır kural; ayrıntı tıklayınca.
import { useState, type ReactNode } from "react";
import type { SutKural } from "@eczay/engine";
import { bilgiTabani } from "../../../../kb";
import { Alinti, DurumRozeti } from "../ortak";
import { Acilir, Girdi, Sayfalama, Sekmeler, cn } from "../ui/bilesenler";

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
    ["Nasıl rapor?", k.raporTuru === "heyet" ? "Heyet raporu (birkaç doktor)" : k.raporTuru === "uzman" ? "Tek doktor raporu" : k.raporGerekli ? "Gerekli" : undefined],
    ["Raporu kim yazar?", k.hekimBransHerhangi?.join(", ")],
    ["Raporla kim yazar?", k.raporluReceteBranslari?.length ? k.raporluReceteBranslari.join(", ") : "Her doktor"],
    ["Raporsuz kim yazar?", k.raporsuzReceteBranslari?.join(", ")],
    ["Rapor ne kadar geçerli?", sure(k.raporSuresiGunMax)],
    ["Kaç yaş?", k.yasMin ? `${k.yasMin} ve üstü` : undefined],
  ];
  return (
    <table className="cerceve w-full border-separate border-spacing-0 overflow-hidden [&_tr:last-child>*]:border-b-0">
      <tbody>
        {satirlar.filter(([, v]) => v).map(([ad, v]) => (
          <Sira key={ad} ad={ad}>{v}</Sira>
        ))}
        {!!k.elleKontrol?.length && (
          <Sira ad="Sana sorulacak">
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
      <th scope="row" className="w-32 border-r border-b border-acik-kenar bg-yuz px-3 py-2 text-left align-top font-semibold sm:w-40">{ad}</th>
      <td className="border-b border-acik-kenar px-3 py-2 align-top">{children}</td>
    </tr>
  );
}

function SutAyrinti({ k }: { k: SutKural }) {
  return (
    <>
      <Sartlar k={k} />
      <Acilir baslik="Bunu nereden biliyoruz?">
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
    ad: "Rapor kuralı",
    not: sutKurallari.every((k) => k.durum === "taslak") ? "Bunlara henüz bir eczacı bakmadı." : null,
    satirlar: sutSatirlari(),
  },
  {
    id: "etkilesim",
    ad: "Birlikte içilmez",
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
    ad: "Böbrek, gebelik…",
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

export function Kurallar() {
  const [sekme, setSekme] = useState<string>("sut");
  const [ara, setAra] = useState("");
  const [sayfa, setSayfa] = useState(0);
  // Yüzlerce kuralın ayrıntısı ancak açılınca çizilir.
  const [acilan, setAcilan] = useState<Record<string, boolean>>({});
  const secili = SEKMELER.find((s) => s.id === sekme)!;
  const kucuk = (s: string) => s.toLocaleLowerCase("tr-TR");
  const gorunen = secili.satirlar.filter((s) => kucuk(`${s.grup} ${s.ad} ${s.ozet} ${s.sag}`).includes(kucuk(ara.trim())));
  // Aynı gruptakiler yan yana dursun, sonra sayfalara bölünsün.
  const sirali = [...new Set(gorunen.map((s) => s.grup))].flatMap((g) => gorunen.filter((s) => s.grup === g));
  const sayfaSayisi = Math.max(1, Math.ceil(sirali.length / SAYFA_BOYU));
  const no = Math.min(sayfa, sayfaSayisi - 1);
  const sayfadaki = sirali.slice(no * SAYFA_BOYU, (no + 1) * SAYFA_BOYU);
  const gruplar = [...new Set(sayfadaki.map((s) => s.grup))];
  const git = (n: number) => {
    setSayfa(n);
    window.scrollTo(0, 0);
  };

  return (
    <main className="mx-auto max-w-3xl p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Sekmeler etiket="Ne tür kural?" secenekler={SEKMELER.map((s) => [s.id, `${s.ad} (${s.satirlar.length})`] as const)} secili={sekme} sec={(id) => { setSekme(id); setSayfa(0); }} />
        <Girdi aria-label="Kurallarda ara" type="search" placeholder="İlaç ya da konu ara…" value={ara} onChange={(e) => { setAra(e.target.value); setSayfa(0); }} className="sm:ml-auto sm:!w-52" />
      </div>

      {secili.not && <p className="py-3 text-soluk">{secili.not}</p>}
      {gorunen.length === 0 && <p className="text-soluk">Böyle bir kural bulamadım.</p>}

      {gruplar.map((grup) => (
        <section key={grup} className="mb-5">
          {grup && <h2 className="mb-1.5 font-semibold">{grup}</h2>}
          <ul className="cerceve divide-y divide-acik-kenar bg-panel">
            {sayfadaki.filter((s) => s.grup === grup).map((s) => (
              <li key={s.anahtar}>
                <details className="group" onToggle={(e) => { const acik = e.currentTarget.open; setAcilan((a) => (acik ? { ...a, [s.anahtar]: true } : a)); }}>
                  <summary className="flex list-none items-center gap-3 px-3 py-2.5 select-none hover:bg-yuz">
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{s.ad}</span>
                      {s.ozet && <span className="block text-soluk">{s.ozet}</span>}
                    </span>
                    {s.sag && <span className="hidden whitespace-nowrap text-xs text-soluk sm:block">{s.sag}</span>}
                    <span className="tiklanir inline-flex min-h-8 w-16 shrink-0 items-center justify-center">
                      <span className="group-open:hidden">Aç</span>
                      <span className="hidden group-open:inline">Kapat</span>
                    </span>
                  </summary>
                  <div className="space-y-3 border-t border-acik-kenar px-3 py-3">
                    {acilan[s.anahtar] && s.detay}
                    <OnayDurumu anahtar={s.anahtar} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Sayfalama no={no} sayisi={sayfaSayisi} git={git} />
    </main>
  );
}

/** Onaylanan kural listede ayrışsın; hepsi taslakken sekme altındaki tek not yeterli. */
function OnayDurumu({ anahtar }: { anahtar: string }) {
  const k = bilgiTabani.sutKurallari.find((x) => x.id === anahtar);
  return k?.durum === "onayli" ? <DurumRozeti durum="onayli" onayliDaGoster /> : null;
}
