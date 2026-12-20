"use client"

import * as React from "react"
import { useTransition } from "react"

import { refreshSchedules } from "@/app/actions"
import { ScheduleAgendaView } from "@/components/dashboard/schedule-agenda-view"
import { ScheduleFilters } from "@/components/dashboard/schedule-filters"
import { ScheduleMonthView } from "@/components/dashboard/schedule-month-view"
import { ScheduleStats } from "@/components/dashboard/schedule-stats"
import { ScheduleTableView } from "@/components/dashboard/schedule-table-view"
import { Button } from "@/components/ui/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { useScheduleFilters } from "@/hooks/use-schedule-filters"
import { toIsoDateLocal } from "@/lib/schedule/filters"
import type { ScheduleItem } from "@/lib/schedule/types"

type ScheduleDashboardProps = {
  items: ScheduleItem[]
  fetchedAt: string
}

export function ScheduleDashboard({ items, fetchedAt }: ScheduleDashboardProps) {
  const [pending, startTransition] = useTransition()
  const {
    filters,
    setFilters,
    filteredItems,
    selectedDay,
    setSelectedDay,
    activeTab,
    setActiveTab,
  } = useScheduleFilters(items)

  const syncedAt = new Date(fetchedAt).toLocaleString("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  })

  function handleJumpToday() {
    const today = toIsoDateLocal(new Date())
    setSelectedDay(today)
    setActiveTab("agenda")
    requestAnimationFrame(() => {
      document.getElementById(`agenda-day-${today}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    })
  }

  function handleRefresh() {
    startTransition(() => {
      void refreshSchedules()
    })
  }

  React.useEffect(() => {
    if (!selectedDay && items[0]?.date) {
      setSelectedDay(items[0].date)
    }
  }, [items, selectedDay, setSelectedDay])

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 pb-10 sm:p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            일정 대시보드
          </h1>
          <p className="text-muted-foreground text-sm">
            Google 스프레드시트 일정을 월간·아젠다·테이블로 빠르게 확인합니다.
          </p>
          <p className="text-muted-foreground text-xs">마지막 동기화: {syncedAt}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={pending}
        >
          {pending ? "새로고침 중…" : "새로고침"}
        </Button>
      </header>

      <ScheduleStats items={filteredItems} />

      <ScheduleFilters
        allItems={items}
        filters={filters}
        onChange={setFilters}
        onJumpToday={handleJumpToday}
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value)}
        className="gap-4"
      >
        <TabsList>
          <TabsTrigger value="month">월간</TabsTrigger>
          <TabsTrigger value="agenda">리스트</TabsTrigger>
          <TabsTrigger value="table">테이블</TabsTrigger>
        </TabsList>

        <TabsContent value="month">
          <ScheduleMonthView
            items={filteredItems}
            selectedDay={selectedDay}
            onSelectedDayChange={setSelectedDay}
          />
        </TabsContent>

        <TabsContent value="agenda">
          <ScheduleAgendaView items={filteredItems} focusDay={selectedDay} />
        </TabsContent>

        <TabsContent value="table">
          <ScheduleTableView items={filteredItems} />
        </TabsContent>
      </Tabs>
    </div>
  )
}