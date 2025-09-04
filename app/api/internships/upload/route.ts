import { NextResponse } from "next/server"
import { db } from "../../_store"

function parseCSV(
  text: string,
): { title: string; description: string; requirements: string[]; location: string; sector: string }[] {
  // Basic CSV: headers + rows; commas for columns; requirements split by ; | , / ; no quoted commas support
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  if (lines.length === 0) return []
  const header = lines[0].toLowerCase()
  const expected = ["title", "description", "requirements", "location", "sector"]
  const hasHeader = expected.every((h) => header.includes(h))
  const rows = hasHeader ? lines.slice(1) : lines

  return rows
    .map((row) => {
      const cols = row.split(",").map((c) => c.trim())
      const [title = "", description = "", reqsRaw = "", location = "", sector = "Software"] = cols
      const requirements = reqsRaw
        .split(/[|;,/]/)
        .map((s) => s.trim())
        .filter(Boolean)
      return { title, description, requirements, location, sector }
    })
    .filter((r) => r.title && r.description && r.location && r.sector)
}

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") || ""
  if (contentType.includes("text/csv")) {
    const text = await req.text()
    const items = parseCSV(text)
    const added = db.addManyInternships(items)
    return NextResponse.json({ added })
  }

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData()
    const file = form.get("file")
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "file is required" }, { status: 400 })
    }
    const text = await (file as File).text()
    const items = parseCSV(text)
    const added = db.addManyInternships(items)
    return NextResponse.json({ added })
  }

  return NextResponse.json({ error: "Unsupported content type" }, { status: 415 })
}
