"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search, SlidersHorizontal, X, MapPin, ChevronDown,
  TrendingUp, TrendingDown, Minus, BarChart3, ListFilter,
  LayoutGrid
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { getMeritLists, getFilterOptions, type MeritList, type FilterOptions } from "@/lib/api"

// ─── Trend Icon ───────────────────────────────────────────────────────────────
function TrendIcon({ trend }: { trend: MeritList["merit_trend"] }) {
  if (trend === "Increasing") return <TrendingUp className="w-4 h-4 text-red-400" />
  if (trend === "Decreasing") return <TrendingDown className="w-4 h-4 text-emerald-400" />
  return <Minus className="w-4 h-4 text-white/40" />
}

function TrendBadge({ trend }: { trend: MeritList["merit_trend"] }) {
  const cfg = {
    "Increasing": { bg: "rgba(239,68,68,0.15)", color: "#F87171", label: "Rising" },
    "Decreasing": { bg: "rgba(16,185,129,0.15)", color: "#10B981", label: "Falling" },
    "Stable": { bg: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", label: "Stable" },
  }[trend]
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
      style={{ background: cfg.bg, color: cfg.color }}>
      <TrendIcon trend={trend} />
      {cfg.label}
    </span>
  )
}

// ─── Merit Card ───────────────────────────────────────────────────────────────
function MeritCard({ item }: { item: MeritList }) {
  const range = item.closing_merit - item.opening_merit
  const rangeWidth = Math.min(Math.max((range / 100) * 100, 5), 100)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -3, boxShadow: "0 16px 50px rgba(11,31,58,0.5)" }}
      transition={{ duration: 0.22 }}
      className="rounded-2xl p-5 border border-white/8 flex flex-col gap-3"
      style={{ background: "rgba(13,30,53,0.7)", backdropFilter: "blur(12px)" }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-white truncate" style={{ fontFamily: "Poppins, sans-serif" }}>
            {item.university_name}
          </h3>
          <p className="text-xs text-white/45 mt-0.5 truncate">{item.campus}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <TrendBadge trend={item.merit_trend} />
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{
              background: item.university_type === "Public" ? "rgba(30,58,138,0.4)" : "rgba(124,58,237,0.3)",
              color: item.university_type === "Public" ? "#93C5FD" : "#C4B5FD",
            }}>
            {item.university_type}
          </span>
        </div>
      </div>

      {/* Dept + Location */}
      <div className="flex items-center gap-3 text-xs text-white/50">
        <span className="font-medium text-white/70">{item.department}</span>
        <span className="text-white/20">·</span>
        <MapPin className="w-3 h-3" />
        {item.city}
        <span className="text-white/20">·</span>
        <span className="font-semibold" style={{ color: "#F59E0B" }}>{item.year}</span>
      </div>

      {/* Merit Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-white/45">Opening Merit</span>
          <span className="text-white/45">Closing Merit</span>
        </div>
        <div className="relative h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
          {/* Full bar */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${item.closing_merit}%` }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 top-0 h-full rounded-full opacity-30"
            style={{ background: "linear-gradient(90deg, #1E3A8A, #F59E0B)" }}
          />
          {/* Range highlight */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${rangeWidth}%`, left: `${item.opening_merit}%` }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-0 h-full rounded-full"
            style={{
              background: "linear-gradient(90deg, #1E3A8A, #F59E0B)",
              position: "absolute",
            }}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white">{item.opening_merit.toFixed(1)}%</span>
          <span className="text-sm font-bold" style={{ color: "#F59E0B" }}>{item.closing_merit.toFixed(1)}%</span>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center justify-between pt-1 border-t border-white/6">
        <span className="text-xs text-white/40">Admission Status</span>
        <span
          className="text-xs font-semibold"
          style={{ color: item.status === "Open" ? "#10B981" : "#EF4444" }}
        >
          {item.status}
        </span>
      </div>
    </motion.div>
  )
}

// ─── Table Row ────────────────────────────────────────────────────────────────
function MeritRow({ item, index }: { item: MeritList; index: number }) {
  return (
    <motion.tr
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0 }}
      transition={{ delay: index * 0.02 }}
      className="border-b border-white/5 hover:bg-white/3 transition-colors duration-150 group"
    >
      <td className="py-4 px-4">
        <div>
          <p className="text-sm font-semibold text-white group-hover:text-[#F59E0B] transition-colors" style={{ fontFamily: "Poppins, sans-serif" }}>
            {item.university_name}
          </p>
          <p className="text-xs text-white/40">{item.campus}</p>
        </div>
      </td>
      <td className="py-4 px-4 text-sm text-white/70">{item.department}</td>
      <td className="py-4 px-4">
        <span className="px-2 py-0.5 rounded-full text-xs font-medium"
          style={{ background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.6)" }}>
          {item.city}
        </span>
      </td>
      <td className="py-4 px-4 text-sm font-semibold text-white/80">{item.year}</td>
      <td className="py-4 px-4 text-sm text-white/75">{item.opening_merit.toFixed(1)}%</td>
      <td className="py-4 px-4 text-sm font-bold" style={{ color: "#F59E0B" }}>{item.closing_merit.toFixed(1)}%</td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-1.5">
          <TrendIcon trend={item.merit_trend} />
          <span className="text-xs text-white/60">{item.merit_trend}</span>
        </div>
      </td>
      <td className="py-4 px-4">
        <span className="text-xs font-semibold" style={{ color: item.status === "Open" ? "#10B981" : "#EF4444" }}>
          {item.status}
        </span>
      </td>
    </motion.tr>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function MeritSkeleton({ view }: { view: "grid" | "table" }) {
  if (view === "table") {
    return (
      <tr className="border-b border-white/5">
        {Array.from({ length: 8 }).map((_, i) => (
          <td key={i} className="py-4 px-4"><div className="shimmer h-4 rounded-lg" style={{ width: `${60 + i * 5}%` }} /></td>
        ))}
      </tr>
    )
  }
  return (
    <div className="rounded-2xl p-5 border border-white/8 space-y-3" style={{ background: "rgba(13,30,53,0.6)" }}>
      <div className="shimmer h-5 w-3/4 rounded-lg" />
      <div className="shimmer h-4 w-1/2 rounded-lg" />
      <div className="shimmer h-2.5 w-full rounded-full" />
      <div className="flex justify-between">
        <div className="shimmer h-5 w-16 rounded-lg" />
        <div className="shimmer h-5 w-16 rounded-lg" />
      </div>
    </div>
  )
}

// ─── Filter Chip ──────────────────────────────────────────────────────────────
function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <motion.button onClick={onClick}
      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
      style={{
        background: active ? "#F59E0B" : "rgba(255,255,255,0.07)",
        color: active ? "#0B1F3A" : "rgba(255,255,255,0.65)",
        border: active ? "1px solid #F59E0B" : "1px solid rgba(255,255,255,0.1)",
      }}
      whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
      {label}
    </motion.button>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function MeritListPage() {
  const [dark, setDark] = useState(true)
  const [meritLists, setMeritLists] = useState<MeritList[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null)
  const [view, setView] = useState<"grid" | "table">("grid")

  const [search, setSearch] = useState("")
  const [university, setUniversity] = useState("")
  const [department, setDepartment] = useState("")
  const [city, setCity] = useState("")
  const [year, setYear] = useState("")
  const [universityType, setUniversityType] = useState("")
  const [sort, setSort] = useState("")
  const [filtersOpen, setFiltersOpen] = useState(false)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const s = localStorage.getItem("unipath-theme")
    if (s !== null) setDark(s === "dark")
  }, [])
  const toggleDark = () => {
    setDark(prev => { const n = !prev; localStorage.setItem("unipath-theme", n ? "dark" : "light"); return n })
  }

  useEffect(() => { getFilterOptions().then(setFilterOptions).catch(() => {}) }, [])

  const fetchData = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const data = await getMeritLists({ search, university, department, city, year, university_type: universityType, sort })
      setMeritLists(data)
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load merit lists") }
    finally { setLoading(false) }
  }, [search, university, department, city, year, universityType, sort])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(fetchData, search ? 400 : 0)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [fetchData, search])

  const clearFilters = () => { setSearch(""); setUniversity(""); setDepartment(""); setCity(""); setYear(""); setUniversityType(""); setSort("") }
  const hasFilters = search || university || department || city || year || universityType || sort

  const years = filterOptions?.years?.length
    ? filterOptions.years.map(String)
    : ["2026", "2025", "2024", "2023", "2022"]

  return (
    <div className={dark ? "dark" : ""} style={{ minHeight: "100svh", background: dark ? "#060E1C" : "#F9FAFB" }}>
      <Navbar dark={dark} toggleDark={toggleDark} />

      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4 text-xs font-semibold uppercase tracking-wider"
              style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.25)", color: "#F59E0B" }}>
              <BarChart3 className="w-3 h-3" />
              Merit List Explorer
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" style={{ fontFamily: "Poppins, sans-serif" }}>
              University <span className="gold-text">Merit Lists</span>
            </h1>
            <p className="text-white/55 text-base max-w-xl">
              Browse opening and closing merits across all universities, departments, and years with trend analysis.
            </p>
          </motion.div>

          {/* Controls */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
            className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 group-focus-within:text-[#F59E0B] transition-colors" />
              <input
                type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search university, department, campus..."
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm text-white placeholder:text-white/35 outline-none transition-all"
                style={{ background: "rgba(13,30,53,0.8)", border: "1px solid rgba(255,255,255,0.1)" }}
                onFocus={e => { e.currentTarget.style.borderColor = "rgba(245,158,11,0.4)" }}
                onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)" }}
              />
              {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"><X className="w-4 h-4" /></button>}
            </div>

            <div className="flex gap-2 items-center">
              <motion.button onClick={() => setFiltersOpen(!filtersOpen)}
                className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium text-white"
                style={{
                  background: filtersOpen ? "rgba(245,158,11,0.2)" : "rgba(13,30,53,0.8)",
                  border: filtersOpen ? "1px solid rgba(245,158,11,0.4)" : "1px solid rgba(255,255,255,0.1)",
                }}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <SlidersHorizontal className="w-4 h-4" />
                Filters {hasFilters && <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />}
              </motion.button>

              <div className="relative">
                <select value={sort} onChange={e => setSort(e.target.value)}
                  className="appearance-none pl-4 pr-9 py-3 rounded-2xl text-sm text-white/80 outline-none cursor-pointer"
                  style={{ background: "rgba(13,30,53,0.8)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <option value="">Sort by</option>
                  <option value="closing_merit_desc">Highest Merit</option>
                  <option value="closing_merit_asc">Lowest Merit</option>
                  <option value="year_desc">Latest Year</option>
                  <option value="year_asc">Oldest Year</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
              </div>

              {/* View Toggle */}
              <div className="flex rounded-xl overflow-hidden border border-white/10">
                <button onClick={() => setView("grid")}
                  className="p-3 transition-all"
                  style={{ background: view === "grid" ? "rgba(245,158,11,0.2)" : "rgba(13,30,53,0.8)" }}>
                  <LayoutGrid className="w-4 h-4 text-white/70" />
                </button>
                <button onClick={() => setView("table")}
                  className="p-3 transition-all"
                  style={{ background: view === "table" ? "rgba(245,158,11,0.2)" : "rgba(13,30,53,0.8)" }}>
                  <ListFilter className="w-4 h-4 text-white/70" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Expanded Filters */}
          <AnimatePresence>
            {filtersOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden mb-6"
              >
                <div className="rounded-2xl p-5 space-y-4"
                  style={{ background: "rgba(13,30,53,0.7)", border: "1px solid rgba(255,255,255,0.08)" }}>

                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-widest mb-2.5">Year</p>
                    <div className="flex flex-wrap gap-2">
                      {years.map(y => <FilterChip key={y} label={y} active={year === y} onClick={() => setYear(year === y ? "" : y)} />)}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-widest mb-2.5">City</p>
                    <div className="flex flex-wrap gap-2">
                      {(filterOptions?.cities ?? ["Islamabad", "Lahore", "Karachi", "Peshawar", "Multan"]).map(c => (
                        <FilterChip key={c} label={c} active={city === c} onClick={() => setCity(city === c ? "" : c)} />
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-widest mb-2.5">University Type</p>
                    <div className="flex flex-wrap gap-2">
                      {["Public", "Private"].map(t => (
                        <FilterChip key={t} label={t} active={universityType === t} onClick={() => setUniversityType(universityType === t ? "" : t)} />
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-widest mb-2.5">Department</p>
                    <div className="flex flex-wrap gap-2">
                      {(filterOptions?.departments ?? ["Computer Science", "AI", "Software Engineering", "Medical", "Business", "Engineering"]).map(d => (
                        <FilterChip key={d} label={d} active={department === d} onClick={() => setDepartment(department === d ? "" : d)} />
                      ))}
                    </div>
                  </div>

                  {hasFilters && (
                    <div className="flex justify-end pt-1">
                      <button onClick={clearFilters} className="text-xs text-[#F59E0B] hover:text-[#FCD34D]">Clear all</button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Count */}
          {!loading && (
            <p className="text-white/40 text-sm mb-5">
              {meritLists.length === 0 ? "No merit lists found" : `${meritLists.length} merit record${meritLists.length === 1 ? "" : "s"} found`}
            </p>
          )}

          {error && (
            <div className="rounded-2xl p-6 mb-6 text-center" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <p className="text-red-400 font-medium mb-1">Failed to load merit lists</p>
              <p className="text-red-400/60 text-sm mb-3">{error}</p>
              <button onClick={fetchData} className="px-4 py-2 rounded-xl text-sm font-medium text-white" style={{ background: "rgba(239,68,68,0.2)" }}>Retry</button>
            </div>
          )}

          {/* Grid View */}
          {view === "grid" && (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatePresence mode="popLayout">
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => <MeritSkeleton key={i} view="grid" />)
                  : meritLists.map(item => <MeritCard key={item.id} item={item} />)
                }
              </AnimatePresence>
            </motion.div>
          )}

          {/* Table View */}
          {view === "table" && (
            <div className="rounded-2xl overflow-hidden border border-white/8"
              style={{ background: "rgba(13,30,53,0.7)", backdropFilter: "blur(12px)" }}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/8">
                      {["University", "Department", "City", "Year", "Opening", "Closing", "Trend", "Status"].map(h => (
                        <th key={h} className="text-left py-4 px-4 text-xs font-semibold text-white/40 uppercase tracking-wider">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {loading
                        ? Array.from({ length: 8 }).map((_, i) => <MeritSkeleton key={i} view="table" />)
                        : meritLists.map((item, i) => <MeritRow key={item.id} item={item} index={i} />)
                      }
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!loading && !error && meritLists.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
              <BarChart3 className="w-16 h-16 text-white/15 mx-auto mb-4" />
              <p className="text-white/40 text-lg font-medium mb-2">No merit lists found</p>
              <p className="text-white/25 text-sm mb-5">Adjust your search or filters</p>
              <button onClick={clearFilters} className="px-5 py-2.5 rounded-xl text-sm font-semibold"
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
