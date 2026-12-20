import { cache } from "react"

import { parseScheduleCsv } from "./parse"
import type { ScheduleItem } from "./types"

const FALLBACK_SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1WWlUQ_FI6kFE3C7mDh0nPicLIhHMAhvjGQbmo2-vAos/export?format=csv&gid=0"

export class ScheduleFetchError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ScheduleFetchError"
  }
}

export type SchedulePayload = {
  items: ScheduleItem[]
  fetchedAt: string
}

async function fetchSchedulePayload(): Promise<SchedulePayload> {
  const url = process.env.SHEET_CSV_URL ?? FALLBACK_SHEET_CSV_URL

  const response = await fetch(url, {
    next: { revalidate: 300, tags: ["schedules"] },
  })

  if (!response.ok) {
    throw new ScheduleFetchError(
      `시트 CSV를 가져오지 못했습니다. (${response.status})`
    )
  }

  const csvText = await response.text()
  return {
    items: parseScheduleCsv(csvText),
    fetchedAt: new Date().toISOString(),
  }
}

export const getSchedules = cache(fetchSchedulePayload)