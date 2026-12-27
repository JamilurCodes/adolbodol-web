import type { ReactNode } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Accent = "brand" | "amber" | "green" | "ink"

const accentClasses: Record<Accent, string> = {
  brand: "bg-brand/8 text-brand",
  amber: "bg-amber-100 text-amber-700",
  green: "bg-green-100 text-green-700",
  ink: "bg-black/6 text-foreground/70",
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "brand",
  href,
}: {
  label: string
  value: ReactNode
  hint?: string
  icon?: ReactNode
  accent?: Accent
  href?: string
}) {
  const content = (
    <Card
      className={cn(
        "h-full rounded-2xl border-0 shadow-[0_14px_40px_-32px_rgba(23,19,16,0.45)] ring-1 ring-black/6",
        href && "transition hover:-translate-y-0.5 hover:shadow-[0_18px_44px_-30px_rgba(23,19,16,0.5)] hover:ring-brand/30",
      )}
    >
      <CardContent className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-foreground">{value}</p>
          {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
        </div>
        {icon ? (
          <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", accentClasses[accent])}>
            {icon}
          </span>
        ) : null}
      </CardContent>
    </Card>
  )

  return href ? <Link href={href} className="block h-full">{content}</Link> : content
}
