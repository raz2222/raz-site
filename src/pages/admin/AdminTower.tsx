import { useEffect, useMemo, useState } from "react"
import { Phone, MessageCircle, Check, ExternalLink } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { AdminGate } from "@/components/AdminGate"
import { AdminPage, AdminTabs, EmptyState, NoticeCard } from "@/components/admin/AdminPage"
import { adminNotify } from "@/components/admin/AdminToaster"
import { internationalPhone } from "@/lib/contracts"
import { cn } from "@/lib/utils"

/** "מגדל נוף" is a portfolio concept that lives in tower-site/ as its own Vercel
 * project. Its two tables sit in this database so the owner check, the login
 * and this admin are the ones Raz already uses. RLS lets the public read units
 * and insert leads; only is_site_owner() reads leads or changes a unit. */

type Status = "available" | "reserved" | "sold"
type Unit = {
  id: string
  floor: number
  unit_code: string
  rooms: number
  area_sqm: number
  price: number
  status: Status
}
type Lead = {
  id: string
  created_at: string
  name: string
  phone: string
  email: string | null
  unit_id: string | null
  message: string | null
  status: "new" | "handled"
}

const TABS = ["דירות", "פניות"] as const
type Tab = (typeof TABS)[number]

const STATUSES: { key: Status; label: string; on: string }[] = [
  { key: "available", label: "פנויה", on: "bg-lime text-black border-lime" },
  { key: "reserved", label: "שמורה", on: "bg-amber-300 text-black border-amber-300" },
  { key: "sold", label: "נמכרה", on: "bg-white/80 text-black border-white/80" },
]

const SITE_URL = "https://tower-site-razor3.vercel.app"

function AdminTowerInner() {
  const [tab, setTab] = useState<Tab>("דירות")
  const [units, setUnits] = useState<Unit[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  async function refresh() {
    const [u, l] = await Promise.all([
      supabase.from("tower_units").select("id,floor,unit_code,rooms,area_sqm,price,status").order("floor", { ascending: false }).order("unit_code"),
      supabase.from("tower_leads").select("*").order("created_at", { ascending: false }).limit(200),
    ])
    if (u.error || l.error) adminNotify((u.error ?? l.error)!.message)
    setUnits((u.data ?? []) as Unit[])
    setLeads((l.data ?? []) as Lead[])
    setLoading(false)
  }

  useEffect(() => {
    refresh()
  }, [])

  /** Optimistic, because a status is one tap and a spinner on every tap would
   * make a list of ninety feel slow. Put back if the database says no. */
  async function setStatus(unit: Unit, status: Status) {
    if (unit.status === status) return
    setUnits((all) => all.map((u) => (u.id === unit.id ? { ...u, status } : u)))
    const { error } = await supabase.from("tower_units").update({ status }).eq("id", unit.id)
    if (error) {
      setUnits((all) => all.map((u) => (u.id === unit.id ? unit : u)))
      adminNotify(error.message)
    }
  }

  async function setPrice(unit: Unit, raw: string) {
    const price = Number(raw.replace(/\D/g, ""))
    if (!price || price === unit.price) return
    const { error } = await supabase.from("tower_units").update({ price }).eq("id", unit.id)
    if (error) return adminNotify(error.message)
    setUnits((all) => all.map((u) => (u.id === unit.id ? { ...u, price } : u)))
    adminNotify(`המחיר של ${unit.id} עודכן`)
  }

  async function markHandled(lead: Lead) {
    const status = lead.status === "new" ? "handled" : "new"
    const { error } = await supabase.from("tower_leads").update({ status }).eq("id", lead.id)
    if (error) return adminNotify(error.message)
    setLeads((all) => all.map((l) => (l.id === lead.id ? { ...l, status } : l)))
  }

  const q = search.trim()
  const shownUnits = useMemo(
    () => (q ? units.filter((u) => u.id.includes(q.toUpperCase()) || String(u.floor) === q) : units),
    [units, q]
  )
  const floors = useMemo(() => {
    const m = new Map<number, Unit[]>()
    for (const u of shownUnits) m.set(u.floor, [...(m.get(u.floor) ?? []), u])
    return [...m.entries()]
  }, [shownUnits])
  const shownLeads = q ? leads.filter((l) => l.name.includes(q) || l.phone.includes(q) || (l.unit_id ?? "").includes(q.toUpperCase())) : leads

  const counts = STATUSES.map((s) => ({ ...s, n: units.filter((u) => u.status === s.key).length }))
  const newLeads = leads.filter((l) => l.status === "new").length

  return (
    <AdminPage
      title="מגדל נוף"
      description="פרויקט התדמית: סטטוס הדירות שמופיע באתר, והפניות מטופס יצירת הקשר."
      loading={loading}
      width="wide"
      search={{ value: search, onChange: setSearch, placeholder: tab === "דירות" ? "דירה או קומה" : "שם, טלפון או דירה" }}
    >
      <AdminTabs tabs={TABS} value={tab} onChange={setTab} badge={(t) => (t === "פניות" ? newLeads : undefined)} />

      {tab === "דירות" ? (
        <>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-6 text-sm">
            {counts.map((c) => (
              <span key={c.key} className="text-dim">
                {c.label} <b className="text-foreground tabular-nums">{c.n}</b>
              </span>
            ))}
            <a href={SITE_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-dim hover:text-lime mr-auto">
              לאתר <ExternalLink size={14} />
            </a>
          </div>
          {floors.length === 0 ? (
            <EmptyState text="אין דירות שמתאימות לחיפוש." />
          ) : (
            <div className="grid gap-6">
              {floors.map(([floor, list]) => (
                <section key={floor}>
                  <h2 className="text-dim text-xs mb-2">קומה {floor}</h2>
                  <div className="grid gap-2">
                    {list.map((u) => (
                      <div
                        key={u.id}
                        className="flex flex-wrap items-center gap-x-4 gap-y-2 border border-white/10 rounded-lg px-4 py-3 min-h-[56px]"
                      >
                        <div className="w-20 font-medium">{u.unit_code === "PH" ? `PH ${u.floor}` : u.id}</div>
                        <div className="text-dim text-xs w-28 tabular-nums">
                          {u.rooms} חד׳ · {u.area_sqm} מ״ר
                        </div>
                        <label className="flex items-center gap-1 text-dim text-xs">
                          ₪
                          <input
                            key={u.price}
                            defaultValue={u.price.toLocaleString("en-US")}
                            onBlur={(e) => setPrice(u, e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                            inputMode="numeric"
                            dir="ltr"
                            aria-label={`מחיר ${u.id}`}
                            className="w-28 bg-transparent border border-white/10 rounded-md px-2 py-1.5 text-sm text-foreground tabular-nums focus:border-lime outline-none"
                          />
                        </label>
                        <div className="flex gap-1 mr-auto" role="group" aria-label={`סטטוס ${u.id}`}>
                          {STATUSES.map((s) => (
                            <button
                              key={s.key}
                              onClick={() => setStatus(u, s.key)}
                              aria-pressed={u.status === s.key}
                              className={cn(
                                "min-h-10 px-3 rounded-full border text-xs transition-colors",
                                u.status === s.key ? s.on : "border-white/15 text-dim hover:border-white/40"
                              )}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      ) : shownLeads.length === 0 ? (
        <EmptyState text="עדיין אין פניות מהאתר של מגדל נוף. פנייה מהטופס שם מופיעה כאן." />
      ) : (
        <>
          <NoticeCard tone="quiet" className="mb-6 text-dim text-xs">
            אלה פניות מאתר דמו, ולכן הן לא שולחות התראה לטלפון ולא נכנסות לרשימת הלקוחות.
          </NoticeCard>
          <div className="grid gap-2">
            {shownLeads.map((l) => {
              const intl = internationalPhone(l.phone)
              return (
                <div
                  key={l.id}
                  className={cn(
                    "flex flex-wrap items-start gap-x-4 gap-y-2 border rounded-lg px-4 py-3",
                    l.status === "new" ? "border-lime/40" : "border-white/10 opacity-70"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">
                      {l.name}
                      {l.unit_id && <span className="text-dim text-xs mr-2">· {l.unit_id}</span>}
                    </div>
                    <div className="text-dim text-xs mt-0.5 tabular-nums" dir="ltr" style={{ textAlign: "right" }}>
                      {l.phone}
                      {l.email ? ` · ${l.email}` : ""}
                    </div>
                    {l.message && <p className="text-sm mt-2 whitespace-pre-wrap break-words">{l.message}</p>}
                    <div className="text-dim text-[11px] mt-2">
                      {new Date(l.created_at).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jerusalem" })}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <a href={`tel:${l.phone}`} aria-label="חיוג" className="grid place-items-center w-11 h-11 rounded-lg border border-white/10 hover:border-lime/50">
                      <Phone size={16} />
                    </a>
                    {intl && (
                      <a
                        href={`https://wa.me/${intl}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="WhatsApp"
                        className="grid place-items-center w-11 h-11 rounded-lg border border-white/10 hover:border-lime/50"
                      >
                        <MessageCircle size={16} />
                      </a>
                    )}
                    <button
                      onClick={() => markHandled(l)}
                      aria-label={l.status === "new" ? "סימון כטופל" : "החזרה לחדשה"}
                      className={cn(
                        "grid place-items-center w-11 h-11 rounded-lg border",
                        l.status === "handled" ? "border-lime text-lime" : "border-white/10 hover:border-lime/50"
                      )}
                    >
                      <Check size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </AdminPage>
  )
}

export function AdminTower() {
  return (
    <AdminGate>
      <AdminTowerInner />
    </AdminGate>
  )
}
