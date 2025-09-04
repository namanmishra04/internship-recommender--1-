export type UserProfile = {
  name: string
  email: string
  skills: string[]
  interests: string[]
  desiredLocation?: string
  sectorPreference?: string
}

type Internship = {
  id: string
  title: string
  description: string
  requirements: string[]
  location: string
  sector: string
}

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

let internships: Internship[] = []
let profile: UserProfile | null = null

export const db = {
  listInternships(): Internship[] {
    return internships
  },
  createInternship(input: Omit<Internship, "id">): Internship {
    const item: Internship = { id: uid(), ...input }
    internships = [item, ...internships]
    return item
  },
  getProfile(): UserProfile | null {
    return profile
  },
  upsertProfile(p: UserProfile): UserProfile {
    profile = { ...p }
    return profile
  },
}
