// All Compass content and recommendation rules. Plain deterministic data, no AI.
export type Source = "page" | "illustrative";
export type ConcernId = "hair" | "dandruff" | "acne" | "underarm";

export interface Phase { from: number; to: number; title: string; text: string; source: Source }
export interface Product {
  id: string; name: string; size: string; source: Source; url: string;
  howTo: string[]; notFor: string[]; goodToKnow: string[];
  phases: Phase[]; expectedBy: number; total: number; pack: number; acid: boolean;
}

const URL = "https://bebodywise.com";
const twelve = (src: Source): Phase[] => [
  { from: 1, to: 4, title: "Skin adjusts", text: "Bumps don't vanish in a week. Keep going daily.", source: src },
  { from: 5, to: 8, title: "Smoother feel", text: "Skin may start to feel smoother.", source: "illustrative" },
  { from: 9, to: 12, title: "The real read", text: "This is when you can fairly judge it.", source: src },
];
const gummyPhases = (src: Source): Phase[] => [
  { from: 1, to: 8, title: "Routine, not results", text: "Build the habit. Nothing visible is expected yet.", source: src },
  { from: 9, to: 16, title: "Hair feels stronger", text: "Results can take up to 3 months.", source: src },
  { from: 17, to: 24, title: "The long game", text: "Keep steady for lasting change.", source: src },
];
const underarmPhases = (src: Source, first: string): Phase[] => [
  { from: 1, to: 4, title: "Too early to judge", text: first, source: src },
  { from: 5, to: 8, title: "First small changes", text: "Small changes may start to show.", source: src },
  { from: 9, to: 12, title: "The real read", text: "About 3 months for best results.", source: src },
];
const acidNote = "Has an acid, so patch test first.";

export const PRODUCTS: Record<string, Product> = {
  hairSerum: {
    id: "hairSerum", name: "Advanced Hair Growth Serum", size: "25 ml roll-on", source: "page", url: URL,
    howTo: ["Roll onto the scalp twice a day.", "Massage for about 2 minutes.", "Leave it in, no need to rinse."],
    notFor: ["A scalp that is sore, broken or flaring up", "Anyone whose scalp reacts easily without a patch test"],
    goodToKnow: ["Results take about 3 months."],
    phases: [
      { from: 1, to: 4, title: "Nothing visible yet", text: "Results take about 3 months. This is normal.", source: "page" },
      { from: 5, to: 8, title: "Baby hairs may appear", text: "Look along the hairline and parting.", source: "page" },
      { from: 9, to: 12, title: "Thinning looks reduced", text: "Compare with how things looked at the start.", source: "page" },
      { from: 13, to: 16, title: "More volume", text: "Keep the routine going.", source: "page" },
    ], expectedBy: 8, total: 16, pack: 5, acid: false,
  },
  biotin: {
    id: "biotin", name: "Biotin Hair Gummies", size: "30 gummies", source: "page", url: URL,
    howTo: ["Have one gummy a day.", "Take it after a meal."],
    notFor: ["Nursing mothers, without a doctor's OK", "Anyone told to avoid supplements"],
    goodToKnow: ["Nothing goes on your scalp.", "Results take up to 3 months."],
    phases: gummyPhases("page"), expectedBy: 12, total: 24, pack: 4, acid: false,
  },
  postGummies: {
    id: "postGummies", name: "Hair Gummies for Post-Pregnancy Hair Fall", size: "30 gummies", source: "illustrative", url: URL,
    howTo: ["Have one gummy a day after a meal."],
    notFor: ["Anyone told to avoid supplements", "Check with your doctor if you are nursing"],
    goodToKnow: ["Hair fall after a baby is common and often settles with time."],
    phases: gummyPhases("illustrative"), expectedBy: 12, total: 24, pack: 4, acid: false,
  },
  frizzSerum: {
    id: "frizzSerum", name: "Frizz Control and Damage Repair Hair Serum", size: "50 ml", source: "illustrative", url: URL,
    howTo: ["Use a few drops on damp or dry lengths.", "Keep it off the scalp."],
    notFor: ["The scalp itself", "Hair fall from the roots (this is for lengths)"],
    goodToKnow: ["You'll feel the difference first, see it later."],
    phases: [
      { from: 1, to: 2, title: "Feel and shine", text: "Hair should feel softer and look shinier.", source: "illustrative" },
      { from: 3, to: 8, title: "Gradual repair", text: "Ends look healthier with steady use.", source: "illustrative" },
    ], expectedBy: 2, total: 8, pack: 6, acid: false,
  },
  keto: {
    id: "keto", name: "1% Ketoconazole Anti-Dandruff Shampoo", size: "250 ml", source: "page", url: URL,
    howTo: ["Wet your hair.", "Use about a teaspoon, lather into the scalp.", "Leave 1 to 2 minutes, then rinse."],
    notFor: ["A very dry, tight scalp", "Broken or raw scalp skin"],
    goodToKnow: ["Use for at least 12 weeks.", "Don't judge after one wash."],
    phases: [
      { from: 1, to: 2, title: "Some change", text: "Usually after 2 to 3 washes.", source: "page" },
      { from: 3, to: 4, title: "Itch and flakes ease", text: "Things should feel calmer.", source: "page" },
      { from: 5, to: 8, title: "Calmer scalp", text: "Keep the routine steady.", source: "page" },
      { from: 9, to: 12, title: "Control", text: "Use at least 12 weeks to keep it in check.", source: "page" },
    ], expectedBy: 4, total: 12, pack: 8, acid: false,
  },
  zpto: {
    id: "zpto", name: "1% ZPTO Anti-Dandruff Shampoo", size: "200 ml", source: "page", url: URL,
    howTo: ["Massage into a wet scalp.", "Leave 2 to 3 minutes, then rinse."],
    notFor: ["Broken or raw scalp skin"],
    goodToKnow: ["Don't judge after one wash."],
    phases: [
      { from: 1, to: 2, title: "First drop in flakes", text: "About 3 washes in.", source: "page" },
      { from: 3, to: 8, title: "Keep steady", text: "Regular washes keep flakes down.", source: "illustrative" },
    ], expectedBy: 2, total: 8, pack: 6, acid: false,
  },
  salicylic: {
    id: "salicylic", name: "1% Salicylic Acid Body Wash", size: "250 ml", source: "page", url: URL,
    howTo: ["Use on wet skin in gentle circles, then rinse well.", "Use daily for 3 months for best results."],
    notFor: ["Very dry skin", "Broken or burning skin"],
    goodToKnow: [acidNote, "Skipping it can bring the bumps back, so keep it in the routine once it works."],
    phases: twelve("page"), expectedBy: 8, total: 12, pack: 8, acid: true,
  },
  ceramide: {
    id: "ceramide", name: "1% Salicylic Ceramide Body Wash", size: "250 ml", source: "illustrative", url: URL,
    howTo: ["Use daily in the shower.", "It exfoliates and hydrates at once.", "Pat dry, don't rub."],
    notFor: ["Broken or burning skin"],
    goodToKnow: [acidNote, "Skipping it can bring the bumps back, so keep it in the routine once it works."],
    phases: twelve("illustrative"), expectedBy: 8, total: 12, pack: 8, acid: true,
  },
  bpo: {
    id: "bpo", name: "2.5% Benzoyl Peroxide Body Wash", size: "250 ml", source: "illustrative", url: URL,
    howTo: ["Use on back, chest and shoulders.", "Leave about a minute, rinse well.", "Can bleach towels, so use a light one."],
    notFor: ["Dry or easily irritated skin", "Broken or burning skin"],
    goodToKnow: ["Skipping it can bring the bumps back, so keep it in the routine once it works."],
    phases: twelve("illustrative"), expectedBy: 6, total: 12, pack: 8, acid: false,
  },
  ua4flora: {
    id: "ua4flora", name: "4% AHA BHA Underarm Roll On (Flora)", size: "75 ml", source: "page", url: URL,
    howTo: ["Roll on clean, dry underarms daily.", "Wait 10 to 15 minutes after shaving.", "Wait 6 to 12 hours after waxing."],
    notFor: ["Broken, raw or burning skin"],
    goodToKnow: [acidNote, "You will not see results in one month."],
    phases: underarmPhases("page", "You will not see results in one month."), expectedBy: 8, total: 12, pack: 10, acid: true,
  },
  ua4free: {
    id: "ua4free", name: "4% AHA BHA Underarm Roll On (Fragrance free)", size: "75 ml", source: "page", url: URL,
    howTo: ["Roll on clean, dry underarms daily.", "Wait 10 to 15 minutes after shaving.", "Wait 6 to 12 hours after waxing."],
    notFor: ["Broken, raw or burning skin"],
    goodToKnow: [acidNote, "You will not see results in one month."],
    phases: underarmPhases("page", "You will not see results in one month."), expectedBy: 8, total: 12, pack: 10, acid: true,
  },
  ua6: {
    id: "ua6", name: "6% AHA BHA Underarm Roll On (Flora)", size: "75 ml", source: "page", url: URL,
    howTo: ["Roll on clean, dry underarms daily.", "Wait 10 to 15 minutes after shaving.", "Wait 6 to 12 hours after waxing."],
    notFor: ["Skin that stings easily", "Never on broken or irritated skin"],
    goodToKnow: [acidNote, "Results within about 3 months, and they vary."],
    phases: underarmPhases("page", "Never use on broken or irritated skin."), expectedBy: 8, total: 12, pack: 10, acid: true,
  },
};

export const PATCH_TEST = "Patch test: dab a little on your inner arm, leave it to dry for 12 to 24 hours. Skip it if you see redness or itching.";

export interface Option { value: string; label: string }
export interface Question { id: string; text: string; options: Option[] }
export interface Concern { id: ConcernId; title: string; blurb: string; redFlags: string[]; questions: Question[] }

export const CONCERNS: Concern[] = [
  {
    id: "hair", title: "Hair fall or thin hair", blurb: "More hair coming out, or a wider parting",
    redFlags: ["My scalp has been red, sore or badly flaking for weeks, even with an anti-dandruff shampoo", "Painful, crusted or oozing patches on my scalp", "Round bald patches, or hair falling out very suddenly"],
    questions: [
      { id: "main", text: "What bothers you most?", options: [
        { value: "fall", label: "More hair coming out" }, { value: "thinning", label: "My parting looks wider, thinner" },
        { value: "dry", label: "Dry, frizzy, damaged hair" }, { value: "post", label: "Hair fall after a baby" }] },
      { id: "scalp", text: "How does your scalp react to new products?", options: [
        { value: "calm", label: "No problem" }, { value: "sensitive", label: "Gets itchy or sensitive easily" }] },
      { id: "amount", text: "How much hair are you losing?", options: [
        { value: "mild", label: "A little" }, { value: "moderate", label: "Clearly more than usual" }, { value: "heavy", label: "A lot, it worries me" }] },
    ],
  },
  {
    id: "dandruff", title: "Dandruff or itchy scalp", blurb: "Flakes, itching, a scalp that won't settle",
    redFlags: ["My scalp is swollen, painful or oozing", "Thick crusts or open sores on my scalp", "Hair coming out in patches along with the flaking", "A medicated shampoo has done nothing for 2 months or more"],
    questions: [
      { id: "severity", text: "How bad is it right now?", options: [
        { value: "mild", label: "A few flakes" }, { value: "moderate", label: "Visible flakes and regular itching" }, { value: "heavy", label: "Heavy flaking, constant itching" }] },
      { id: "dry", text: "Does your scalp feel dry or tight after washing?", options: [
        { value: "yes", label: "Yes" }, { value: "no", label: "No" }] },
      { id: "serum", text: "Would you like a leave-on serum too?", options: [
        { value: "no", label: "Shampoo only" }, { value: "yes", label: "Yes, add a serum" }] },
    ],
  },
  {
    id: "acne", title: "Body acne or rough bumps", blurb: "Back, chest, arms or legs",
    redFlags: ["Deep, painful lumps under the skin that last for weeks", "Open sores, or a rash that blisters or weeps", "Spots spreading fast, or a fever along with them"],
    questions: [
      { id: "type", text: "Which sounds more like yours?", options: [
        { value: "strawberry", label: "Rough, bumpy skin or dark dots (strawberry skin)" }, { value: "pimples", label: "Red pimples on back, chest or shoulders" }] },
      { id: "after", text: "How does your skin feel after a bath?", options: [
        { value: "dry", label: "Dry or tight" }, { value: "normal", label: "Normal or oily" }] },
      { id: "reacted", text: "Have actives ever dried out or burned your skin?", options: [
        { value: "yes", label: "Yes" }, { value: "no", label: "No, or not sure" }] },
    ],
  },
  {
    id: "underarm", title: "Underarm odour or darkness", blurb: "Smell, dark skin, or both",
    redFlags: ["Underarm skin that is broken, raw or burning right now", "A rash, blisters or weeping skin there", "A painful lump under my arm"],
    questions: [
      { id: "goal", text: "What would you like to fix?", options: [
        { value: "darkness", label: "Darkness" }, { value: "odour", label: "Odour" }, { value: "both", label: "Both" }] },
      { id: "reaction", text: "How does your skin react to new products?", options: [
        { value: "stings", label: "Stings or burns easily" }, { value: "unsure", label: "Not sure, haven't tried much" }, { value: "fine", label: "No problem so far" }] },
      { id: "removal", text: "How do you remove underarm hair?", options: [
        { value: "shave", label: "I shave often" }, { value: "wax", label: "Wax or thread" }, { value: "rarely", label: "Rarely" }] },
      { id: "scent", text: "Fragrance preference?", options: [
        { value: "scent", label: "A light scent" }, { value: "free", label: "Fragrance free" }] },
    ],
  },
];

/** Relative strength on skin or scalp (lower is gentler). "Gentler option" is offered only when it really is gentler. */
const STRENGTH: Record<string, number> = {
  biotin: 0, postGummies: 0, frizzSerum: 0, hairSerum: 1,
  zpto: 1, keto: 2,
  ceramide: 1, salicylic: 2, bpo: 3,
  ua4flora: 1, ua4free: 1, ua6: 2,
};
export const isGentler = (candidate: string, than: string) => (STRENGTH[candidate] ?? 9) < (STRENGTH[than] ?? 9);

export type Answers = Record<string, string>;
export interface Recommendation { productId: string; altId: string; whys: string[]; tips: string[]; consultNudge: boolean }

export function getConcern(id: ConcernId): Concern {
  return CONCERNS.find((c) => c.id === id) ?? CONCERNS[0]!;
}
export function labelFor(concern: Concern, qid: string, answers: Answers): string {
  const q = concern.questions.find((x) => x.id === qid);
  return q?.options.find((o) => o.value === answers[qid])?.label ?? "";
}
const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function recommend(concernId: ConcernId, a: Answers): Recommendation {
  const c = getConcern(concernId);
  const L = (q: string) => labelFor(c, q, a);
  const tips: string[] = [];
  let productId = "", altId = "";
  const consultNudge = false; // brief: quiz answers never trigger a consult
  const whys: string[] = [];

  if (concernId === "hair") {
    const main = a["main"];
    if (main === "post") {
      productId = "postGummies"; altId = "biotin";
      whys.push(`Your main concern is ${lc(L("main"))}, so this is made for that stage.`);
      tips.push("Nursing? Check with your doctor before any gummy.");
    } else if (main === "dry") {
      productId = "frizzSerum"; altId = "biotin";
      whys.push(`Your main concern is ${lc(L("main"))}, so this works on the lengths, not the roots.`);
    } else if (a["scalp"] === "sensitive") {
      productId = "biotin"; altId = "hairSerum";
      whys.push(`Your main concern is ${lc(L("main"))}.`, "Your scalp gets itchy or sensitive easily, so this puts nothing on it.");
      tips.push("If you try the serum later, patch test it first.");
    } else {
      productId = "hairSerum"; altId = "biotin";
      whys.push(`Your main concern is ${lc(L("main"))}, so this goes straight to the scalp.`, "Your scalp copes with new products, so a leave-in should suit you.");
    }
    whys.push(`You described your hair loss as “${lc(L("amount"))}”.`);
  } else if (concernId === "dandruff") {
    if (a["severity"] === "mild" || a["dry"] === "yes") {
      productId = "zpto"; altId = "keto";
      whys.push(`You described it as “${lc(L("severity"))}”.`, a["dry"] === "yes" ? "Your scalp feels dry or tight after washing, so this is the kinder pick." : "Mild flaking usually responds to this one.");
    } else {
      productId = "keto"; altId = "zpto";
      whys.push(`You described it as “${lc(L("severity"))}”, so a stronger anti-dandruff option fits.`, "Your scalp doesn't feel dry or tight, so it should cope well.");
    }
    if (a["serum"] === "yes") tips.push("Add the Anti-Dandruff Serum: leave it on at least 6 hours, then shampoo.");
    tips.push("Don't judge after one wash.");
  } else if (concernId === "acne") {
    const gentle = a["after"] === "dry" || a["reacted"] === "yes";
    const straw = a["type"] === "strawberry";
    whys.push(`Your concern: ${lc(L("type"))}.`);
    if (gentle) whys.push(a["after"] === "dry" ? "Your skin feels dry or tight after a bath, so it needs to hydrate too." : "Actives have bothered your skin before, so we went gentler.");
    else whys.push(`After a bath your skin feels ${lc(L("after"))}, so it can take a stronger wash.`);
    if (straw) { productId = gentle ? "ceramide" : "salicylic"; altId = gentle ? "salicylic" : "ceramide"; }
    else { productId = gentle ? "ceramide" : "bpo"; altId = gentle ? "bpo" : "ceramide"; }
  } else {
    const gentle = a["reaction"] !== "fine" || a["removal"] === "shave";
    const four = a["scent"] === "free" ? "ua4free" : "ua4flora";
    whys.push(a["goal"] === "both" ? "You want to fix both darkness and odour." : `You want to fix ${lc(L("goal"))}.`);
    if (gentle) {
      productId = four; altId = "ua6";
      whys.push(a["removal"] === "shave" ? "You shave often, so the gentler strength fits." : a["reaction"] === "stings" ? "Your skin stings or burns easily, so we started gentle." : "You haven't tried much yet, so we started gentle.");
      tips.push("If your skin stays calm but nothing has changed by about week 8, you can ask a doctor about the 6%.");
    } else if (a["goal"] === "odour") {
      productId = four; altId = "ua6";
      whys.push("For odour alone, the 4% is enough.");
    } else {
      productId = "ua6"; altId = four;
      whys.push("Your skin hasn't reacted badly to products so far, so it can likely take the 6%.");
    }
    whys.push(a["scent"] === "free" ? "You prefer fragrance free." : "You prefer a light scent.");
  }
  return { productId, altId, whys, tips, consultNudge };
}

export type CheckStatus = "better" | "same" | "worse" | "irritated";
export type ResponseKind = "better" | "same-ok" | "same-late" | "worse" | "irritated";
export function responseKind(status: CheckStatus, week: number, expectedBy: number): ResponseKind {
  if (status === "same") return week <= expectedBy ? "same-ok" : "same-late";
  return status;
}
export function currentPhase(p: Product, week: number): Phase {
  return p.phases.find((ph) => week >= ph.from && week <= ph.to) ?? p.phases[p.phases.length - 1]!;
}
export function nextPhase(p: Product, week: number): Phase | undefined {
  return p.phases.find((ph) => ph.from > week);
}

/** Consult shows only in the brief's listed cases (red flags are handled before the quiz). */
export function showConsult(kind: ResponseKind, prev: CheckStatus | undefined, hasGentler: boolean, week: number, expectedBy: number): boolean {
  const prevBad = prev === "worse" || prev === "irritated";
  if (kind === "same-late") return week > expectedBy + 4;
  if (kind === "worse") return prevBad;
  if (kind === "irritated") return prevBad || !hasGentler;
  return false;
}
