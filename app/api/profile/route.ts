import { NextResponse } from "next/server"
import { getRepos, type UserProfile } from "@/lib/repository"

export async function GET() {
  const { profile } = getRepos()
  const data = await profile.get()
  return NextResponse.json({ data })
}

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as UserProfile
    if (!body.name || !body.email) {
      return NextResponse.json({ error: "name and email are required" }, { status: 400 })
    }
    const cleaned: UserProfile = {
      name: body.name.trim(),
      email: body.email.trim(),
      skills: (body.skills || []).map((s) => s.trim()).filter(Boolean),
      interests: (body.interests || []).map((s) => s.trim()).filter(Boolean),
      desiredLocation: body.desiredLocation?.trim() || "",
      sectorPreference: body.sectorPreference?.trim() || "",
    }
    const { profile } = getRepos()
    const data = await profile.upsert(cleaned)
    return NextResponse.json({ data })
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
}
