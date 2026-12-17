// Sade iş programı bileşenleri: yerel HTML öğeleri + tema.css. Ek arayüz kütüphanesi gerekmez.
import type { ComponentProps, ReactNode } from "react";

export const cn = (...a: Array<string | false | null | undefined>) => a.filter(Boolean).join(" ");

export const Dugme = ({ className, birincil, ...p }: ComponentProps<"button"> & { birincil?: boolean }) => (
  <button
    type="button"
    className={cn(
      "tiklanir min-h-8 px-3 disabled:cursor-default disabled:opacity-50",
      birincil && "!border-vurgu !bg-vurgu text-white",
      className,
    )}
    {...p}
  />
);

export const alanSinifi = "cerceve min-h-8 w-full bg-alan px-2 text-base sm:text-sm";
export const Girdi = ({ className, ...p }: ComponentProps<"input">) => <input className={cn(alanSinifi, className)} {...p} />;
export const Liste = ({ className, ...p }: ComponentProps<"select">) => <select className={cn(alanSinifi, className)} {...p} />;

/** Bölüm: başlık satırı + içerik. */
export const Grup = ({ baslik, children, className }: { baslik: ReactNode; children: ReactNode; className?: string }) => (
  <section className={cn("cerceve min-w-0 bg-panel", className)}>
    <h2 className="border-b border-acik-kenar px-3 py-2 font-semibold">{baslik}</h2>
    <div className="p-3">{children}</div>
  </section>
);

/** Etiket + alan. */
export const Alan = ({ id, etiket, children, className }: { id: string; etiket: ReactNode; children: ReactNode; className?: string }) => (
  <div className={className}>
    <label htmlFor={id} className="mb-0.5 block">{etiket}</label>
    {children}
  </div>
);

export const hucre = "border-b border-acik-kenar px-2.5 py-1.5 align-top";
export const basHucre = "border-b border-acik-kenar bg-yuz px-2.5 py-1.5 text-left text-xs font-semibold text-soluk";

/** Açılır bölüm: başlığı düğme görünümünde, açık/kapalı durumu okla belli. */
export const Acilir = ({ baslik, children }: { baslik: string; children: ReactNode }) => (
  <details className="group/acilir">
    <summary className="tiklanir inline-flex min-h-8 list-none items-center gap-2 px-3 select-none">
      {baslik}
      <span className="text-soluk group-open/acilir:rotate-180" aria-hidden>▾</span>
    </summary>
    <div className="space-y-2 pt-2">{children}</div>
  </details>
);

/** Sekme grubu: bitişik düğmeler, seçili olan dolu. */
export const Sekmeler = ({ etiket, secenekler, secili, sec }: {
  etiket: string;
  secenekler: ReadonlyArray<readonly [string, ReactNode]>;
  secili: string;
  sec: (id: string) => void;
}) => (
  <div role="tablist" aria-label={etiket} className="inline-flex flex-wrap">
    {secenekler.map(([id, ad]) => (
      <button
        key={id}
        type="button"
        role="tab"
        aria-selected={secili === id}
        onClick={() => sec(id)}
        className={cn(
          "tiklanir min-h-8 !rounded-none px-3 first:!rounded-l-md last:!rounded-r-md [&:not(:first-child)]:-ml-px",
          secili === id && "relative !border-vurgu !bg-vurgu text-white",
        )}
      >
        {ad}
      </button>
    ))}
  </div>
);
