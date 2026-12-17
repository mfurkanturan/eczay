// React Aria Components: davranış + erişilebilirlik Adobe'dan, görünüm Tailwind ile bizden.
import "../shadcn/tema.css";
import { Check, ChevronDown, ChevronRight, CircleAlert, ClipboardPaste, Info, OctagonX, PenLine } from "lucide-react";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button, Checkbox, Disclosure, DisclosurePanel, Heading, Input, Label, ListBox, ListBoxItem, Popover, Select,
  SelectValue, Tab, TabList, TabPanel, Tabs, TextArea, TextField,
} from "react-aria-components";
import { BULGULAR, KONTROLLER, ORNEK_YAPISTIR, SEVIYE_ETIKET, sayac, type Seviye } from "../ortak/veri";

const IKON: Record<Seviye, typeof OctagonX> = { engelleyici: OctagonX, dikkat: CircleAlert, bilgi: Info };
const CIZGI: Record<Seviye, string> = { engelleyici: "border-l-red-600", dikkat: "border-l-amber-400", bilgi: "border-l-sky-600" };
const ROZET: Record<Seviye, string> = { engelleyici: "bg-red-600 text-white", dikkat: "bg-amber-400 text-amber-950", bilgi: "bg-sky-600 text-white" };
const odak = "outline-none data-[focus-visible]:outline-2 data-[focus-visible]:outline-ring";
const girdi = `min-h-10 w-full rounded-md border border-border bg-background px-3 text-sm ${odak}`;

function Uygulama() {
  const [isaret, setIsaret] = useState<boolean[]>(KONTROLLER.map(() => false));
  return (
    <div className="mx-auto grid max-w-6xl gap-6 p-4 lg:grid-cols-[1fr_440px]">
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Reçete Kontrol <span className="text-sm font-normal text-muted-foreground">· React Aria</span></h1>
        <section className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm">
          <Tabs defaultSelectedKey="yapistir">
            <TabList aria-label="Giriş yöntemi" className="inline-flex rounded-lg bg-muted p-1">
              {[["yapistir", ClipboardPaste, "Yapıştır"], ["elle", PenLine, "Elle gir"]].map(([id, I, ad]) => {
                const Ik = I as typeof PenLine;
                return (
                  <Tab key={id as string} id={id as string} className={`flex min-h-9 cursor-pointer items-center gap-1 rounded-md px-4 text-sm font-medium data-[selected]:bg-background data-[selected]:shadow-sm ${odak}`}>
                    <Ik className="size-4" />{ad as string}
                  </Tab>
                );
              })}
            </TabList>
            <TabPanel id="yapistir" className="mt-3 space-y-2">
              <TextField defaultValue={ORNEK_YAPISTIR} className="space-y-1.5">
                <Label className="text-sm font-medium">Reçete ekranından kopyalanan metin</Label>
                <TextArea rows={4} className={`w-full rounded-md border border-border p-3 font-mono text-sm ${odak}`} />
              </TextField>
              <Button className={`min-h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground data-[hovered]:bg-primary/90 ${odak}`}>Ayrıştır ve ekle</Button>
            </TabPanel>
            <TabPanel id="elle" className="mt-3 grid grid-cols-[1fr_6rem] gap-2">
              <TextField aria-label="İlaç adı veya barkod"><Input placeholder="ör. sitagliptin" className={girdi} /></TextField>
              <TextField aria-label="Doz"><Input placeholder="1x1" className={girdi} /></TextField>
            </TabPanel>
          </Tabs>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select placeholder="Seçin…" className="space-y-1.5">
              <Label className="text-sm font-medium">Rapor türü</Label>
              <Button className={`flex min-h-10 w-full items-center justify-between rounded-md border border-border bg-background px-3 text-sm ${odak}`}>
                <SelectValue /><ChevronDown className="size-4 opacity-60" />
              </Button>
              <Popover className="min-w-[var(--trigger-width)] rounded-md border border-border bg-popover p-1 shadow-md">
                <ListBox>
                  <ListBoxItem id="uzman" className="flex min-h-10 cursor-pointer items-center rounded px-3 text-sm outline-none data-[focused]:bg-muted">Uzman hekim raporu</ListBoxItem>
                  <ListBoxItem id="heyet" className="flex min-h-10 cursor-pointer items-center rounded px-3 text-sm outline-none data-[focused]:bg-muted">Sağlık kurulu (heyet) raporu</ListBoxItem>
                </ListBox>
              </Popover>
            </Select>
            <TextField defaultValue="Dermatoloji" className="space-y-1.5">
              <Label className="text-sm font-medium">Raporu düzenleyen branş</Label>
              <Input className={girdi} />
            </TextField>
          </div>
        </section>
      </div>

      <aside className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm lg:sticky lg:top-4 lg:self-start" aria-label="Sonuç">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-lg font-semibold">Sonuç</h2>
          {(["engelleyici", "dikkat", "bilgi"] as Seviye[]).map((s) => (
            <span key={s} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROZET[s]}`}>{sayac(s)} {s}</span>
          ))}
        </div>
        <ul className="space-y-3">
          {BULGULAR.map((b) => {
            const I = IKON[b.seviye];
            return (
              <li key={b.id} className={`flex items-start gap-2 rounded-lg border border-border border-l-4 ${CIZGI[b.seviye]} p-3`}>
                <I className="mt-0.5 size-5 shrink-0" aria-label={SEVIYE_ETIKET[b.seviye]} />
                <div className="space-y-1 text-sm">
                  <p className="font-semibold">{b.ilac}</p>
                  <p>{b.mesaj}</p>
                  <p className="text-muted-foreground">→ {b.oneri}</p>
                  {b.taslak && <span className="inline-block rounded-full border border-orange-600 px-2.5 py-0.5 text-xs font-semibold text-orange-700">TASLAK — ONAYSIZ</span>}
                  <Disclosure>
                    <Heading>
                      <Button slot="trigger" className={`group flex min-h-8 items-center gap-1 font-medium text-primary ${odak}`}>
                        <ChevronRight className="size-4 transition-transform group-data-[expanded]:rotate-90" />Neden?
                      </Button>
                    </Heading>
                    <DisclosurePanel className="space-y-1 pt-1">
                      <p className="font-medium">{b.kuralAd}</p>
                      <p className="text-muted-foreground">{b.kaynak} · <code>{b.id}</code></p>
                      {b.alinti && <blockquote className="border-l-2 border-border pl-3 leading-relaxed">{b.alinti}</blockquote>}
                    </DisclosurePanel>
                  </Disclosure>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="space-y-2">
          <h3 className="font-semibold">Elle kontrol <span className="text-sm text-muted-foreground">{isaret.filter(Boolean).length}/{KONTROLLER.length}</span></h3>
          {KONTROLLER.map((k, i) => (
            <Checkbox key={k} isSelected={isaret[i]} onChange={(v) => setIsaret((a) => a.map((x, j) => (j === i ? v : x)))} className="group flex cursor-pointer items-start gap-3 text-sm leading-snug">
              <div className="grid size-6 shrink-0 place-items-center rounded border-2 border-primary group-data-[selected]:bg-primary group-data-[selected]:text-primary-foreground group-data-[focus-visible]:outline-2 group-data-[focus-visible]:outline-ring">
                <Check className="hidden size-4 group-data-[selected]:block" />
              </div>
              {k}
            </Checkbox>
          ))}
        </div>
      </aside>
    </div>
  );
}

createRoot(document.getElementById("kok")!).render(<Uygulama />);
