import { useEffect, useRef, useState, type ReactNode } from "react";

/*
 * Compass dial: a half-circle gauge with one segment per week and a needle that
 * swings to the current week. One rAF tween drives both the needle and the readout,
 * so they always agree. Reduced motion jumps straight to the target.
 */

const CX = 140, CY = 122, R = 100, W = 280, H = 136;

const point = (t: number, r = R) => {
  const a = Math.PI * (1 - t);
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)] as const;
};
const arc = (t0: number, t1: number, r = R) => {
  const [x0, y0] = point(t0, r);
  const [x1, y1] = point(t1, r);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

// ease-out with a small overshoot, like a needle settling
const settle = (x: number) => {
  const c1 = 1.25, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export function useTween(target: number, from: number, ms = 1200, delay = 200) {
  const [v, setV] = useState(from);
  const cur = useRef(from);
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { cur.current = target; setV(target); return; }
    const start = cur.current;
    let raf = 0, t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const x = Math.min(1, Math.max(0, (now - t0 - delay) / ms));
      const val = start + (target - start) * settle(x);
      cur.current = val; setV(val);
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Background tabs can pause animation frames; never leave the dial on a wrong week.
    const snap = window.setTimeout(() => { cancelAnimationFrame(raf); cur.current = target; setV(target); }, delay + ms + 150);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(snap); };
  }, [target, ms, delay]);
  return v;
}

export interface DialMark { week: number; label: string }

export function Dial({ total, week, from = 1, seg, marks = [], label, children }: {
  total: number;
  week: number;
  from?: number;
  /** Tailwind stroke class for a week's segment, given the week the needle is on now. */
  seg: (w: number, now: number) => string;
  marks?: DialMark[];
  label: string;
  children?: (now: number) => ReactNode;
}) {
  const v = useTween(week, from);
  const now = Math.min(total, Math.max(1, Math.round(v)));
  const t = Math.min(1.02, Math.max(-0.02, (v - 0.5) / total));
  const deg = (t - 0.5) * 180;
  const gap = Math.min(0.006, 0.18 / total);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label={label}>
        {/* faint outer ring, like the bezel of a compass */}
        <path d={arc(0, 1, R + 14)} className="fill-none stroke-border" strokeWidth={1} strokeDasharray="1 5" />
        {Array.from({ length: total }, (_, i) => {
          const w = i + 1;
          return (
            <path key={w} d={arc(i / total + gap, w / total - gap)} strokeWidth={18}
              className={`fill-none transition-[stroke] duration-300 ${seg(w, now)}`} />
          );
        })}
        {marks.map((m) => {
          const tm = (m.week - 1) / total;
          const [x0, y0] = point(tm, R - 13);
          const [x1, y1] = point(tm, R + 13);
          const [tx, ty] = point(tm, R + 22);
          const anchor = tx < CX - 20 ? "end" : tx > CX + 20 ? "start" : "middle";
          return (
            <g key={m.label}>
              <line x1={x0} y1={y0} x2={x1} y2={y1} className="stroke-foreground" strokeWidth={2} strokeLinecap="round" />
              <text x={tx} y={ty} textAnchor={anchor} className="fill-muted-foreground text-[10px] font-semibold">{m.label}</text>
            </g>
          );
        })}
        <g style={{ transform: `rotate(${deg}deg)`, transformOrigin: `${CX}px ${CY}px`, transformBox: "view-box" }}>
          <path d={`M ${CX - 4.5} ${CY} L ${CX} ${CY - R + 22} L ${CX + 4.5} ${CY} Z`} className="fill-foreground" />
          <path d={`M ${CX - 3} ${CY} L ${CX} ${CY + 14} L ${CX + 3} ${CY} Z`} className="fill-muted-foreground" />
        </g>
        <circle cx={CX} cy={CY} r={9} className="fill-foreground" />
        <circle cx={CX} cy={CY} r={3.5} className="fill-card" />
      </svg>
      {children?.(now)}
    </div>
  );
}
