import { ListeCubugu } from "./sayfalar/ListeCubugu";
import { useEffect, useState } from "react";
import { bilgiTabani, bilgiTabaniUyari } from "../../../kb";
import { Kontrol } from "./sayfalar/Kontrol";
import { Kurallar } from "./sayfalar/Kurallar";
import { Hakkinda } from "./sayfalar/Hakkinda";
import { cn } from "./ui/bilesenler";

// Sayfalar adres çubuğundaki # ile seçilir: statik sitede sunucu yönlendirmesi gerekmez.
const SAYFALAR = [
  { id: "kontrol", ad: "Reçete Kontrol" },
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
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-stretch gap-x-6 px-3">
            <h1 className="flex items-center gap-2 py-2 text-base font-bold">
              eczay
              <span className="font-normal text-soluk">Reçete Kontrol</span>
              <span className="cerceve px-1.5 text-xs font-medium text-soluk">Demo</span>
            </h1>
            <nav aria-label="Sayfalar" className="flex flex-wrap items-center gap-2 py-2">
              {SAYFALAR.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  aria-current={sayfa === s.id ? "page" : undefined}
                  className={cn("tiklanir inline-flex min-h-8 items-center px-3", sayfa === s.id && "!border-vurgu !bg-vurgu text-white")}
                >
                  {s.ad}
                </a>
              ))}
            </nav>
          </div>
        </header>

        {/* Kontrol ekranı gizlenir ama kaldırılmaz: başka sayfaya bakınca girilen vaka kaybolmaz. */}
        <div className="mx-auto w-full max-w-[1360px] flex-1">
          <div className={cn(sayfa !== "kontrol" && "hidden")}>
            <ListeCubugu />
            <Kontrol />
          </div>
          {sayfa === "kurallar" && <Kurallar />}
          {sayfa === "hakkinda" && <Hakkinda />}
        </div>

        <footer className="mx-auto w-full max-w-[1360px] px-3 py-3 text-xs text-soluk" title={bilgiTabaniUyari}>
          Karar destek aracıdır; demo sürümü gerçek reçete kararında kullanılmaz. Bilgi tabanı: {bilgiTabani.surum}. Veri cihazdan çıkmaz.
        </footer>
    </div>
  );
}
