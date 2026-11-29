import type { ReactNode, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import type { Source } from "@/lib/compass-data";

export const CONSULT_URL = "https://bebodywise.com";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-[20px] border border-border bg-card p-5 text-card-foreground shadow-card", className)}>{children}</div>;
}
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" };
export function Btn({ variant = "primary", className, ...p }: BtnProps) {
  return (
    <button
      {...p}
      className={cn(
        "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
        variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary/90",
        variant === "outline" && "border-2 border-border bg-card text-foreground hover:border-primary",
        variant === "ghost" && "text-foreground underline-offset-4 hover:underline",
        className,
      )}
    />
  );
}
export function ExtBtn({ href, children, variant = "outline" }: { href: string; children: ReactNode; variant?: "primary" | "outline" }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className={cn("inline-flex min-h-[52px] w-full items-center justify-center rounded-2xl px-5 text-base font-semibold transition-colors duration-200 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
        variant === "primary" ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border-2 border-border bg-card hover:border-primary")}>
      {children}
    </a>
  );
}
export function Sticky({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 z-10 -mx-5 mt-6 border-t border-border bg-background/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm">{children}</div>;
}
export function SourceBadge({ source }: { source: Source }) {
  return source === "page" ? (
    <span className="inline-block rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-semibold text-success-ink">From the Be Bodywise product page</span>
  ) : (
    <span className="inline-block rounded-full bg-caution/20 px-2.5 py-0.5 text-xs font-semibold text-caution-ink">Illustrative</span>
  );
}
export function BackLink({ onClick, label = "Back" }: { onClick: () => void; label?: string }) {
  return <button onClick={onClick} className="mb-4 min-h-11 text-sm font-semibold text-muted-foreground hover:text-foreground">← {label}</button>;
}
