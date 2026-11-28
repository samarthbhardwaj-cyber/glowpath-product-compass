import type { CheckStatus, ConcernId, Recommendation } from "./compass-data";

export interface CheckIn { week: number; status: CheckStatus; note: string; at: number }
export interface Plan {
  concern: ConcernId; productId: string; altId: string; whys: string[]; tips: string[];
  startedAt: number; offsetWeeks: number; checkins: CheckIn[];
}
const KEY = "compass.plan.v1";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function loadPlan(): Plan | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Plan;
    return p && typeof p.productId === "string" && Array.isArray(p.checkins) ? p : null;
  } catch { return null; }
}
export function savePlan(p: Plan | null) {
  try {
    if (p) window.localStorage.setItem(KEY, JSON.stringify(p));
    else window.localStorage.removeItem(KEY);
  } catch { /* storage blocked: app keeps working in memory */ }
}
export function newPlan(concern: ConcernId, rec: Recommendation, productId = rec.productId, offsetWeeks = 0): Plan {
  return {
    concern, productId, altId: productId === rec.productId ? rec.altId : rec.productId,
    whys: rec.whys, tips: rec.tips, startedAt: Date.now(), offsetWeeks, checkins: [],
  };
}
export function weekOf(p: Plan, now = Date.now()): number {
  return Math.max(1, Math.floor((now - p.startedAt) / WEEK_MS) + 1 + p.offsetWeeks);
}
export function setWeek(p: Plan, week: number, now = Date.now()): Plan {
  const elapsed = Math.floor((now - p.startedAt) / WEEK_MS);
  return { ...p, offsetWeeks: week - 1 - elapsed };
}
