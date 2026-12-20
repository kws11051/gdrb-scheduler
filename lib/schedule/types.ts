export type ScheduleStatus = "done" | "pending"

export type ScheduleItem = {
  id: string
  date: string
  weekday: string
  timeLabel: string
  isAllDay: boolean
  sortMinutes: number
  title: string
  department: string
  status: ScheduleStatus
  note: string
}

export type ScheduleGroup = {
  date: string
  weekday: string
  items: ScheduleItem[]
}