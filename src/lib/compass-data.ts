// All Compass content and recommendation rules. Plain deterministic data, no AI.
// Copy style: warm, second person, sentence case, British spelling, full stops on full sentences.
export type Source = "page" | "illustrative";
export type ConcernId = "hair" | "dandruff" | "acne" | "underarm" | "heels" | "sleep";

export interface Phase { from: number; to: number; title: string; text: string; source: Source }
export interface Product {
  id: string; name: string; size: string; source: Source; url: string;
  howTo: string[]; notFor: string[]; goodToKnow: string[];
  phases: Phase[]; expectedBy: number; total: number; pack: number; acid: boolean;
  /** Taken by mouth (gummies), so skin-care advice like "rinse the area" never applies. */
  oral?: boolean;
}

const twelve = (src: Source): Phase[] => [
  { from: 1, to: 4, title: "Your skin is settling in", text: "Bumps rarely change in the first few weeks, and that's completely normal. Keep going daily.", source: src },
  { from: 5, to: 8, title: "Starting to feel smoother", text: "Many people notice smoother skin around now.", source: "illustrative" },
  { from: 9, to: 12, title: "A fair time to judge", text: "By now, you'll have a real sense of how it's working for you.", source: src },
];
const gummyPhases = (src: Source): Phase[] => [
  { from: 1, to: 8, title: "Building the habit", text: "Nothing visible yet, and that's expected. For now, the goal is simply not to miss days.", source: src },
  { from: 9, to: 16, title: "Hair may feel stronger", text: "Results can take up to 3 months, so this is when changes usually begin.", source: src },
  { from: 17, to: 24, title: "The long game", text: "Steady use is what keeps the results going.", source: src },
];
const underarmPhases = (src: Source, first: string): Phase[] => [
  { from: 1, to: 4, title: "Still early days", text: first, source: src },
  { from: 5, to: 8, title: "First small changes", text: "You may start to notice small changes.", source: src },
  { from: 9, to: 12, title: "A fair time to judge", text: "Around 3 months is when results are at their best.", source: src },
];
const acidNote = "It contains an exfoliating acid, so it's worth doing a quick patch test first.";
const keepGoing = "Bumps can come back if you stop, so it's worth keeping it in your routine once it's working.";
const underarmHow = ["Roll it onto clean, dry underarms once a day.", "Let it dry fully before dressing."];

export const PRODUCTS: Record<string, Product> = {
  hairSerum: {
    id: "hairSerum", name: "Advanced Hair Growth Serum", size: "25 ml roll-on", source: "page", url: "https://bebodywise.com/product/hair-growth-serum-roll-on",
    howTo: ["Roll it onto your scalp twice a day.", "Massage gently for about 2 minutes.", "Leave it in. There's no need to rinse."],
    notFor: ["Your scalp is sore, broken or flaring up.", "Your scalp reacts easily and you haven't done a patch test yet."],
    goodToKnow: ["Results usually take about 3 months, so be patient with it."],
    phases: [
      { from: 1, to: 4, title: "Nothing visible yet", text: "Results take about 3 months, so a quiet first month is completely normal.", source: "page" },
      { from: 5, to: 8, title: "Baby hairs may appear", text: "Have a look along your hairline and parting.", source: "page" },
      { from: 9, to: 12, title: "Less thinning", text: "Compare with how things looked when you started.", source: "page" },
      { from: 13, to: 16, title: "More volume", text: "Keep your routine going to build on it.", source: "page" },
    ], expectedBy: 8, total: 16, pack: 5, acid: false,
  },
  biotin: {
    id: "biotin", name: "Biotin Hair Gummies", size: "30 gummies", source: "page", url: "https://bebodywise.com/product/hair-health-gummies",
    howTo: ["Have one gummy a day.", "It's best taken after a meal."],
    notFor: ["You're nursing and haven't checked with your doctor yet.", "You've been advised to avoid supplements."],
    goodToKnow: ["Nothing goes on your scalp.", "The product page suggests a 3-month routine for visible results.", "It's vegetarian, with no added refined sugar."],
    phases: gummyPhases("page"), expectedBy: 12, total: 24, pack: 4, acid: false, oral: true,
  },
  postGummies: {
    id: "postGummies", name: "Hair Gummies for Post-Pregnancy Hair Fall", size: "30 gummies", source: "illustrative", url: "https://bebodywise.com/product/biotin-hair-gummies-breastfeeding-moms-30n-xp",
    howTo: ["Have one gummy a day, after a meal."],
    notFor: ["You've been advised to avoid supplements.", "You're nursing and haven't checked with your doctor yet."],
    goodToKnow: ["Hair fall after having a baby is very common, and it often settles with time."],
    phases: gummyPhases("illustrative"), expectedBy: 12, total: 24, pack: 4, acid: false, oral: true,
  },
  frizzSerum: {
    id: "frizzSerum", name: "Frizz Control and Damage Repair Hair Serum", size: "100 ml", source: "illustrative", url: "https://bebodywise.com/product/anti-frizz-serum",
    howTo: ["Smooth a few drops through damp or dry lengths.", "Keep it away from your scalp."],
    notFor: ["You're looking for something for your scalp.", "Your hair is falling from the roots (this one is for the lengths)."],
    goodToKnow: ["You'll feel the difference first and see it a little later."],
    phases: [
      { from: 1, to: 2, title: "Softer and shinier", text: "Your hair should feel softer and look shinier.", source: "illustrative" },
      { from: 3, to: 8, title: "Gradual repair", text: "With steady use, your ends should look healthier.", source: "illustrative" },
    ], expectedBy: 2, total: 8, pack: 6, acid: false,
  },
  keto: {
    id: "keto", name: "1% Ketoconazole Anti-Dandruff Shampoo", size: "250 ml", source: "page", url: "https://bebodywise.com/product/1-ketoconazole-dandruff-shampoo-250ml",
    howTo: ["Wet your hair.", "Massage about a teaspoon into your scalp.", "Leave it on for 1 to 2 minutes, then rinse."],
    notFor: ["Your scalp feels very dry or tight.", "The skin on your scalp is broken or raw."],
    goodToKnow: ["Use it for at least 12 weeks for lasting results.", "One wash won't tell you much, so give it a few weeks."],
    phases: [
      { from: 1, to: 2, title: "First signs of change", text: "Usually after 2 or 3 washes.", source: "page" },
      { from: 3, to: 4, title: "Itching and flakes ease", text: "Your scalp should start to feel calmer.", source: "page" },
      { from: 5, to: 8, title: "A calmer scalp", text: "Keep your routine steady.", source: "page" },
      { from: 9, to: 12, title: "Staying in control", text: "Using it for at least 12 weeks helps keep dandruff away.", source: "page" },
    ], expectedBy: 4, total: 12, pack: 8, acid: false,
  },
  zpto: {
    id: "zpto", name: "1% ZPTO Anti-Dandruff Shampoo", size: "200 ml", source: "page", url: "https://bebodywise.com/product/1-zpto-anti-dandruff-shampoo",
    howTo: ["Massage it into a wet scalp.", "Leave it on for 2 to 3 minutes, then rinse."],
    notFor: ["The skin on your scalp is broken or raw."],
    goodToKnow: ["One wash won't tell you much, so give it a few weeks."],
    phases: [
      { from: 1, to: 2, title: "Fewer flakes", text: "Usually about 3 washes in.", source: "page" },
      { from: 3, to: 8, title: "Keeping it steady", text: "Regular washes help keep the flakes away.", source: "illustrative" },
    ], expectedBy: 2, total: 8, pack: 6, acid: false,
  },
  salicylic: {
    id: "salicylic", name: "1% Salicylic Acid Body Wash", size: "250 ml", source: "page", url: "https://bebodywise.com/product/1-salicylic-acid-body-wash",
    howTo: ["Use it on wet skin in gentle circles, then rinse well.", "For the best results, use it daily for 3 months."],
    notFor: ["Your skin is very dry.", "Your skin is broken or burning."],
    goodToKnow: [acidNote, keepGoing],
    phases: twelve("page"), expectedBy: 8, total: 12, pack: 8, acid: true,
  },
  ceramide: {
    id: "ceramide", name: "1% Salicylic Ceramide Body Wash", size: "250 ml", source: "illustrative", url: "https://bebodywise.com/product/salicylic-ceramide-bodywash",
    howTo: ["Use it daily in the shower.", "It exfoliates and hydrates at the same time.", "Pat your skin dry rather than rubbing."],
    notFor: ["Your skin is broken or burning."],
    goodToKnow: [acidNote, keepGoing],
    phases: twelve("illustrative"), expectedBy: 8, total: 12, pack: 8, acid: true,
  },
  ua4flora: {
    id: "ua4flora", name: "4% AHA BHA Underarm Roll On (Flora)", size: "75 ml", source: "page", url: "https://bebodywise.com/product/4-aha-bha-underarm-rollon-75",
    howTo: underarmHow,
    notFor: ["Your skin is broken, raw or burning."],
    goodToKnow: [acidNote, "It's normal not to see results in the first month."],
    phases: underarmPhases("page", "It's normal not to see results in the first month."), expectedBy: 8, total: 12, pack: 10, acid: true,
  },
  ua4free: {
    id: "ua4free", name: "4% AHA BHA Underarm Roll On (Fragrance-free)", size: "75 ml", source: "page", url: "https://bebodywise.com/product/4-aha-bha-underarm-rollon-75",
    howTo: underarmHow,
    notFor: ["Your skin is broken, raw or burning."],
    goodToKnow: [acidNote, "It's normal not to see results in the first month."],
    phases: underarmPhases("page", "It's normal not to see results in the first month."), expectedBy: 8, total: 12, pack: 10, acid: true,
  },
  ua6: {
    id: "ua6", name: "6% AHA BHA Underarm Roll On (Flora)", size: "75 ml", source: "page", url: "https://bebodywise.com/product/6-aha-bha-underarm-roll-on-flora-75ml",
    howTo: underarmHow,
    notFor: ["Your skin stings easily.", "Your skin is broken or irritated."],
    goodToKnow: [acidNote, "Results usually show within about 3 months, and they vary from person to person."],
    phases: underarmPhases("page", "Remember to skip it on broken or irritated skin."), expectedBy: 8, total: 12, pack: 10, acid: true,
  },
  urea20: {
    id: "urea20", name: "20% Urea Foot Roll On", size: "75 ml", source: "page", url: "https://bebodywise.com/product/20-urea-roll-on-75ml",
    howTo: ["Wash your feet and pat them dry.", "Roll it on, massage gently and let it dry fully.", "Use it once a day. The product page suggests 3 months for the best results."],
    notFor: ["Your cracks are bleeding or open.", "Your skin reacts to menthol or fragrance (it contains both)."],
    goodToKnow: ["Do a quick patch test on your forearm first: leave it on for 15 to 20 minutes (no longer than 30), and wash it off if it itches, burns or turns red.", "It's made with 20% urea, lactic acid and vitamin E."],
    phases: [
      { from: 1, to: 2, title: "Softer skin first", text: "Your skin will usually feel softer before the cracks look any different.", source: "illustrative" },
      { from: 3, to: 8, title: "Roughness and small cracks ease", text: "Check the edges of your heels in the same light each week.", source: "illustrative" },
      { from: 9, to: 12, title: "A fair time to judge", text: "The product page suggests daily use for 3 months.", source: "page" },
    ], expectedBy: 4, total: 12, pack: 8, acid: false,
  },
  urea30: {
    id: "urea30", name: "30% Urea Foot Roll On", size: "50 ml", source: "page", url: "https://bebodywise.com/product/30-urea-foot-roll-on",
    howTo: ["Wash your feet and pat them dry.", "Roll it on, massage gently and let it dry fully.", "Use it twice a day until the cracks and roughness visibly ease."],
    notFor: ["Your cracks are bleeding or open.", "Your heels are only mildly dry, with no cracks (the 20% will be enough)."],
    goodToKnow: ["It's made for severe dryness and deep cracks, with 30% urea plus lactic and glycolic acids.", "The product page describes it as zero-grease and non-sticky."],
    phases: [
      { from: 1, to: 2, title: "Hard skin softens", text: "Thick, hard skin usually softens first.", source: "illustrative" },
      { from: 3, to: 6, title: "Cracks look smaller", text: "Check your deepest crack in the same light each week.", source: "illustrative" },
      { from: 7, to: 12, title: "Easing off", text: "The product page suggests using it twice a day until the cracks and roughness visibly ease.", source: "page" },
    ], expectedBy: 4, total: 12, pack: 5, acid: true,
  },
  magnesium: {
    id: "magnesium", name: "5-in-1 Magnesium Gummies with Glycinate & Vitamin D3", size: "60 gummies (about 30 days)", source: "page", url: "https://bebodywise.com/product/magnesium-glycinate-gummies-60n",
    howTo: ["Have 2 gummies after a meal.", "Take them 1 to 2 hours before bed.", "The product page suggests 3 months for the best results."],
    notFor: ["You're pregnant, nursing or on regular medication and haven't checked with your doctor yet."],
    goodToKnow: ["It has no added sugar. The mixed-berry sweetness comes from inulin, a prebiotic fibre.", "It's non-habit forming."],
    phases: [
      { from: 1, to: 4, title: "Building the routine", text: "Take it at the same time each evening. Changes to sleep are usually gradual.", source: "illustrative" },
      { from: 5, to: 8, title: "Settling in", text: "Some people start to notice they unwind a little more easily.", source: "illustrative" },
      { from: 9, to: 16, title: "A fair time to judge", text: "The product page suggests 3 to 4 months for a noticeable difference.", source: "page" },
    ], expectedBy: 12, total: 16, pack: 4, acid: false, oral: true,
  },
};

export const PATCH_TEST = "Patch test first: dab a little on your inner arm and leave it for 12 to 24 hours. If you notice any redness or itching, it's best to skip it.";

export interface Option { value: string; label: string }
export interface Question { id: string; text: string; options: Option[] }
export interface Concern { id: ConcernId; title: string; blurb: string; redFlags: string[]; questions: Question[] }

export const CONCERNS: Concern[] = [
  {
    id: "hair", title: "Hair fall or thinning hair", blurb: "More hair coming out, or a wider parting",
    redFlags: ["Your scalp has been red, sore or very flaky for weeks, even with an anti-dandruff shampoo", "Painful, crusted or oozing patches on your scalp", "Round bald patches, or hair falling out very suddenly"],
    questions: [
      { id: "main", text: "What's bothering you most?", options: [
        { value: "fall", label: "More hair coming out than usual" }, { value: "thinning", label: "My parting looks wider, or my hair feels thinner" },
        { value: "dry", label: "Dry, frizzy or damaged hair" }, { value: "post", label: "Hair fall after having a baby" }] },
      { id: "scalp", text: "How does your scalp usually react to new products?", options: [
        { value: "calm", label: "It's usually fine" }, { value: "sensitive", label: "It can get itchy or sensitive" }] },
      { id: "amount", text: "How much hair would you say you're losing?", options: [
        { value: "mild", label: "A little more than usual" }, { value: "moderate", label: "Noticeably more than usual" }, { value: "heavy", label: "Quite a lot, and it's worrying me" }] },
      { id: "gummy", text: "Would you also like a daily hair gummy?", options: [
        { value: "yes", label: "Yes, I'd like one" }, { value: "no", label: "No, one product is enough" }] },
    ],
  },
  {
    id: "dandruff", title: "Dandruff or an itchy scalp", blurb: "Flakes, itching, or a scalp that won't settle",
    redFlags: ["Your scalp is swollen, painful or oozing", "Thick crusts or open sores on your scalp", "Hair coming out in patches along with the flaking", "A medicated shampoo hasn't helped after 2 months or more"],
    questions: [
      { id: "severity", text: "How is your scalp at the moment?", options: [
        { value: "mild", label: "A few flakes now and then" }, { value: "moderate", label: "Visible flakes and regular itching" }, { value: "heavy", label: "Lots of flakes and constant itching" }] },
      { id: "dry", text: "Does your scalp feel dry or tight after washing?", options: [
        { value: "yes", label: "Yes, it does" }, { value: "no", label: "No, it feels fine" }] },
      { id: "serum", text: "Would you like to add a leave-on serum?", options: [
        { value: "no", label: "Just a shampoo, please" }, { value: "yes", label: "Yes, I'd like a serum too" }] },
    ],
  },
  {
    id: "acne", title: "Body acne or rough bumps", blurb: "On your back, chest, arms or legs",
    redFlags: ["Deep, painful lumps under the skin that last for weeks", "Open sores, or a rash that blisters or weeps", "Spots spreading quickly, or a fever along with them"],
    questions: [
      { id: "type", text: "Which of these sounds more like yours?", options: [
        { value: "strawberry", label: "Rough, bumpy skin or tiny dark dots (sometimes called strawberry skin)" }, { value: "pimples", label: "Red spots on my back, chest or shoulders" }] },
      { id: "after", text: "How does your skin usually feel after a shower?", options: [
        { value: "dry", label: "A little dry or tight" }, { value: "normal", label: "Comfortable, or a bit oily" }] },
      { id: "reacted", text: "Have exfoliating or acne products ever dried out or stung your skin?", options: [
        { value: "yes", label: "Yes, they have" }, { value: "no", label: "No, or I'm not sure" }] },
    ],
  },
  {
    id: "underarm", title: "Underarm odour or darkness", blurb: "Odour, darker skin, or both",
    redFlags: ["Underarm skin that's broken, raw or burning right now", "A rash, blisters or weeping skin there", "A painful lump under your arm"],
    questions: [
      { id: "goal", text: "What would you like to improve?", options: [
        { value: "darkness", label: "Darker skin" }, { value: "odour", label: "Odour" }, { value: "both", label: "Both" }] },
      { id: "reaction", text: "How does your skin usually react to new products?", options: [
        { value: "stings", label: "It stings or burns easily" }, { value: "unsure", label: "I'm not sure yet" }, { value: "fine", label: "It's usually fine" }] },
      { id: "removal", text: "How do you usually remove underarm hair?", options: [
        { value: "shave", label: "I shave often" }, { value: "wax", label: "I wax or thread" }, { value: "rarely", label: "Rarely or never" }] },
      { id: "scent", text: "Do you have a fragrance preference?", options: [
        { value: "scent", label: "A light scent" }, { value: "free", label: "Fragrance-free" }] },
    ],
  },
  {
    id: "heels", title: "Dry or cracked heels", blurb: "Rough skin, cracks, or both",
    redFlags: ["Cracks that bleed, ooze, or look red, warm and swollen", "Diabetes or poor circulation, along with cracks or sores on your feet", "Foot pain that makes walking difficult"],
    questions: [
      { id: "state", text: "How would you describe your heels?", options: [
        { value: "dry", label: "Dry and rough, without real cracks" }, { value: "cracked", label: "Some visible cracks" }, { value: "deep", label: "Deep cracks and thick, hard skin" }] },
      { id: "routine", text: "How often could you realistically apply something to your feet?", options: [
        { value: "once", label: "Once a day, at bedtime" }, { value: "twice", label: "Twice a day works for me" }] },
      { id: "feel", text: "How do you feel about products that leave a slight film on your skin?", options: [
        { value: "fine", label: "That's fine with me" }, { value: "sticky", label: "I'd rather avoid anything sticky" }] },
    ],
  },
  {
    id: "sleep", title: "Sleep and winding down", blurb: "Trouble switching off, or waking up tired",
    redFlags: ["Loud snoring, gasping or pauses in your breathing while you sleep", "Sleeping badly most nights for 3 months or more", "Feeling very low or anxious most days, and it's affecting your sleep"],
    questions: [
      { id: "issue", text: "What's getting in the way of good sleep?", options: [
        { value: "unwind", label: "It's hard to switch off at night" }, { value: "wake", label: "I wake up during the night" }, { value: "tired", label: "I sleep, but still wake up tired" }] },
      { id: "timing", text: "When could you realistically take something in the evening?", options: [
        { value: "early", label: "An hour or two before bed" }, { value: "late", label: "Usually just before I sleep" }] },
      { id: "health", text: "Are you pregnant, nursing or taking any regular medication?", options: [
        { value: "no", label: "No" }, { value: "yes", label: "Yes" }] },
    ],
  },
];

/** Relative strength on skin or scalp (lower is gentler). "Gentler option" is offered only when it really is gentler. */
const STRENGTH: Record<string, number> = {
  biotin: 0, postGummies: 0, frizzSerum: 0, hairSerum: 1,
  zpto: 1, keto: 2,
  ceramide: 1, salicylic: 2,
  ua4flora: 1, ua4free: 1, ua6: 2,
  urea20: 1, urea30: 2,
  magnesium: 0,
};
export const isGentler = (candidate: string, than: string) => (STRENGTH[candidate] ?? 9) < (STRENGTH[than] ?? 9);
export const strengthOf = (id: string) => STRENGTH[id] ?? 0;

/**
 * The look-alike products for each concern, for the "How it compares" card and the shelf reveal.
 * Tags and "best for" lines restate facts already used above (product pages and the matching rules).
 */
export interface Variant { id: string; short: string; tags: string[]; bestFor: string }
export const FAMILY: Record<ConcernId, Variant[]> = {
  hair: [
    { id: "hairSerum", short: "Hair Growth Serum", tags: ["Scalp roll-on", "Twice a day"], bestFor: "Hair fall or a wider parting, on a scalp that handles new products well." },
    { id: "biotin", short: "Biotin Hair Gummies", tags: ["Daily gummy", "Nothing on the scalp"], bestFor: "A scalp that gets itchy or sensitive, or alongside the serum." },
    { id: "postGummies", short: "Post-Pregnancy Hair Gummies", tags: ["Daily gummy"], bestFor: "Hair fall after having a baby." },
    { id: "frizzSerum", short: "Frizz Control Serum", tags: ["For the lengths", "Leave-in"], bestFor: "Dry, frizzy or damaged lengths, rather than hair fall." },
  ],
  dandruff: [
    { id: "zpto", short: "1% ZPTO Shampoo", tags: ["Zinc pyrithione", "200 ml"], bestFor: "A few flakes now and then, or a scalp that feels dry after washing." },
    { id: "keto", short: "1% Ketoconazole Shampoo", tags: ["Ketoconazole", "250 ml"], bestFor: "Visible flakes and regular itching, on a scalp that doesn't feel dry." },
  ],
  acne: [
    { id: "ceramide", short: "Salicylic Ceramide Body Wash", tags: ["Exfoliates", "Hydrates"], bestFor: "Skin that feels dry after a shower, or that exfoliants have bothered before." },
    { id: "salicylic", short: "Salicylic Acid Body Wash", tags: ["Exfoliates"], bestFor: "Skin that feels comfortable, or a bit oily, after a shower." },
  ],
  underarm: [
    { id: "ua4flora", short: "4% Roll On (Flora)", tags: ["4% AHA BHA", "Light scent"], bestFor: "A gentle start: skin that stings easily, frequent shaving, or odour on its own." },
    { id: "ua4free", short: "4% Roll On (Fragrance-free)", tags: ["4% AHA BHA", "No fragrance"], bestFor: "The same gentle strength, if you'd rather skip fragrance." },
    { id: "ua6", short: "6% Roll On (Flora)", tags: ["6% AHA BHA", "Light scent"], bestFor: "Darker underarm skin that usually handles new products well." },
  ],
  heels: [
    { id: "urea20", short: "20% Urea Foot Roll On", tags: ["Once a day", "75 ml"], bestFor: "Dry, rough heels and visible cracks." },
    { id: "urea30", short: "30% Urea Foot Roll On", tags: ["Twice a day", "Zero-grease"], bestFor: "Deep cracks and thick, hard skin, if you can apply it twice a day." },
  ],
  sleep: [
    { id: "magnesium", short: "Magnesium Gummies", tags: ["2 gummies", "Before bed"], bestFor: "Winding down, waking in the night, or waking up tired." },
  ],
};

export type Answers = Record<string, string>;
export interface Recommendation { productId: string; altId: string; whys: string[]; tips: string[]; consultNudge: boolean }

export function getConcern(id: ConcernId): Concern {
  return CONCERNS.find((c) => c.id === id) ?? CONCERNS[0]!;
}
export function labelFor(concern: Concern, qid: string, answers: Answers): string {
  const q = concern.questions.find((x) => x.id === qid);
  return q?.options.find((o) => o.value === answers[qid])?.label ?? "";
}

export function recommend(concernId: ConcernId, a: Answers): Recommendation {
  const tips: string[] = [];
  let productId = "", altId = "";
  const consultNudge = false; // brief: quiz answers never trigger a consult
  const whys: string[] = [];

  if (concernId === "hair") {
    const main = a["main"];
    const said = main === "thinning" ? "You mentioned your parting looks wider and your hair feels thinner" : "You mentioned more hair coming out than usual";
    if (main === "post") {
      productId = "postGummies"; altId = "biotin";
      whys.push("Hair fall after having a baby is very common, and this is made especially for that stage.");
      tips.push("If you're nursing, it's a good idea to check with your doctor before starting any supplement.");
    } else if (main === "dry") {
      productId = "frizzSerum"; altId = "biotin";
      whys.push("Since dry, frizzy hair is your main concern, this works on the lengths rather than the roots.");
    } else if (a["scalp"] === "sensitive") {
      productId = "biotin"; altId = "hairSerum";
      whys.push(`${said}.`, "As your scalp can get itchy or sensitive, we've started with something that doesn't go on it.");
      tips.push("If you'd like to try the serum later, do a patch test first.");
    } else {
      productId = "hairSerum"; altId = "biotin";
      whys.push(`${said}, so a scalp serum can work right where it's needed.`, "Your scalp usually handles new products well, so a leave-in should suit you.");
    }
    if (a["gummy"] === "yes" && (productId === "hairSerum" || productId === "frizzSerum")) {
      whys.push("You'd also like a daily gummy, so we've suggested one to go alongside it.");
      tips.push("Add Biotin Hair Gummies alongside your serum: one a day after a meal. The product page suggests 3 months for visible results.");
    }
  } else if (concernId === "dandruff") {
    if (a["severity"] === "mild" || a["dry"] === "yes") {
      productId = "zpto"; altId = "keto";
      whys.push(a["dry"] === "yes" ? "Your scalp tends to feel dry or tight after washing, so we've picked the gentler shampoo." : "For a few flakes now and then, this lighter shampoo is usually all you need.");
    } else {
      productId = "keto"; altId = "zpto";
      whys.push(a["severity"] === "heavy" ? "With lots of flakes and constant itching, a stronger anti-dandruff shampoo should help." : "With visible flakes and regular itching, a stronger anti-dandruff shampoo should help.",
        "Your scalp doesn't feel dry after washing, so it should handle this well.");
    }
    if (a["serum"] === "yes") tips.push("You can add the Anti-Dandruff Serum too: leave it on for at least 6 hours, then shampoo.");
  } else if (concernId === "acne") {
    const gentle = a["after"] === "dry" || a["reacted"] === "yes";
    const straw = a["type"] === "strawberry";
    whys.push(straw ? "You mentioned rough, bumpy skin or tiny dark dots." : "You mentioned red spots on your back, chest or shoulders.");
    if (gentle) whys.push(a["after"] === "dry" ? "Your skin can feel dry after a shower, so we've chosen one that hydrates as it works." : "Exfoliating products have bothered your skin before, so we've gone gentler.");
    else whys.push("Your skin usually feels comfortable after a shower, so it should handle a stronger wash.");
    if (straw) { productId = gentle ? "ceramide" : "salicylic"; altId = gentle ? "salicylic" : "ceramide"; }
    else { productId = gentle ? "ceramide" : "salicylic"; altId = gentle ? "salicylic" : "ceramide"; }
  } else if (concernId === "sleep") {
    productId = "magnesium"; altId = "";
    whys.push(a["issue"] === "wake" ? "You mentioned waking up during the night, and the product page describes it as supporting restful sleep."
      : a["issue"] === "tired" ? "You mentioned waking up tired, and the product page describes magnesium as helping to reduce tiredness and fatigue."
      : "You find it hard to switch off at night, and the product page describes it as helping you unwind.");
    if (a["timing"] === "early") whys.push("Taking it an hour or two before bed is exactly how it's meant to be used.");
    else {
      whys.push("You usually remember just before you sleep, so we've added a tip to make the timing easier.");
      tips.push("Try pairing it with dinner: the product page suggests taking it after a meal, 1 to 2 hours before bed.");
    }
    if (a["health"] === "yes") tips.push("As you're pregnant, nursing or taking regular medication, please check with your doctor before starting.");
  } else if (concernId === "heels") {
    const strong = a["state"] === "deep" && a["routine"] === "twice";
    productId = strong ? "urea30" : "urea20"; altId = strong ? "urea20" : "urea30";
    if (strong) whys.push("Deep cracks and thick skin are exactly what the 30% is made for.", "You can manage twice a day, which is how the 30% works best.");
    else if (a["state"] === "deep") {
      whys.push("The 30% is made for deep cracks, but it's meant to be used twice a day.", "A product that fits easily into your day will do more than a stronger one that's hard to keep up with, so we've started with the 20%.");
      tips.push("If your cracks are still deep after about 4 weeks and twice a day becomes possible, the 30% is there as a stronger option.");
    } else {
      whys.push(a["state"] === "dry" ? "For dry, rough heels without real cracks, the everyday 20% is all you need." : "The 20% is made for visible cracks like yours.");
      whys.push(a["routine"] === "once" ? "It only needs to go on once a day, which fits nicely with your routine." : "It only needs once a day, so it's easy to keep up.");
    }
    if (a["feel"] === "sticky") {
      whys.push(strong ? "You'd rather avoid sticky products, and the product page describes this one as zero-grease." : "You'd rather avoid sticky products, so here's a simple way to use it without the mess.");
      tips.push("Apply it at bedtime and let it dry fully before your feet touch the floor, socks or sheets, as it can transfer while it's still wet.");
    }
  } else {
    const gentle = a["reaction"] !== "fine" || a["removal"] === "shave";
    const four = a["scent"] === "free" ? "ua4free" : "ua4flora";
    whys.push(a["goal"] === "both" ? "You'd like help with both darker skin and odour." : a["goal"] === "odour" ? "You'd like help with odour." : "You'd like help with darker underarm skin.");
    if (gentle) {
      productId = four; altId = "ua6";
      whys.push(a["removal"] === "shave" ? "Because you shave often, your skin is already working hard, so we've started with the gentler strength."
        : a["reaction"] === "stings" ? "As your skin can sting easily, we've started with the gentler strength."
        : "Since you haven't tried many products yet, the gentler strength is a comfortable place to start.");
      tips.push("If your skin stays comfortable but you haven't noticed a change by about week 8, you could ask a doctor whether the 6% might suit you.");
    } else if (a["goal"] === "odour") {
      productId = four; altId = "ua6";
      whys.push("For odour on its own, the 4% is all you need.");
    } else if (a["scent"] === "free") {
      // The 6% only comes in a light Flora scent, so a fragrance-free preference wins.
      productId = "ua4free"; altId = "ua6";
      whys.push("Your skin usually handles new products well, but the stronger 6% only comes with a light scent, so we've picked the fragrance-free 4%.");
    } else {
      productId = "ua6"; altId = four;
      whys.push("Your skin usually handles new products well, so it should be comfortable with the 6%.");
    }
    const scentExplained = productId === "ua4free" && a["reaction"] === "fine" && a["removal"] !== "shave" && a["goal"] !== "odour";
    if (productId === "ua6") whys.push("It comes with a light scent, which you said you like.");
    else if (!scentExplained) whys.push(a["scent"] === "free" ? "We've picked the fragrance-free version, as you prefer." : "We've picked the version with a light scent, as you prefer.");
    if (a["removal"] === "shave") tips.push("After shaving, wait 10 to 15 minutes before applying.");
    if (a["removal"] === "wax") tips.push("After waxing, wait 6 to 12 hours before applying.");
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
