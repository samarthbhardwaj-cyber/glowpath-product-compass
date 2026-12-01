# Compass

**Find the right Be Bodywise product, know what to expect, and give it time to work.**

Compass is a concept prototype built for Part 2 of the Mosaic Fellowship 2027 Builder Challenge. It's a mobile-first web app that guides a customer from choosing a product to seeing a result.

**Live app:** https://glowpath-product-compass.vercel.app

> Concept prototype only. It uses the Be Bodywise name as text and is not affiliated with or endorsed by Be Bodywise or Mosaic Wellness. It gives general guidance, not medical advice.

---

## The problem

In Part 1, I spoke to 13 Be Bodywise customers.

- **12 of 13 chose a product on their own**, mostly from Instagram, friends or their own reading. Neither of the two I asked knew the free quiz and doctor consult existed.
- **The seven who could see their product working all stayed.** The others picked a variant that didn't suit them (a roll-on that burned, a harsh body wash, a sticky foot roll-on, a missed scalp infection) or couldn't tell whether it was working, and stopped.
- **Same product, opposite outcomes:** two customers bought the same ketoconazole shampoo. One chose alone and quit after a bottle. The other consulted a Bodywise doctor first and has stayed for three years.

The four gaps behind this: guidance doesn't reach people when they choose, nothing explains which near-identical variant suits whom, nobody sets expectations, and nothing happens after the purchase.

## What Compass does

1. **Safety check.** A few uncommon warning signs (for example, a scalp that's been red and flaking for weeks) route to a doctor instead of a product.
2. **Match.** Three or four questions pick one variant from near-identical options, then explain why it suits you, who it may not suit, and what the gentler choice is. A "How it compares" card lines up the look-alike options with their strength and who each one is best for.
3. **Expect.** A week-by-week timeline and a compass dial show what "working" looks like, so a slow start doesn't feel like failure.
4. **Check in.** One tap a week (better, about the same, worse or irritated) gives a clear next step: keep going, ease off, switch to a genuinely gentler variant, or, in a few defined cases, talk to a doctor.
5. **Stay on track.** A pack-running-low prompt, a weekly Google Calendar reminder, a chart of your check-ins over time, and an option to add Compass to your home screen so it opens like an app.

It covers six concerns drawn from the interviews: hair fall, dandruff, body acne and rough bumps, underarm odour and darkness, dry or cracked heels, and sleep.

## Try it in two minutes

1. Open the [live app](https://glowpath-product-compass.vercel.app) on a phone or a narrow browser window.
2. Tap **Find what's right for you**, choose a concern, and answer the questions.
3. Tap **See what to expect**, then **Start my plan**.
4. Use the **Fast-forward through your plan** panel to move week by week, try an irritated week, or see what happens when a pack runs low.

Or tap **Skip ahead and see a plan at week 3** on the landing page.

## Where the content comes from

- **Product facts** (usage, timing, strengths, cautions) are paraphrased from the public Be Bodywise product pages, read between 28 and 30 November 2026. Every timeline step is labelled either **From the Be Bodywise product page** or **Illustrative**, where a page gives no timeline.
- **Every product link** points to its live Be Bodywise page. Products that are no longer listed (for example, the 2.5% Benzoyl Peroxide Body Wash and Melatonin Sleep Gummies) are not recommended.
- **Research figures** on the landing page come from the Part 1 research document.
- **Product pictures** are original illustrations. No Be Bodywise photos, logos or brand assets are used.
- **No customer names, phone numbers or other personal details** appear anywhere in the app.

## How it's built

- **Stack:** React 19, TanStack Start (single route), Tailwind CSS v4 and Vite, deployed on Vercel.
- **Rules, not AI:** every recommendation, response and timeline lives in [`src/lib/compass-data.ts`](src/lib/compass-data.ts) as plain, testable data. There are no model calls.
- **Private by design:** there's no backend or account. The plan and check-ins are stored only in the browser (`localStorage`, wrapped so the app still works if storage is blocked). Reminders are created in the user's own Google Calendar.
- **Accessible:** text meets WCAG AA contrast in light and dark mode, all controls work with a keyboard, and "reduce motion" turns animation off.

| Path | What's there |
|---|---|
| `src/lib/compass-data.ts` | Concerns, questions, warning signs, products, timelines and recommendation rules |
| `src/lib/compass-store.ts` | Saving and loading the plan |
| `src/lib/reminder.ts` | Weekly reminder scheduling and the Google Calendar link |
| `src/components/compass/Compass.tsx` | Screens: concerns, safety check, quiz, result, timeline and plan |
| `src/components/compass/Landing.tsx` | The scroll-story landing page |
| `src/components/compass/Dial.tsx` | The animated compass dial |
| `src/components/compass/ProductArt.tsx` | Original product illustrations |
| `src/test/` | Tests for the recommendation rules and reminder scheduling |

## Run it locally

Requires Node.js 22 or later.

```bash
npm install --legacy-peer-deps
npm run dev
```

```bash
npm test
```

## Deploy

The project deploys to Vercel from the `main` branch. Set the environment variable `NITRO_PRESET` to `vercel` in the Vercel project settings; without it, the build targets Cloudflare.

## Credits

Built by Samarth Mohan Bhardwaj for the Mosaic Fellowship 2027 application. First version generated with Lovable, then redesigned, extended, tested and deployed with Claude Code.
