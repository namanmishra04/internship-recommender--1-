// types/internship.ts

export type Internship = {
  id?: number
  title: string
  description: string
  requirements: string[] // matches Prisma schema
  location: string
  sector: string
  createdAt?: string | Date
}
