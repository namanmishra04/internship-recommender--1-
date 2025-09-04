import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma" // 👈 Adjust this import based on your project setup

// Helper to parse CSV lines into Internship input
function parseCSV(
  text: string,
): { title: string; description: string; requirements: string[]; location: string; sector: string }[] {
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
    .map((row, idx) => {
      const cols = row.split(",").map((c) => c.trim())

      if (cols.length < 5) {
        console.warn(`Skipping row ${idx + 1}: Not enough columns`)
        return null
      }

      const [title, description, reqsRaw, location, sector] = cols

      const requirements = reqsRaw
        .split(/[|;,/]/)
        .map((s) => s.trim())
        .filter(Boolean)

      return {
        title,
        description,
        requirements,
        location,
        sector,
      }
    })
    .filter((r): r is NonNullable<typeof r> => !!r && r.title && r.description && r.location && r.sector)
}

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") || ""

  let text: string

  try {
    if (contentType.includes("text/csv")) {
      text = await req.text()
    } else if (contentType.includes("multipart/form-data")) {
      const form = await req.formData()
      const file = form.get("file")
      if (!file || !(file instanceof File)) {
        return NextResponse.json({ error: "file is required" }, { status: 400 })
      }
      text = await file.text()
    } else {
      return NextResponse.json({ error: "Unsupported content type" }, { status: 415 })
    }

    const items = parseCSV(text)

    if (items.length === 0) {
      return NextResponse.json({ error: "No valid entries found in CSV." }, { status: 400 })
    }

    const result = await prisma.internship.createMany({
      data: items,
      skipDuplicates: true, // optional: prevents inserting duplicates
    })

    return NextResponse.json({ added: result.count }, { status: 201 })
  } catch (err: any) {
    console.error("CSV Upload Error:", err)
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 })
  }
}
