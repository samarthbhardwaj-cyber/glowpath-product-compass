import { useEffect, useRef } from "react";
import { ArrowDown, Check } from "lucide-react";
import { Btn } from "./ui";
import { ProductArt } from "./ProductArt";

/*
 * Scroll-story landing page. Each scene reveals as it scrolls into view
 * (IntersectionObserver adds data-shown). Reduced motion shows everything at once.
 * Every number here comes from the Part 1 research or the product pages.
 */

function useReveal() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.setAttribute("data-anim", "on");
    const items = el.querySelectorAll("[data-reveal]");
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) { items.forEach((i) => i.setAttribute("data-shown", "")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.setAttribute("data-shown", ""); io.unobserve(e.target); }
    }, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, []);
  return root;
}

function Words({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="word-rise inline-block" style={{ ["--i" as string]: start + i }}>{w}&nbsp;</span>
      ))}
    </>
  );
}

/** Rounds SVG coordinates so server and browser maths agree (avoids a hydration mismatch). */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Large compass rose; the needle searches, then settles. `point` swings it to a set angle. */
function CompassRose({ size = "lg", point }: { size?: "lg" | "sm"; point?: number }) {
  return (
    <svg viewBox="0 0 200 200" className={size === "lg" ? "mx-auto w-full max-w-[260px]" : "mx-auto size-20"} aria-hidden="true">
      <circle cx="100" cy="100" r="92" className="fill-card stroke-border" strokeWidth="2" />
      <circle cx="100" cy="100" r="78" className="fill-none stroke-border" strokeWidth="1.5" strokeDasharray="1.5 7" />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12, long = i % 6 === 0;
        return <line key={i} x1={r2(100 + 86 * Math.sin(a))} y1={r2(100 - 86 * Math.cos(a))} x2={r2(100 + (long ? 72 : 79) * Math.sin(a))} y2={r2(100 - (long ? 72 : 79) * Math.cos(a))}
          className={long ? "stroke-foreground" : "stroke-muted-foreground"} strokeWidth={long ? 3 : 1.5} strokeLinecap="round" />;
      })}
      {["N", "E", "S", "W"].map((d, i) => {
        const a = (i * Math.PI) / 2;
        return <text key={d} x={r2(100 + 58 * Math.sin(a))} y={r2(106 - 58 * Math.cos(a))} textAnchor="middle" className={d === "N" ? "fill-brand-ink text-[17px] font-extrabold" : "fill-muted-foreground text-[15px] font-bold"}>{d}</text>;
      })}
      <g className={point === undefined ? "needle-hero" : "needle-point"} style={point === undefined ? undefined : { ["--to" as string]: `${point}deg` }}>
        <path d="M93 100 L100 34 L107 100 Z" className="fill-highlight" />
        <path d="M94 100 L100 160 L106 100 Z" className="fill-foreground" />
      </g>
      <circle cx="100" cy="100" r="10" className="fill-foreground" />
      <circle cx="100" cy="100" r="4" className="fill-card" />
    </svg>
  );
}

const BOTTLES = ["ua4flora", "ua6", "ua4free", "urea20", "hairSerum", "urea30"];

function DropOff() {
  // 10 people walking a 12-week line. Some stop in the first weeks; the rest reach the results zone.
  const people = [
    { to: 6, stop: true }, { to: 10, stop: true }, { to: 14, stop: true }, { to: 18, stop: true },
    { to: 72, stop: false }, { to: 80, stop: false }, { to: 86, stop: false }, { to: 90, stop: false }, { to: 76, stop: false }, { to: 94, stop: false },
  ];
  return (
    <div className="relative mt-6 h-36" aria-hidden="true">
      <svg viewBox="0 0 300 60" preserveAspectRatio="none" className="absolute inset-x-0 top-10 h-14 w-full overflow-visible">
        <path d="M4 30 H296" pathLength={1} className="draw-line fill-none stroke-border" strokeWidth="4" strokeLinecap="round" />
        <path d="M4 30 H54" pathLength={1} className="draw-line fill-none stroke-destructive" strokeWidth="4" strokeLinecap="round" />
        <path d="M200 30 H296" pathLength={1} className="draw-line fill-none stroke-success" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {people.map((p, i) => (
        <span key={i} className={p.stop ? "walker walker-stop bg-destructive" : "walker bg-success"}
          style={{ ["--to" as string]: `${p.to}%`, ["--d" as string]: `${i * 90}ms`, top: `${30 + (i % 3) * 9}px` }} />
      ))}
      <div className="absolute top-[92px] left-0 text-xs font-semibold text-destructive-ink">Weeks 1–2<br />Many stop here</div>
      <div className="absolute top-[92px] right-0 text-right text-xs font-semibold text-success-ink">Weeks 8–12<br />Results start to show</div>
    </div>
  );
}

export function Landing({ onStart, onDemo }: { onStart: () => void; onDemo: () => void }) {
  const root = useReveal();
  return (
    <div ref={root} className="pb-6">
      {/* Hero */}
      <section className="pt-4">
        <p className="word-rise text-xs font-bold uppercase tracking-[0.16em] text-brand-ink" style={{ ["--i" as string]: 0 }}>A concept for Be Bodywise</p>
        <h1 className="mt-3 text-[2.5rem] font-extrabold leading-[1.04]">
          <Words text="Pick the right one." start={1} /><Words text="Know what to expect." start={5} />
          <span className="word-rise inline-block" style={{ ["--i" as string]: 9 }}><span className="marker">Give it time to work.</span></span>
        </h1>
        <p className="word-rise mt-4 text-lg text-muted-foreground" style={{ ["--i" as string]: 11 }}>It's easy to choose a hair or skin product on your own and then wonder whether it's working. Compass helps you choose well and know what to expect along the way.</p>
        <div className="word-rise mt-6 grid gap-2" style={{ ["--i" as string]: 12 }}>
          <Btn onClick={onStart}>Find what's right for you</Btn>
          <Btn variant="ghost" onClick={onDemo}>Skip ahead and see a plan at week 3</Btn>
        </div>
        <div className="relative mt-6">
          <CompassRose />
        </div>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground"><ArrowDown className="bob size-3.5" /> Scroll to see why</p>
      </section>

      {/* Scene 1: which one? */}
      <section className="mt-14" data-reveal>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-ink">The problem</p>
        <h2 className="mt-2 text-3xl font-extrabold leading-tight">74 products. Six underarm roll-ons alone.</h2>
        <p className="mt-3 text-muted-foreground">They look alike, and choosing is left to you. Of the 13 Be Bodywise customers spoken to for this project, 12 chose on their own.</p>
        <div className="shuffle mt-6 grid grid-cols-3 justify-items-center gap-3">
          {BOTTLES.map((id, i) => (
            <div key={id} className="float-bottle" style={{ ["--i" as string]: i }}><ProductArt productId={id} size="sm" /></div>
          ))}
        </div>
      </section>

      {/* Scene 2: the drop-off */}
      <section className="mt-14" data-reveal>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-ink">The drop-off</p>
        <h2 className="mt-2 text-3xl font-extrabold leading-tight">Many give up before results arrive.</h2>
        <p className="mt-3 text-muted-foreground">Many of these products suggest about 3 months. The customers who stopped often did so within the first few weeks, before anything could show.</p>
        <DropOff />
      </section>

      {/* Scene 3: how Compass helps */}
      <section className="mt-12" data-reveal>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-ink">How Compass helps</p>
        <h2 className="mt-2 text-3xl font-extrabold leading-tight">One product, a clear timeline and a weekly check-in.</h2>
        <div className="stagger mt-6 grid gap-3">
          <div className="flex items-center gap-4 rounded-[20px] border border-border bg-card p-4 shadow-card">
            <div className="label-slide shrink-0"><ProductArt productId="ua4free" size="sm" /></div>
            <div><h3 className="text-lg font-bold">Match</h3><p className="text-muted-foreground">A few questions, then one product, with the reason why.</p></div>
          </div>
          <div className="flex items-center gap-4 rounded-[20px] border border-border bg-card p-4 shadow-card">
            <svg viewBox="0 0 64 64" className="size-16 shrink-0 rounded-2xl bg-secondary p-2" aria-hidden="true">
              <path d="M8 44 A24 24 0 0 1 56 44" className="fill-none stroke-border" strokeWidth="7" strokeLinecap="round" />
              <path d="M8 44 A24 24 0 0 1 56 44" pathLength={1} className="tick-arc fill-none stroke-highlight" strokeWidth="7" strokeLinecap="round" />
              <g className="tick-needle"><path d="M30 44 L32 22 L34 44 Z" className="fill-foreground" /></g>
              <circle cx="32" cy="44" r="4" className="fill-foreground" />
            </svg>
            <div><h3 className="text-lg font-bold">Expect</h3><p className="text-muted-foreground">What each week is likely to look like, so a slow start doesn't feel like failure.</p></div>
          </div>
          <div className="flex items-center gap-4 rounded-[20px] border border-border bg-card p-4 shadow-card">
            <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-secondary">
              <span className="loop-pop grid size-10 place-items-center rounded-full bg-highlight text-highlight-foreground"><Check className="size-5" strokeWidth={3} /></span>
            </div>
            <div><h3 className="text-lg font-bold">Check in</h3><p className="text-muted-foreground">One tap a week, with a gentle next step whatever the answer.</p></div>
          </div>
        </div>
      </section>

      {/* Final call to action: the needle swings to point at the button */}
      <section className="mt-14 rounded-[28px] bg-accent p-6 text-center" data-reveal>
        <CompassRose size="sm" point={180} />
        <h2 className="mt-2 text-2xl font-extrabold">Ready to find your starting point?</h2>
        <p className="mt-2 text-muted-foreground">A quick safety check, a few questions and a plan you can actually follow.</p>
        <Btn className="mt-5" onClick={onStart}>Find what's right for you</Btn>
      </section>
    </div>
  );
}
