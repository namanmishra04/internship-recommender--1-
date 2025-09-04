import type { Internship } from "@/types"

export const defaultInternships: Internship[] = [
  {
    id: "ex-1",
    title: "Frontend Engineering Intern",
    description: "Work with React and TypeScript to build accessible UI components and improve performance.",
    requirements: ["react", "typescript", "css"],
    location: "Remote",
    sector: "Software",
  },
  {
    id: "ex-2",
    title: "Data Science Intern",
    description: "Analyze datasets, build features, and create simple models to derive insights.",
    requirements: ["python", "sql", "pandas"],
    location: "New York",
    sector: "Data",
  },
  {
    id: "ex-3",
    title: "UX/UI Design Intern",
    description: "Contribute to wireframes, prototypes, and visual design with a focus on usability.",
    requirements: ["figma", "ux", "ui"],
    location: "San Francisco",
    sector: "Design",
  },
]
