import type { ScheduleGroup, ScheduleItem } from "./types"

export function groupSchedulesByDate(items: ScheduleItem[]): ScheduleGroup[] {
  const map = new Map<string, ScheduleGroup>()

  for (const item of items) {
    const existing = map.get(item.date)
    if (existing) {
      existing.items.push(item)
      continue
    }

    map.set(item.date, {
      date: item.date,
      weekday: item.weekday,
      items: [item],
    })
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date))
}

export function countByDate(items: ScheduleItem[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const item of items) {
    counts[item.date] = (counts[item.date] ?? 0) + 1
  }
  return counts
}