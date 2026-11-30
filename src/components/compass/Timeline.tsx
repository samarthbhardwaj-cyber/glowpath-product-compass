import type { Product } from "@/lib/compass-data";
import { cn } from "@/lib/utils";
import { SourceBadge } from "./ui";

export function Timeline({ product, week }: { product: Product; week?: number }) {
  return (
    <ol className="stagger relative space-y-4 border-l-2 border-border pl-6">
      {product.phases.map((ph) => {
        const here = week !== undefined && week >= ph.from && week <= ph.to;
        const done = week !== undefined && week > ph.to;
        return (
          <li key={ph.from} className="relative">
            <span className={cn("absolute -left-[33px] top-1 size-4 rounded-full border-2 border-background",
              here ? "animate-here bg-highlight ring-2 ring-foreground" : done ? "bg-success" : "bg-border")} />
            <div className={cn("rounded-2xl border p-4", here ? "border-highlight bg-accent" : "border-border bg-card")}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-muted-foreground">Week {ph.from}–{ph.to}</span>
                {here && <span className="rounded-full bg-highlight px-2 py-0.5 text-xs font-bold text-highlight-foreground">You are here</span>}
              </div>
              <h3 className="mt-1 text-lg font-bold">{ph.title}</h3>
              <p className="mt-1 text-muted-foreground">{ph.text}</p>
              <div className="mt-2"><SourceBadge source={ph.source} /></div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
