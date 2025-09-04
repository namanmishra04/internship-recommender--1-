import type { Internship, UserProfile } from "@/types"

export function recommendInternships(profile: UserProfile, internships: Internship[]) {
  return internships
    .map((i) => {
      const score = scoreMatch(profile, i)
      return { internship: i, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
}

function scoreMatch(p: UserProfile, i: Internship) {
  let score = 0

  // Location and sector preference
  if (p.desiredLocation && i.location.toLowerCase().includes(p.desiredLocation.toLowerCase())) score += 3
  if (p.sectorPreference && i.sector.toLowerCase() === p.sectorPreference.toLowerCase()) score += 3

  // Skills overlap
  const skillSet = new Set(p.skills.map((s) => s.toLowerCase()))
  for (const req of i.requirements) {
    if (skillSet.has(req.toLowerCase())) score += 1
  }

  // Interests appearing in title/description
  for (const interest of p.interests) {
    const q = interest.toLowerCase()
    if (i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)) {
      score += 1
    }
  }

  return score
}
