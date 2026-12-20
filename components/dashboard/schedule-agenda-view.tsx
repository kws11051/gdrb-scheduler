"use client"

import * as React from "react"

import { ScheduleEventRow } from "@/components/dashboard/schedule-event-row"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { groupSchedulesByDate } from "@/lib/schedule/group-by-date"
import { formatDisplayDate } from "@/lib/schedule/filters"
import type { ScheduleItem } from "@/lib/schedule/types"

type ScheduleAgendaViewProps = {
  items: ScheduleItem[]
  focusDay?: string | null
}

export function ScheduleAgendaView({
  items,
  focusDay,
}: ScheduleAgendaViewProps) {
  const groups = React.useMemo(() => groupSchedulesByDate(items), [items])

  React.useEffect(() => {
    if (!focusDay) {
      return
    }
    const node = document.getElementById(`agenda-day-${focusDay}`)
    node?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [focusDay, groups])

  if (groups.length === 0) {
    return (
      <p className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
        필터에 맞는 일정이 없습니다.
      </p>
    )
  }

  return (
    <ScrollArea className="h-[min(40rem,calc(100vh-16rem))] pe-2">
      <div className="space-y-6">
        {groups.map((group) => (
          <section key={group.date} id={`agenda-day-${group.date}`}>
            <header className="bg-background/95 sticky top-0 z-10 mb-3 flex items-center justify-between border-b border-border py-2 backdrop-blur">
              <h2 className="font-heading text-sm font-semibold">
                {formatDisplayDate(group.date, group.weekday)}
              </h2>
              <Badge variant="outline">{group.items.length}건</Badge>
            </header>
            <div className="space-y-2">
              {group.items.map((item) => (
                <ScheduleEventRow key={item.id} item={item} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </ScrollArea>
  )
}