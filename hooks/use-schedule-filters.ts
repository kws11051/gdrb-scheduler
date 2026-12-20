"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import {
  filterSchedules,
  type ScheduleFilterState,
} from "@/lib/schedule/filters"
import type { ScheduleItem } from "@/lib/schedule/types"

function readFilterState(searchParams: URLSearchParams): ScheduleFilterState {
  const statusParam = searchParams.get("status")
  const status =
    statusParam === "done" || statusParam === "pending" ? statusParam : "all"

  return {
    department: searchParams.get("dept") ?? "all",
    status,
    query: searchParams.get("q") ?? "",
  }
}

export function useScheduleFilters(items: ScheduleItem[]) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const filters = React.useMemo(
    () => readFilterState(searchParams),
    [searchParams]
  )

  const filteredItems = React.useMemo(
    () => filterSchedules(items, filters),
    [items, filters]
  )

  const setFilters = React.useCallback(
    (patch: Partial<ScheduleFilterState>) => {
      const next = { ...filters, ...patch }
      const params = new URLSearchParams(searchParams.toString())

      if (next.department === "all") {
        params.delete("dept")
      } else {
        params.set("dept", next.department)
      }

      if (next.status === "all") {
        params.delete("status")
      } else {
        params.set("status", next.status)
      }

      const query = next.query.trim()
      if (query) {
        params.set("q", query)
      } else {
        params.delete("q")
      }

      const queryString = params.toString()
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      })
    },
    [filters, pathname, router, searchParams]
  )

  const selectedDay = searchParams.get("day")

  const setSelectedDay = React.useCallback(
    (day: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (day) {
        params.set("day", day)
      } else {
        params.delete("day")
      }
      const queryString = params.toString()
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      })
    },
    [pathname, router, searchParams]
  )

  const activeTab = searchParams.get("view") ?? "month"

  const setActiveTab = React.useCallback(
    (view: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (view === "month") {
        params.delete("view")
      } else {
        params.set("view", view)
      }
      const queryString = params.toString()
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      })
    },
    [pathname, router, searchParams]
  )

  return {
    filters,
    setFilters,
    filteredItems,
    selectedDay,
    setSelectedDay,
    activeTab,
    setActiveTab,
  }
}