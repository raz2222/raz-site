import { describe, expect, it } from "vitest"
import { activeProjectCategories, activeProjectIndustries, projectMatchesFilter, visibleProjects } from "./projectCategories"

describe("project category filter", () => {
  it("shows an AI website under אתרים as well", () => {
    expect(projectMatchesFilter({ categories: ["אתרי AI"], project_type: "ai" }, "אתרים")).toBe(true)
  })
  it("shows landing pages and WordPress sites under אתרים", () => {
    expect(projectMatchesFilter({ categories: ["דפי נחיתה"] }, "אתרים")).toBe(true)
    expect(projectMatchesFilter({ categories: ["אתרי WordPress"] }, "אתרים")).toBe(true)
  })
  it("shows a real estate site under its own chip and under אתרים", () => {
    const p = { categories: ["אתרי נדל״ן"] }
    expect(projectMatchesFilter(p, "אתרי נדל״ן")).toBe(true)
    expect(projectMatchesFilter(p, "אתרים")).toBe(true)
  })
  it("does not put a website-template project under אתרים by its template alone", () => {
    expect(projectMatchesFilter({ categories: ["פרסומות AI"], project_type: "website" }, "אתרים")).toBe(false)
    expect(projectMatchesFilter({ categories: [], project_type: "website" }, "אתרים")).toBe(false)
  })
  it("never puts an app under אתרים", () => {
    expect(projectMatchesFilter({ categories: ["אפליקציות", "אתרי AI"], project_type: "website" }, "אתרים")).toBe(false)
  })
  it("keeps an AI film out of אתרים", () => {
    expect(projectMatchesFilter({ categories: ["סרטוני AI"], project_type: "ai" }, "אתרים")).toBe(false)
  })
  it("still matches the exact category", () => {
    expect(projectMatchesFilter({ categories: ["אתרי AI"] }, "אתרי AI")).toBe(true)
    expect(projectMatchesFilter({ categories: ["אתרים"] }, "אתרי AI")).toBe(false)
  })
  it("offers אתרים as a chip when only sub-kinds are tagged", () => {
    expect(activeProjectCategories([{ categories: ["אתרי AI"] }])).toEqual(["אתרים", "אתרי AI"])
  })
})

describe("project order", () => {
  const list = [
    { slug: "site-1", categories: ["אתרי נדל״ן"] },
    { slug: "film-1", categories: ["סרטוני AI"] },
    { slug: "app-1", categories: ["אפליקציות"] },
    { slug: "site-2", categories: ["דפי נחיתה", "אתרי AI"] },
    { slug: "ad-1", categories: ["פרסומות AI"], project_type: "website" },
  ]
  it("keeps each kind of work together: sites, then apps, then AI", () => {
    expect(visibleProjects(list, "הכל").map((p) => p.slug)).toEqual(["site-1", "site-2", "app-1", "film-1", "ad-1"])
  })
  it("still filters, and keeps the given order inside a kind", () => {
    expect(visibleProjects(list, "אתרים").map((p) => p.slug)).toEqual(["site-1", "site-2"])
  })
})

describe("project industry filter", () => {
  const list = [
    { slug: "tower", categories: ["אתרי נדל״ן"], industry: "נדל״ן" },
    { slug: "film", categories: ["סרטוני AI"], industry: "אופנה" },
    { slug: "villa-film", categories: ["סרטוני AI"], industry: "נדל״ן" },
    { slug: "own", categories: ["סרטוני AI"], industry: null },
  ]
  it("cuts across the kinds of work", () => {
    expect(visibleProjects(list, "הכל", "נדל״ן").map((p) => p.slug)).toEqual(["tower", "villa-film"])
  })
  it("combines with the kind filter", () => {
    expect(visibleProjects(list, "סרטוני AI", "נדל״ן").map((p) => p.slug)).toEqual(["villa-film"])
  })
  it("keeps a project with no industry under הכל only", () => {
    expect(visibleProjects(list, "הכל").map((p) => p.slug)).toContain("own")
    expect(visibleProjects(list, "הכל", "אופנה").map((p) => p.slug)).not.toContain("own")
  })
  it("lists only the industries in use, known ones first", () => {
    expect(activeProjectIndustries([...list, { industry: "ספורט" }])).toEqual(["נדל״ן", "אופנה", "ספורט"])
  })
})

describe("site kinds by field", () => {
  const list = [
    { categories: ["אתרי AI"], industry: "שיווק" },
    { categories: ["אתרי נדל״ן"], industry: "נדל״ן" },
    { categories: ["סרטוני AI"], industry: "חינוך" },
    { categories: ["אפליקציות", "אתרים"], industry: "טכנולוגיה" },
  ]
  it("puts a site under אתרי <ענף>, and never a film or an app", () => {
    expect(visibleProjects(list, "אתרי שיווק")).toEqual([list[0]])
    expect(visibleProjects(list, "אתרי חינוך")).toEqual([])
    expect(visibleProjects(list, "אתרי טכנולוגיה")).toEqual([])
  })
  it("lists the field chips with the site kinds, without doubling אתרי נדל״ן", () => {
    expect(activeProjectCategories(list)).toEqual(["אתרים", "אתרי AI", "אתרי נדל״ן", "אתרי שיווק", "אפליקציות", "סרטוני AI"])
  })
})
