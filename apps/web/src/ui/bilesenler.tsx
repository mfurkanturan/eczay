// Sade iş programı bileşenleri: yerel HTML öğeleri + tema.css. Ek arayüz kütüphanesi gerekmez.
import type { ComponentProps, ReactNode } from "react";

export const cn = (...a: Array<string | false | null | undefined>) => a.filter(Boolean).join(" ");

export const Dugme = ({ className, birincil, ...p }: ComponentProps<"button"> & { birincil?: boolean }) => (
  <button
    type="button"
    className={cn(
      "tiklanir inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap px-3.5 disabled:cursor-default disabled:opacity-50",
      birincil && "!border-vurgu !bg-vurgu font-semibold text-white hover:!bg-[#0a3d32]",
      className,
    )}
    {...p}
  />
);

export const alanSinifi = "min-h-9 w-full rounded-md border border-kenar bg-alan px-3 text-base sm:text-sm";
export const Girdi = ({ className, ...p }: ComponentProps<"input">) => <input className={cn(alanSinifi, className)} {...p} />;
export const Liste = ({ className, ...p }: ComponentProps<"select">) => <select className={cn(alanSinifi, className)} {...p} />;

/**
 * Ortak düzen: her sayfa bununla başlar. Solda başlık ve tek satır açıklama, sağda sayfa eylemleri (alta hizalı).
 * İçerik sütunları bunun altında, aynı hizadan başlar.
 */
export const SayfaBasligi = ({ baslik, aciklama, eylem, className }: { baslik: ReactNode; aciklama: ReactNode; eylem?: ReactNode; className?: string }) => (
  <div className={cn("flex flex-wrap items-end gap-x-6 gap-y-3", className)}>
    <div className="min-w-0 flex-[1_1_26rem]">
      <h1 className="text-[22px] font-bold leading-tight">{baslik}</h1>
      <p className="pt-1 text-soluk">{aciklama}</p>
    </div>
    {eylem && <div className="flex flex-wrap gap-2">{eylem}</div>}
  </div>
);

/** Ortak düzen: sayfa gövdesi. Kenar 24 px, başlık ile içerik arası 20 px. */
export const sayfaSinifi = "flex flex-col gap-5 px-4 py-6 sm:px-6";

/** Kart: başlık satırı (isteğe bağlı numara, rozet, sağda not) ve içerik. */
export const Grup = ({ baslik, no, rozet, sag, children, className, govde = "p-4" }: {
  baslik: ReactNode; no?: number; rozet?: ReactNode; sag?: ReactNode; children: ReactNode; className?: string; govde?: string;
}) => (
  <section className={cn("cerceve min-w-0 bg-panel", className)}>
    <div className="flex flex-wrap items-center gap-2.5 border-b border-acik-kenar px-4 py-3">
      {no && <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-marka text-xs font-bold text-white">{no}</span>}
      {rozet}
      <h2 className="text-[15px] font-semibold">{baslik}</h2>
      {sag && <span className="ml-auto text-[13px] text-soluk">{sag}</span>}
    </div>
    <div className={govde}>{children}</div>
  </section>
);

/** Etiket + alan. */
export const Alan = ({ id, etiket, ipucu, children, className }: { id: string; etiket: ReactNode; ipucu?: ReactNode; children: ReactNode; className?: string }) => (
  <div className={cn("flex flex-col gap-1.5", className)}>
    <label htmlFor={id} className="text-[13px] font-medium">{etiket}</label>
    {children}
    {ipucu && <span className="text-xs text-soluk">{ipucu}</span>}
  </div>
);

export type RozetTuru = "engel" | "kontrol" | "bilgi" | "tamam";
const ROZET: Record<RozetTuru, string> = {
  engel: "bg-engel-zemin text-engel border-engel-kenar",
  kontrol: "bg-dikkat-zemin text-dikkat border-dikkat-kenar",
  bilgi: "bg-bilgi-zemin text-bilgi border-kenar",
  tamam: "bg-tamam-zemin text-tamam border-[#b7ddd1]",
};
/** Durum etiketi: her ekranda aynı adlar ve renkler. */
export const Rozet = ({ tur, children }: { tur: RozetTuru; children: ReactNode }) => (
  <span className={cn("inline-flex h-[22px] items-center whitespace-nowrap rounded-full border px-2 text-xs font-semibold", ROZET[tur])}>{children}</span>
);

export const hucre = "border-b border-acik-kenar px-4 py-3 align-top";
export const basHucre = "border-b border-acik-kenar px-4 py-2.5 text-left text-xs font-semibold text-soluk";

/** Açılır bölüm: bağlantı görünümünde, açık/kapalı durumu okla belli. */
export const Acilir = ({ baslik, children }: { baslik: string; children: ReactNode }) => (
  <details className="group/acilir">
    <summary className="inline-flex list-none items-center gap-1.5 py-1 text-[13px] font-medium text-vurgu select-none">
      <span className="underline">{baslik}</span>
      <span className="group-open/acilir:rotate-180" aria-hidden>▾</span>
    </summary>
    <div className="space-y-2 pt-2">{children}</div>
  </details>
);

/** Sekmeler: alt çizgili, seçili olan koyu. */
export const Sekmeler = ({ etiket, secenekler, secili, sec }: {
  etiket: string;
  secenekler: ReadonlyArray<readonly [string, ReactNode]>;
  secili: string;
  sec: (id: string) => void;
}) => (
  <div role="tablist" aria-label={etiket} className="flex flex-wrap gap-x-6 border-b border-acik-kenar">
    {secenekler.map(([id, ad]) => (
      <button
        key={id}
        type="button"
        role="tab"
        aria-selected={secili === id}
        onClick={() => sec(id)}
        className={cn(
          "-mb-px min-h-10 border-b-2 font-semibold",
          secili === id ? "border-marka text-yazi" : "border-transparent text-soluk hover:text-yazi",
        )}
      >
        {ad}
      </button>
    ))}
  </div>
);

/** Uzun listelerde sayfa geçişi. Tek sayfaysa hiç görünmez. */
export const Sayfalama = ({ no, sayisi, git, ozet }: { no: number; sayisi: number; git: (n: number) => void; ozet?: ReactNode }) =>
  sayisi > 1 ? (
    <nav aria-label="Sayfalar arası geçiş" className="flex items-center justify-between gap-2 px-4 py-3 print:hidden">
      <span className="text-soluk">{ozet ?? `Sayfa ${no + 1} / ${sayisi}`}</span>
      <span className="flex gap-2">
        <Dugme disabled={no === 0} onClick={() => git(no - 1)}>Önceki</Dugme>
        <Dugme disabled={no === sayisi - 1} onClick={() => git(no + 1)}>Sonraki</Dugme>
      </span>
    </nav>
  ) : null;
