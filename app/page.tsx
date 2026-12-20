import { Suspense } from "react"

import { ScheduleDashboard } from "@/components/dashboard/schedule-dashboard"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  getSchedules,
  ScheduleFetchError,
} from "@/lib/schedule/fetch-schedules"
import { refreshSchedules } from "@/app/actions"

export default async function Page() {
  try {
    const { items, fetchedAt } = await getSchedules()
    return (
      <Suspense fallback={null}>
        <ScheduleDashboard items={items} fetchedAt={fetchedAt} />
      </Suspense>
    )
  } catch (error) {
    const message =
      error instanceof ScheduleFetchError
        ? error.message
        : "일정 데이터를 불러오는 중 오류가 발생했습니다."

    return (
      <div className="mx-auto flex max-w-lg flex-col gap-4 p-6">
        <Alert variant="destructive">
          <AlertTitle>데이터를 불러올 수 없습니다</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
        <form action={refreshSchedules}>
          <Button type="submit" variant="outline">
            다시 시도
          </Button>
        </form>
      </div>
    )
  }
}