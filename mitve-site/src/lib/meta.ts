import { netArea, PLANS, project, PROJECTS, t } from "./data"
import { getLang, L } from "./i18n"
import { SITE } from "./site"

/** What a search engine and a shared link say about each address. The build writes
 * it into every page's HTML (scripts/prerender.mjs) and App keeps it in step while
 * moving between pages, so the two cannot differ. */
export type Meta = { title: string; description: string; image: string; crumbs: [string, string][]; found: boolean }

const brand = () => L("מתווה · ייזום ובנייה", "Mitve · Development & Construction")
const named = (s: string) => `${s} · ${brand()}`

export function metaFor(path: string): Meta {
  const p = path.replace(/\/+$/, "") || "/"
  const [, a, b, c] = p.split("/")
  const page = (name: string, description: string, image: string): Meta => ({ title: named(name), description, image, crumbs: [[name, p]], found: true })

  if (p === "/")
    return {
      title: brand(),
      description: L("מתווה · חברת ייזום ובנייה. פרויקטים למגורים, תוכניות דירות, מפרט ותיאום פגישה.", "Mitve · a residential development company. Projects, apartment plans, specifications and visits."),
      image: "oren-ext",
      crumbs: [],
      found: true,
    }
  const projects = L("פרויקטים", "Projects")
  if (a === "projects" && !b) return page(projects, PROJECTS.map((x) => `${t(x.name)}, ${t(x.city)}`).join(" · "), "nof-ext")
  if (a === "projects") {
    const pr = project(b)
    const crumbs: [string, string][] = pr ? [[projects, "/projects"], [t(pr.name), `/projects/${pr.slug}`]] : []
    if (pr && !c) return { title: named(`${t(pr.name)}, ${t(pr.city)}`), description: `${t(pr.line)} ${t(pr.address)}.`, image: pr.cover, crumbs, found: true }
    const ty = pr?.types.find((x) => x.slug === c)
    if (pr && ty && p.split("/").length === 4)
      return {
        title: named(`${t(ty.name)} · ${t(pr.name)}, ${t(pr.city)}`),
        description: L(
          `${t(ty.name)} בפרויקט ${t(pr.name)}, ${t(pr.city)} · ${netArea(PLANS[ty.plan])} מ״ר נטו, ${t(ty.floors)}. תוכנית הדירה, חדרים ומידות.`,
          `${t(ty.name)} at ${t(pr.name)}, ${t(pr.city)} · ${netArea(PLANS[ty.plan])} m² net, ${t(ty.floors)}. The floor plan, rooms and sizes.`
        ),
        image: ty.image ?? pr.cover,
        crumbs: [...crumbs, [t(ty.name), p]],
        found: true,
      }
  } else if (!b) {
    if (a === "apartments") return page(L("דירות ותוכניות", "Homes and plans"), L("השוו בין סוגי הדירות בכל הפרויקטים לפי גודל, שטח ומחיר, ופתחו כל אחת לתוכנית המלאה.", "Compare every home type across our projects by size, area and price, and open any of them to the full plan."), "oren-living")
    if (a === "process") return page(L("תהליך הרכישה", "Buying a home"), L("שישה שלבים מהתוכנית עד המפתח", "Six steps from the plan to the key"), "alon-living")
    if (a === "updates") return page(L("עדכוני בנייה", "Site updates"), L("איפה כל פרויקט עומד", "Where every project stands"), "alon-ext")
    if (a === "faq") return page(L("שאלות נפוצות", "Questions"), L("מע״מ, שינויים בתוכנית, ערבויות, מועד המסירה ואחריות: מה שואלים אותנו.", "VAT, plan changes, guarantees, handover and warranty: what people ask."), "alon-kitchen")
    if (a === "about") return page(L("החברה", "Company"), L("מתווה מתכננת ובונה בתים למגורים בתל אביב ובשרון.", "Mitve designs and builds homes in Tel Aviv and the Sharon."), "oren-ext")
    if (a === "contact") return page(L("צור קשר", "Contact"), L("שאלה על פרויקט, תיאום ביקור או בדיקה של הבניין שלכם: השאירו פרטים או קפצו למשרד המכירות.", "A question about a project, a visit, or a look at your own building: leave your details or drop by the sales office."), "oren-kitchen")
    if (a === "privacy") return page(L("מדיניות פרטיות", "Privacy policy"), L("מה נשמר באתר, מה לא, ולמי פונים.", "What the site keeps, what it does not, and whom to write to."), "nof-view-low")
    if (a === "terms") return page(L("תנאי שימוש", "Terms of use"), L("אתר תצוגה של Made by RAZ: מה האתר הזה ומה הוא לא.", "A showcase site by Made by RAZ: what this site is and what it is not."), "nof-view-low")
    if (a === "accessibility") return page(L("הצהרת נגישות", "Accessibility statement"), L("מה נעשה, מה עוד לא, ולמי פונים כשמשהו לא עובד.", "What was done, what was not, and whom to write to when something does not work."), "nof-view-low")
  }
  return { title: named(L("העמוד לא נמצא", "Page not found")), description: "", image: "oren-ext", crumbs: [], found: false }
}

/** every address that has a page: the build writes one file for each */
export const routes = () => [
  "/", "/projects", "/apartments", "/process", "/updates", "/faq", "/about", "/contact", "/privacy", "/terms", "/accessibility",
  ...PROJECTS.flatMap((p) => [`/projects/${p.slug}`, ...p.types.map((x) => `/projects/${p.slug}/${x.slug}`)]),
]

/** Keeps the head true while the visitor moves between pages */
export function applyMeta(path: string) {
  const m = metaFor(path)
  document.title = m.title
  const set = (sel: string, attr: string, v: string) => document.querySelector(sel)?.setAttribute(attr, v)
  set('meta[name="description"]', "content", m.description)
  set('link[rel="canonical"]', "href", SITE + (path.replace(/\/+$/, "") || "/"))
  set('meta[property="og:locale"]', "content", getLang() === "he" ? "he_IL" : "en_US")
}
