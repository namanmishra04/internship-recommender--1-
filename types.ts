export type Internship = {
  id: string
  title: string
  description: string
  requirements: string[]
  location: string
  sector: string
}

export type UserProfile = {
  name: string
  email: string
  skills: string[]
  interests: string[]
  desiredLocation: string
  sectorPreference: string
}
