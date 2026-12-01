import { useEffect, useState, type ReactNode } from "react";
import { Waves, Snowflake, CircleDot, Droplets, Moon, MoonStar, Sun, ShieldAlert, Check, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Footprints, Equal, TrendingDown, Droplet, Share } from "lucide-react";
import {
  CONCERNS, FAMILY, PRODUCTS, PATCH_TEST, getConcern, isGentler, strengthOf, recommend, responseKind, showConsult, currentPhase, nextPhase,
  type Answers, type ConcernId, type CheckStatus, type Recommendation, type ResponseKind,
} from "@/lib/compass-data";
import { loadPlan, savePlan, newPlan, weekOf, setWeek, type Plan } from "@/lib/compass-store";
import { cn } from "@/lib/utils";
import { Btn, Card, ExtBtn, Sticky, SourceBadge, BackLink, CONSULT_URL } from "./ui";
import { Timeline } from "./Timeline";
import { Dial } from "./Dial";
import { ProductArt } from "./ProductArt";
import { Landing } from "./Landing";
import { Ambient, LogoCompass, QuizBottle } from "./Ambient";
import { WEEKDAYS, describe, googleCalendarUrl } from "@/lib/reminder";

type Screen = "landing" | "concerns" | "safety" | "consult" | "quiz" | "result" | "expect" | "plan";
const ORDER: Screen[] = ["landing", "concerns", "safety", "consult", "quiz", "result", "expect", "plan"];
const ICONS = { hair: Waves, dandruff: Snowflake, acne: CircleDot, underarm: Droplets, heels: Footprints, sleep: MoonStar } as const;
const BOTTLE: Record<ConcernId, "rollon" | "shampoo" | "pump" | "gummy"> = { hair: "rollon", dandruff: "shampoo", acne: "pump", underarm: "rollon", heels: "rollon", sleep: "gummy" };
const TINT: Record<ConcernId, string> = { hair: "bg-hair", dandruff: "bg-dandruff", acne: "bg-acne", underarm: "bg-underarm", heels: "bg-heels", sleep: "bg-sleep" };

export function Compass() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [concern, setConcern] = useState<ConcernId>("hair");
  const [answers, setAnswers] = useState<Answers>({});
  const [qi, setQi] = useState(0);
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [useAlt, setUseAlt] = useState(false);
  const [plan, setPlanState] = useState<Plan | null>(null);
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [turn, setTurn] = useState(0);
  const [revealed, setRevealed] = useState<Recommendation | null>(null);

  useEffect(() => {
    const p = loadPlan();
    if (p && PRODUCTS[p.productId]) { setPlanState(p); setScreen("plan"); }
    let d = false;
    try { const s = localStorage.getItem("compass.theme"); d = s ? s === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; } catch { /* ignore */ }
    setDark(d);
    setReady(true);
  }, []);
  // Only sync the theme once the saved value is loaded, so startup never flashes the wrong theme.
  useEffect(() => { if (ready) document.documentElement.classList.toggle("dark", dark); }, [dark, ready]);
  useEffect(() => { if (ready) document.documentElement.removeAttribute("data-returning"); }, [ready]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [screen, qi]);

  const setPlan = (p: Plan | null) => { setPlanState(p); savePlan(p); };
  const go = (s: Screen) => { const back = ORDER.indexOf(s) < ORDER.indexOf(screen); setDir(back ? "back" : "fwd"); setTurn((t) => t + (back ? -50 : 50)); setScreen(s); };
  const toQ = (i: number) => { setDir(i < qi ? "back" : "fwd"); setTurn((t) => t + (i < qi ? -30 : 30)); setQi(i); };
  const toggleDark = () => { const d = !dark; setDark(d); try { localStorage.setItem("compass.theme", d ? "dark" : "light"); } catch { /* ignore */ } };

  const startDemo = () => {
    const r = recommend("hair", { main: "fall", scalp: "calm", amount: "moderate" });
    setConcern("hair"); setRec(r); setPlan(newPlan("hair", r, r.productId, 2)); go("plan");
  };
  const startOver = () => { setPlan(null); setAnswers({}); setQi(0); setRec(null); setUseAlt(false); go("landing"); };

  return (
    <div className="relative isolate min-h-dvh overflow-x-clip text-foreground" data-ready={ready ? "true" : undefined}>
      <Ambient />
      <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col px-5">
        <header className="flex items-center justify-between py-4">
          <button onClick={() => (plan ? go("plan") : go("landing"))} className="flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight">
            <LogoCompass turn={turn} />
            <span>Compass<span className="text-brand-ink">.</span></span>
          </button>
          <button onClick={toggleDark} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="grid size-11 place-items-center rounded-full border border-border bg-card">
            {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
        </header>
        <main key={screen + qi} className={cn("flex-1 pb-4", dir === "back" ? "animate-back" : "animate-fwd")}>
          {screen === "landing" && <Landing onStart={() => go("concerns")} onDemo={startDemo} />}
          {screen === "concerns" && <Concerns onBack={() => go("landing")} onPick={(c) => { setConcern(c); setAnswers({}); setQi(0); go("safety"); }} />}
          {screen === "safety" && <Safety concern={concern} onBack={() => go("concerns")} onFlag={() => go("consult")} onOk={() => go("quiz")} />}
          {screen === "consult" && <Consult onBack={() => go("safety")} onContinue={() => { setQi(0); setDir("fwd"); setScreen("quiz"); }} />}
          {screen === "quiz" && (
            <Quiz concern={concern} index={qi} answers={answers}
              onBack={() => (qi === 0 ? go("safety") : toQ(qi - 1))}
              onAnswer={(qid, v) => {
                const next = { ...answers, [qid]: v };
                setAnswers(next);
                const qs = getConcern(concern).questions;
                if (qi < qs.length - 1) toQ(qi + 1);
                else { setRec(recommend(concern, next)); setUseAlt(false); go("result"); }
              }} />
          )}
          {screen === "result" && rec && (
            <Result concern={concern} rec={rec} useAlt={useAlt} onToggleAlt={() => setUseAlt(!useAlt)}
              reveal={revealed !== rec} onRevealed={() => setRevealed(rec)}
              onBack={() => go("quiz")} onNext={() => go("expect")} />
          )}
          {screen === "expect" && rec && (
            <Expect productId={useAlt ? rec.altId : rec.productId} onBack={() => go("result")}
              onStart={() => { setPlan(newPlan(concern, rec, useAlt ? rec.altId : rec.productId)); go("plan"); }} />
          )}
          {screen === "plan" && plan && <PlanHome plan={plan} setPlan={setPlan} onStartOver={startOver} />}
          {(screen === "result" || screen === "expect") && !rec && <Empty onStart={() => go("concerns")} />}
          {screen === "plan" && !plan && <Empty onStart={() => go("concerns")} />}
        </main>
        <footer className="border-t border-border py-5 text-sm leading-relaxed text-muted-foreground">
          A concept prototype created for the Mosaic Fellowship application, using the Be Bodywise name. It isn't affiliated with or endorsed by Be Bodywise. This is general guidance, not medical advice, and your answers stay on your device.
        </footer>
      </div>
    </div>
  );
}

function ViewLink({ url, className }: { url: string; className?: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className={cn("inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-ink underline underline-offset-4 hover:text-foreground", className)}>
      View it on Be Bodywise <ExternalLink className="size-4" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function Empty({ onStart }: { onStart: () => void }) {
  return <Card><h2 className="text-xl font-bold">Nothing here yet</h2><p className="mt-2 text-muted-foreground">Answer a few quick questions and we'll find your match.</p><Btn className="mt-4" onClick={onStart}>Find what's right for you</Btn></Card>;
}

function Concerns({ onPick, onBack }: { onPick: (c: ConcernId) => void; onBack: () => void }) {
  return (
    <div>
      <BackLink onClick={onBack} />
      <h1 className="text-3xl font-extrabold">What would you like help with?</h1>
      <p className="mt-2 text-muted-foreground">Choose the one that matters most to you. You can always come back and start again.</p>
      <div className="stagger mt-6 grid gap-3">
        {CONCERNS.map((c) => {
          const Icon = ICONS[c.id];
          return (
            <button key={c.id} onClick={() => onPick(c.id)}
              className="group flex min-h-[76px] items-center gap-4 rounded-[20px] border border-border bg-card p-4 text-left shadow-card transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-highlight hover:shadow-lg active:translate-y-0 active:scale-[0.99] focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50">
              <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110", TINT[c.id])}><Icon className="size-6" strokeWidth={1.75} /></span>
              <span className="min-w-0"><span className="block text-lg font-bold">{c.title}</span><span className="block text-muted-foreground">{c.blurb}</span></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Safety({ concern, onBack, onFlag, onOk }: { concern: ConcernId; onBack: () => void; onFlag: () => void; onOk: () => void }) {
  const c = getConcern(concern);
  return (
    <div>
      <BackLink onClick={onBack} />
      <p className="text-sm font-semibold text-muted-foreground">Before we begin</p>
      <h1 className="mt-1 text-3xl font-extrabold">A quick safety check</h1>
      <p className="mt-2 text-muted-foreground">These signs are uncommon, but if any of them sound familiar, a doctor is the best first step rather than a product. Most people won't recognise any of them.</p>
      <Card className="mt-6">
        <ul className="stagger space-y-3">
          {c.redFlags.map((f) => (
            <li key={f} className="flex gap-3"><ShieldAlert className="mt-0.5 size-5 shrink-0 text-muted-foreground" /><span>{f}</span></li>
          ))}
        </ul>
      </Card>
      <Sticky>
        <Btn onClick={onOk}>None of these apply to me</Btn>
        <Btn variant="ghost" className="mt-1" onClick={onFlag}>One of these sounds like me</Btn>
      </Sticky>
    </div>
  );
}

function Consult({ onBack, onContinue }: { onBack: () => void; onContinue: () => void }) {
  return (
    <div>
      <BackLink onClick={onBack} />
      <span className="grid size-14 place-items-center rounded-2xl bg-accent"><ShieldAlert className="size-7 text-brand-ink" /></span>
      <h1 className="mt-4 text-3xl font-extrabold">A doctor is the best first step</h1>
      <p className="mt-3 text-lg text-muted-foreground">From what you've shared, it's worth having a doctor take a proper look. Some of these signs need more than an off-the-shelf product, and the wrong one could make things worse. A doctor can tell you what's going on and what will really help.</p>
      <p className="mt-3 text-muted-foreground">That's why we'd rather not suggest a product just yet.</p>
      <div className="mt-6"><ExtBtn href={CONSULT_URL} variant="primary">Book a consult with Be Bodywise</ExtBtn></div>
      <Btn variant="ghost" className="mt-2" onClick={onContinue}>Actually, none of these apply to me</Btn>
    </div>
  );
}

function Quiz({ concern, index, answers, onAnswer, onBack }: { concern: ConcernId; index: number; answers: Answers; onAnswer: (q: string, v: string) => void; onBack: () => void }) {
  const c = getConcern(concern);
  const q = c.questions[index];
  const [picked, setPicked] = useState<string | null>(null);
  if (!q) return null;
  // The bottle shows answers given so far, and tops up as soon as you pick one.
  const fill = (index + (picked ? 1 : 0)) / c.questions.length;
  const chosen = picked ?? answers[q.id];
  const pick = (v: string) => {
    if (picked) return;
    setPicked(v);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => onAnswer(q.id, v), reduce ? 0 : 500);
  };
  return (
    <div>
      <BackLink onClick={onBack} />
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-muted-foreground">Question {index + 1} of {c.questions.length}</p>
          <h1 className="mt-2 text-[1.6rem] leading-tight font-extrabold min-[380px]:text-3xl">{q.text}</h1>
        </div>
        <QuizBottle kind={BOTTLE[concern]} progress={fill} />
      </div>
      <div className="stagger mt-6 space-y-3">
        {q.options.map((o) => (
          <button key={o.value} onClick={() => pick(o.value)}
            className={cn("flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold transition-[background-color,border-color,transform] duration-200 hover:border-primary active:scale-[0.99] focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
              chosen === o.value ? "border-highlight bg-accent" : "border-border bg-card")}>
            {o.label}
            {chosen === o.value && <span className="animate-pop grid size-7 shrink-0 place-items-center rounded-full bg-highlight text-highlight-foreground"><Check className="size-4" strokeWidth={3} /></span>}
          </button>
        ))}
      </div>
    </div>
  );
}

function List({ items, tone }: { items: string[]; tone?: "caution" }) {
  return (
    <ul className="mt-2 space-y-2">
      {items.map((t) => (
        <li key={t} className="flex gap-2"><span className={cn("mt-2 size-1.5 shrink-0 rounded-full", tone ? "bg-caution" : "bg-primary")} /><span>{t}</span></li>
      ))}
    </ul>
  );
}

function Finding() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center" role="status">
      <div>
        <svg viewBox="0 0 120 120" className="mx-auto size-36" aria-hidden="true">
          <circle cx="60" cy="60" r="52" className="fill-card stroke-border" strokeWidth="2" />
          <circle cx="60" cy="60" r="44" className="fill-none stroke-border" strokeWidth="1" strokeDasharray="1 6" />
          {["N", "E", "S", "W"].map((d, i) => {
            const a = (i * Math.PI) / 2;
            return <text key={d} x={60 + 36 * Math.sin(a)} y={64 - 36 * Math.cos(a)} textAnchor="middle" className="fill-muted-foreground text-[11px] font-bold">{d}</text>;
          })}
          <g className="animate-search">
            <path d="M56 60 L60 22 L64 60 Z" className="fill-foreground" />
            <path d="M57 60 L60 92 L63 60 Z" className="fill-muted-foreground" />
          </g>
          <circle cx="60" cy="60" r="6" className="fill-foreground" />
          <circle cx="60" cy="60" r="2.5" className="fill-highlight" />
        </svg>
        <p className="mt-4 font-heading text-xl font-extrabold">Finding your match</p>
        <p className="mt-1 text-muted-foreground">Matching your answers to the right variant…</p>
      </div>
    </div>
  );
}

/** Shelf reveal timing: bottles arrive, each is checked in turn, then the match lifts out. */
const shelfPickAt = (n: number) => 700 + n * 340;
const shelfDone = (n: number) => shelfPickAt(n) + 1300;

/** Result reveal: the look-alike options line up on a shelf, each is checked, and the match lifts out. */
function Shelf({ ids, matchId }: { ids: string[]; matchId: string }) {
  const [picked, setPicked] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setPicked(true), shelfPickAt(ids.length));
    return () => window.clearTimeout(id);
  }, [ids.length]);
  return (
    <div className="grid min-h-[60vh] place-items-center text-center" role="status">
      <div className="w-full">
        <div className="mx-auto max-w-[380px] px-2">
          <div className="-mb-1.5 flex items-end justify-center gap-2 px-3">
            {ids.map((id, i) => (
              <div key={id} style={{ ["--i" as string]: i }}
                className={cn("shelf-item min-w-0 max-w-[92px] flex-1", picked && (id === matchId ? "shelf-pick" : "shelf-dim"))}>
                <ProductArt productId={id} size="shelf" />
              </div>
            ))}
          </div>
          <div className="shelf-plank h-2.5 rounded-full bg-border" />
        </div>
        <p className="mt-8 font-heading text-xl font-extrabold">{picked ? "Found your match" : `Comparing ${ids.length} similar options`}</p>
        <p className="mt-1 text-muted-foreground">{picked ? "Here's why it suits you…" : "Matching your answers to the right one…"}</p>
      </div>
    </div>
  );
}

/** "How it compares": the near-identical options side by side, so the choice is never a guess. */
function Compare({ concern, current, matchId }: { concern: ConcernId; current: string; matchId: string }) {
  const fam = FAMILY[concern];
  if (fam.length < 2) return null;
  // A strength meter only makes sense when every option goes on the skin or scalp.
  const meter = fam.every((v) => strengthOf(v.id) >= 1);
  return (
    <Card className="mt-3">
      <h2 className="text-lg font-bold">How it compares</h2>
      <p className="mt-1 text-sm text-muted-foreground">These look alike, so here's what sets each one apart.</p>
      <ul className="mt-2 divide-y divide-border">
        {fam.map((v) => {
          const on = v.id === current;
          const level = strengthOf(v.id);
          return (
            <li key={v.id} className="flex gap-3 py-3">
              <ProductArt productId={v.id} size="sm" className={cn("transition-shadow", on ? "ring-2 ring-highlight" : "opacity-80")} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="font-bold leading-snug">{v.short}</p>
                  {on && <span className="rounded-full bg-highlight px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-highlight-foreground">{v.id === matchId ? "Your match" : "Showing"}</span>}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {meter && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold" aria-label={level > 1 ? "Stronger" : "Gentler"}>
                      <span className="flex gap-0.5" aria-hidden="true">{[1, 2].map((n) => <i key={n} className={cn("h-1.5 w-3 rounded-full", n <= level ? "bg-highlight" : "bg-border")} />)}</span>
                      <span aria-hidden="true">{level > 1 ? "Stronger" : "Gentler"}</span>
                    </span>
                  )}
                  {v.tags.map((t) => <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">{t}</span>)}
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground"><span className="font-semibold text-foreground">Best for:</span> {v.bestFor}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Result({ concern, rec, useAlt, onToggleAlt, onBack, onNext, reveal, onRevealed }: { concern: ConcernId; rec: Recommendation; useAlt: boolean; onToggleAlt: () => void; onBack: () => void; onNext: () => void; reveal: boolean; onRevealed: () => void }) {
  const p = PRODUCTS[useAlt ? rec.altId : rec.productId];
  const alt = PRODUCTS[useAlt ? rec.productId : rec.altId];
  const shelf = FAMILY[concern].map((v) => v.id);
  const useShelf = shelf.length > 1 && shelf.includes(rec.productId);
  const [searching, setSearching] = useState(reveal);
  useEffect(() => {
    if (!reveal) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => { setSearching(false); onRevealed(); }, reduce ? 0 : useShelf ? shelfDone(shelf.length) : 1800);
    return () => window.clearTimeout(id);
    // run once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!p) return null;
  if (searching) return useShelf ? <Shelf ids={shelf} matchId={rec.productId} /> : <Finding />;
  const gentlerAlt = !!alt && isGentler(alt.id, p.id);
  const altLabel = gentlerAlt ? "Gentler option" : "Another option";
  const good = [...p.goodToKnow.filter((g) => !(p.acid && /patch test first/i.test(g))), ...rec.tips, ...(p.acid ? [PATCH_TEST] : [])];
  return (
    <div>
      <BackLink onClick={onBack} label="Change your answers" />
      <div className="stagger" key={p.id}>
      <ProductArt productId={p.id} />
      <div className="mt-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-highlight px-3 py-1 text-xs font-bold uppercase tracking-wide text-highlight-foreground">
          <Check className="size-3.5" strokeWidth={3} />{useAlt ? (alt && isGentler(p.id, alt.id) ? "Gentler option" : "Another option") : "Your match"}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight">{p.name}</h1>
        <p className="mt-1 text-muted-foreground">{p.size}</p>
        <ViewLink url={p.url} className="mt-1" />
      </div>
      <Card className="mt-4"><h2 className="text-lg font-bold">Why it suits you</h2><List items={rec.whys} /></Card>
      <Compare concern={concern} current={p.id} matchId={rec.productId} />
      <Card className="mt-3"><h2 className="text-lg font-bold">How to use it</h2><List items={p.howTo} /></Card>
      <Card className="mt-3 border-caution/60"><h2 className="text-lg font-bold text-caution-ink">It may not suit you if</h2><List items={p.notFor} tone="caution" /></Card>
      <Card className="mt-3"><h2 className="text-lg font-bold">Good to know</h2><List items={good} /></Card>
      </div>
      {alt && <details className="mt-3 rounded-[20px] border border-border bg-card p-5" key={alt.id}>
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold">
          {useAlt ? "Back to your first match" : altLabel} <ChevronDown className="size-5" />
        </summary>
        <div className="mt-3 flex items-center gap-3">
          <ProductArt productId={alt.id} size="sm" />
          <div className="min-w-0"><p className="font-semibold">{alt.name}</p><p className="text-sm text-muted-foreground">{alt.size}</p></div>
        </div>
        <ViewLink url={alt.url} className="mt-1" />
        <Btn variant="outline" className="mt-3" onClick={onToggleAlt}>{useAlt ? "Switch back to your first match" : gentlerAlt ? "Try the gentler option" : "Try this option instead"}</Btn>
      </details>}
      <Sticky><Btn onClick={onNext}>See what to expect, week by week</Btn></Sticky>
    </div>
  );
}

function Expect({ productId, onBack, onStart }: { productId: string; onBack: () => void; onStart: () => void }) {
  const p = PRODUCTS[productId];
  if (!p) return null;
  return (
    <div>
      <BackLink onClick={onBack} />
      <h1 className="text-3xl font-extrabold">What to expect</h1>
      <p className="mt-1 text-muted-foreground">{p.name}, over about {p.total} weeks</p>
      <div className="mt-3 rounded-2xl bg-muted p-4 text-sm">Everyone's skin and hair are different, so think of this as a guide rather than a promise.</div>
      <div className="mt-6"><Timeline product={p} /></div>
      <Sticky><Btn onClick={onStart}>Start my plan</Btn></Sticky>
    </div>
  );
}

function ReminderCard({ productName, weeks }: { productName: string; weeks: number }) {
  const [day, setDay] = useState(0);
  const [time, setTime] = useState("21:00");
  const [added, setAdded] = useState<string | null>(null);
  const [hh, mm] = time.split(":").map(Number);
  const hour = Number.isFinite(hh) ? hh! : 21, minute = Number.isFinite(mm) ? mm! : 0;
  const opts = { productName, weekday: day, hour, minute, weeks, appUrl: window.location.origin };
  const when = describe(day, hour, minute);
  const field = "mt-1 block min-h-11 w-full rounded-2xl border border-input bg-background px-3 text-base font-normal focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50";
  return (
    <Card className="mt-4">
      <h2 className="text-xl font-bold">Get a weekly reminder</h2>
      <p className="mt-1 text-muted-foreground">It's easy to forget a product, even one that's working. Pick a time that fits your routine, and we'll add a reminder to your calendar.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-sm font-semibold">Day
          <select className={field} value={day} onChange={(e) => { setDay(Number(e.target.value)); setAdded(null); }}>
            {WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Time
          <input type="time" className={field} value={time} onChange={(e) => { setTime(e.target.value || "21:00"); setAdded(null); }} />
        </label>
      </div>
      <p className="mt-3 text-sm">We'll remind you {when}, for the next {weeks} weeks.</p>
      <div className="mt-3 grid gap-2">
        <a href={googleCalendarUrl(opts)} target="_blank" rel="noopener noreferrer" onClick={() => setAdded(when)}
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-base font-semibold text-primary-foreground transition-[background-color,transform] duration-200 hover:bg-primary/90 active:scale-[0.98] focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50">
          Add to Google Calendar <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </div>
      {added && <p role="status" className="animate-rise mt-3 text-sm font-semibold">Google Calendar should now be open with a reminder {added}, ready for you to save.</p>}
      <p className="mt-3 text-xs text-muted-foreground">The reminder lives in your own calendar. Compass doesn't store it or send you anything.</p>
    </Card>
  );
}

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
const INSTALL_KEY = "compass.install.hidden";

/**
 * "Add to home screen": a weekly check-in is easier when Compass is one tap away.
 * Chrome and Edge get a real install button; iPhone and iPad get the Share-menu steps.
 * Hidden once installed, when already running from the home screen, or after "Not now".
 */
function InstallCard() {
  const [mode, setMode] = useState<"none" | "prompt" | "ios" | "done">("none");
  useEffect(() => {
    const w = window as Window & { __installPrompt?: InstallPrompt | undefined };
    const standalone = window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
    let hidden = false;
    try { hidden = !!localStorage.getItem(INSTALL_KEY); } catch { /* ignore */ }
    if (standalone || hidden) return;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (w.__installPrompt) setMode("prompt");
    else if (ios) setMode("ios");
    const ready = () => setMode("prompt");
    const installed = () => setMode("done");
    window.addEventListener("compass:installable", ready);
    window.addEventListener("appinstalled", installed);
    return () => { window.removeEventListener("compass:installable", ready); window.removeEventListener("appinstalled", installed); };
  }, []);
  if (mode === "none") return null;
  const hide = () => { try { localStorage.setItem(INSTALL_KEY, "1"); } catch { /* ignore */ } setMode("none"); };
  const install = async () => {
    const w = window as Window & { __installPrompt?: InstallPrompt | undefined };
    const evt = w.__installPrompt;
    if (!evt) return;
    w.__installPrompt = undefined;
    await evt.prompt();
    const { outcome } = await evt.userChoice;
    setMode(outcome === "accepted" ? "done" : "none");
  };
  return (
    <Card className="mt-4">
      <div className="flex items-center gap-3">
        <img src="/icon-192.png" alt="" className="size-12 shrink-0 rounded-xl shadow-card" />
        <h2 className="min-w-0 text-xl font-bold leading-tight">{mode === "done" ? "Compass is on your home screen" : "Keep Compass on your home screen"}</h2>
      </div>
      <p className="mt-3 text-muted-foreground">
        {mode === "done" ? "Open it from your home screen each week. It opens full screen, like an app."
          : "Your weekly check-in is quicker when it's one tap away. It opens full screen, like an app, and nothing is shared."}
      </p>
      {mode === "prompt" && (
        <div className="mt-4 grid gap-1">
          <Btn onClick={install}>Add to home screen</Btn>
          <Btn variant="ghost" className="min-h-11 text-sm" onClick={hide}>Not now</Btn>
        </div>
      )}
      {mode === "ios" && (
        <>
          <ol className="mt-4 space-y-2">
            <li className="flex items-center gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-brand-ink">1</span><span>Tap the Share button <Share className="inline size-4 align-[-2px]" aria-label="(the square with an arrow)" /> in your browser.</span></li>
            <li className="flex items-center gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-brand-ink">2</span><span>Choose <b>Add to Home Screen</b>.</span></li>
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">On iPhone, the home screen version keeps its own copy, so you'll set up your plan there once.</p>
          <Btn variant="ghost" className="mt-1 min-h-11 text-sm" onClick={hide}>Not now</Btn>
        </>
      )}
    </Card>
  );
}

function DemoBar({ week, max, onJump, onIrritate, onPack, onReset }: { week: number; max: number; onJump: (w: number) => void; onIrritate: () => void; onPack: () => void; onReset: () => void }) {
  return (
    <section className="mt-4 rounded-[20px] border-2 border-dashed border-highlight/50 bg-card p-4" aria-labelledby="demo-h">
      <p className="text-xs font-bold uppercase tracking-wide text-brand-ink">Demo</p>
      <h2 id="demo-h" className="mt-1 text-lg font-bold">Fast-forward through your plan</h2>
      <p className="mt-1 text-sm text-muted-foreground">In real life, you'd check in once a week. Here, you can move between weeks to see how the dial and the advice change.</p>
      <div className="mt-3 flex items-center gap-2">
        <Btn variant="outline" className="w-auto shrink-0 px-4" aria-label="Go back a week" disabled={week <= 1} onClick={() => onJump(week - 1)}><ChevronLeft className="size-5" /></Btn>
        <p className="min-w-0 flex-1 text-center font-heading text-lg font-extrabold tabular-nums" aria-live="polite">Week {week}</p>
        <Btn variant="outline" className="w-auto shrink-0 px-4" aria-label="Go forward a week" disabled={week >= max} onClick={() => onJump(week + 1)}><ChevronRight className="size-5" /></Btn>
      </div>
      <p className="mt-3 text-sm font-semibold">Or try a moment that needs a different response:</p>
      <div className="mt-2 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
        <Btn variant="outline" className="min-h-11 text-sm" onClick={onIrritate}>Try an irritated week</Btn>
        <Btn variant="outline" className="min-h-11 text-sm" onClick={onPack}>Try a pack running low</Btn>
      </div>
      <Btn variant="ghost" className="mt-1 min-h-11 text-sm" onClick={onReset}>Reset the demo</Btn>
    </section>
  );
}

const STATUSES: { id: CheckStatus; label: string; cls: string }[] = [
  { id: "better", label: "Better", cls: "hover:border-success" },
  { id: "same", label: "About the same", cls: "hover:border-primary" },
  { id: "worse", label: "Worse", cls: "hover:border-caution" },
  { id: "irritated", label: "Irritated", cls: "hover:border-destructive" },
];

function PlanHome({ plan, setPlan, onStartOver }: { plan: Plan; setPlan: (p: Plan | null) => void; onStartOver: () => void }) {
  const p = PRODUCTS[plan.productId];
  const alt = PRODUCTS[plan.altId];
  const [note, setNote] = useState("");
  const [response, setResponse] = useState<{ kind: ResponseKind; prev: CheckStatus | undefined } | null>(null);
  const [switched, setSwitched] = useState<{ from: string; before: Plan } | null>(null);
  if (!p) return null;
  const week = weekOf(plan);
  const phase = currentPhase(p, week);
  const last = plan.checkins[plan.checkins.length - 1];
  const packOut = week >= p.pack;

  const checkIn = (status: CheckStatus) => {
    setPlan({ ...plan, checkins: [...plan.checkins, { week, status, note: note.trim().slice(0, 140), at: Date.now() }] });
    setNote(""); setResponse({ kind: responseKind(status, week, p.expectedBy), prev: last?.status }); setSwitched(null);
  };
  const toTop = () => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  const switchAlt = () => {
    if (!alt) return;
    setSwitched({ from: p.name, before: plan });
    setPlan({ ...plan, productId: plan.altId, altId: plan.productId, startedAt: Date.now(), offsetWeeks: 0, checkins: [] });
    setResponse(null);
    toTop();
  };
  const undoSwitch = () => { if (switched) { setPlan(switched.before); setSwitched(null); setResponse(null); } };
  const jump = (w: number) => { setPlan(setWeek(plan, Math.max(1, Math.min(w, p.total + 4)))); setResponse(null); setSwitched(null); };
  const resetDemo = () => { setPlan({ ...plan, startedAt: Date.now(), offsetWeeks: 0, checkins: [] }); setResponse(null); setSwitched(null); };

  return (
    <div>
      <div className="flex items-center gap-4">
        <ProductArt productId={p.id} size="sm" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-brand-ink">Your plan</p>
          <h1 className="mt-0.5 text-2xl font-extrabold leading-tight">{p.name}</h1>
        </div>
      </div>
      <ViewLink url={p.url} className="mt-1" />
      {switched && (
        <div key={p.id} className="animate-rise mt-4 rounded-[20px] border-2 border-highlight bg-accent p-4" role="status">
          <p className="font-bold">You've switched to {p.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">Your plan starts again from week 1, with a timeline for this product. Your check-ins for {switched.from} have been cleared.</p>
          <div className="mt-2 flex gap-2">
            <Btn variant="outline" className="min-h-11 w-auto px-4 text-sm" onClick={undoSwitch}>Undo</Btn>
            <Btn variant="ghost" className="min-h-11 w-auto px-4 text-sm" onClick={() => setSwitched(null)}>Got it</Btn>
          </div>
        </div>
      )}
      <Card className="mt-4">
        <Dial total={p.total} from={1} week={Math.min(week, p.total)} label={`Week ${week} of about ${p.total}`}
          marks={[{ week: p.expectedBy, label: `First signs: week ${p.expectedBy}` }]}
          seg={(w, now) => (w < now ? "stroke-primary" : w === now ? "stroke-highlight" : "stroke-border")}>
          {(now) => (
            <div className="-mt-1 text-center">
              <p className="font-heading text-4xl font-extrabold tabular-nums">Week {now}</p>
              <p className="text-muted-foreground">of about {p.total} weeks{week > p.total ? ` (you're now on week ${week})` : ""}</p>
              <p className="mt-2 text-sm text-muted-foreground">The small mark on the dial is week {p.expectedBy}, when most people notice a first sign.</p>
            </div>
          )}
        </Dial>
        <p className="mt-4 border-t border-border pt-4"><b>{phase.title}.</b> <span className="text-muted-foreground">{phase.text}</span></p>
      </Card>

      <DemoBar week={week} max={p.total + 4} onJump={jump} onIrritate={() => checkIn("irritated")} onPack={() => jump(p.pack)} onReset={resetDemo} />

      {packOut && (
        <div className="mt-4 rounded-[20px] border-2 border-highlight bg-accent p-5">
          <h2 className="text-lg font-bold">Your pack may be running low</h2>
          <p className="mt-1">{last?.status === "better" ? "It's going well, so this is a great time to keep going. The next few weeks are the ones that count." : week < p.expectedBy ? `It's still early days. Most people notice a first sign around week ${p.expectedBy}, so reordering keeps your progress going.` : alt ? "You can reorder to keep going, or try the other option if this one doesn't feel quite right." : "You can reorder to keep going. Your timeline below shows what to expect next."}</p>
          <div className="mt-3 grid gap-2"><ExtBtn href={p.url} variant="primary">Reorder</ExtBtn>{alt && <Btn variant="outline" onClick={switchAlt}>Try the other option</Btn>}</div>
          <p className="mt-2 text-xs text-muted-foreground">The pack length shown here is an estimate for this demo.</p>
        </div>
      )}

      {response ? (
        <ResponseCard kind={response.kind} prev={response.prev} week={week} plan={plan} onSwitch={switchAlt} onDone={() => setResponse(null)} onNextWeek={() => jump(week + 1)} onUndo={() => { setPlan({ ...plan, checkins: plan.checkins.slice(0, -1) }); setResponse(null); }} />
      ) : (
        <Card className="mt-4">
          <h2 className="text-xl font-bold">How's it going this week?</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {STATUSES.map((s) => (
              <button key={s.id} onClick={() => checkIn(s.id)}
                className={cn("min-h-[64px] rounded-2xl border-2 border-border bg-background text-lg font-bold transition-[border-color,transform] duration-200 active:scale-[0.97] focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50", s.cls)}>
                {s.label}
              </button>
            ))}
          </div>
          <label className="mt-4 block text-sm font-semibold" htmlFor="note">Add a note (optional)</label>
          <textarea id="note" maxLength={140} value={note} onChange={(e) => setNote(e.target.value)} rows={2}
            className="mt-1 w-full rounded-2xl border border-input bg-background p-3 text-base focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50"
            placeholder="Anything you've noticed this week?" />
          <p className="text-right text-xs text-muted-foreground">{note.length}/140 · saved only on this device</p>
        </Card>
      )}

      <ReminderCard productName={p.name} weeks={Math.max(4, p.total - Math.min(week, p.total) + 1)} />
      <InstallCard />

      <h2 className="mt-8 text-xl font-bold">Your timeline</h2>
      <div className="mt-4"><Timeline product={p} week={week} /></div>

      <History plan={plan} />

      <Btn variant="ghost" className="mt-8" onClick={onStartOver}>Start again with a different concern</Btn>
    </div>
  );
}

function ResponseCard({ kind, prev, week, plan, onSwitch, onDone, onNextWeek, onUndo }: { kind: ResponseKind; prev: CheckStatus | undefined; week: number; plan: Plan; onSwitch: () => void; onDone: () => void; onNextWeek: () => void; onUndo: () => void }) {
  const p = PRODUCTS[plan.productId]!;
  const alt = PRODUCTS[plan.altId];
  const next = nextPhase(p, week);
  const softer = alt && isGentler(alt.id, p.id) ? alt : undefined;
  const consultOn = showConsult(kind, prev, !!softer, week, p.expectedBy);
  const consult = consultOn ? <ExtBtn href={CONSULT_URL}>Book a consult with Be Bodywise</ExtBtn> : null;
  const gentler = softer && <Btn onClick={onSwitch}>Switch to the gentler option: {softer.name}</Btn>;
  const fairTrial = consultOn && kind === "same-late";
  const content: Record<ResponseKind, { title: string; tone: string; body: ReactNode; actions?: ReactNode }> = {
    better: { title: "That's a great sign", tone: "border-success", body: next ? `Keep going. Next up, around week ${next.from}: ${next.title.toLowerCase()}.` : "You're in the final stretch, so keep it steady." },
    "same-ok": { title: "No change yet is completely normal", tone: "border-primary", body: <><p>Most people don't notice much before about week {p.expectedBy}, so you're right on track.</p><p className="mt-2"><b>A quick tip:</b> {p.howTo[0]}</p></> },
    "same-late": { title: alt || fairTrial ? "Still no change? Let's look at your options" : "Still no change? Give it a little more time", tone: "border-caution",
      body: fairTrial ? "You've given it a really fair try. It may not be the right fit, or something else may be going on, and a short consult could save you another pack."
        : alt ? "It might help to double-check how you're using it and give it a few more weeks, or you could try the other option." : "It might help to double-check how you're using it and give it a few more weeks.",
      actions: <>{alt && <Btn onClick={onSwitch}>Try the other option: {alt.name}</Btn>}{consult}</> },
    worse: p.oral
      ? { title: "Let's keep an eye on it", tone: "border-caution", body: "Things can go up and down from week to week. Keep taking it as directed and keep checking in. If it keeps getting worse, it's worth speaking to a doctor.", actions: <>{consult}</> }
      : { title: "Let's ease off a little", tone: "border-caution", body: softer ? "A short flare-up can happen early on. Try using it every other day for a week, or switch to the gentler option." : "A short flare-up can happen early on. Try using it every other day for a week, and keep checking in.", actions: <>{gentler}{consult}</> },
    irritated: p.oral ? { title: "Let's pause it for now", tone: "border-destructive", body: (
      <ul className="list-disc space-y-1 pl-5"><li>Stop taking it for now.</li><li>If you notice a rash, swelling, an upset stomach or any other reaction, speak to a doctor.</li><li>A doctor can help you decide whether to start again.</li></ul>
    ), actions: <>{consult}</> } : { title: "Let's give your skin a break", tone: "border-destructive", body: (
      <ul className="list-disc space-y-1 pl-5"><li>Pause using it for now.</li><li>Rinse the area with plain water.</li><li>Skip any strong products on that area for a few days.</li><li>{softer ? "Once your skin feels calm, you can restart with the gentler option or use it less often." : "Once your skin feels calm, you can restart by using it less often."}</li></ul>
    ), actions: <>{gentler}{consult}</> },
  };
  const c = content[kind];
  return (
    <div className={cn("animate-rise mt-4 rounded-[20px] border-2 bg-card p-5 shadow-card", c.tone)} role="status">
      <div className="flex items-center gap-3">
        {kind === "better" && (
          <span className="burst relative grid size-10 shrink-0 place-items-center rounded-full bg-highlight text-highlight-foreground">
            <Check className="animate-pop size-5" strokeWidth={3} />
            {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ ["--a" as string]: `${i * 36}deg` }} />)}
          </span>
        )}
        {(kind === "same-ok" || kind === "same-late") && (
          <span className="mood-breathe grid size-10 shrink-0 place-items-center rounded-full bg-accent text-brand-ink" aria-hidden="true"><Equal className="size-5" strokeWidth={3} /></span>
        )}
        {kind === "worse" && (
          <span className="mood-dip grid size-10 shrink-0 place-items-center rounded-full bg-caution/25 text-caution-ink" aria-hidden="true"><TrendingDown className="size-5" strokeWidth={2.5} /></span>
        )}
        {kind === "irritated" && (
          <span className="ripple relative grid size-10 shrink-0 place-items-center rounded-full bg-accent text-brand-ink" aria-hidden="true">
            <Droplet className="mood-drop size-5" strokeWidth={2.5} /><i /><i />
          </span>
        )}
        <h2 className="text-xl font-bold">{c.title}</h2>
      </div>
      <div className="mt-2">{c.body}</div>
      <div className="mt-4 grid gap-2">{c.actions}
        <div className="grid grid-cols-2 gap-2">
          <Btn variant="outline" className="px-3 whitespace-nowrap" onClick={onDone}>Done</Btn>
          <Btn variant="outline" className="px-3 whitespace-nowrap" onClick={onNextWeek}>Next week <ChevronRight className="size-4" /></Btn>
        </div>
      </div>
      <button onClick={onUndo} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink underline-offset-4 hover:underline">Change my answer</button>
      <p className="mt-1 text-xs text-muted-foreground">This is general guidance, not medical advice.</p>
    </div>
  );
}

const LEVEL: Record<CheckStatus, number> = { better: 0, same: 1, worse: 2, irritated: 3 };
const LABEL: Record<CheckStatus, string> = { better: "Better", same: "About the same", worse: "Worse", irritated: "Irritated" };
const DOT: Record<CheckStatus, string> = { better: "bg-success", same: "bg-primary", worse: "bg-caution", irritated: "bg-destructive" };

function trendLine(list: Plan["checkins"]): string {
  if (list.length < 2) return "Check in for a few weeks to see how things are changing.";
  const first = list[0]!, last = list[list.length - 1]!;
  const d = LEVEL[first.status] - LEVEL[last.status];
  if (d > 0) return `Things are moving in the right direction: from ${LABEL[first.status].toLowerCase()} in week ${first.week} to ${LABEL[last.status].toLowerCase()} in week ${last.week}.`;
  if (d < 0) return `Things have been a little harder since week ${first.week}. Your latest check-in has a few ideas that might help.`;
  return `Things have been steady since week ${first.week}. Your timeline shows what to expect next.`;
}

const ROWS: CheckStatus[] = ["better", "same", "worse", "irritated"];
const ROW_LABEL: Record<CheckStatus, string> = { better: "Better", same: "Same", worse: "Worse", irritated: "Irritated" };

/** One column per week, one row per answer, and a line linking each week's latest answer. */
function WeekChart({ list, now }: { list: Plan["checkins"]; now: number }) {
  const latest = new Map<number, Plan["checkins"][number]>();
  for (const c of list) latest.set(c.week, c); // list is sorted, so the last answer in a week wins
  const pts = [...latest.values()].sort((a, b) => a.week - b.week);
  const weeks = Math.max(4, now, ...latest.keys());
  const x = (w: number) => ((w - 0.5) / weeks) * 100;
  const y = (st: CheckStatus) => ((LEVEL[st] + 0.5) / ROWS.length) * 100;
  const every = weeks <= 12 ? 1 : weeks <= 20 ? 2 : 4;
  const summary = pts.map((c) => `Week ${c.week}: ${LABEL[c.status].toLowerCase()}`).join(". ");
  return (
    <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2" role="img" aria-label={`Check-ins by week. ${summary}.`}>
      <div className="grid h-[136px] grid-rows-4 text-[11px] font-semibold text-muted-foreground" aria-hidden="true">
        {ROWS.map((r) => <span key={r} className="flex items-center justify-end">{ROW_LABEL[r]}</span>)}
      </div>
      <div className="relative h-[136px] overflow-hidden rounded-xl border border-border bg-background/60" aria-hidden="true">
        <div className="absolute inset-y-0 bg-accent" style={{ left: `${((Math.min(now, weeks) - 1) / weeks) * 100}%`, width: `${100 / weeks}%` }} />
        {ROWS.map((r) => <div key={r} className="absolute inset-x-0 border-t border-dashed border-border" style={{ top: `${y(r)}%` }} />)}
        {Array.from({ length: weeks - 1 }, (_, i) => <div key={i} className="absolute inset-y-0 border-l border-border/60" style={{ left: `${((i + 1) / weeks) * 100}%` }} />)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <polyline points={pts.map((c) => `${x(c.week)},${y(c.status)}`).join(" ")} className="fill-none stroke-muted-foreground"
            strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {pts.map((c) => (
          <span key={c.week} className={cn("absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card shadow-sm", DOT[c.status])}
            style={{ left: `${x(c.week)}%`, top: `${y(c.status)}%` }} />
        ))}
      </div>
      <span />
      <div className="relative mt-1.5 h-4 text-[11px] font-semibold tabular-nums text-muted-foreground" aria-hidden="true">
        {Array.from({ length: weeks }, (_, i) => i + 1).filter((w) => every === 1 || w === 1 || w % every === 0 || w === now).map((w) => (
          <span key={w} className={cn("absolute -translate-x-1/2", w === now && "text-brand-ink")} style={{ left: `${x(w)}%` }}>{w}</span>
        ))}
      </div>
      <span />
      <p className="mt-1 text-center text-[11px] text-muted-foreground" aria-hidden="true">Week · this week is shaded</p>
    </div>
  );
}

function History({ plan }: { plan: Plan }) {
  const list = [...plan.checkins].sort((x, y) => x.week - y.week || x.at - y.at);
  const repeats = new Set(list.map((c) => c.week)).size < list.length;
  return (
    <section className="mt-8" aria-labelledby="history-h">
      <h2 id="history-h" className="text-xl font-bold">Your check-ins so far</h2>
      {list.length === 0 ? (
        <p className="mt-2 text-muted-foreground">No check-ins yet. Your first one will appear here.</p>
      ) : (
        <>
          <Card className="mt-3">
            <p className="font-semibold">{trendLine(list)}</p>
            <WeekChart list={list} now={weekOf(plan)} />
            {repeats && <p className="mt-2 text-xs text-muted-foreground">If you checked in more than once in a week, the chart shows your latest answer.</p>}
          </Card>
          <ol className="mt-3 space-y-2">
            {[...list].reverse().map((c) => (
              <li key={c.at} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-3">
                <span className={cn("mt-1.5 size-3 shrink-0 rounded-full", DOT[c.status])} />
                <div className="min-w-0">
                  <p><b>Week {c.week}</b> · {LABEL[c.status]}</p>
                  {c.note ? <p className="break-words text-muted-foreground">{c.note}</p> : <p className="text-sm text-muted-foreground">No note added</p>}
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
