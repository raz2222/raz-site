import { describe, expect, it } from "vitest"
import { caseStudyJsonLd } from "./caseStudySchema"
import type { ProjectRow } from "./supabase"

const base = {
  slug: "example", title: "Example", overview: null, year: null, category: null,
  tech_stack: null, ai_tools: null, client_name: null, role: null,
} as unknown as ProjectRow

describe("caseStudyJsonLd", () => {
  it("emits a CreativeWork with the canonical URL for its language", () => {
    expect(caseStudyJsonLd(base, "he").url).toBe("https://madebyraz.co.il/work/example")
    expect(caseStudyJsonLd(base, "en").url).toBe("https://madebyraz.co.il/en/work/example")
  })

  it("omits every field it has no real value for", () => {
    const ld = caseStudyJsonLd(base, "he") as Record<string, unknown>
    for (const k of ["description", "dateCreated", "genre", "keywords", "sourceOrganization", "creditText"]) {
      expect(ld).not.toHaveProperty(k)
    }
  })

  it("marks up the client and the role when they are real", () => {
    const ld = caseStudyJsonLd(
      { ...base, client_name: "Kiddoz", role: "ייעוץ ואפיון" } as ProjectRow, "he"
    ) as Record<string, unknown>
    expect(ld.sourceOrganization).toEqual({ "@type": "Organization", name: "Kiddoz" })
    expect(ld.creditText).toBe("ייעוץ ואפיון")
  })
})

import { caseStudyImage } from "./caseStudySchema"
import { shortDescription } from "./routeMeta"

describe("share image and short description", () => {
  it("prefers the cover, then the first still, absolute", () => {
    expect(caseStudyImage({ thumb_image: "/a.webp", gallery: [{ url: "/b.webp" }] })).toBe("https://madebyraz.co.il/a.webp")
    expect(caseStudyImage({ gallery: [{ url: "/v.mp4", type: "video" }, { url: "/b.webp", type: "image" }] })).toBe("https://madebyraz.co.il/b.webp")
    expect(caseStudyImage({ gallery: [] })).toBeUndefined()
  })
  it("keeps whole sentences under 160", () => {
    const long = "One short sentence. " + "x".repeat(200) + "."
    expect(shortDescription(long)).toBe("One short sentence.")
    expect(shortDescription("Short.")).toBe("Short.")
    expect(shortDescription("heyroni.app is the site of HEY RONI. " + "y".repeat(200) + ".")).toBe("heyroni.app is the site of HEY RONI.")
    expect(shortDescription("word ".repeat(60))!.length).toBeLessThanOrEqual(160)
  })
})
