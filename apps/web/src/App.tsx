import { ListeCubugu } from "./sayfalar/ListeCubugu";
import { useEffect, useState } from "react";
import { bilgiTabani, bilgiTabaniUyari } from "../../../kb";
import { Kontrol } from "./sayfalar/Kontrol";
import { Kurallar } from "./sayfalar/Kurallar";
import { Hakkinda } from "./sayfalar/Hakkinda";
import { cn } from "./ui/bilesenler";

// Sayfalar adres çubuğundaki # ile seçilir: statik sitede sunucu yönlendirmesi gerekmez.
const SAYFALAR = [
  { id: "kontrol", ad: "Reçeteye bak" },
  { id: "kurallar", ad: "Kurallar" },
  { id: "hakkinda", ad: "Bu nedir?" },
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
        <header className="bg-marka text-white print:hidden">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-6 px-4">
            <h1 className="flex items-center gap-3 py-3">
              <span aria-hidden className="grid size-10 place-items-center rounded-lg bg-eczane text-2xl font-bold">E</span>
              <span className="leading-tight">
                <span className="block text-xl font-bold tracking-tight">eczay</span>
                <span className="block text-xs text-white/75">Reçete kontrolü · deneme sürümü</span>
              </span>
            </h1>
            <nav aria-label="Sayfalar" className="ml-auto flex flex-wrap gap-2 py-2">
              {SAYFALAR.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  aria-current={sayfa === s.id ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-10 items-center rounded-lg border border-white/35 px-4 font-medium hover:bg-white/10",
                    sayfa === s.id && "!border-white !bg-white text-marka",
                  )}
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
          Bu bir deneme. Gerçek reçetede buna güvenme, son karar eczacının. Yazdıkların bu cihazdan çıkmaz. Kural sürümü: {bilgiTabani.surum}.
        </footer>
    </div>
  );
}
