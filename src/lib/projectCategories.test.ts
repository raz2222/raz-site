import { describe, expect, it } from "vitest"
import { activeProjectCategories, projectMatchesFilter } from "./projectCategories"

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
