# Glowpath Product Compass

Build a mobile-first web app called "Compass", a concept prototype for the Mosaic Fellowship application, for the Indian women's wellness brand Be Bodywise (use the name as text only; do NOT recreate their logo or brand assets). No backend, no login. Save everything in localStorage, wrapped in try/catch so the app works if storage is blocked.

## The problem it solves
Customers pick hair/skin products alone, then can't tell if the product is working. They pick the wrong variant, or judge the right one too early and quit before it works. The app does three jobs: MATCH (one right product, with the reason), EXPECT (what each week should look like), CHECK IN (one tap a week, with safe next steps).

## Theme and feel (replace this block if you want a different look)
Fresh, bright, modern and a little playful. Not clinical, not beige.
- Background: clean white with a very soft blush tint (#FFF7F7). Cards: white, 20px radius, soft shadow, thin border.
- Accent: vivid coral-pink (#FF4F6D) for primary buttons and highlights. Secondary: deep plum (#2B1B3D) for text and headings. Success: fresh green (#22A06B). Caution: warm amber (#F5A524). Stop: red (#E5484D).
- Each of the 4 concerns gets its own soft pastel colour and a simple line icon (no stock photos, no emoji).
- Typography: "Plus Jakarta Sans" for headings (bold, tight), "Inter" for body. Large, confident headings; generous spacing; 16px minimum body text.
- Big thumb-friendly buttons (min 52px), primary button sticky at the bottom of the screen on long pages. Smooth 200ms transitions between screens, a subtle progress bar in the quiz, and a gentle "you are here" pulse on the timeline. Respect prefers-reduced-motion.
- Looks great at 375px wide first, then centred max-width 560px on desktop. Support light mode and dark mode.
- Tone of voice: warm, plain, kind, never salesy, never medical-sounding.

## Screens and flow
1. LANDING: headline "Pick the right one. Know what to expect. Don't quit too soon." One-line problem. A small visual strip: a week 1 to week 12 bar with "Most people quit here" at week 1 and "Results start to show" around weeks 8 to 12. Primary button "Find what's right for you". Secondary text link "Skip ahead: see a plan at week 3" (loads a demo plan). Footer on every screen: "Concept prototype built for the Mosaic Fellowship application, using the Be Bodywise name. Not affiliated with or endorsed by Be Bodywise. Guidance, not medical advice. Your answers stay on this device."
2. CONCERN PICKER: 4 cards: Hair fall or thin hair / Dandruff or itchy scalp / Body acne or rough bumps / Underarm odour or darkness.
3. SAFETY CHECK (per concern, before any quiz): "Do any of these sound like you?" with checkboxes. If any is ticked, go to a CONSULT screen ("Please check with a doctor first", explain a product may not fix it or may worsen it, button "Open Be Bodywise to book a consult" linking to https://bebodywise.com in a new tab). Never recommend a product in that case. If none ticked, continue.
4. QUIZ: one question per screen, progress bar, back link.
5. RESULT: ONE recommended product (name, size), "Why it fits you" bullets that quote the user's own answers, "How to use it", "Not for you if" list (amber), "Good to know", a collapsed "Gentler option" button that swaps in the alternative product, and a "Not sure? Talk to a doctor first" link. If the answers suggest it, a soft nudge to consult. Sticky button: "What to expect, week by week".
6. EXPECT: the week-by-week timeline for the chosen product as a vertical stepper. Each step has a badge: green "From the Be Bodywise product page" or amber "Illustrative". Note: "Everyone is different. This is a guide, not a promise." Sticky button "Start my plan".
7. PLAN HOME: product name, "Week N of about X" with progress bar and the current phase. Weekly check-in with four big buttons: Better, Same, Worse, Irritated, plus an optional 140-character note (stays on device). Then the timeline with "You are here". Then a list of past check-ins as small pills. "Start over" link.
8. RESPONSES to a check-in:
   - Better: "Good sign, keep going" and name the next milestone.
   - Same, at or before the expected-by week: "No change yet is normal" with the expected-by week.
   - Same, after the expected-by week: "Past the usual window with no change", suggest a doctor consult and offer the gentler option.
   - Worse: "Worse is worth acting on", ease off, consult, offer the gentler option.
   - Irritated: "Pause it for now": stop using it, rinse with plain water, nothing strong on top, see a doctor if it doesn't settle. Show consult button and "Switch to the gentler option", which restarts the plan with that product.
9. PACK RUNNING OUT banner on plan home (when week >= pack length): if the last check-in was Better, say "Do not stop now, this is the stretch that counts" with a Reorder button (links to the product page) and a consult button. Otherwise suggest a quick consult before reordering. Label: "Pack length is a demo assumption."
10. DEMO CONTROLS (a collapsible "Demo controls" panel on plan home for reviewers): buttons Week 1, Week 3, Week 6, Week 12, "Simulate irritation", "Pack running out", "Reset plan". Current week is computed from the plan start date plus a demo offset in weeks.

## Content: concerns, questions, red flags, rules
HAIR FALL
Red flags: scalp itchy/flaky/red that hasn't gone away; sore, painful or crusted scalp patches; round bald patches or very sudden loss.
Q1 main concern: more hair coming out (fall) / parting wider, thinner (thinning) / dry, frizzy, damaged (dry) / hair fall after a baby (post).
Q2 scalp reaction to new products: no problem (calm) / itchy or sensitive easily (sensitive).
Q3 how much loss: a little (mild) / clearly more (moderate) / a lot, it worries me (heavy). Heavy adds a soft consult nudge.
Rules: post → Hair Gummies for Post-Pregnancy Hair Fall, alt Biotin Hair Gummies (not for nursing mothers without a doctor's OK). dry → Frizz Control and Damage Repair Hair Serum. fall/thinning + sensitive → Biotin Hair Gummies (nothing on the scalp), alt the serum after a patch test. fall/thinning + calm → Advanced Hair Growth Serum 25 ml roll-on, alt Biotin Hair Gummies.

DANDRUFF
Red flags: red, swollen, painful or oozing scalp; thick crusts or sores; hair loss in patches with flaking; 2+ months of medicated shampoo with no change.
Q1 severity: a few flakes (mild) / visible flakes and regular itching (moderate) / heavy flaking, constant itching (heavy; adds consult nudge). Q2 scalp feels dry or tight after washing: yes/no. Q3 add a leave-on serum: shampoo only / yes.
Rules: mild OR dry=yes → 1% ZPTO Anti-Dandruff Shampoo 200 ml (alt: 1% Ketoconazole). Else → 1% Ketoconazole Anti-Dandruff Shampoo 250 ml (alt: ZPTO; not for a very dry, tight scalp). If serum=yes add a tip: Anti-Dandruff Serum, leave on at least 6 hours, then shampoo. Always add: "Don't judge after one wash."

BODY ACNE
Red flags: deep painful lumps or cysts; open sores or a blistering/weeping rash; pimples spreading fast or fever.
Q1: rough bumpy skin or dark dots (strawberry skin) / red pimples on back, chest, shoulders. Q2 after a bath: dry or tight / normal or oily. Q3 have actives ever dried out or burned your skin: yes / no or not sure.
Rules: gentle = dry OR reacted before. strawberry + gentle → 1% Salicylic Ceramide Body Wash (exfoliates and hydrates), alt 1% Salicylic Acid Body Wash. strawberry + not gentle → 1% Salicylic Acid Body Wash 250 ml (not for very dry skin), alt Ceramide version. pimples + gentle → Salicylic Ceramide Body Wash, alt 2.5% Benzoyl Peroxide Body Wash. pimples + not gentle → 2.5% Benzoyl Peroxide Body Wash, alt Ceramide version. Tip: skipping it can bring the bumps back, so keep it in the routine once it works.

UNDERARM
Red flags: broken, raw or burning skin right now; rash, blisters or weeping; painful lump under the arm.
Q1 fix: darkness / odour / both. Q2 skin reaction to new products: stings or burns easily / not sure, haven't tried much / no problem so far. Q3 hair removal: shave often / wax or thread / rarely. Q4 fragrance: light scent / fragrance free.
Rules: gentle = reaction is not "no problem" OR shaves often → 4% AHA BHA Underarm Roll On 75 ml (Flora if they like scent, fragrance free if not), with a tip that if skin stays calm but nothing changed by about week 8 they can ask a doctor about the 6%. Else if goal is odour only → 4% roll-on. Else (darkness or both, skin copes well) → 6% AHA BHA Underarm Roll On 75 ml Flora, alt the 4%; not for skin that stings easily. Tips: wait 10 to 15 minutes after shaving; wait 6 to 12 hours after waxing.
Every product with an acid gets a shared patch test tip: dab on the inner arm, leave dry for 12 to 24 hours, skip if redness or itching.

## Timelines (weeks; fields: phases, expectedBy week, total weeks, pack length in weeks)
Mark "page" = paraphrased from the Be Bodywise product page; "illustrative" = general expectation.
- Advanced Hair Growth Serum 25 ml roll-on (page): use on the scalp twice a day, about 2 minutes, leave in. Wk1-4 nothing visible yet (results take about 3 months); wk5-8 baby hairs may appear; wk9-12 thinning looks reduced; wk13-16 more volume. expectedBy 8, total 16, pack 5.
- Biotin Hair Gummies 30 (page): one a day after a meal. Wk1-8 routine, not results; wk9-16 hair feels stronger, results take up to 3 months; wk17-24 long game. expectedBy 12, total 24, pack 4.
- Post-Pregnancy Hair Gummies (illustrative): same shape as biotin. Frizz Control Serum (illustrative): wk1-2 feel and shine, wk3-8 gradual repair; expectedBy 2, total 8.
- 1% Ketoconazole Shampoo 250 ml (page): wet hair, about a teaspoon, leave 1-2 minutes, rinse. Wk1-2 some change after 2-3 washes; wk3-4 itch and flaking ease; wk5-8 calmer scalp; wk9-12 control, use at least 12 weeks. expectedBy 4, total 12, pack 8.
- 1% ZPTO Shampoo 200 ml (page): massage in, leave 2-3 minutes, rinse. Wk1-2 first drop in flakes (about 3 washes); wk3-8 keep steady (illustrative). expectedBy 2, total 8.
- 1% Salicylic Acid Body Wash 250 ml (page): daily use for 3 months for best results. Wk1-4 skin adjusts, bumps don't vanish in a week; wk5-8 smoother (illustrative); wk9-12 the real read. expectedBy 8, total 12, pack 8.
- Salicylic Ceramide Body Wash and Benzoyl Peroxide Body Wash (illustrative): same 12-week shape, expectedBy 8 and 6.
- 4% AHA BHA Underarm Roll On (page): daily; the page says you will not see results in one month, 3 months for best results. Wk1-4 too early to judge; wk5-8 first small changes; wk9-12 the real read. expectedBy 8, total 12, pack 10.
- 6% AHA BHA Underarm Roll On (page): never on broken or irritated skin; results within about 3 months and vary. Same phases, expectedBy 8.

## Hard rules
- No customer names, phone numbers, photos or personal quotes anywhere. No accounts. Never claim to diagnose or cure. Always say "guidance, not medical advice". Don't invent clinical claims; anything not from a product page must be badged "Illustrative".
- Red flags and irritation ALWAYS route to a doctor consult and never to another product push.
- Recommendation logic is plain deterministic rules in a single data file, not an AI call.
- Quality bar: no console errors, sensible empty states, works with empty localStorage, keyboard accessible, good contrast, and the whole flow (landing to result to timeline to check-in) can be finished in under 2 minutes using the demo controls.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/df71499a-6170-4a22-bab8-98ba4a52b825).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
