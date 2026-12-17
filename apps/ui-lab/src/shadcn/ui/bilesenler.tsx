// shadcn/ui yaklaşımı: bileşen kodu depoya kopyalanır (Radix + Tailwind + cva). Burada ihtiyaç kadarı.
import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { Check, ChevronDown } from "lucide-react";
import { Checkbox as CB, Collapsible as CL, Select as SL, Tabs as TB, Label as LB } from "radix-ui";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

export const cn = (...a: ClassValue[]) => twMerge(clsx(a));

const dugmeV = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium min-h-10 px-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      tur: {
        birincil: "bg-primary text-primary-foreground hover:bg-primary/90",
        ikincil: "border border-border bg-background hover:bg-muted",
        hayalet: "hover:bg-muted",
      },
    },
    defaultVariants: { tur: "birincil" },
  },
);
export const Dugme = ({ className, tur, ...p }: ComponentProps<"button"> & VariantProps<typeof dugmeV>) => (
  <button className={cn(dugmeV({ tur }), className)} {...p} />
);

const rozetV = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", {
  variants: {
    tur: {
      engelleyici: "bg-red-600 text-white",
      dikkat: "bg-amber-400 text-amber-950",
      bilgi: "bg-sky-600 text-white",
      taslak: "border border-orange-600 text-orange-700",
      notr: "bg-muted text-foreground",
    },
  },
});
export const Rozet = ({ className, tur, ...p }: ComponentProps<"span"> & VariantProps<typeof rozetV>) => (
  <span className={cn(rozetV({ tur }), className)} {...p} />
);

export const Kart = ({ className, ...p }: ComponentProps<"section">) => (
  <section className={cn("rounded-xl border border-border bg-card p-5 shadow-sm", className)} {...p} />
);

export const Etiket = ({ className, ...p }: ComponentProps<typeof LB.Root>) => (
  <LB.Root className={cn("text-sm font-medium", className)} {...p} />
);

export const Girdi = ({ className, ...p }: ComponentProps<"input">) => (
  <input className={cn("min-h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring", className)} {...p} />
);

export const OnayKutusu = ({ className, ...p }: ComponentProps<typeof CB.Root>) => (
  <CB.Root
    className={cn("grid size-6 shrink-0 place-items-center rounded border-2 border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring", className)}
    {...p}
  >
    <CB.Indicator><Check className="size-4" /></CB.Indicator>
  </CB.Root>
);

export function Secim({ id, deger, degistir, secenekler, yer }: { id: string; deger?: string; degistir: (v: string) => void; secenekler: [string, string][]; yer: string }) {
  return (
    <SL.Root value={deger} onValueChange={degistir}>
      <SL.Trigger id={id} className="flex min-h-10 w-full items-center justify-between rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring">
        <SL.Value placeholder={yer} />
        <SL.Icon><ChevronDown className="size-4 opacity-60" /></SL.Icon>
      </SL.Trigger>
      <SL.Portal>
        <SL.Content position="popper" sideOffset={4} className="z-50 min-w-[var(--radix-select-trigger-width)] rounded-md border border-border bg-popover p-1 shadow-md">
          <SL.Viewport>
            {secenekler.map(([v, e]) => (
              <SL.Item key={v} value={v} className="flex min-h-10 cursor-pointer items-center rounded px-3 text-sm outline-none data-[highlighted]:bg-muted">
                <SL.ItemText>{e}</SL.ItemText>
              </SL.Item>
            ))}
          </SL.Viewport>
        </SL.Content>
      </SL.Portal>
    </SL.Root>
  );
}

export const Sekmeler = TB.Root;
export const SekmeListe = ({ className, ...p }: ComponentProps<typeof TB.List>) => (
  <TB.List className={cn("inline-flex rounded-lg bg-muted p-1", className)} {...p} />
);
export const Sekme = ({ className, ...p }: ComponentProps<typeof TB.Trigger>) => (
  <TB.Trigger className={cn("min-h-9 rounded-md px-4 text-sm font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm focus-visible:outline-2 focus-visible:outline-ring", className)} {...p} />
);
export const SekmeIcerik = TB.Content;

export const Katlanir = CL.Root;
export const KatlanirTetik = CL.Trigger;
export const KatlanirIcerik = CL.Content;
