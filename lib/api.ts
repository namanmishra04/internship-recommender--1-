import useSWR, { mutate } from "swr"
import type { Internship, UserProfile } from "@/types"

const fetcher = async (input: RequestInfo, init?: RequestInit) => {
  const res = await fetch(input, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers || {}) },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `Request failed: ${res.status}`)
  }
  return res.json()
}

export type CreateInternshipInput = {
  title: string
  description: string
  requirements: string[]
  location: string
  sector: string
}

// Internships
export function useInternships() {
  const { data, error, isLoading, mutate } = useSWR<{ data: Internship[] }>("/api/internships", fetcher)
  return {
    internships: data?.data || [],
    error,
    isLoading,
    mutate, // ✅ Add this line
  }
}

export async function createInternship(payload: CreateInternshipInput) {
  await fetcher("/api/internships", { method: "POST", body: JSON.stringify(payload) })
  await mutate("/api/internships")
}

export async function deleteInternship(id: string) {
  await fetcher(`/api/internships/${id}`, { method: "DELETE" })
  await mutate("/api/internships")
}

export async function uploadCSV(text: string) {
  const res = await fetch("/api/internships/upload", {
    method: "POST",
    headers: { "content-type": "text/csv" },
    body: text,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || "Upload failed")
  }
  await mutate("/api/internships")
}

// Profile
export function useProfile() {
  const { data, error, isLoading } = useSWR<{ data: UserProfile | null }>("/api/profile", fetcher)
  return { profile: data?.data || null, error, isLoading }
}

export async function saveProfile(p: UserProfile) {
  await fetcher("/api/profile", { method: "PUT", body: JSON.stringify(p) })
  await mutate("/api/profile")
}

// Recommendations
export function useRecommendations(p: UserProfile | null | undefined) {
  const key = p ? ["/api/recommendations", p] : null
  const { data, error, isLoading } = useSWR<{ data: (Internship & { score: number })[] }>(key, ([url, body]) =>
    fetcher(url, { method: "POST", body: JSON.stringify(body) }),
  )
  return { recommendations: data?.data || [], error, isLoading }
}
