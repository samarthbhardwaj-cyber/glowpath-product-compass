import { cn } from "@/lib/utils";

/*
 * Original product illustrations (not Be Bodywise photos or brand assets).
 * One simple shape per product type, labelled with the product's strength.
 */
type Kind = "rollon" | "gummy" | "shampoo" | "dropper" | "pump";

const ART: Record<string, { kind: Kind; label: string; desc: string }> = {
  hairSerum: { kind: "rollon", label: "23%", desc: "a slim roll-on bottle" },
  biotin: { kind: "gummy", label: "Biotin", desc: "a jar of gummies" },
  postGummies: { kind: "gummy", label: "Hair", desc: "a jar of gummies" },
  frizzSerum: { kind: "dropper", label: "Frizz", desc: "a dropper bottle" },
  keto: { kind: "shampoo", label: "1%", desc: "a shampoo bottle" },
  zpto: { kind: "shampoo", label: "1%", desc: "a shampoo bottle" },
  salicylic: { kind: "pump", label: "1%", desc: "a body wash pump bottle" },
  ceramide: { kind: "pump", label: "1%", desc: "a body wash pump bottle" },
  ua4flora: { kind: "rollon", label: "4%", desc: "a roll-on bottle" },
  ua4free: { kind: "rollon", label: "4%", desc: "a roll-on bottle" },
  ua6: { kind: "rollon", label: "6%", desc: "a roll-on bottle" },
  urea20: { kind: "rollon", label: "20%", desc: "a foot roll-on bottle" },
  urea30: { kind: "rollon", label: "30%", desc: "a foot roll-on bottle" },
  magnesium: { kind: "gummy", label: "Mg", desc: "a jar of gummies" },
};

const STROKE = { strokeWidth: 2.5, strokeLinejoin: "round" as const };

function Shape({ kind }: { kind: Kind }) {
  switch (kind) {
    case "rollon":
      return (<>
        <circle cx="60" cy="26" r="11" className="fill-muted stroke-foreground" {...STROKE} />
        <rect x="49" y="35" width="22" height="10" rx="2" className="fill-foreground" />
        <rect x="38" y="45" width="44" height="82" rx="12" className="fill-card stroke-foreground" {...STROKE} />
      </>);
    case "gummy":
      return (<>
        <rect x="30" y="28" width="60" height="18" rx="5" className="fill-foreground" />
        <rect x="26" y="46" width="68" height="81" rx="16" className="fill-card stroke-foreground" {...STROKE} />
        <circle cx="44" cy="58" r="5" className="fill-muted-foreground" />
        <circle cx="60" cy="56" r="5" className="fill-muted-foreground" />
        <circle cx="76" cy="58" r="5" className="fill-muted-foreground" />
      </>);
    case "shampoo":
      return (<>
        <rect x="47" y="16" width="26" height="20" rx="5" className="fill-foreground" />
        <path d="M44 36 h32 l6 10 h-44 z" className="fill-muted stroke-foreground" {...STROKE} />
        <rect x="32" y="46" width="56" height="81" rx="14" className="fill-card stroke-foreground" {...STROKE} />
      </>);
    case "dropper":
      return (<>
        <rect x="52" y="12" width="16" height="22" rx="8" className="fill-foreground" />
        <rect x="47" y="34" width="26" height="12" rx="3" className="fill-muted stroke-foreground" {...STROKE} />
        <rect x="38" y="46" width="44" height="81" rx="9" className="fill-card stroke-foreground" {...STROKE} />
      </>);
    case "pump":
      return (<>
        <path d="M58 22 h28 a4 4 0 0 1 0 8 h-28 z" className="fill-foreground" />
        <rect x="56" y="22" width="9" height="18" className="fill-foreground" />
        <rect x="46" y="40" width="29" height="10" rx="3" className="fill-muted stroke-foreground" {...STROKE} />
        <rect x="31" y="50" width="58" height="77" rx="14" className="fill-card stroke-foreground" {...STROKE} />
      </>);
  }
}

export function ProductArt({ productId, size = "lg", className }: { productId: string; size?: "sm" | "lg" | "shelf"; className?: string }) {
  const a = ART[productId];
  if (!a) return null;
  const band = a.kind === "gummy" ? { x: 26, w: 68, y: 76 } : a.kind === "shampoo" || a.kind === "pump" ? { x: 32, w: 56, y: 78 } : { x: 38, w: 44, y: 78 };
  const long = a.label.length > 4;
  const box = size === "lg" ? "relative h-48 rounded-[24px] bg-secondary" : size === "shelf" ? "w-full" : "size-16 shrink-0 rounded-2xl bg-secondary";
  return (
    <div className={cn("grid place-items-center overflow-hidden", box, className)}>
      <svg viewBox="0 0 120 140" className={size === "lg" ? "h-40" : size === "shelf" ? "h-auto w-full" : "h-14"} role="img" aria-label={`Illustration of ${a.desc}`}>
        <ellipse cx="60" cy="130" rx="40" ry="5" className="fill-foreground/10" />
        <Shape kind={a.kind} />
        <rect x={band.x} y={band.y} width={band.w} height="26" className="fill-highlight" />
        <text x="60" y={band.y + 18} textAnchor="middle" className={cn("fill-highlight-foreground font-bold", long ? "text-[11px]" : "text-[14px]")}>{a.label}</text>
      </svg>
      {size === "lg" && <span className="absolute right-3 bottom-2 text-[10px] font-semibold text-muted-foreground">Illustration</span>}
    </div>
  );
}
