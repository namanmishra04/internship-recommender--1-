import { NextResponse } from "next/server"
import { getRepos } from "@/lib/repository"

type CreateBody = {
  title: string
  description: string
  requirements: string[] | string
  location: string
  sector: string
}

export async function GET() {
  const { internships } = getRepos()
  const data = await internships.list()
  return NextResponse.json({ data })
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CreateBody
    if (!body.title || !body.description || !body.location || !body.sector) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }
    const reqs = Array.isArray(body.requirements)
      ? body.requirements
      : (body.requirements || "")
          .split(/[|;,]/)
          .map((s) => s.trim())
          .filter(Boolean)

    const { internships } = getRepos()
    const created = await internships.create({
      title: body.title.trim(),
      description: body.description.trim(),
      requirements: reqs,
      location: body.location.trim(),
      sector: body.sector.trim(),
    })
    return NextResponse.json({ data: created }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
}
