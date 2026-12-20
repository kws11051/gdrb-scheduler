"use client"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  isDateInWeek,
  toIsoDateLocal,
} from "@/lib/schedule/filters"
import type { ScheduleItem } from "@/lib/schedule/types"

type ScheduleStatsProps = {
  items: ScheduleItem[]
}

export function ScheduleStats({ items }: ScheduleStatsProps) {
  const today = toIsoDateLocal(new Date())
  const todayCount = items.filter((item) => item.date === today).length
  const pendingCount = items.filter((item) => item.status === "pending").length
  const doneCount = items.filter((item) => item.status === "done").length
  const weekCount = items.filter((item) =>
    isDateInWeek(item.date, new Date())
  ).length

  const cards = [
    { title: "오늘 일정", value: todayCount, hint: "당일 기준" },
    { title: "미완료", value: pendingCount, hint: "진행 필요" },
    { title: "완료", value: doneCount, hint: "처리됨" },
    { title: "이번 주", value: weekCount, hint: "일~토 주간" },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => (
        <Card key={card.title} className="border-border/80">
          <CardHeader className="pb-1">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              {card.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className="font-heading text-3xl font-semibold tabular-nums"
              style={{
                color:
                  index === 1 && card.value > 0
                    ? "var(--chart-1)"
                    : undefined,
              }}
            >
              {card.value}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">{card.hint}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}