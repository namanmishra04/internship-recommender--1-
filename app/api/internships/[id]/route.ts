import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma" // Adjust path to your Prisma client

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id)
  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 })
  }

  const item = await prisma.internship.findUnique({ where: { id } })
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  return NextResponse.json({ data: item })
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id)
  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 })
  }

  try {
    const patch = await req.json()

    // Validate or sanitize patch fields if necessary here

    const updated = await prisma.internship.update({
      where: { id },
      data: patch,
    })

    return NextResponse.json({ data: updated })
  } catch (error: any) {
    if (error.code === 'P2025') { // Prisma error code for record not found on update
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json({ error: "Invalid JSON or update failed" }, { status: 400 })
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id)
  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 })
  }

  try {
    await prisma.internship.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error: any) {
    if (error.code === 'P2025') { // Record not found
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json({ error: "Delete failed" }, { status: 400 })
  }
}
