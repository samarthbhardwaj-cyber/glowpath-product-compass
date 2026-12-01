import { describe, expect, it } from "vitest";
import { recommend, responseKind, showConsult } from "@/lib/compass-data";

describe("Compass rules", () => {
  it("hair: post-pregnancy gets post gummies with biotin alt", () => {
    const r = recommend("hair", { main: "post", scalp: "calm", amount: "mild" });
    expect([r.productId, r.altId]).toEqual(["postGummies", "biotin"]);
  });
  it("hair: thinning + sensitive gets biotin, calm gets serum; heavy never triggers a consult", () => {
    expect(recommend("hair", { main: "thinning", scalp: "sensitive", amount: "mild" }).productId).toBe("biotin");
    const r = recommend("hair", { main: "fall", scalp: "calm", amount: "heavy" });
    expect(r.productId).toBe("hairSerum");
    expect(r.consultNudge).toBe(false);
  });
  it("dandruff: dry scalp gets ZPTO, moderate non-dry gets keto", () => {
    expect(recommend("dandruff", { severity: "moderate", dry: "yes", serum: "no" }).productId).toBe("zpto");
    expect(recommend("dandruff", { severity: "moderate", dry: "no", serum: "no" }).productId).toBe("keto");
  });
  it("acne: pimples not gentle gets salicylic, gentle gets ceramide", () => {
    expect(recommend("acne", { type: "pimples", after: "normal", reacted: "no" }).productId).toBe("salicylic");
    expect(recommend("acne", { type: "pimples", after: "dry", reacted: "no" }).productId).toBe("ceramide");
    expect(recommend("acne", { type: "strawberry", after: "normal", reacted: "no" }).productId).toBe("salicylic");
  });
  it("underarm: shaving often gets 4%, coping skin with darkness gets 6%", () => {
    expect(recommend("underarm", { goal: "darkness", reaction: "fine", removal: "shave", scent: "free" }).productId).toBe("ua4free");
    expect(recommend("underarm", { goal: "both", reaction: "fine", removal: "wax", scent: "scent" }).productId).toBe("ua6");
    expect(recommend("underarm", { goal: "odour", reaction: "fine", removal: "wax", scent: "scent" }).productId).toBe("ua4flora");
  });
  it("underarm: fragrance-free is always respected; shaving/waxing tips only when relevant", () => {
    const free = recommend("underarm", { goal: "both", reaction: "fine", removal: "wax", scent: "free" });
    expect(free.productId).toBe("ua4free");
    expect(free.tips.some((t) => t.includes("waxing"))).toBe(true);
    expect(free.tips.some((t) => t.includes("shaving"))).toBe(false);
    expect(free.whys.join(" ")).not.toMatch(/which you said you like/);
    expect((free.whys.join(" ").match(/fragrance-free/g) || []).length).toBe(1);
    const six = recommend("underarm", { goal: "both", reaction: "fine", removal: "rarely", scent: "scent" });
    expect(six.productId).toBe("ua6");
    expect(six.tips.some((t) => /shaving|waxing/.test(t))).toBe(false);
  });
  it("heels: deep cracks + twice a day gets 30%, otherwise the once-a-day 20%", () => {
    expect(recommend("heels", { state: "deep", routine: "twice", feel: "fine" }).productId).toBe("urea30");
    const r = recommend("heels", { state: "deep", routine: "once", feel: "sticky" });
    expect([r.productId, r.altId]).toEqual(["urea20", "urea30"]);
    expect(r.tips.some((t) => t.includes("let it dry fully"))).toBe(true);
    expect(recommend("heels", { state: "dry", routine: "twice", feel: "fine" }).productId).toBe("urea20");
  });
  it("sleep: always magnesium, with timing and health tips; hair can add a gummy", () => {
    const s = recommend("sleep", { issue: "unwind", timing: "late", health: "yes" });
    expect([s.productId, s.altId]).toEqual(["magnesium", ""]);
    expect(s.tips.length).toBe(2);
    expect(recommend("hair", { main: "fall", scalp: "calm", amount: "mild", gummy: "yes" }).tips.some((t) => t.includes("Biotin"))).toBe(true);
    expect(recommend("hair", { main: "fall", scalp: "sensitive", amount: "mild", gummy: "yes" }).tips.some((t) => t.startsWith("Add Biotin"))).toBe(false);
  });
  it("same before vs after expected-by week", () => {
    expect(responseKind("same", 8, 8)).toBe("same-ok");
    expect(responseKind("same", 9, 8)).toBe("same-late");
  });
  it("consult only in the listed cases", () => {
    expect(showConsult("worse", undefined, true, 3, 8)).toBe(false);
    expect(showConsult("worse", "irritated", true, 3, 8)).toBe(true);
    expect(showConsult("irritated", "better", true, 3, 8)).toBe(false);
    expect(showConsult("irritated", undefined, false, 3, 8)).toBe(true);
    expect(showConsult("same-late", "same", true, 12, 8)).toBe(false);
    expect(showConsult("same-late", "same", true, 13, 8)).toBe(true);
    expect(showConsult("better", "worse", true, 13, 8)).toBe(false);
  });
});

describe("Comparison families", () => {
  it("every product the quiz can suggest (and its alternative) appears in that concern's comparison", async () => {
    const { CONCERNS, FAMILY, PRODUCTS } = await import("@/lib/compass-data");
    for (const c of CONCERNS) {
      const ids = new Set(FAMILY[c.id].map((v) => v.id));
      for (const id of ids) expect(PRODUCTS[id], id).toBeDefined();
      // Walk every combination of answers.
      const combos = c.questions.reduce<Record<string, string>[]>((acc, q) => acc.flatMap((a) => q.options.map((o) => ({ ...a, [q.id]: o.value }))), [{}]);
      for (const a of combos) {
        const r = recommend(c.id, a);
        expect(ids.has(r.productId), `${c.id} ${r.productId}`).toBe(true);
        if (r.altId) expect(ids.has(r.altId), `${c.id} ${r.altId}`).toBe(true);
      }
    }
  });
});
