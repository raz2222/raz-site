// What each automation service looks like when it runs: four steps, the first
// one something a customer or a system does, the rest things nobody has to do
// by hand any more. The services under this hub have no film to show, unlike
// the other two, so this is their picture · on the hub, on the homepage tab and
// on each service page. Keyed by sub-service slug; a slug with no entry simply
// shows no diagram.
export type AutomationFlowSteps = { he: string[]; en: string[] }

export const HUB_FLOW: AutomationFlowSteps = {
  he: ["ליד חדש מהאתר", "נרשם ב-CRM", "הודעת וואטסאפ ללקוח", "משימת מעקב לצוות"],
  en: ["New lead from the site", "Saved to the CRM", "WhatsApp message to the customer", "Follow-up task for the team"],
}

export const AUTOMATION_FLOWS: Record<string, AutomationFlowSteps> = {
  "website-chatbot": {
    he: ["מבקר שואל שאלה באתר", "הבוט עונה מתוך המידע של העסק", "אוסף שם, טלפון ומה צריך", "הליד נכנס ל-CRM עם סיכום השיחה"],
    en: ["A visitor asks a question", "The bot answers from your business content", "Collects name, phone and need", "The lead lands in the CRM with a summary"],
  },
  "whatsapp-bot": {
    he: ["לקוח שולח הודעה בוואטסאפ", "הבוט מבין מה הוא צריך", "עונה, שולח מחירון או קובע תור", "מעביר לנציג כשצריך בן אדם"],
    en: ["A customer sends a WhatsApp message", "The bot works out what they need", "Answers, sends a price list or books a slot", "Hands over to a person when one is needed"],
  },
  "business-process-automation": {
    he: ["עסקה נסגרת", "נפתחת חשבונית", "נשלח מייל ללקוח", "נוצרת משימה לצוות"],
    en: ["A deal closes", "An invoice is issued", "An email goes to the customer", "A task is created for the team"],
  },
  "lead-automation": {
    he: ["ליד מפייסבוק, מגוגל או מהאתר", "נרשם ב-CRM עם המקור שלו", "הודעה ללקוח תוך דקה", "תזכורת מעקב אם לא ענה"],
    en: ["A lead from Facebook, Google or the site", "Saved to the CRM with its source", "A message to the customer within a minute", "A follow-up reminder if they went quiet"],
  },
  "ai-agents": {
    he: ["מייל או פנייה נכנסים", "הסוכן קורא ומסווג", "מכין תשובה ומעדכן את המערכת", "אתם מאשרים בלחיצה"],
    en: ["An email or request comes in", "The agent reads and classifies it", "Drafts a reply and updates the system", "You approve with one click"],
  },
  integrations: {
    he: ["הזמנה בחנות", "מתעדכנת בהנהלת החשבונות", "המלאי יורד בהתאם", "דוח יומי מגיע למייל"],
    en: ["An order in the store", "Synced to the accounting system", "Stock goes down to match", "A daily report arrives by email"],
  },
}
