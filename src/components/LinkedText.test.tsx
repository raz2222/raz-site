import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { LinkedText } from "./LinkedText"

const html = (text: string) => renderToStaticMarkup(<MemoryRouter><LinkedText text={text} /></MemoryRouter>)

describe("LinkedText", () => {
  it("prints plain text untouched", () => {
    expect(html("אין כאן קישור [בכלל]")).toBe("אין כאן קישור [בכלל]")
  })

  it("turns a site path into a link and keeps the text around it", () => {
    const out = html("ראו את [פונקציונליות ה-AI](/services/web-design/ai-functionality) כולה")
    expect(out).toContain('href="/services/web-design/ai-functionality"')
    expect(out).toContain(">פונקציונליות ה-AI</a>")
    expect(out.startsWith("ראו את ")).toBe(true)
    expect(out.endsWith(" כולה")).toBe(true)
  })

  it("never links off the site", () => {
    expect(html("[x](https://evil.example)")).not.toContain("<a")
    expect(html("[x](//evil.example)")).not.toContain("<a")
  })
})
