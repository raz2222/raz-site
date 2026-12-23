import { Suspense, lazy, useState } from "react"
import { Routes, Route } from "react-router-dom"
import { Nav } from "@/components/Nav"
import { Footer } from "@/components/Footer"
import { Home } from "@/pages/Home"
import { WhatsAppButton } from "@/components/WhatsAppButton"
import { MobileStickyBar } from "@/components/MobileStickyBar"
import { AccessibilityWidget } from "@/components/AccessibilityWidget"
import { ScrollToTop } from "@/components/ScrollToTop"
import { CookieConsent } from "@/components/CookieConsent"
import { WhatsAppMessageContext } from "@/hooks/useWhatsAppMessage"
import { ContactModalContext } from "@/hooks/useContactModal"
import { usePageViewTracking } from "@/hooks/usePageViewTracking"
import { ContactModal } from "@/components/ContactModal"
import { ShowcaseContactModal } from "@/components/showcase/ShowcaseContactModal"

const WorkIndex = lazy(() => import("@/pages/WorkIndex").then((m) => ({ default: m.WorkIndex })))
const ExperimentsIndex = lazy(() => import("@/pages/ExperimentsIndex").then((m) => ({ default: m.ExperimentsIndex })))
const CaseStudy = lazy(() => import("@/pages/CaseStudy").then((m) => ({ default: m.CaseStudy })))
const CaseStudyServe = lazy(() => import("@/pages/case-studies/CaseStudyServe").then((m) => ({ default: m.CaseStudyServe })))
const RecipeServe = lazy(() => import("@/pages/RecipeServe").then((m) => ({ default: m.RecipeServe })))
const Faq = lazy(() => import("@/pages/Faq").then((m) => ({ default: m.Faq })))
const GuidesIndex = lazy(() => import("@/pages/GuidesIndex").then((m) => ({ default: m.GuidesIndex })))
const GuideArticle = lazy(() => import("@/pages/GuideArticle").then((m) => ({ default: m.GuideArticle })))
const Services = lazy(() => import("@/pages/Services").then((m) => ({ default: m.Services })))
const WebDesignHub = lazy(() => import("@/pages/hubs/WebDesignHub").then((m) => ({ default: m.WebDesignHub })))
const AutomationHub = lazy(() => import("@/pages/hubs/AutomationHub").then((m) => ({ default: m.AutomationHub })))
const AIContentHub = lazy(() => import("@/pages/hubs/AIContentHub").then((m) => ({ default: m.AIContentHub })))
const SubServicePage = lazy(() => import("@/pages/SubServicePage").then((m) => ({ default: m.SubServicePage })))
const AiCreativePage = lazy(() => import("@/pages/AiCreativePage").then((m) => ({ default: m.AiCreativePage })))
const WebDevelopmentPage = lazy(() => import("@/pages/WebDevelopmentPage").then((m) => ({ default: m.WebDevelopmentPage })))
const AboutPage = lazy(() => import("@/pages/About").then((m) => ({ default: m.About })))
const Contact = lazy(() => import("@/pages/Contact").then((m) => ({ default: m.Contact })))
const Privacy = lazy(() => import("@/pages/Privacy").then((m) => ({ default: m.Privacy })))
const Terms = lazy(() => import("@/pages/Terms").then((m) => ({ default: m.Terms })))
const Cookies = lazy(() => import("@/pages/Cookies").then((m) => ({ default: m.Cookies })))
const Accessibility = lazy(() => import("@/pages/Accessibility").then((m) => ({ default: m.Accessibility })))
const ThankYou = lazy(() => import("@/pages/ThankYou").then((m) => ({ default: m.ThankYou })))
const EnglishThankYou = lazy(() => import("@/pages/EnglishThankYou").then((m) => ({ default: m.EnglishThankYou })))
const Tools = lazy(() => import("@/pages/Tools").then((m) => ({ default: m.Tools })))
const English = lazy(() => import("@/pages/English").then((m) => ({ default: m.English })))
const EnglishServices = lazy(() => import("@/pages/EnglishServices").then((m) => ({ default: m.EnglishServices })))
const EnglishContact = lazy(() => import("@/pages/EnglishContact").then((m) => ({ default: m.EnglishContact })))
const EnglishFaq = lazy(() => import("@/pages/EnglishFaq").then((m) => ({ default: m.EnglishFaq })))
const EnglishAbout = lazy(() => import("@/pages/EnglishAbout").then((m) => ({ default: m.EnglishAbout })))
const EnglishWorkIndex = lazy(() => import("@/pages/EnglishWorkIndex").then((m) => ({ default: m.EnglishWorkIndex })))
const EnglishCaseStudy = lazy(() => import("@/pages/EnglishCaseStudy").then((m) => ({ default: m.EnglishCaseStudy })))
const EnglishGuidesIndex = lazy(() => import("@/pages/EnglishGuidesIndex").then((m) => ({ default: m.EnglishGuidesIndex })))
const EnglishGuideArticle = lazy(() => import("@/pages/EnglishGuideArticle").then((m) => ({ default: m.EnglishGuideArticle })))
const EnglishExperimentsIndex = lazy(() => import("@/pages/EnglishExperimentsIndex").then((m) => ({ default: m.EnglishExperimentsIndex })))
const EnglishWebDesignHub = lazy(() => import("@/pages/hubs/EnglishWebDesignHub").then((m) => ({ default: m.EnglishWebDesignHub })))
const EnglishAutomationHub = lazy(() => import("@/pages/hubs/EnglishAutomationHub").then((m) => ({ default: m.EnglishAutomationHub })))
const EnglishAIContentHub = lazy(() => import("@/pages/hubs/EnglishAIContentHub").then((m) => ({ default: m.EnglishAIContentHub })))
const EnglishSubServicePage = lazy(() => import("@/pages/EnglishSubServicePage").then((m) => ({ default: m.EnglishSubServicePage })))
const AdminDashboard = lazy(() => import("@/pages/AdminDashboard").then((m) => ({ default: m.AdminDashboard })))
const AdminServices = lazy(() => import("@/pages/admin/AdminServices").then((m) => ({ default: m.AdminServices })))
const AdminProjects = lazy(() => import("@/pages/admin/AdminProjects").then((m) => ({ default: m.AdminProjects })))
const AdminGuides = lazy(() => import("@/pages/admin/AdminGuides").then((m) => ({ default: m.AdminGuides })))
const AdminFaq = lazy(() => import("@/pages/admin/AdminFaq").then((m) => ({ default: m.AdminFaq })))
const AdminClients = lazy(() => import("@/pages/admin/AdminClients").then((m) => ({ default: m.AdminClients })))
const AdminClientDetail = lazy(() => import("@/pages/admin/AdminClientDetail").then((m) => ({ default: m.AdminClientDetail })))
const AdminPages = lazy(() => import("@/pages/admin/AdminPages").then((m) => ({ default: m.AdminPages })))
const AdminPriceBook = lazy(() => import("@/pages/admin/AdminPriceBook").then((m) => ({ default: m.AdminPriceBook })))
const AdminBusiness = lazy(() => import("@/pages/admin/AdminBusiness").then((m) => ({ default: m.AdminBusiness })))
const AdminAIExperience = lazy(() => import("@/pages/admin/AdminAIExperience").then((m) => ({ default: m.AdminAIExperience })))
const AdminQuoteBuilder = lazy(() => import("@/pages/admin/AdminQuoteBuilder").then((m) => ({ default: m.AdminQuoteBuilder })))
const AdminQuotesList = lazy(() => import("@/pages/admin/AdminQuotesList").then((m) => ({ default: m.AdminQuotesList })))
const AdminContracts = lazy(() => import("@/pages/admin/AdminContracts").then((m) => ({ default: m.AdminContracts })))
const AdminContractEditor = lazy(() => import("@/pages/admin/AdminContractEditor").then((m) => ({ default: m.AdminContractEditor })))
const AdminTools = lazy(() => import("@/pages/admin/AdminTools").then((m) => ({ default: m.AdminTools })))
const AdminSocial = lazy(() => import("@/pages/admin/AdminSocial").then((m) => ({ default: m.AdminSocial })))
const AdminCalls = lazy(() => import("@/pages/admin/AdminCalls").then((m) => ({ default: m.AdminCalls })))
const AdminTower = lazy(() => import("@/pages/admin/AdminTower").then((m) => ({ default: m.AdminTower })))
const AdminCallCoach = lazy(() => import("@/pages/admin/AdminCallCoach").then((m) => ({ default: m.AdminCallCoach })))
const WebLanding = lazy(() => import("@/pages/landing/WebLanding").then((m) => ({ default: m.WebLanding })))
const AILanding = lazy(() => import("@/pages/landing/AILanding").then((m) => ({ default: m.AILanding })))
const Showcase = lazy(() => import("@/pages/showcase/Showcase").then((m) => ({ default: m.Showcase })))
const GiftLanding = lazy(() => import("@/pages/GiftLanding").then((m) => ({ default: m.GiftLanding })))
const NotFound = lazy(() => import("@/pages/NotFound").then((m) => ({ default: m.NotFound })))
const Portal = lazy(() => import("@/pages/Portal").then((m) => ({ default: m.Portal })))
const QuoteView = lazy(() => import("@/pages/portal/QuoteView").then((m) => ({ default: m.QuoteView })))
const ContractView = lazy(() => import("@/pages/portal/ContractView").then((m) => ({ default: m.ContractView })))

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:right-2 focus:z-[100] focus:bg-foreground focus:text-background focus:px-4 focus:py-2 focus:rounded font-mono text-xs uppercase"
      >
        דלג לתוכן
      </a>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <div className="h-16 md:hidden" aria-hidden="true" />
      <WhatsAppButton />
      <AccessibilityWidget />
      <MobileStickyBar />
      <CookieConsent />
    </>
  )
}

/** Eagerly imported until now, which put the whole sign-in path · useAuth,
 * AdminLogin, EmailCodeForm, the confetti, the toaster · into the entry chunk
 * every visitor downloads, and put nothing useful there for them. */
const AdminGate = lazy(() => import("@/components/AdminGate").then((m) => ({ default: m.AdminGate })))

function AdminRoute() {
  return (
    <AdminGate>
      <AdminDashboard />
    </AdminGate>
  )
}

const hostname = typeof window !== "undefined" ? window.location.hostname : ""

function App() {
  usePageViewTracking()
  const [waMessage, setWaMessage] = useState<string | undefined>(undefined)
  const [contactOpen, setContactOpen] = useState(false)
  const [contactMetadata, setContactMetadata] = useState<Record<string, unknown> | null>(null)
  const contactModalValue = {
    open: contactOpen,
    metadata: contactMetadata,
    openModal: (metadata?: Record<string, unknown>) => {
      setContactMetadata(metadata ?? null)
      setContactOpen(true)
    },
    closeModal: () => setContactOpen(false),
  }

  if (hostname.startsWith("web.")) {
    return (
      <ContactModalContext.Provider value={contactModalValue}>
        <ContactModal />
        <Suspense fallback={null}>
          <WebLanding />
        </Suspense>
        <CookieConsent />
      </ContactModalContext.Provider>
    )
  }

  if (hostname.startsWith("ai.")) {
    return (
      <ContactModalContext.Provider value={contactModalValue}>
        <ContactModal />
        <Suspense fallback={null}>
          <AILanding />
        </Suspense>
        <CookieConsent />
      </ContactModalContext.Provider>
    )
  }

  if (hostname.startsWith("show.")) {
    return (
      <ContactModalContext.Provider value={contactModalValue}>
        <ShowcaseContactModal />
        <Suspense fallback={null}>
          <Showcase />
        </Suspense>
        <CookieConsent forceEnglish />
      </ContactModalContext.Provider>
    )
  }

  return (
    <ContactModalContext.Provider value={contactModalValue}>
    <WhatsAppMessageContext.Provider value={{ message: waMessage, setMessage: setWaMessage }}>
    <ScrollToTop />
    <ContactModal />
    <Suspense fallback={null}>
    <Routes>
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/gift" element={<GiftLanding />} />
      <Route path="/recipe/serve" element={<RecipeServe />} />
      <Route path="/work" element={<PublicLayout><WorkIndex /></PublicLayout>} />
      <Route path="/experiments" element={<PublicLayout><ExperimentsIndex /></PublicLayout>} />
      <Route path="/work/serve" element={<PublicLayout><CaseStudyServe /></PublicLayout>} />
      <Route path="/work/:slug" element={<PublicLayout><CaseStudy /></PublicLayout>} />
      <Route path="/faq" element={<PublicLayout><Faq /></PublicLayout>} />
      <Route path="/guides" element={<PublicLayout><GuidesIndex /></PublicLayout>} />
      <Route path="/guides/:slug" element={<PublicLayout><GuideArticle /></PublicLayout>} />
      <Route path="/tutorials" element={<PublicLayout><GuidesIndex section="tutorials" /></PublicLayout>} />
      <Route path="/tutorials/serve" element={<PublicLayout><RecipeServe gated /></PublicLayout>} />
      <Route path="/tutorials/:slug" element={<PublicLayout><GuideArticle section="tutorials" /></PublicLayout>} />
      <Route path="/services" element={<PublicLayout><Services /></PublicLayout>} />
      <Route path="/services/web-design" element={<PublicLayout><WebDesignHub /></PublicLayout>} />
      <Route path="/services/ai-content" element={<PublicLayout><AIContentHub /></PublicLayout>} />
      <Route path="/services/automation" element={<PublicLayout><AutomationHub /></PublicLayout>} />
      <Route path="/services/:hubSlug/:subSlug" element={<PublicLayout><SubServicePage /></PublicLayout>} />
      <Route path="/ai-creative" element={<PublicLayout><AiCreativePage /></PublicLayout>} />
      <Route path="/web-development" element={<PublicLayout><WebDevelopmentPage /></PublicLayout>} />
      <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
      <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
      <Route path="/privacy" element={<PublicLayout><Privacy /></PublicLayout>} />
      <Route path="/terms" element={<PublicLayout><Terms /></PublicLayout>} />
      <Route path="/cookies" element={<PublicLayout><Cookies /></PublicLayout>} />
      <Route path="/accessibility" element={<PublicLayout><Accessibility /></PublicLayout>} />
      <Route path="/thank-you" element={<PublicLayout><ThankYou /></PublicLayout>} />
      <Route path="/en/thank-you" element={<PublicLayout><EnglishThankYou /></PublicLayout>} />
      <Route path="/tools" element={<PublicLayout><Tools /></PublicLayout>} />
      <Route path="/en" element={<PublicLayout><English /></PublicLayout>} />
      <Route path="/en/services" element={<PublicLayout><EnglishServices /></PublicLayout>} />
      <Route path="/en/contact" element={<PublicLayout><EnglishContact /></PublicLayout>} />
      <Route path="/en/faq" element={<PublicLayout><EnglishFaq /></PublicLayout>} />
      <Route path="/en/about" element={<PublicLayout><EnglishAbout /></PublicLayout>} />
      <Route path="/en/work" element={<PublicLayout><EnglishWorkIndex /></PublicLayout>} />
      <Route path="/en/work/:slug" element={<PublicLayout><EnglishCaseStudy /></PublicLayout>} />
      <Route path="/en/guides" element={<PublicLayout><EnglishGuidesIndex /></PublicLayout>} />
      <Route path="/en/guides/:slug" element={<PublicLayout><EnglishGuideArticle /></PublicLayout>} />
      <Route path="/en/experiments" element={<PublicLayout><EnglishExperimentsIndex /></PublicLayout>} />
      <Route path="/en/services/web-design" element={<PublicLayout><EnglishWebDesignHub /></PublicLayout>} />
      <Route path="/en/services/ai-content" element={<PublicLayout><EnglishAIContentHub /></PublicLayout>} />
      <Route path="/en/services/automation" element={<PublicLayout><EnglishAutomationHub /></PublicLayout>} />
      <Route path="/en/services/:hubSlug/:subSlug" element={<PublicLayout><EnglishSubServicePage /></PublicLayout>} />
      <Route path="/admin" element={<AdminRoute />} />
      <Route path="/admin/clients" element={<AdminClients />} />
      <Route path="/admin/clients/:id" element={<AdminClientDetail />} />
      <Route path="/admin/price-book" element={<AdminPriceBook />} />
      <Route path="/admin/business" element={<AdminBusiness />} />
      <Route path="/admin/ai-experience" element={<AdminAIExperience />} />
      <Route path="/admin/quotes" element={<AdminQuotesList />} />
      <Route path="/admin/quotes/:id" element={<AdminQuoteBuilder />} />
      <Route path="/admin/contracts" element={<AdminContracts />} />
      <Route path="/admin/contracts/:id" element={<AdminContractEditor />} />
      <Route path="/admin/tools" element={<AdminTools />} />
      <Route path="/admin/social" element={<AdminSocial />} />
      <Route path="/admin/calls" element={<AdminCalls />} />
      <Route path="/admin/calls/:id" element={<AdminCallCoach />} />
      <Route path="/admin/services" element={<AdminServices />} />
      <Route path="/admin/projects" element={<AdminProjects />} />
      <Route path="/admin/guides" element={<AdminGuides />} />
      <Route path="/admin/faq" element={<AdminFaq />} />
      <Route path="/admin/pages" element={<AdminPages />} />
      <Route path="/admin/tower" element={<AdminTower />} />
      <Route path="/portal" element={<Portal />} />
      <Route path="/portal/quote/:id" element={<QuoteView />} />
      <Route path="/portal/contract/:id" element={<ContractView />} />
      <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
    </Routes>
    </Suspense>
    </WhatsAppMessageContext.Provider>
    </ContactModalContext.Provider>
  )
}

export default App
