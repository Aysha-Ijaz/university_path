"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search, SlidersHorizontal, X, MapPin, Calendar, ExternalLink,
  BookmarkPlus, BookmarkCheck, ArrowUpRight, ChevronDown, GraduationCap,
  Star, Building2, CheckCircle2, Clock, AlertCircle, BarChart3
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Navbar } from "@/components/navbar"
import {
  getUniversities, getFilterOptions,
  type University, type FilterOptions
} from "@/lib/api"

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function UniversitySkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden border border-white/8" style={{ background: "rgba(13,30,53,0.6)" }}>
      <div className="shimmer h-48 w-full" />
      <div className="p-5 space-y-3">
        <div className="shimmer h-5 w-3/4 rounded-lg" />
        <div className="shimmer h-4 w-1/2 rounded-lg" />
        <div className="flex gap-2 mt-4">
          <div className="shimmer h-7 w-20 rounded-full" />
          <div className="shimmer h-7 w-24 rounded-full" />
        </div>
        <div className="shimmer h-10 w-full rounded-xl mt-2" />
      </div>
    </div>
  )
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: University["admission_status"] }) {
  const map = {
    "Open": { color: "#10B981", bg: "rgba(16,185,129,0.15)", icon: CheckCircle2 },
    "Closing Soon": { color: "#F59E0B", bg: "rgba(245,158,11,0.15)", icon: Clock },
    "Closed": { color: "#EF4444", bg: "rgba(239,68,68,0.15)", icon: AlertCircle },
  }
  const cfg = map[status]
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: cfg.bg, color: cfg.color }}
    >
      <cfg.icon className="w-3 h-3" />
      {status}
    </span>
  )
}

// ─── University Card ──────────────────────────────────────────────────────────
function UniversityCard({ uni, saved, onSave }: {
  uni: University
  saved: boolean
  onSave: (id: string) => void
}) {
  const deadline = uni.deadline ? new Date(uni.deadline) : null
  const daysLeft = deadline
    ? Math.ceil((deadline.getTime() - Date.now()) / 86_400_000)
    : null

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, boxShadow: "0 20px 60px rgba(11,31,58,0.5)" }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="group rounded-2xl overflow-hidden border border-white/8 flex flex-col"
      style={{ background: "rgba(13,30,53,0.7)", backdropFilter: "blur(12px)" }}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-navy/40">
        {uni.image ? (
          <Image src={uni.image} alt={uni.name} fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0B1F3A, #1E3A8A)" }}>
            <GraduationCap className="w-16 h-16 text-white/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E35] via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
            style={{
              background: uni.type === "Public" ? "rgba(30,58,138,0.9)" : "rgba(124,58,237,0.9)",
              color: "#fff",
              backdropFilter: "blur(8px)",
            }}
          >
            {uni.type}
          </span>
          {uni.without_math && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/80 text-white">
              No Math
            </span>
          )}
          {uni.scholarship_available && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold" style={{ background: "rgba(245,158,11,0.85)", color: "#0B1F3A" }}>
              Scholarship
            </span>
          )}
        </div>

        {/* Save button */}
        <motion.button
          onClick={() => onSave(uni.id)}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all"
          style={{
            background: saved ? "rgba(245,158,11,0.9)" : "rgba(11,31,58,0.7)",
            border: "1px solid rgba(255,255,255,0.15)",
            backdropFilter: "blur(8px)",
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {saved
            ? <BookmarkCheck className="w-4 h-4 text-[#0B1F3A]" />
            : <BookmarkPlus className="w-4 h-4 text-white/70" />
          }
        </motion.button>

        {/* Ranking */}
        {uni.ranking && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
            style={{ background: "rgba(245,158,11,0.9)", color: "#0B1F3A" }}>
            <Star className="w-3 h-3 fill-current" />
            #{uni.ranking}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-base font-bold text-white leading-tight" style={{ fontFamily: "Poppins, sans-serif" }}>
            {uni.name}
          </h3>
          <StatusBadge status={uni.admission_status} />
        </div>

        <div className="flex items-center gap-1.5 text-white/50 text-xs mb-3">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          {uni.city}, {uni.province}
        </div>

        {/* Merit & Deadline */}
        <div className="flex items-center gap-3 mb-4">
          {uni.merit && (
            <div className="flex items-center gap-1.5 text-xs text-white/60">
              <BarChart3 className="w-3.5 h-3.5 text-[#F59E0B]" />
              Merit: <span className="text-white font-medium">{uni.merit}</span>
            </div>
          )}
          {daysLeft !== null && daysLeft > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-white/60 ml-auto">
              <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span className={daysLeft <= 7 ? "text-red-400 font-semibold" : "text-white"}>
                {daysLeft}d left
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-auto">
          {uni.official_apply_link && (
            <motion.a
              href={uni.official_apply_link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: "linear-gradient(135deg, #F59E0B, #D97706)", color: "#0B1F3A" }}
              whileHover={{ scale: 1.02, boxShadow: "0 6px 20px rgba(245,158,11,0.35)" }}
              whileTap={{ scale: 0.98 }}
            >
              Apply Now <ExternalLink className="w-3.5 h-3.5" />
            </motion.a>
          )}
          <Link href={`/admissions/${uni.id}`}>
            <motion.button
              className="px-3 py-2.5 rounded-xl text-sm text-white/70 hover:text-white transition-all border border-white/10 hover:border-white/25"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              <ArrowUpRight className="w-4 h-4" />
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Filter Chip ──────────────────────────────────────────────────────────────
function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
      style={{
        background: active ? "#F59E0B" : "rgba(255,255,255,0.07)",
        color: active ? "#0B1F3A" : "rgba(255,255,255,0.65)",
        border: active ? "1px solid #F59E0B" : "1px solid rgba(255,255,255,0.1)",
      }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
    >
      {label}
    </motion.button>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdmissionsPage() {
  const [dark, setDark] = useState(true)
  const [universities, setUniversities] = useState<University[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<Set<string>>(new Set())
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null)

  // Filters
  const [search, setSearch] = useState("")
  const [city, setCity] = useState("")
  const [type, setType] = useState("")
  const [department, setDepartment] = useState("")
  const [withoutMath, setWithoutMath] = useState(false)
  const [status, setStatus] = useState("")
  const [sort, setSort] = useState("")
  const [filtersOpen, setFiltersOpen] = useState(false)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Persist dark mode
  useEffect(() => {
    const s = localStorage.getItem("unipath-theme")
    if (s !== null) setDark(s === "dark")
  }, [])
  const toggleDark = () => {
    setDark(prev => {
      const next = !prev
      localStorage.setItem("unipath-theme", next ? "dark" : "light")
      return next
    })
  }

  // Load filter options once
  useEffect(() => {
    getFilterOptions().then(setFilterOptions).catch(() => {/* non-critical */})
  }, [])

  const fetchUniversities = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getUniversities({ search, city, type, department, without_math: withoutMath || undefined, status, sort })
      setUniversities(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load universities")
    } finally {
      setLoading(false)
    }
  }, [search, city, type, department, withoutMath, status, sort])

  // Debounce search, immediate for other filters
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => { fetchUniversities() }, search ? 400 : 0)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [fetchUniversities, search])

  const toggleSave = (id: string) => {
    setSaved(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const clearFilters = () => {
    setSearch(""); setCity(""); setType(""); setDepartment("")
    setWithoutMath(false); setStatus(""); setSort("")
  }
  const hasFilters = search || city || type || department || withoutMath || status || sort

  return (
    <div className={dark ? "dark" : ""} style={{ minHeight: "100svh", background: dark ? "#060E1C" : "#F9FAFB" }}>
      <Navbar dark={dark} toggleDark={toggleDark} />

      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4 text-xs font-semibold uppercase tracking-wider"
              style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.25)", color: "#F59E0B" }}>
              <Building2 className="w-3 h-3" />
              University Explorer
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" style={{ fontFamily: "Poppins, sans-serif" }}>
              Find Your <span className="gold-text">Dream University</span>
            </h1>
            <p className="text-white/55 text-base max-w-xl">
              Browse all universities with open admissions, filter by location, department, and more.
            </p>
          </motion.div>

          {/* Search + Filter Bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="flex flex-col sm:flex-row gap-3 mb-6"
          >
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 group-focus-within:text-[#F59E0B] transition-colors" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search universities, cities, departments..."
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm text-white placeholder:text-white/35 outline-none transition-all"
                style={{
                  background: "rgba(13,30,53,0.8)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
                onFocus={e => { e.currentTarget.style.borderColor = "rgba(245,158,11,0.4)" }}
                onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)" }}
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <motion.button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium text-white transition-all"
                style={{
                  background: filtersOpen ? "rgba(245,158,11,0.2)" : "rgba(13,30,53,0.8)",
                  border: filtersOpen ? "1px solid rgba(245,158,11,0.4)" : "1px solid rgba(255,255,255,0.1)",
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {hasFilters && (
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                )}
              </motion.button>

              {/* Sort */}
              <div className="relative">
                <select
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                  className="appearance-none pl-4 pr-9 py-3 rounded-2xl text-sm text-white/80 outline-none cursor-pointer transition-all"
                  style={{
                    background: "rgba(13,30,53,0.8)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <option value="">Sort by</option>
                  <option value="deadline_asc">Nearest Deadline</option>
                  <option value="deadline_desc">Latest Deadline</option>
                  <option value="ranking">Ranking</option>
                  <option value="merit_asc">Lowest Merit</option>
                  <option value="merit_desc">Highest Merit</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
              </div>
            </div>
          </motion.div>

          {/* Expanded Filters */}
          <AnimatePresence>
            {filtersOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden mb-6"
              >
                <div
                  className="rounded-2xl p-5 space-y-4"
                  style={{ background: "rgba(13,30,53,0.7)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  {/* City */}
                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-widest mb-2.5">City</p>
                    <div className="flex flex-wrap gap-2">
                      {(filterOptions?.cities ?? ["Islamabad", "Lahore", "Karachi", "Peshawar", "Multan", "Faisalabad"]).map(c => (
                        <FilterChip key={c} label={c} active={city === c} onClick={() => setCity(city === c ? "" : c)} />
                      ))}
                    </div>
                  </div>

                  {/* Type */}
                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-widest mb-2.5">University Type</p>
                    <div className="flex flex-wrap gap-2">
                      {["Public", "Private"].map(t => (
                        <FilterChip key={t} label={t} active={type === t} onClick={() => setType(type === t ? "" : t)} />
                      ))}
                    </div>
                  </div>

                  {/* Department */}
                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-widest mb-2.5">Department</p>
                    <div className="flex flex-wrap gap-2">
                      {(filterOptions?.departments ?? ["Computer Science", "AI", "Software Engineering", "Medical", "Business", "Engineering", "Arts", "Law"]).map(d => (
                        <FilterChip key={d} label={d} active={department === d} onClick={() => setDepartment(department === d ? "" : d)} />
                      ))}
                    </div>
                  </div>

                  {/* Admission Status */}
                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-widest mb-2.5">Admission Status</p>
                    <div className="flex flex-wrap gap-2">
                      {["Open", "Closing Soon", "Closed"].map(s => (
                        <FilterChip key={s} label={s} active={status === s} onClick={() => setStatus(status === s ? "" : s)} />
                      ))}
                    </div>
                  </div>

                  {/* Special */}
                  <div className="flex items-center justify-between pt-2">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <div
                        onClick={() => setWithoutMath(!withoutMath)}
                        className="relative w-10 h-5 rounded-full transition-all duration-200 cursor-pointer"
                        style={{ background: withoutMath ? "#F59E0B" : "rgba(255,255,255,0.15)" }}
                      >
                        <motion.div
                          className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow"
                          animate={{ left: withoutMath ? "calc(100% - 18px)" : "2px" }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      </div>
                      <span className="text-sm text-white/70">Without Mathematics eligible</span>
                    </label>
                    {hasFilters && (
                      <button onClick={clearFilters} className="text-xs text-[#F59E0B] hover:text-[#FCD34D] transition-colors">
                        Clear all filters
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results count */}
          {!loading && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-white/40 text-sm mb-5"
            >
              {universities.length === 0
                ? "No universities found"
                : `${universities.length} universit${universities.length === 1 ? "y" : "ies"} found`
              }
            </motion.p>
          )}

          {/* Error */}
          {error && (
            <div className="rounded-2xl p-6 mb-6 text-center" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <p className="text-red-400 font-medium mb-1">Failed to load universities</p>
              <p className="text-red-400/60 text-sm mb-3">{error}</p>
              <button onClick={fetchUniversities} className="px-4 py-2 rounded-xl text-sm font-medium text-white" style={{ background: "rgba(239,68,68,0.2)" }}>
                Retry
              </button>
            </div>
          )}

          {/* Grid */}
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <UniversitySkeleton key={i} />)
                : universities.map(uni => (
                  <UniversityCard
                    key={uni.id}
                    uni={uni}
                    saved={saved.has(uni.id)}
                    onSave={toggleSave}
                  />
                ))
              }
            </AnimatePresence>
          </motion.div>

          {/* Empty state */}
          {!loading && !error && universities.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-24"
            >
              <GraduationCap className="w-16 h-16 text-white/15 mx-auto mb-4" />
              <p className="text-white/40 text-lg font-medium mb-2">No universities found</p>
              <p className="text-white/25 text-sm mb-5">Try adjusting your filters or search term</p>
              <button onClick={clearFilters} className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={{ background: "rgba(245,158,11,0.15)", color: "#F59E0B", border: "1px solid rgba(245,158,11,0.3)" }}>
                Clear Filters
              </button>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  )
}
