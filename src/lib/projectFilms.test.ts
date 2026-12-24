import { describe, expect, it } from "vitest"
import type { ProjectRow } from "./supabase"
import { filmsFor, projectFilmJsonLd } from "./projectFilms"

const he = { type: "video" as const, url: "/videos/he.mp4", caption: "עברית" }
const en = { type: "video" as const, url: "/videos/en.mp4", caption: "English" }
const still = { type: "image" as const, url: "/images/s01.webp", caption: "" }

describe("filmsFor", () => {
  it("puts the page's own language first and leaves the stills out", () => {
    expect(filmsFor([he, still, en], "he")).toEqual([he, en])
    expect(filmsFor([he, still, en], "en")).toEqual([en, he])
  })
  it("is empty for a project with no film versions", () => {
    expect(filmsFor([still], "he")).toEqual([])
  })
})

describe("projectFilmJsonLd", () => {
  const row = {
    slug: "villa-limon",
    title: "וילה לימון · פרסומת נדל״ן ב-AI",
    overview: "פרסומת",
    created_at: "2026-12-24T18:00:00Z",
    gallery: [he, en, still],
  } as unknown as ProjectRow

  it("describes each page's film in its own language", () => {
    const inHe = projectFilmJsonLd(row, "he")!
    const inEn = projectFilmJsonLd(row, "en")!
    expect(inHe.contentUrl).toBe("https://madebyraz.co.il/videos/he.mp4")
    expect(inHe.uploadDate).toBe("2026-12-24")
    expect(inEn.contentUrl).toBe("https://madebyraz.co.il/videos/en.mp4")
    expect(inEn.name).toContain("Villa Limon")
    expect(inEn.embedUrl).toBe("https://madebyraz.co.il/en/work/villa-limon")
  })
  it("marks up nothing for a project that only has a loop", () => {
    expect(projectFilmJsonLd({ ...row, gallery: [still] }, "he")).toBeNull()
  })
})
