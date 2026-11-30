/** Soft Be Bodywise-blue light drifting behind the page. Purely decorative. */
export function Ambient() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="ambient-blob ambient-a" />
      <div className="ambient-blob ambient-b" />
      <div className="ambient-blob ambient-c" />
    </div>
  );
}

/** Small compass beside the logo; its needle swings a little with every screen change. */
export function LogoCompass({ turn }: { turn: number }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" className="fill-card stroke-foreground" strokeWidth="1.8" />
      <g style={{ transform: `rotate(${turn}deg)`, transformOrigin: "12px 12px", transition: "transform 700ms cubic-bezier(0.34, 1.4, 0.5, 1)" }}>
        <path d="M10.4 12 L12 4.2 L13.6 12 Z" className="fill-highlight" />
        <path d="M10.6 12 L12 18.8 L13.4 12 Z" className="fill-foreground" />
      </g>
      <circle cx="12" cy="12" r="1.6" className="fill-foreground" />
    </svg>
  );
}

type BottleKind = "rollon" | "shampoo" | "pump" | "gummy";

/** A bottle that fills with blue as you answer the quiz. `progress` is 0 to 1. */
export function QuizBottle({ kind, progress }: { kind: BottleKind; progress: number }) {
  const body = kind === "gummy" ? { x: 10, y: 22, w: 44, h: 52, r: 11 } : kind === "rollon" ? { x: 16, y: 24, w: 32, h: 50, r: 9 } : { x: 13, y: 24, w: 38, h: 50, r: 10 };
  const level = body.y + body.h - body.h * Math.max(0, Math.min(1, progress));
  const id = `bottle-${kind}`;
  return (
    <svg viewBox="0 0 64 80" className="h-16 w-12 shrink-0 min-[380px]:h-20 min-[380px]:w-16" role="img" aria-label={`Quiz progress: ${Math.round(progress * 100)}%`}>
      <defs><clipPath id={id}><rect x={body.x} y={body.y} width={body.w} height={body.h} rx={body.r} /></clipPath></defs>
      {kind === "rollon" && <><circle cx="32" cy="10" r="7" className="fill-muted stroke-foreground" strokeWidth="2" /><rect x="25" y="16" width="14" height="8" rx="2" className="fill-foreground" /></>}
      {kind === "shampoo" && <><rect x="25" y="6" width="14" height="10" rx="3" className="fill-foreground" /><path d="M22 16 h20 l4 8 h-28 z" className="fill-muted stroke-foreground" strokeWidth="2" strokeLinejoin="round" /></>}
      {kind === "pump" && <><path d="M30 8 h18 a3 3 0 0 1 0 6 h-18 z" className="fill-foreground" /><rect x="28" y="8" width="6" height="10" className="fill-foreground" /><rect x="22" y="17" width="20" height="7" rx="2" className="fill-muted stroke-foreground" strokeWidth="2" /></>}
      {kind === "gummy" && <rect x="12" y="10" width="40" height="12" rx="3" className="fill-foreground" />}
      <rect x={body.x} y={body.y} width={body.w} height={body.h} rx={body.r} className="fill-card" />
      <g clipPath={`url(#${id})`}>
        <g style={{ transform: `translateY(${level}px)`, transition: "transform 900ms cubic-bezier(0.22, 0.7, 0.2, 1)" }}>
          <path className="liquid-wave fill-highlight" d="M-64 3 q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V100 H-64 Z" />
        </g>
      </g>
      <rect x={body.x} y={body.y} width={body.w} height={body.h} rx={body.r} className="fill-none stroke-foreground" strokeWidth="2.5" />
    </svg>
  );
}
