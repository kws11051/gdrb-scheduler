"use client"

import * as React from "react"
import { ko } from "date-fns/locale"
import type { DayButton } from "react-day-picker"

import { ScheduleEventRow } from "@/components/dashboard/schedule-event-row"
import { Badge } from "@/components/ui/badge"
import { Calendar, CalendarDayButton } from "@/components/ui/calendar"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatDisplayDate } from "@/lib/schedule/filters"
import type { ScheduleItem } from "@/lib/schedule/types"
import { cn } from "@/lib/utils"

type ScheduleMonthViewProps = {
  items: ScheduleItem[]
  selectedDay: string | null
  onSelectedDayChange: (day: string) => void
}

function parseLocalDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function toIsoFromDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function indexItemsByDate(items: ScheduleItem[]): Record<string, ScheduleItem[]> {
  const map: Record<string, ScheduleItem[]> = {}
  for (const item of items) {
    ;(map[item.date] ??= []).push(item)
  }
  return map
}

export function ScheduleMonthView({
  items,
  selectedDay,
  onSelectedDayChange,
}: ScheduleMonthViewProps) {
  const itemsByDate = React.useMemo(() => indexItemsByDate(items), [items])

  const anchorDate = React.useMemo(() => {
    if (selectedDay) {
      return parseLocalDate(selectedDay)
    }
    if (items[0]?.date) {
      return parseLocalDate(items[0].date)
    }
    return new Date()
  }, [items, selectedDay])

  const selectedDate = anchorDate

  const [visibleMonth, setVisibleMonth] = React.useState(() =>
    startOfMonth(anchorDate)
  )

  React.useEffect(() => {
    setVisibleMonth(startOfMonth(anchorDate))
  }, [anchorDate])

  const activeDayIso = selectedDay ?? items[0]?.date ?? toIsoFromDate(anchorDate)

  const dayItems = React.useMemo(
    () => items.filter((item) => item.date === activeDayIso),
    [activeDayIso, items]
  )

  const weekday =
    dayItems[0]?.weekday ??
    selectedDate.toLocaleDateString("ko-KR", { weekday: "long" })

  const calendarComponents = React.useMemo(
    () => ({
      DayButton: (props: React.ComponentProps<typeof DayButton>) => (
        <ScheduleCalendarDayButton {...props} itemsByDate={itemsByDate} />
      ),
    }),
    [itemsByDate]
  )

  const firstDataMonth = items[0] ? startOfMonth(parseLocalDate(items[0].date)) : undefined
  const lastDataMonth = items.at(-1)
    ? startOfMonth(parseLocalDate(items.at(-1)!.date))
    : undefined

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <Card className="order-2 lg:order-1">
        <CardHeader>
          <CardTitle className="font-heading text-base">월간 일정</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div dir="ltr" className="schedule-month-calendar-ltr w-full">
          <Calendar
            mode="single"
            selected={selectedDate}
            month={visibleMonth}
            onMonthChange={setVisibleMonth}
            onSelect={(date) => {
              if (date) {
                onSelectedDayChange(toIsoFromDate(date))
              }
            }}
            locale={ko}
            startMonth={firstDataMonth}
            endMonth={lastDataMonth}
            components={calendarComponents}
            classNames={{
              root: "w-full max-w-none",
              month: "w-full gap-3",
              month_grid: "w-full",
              weekdays: "grid w-full grid-cols-7 gap-1 border-b border-border pb-2",
              weekday:
                "flex h-9 w-full min-w-0 items-center justify-center text-center text-xs font-medium text-muted-foreground",
              week: "mt-1 grid w-full grid-cols-7 gap-1",
              day: "aspect-auto h-full min-h-[8.5rem] w-full min-w-0 p-0",
            }}
            className="schedule-month-calendar w-full"
          />
          </div>
        </CardContent>
      </Card>

      <Card className="order-1 min-h-80 lg:order-2 lg:sticky lg:top-4 lg:self-start">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="font-heading text-base">
            {formatDisplayDate(activeDayIso, weekday)}
          </CardTitle>
          <Badge variant="secondary">{dayItems.length}건</Badge>
        </CardHeader>
        <CardContent>
          {dayItems.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              이 날짜에 표시할 일정이 없습니다. 캘린더에서 일정이 있는 날짜를
              선택해 보세요.
            </p>
          ) : (
            <div className="max-h-[min(32rem,calc(100vh-14rem))] space-y-2 overflow-y-auto pe-1">
              {dayItems.map((item) => (
                <ScheduleEventRow key={item.id} item={item} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function ScheduleCalendarDayButton({
  itemsByDate,
  day,
  modifiers,
  className,
  ...props
}: React.ComponentProps<typeof DayButton> & {
  itemsByDate: Record<string, ScheduleItem[]>
}) {
  const iso = toIsoFromDate(day.date)
  const dayEvents = itemsByDate[iso] ?? []

  return (
    <CalendarDayButton
      day={day}
      modifiers={modifiers}
      locale={ko}
      className={cn(
        className,
        "aspect-auto size-auto h-full min-h-[8.5rem] w-full max-w-none min-w-0 items-start justify-start gap-1 rounded-lg border border-border/60 px-1.5 py-1.5 text-start whitespace-normal",
        "hover:bg-muted/40 data-[selected-single=true]:border-primary data-[selected-single=true]:bg-primary/10 data-[selected-single=true]:text-foreground data-[selected-single=true]:ring-2 data-[selected-single=true]:ring-primary/40",
        dayEvents.length > 0 && "bg-muted/20",
        modifiers.outside && "opacity-40"
      )}
      {...props}
    >
      <span className="w-full shrink-0 text-center text-xs font-semibold tabular-nums">
        {day.date.getDate()}
      </span>
      {dayEvents.length > 0 ? (
        <span className="flex w-full min-w-0 flex-1 flex-col gap-1">
          {dayEvents.slice(0, 2).map((event) => (
            <span
              key={event.id}
              className={cn(
                "bg-primary/15 text-foreground flex w-full min-w-0 flex-col gap-0.5 rounded-md px-1 py-1 text-start",
                event.status === "done" && "opacity-75"
              )}
            >
              <span className="text-muted-foreground font-mono text-[0.6rem] leading-none tabular-nums">
                {event.timeLabel}
              </span>
              <span
                className={cn(
                  "line-clamp-4 text-[0.65rem] leading-snug break-words whitespace-normal",
                  event.status === "done" && "line-through"
                )}
              >
                {event.title}
              </span>
            </span>
          ))}
          {dayEvents.length > 2 ? (
            <span className="text-muted-foreground text-center text-[0.6rem]">
              +{dayEvents.length - 2}건
            </span>
          ) : null}
        </span>
      ) : null}
    </CalendarDayButton>
  )
}