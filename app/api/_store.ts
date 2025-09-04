// _store.ts - Now using actual database storage
import { PrismaClient } from '@prisma/client'

export type UserProfile = {
  id?: number
  name: string
  email: string
  password?: string  // Optional for frontend use
  education: string
  skills: string[]
  location: string
  sector: string
  createdAt?: Date
  updatedAt?: Date
}

export type Internship = {
  id: number
  title: string
  description: string
  requirements: string[]
  location: string
  sector: string
  createdAt?: Date
}

// Initialize Prisma client
const prisma = new PrismaClient()

// Utility functions for skills conversion
const skillsToString = (skills: string[]): string => skills.join(', ')
const skillsFromString = (skillsString: string): string[] => 
  skillsString.split(',').map(s => s.trim()).filter(Boolean)

export const db = {
  // Internship methods
  async listInternships(): Promise<Internship[]> {
    const internships = await prisma.internship.findMany({
      orderBy: { createdAt: 'desc' }
    })
    
    return internships.map(internship => ({
      ...internship,
      requirements: skillsFromString(internship.requirements)
    }))
  },

  async createInternship(input: Omit<Internship, "id" | "createdAt">): Promise<Internship> {
    const internship = await prisma.internship.create({
      data: {
        title: input.title,
        description: input.description,
        requirements: Array.isArray(input.requirements) 
          ? skillsToString(input.requirements)
          : input.requirements as string,
        location: input.location,
        sector: input.sector
      }
    })

    return {
      ...internship,
      requirements: skillsFromString(internship.requirements)
    }
  },

  async getInternshipById(id: number): Promise<Internship | null> {
    const internship = await prisma.internship.findUnique({
      where: { id }
    })

    if (!internship) return null

    return {
      ...internship,
      requirements: skillsFromString(internship.requirements)
    }
  },

  async deleteInternship(id: number): Promise<boolean> {
    try {
      await prisma.internship.delete({
        where: { id }
      })
      return true
    } catch {
      return false
    }
  },

  // User profile methods
  async getProfile(): Promise<UserProfile | null> {
    // For now, get the first user. You might want to implement proper user sessions
    const user = await prisma.user.findFirst()
    
    if (!user) return null

    return {
      ...user,
      skills: skillsFromString(user.skills),
      password: undefined // Don't return password to frontend
    }
  },

  async getProfileByEmail(email: string): Promise<UserProfile | null> {
    const user = await prisma.user.findUnique({
      where: { email }
    })
    
    if (!user) return null

    return {
      ...user,
      skills: skillsFromString(user.skills),
      password: undefined
    }
  },

  async upsertProfile(p: Omit<UserProfile, "id" | "createdAt" | "updatedAt">): Promise<UserProfile> {
    // Check if user exists by email
    const existingUser = await prisma.user.findUnique({
      where: { email: p.email }
    })

    let user
    if (existingUser) {
      // Update existing user
      user = await prisma.user.update({
        where: { email: p.email },
        data: {
          name: p.name,
          education: p.education,
          skills: skillsToString(p.skills),
          location: p.location,
          sector: p.sector,
          ...(p.password && { password: p.password })
        }
      })
    } else {
      // Create new user
      user = await prisma.user.create({
        data: {
          name: p.name,
          email: p.email,
          password: p.password || 'defaultPassword', // You should hash this
          education: p.education,
          skills: skillsToString(p.skills),
          location: p.location,
          sector: p.sector
        }
      })
    }

    return {
      ...user,
      skills: skillsFromString(user.skills),
      password: undefined
    }
  },

  async createUser(userData: Omit<UserProfile, "id" | "createdAt" | "updatedAt">): Promise<UserProfile> {
    const user = await prisma.user.create({
      data: {
        name: userData.name,
        email: userData.email,
        password: userData.password || 'defaultPassword', // Hash this in production
        education: userData.education,
        skills: skillsToString(userData.skills),
        location: userData.location,
        sector: userData.sector
      }
    })

    return {
      ...user,
      skills: skillsFromString(user.skills),
      password: undefined
    }
  },

  async updateUser(id: number, userData: Partial<UserProfile>): Promise<UserProfile | null> {
    try {
      const user = await prisma.user.update({
        where: { id },
        data: {
          ...(userData.name && { name: userData.name }),
          ...(userData.email && { email: userData.email }),
          ...(userData.password && { password: userData.password }),
          ...(userData.education && { education: userData.education }),
          ...(userData.skills && { skills: skillsToString(userData.skills) }),
          ...(userData.location && { location: userData.location }),
          ...(userData.sector && { sector: userData.sector })
        }
      })

      return {
        ...user,
        skills: skillsFromString(user.skills),
        password: undefined
      }
    } catch {
      return null
    }
  },

  async deleteUser(id: number): Promise<boolean> {
    try {
      await prisma.user.delete({
        where: { id }
      })
      return true
    } catch {
      return false
    }
  },

  // Search methods
  async searchInternships(query: {
    sector?: string
    location?: string
    skills?: string[]
  }): Promise<Internship[]> {
    const whereClause: any = {}
    
    if (query.sector) {
      whereClause.sector = { contains: query.sector, mode: 'insensitive' }
    }
    
    if (query.location) {
      whereClause.location = { contains: query.location, mode: 'insensitive' }
    }
    
    if (query.skills && query.skills.length > 0) {
      whereClause.OR = query.skills.map(skill => ({
        requirements: { contains: skill, mode: 'insensitive' }
      }))
    }

    const internships = await prisma.internship.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' }
    })

    return internships.map(internship => ({
      ...internship,
      requirements: skillsFromString(internship.requirements)
    }))
  },

  // Utility methods
  skillsToString,
  skillsFromString,

  // Cleanup method (call this when your app shuts down)
  async disconnect() {
    await prisma.$disconnect()
  }
}