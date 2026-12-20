"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDisplayDate } from "@/lib/schedule/filters"
import type { ScheduleItem } from "@/lib/schedule/types"
import { cn } from "@/lib/utils"

type SortKey = "date" | "time" | "department" | "status"

type ScheduleTableViewProps = {
  items: ScheduleItem[]
}

export function ScheduleTableView({ items }: ScheduleTableViewProps) {
  const [sortKey, setSortKey] = React.useState<SortKey>("date")
  const [ascending, setAscending] = React.useState(true)

  const sorted = React.useMemo(() => {
    const copy = [...items]
    copy.sort((a, b) => {
      let cmp = 0
      switch (sortKey) {
        case "date":
          cmp = a.date.localeCompare(b.date)
          if (cmp === 0) {
            cmp = a.sortMinutes - b.sortMinutes
          }
          break
        case "time":
          cmp = a.sortMinutes - b.sortMinutes
          if (cmp === 0) {
            cmp = a.date.localeCompare(b.date)
          }
          break
        case "department":
          cmp = a.department.localeCompare(b.department, "ko")
          break
        case "status":
          cmp = a.status.localeCompare(b.status)
          break
      }
      return ascending ? cmp : -cmp
    })
    return copy
  }, [ascending, items, sortKey])

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setAscending((value) => !value)
      return
    }
    setSortKey(key)
    setAscending(true)
  }

  if (sorted.length === 0) {
    return (
      <p className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
        필터에 맞는 일정이 없습니다.
      </p>
    )
  }

  return (
    <ScrollArea className="h-[min(40rem,calc(100vh-16rem))] rounded-xl border">
      <Table>
        <TableHeader className="bg-muted/40 sticky top-0 z-10">
          <TableRow>
            <SortHead
              label="날짜"
              active={sortKey === "date"}
              ascending={ascending}
              onClick={() => toggleSort("date")}
            />
            <SortHead
              label="시간"
              active={sortKey === "time"}
              ascending={ascending}
              onClick={() => toggleSort("time")}
            />
            <TableHead>일정</TableHead>
            <SortHead
              label="부서"
              active={sortKey === "department"}
              ascending={ascending}
              onClick={() => toggleSort("department")}
            />
            <SortHead
              label="상태"
              active={sortKey === "status"}
              ascending={ascending}
              onClick={() => toggleSort("status")}
            />
            <TableHead>비고</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((item) => {
            const isDone = item.status === "done"
            return (
              <TableRow key={item.id} className="text-sm">
                <TableCell className="whitespace-nowrap tabular-nums">
                  {formatDisplayDate(item.date, item.weekday)}
                </TableCell>
                <TableCell className="font-mono text-xs tabular-nums">
                  {item.timeLabel}
                </TableCell>
                <TableCell
                  className={cn(
                    "max-w-64 font-medium",
                    isDone && "text-muted-foreground line-through"
                  )}
                >
                  {item.title}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{item.department}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={isDone ? "outline" : "default"}>
                    {isDone ? "완료" : "미완료"}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-64 truncate">
                  {item.note || "—"}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </ScrollArea>
  )
}

function SortHead({
  label,
  active,
  ascending,
  onClick,
}: {
  label: string
  active: boolean
  ascending: boolean
  onClick: () => void
}) {
  return (
    <TableHead>
      <button
        type="button"
        onClick={onClick}
        className="hover:text-foreground inline-flex items-center gap-1 font-medium"
      >
        {label}
        {active ? (
          <span aria-hidden className="text-xs">
            {ascending ? "↑" : "↓"}
          </span>
        ) : null}
      </button>
    </TableHead>
  )
}