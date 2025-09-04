"use client"

import type React from "react"
import { uploadCSV } from "@/lib/api"
import type { Internship } from "@/types/internship" // Import Internship type

type Props = {
  onBulkAdd: (internships: Internship[]) => void
}

export function CsvUpload({ onBulkAdd }: Props) {
  const parse = async (file: File) => {
    const text = await file.text()
    await uploadCSV(text)
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) parse(f)
  }

  return (
    <div className="mt-4">
      <input
        type="file"
        accept=".csv,text/csv"
        onChange={onChange}
        aria-label="Upload CSV"
        className="block w-full text-sm text-foreground/90 file:mr-4 file:rounded-md file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white hover:file:bg-blue-700"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        Expected columns: title, description, requirements, location, sector. Use commas to separate columns and delimit
        requirements with commas, semicolons, pipes, or slashes.
      </p>
    </div>
  )
}
