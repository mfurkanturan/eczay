import { CircleAlert, Info, OctagonX, ChevronRight, ClipboardPaste, PenLine } from "lucide-react";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { BULGULAR, KONTROLLER, ORNEK_YAPISTIR, SEVIYE_ETIKET, sayac, type Seviye } from "../ortak/veri";
import "./tema.css";
import {
  Dugme, Etiket, Girdi, Kart, Katlanir, KatlanirIcerik, KatlanirTetik, OnayKutusu, Rozet, Secim,
  Sekme, SekmeIcerik, SekmeListe, Sekmeler,
} from "./ui/bilesenler";

const IKON: Record<Seviye, typeof OctagonX> = { engelleyici: OctagonX, dikkat: CircleAlert, bilgi: Info };
const CIZGI: Record<Seviye, string> = { engelleyici: "border-l-red-600", dikkat: "border-l-amber-400", bilgi: "border-l-sky-600" };

function Uygulama() {
  const [tur, setTur] = useState<string>();
  const [isaret, setIsaret] = useState<boolean[]>(KONTROLLER.map(() => false));
  return (
    <div className="mx-auto grid max-w-6xl gap-6 p-4 lg:grid-cols-[1fr_440px]">
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Reçete Kontrol <span className="text-sm font-normal text-muted-foreground">· shadcn/ui</span></h1>
        <Kart className="space-y-4">
          <Sekmeler defaultValue="yapistir">
            <SekmeListe aria-label="Giriş yöntemi">
              <Sekme value="yapistir"><ClipboardPaste className="mr-1 inline size-4" />Yapıştır</Sekme>
              <Sekme value="elle"><PenLine className="mr-1 inline size-4" />Elle gir</Sekme>
            </SekmeListe>
            <SekmeIcerik value="yapistir" className="mt-3 space-y-2">
              <Etiket htmlFor="yap">Reçete ekranından kopyalanan metin</Etiket>
              <textarea id="yap" defaultValue={ORNEK_YAPISTIR} rows={4} className="w-full rounded-md border border-border p-3 font-mono text-sm" />
              <Dugme>Ayrıştır ve ekle</Dugme>
            </SekmeIcerik>
            <SekmeIcerik value="elle" className="mt-3 grid grid-cols-[1fr_6rem] gap-2">
              <Girdi aria-label="İlaç adı veya barkod" placeholder="ör. sitagliptin" />
              <Girdi aria-label="Doz" placeholder="1x1" />
            </SekmeIcerik>
          </Sekmeler>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Etiket htmlFor="tur">Rapor türü</Etiket>
              <Secim id="tur" deger={tur} degistir={setTur} yer="Seçin…" secenekler={[["uzman", "Uzman hekim raporu"], ["heyet", "Sağlık kurulu (heyet) raporu"]]} />
            </div>
            <div className="space-y-1.5">
              <Etiket htmlFor="brans">Raporu düzenleyen branş</Etiket>
              <Girdi id="brans" defaultValue="Dermatoloji" />
            </div>
          </div>
        </Kart>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start" aria-label="Sonuç">
        <Kart className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto text-lg font-semibold">Sonuç</h2>
            <Rozet tur="engelleyici">{sayac("engelleyici")} engelleyici</Rozet>
            <Rozet tur="dikkat">{sayac("dikkat")} dikkat</Rozet>
            <Rozet tur="bilgi">{sayac("bilgi")} bilgi</Rozet>
          </div>
          <ul className="space-y-3">
            {BULGULAR.map((b) => {
              const I = IKON[b.seviye];
              return (
                <li key={b.id} className={`rounded-lg border border-border border-l-4 ${CIZGI[b.seviye]} p-3`}>
                  <div className="flex items-start gap-2">
                    <I className="mt-0.5 size-5 shrink-0" aria-label={SEVIYE_ETIKET[b.seviye]} />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">{b.ilac}</p>
                      <p className="text-sm">{b.mesaj}</p>
                      <p className="text-sm text-muted-foreground">→ {b.oneri}</p>
                      {b.taslak && <Rozet tur="taslak">TASLAK — ONAYSIZ</Rozet>}
                      <Katlanir>
                        <KatlanirTetik className="group flex min-h-8 items-center gap-1 text-sm font-medium text-primary">
                          <ChevronRight className="size-4 transition-transform group-data-[state=open]:rotate-90" />Neden?
                        </KatlanirTetik>
                        <KatlanirIcerik className="space-y-1 pt-1 text-sm">
                          <p className="font-medium">{b.kuralAd}</p>
                          <p className="text-muted-foreground">{b.kaynak} · <code>{b.id}</code></p>
                          {b.alinti && <blockquote className="border-l-2 border-border pl-3 leading-relaxed">{b.alinti}</blockquote>}
                        </KatlanirIcerik>
                      </Katlanir>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="space-y-2">
            <h3 className="font-semibold">Elle kontrol <span className="text-sm text-muted-foreground">{isaret.filter(Boolean).length}/{KONTROLLER.length}</span></h3>
            {KONTROLLER.map((k, i) => (
              <div key={k} className="flex items-start gap-3">
                <OnayKutusu id={`k${i}`} checked={isaret[i]} onCheckedChange={(v) => setIsaret((a) => a.map((x, j) => (j === i ? v === true : x)))} />
                <Etiket htmlFor={`k${i}`} className="font-normal leading-snug">{k}</Etiket>
              </div>
            ))}
          </div>
        </Kart>
      </aside>
    </div>
  );
}

createRoot(document.getElementById("kok")!).render(<Uygulama />);
