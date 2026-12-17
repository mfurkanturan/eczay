import { useEffect, useState } from "react";
import { bilgiTabani, bilgiTabaniUyari } from "../../../kb";
import { Kontrol } from "./sayfalar/Kontrol";
import { Kurallar } from "./sayfalar/Kurallar";
import { Hakkinda } from "./sayfalar/Hakkinda";
import { Rozet, cn } from "./ui/bilesenler";

// Sayfalar adres çubuğundaki # ile seçilir: statik sitede sunucu yönlendirmesi gerekmez.
const SAYFALAR = [
  { id: "kontrol", ad: "Reçete kontrolü" },
  { id: "kurallar", ad: "Kurallar" },
  { id: "hakkinda", ad: "Hakkında" },
] as const;
type SayfaId = (typeof SAYFALAR)[number]["id"];

const adrestenSayfa = (): SayfaId =>
  SAYFALAR.find((s) => `#${s.id}` === window.location.hash)?.id ?? "kontrol";

export function App() {
  const [sayfa, setSayfa] = useState<SayfaId>(adrestenSayfa);

  useEffect(() => {
    const degisti = () => {
      setSayfa(adrestenSayfa());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", degisti);
    return () => window.removeEventListener("hashchange", degisti);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-acik-kenar bg-panel print:hidden">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-x-7 px-4 sm:px-6">
          <a href="#kontrol" className="flex min-h-14 items-center gap-2.5" aria-label="eczay, reçete kontrolü">
            <span aria-hidden className="grid size-[26px] place-items-center rounded-md bg-eczane text-[15px] font-bold text-white">E</span>
            <span className="text-base font-bold">eczay</span>
          </a>
          <nav aria-label="Ana menü" className="flex gap-6 overflow-x-auto">
            {SAYFALAR.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                aria-current={sayfa === s.id ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-14 items-center whitespace-nowrap border-b-2 font-medium",
                  sayfa === s.id ? "border-marka font-semibold text-yazi" : "border-transparent text-soluk hover:text-yazi",
                )}
              >
                {s.ad}
              </a>
            ))}
          </nav>
          <span className="ml-auto hidden py-3 sm:block"><Rozet tur="bilgi">Deneme sürümü · kurallar taslak</Rozet></span>
        </div>
      </header>

      {/* Kontrol ekranı gizlenir ama kaldırılmaz: başka sayfaya bakınca girilen vaka kaybolmaz. */}
      <div className="mx-auto w-full max-w-[1320px] flex-1">
        <div className={cn(sayfa !== "kontrol" && "hidden")}>
          <Kontrol />
        </div>
        {sayfa === "kurallar" && <Kurallar />}
        {sayfa === "hakkinda" && <Hakkinda />}
      </div>

      <footer className="mx-auto w-full max-w-[1320px] px-4 py-4 text-xs text-soluk sm:px-6" title={bilgiTabaniUyari}>
        Deneme sürümü: kurallar eczacı onayından geçmedi, son karar eczacınındır. Girilen bilgiler bu cihazdan çıkmaz. Kural sürümü: {bilgiTabani.surum}.
      </footer>
    </div>
  );
}
