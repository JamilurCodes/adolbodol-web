import { cn } from "@/lib/utils";

type LogoProps = { className?: string; markClassName?: string; wordmarkClassName?: string };
export function Logo({ className, markClassName, wordmarkClassName }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 44 44" aria-hidden="true" className={cn("size-10 shrink-0", markClassName)} fill="none">
        <rect x="2" y="2" width="40" height="40" rx="14" fill="#176B5B" />
        <path d="M14 17.5h15.5l-3.2-3.2M30 26.5H14.5l3.2 3.2" stroke="#F8F7EF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M29.5 17.5 32.5 20.5M14.5 26.5 11.5 23.5" stroke="#E9A84C" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className={cn("text-[1.55rem] font-extrabold tracking-[-0.06em] text-foreground", wordmarkClassName)}>
        Adol<span className="text-brand">Bodol</span>
      </span>
    </span>
  );
}
