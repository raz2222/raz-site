import { PageHead } from "@/components/PageHead"
import { useEffect } from "react"
import { Pic, Reveal } from "@/components/ui"
import { CtaBand } from "@/components/Bands"
import { L, setPageTitle } from "@/lib/i18n"

export function Faq() {
  useEffect(() => setPageTitle(L("שאלות נפוצות", "Questions")), [])
  const qs = [
    [L("האם המחירים כוללים מע״מ?", "Do prices include VAT?"), L("כן. המחיר במחירון כולל מע״מ, חניה ומחסן כפי שמפורט בכל פרויקט.", "Yes. List prices include VAT, parking and a store as each project sets out.")],
    [L("אפשר לשנות את התוכנית?", "Can I change the plan?"), L("כן, עד שלב הטיח: הזזת קירות פנים, ריצוף, חיפוי ומטבח, עם האדריכלית שלנו. שינויים בקירות חוץ ובממ״ד אינם אפשריים.", "Yes, up to plastering: inner walls, floors, tiles and kitchen, with our architect. Outer walls and the safe room cannot move.")],
    [L("איך מוגן הכסף שלי?", "How is my money protected?"), L("כל תשלום מגובה בערבות חוק מכר מהבנק המלווה, שנמסרת לכם עם כל תשלום.", "Every payment is backed by a sale law guarantee from the project's bank, handed to you with each payment.")],
    [L("מתי מקבלים את המפתח?", "When do I get the key?"), L("מועד המסירה הצפוי כתוב בעמוד כל פרויקט ובחוזה, ועדכוני הבנייה מראים איפה הפרויקט עומד.", "The expected handover date is on each project's page and in the contract; site updates show where it stands.")],
    [L("יש אחריות אחרי המסירה?", "Is there a warranty?"), L("כן, לפי חוק המכר, ובשנה הראשונה צוות האחריות שלנו עונה בתוך יומיים.", "Yes, under the sale law, and in the first year our warranty team answers within two days.")],
    [L("אפשר לבקר באתר הבנייה?", "Can I visit the site?"), L("כן, בסיורי רוכשים מסודרים בשלבי שלד וגמר. מסיבות בטיחות אין ביקורים עצמאיים.", "Yes, on organised buyers' visits at frame and finishing. For safety there are no visits on your own.")],
  ]
  return (
    <>
    <PageHead trail={[[L("שאלות נפוצות", "Questions")]]} img="alon-kitchen" title={L("מה שואלים אותנו", "What people ask")} />
    <div className="wrap grid gap-16 py-[clamp(64px,9vw,128px)] lg:grid-cols-[1.4fr_1fr] lg:gap-24">
      <div>
        <div className="border-t border-line">
          {qs.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex min-h-[76px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-[20px] [&::-webkit-details-marker]:hidden">
                {q}
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--color-line)] transition-transform duration-500 group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="pb-7 pe-14 text-ink-2">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-[13px] text-ink-3">{L("התשובות כלליות ואינן ייעוץ משפטי.", "These answers are general, not legal advice.")}</p>
      </div>
      <div className="max-lg:hidden">
        <Reveal className="sticky top-[110px] aspect-[4/5] overflow-hidden">
          <Pic name="oren-bed" alt={L("חדר שינה בפרויקט אורן", "A bedroom at Oren")} sizes="35vw" zoom />
        </Reveal>
      </div>
    </div>
    <CtaBand img="nof-view-low" title={L("שאלה אחרת? דברו איתנו", "Another question? Talk to us")} />
    </>
  )
}
