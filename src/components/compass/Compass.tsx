import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, CalendarCheck2, Check, ChevronDown, CircleDot, Compass as CompassIcon, Droplets, Moon, Quote, ShieldAlert, ShieldCheck, Snowflake, Sun, Waves } from "lucide-react";
import {
  CONCERNS, PRODUCTS, PATCH_TEST, getConcern, recommend, responseKind, showConsult, currentPhase, nextPhase,
  type Answers, type ConcernId, type CheckStatus, type Recommendation, type ResponseKind,
} from "@/lib/compass-data";
import { loadPlan, savePlan, newPlan, weekOf, setWeek, type Plan } from "@/lib/compass-store";
import { cn } from "@/lib/utils";
import { Btn, Card, ExtBtn, Sticky, BackLink, CONSULT_URL } from "./ui";
import { Timeline } from "./Timeline";

type Screen = "landing" | "concerns" | "safety" | "consult" | "quiz" | "result" | "expect" | "plan";
const ICONS = { hair: Waves, dandruff: Snowflake, acne: CircleDot, underarm: Droplets } as const;
const TINT: Record<ConcernId, string> = { hair: "bg-hair", dandruff: "bg-dandruff", acne: "bg-acne", underarm: "bg-underarm" };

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

  useEffect(() => {
    const p = loadPlan();
    if (p && PRODUCTS[p.productId]) { setPlanState(p); setScreen("plan"); }
    let d = false;
    try { const s = localStorage.getItem("compass.theme"); d = s ? s === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; } catch { /* ignore */ }
    setDark(d);
    setReady(true);
  }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [screen, qi]);

  const setPlan = (p: Plan | null) => { setPlanState(p); savePlan(p); };
  const go = (s: Screen) => setScreen(s);
  const toggleDark = () => { const d = !dark; setDark(d); try { localStorage.setItem("compass.theme", d ? "dark" : "light"); } catch { /* ignore */ } };

  const startDemo = () => {
    const r = recommend("hair", { main: "fall", scalp: "calm", amount: "moderate" });
    setConcern("hair"); setRec(r); setPlan(newPlan("hair", r, r.productId, 2)); go("plan");
  };
  const startOver = () => { setPlan(null); setAnswers({}); setQi(0); setRec(null); setUseAlt(false); go("landing"); };
  const pickConcern = (c: ConcernId) => { setConcern(c); setAnswers({}); setQi(0); go("safety"); };

  return (
    <div className="min-h-screen bg-background text-foreground" data-ready={ready ? "true" : undefined}>
      <div className="mx-auto flex min-h-screen max-w-[560px] flex-col px-5">
        <header className="flex items-center justify-between py-4">
          <button onClick={() => (plan ? go("plan") : go("landing"))} className="font-heading text-xl font-extrabold tracking-tight">
            Compass<span className="text-primary">.</span>
          </button>
          <button onClick={toggleDark} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="grid size-11 place-items-center rounded-full border border-border bg-card">
            {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
        </header>
        <main key={screen + qi} className="animate-screen flex-1 pb-4">
          {screen === "landing" && <Landing onPick={pickConcern} onDemo={startDemo} />}
          {screen === "concerns" && <Concerns onBack={() => go("landing")} onPick={pickConcern} />}
          {screen === "safety" && <Safety concern={concern} onBack={() => go("landing")} onFlag={() => go("consult")} onOk={() => go("quiz")} />}
          {screen === "consult" && <Consult onBack={() => go("safety")} />}
          {screen === "quiz" && (
            <Quiz concern={concern} index={qi} answers={answers}
              onBack={() => (qi === 0 ? go("safety") : setQi(qi - 1))}
              onAnswer={(qid, v) => {
                const next = { ...answers, [qid]: v };
                setAnswers(next);
                const qs = getConcern(concern).questions;
                if (qi < qs.length - 1) setQi(qi + 1);
                else { setRec(recommend(concern, next)); setUseAlt(false); go("result"); }
              }} />
          )}
          {screen === "result" && rec && (
            <Result rec={rec} useAlt={useAlt} onToggleAlt={() => setUseAlt(!useAlt)}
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
          Concept prototype built for the Mosaic Fellowship application, using the Be Bodywise name. Not affiliated with or endorsed by Be Bodywise. Guidance, not medical advice. Your answers stay on this device.
        </footer>
      </div>
    </div>
  );
}

function Empty({ onStart }: { onStart: () => void }) {
  return <Card><h2 className="text-xl font-bold">Nothing here yet</h2><p className="mt-2 text-muted-foreground">Answer a few questions to get your match.</p><Btn className="mt-4" onClick={onStart}>Find what's right for you</Btn></Card>;
}

const STORIES = [
  { quote: "I finally understood that week two wasn't the deadline. Seeing the full timeline stopped me from giving up early.", context: "Hair care · Week 3 check-in" },
  { quote: "The match explained why it suited my sensitive scalp, not just what to buy. That made the choice feel considered.", context: "Scalp care · Product match" },
  { quote: "When my skin felt irritated, the weekly check-in gave me a calm, clear next step instead of more guesswork.", context: "Body care · Weekly check-in" },
];

function Landing({ onPick, onDemo }: { onPick: (c: ConcernId) => void; onDemo: () => void }) {
  const scrollToHelp = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("help")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };
  return (
    <div className="pb-8">
      <section className="pt-6" aria-labelledby="landing-title">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
          <CompassIcon className="size-4 text-primary" /> Concept for Be Bodywise
        </div>
        <h1 id="landing-title" className="mt-5 text-[2.75rem] font-extrabold leading-[1.02]">
          The right product is only <span className="text-primary">the beginning.</span>
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
          Compass helps you choose one hair or skin product, understand what progress should look like, and know what to do next.
        </p>
        <div className="mt-7 grid gap-2">
          <Btn onClick={scrollToHelp}>Find what's right for you <ArrowRight className="size-5" /></Btn>
          <Btn variant="ghost" onClick={onDemo}>Explore a demo plan at week 3</Btn>
        </div>

        <div className="mt-8 overflow-hidden rounded-[28px] bg-feature p-5 text-feature-foreground shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-feature-foreground/60">Your Compass</p><p className="mt-1 font-heading text-xl font-bold">A routine you can read.</p></div>
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><CalendarCheck2 className="size-5" /></span>
          </div>
          <div className="mt-7 grid grid-cols-12 gap-1.5" aria-label="An illustrative twelve-week product timeline">
            {Array.from({ length: 12 }, (_, i) => <span key={i} className={cn("h-2.5 rounded-full", i < 3 ? "bg-primary" : i < 8 ? "bg-feature-foreground/25" : "bg-feature-foreground/50")} />)}
          </div>
          <div className="mt-3 flex items-end justify-between gap-3">
            <div><p className="text-2xl font-extrabold">Week 3</p><p className="mt-1 text-sm text-feature-foreground/70">Early days. Keep going.</p></div>
            <p className="text-right text-xs font-semibold text-feature-foreground/70">Next read<br />Week 8–12</p>
          </div>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="how-title">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Meet Compass</p>
        <h2 id="how-title" className="mt-2 text-3xl font-extrabold leading-tight">Less guessing. More useful follow-through.</h2>
        <div className="mt-5 space-y-3">
          {[
            ["01", "Match", "One product chosen from your answers, with a plain-English reason and a gentler option."],
            ["02", "Expect", "A week-by-week timeline, so a slow start doesn't look like a failed product."],
            ["03", "Check in", "A weekly pulse on progress, with practical next steps when things change."],
          ].map(([number, title, text]) => (
            <div key={number} className="flex gap-4 border-t border-border py-4 first:border-t-0 first:pt-0">
              <span className="font-heading text-sm font-extrabold text-primary">{number}</span>
              <div><h3 className="text-lg font-bold">{title}</h3><p className="mt-1 leading-relaxed text-muted-foreground">{text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section id="help" className="mt-10 scroll-mt-4 rounded-[28px] bg-secondary p-5" aria-labelledby="help-title">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Start here</p>
        <h2 id="help-title" className="mt-2 text-3xl font-extrabold leading-tight">What would you like help with?</h2>
        <p className="mt-2 text-muted-foreground">Choose one concern. We'll check for red flags before asking anything else.</p>
        <div className="mt-5 grid gap-3">
          {CONCERNS.map((c) => {
            const Icon = ICONS[c.id];
            return (
              <button key={c.id} onClick={() => onPick(c.id)}
                className="flex min-h-[84px] items-center gap-3 rounded-[20px] border border-border bg-card p-4 text-left shadow-card transition-colors duration-200 hover:border-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", TINT[c.id])}><Icon className="size-5" strokeWidth={1.75} /></span>
                <span className="min-w-0 flex-1"><span className="block font-bold">{c.title}</span><span className="mt-0.5 block text-sm text-muted-foreground">{c.blurb}</span></span>
                <ArrowRight className="size-5 shrink-0 text-primary" />
              </button>
            );
          })}
        </div>
      </section>

      <section id="about" className="mt-12 scroll-mt-4" aria-labelledby="about-title">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">About us</p>
        <h2 id="about-title" className="mt-2 text-3xl font-extrabold leading-tight">Wellness needs more than a checkout button.</h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">Compass is a concept built for the Mosaic Fellowship application. It explores what happens when product guidance continues after someone buys.</p>
        <div className="mt-5 grid gap-3">
          <Card>
            <span className="grid size-11 place-items-center rounded-2xl bg-accent"><ShieldCheck className="size-5 text-primary" /></span>
            <h3 className="mt-4 text-xl font-bold">Mosaic Wellness</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">The Indian health and wellness company behind Be Bodywise, building digital-first brands around everyday health concerns.</p>
          </Card>
          <Card>
            <span className="grid size-11 place-items-center rounded-2xl bg-accent"><Waves className="size-5 text-primary" /></span>
            <h3 className="mt-4 text-xl font-bold">Be Bodywise</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">Mosaic Wellness's women's wellness brand, focused on science-led care for hair, skin and intimate health.</p>
          </Card>
        </div>
        <p className="mt-4 border-l-2 border-primary pl-4 text-sm leading-relaxed text-muted-foreground">This independent prototype uses the Be Bodywise name as text only. It is not affiliated with or endorsed by Mosaic Wellness or Be Bodywise.</p>
      </section>

      <section id="stories" className="mt-12 scroll-mt-4" aria-labelledby="stories-title">
        <div className="flex items-center gap-2"><Quote className="size-4 text-primary" /><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Reviews</p></div>
        <h2 id="stories-title" className="mt-2 text-3xl font-extrabold leading-tight">What better follow-through could feel like.</h2>
        <p className="mt-3 rounded-2xl bg-muted p-3 text-sm font-semibold text-muted-foreground">Illustrative stories, not real customer testimonials.</p>
        <div className="mt-4 space-y-3">
          {STORIES.map((story) => (
            <figure key={story.context} className="rounded-[20px] border border-border bg-card p-5 shadow-card">
              <blockquote className="font-heading text-lg font-semibold leading-relaxed">“{story.quote}”</blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-primary">{story.context}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-[28px] bg-accent p-6 text-center" aria-labelledby="final-cta-title">
        <h2 id="final-cta-title" className="text-2xl font-extrabold">Ready to find your starting point?</h2>
        <p className="mt-2 text-muted-foreground">One concern. A few answers. A plan you can actually follow.</p>
        <Btn className="mt-5" onClick={scrollToHelp}>Choose my concern <ArrowRight className="size-5" /></Btn>
      </section>
    </div>
  );
}

function Concerns({ onPick, onBack }: { onPick: (c: ConcernId) => void; onBack: () => void }) {
  return (
    <div>
      <BackLink onClick={onBack} />
      <h1 className="text-3xl font-extrabold">What would you like help with?</h1>
      <p className="mt-2 text-muted-foreground">Pick one. You can always start over.</p>
      <div className="mt-6 grid gap-3">
        {CONCERNS.map((c) => {
          const Icon = ICONS[c.id];
          return (
            <button key={c.id} onClick={() => onPick(c.id)}
              className="flex min-h-[76px] items-center gap-4 rounded-[20px] border border-border bg-card p-4 text-left shadow-card transition-colors duration-200 hover:border-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50">
              <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", TINT[c.id])}><Icon className="size-6" strokeWidth={1.75} /></span>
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
  const [ticked, setTicked] = useState<string[]>([]);
  return (
    <div>
      <BackLink onClick={onBack} />
      <p className="text-sm font-semibold text-primary">Quick safety check</p>
      <h1 className="mt-1 text-3xl font-extrabold">Do any of these sound like you?</h1>
      <p className="mt-2 text-muted-foreground">Tick any that apply. If none do, carry on.</p>
      <div className="mt-6 space-y-3">
        {c.redFlags.map((f) => {
          const on = ticked.includes(f);
          return (
            <label key={f} className={cn("flex min-h-[56px] cursor-pointer items-start gap-3 rounded-2xl border-2 bg-card p-4 transition-colors duration-200", on ? "border-primary" : "border-border")}>
              <input type="checkbox" className="mt-1 size-5 accent-primary" checked={on}
                onChange={() => setTicked(on ? ticked.filter((x) => x !== f) : [...ticked, f])} />
              <span>{f}</span>
            </label>
          );
        })}
      </div>
      <Sticky>
        <Btn onClick={() => (ticked.length ? onFlag() : onOk())}>{ticked.length ? "Continue" : "None of these, continue"}</Btn>
      </Sticky>
    </div>
  );
}

function Consult({ onBack }: { onBack: () => void }) {
  return (
    <div>
      <BackLink onClick={onBack} />
      <span className="grid size-14 place-items-center rounded-2xl bg-accent"><ShieldAlert className="size-7 text-primary" /></span>
      <h1 className="mt-4 text-3xl font-extrabold">Please check with a doctor first</h1>
      <p className="mt-3 text-lg text-muted-foreground">What you ticked is worth a proper look. A product from a shelf may not fix it, and in some cases it could make it worse. A doctor can tell you what's going on and what will actually help.</p>
      <p className="mt-3 text-muted-foreground">That's why we won't suggest a product here.</p>
      <div className="mt-6"><ExtBtn href={CONSULT_URL} variant="primary">Open Be Bodywise to book a consult</ExtBtn></div>
    </div>
  );
}

function Quiz({ concern, index, answers, onAnswer, onBack }: { concern: ConcernId; index: number; answers: Answers; onAnswer: (q: string, v: string) => void; onBack: () => void }) {
  const c = getConcern(concern);
  const q = c.questions[index];
  if (!q) return null;
  const pct = ((index + 1) / c.questions.length) * 100;
  return (
    <div>
      <BackLink onClick={onBack} />
      <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={c.questions.length} aria-label="Quiz progress">
        <div className="h-full rounded-full bg-primary transition-all duration-200" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-3 text-sm font-semibold text-muted-foreground">Question {index + 1} of {c.questions.length}</p>
      <h1 className="mt-2 text-3xl font-extrabold">{q.text}</h1>
      <div className="mt-6 space-y-3">
        {q.options.map((o) => (
          <button key={o.value} onClick={() => onAnswer(q.id, o.value)}
            className={cn("flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border-2 bg-card px-4 py-3 text-left text-lg font-semibold transition-colors duration-200 hover:border-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
              answers[q.id] === o.value ? "border-primary" : "border-border")}>
            {o.label}
            {answers[q.id] === o.value && <Check className="size-5 shrink-0 text-primary" />}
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

function Result({ rec, useAlt, onToggleAlt, onBack, onNext }: { rec: Recommendation; useAlt: boolean; onToggleAlt: () => void; onBack: () => void; onNext: () => void }) {
  const p = PRODUCTS[useAlt ? rec.altId : rec.productId];
  const alt = PRODUCTS[useAlt ? rec.productId : rec.altId];
  if (!p || !alt) return null;
  const good = [...p.goodToKnow, ...rec.tips, ...(p.acid ? [PATCH_TEST] : [])];
  return (
    <div>
      <BackLink onClick={onBack} label="Change answers" />
      <p className="text-sm font-semibold text-primary">{useAlt ? "Gentler option" : "Your match"}</p>
      <h1 className="mt-1 text-3xl font-extrabold leading-tight">{p.name}</h1>
      <p className="mt-1 text-muted-foreground">{p.size}</p>
      <Card className="mt-5"><h2 className="text-lg font-bold">Why it fits you</h2><List items={rec.whys} /></Card>
      <Card className="mt-3"><h2 className="text-lg font-bold">How to use it</h2><List items={p.howTo} /></Card>
      <Card className="mt-3 border-caution/60"><h2 className="text-lg font-bold text-caution-ink">Not for you if</h2><List items={p.notFor} tone="caution" /></Card>
      <Card className="mt-3"><h2 className="text-lg font-bold">Good to know</h2><List items={good} /></Card>
      <details className="mt-3 rounded-[20px] border border-border bg-card p-5" key={alt.id}>
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold">
          {useAlt ? "Back to the first match" : "Gentler option"} <ChevronDown className="size-5" />
        </summary>
        <p className="mt-2">{alt.name}, {alt.size}</p>
        <Btn variant="outline" className="mt-3" onClick={onToggleAlt}>{useAlt ? "Use the first match" : "Use the gentler option"}</Btn>
      </details>
      <Sticky><Btn onClick={onNext}>What to expect, week by week</Btn></Sticky>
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
      <div className="mt-3 rounded-2xl bg-muted p-4 text-sm">Everyone is different. This is a guide, not a promise.</div>
      <div className="mt-6"><Timeline product={p} /></div>
      <Sticky><Btn onClick={onStart}>Start my plan</Btn></Sticky>
    </div>
  );
}

const STATUSES: { id: CheckStatus; label: string; cls: string }[] = [
  { id: "better", label: "Better", cls: "hover:border-success" },
  { id: "same", label: "Same", cls: "hover:border-primary" },
  { id: "worse", label: "Worse", cls: "hover:border-caution" },
  { id: "irritated", label: "Irritated", cls: "hover:border-destructive" },
];

function PlanHome({ plan, setPlan, onStartOver }: { plan: Plan; setPlan: (p: Plan | null) => void; onStartOver: () => void }) {
  const p = PRODUCTS[plan.productId];
  const alt = PRODUCTS[plan.altId];
  const [note, setNote] = useState("");
  const [response, setResponse] = useState<{ kind: ResponseKind; prev: CheckStatus | undefined } | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  if (!p) return null;
  const week = weekOf(plan);
  const phase = currentPhase(p, week);
  const last = plan.checkins[plan.checkins.length - 1];
  const packOut = week >= p.pack;

  const checkIn = (status: CheckStatus) => {
    setPlan({ ...plan, checkins: [...plan.checkins, { week, status, note: note.trim().slice(0, 140), at: Date.now() }] });
    setNote(""); setResponse({ kind: responseKind(status, week, p.expectedBy), prev: last?.status });
  };
  const switchAlt = () => {
    if (!alt) return;
    setPlan({ ...plan, productId: plan.altId, altId: plan.productId, startedAt: Date.now(), offsetWeeks: 0, checkins: [] });
    setResponse(null);
  };
  const jump = (w: number) => { setPlan(setWeek(plan, w)); setResponse(null); };

  return (
    <div>
      <p className="text-sm font-semibold text-primary">Your plan</p>
      <h1 className="mt-1 text-3xl font-extrabold leading-tight">{p.name}</h1>
      <Card className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-heading text-2xl font-extrabold">Week {week}</span>
          <span className="text-muted-foreground">of about {p.total}</span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={Math.min(week, p.total)} aria-valuemax={p.total} aria-label="Plan progress">
          <div className="h-full rounded-full bg-primary transition-all duration-200" style={{ width: `${Math.min(100, (week / p.total) * 100)}%` }} />
        </div>
        <p className="mt-3"><b>{phase.title}.</b> <span className="text-muted-foreground">{phase.text}</span></p>
      </Card>

      {packOut && (
        <div className="mt-4 rounded-[20px] border-2 border-primary bg-accent p-5">
          <h2 className="text-lg font-bold">Your pack is probably running out</h2>
          <p className="mt-1">{last?.status === "better" ? "Do not stop now, this is the stretch that counts." : week < p.expectedBy ? `It is still early. Around week ${p.expectedBy} is when most people see a first sign. Reordering keeps your trial going.` : "Reorder to keep going, or try the other variant if this one does not feel like the fit."}</p>
          <div className="mt-3 grid gap-2"><ExtBtn href={p.url} variant="primary">Reorder</ExtBtn>{alt && <Btn variant="outline" onClick={switchAlt}>See the other variant</Btn>}</div>
          <p className="mt-2 text-xs text-muted-foreground">Pack length is a demo assumption.</p>
        </div>
      )}

      {response ? (
        <ResponseCard kind={response.kind} prev={response.prev} week={week} plan={plan} onSwitch={switchAlt} onDone={() => setResponse(null)} onUndo={() => { setPlan({ ...plan, checkins: plan.checkins.slice(0, -1) }); setResponse(null); }} />
      ) : (
        <Card className="mt-4">
          <h2 className="text-xl font-bold">How is it going this week?</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {STATUSES.map((s) => (
              <button key={s.id} onClick={() => checkIn(s.id)}
                className={cn("min-h-[64px] rounded-2xl border-2 border-border bg-background text-lg font-bold transition-colors duration-200 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50", s.cls)}>
                {s.label}
              </button>
            ))}
          </div>
          <label className="mt-4 block text-sm font-semibold" htmlFor="note">Add a note (optional)</label>
          <textarea id="note" maxLength={140} value={note} onChange={(e) => setNote(e.target.value)} rows={2}
            className="mt-1 w-full rounded-2xl border border-input bg-background p-3 text-base focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50"
            placeholder="Anything you noticed" />
          <p className="text-right text-xs text-muted-foreground">{note.length}/140 · stays on this device</p>
        </Card>
      )}

      <h2 className="mt-8 text-xl font-bold">Your timeline</h2>
      <div className="mt-4"><Timeline product={p} week={week} /></div>

      <History plan={plan} />

      <div className="mt-8 rounded-[20px] border border-dashed border-border p-4">
        <button onClick={() => setDemoOpen(!demoOpen)} aria-expanded={demoOpen} className="flex min-h-11 w-full items-center justify-between font-bold">
          Demo controls <ChevronDown className={cn("size-5 transition-transform duration-200", demoOpen && "rotate-180")} />
        </button>
        {demoOpen && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[1, 3, 6, 12].map((w) => <Btn key={w} variant="outline" onClick={() => jump(w)}>Week {w}</Btn>)}
            <Btn variant="outline" onClick={() => checkIn("irritated")}>Simulate irritation</Btn>
            <Btn variant="outline" onClick={() => jump(p.pack)}>Pack running out</Btn>
            <Btn variant="outline" className="col-span-2" onClick={() => { setPlan({ ...plan, startedAt: Date.now(), offsetWeeks: 0, checkins: [] }); setResponse(null); }}>Reset plan</Btn>
          </div>
        )}
      </div>
      <Btn variant="ghost" className="mt-4" onClick={onStartOver}>Start over</Btn>
    </div>
  );
}

function ResponseCard({ kind, prev, week, plan, onSwitch, onDone, onUndo }: { kind: ResponseKind; prev: CheckStatus | undefined; week: number; plan: Plan; onSwitch: () => void; onDone: () => void; onUndo: () => void }) {
  const p = PRODUCTS[plan.productId]!;
  const alt = PRODUCTS[plan.altId];
  const next = nextPhase(p, week);
  const consultOn = showConsult(kind, prev, !!alt, week, p.expectedBy);
  const consult = consultOn ? <ExtBtn href={CONSULT_URL}>Open Be Bodywise to book a consult</ExtBtn> : null;
  const gentler = alt && <Btn onClick={onSwitch}>Switch to the gentler option: {alt.name}</Btn>;
  const fairTrial = consultOn && kind === "same-late";
  const content: Record<ResponseKind, { title: string; tone: string; body: ReactNode; actions?: ReactNode }> = {
    better: { title: "Good sign, keep going", tone: "border-success", body: next ? `Next milestone, around week ${next.from}: ${next.title.toLowerCase()}.` : "You're in the final stretch. Keep it steady." },
    "same-ok": { title: "No change yet is normal", tone: "border-primary", body: <><p>Most people would not see much before about week {p.expectedBy}.</p><p className="mt-2"><b>Quick check:</b> {p.howTo[0]}</p></> },
    "same-late": { title: "Past the usual window with no change", tone: "border-caution",
      body: fairTrial ? "You have given it a fair trial. It may be the wrong fit or something underneath, and a short consult can save you another pack."
        : "Check you have used it as directed, give it a few more weeks, or try the other variant.",
      actions: <>{alt && <Btn onClick={onSwitch}>Try the other variant: {alt.name}</Btn>}{consult}</> },
    worse: { title: "Ease off, do not push through", tone: "border-caution", body: "A short flare-up can happen early. Use it every other day for a week, or try the gentler option.", actions: <>{gentler}{consult}</> },
    irritated: { title: "Pause it for now", tone: "border-destructive", body: (
      <ul className="list-disc space-y-1 pl-5"><li>Stop using it.</li><li>Rinse with plain water.</li><li>Put nothing strong on top.</li><li>Once your skin is calm, restart with a gentler option or use it less often.</li></ul>
    ), actions: <>{gentler}{consult}</> },
  };
  const c = content[kind];
  return (
    <div className={cn("mt-4 rounded-[20px] border-2 bg-card p-5 shadow-card", c.tone)} role="status">
      <h2 className="text-xl font-bold">{c.title}</h2>
      <div className="mt-2">{c.body}</div>
      <div className="mt-4 grid gap-2">{c.actions}<Btn variant="ghost" onClick={onDone}>Done</Btn></div>
      <button onClick={onUndo} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">Change my answer</button>
      <p className="mt-1 text-xs text-muted-foreground">Guidance, not medical advice.</p>
    </div>
  );
}

const LEVEL: Record<CheckStatus, number> = { better: 0, same: 1, worse: 2, irritated: 3 };
const LABEL: Record<CheckStatus, string> = { better: "Better", same: "Same", worse: "Worse", irritated: "Irritated" };
const DOT: Record<CheckStatus, string> = { better: "bg-success", same: "bg-primary", worse: "bg-caution", irritated: "bg-destructive" };

function trendLine(list: Plan["checkins"]): string {
  if (list.length < 2) return "Check in a few weeks running to see your trend.";
  const first = list[0]!, last = list[list.length - 1]!;
  const d = LEVEL[first.status] - LEVEL[last.status];
  if (d > 0) return `Moving the right way: from ${LABEL[first.status].toLowerCase()} in week ${first.week} to ${LABEL[last.status].toLowerCase()} in week ${last.week}.`;
  if (d < 0) return `Things have dipped since week ${first.week}. Ease off and check the latest response for what to try.`;
  return `Steady since week ${first.week}. Compare with what the timeline says to expect.`;
}

function History({ plan }: { plan: Plan }) {
  const list = [...plan.checkins].sort((x, y) => x.week - y.week || x.at - y.at);
  const maxWeek = Math.max(4, ...list.map((c) => c.week));
  return (
    <section className="mt-8" aria-labelledby="history-h">
      <h2 id="history-h" className="text-xl font-bold">Your check-ins over time</h2>
      {list.length === 0 ? (
        <p className="mt-2 text-muted-foreground">No check-ins yet. Your first one shows up here.</p>
      ) : (
        <>
          <Card className="mt-3">
            <p className="font-semibold">{trendLine(list)}</p>
            <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-3" aria-hidden="true">
              <div className="flex flex-col justify-between py-1 text-xs text-muted-foreground">
                {(["better", "same", "worse", "irritated"] as CheckStatus[]).map((s) => <span key={s} className="h-5 leading-5">{LABEL[s]}</span>)}
              </div>
              <div className="relative h-[116px] rounded-xl bg-muted">
                {list.map((c) => (
                  <span key={c.at} className={cn("absolute size-3.5 -translate-x-1/2 rounded-full border-2 border-card", DOT[c.status])}
                    style={{ left: `${6 + ((c.week - 1) / Math.max(1, maxWeek - 1)) * 88}%`, top: `${4 + LEVEL[c.status] * 30}px` }} />
                ))}
              </div>
            </div>
            <div className="mt-1 flex justify-between pl-16 text-xs text-muted-foreground"><span>Week 1</span><span>Week {maxWeek}</span></div>
          </Card>
          <ol className="mt-3 space-y-2">
            {[...list].reverse().map((c) => (
              <li key={c.at} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-3">
                <span className={cn("mt-1.5 size-3 shrink-0 rounded-full", DOT[c.status])} />
                <div className="min-w-0">
                  <p><b>Week {c.week}</b> · {LABEL[c.status]}</p>
                  {c.note ? <p className="break-words text-muted-foreground">{c.note}</p> : <p className="text-sm text-muted-foreground">No note</p>}
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
