import type { ScheduleItem, ScheduleStatus } from "./types"

export type ScheduleFilterState = {
  department: string
  status: "all" | ScheduleStatus
  query: string
}

export function filterSchedules(
  items: ScheduleItem[],
  filters: ScheduleFilterState
): ScheduleItem[] {
  const query = filters.query.trim().toLowerCase()

  return items.filter((item) => {
    if (filters.department !== "all" && item.department !== filters.department) {
      return false
    }

    if (filters.status !== "all" && item.status !== filters.status) {
      return false
    }

    if (!query) {
      return true
    }

    const haystack = `${item.title} ${item.note} ${item.department}`.toLowerCase()
    return haystack.includes(query)
  })
}

export function uniqueDepartments(items: ScheduleItem[]): string[] {
  const set = new Set<string>()
  for (const item of items) {
    if (item.department && item.department !== "—") {
      set.add(item.department)
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, "ko"))
}

export function toIsoDateLocal(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function startOfWeekSunday(date: Date): Date {
  const result = new Date(date)
  const day = result.getDay()
  result.setDate(result.getDate() - day)
  result.setHours(0, 0, 0, 0)
  return result
}

export function endOfWeekSaturday(date: Date): Date {
  const start = startOfWeekSunday(date)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  end.setHours(23, 59, 59, 999)
  return end
}

export function isDateInWeek(dateIso: string, anchor: Date): boolean {
  const date = new Date(`${dateIso}T12:00:00`)
  const start = startOfWeekSunday(anchor)
  const end = endOfWeekSaturday(anchor)
  return date >= start && date <= end
}

export function formatDisplayDate(dateIso: string, weekday?: string): string {
  const [year, month, day] = dateIso.split("-")
  const label = `${year}.${month}.${day}`
  return weekday ? `${label} ${weekday}` : label
}