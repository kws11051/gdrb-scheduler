"use server"

import { revalidatePath, updateTag } from "next/cache"

export async function refreshSchedules() {
  updateTag("schedules")
  revalidatePath("/")
}