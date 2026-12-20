import type { ScheduleItem, ScheduleStatus } from "./types"

const DEFAULT_HEADERS = [
  "날짜",
  "요일",
  "시간",
  "주요 일정/내용",
  "담당 부서",
  "진행 상태 (완료 여부)",
  "비고",
] as const

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    const next = text[i + 1]

    if (inQuotes) {
      if (char === '"' && next === '"') {
        cell += '"'
        i++
      } else if (char === '"') {
        inQuotes = false
      } else {
        cell += char
      }
      continue
    }

    if (char === '"') {
      inQuotes = true
      continue
    }

    if (char === ",") {
      row.push(cell)
      cell = ""
      continue
    }

    if (char === "\n") {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ""
      continue
    }

    if (char === "\r") {
      continue
    }

    cell += char
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }

  return rows
}

function parseKoreanDate(raw: string): string | null {
  const parts = raw
    .split(".")
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length < 3) {
    return null
  }

  const year = Number(parts[0])
  const month = Number(parts[1])
  const day = Number(parts[2])

  if (!year || !month || !day) {
    return null
  }

  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  const mm = String(month).padStart(2, "0")
  const dd = String(day).padStart(2, "0")
  return `${year}-${mm}-${dd}`
}

function parseTimeSortMinutes(timeLabel: string, isAllDay: boolean): number {
  if (isAllDay) {
    return -1
  }

  const match = timeLabel.match(/^(\d{1,2}):(\d{2})$/)
  if (!match) {
    return 24 * 60
  }

  const hours = Number(match[1])
  const minutes = Number(match[2])
  return hours * 60 + minutes
}

function parseStatus(raw: string): ScheduleStatus {
  const normalized = raw.trim().toUpperCase()
  return normalized === "TRUE" ? "done" : "pending"
}

function makeId(date: string, timeLabel: string, title: string): string {
  return `${date}|${timeLabel}|${title}`
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9|가-힣\-]/gi, "")
}

export function parseScheduleCsv(csvText: string): ScheduleItem[] {
  const cleaned = csvText.replace(/^\uFEFF/, "")
  const rows = parseCsvRows(cleaned)
  if (rows.length === 0) {
    return []
  }

  const header = rows[0]
  const hasHeader = DEFAULT_HEADERS.every(
    (name, index) => (header[index] ?? "").trim() === name
  )
  const dataRows = hasHeader ? rows.slice(1) : rows

  const items: ScheduleItem[] = []

  for (const columns of dataRows) {
    if (columns.every((value) => !value.trim())) {
      continue
    }

    const [
      dateRaw = "",
      weekday = "",
      timeRaw = "",
      title = "",
      department = "",
      statusRaw = "",
      note = "",
    ] = columns

    const date = parseKoreanDate(dateRaw)
    if (!date || !title.trim()) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Skipped schedule row:", columns)
      }
      continue
    }

    const timeLabel = timeRaw.trim() || "—"
    const isAllDay = timeLabel === "종일"

    const item: ScheduleItem = {
      id: makeId(date, timeLabel, title.trim()),
      date,
      weekday: weekday.trim(),
      timeLabel,
      isAllDay,
      sortMinutes: parseTimeSortMinutes(timeLabel, isAllDay),
      title: title.trim(),
      department: department.trim() || "—",
      status: parseStatus(statusRaw),
      note: note.trim(),
    }

    items.push(item)
  }

  return items.sort((a, b) => {
    if (a.date !== b.date) {
      return a.date.localeCompare(b.date)
    }
    if (a.sortMinutes !== b.sortMinutes) {
      return a.sortMinutes - b.sortMinutes
    }
    return a.title.localeCompare(b.title, "ko")
  })
}