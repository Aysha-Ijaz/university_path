// ─── UniPath API Client ──────────────────────────────────────────────────────
// All requests go through the Flask backend which talks to Supabase PostgreSQL.
// Set NEXT_PUBLIC_API_URL in your .env.local pointing to your Flask server.
// ────────────────────────────────────────────────────────────────────────────

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "Unknown error")
    throw new Error(`API ${res.status}: ${text}`)
  }
  return res.json() as Promise<T>
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface University {
  id: string
  name: string
  slug: string
  image: string | null
  logo: string | null
  city: string
  province: string
  type: "Public" | "Private"
  ranking: number | null
  deadline: string | null          // ISO date string
  admission_status: "Open" | "Closing Soon" | "Closed"
  official_apply_link: string | null
  without_math: boolean
  merit: string | null             // e.g. "75%–85%"
  scholarship_available: boolean
}

export interface Department {
  id: string
  university_id: string
  department_name: string
  degree_type: string
  eligibility: string | null
}

export interface Scholarship {
  id: string
  title: string
  slug: string
  image: string | null
  university_name: string
  logo: string | null
  province: string
  city: string
  scholarship_type: string         // e.g. "Government" | "University" | "International"
  funding_type: string             // e.g. "Fully Funded" | "Partial" | "Tuition Waiver"
  eligibility_type: string         // e.g. "Merit" | "Need-Based" | "Hafiz-e-Quran"
  department: string
  amount: string | null
  benefits: string | null
  deadline: string | null
  apply_link: string | null
  status: "Open" | "Closed"
  featured: boolean
}

export interface MeritList {
  id: string
  university_id: string
  university_name: string
  campus: string
  department: string
  city: string
  province: string
  university_type: string
  year: number
  opening_merit: number
  closing_merit: number
  merit_trend: "Increasing" | "Decreasing" | "Stable"
  status: "Open" | "Closed"
}

export interface UniversityFormula {
  id: string
  university_id: string
  department: string
  matric_weight: number
  inter_weight: number
  olevel_weight: number
  alevel_weight: number
  entry_test_weight: number
}

export interface ScholarshipTrend {
  id: string
  scholarship_id: string
  year: number
  average_selected_aggregate: number
  minimum_selected_aggregate: number
}

export interface ChatMessage {
  role: "user" | "bot"
  content: string
  cards?: Record<string, unknown>[]
}

// ─── Universities ─────────────────────────────────────────────────────────────

export interface UniversityFilters {
  search?: string
  city?: string
  type?: string
  department?: string
  without_math?: boolean
  status?: string
  sort?: string
}

export const getUniversities = (filters: UniversityFilters = {}) => {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== null) params.set(k, String(v))
  })
  const qs = params.toString()
  return apiFetch<University[]>(`/api/universities${qs ? `?${qs}` : ""}`)
}

export const getUniversityDepartments = (universityId: string) =>
  apiFetch<Department[]>(`/api/universities/${universityId}/departments`)

// ─── Scholarships ─────────────────────────────────────────────────────────────

export interface ScholarshipFilters {
  search?: string
  province?: string
  scholarship_type?: string
  funding_type?: string
  eligibility_type?: string
  department?: string
  status?: string
  sort?: string
}

export const getScholarships = (filters: ScholarshipFilters = {}) => {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== null) params.set(k, String(v))
  })
  const qs = params.toString()
  return apiFetch<Scholarship[]>(`/api/scholarships${qs ? `?${qs}` : ""}`)
}

export const getScholarshipTrends = (scholarshipId: string) =>
  apiFetch<ScholarshipTrend[]>(`/api/scholarships/${scholarshipId}/trends`)

// ─── Merit Lists ──────────────────────────────────────────────────────────────

export interface MeritFilters {
  search?: string
  university?: string
  department?: string
  city?: string
  year?: number | string
  university_type?: string
  sort?: string
}

export const getMeritLists = (filters: MeritFilters = {}) => {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== null) params.set(k, String(v))
  })
  const qs = params.toString()
  return apiFetch<MeritList[]>(`/api/merit-lists${qs ? `?${qs}` : ""}`)
}

// ─── Formulas ─────────────────────────────────────────────────────────────────

export const getFormulas = (universityId?: string) => {
  const qs = universityId ? `?university_id=${universityId}` : ""
  return apiFetch<UniversityFormula[]>(`/api/formulas${qs}`)
}

// ─── Admission Chance Predictor ───────────────────────────────────────────────

export interface PredictorPayload {
  qualification_type: "matric_fsc" | "olevel_alevel"
  matric_obtained?: number
  matric_total?: number
  inter_obtained?: number
  inter_total?: number
  olevel_obtained?: number
  olevel_total?: number
  alevel_obtained?: number
  alevel_total?: number
  entry_test_marks?: number
  university_id: string
  department: string
}

export interface PredictorResult {
  aggregate: number
  chance: "High" | "Moderate" | "Low"
  chance_message: string
  closing_merit_last_year: number | null
  merit_trend: string
  minimum_entry_test_required: number | null
  formula_breakdown: Record<string, number>
  trend_data: Array<{ year: number; closing_merit: number }>
  safe_universities: Array<{ name: string; department: string; city: string }>
  insights: string[]
}

export const predictAdmission = (payload: PredictorPayload) =>
  apiFetch<PredictorResult>("/api/predict-admission", {
    method: "POST",
    body: JSON.stringify(payload),
  })

// ─── Scholarship Chance Predictor ─────────────────────────────────────────────

export interface ScholarshipPredictorPayload {
  qualification_type: "matric_fsc" | "olevel_alevel"
  matric_obtained?: number
  matric_total?: number
  inter_obtained?: number
  inter_total?: number
  olevel_obtained?: number
  olevel_total?: number
  alevel_obtained?: number
  alevel_total?: number
  entry_test_marks?: number
  scholarship_preferences: string[]
  interested_department: string
}

export interface ScholarshipPredictorResult {
  aggregate: number
  recommended: Array<{
    scholarship: Scholarship
    chance: "High" | "Moderate" | "Low"
    message: string
    eligibility_score: number
  }>
}

export const predictScholarship = (payload: ScholarshipPredictorPayload) =>
  apiFetch<ScholarshipPredictorResult>("/api/predict-scholarship", {
    method: "POST",
    body: JSON.stringify(payload),
  })

// ─── Chatbot ──────────────────────────────────────────────────────────────────

export const sendChatMessage = (message: string, history: ChatMessage[]) =>
  apiFetch<{ reply: string; cards?: Record<string, unknown>[] }>("/api/chat", {
    method: "POST",
    body: JSON.stringify({ message, history }),
  })

// ─── Filter Options (populated from DB) ──────────────────────────────────────

export interface FilterOptions {
  cities: string[]
  provinces: string[]
  departments: string[]
  years: number[]
  universities: Array<{ id: string; name: string }>
}

export const getFilterOptions = () =>
  apiFetch<FilterOptions>("/api/filter-options")
