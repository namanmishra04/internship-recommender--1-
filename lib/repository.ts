import { getPrisma } from "./prisma"

export type Internship = {
  id: string
  title: string
  description?: string
  requirements: string[]
  location: string
  sector: string
  createdAt?: string
  updatedAt?: string
}

export type UserProfile = {
  id?: string
  name: string
  email: string
  skills: string[]
  interests: string[]
  desiredLocation?: string
  sectorPreference?: string
  updatedAt?: string
}

export interface InternshipRepo {
  list(): Promise<Internship[]>
  create(data: Omit<Internship, "id" | "createdAt" | "updatedAt">): Promise<Internship>
}

export interface ProfileRepo {
  get(): Promise<UserProfile | null>
  upsert(p: Omit<UserProfile, "id" | "updatedAt">): Promise<UserProfile>
}

// ------- In-memory fallback (no envs required) -------
const memInternships: Internship[] = []
let memProfile: UserProfile | null = null

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

const MemoryInternshipRepo: InternshipRepo = {
  async list() {
    return memInternships
  },
  async create(data) {
    const now = new Date().toISOString()
    const item: Internship = { id: uid(), createdAt: now, updatedAt: now, ...data }
    memInternships.unshift(item)
    return item
  },
}

const MemoryProfileRepo: ProfileRepo = {
  async get() {
    return memProfile
  },
  async upsert(p) {
    const now = new Date().toISOString()
    if (!memProfile) {
      memProfile = { id: "me", updatedAt: now, ...p }
    } else {
      memProfile = { ...memProfile, ...p, updatedAt: now }
    }
    return memProfile
  },
}

// ------- Prisma-backed repos (enabled when DATABASE_URL exists) -------
const PrismaInternshipRepo: InternshipRepo = {
  async list() {
    const prisma = await getPrisma()
    const rows = await prisma.internship.findMany({ orderBy: { createdAt: "desc" } })
    return rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      description: r.description ?? undefined,
      requirements: (r.requirements as string[]) ?? [],
      location: r.location,
      sector: r.sector,
      createdAt: r.createdAt?.toISOString?.() ?? undefined,
      updatedAt: r.updatedAt?.toISOString?.() ?? undefined,
    }))
  },
  async create(data) {
    const prisma = await getPrisma()
    const r = await prisma.internship.create({
      data: {
        title: data.title,
        description: data.description ?? null,
        requirements: data.requirements ?? [],
        location: data.location,
        sector: data.sector,
      },
    })
    return {
      id: r.id,
      title: r.title,
      description: r.description ?? undefined,
      requirements: (r.requirements as string[]) ?? [],
      location: r.location,
      sector: r.sector,
      createdAt: r.createdAt?.toISOString?.(),
      updatedAt: r.updatedAt?.toISOString?.(),
    }
  },
}

const PrismaProfileRepo: ProfileRepo = {
  async get() {
    const prisma = await getPrisma()
    const r = await prisma.userProfile.findFirst()
    if (!r) return null
    return {
      id: r.id,
      name: r.name,
      email: r.email,
      skills: (r.skills as string[]) ?? [],
      interests: (r.interests as string[]) ?? [],
      desiredLocation: r.desiredLocation ?? undefined,
      sectorPreference: r.sectorPreference ?? undefined,
      updatedAt: r.updatedAt?.toISOString?.(),
    }
  },
  async upsert(p) {
    const prisma = await getPrisma()
    const existing = await prisma.userProfile.findFirst()
    const r = existing
      ? await prisma.userProfile.update({
          where: { id: existing.id },
          data: {
            name: p.name,
            email: p.email,
            skills: p.skills ?? [],
            interests: p.interests ?? [],
            desiredLocation: p.desiredLocation ?? null,
            sectorPreference: p.sectorPreference ?? null,
          },
        })
      : await prisma.userProfile.create({
          data: {
            name: p.name,
            email: p.email,
            skills: p.skills ?? [],
            interests: p.interests ?? [],
            desiredLocation: p.desiredLocation ?? null,
            sectorPreference: p.sectorPreference ?? null,
          },
        })
    return {
      id: r.id,
      name: r.name,
      email: r.email,
      skills: (r.skills as string[]) ?? [],
      interests: (r.interests as string[]) ?? [],
      desiredLocation: r.desiredLocation ?? undefined,
      sectorPreference: r.sectorPreference ?? undefined,
      updatedAt: r.updatedAt?.toISOString?.(),
    }
  },
}

// ------- Public factory -------
export function getRepos(): { internships: InternshipRepo; profile: ProfileRepo } {
  const usePrisma = Boolean(process.env.DATABASE_URL)
  if (usePrisma) {
    return { internships: PrismaInternshipRepo, profile: PrismaProfileRepo }
  }
  return { internships: MemoryInternshipRepo, profile: MemoryProfileRepo }
}
