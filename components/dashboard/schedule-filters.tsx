"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { uniqueDepartments } from "@/lib/schedule/filters"
import type { ScheduleItem } from "@/lib/schedule/types"
import type { ScheduleFilterState } from "@/lib/schedule/filters"
import { toIsoDateLocal } from "@/lib/schedule/filters"

type ScheduleFiltersProps = {
  allItems: ScheduleItem[]
  filters: ScheduleFilterState
  onChange: (patch: Partial<ScheduleFilterState>) => void
  onJumpToday: () => void
}

export function ScheduleFilters({
  allItems,
  filters,
  onChange,
  onJumpToday,
}: ScheduleFiltersProps) {
  const departments = uniqueDepartments(allItems)

  const statusValue =
    filters.status === "all"
      ? (["all"] as const)
      : ([filters.status] as const)

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/60 p-4 backdrop-blur-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <Select
            value={filters.department}
            onValueChange={(value) =>
              onChange({ department: value ?? "all" })
            }
          >
            <SelectTrigger className="w-full sm:w-48" aria-label="부서 필터">
              <SelectValue placeholder="부서 전체" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">부서 전체</SelectItem>
              {departments.map((department) => (
                <SelectItem key={department} value={department}>
                  {department}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <ToggleGroup
            value={statusValue}
            onValueChange={(next) => {
              const value = next[0] ?? "all"
              onChange({
                status:
                  value === "done" || value === "pending" ? value : "all",
              })
            }}
            variant="outline"
            spacing={0}
            className="w-full sm:w-auto"
          >
            <ToggleGroupItem value="all" aria-label="전체 상태">
              전체
            </ToggleGroupItem>
            <ToggleGroupItem value="pending" aria-label="미완료만">
              미완료
            </ToggleGroupItem>
            <ToggleGroupItem value="done" aria-label="완료만">
              완료
            </ToggleGroupItem>
          </ToggleGroup>

          <Input
            value={filters.query}
            onChange={(event) => onChange({ query: event.target.value })}
            placeholder="일정·비고 검색"
            className="w-full sm:min-w-56 sm:flex-1"
            aria-label="일정 검색"
          />
        </div>

        <Button
          type="button"
          variant="secondary"
          onClick={onJumpToday}
          className="w-full sm:w-auto"
        >
          오늘로 이동 ({toIsoDateLocal(new Date())})
        </Button>
      </div>
    </div>
  )
}