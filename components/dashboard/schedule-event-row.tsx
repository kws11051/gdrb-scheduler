"use client"

import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { ScheduleItem } from "@/lib/schedule/types"

type ScheduleEventRowProps = {
  item: ScheduleItem
  compact?: boolean
}

export function ScheduleEventRow({ item, compact }: ScheduleEventRowProps) {
  const isDone = item.status === "done"

  return (
    <article
      className={cn(
        "grid grid-cols-[4.5rem_1fr_auto] items-start gap-3 rounded-lg border border-border bg-card px-3 py-2.5",
        !isDone && "border-s-2 border-s-primary",
        isDone && "opacity-80"
      )}
    >
      <time
        className={cn(
          "text-muted-foreground font-mono text-xs tabular-nums leading-5",
          item.isAllDay && "text-foreground font-medium"
        )}
      >
        {item.timeLabel}
      </time>

      <div className="min-w-0 space-y-1">
        <h3
          className={cn(
            "text-sm font-medium leading-snug",
            isDone && "text-muted-foreground line-through"
          )}
        >
          {item.title}
        </h3>
        {!compact && item.note ? (
          <Tooltip>
            <TooltipTrigger className="block w-full text-start">
              <p className="text-muted-foreground truncate text-xs">
                {item.note}
              </p>
            </TooltipTrigger>
            <TooltipContent className="max-w-sm text-start">
              {item.note}
            </TooltipContent>
          </Tooltip>
        ) : null}
      </div>

      <div className="flex flex-col items-end gap-1.5">
        <Badge variant="secondary" className="max-w-32 truncate">
          {item.department}
        </Badge>
        <Badge variant={isDone ? "outline" : "default"}>
          {isDone ? "완료" : "미완료"}
        </Badge>
      </div>
    </article>
  )
}