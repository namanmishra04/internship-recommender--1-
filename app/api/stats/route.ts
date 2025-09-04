import { NextResponse } from "next/server"
import { db } from "../_store"

export async function GET() {
  const items = await db.listInternships()
  const bySector: Record<string, number> = {}
  const byLocation: Record<string, number> = {}
  for (const i of items) {
    bySector[i.sector] = (bySector[i.sector] || 0) + 1
    byLocation[i.location] = (byLocation[i.location] || 0) + 1
  }
  return NextResponse.json({ data: { bySector, byLocation, total: items.length } })
}
