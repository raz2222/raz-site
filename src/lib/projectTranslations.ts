export const LABEL_EN: Record<string, string> = {
  "אסטרטגיה": "Strategy",
  "UI": "UI",
  "פיתוח": "Development",
  "עיצוב": "Design",
  "מושן": "Motion",
  "תנועה": "Motion",
  "AI": "AI",
  "בימוי קריאייטיבי": "Creative Direction",
  "הפקת AI": "AI Production",
  "UI/UX": "UI/UX",
  "בימוי אמנותי": "Art Direction",
  "סטיילינג": "Styling",
  "אפיון": "Specification",
  "ייעוץ": "Consulting",
  "איקומרס": "E-commerce",
}

export function translateLabels(labels: string[]): string[] {
  return labels.map((l) => LABEL_EN[l] ?? l)
}

export const CATEGORY_EN: Record<string, string> = {
  "הכל": "All",
  "אתרים": "Websites",
  "דפי נחיתה": "Landing Pages",
  "אתרי WordPress": "WordPress Sites",
  "אתרי AI": "AI Websites",
  "אתרי נדל״ן": "Real Estate Websites",
  "אתרי אינדקס": "Index Websites",
  "אפליקציות": "Apps",
  "פרסומות AI": "AI Ads",
  "פרסומות נדל״ן": "Real Estate Ads",
  "סרטוני AI": "AI Videos",
  "תמונות מוצר": "Product Images",
  "ימי צילום AI": "AI Photoshoots",
  "UGC": "UGC",
}

export function translateCategory(category: string): string {
  if (CATEGORY_EN[category]) return CATEGORY_EN[category]
  // "אתרי <ענף>" chips are derived from the industry, so they translate from it.
  const field = category.startsWith("אתרי ") ? INDUSTRY_EN[category.slice(5)] : undefined
  return field ? `${field} Websites` : category
}

const INDUSTRY_EN: Record<string, string> = {
  "הכל": "All",
  "נדל״ן": "Real estate",
  "טכנולוגיה": "Tech",
  "אופנה": "Fashion",
  "תכשיטים": "Jewelry",
  "טיפוח ויופי": "Beauty",
  "רכב": "Automotive",
  "אוכל": "Food",
  "חינוך": "Education",
  "שיווק": "Marketing",
}

export function translateIndustry(industry: string): string {
  return INDUSTRY_EN[industry] ?? industry
}

export const SUB_SERVICE_TITLE_EN: Record<string, string> = {
  "site-design": "Site Design",
  "creative-development": "Creative Development",
  "interactive-websites": "Interactive Websites",
  "ecommerce": "E-commerce",
  "landing-pages": "Landing Pages",
  "wordpress-development": "WordPress Development",
  "custom-development": "Custom Development",
  "ai-functionality": "AI-Powered Functionality",
  "product-videos": "Product Videos",
  "campaign-visuals": "Campaign Visuals",
  "social-content": "Social Content",
  "ai-photography": "AI Photography",
  "creative-direction": "Creative Direction",
  "concept-development": "Concept Development",
  "website-chatbot": "Website Chatbot",
  "whatsapp-bot": "WhatsApp Bot",
  "business-process-automation": "Process Automation",
  "lead-automation": "Lead & CRM Automation",
  "ai-agents": "AI Agents",
  integrations: "System Integrations",
}

export function translateSubServiceTitle(slug: string, fallback: string): string {
  return SUB_SERVICE_TITLE_EN[slug] ?? fallback
}

export type ProjectDetailItemEn = { title: string; description: string }

export type ProjectTranslation = {
  slug: string
  category: string
  overview: string
  duration: string
  clientName: string
  role?: string
  title?: string
  challenges: ProjectDetailItemEn[]
  solutions: ProjectDetailItemEn[]
  results: string[]
}

export const projectTranslations: ProjectTranslation[] = [
  {
    slug: "alive",
    title: "ALIVE · An AI Deodorant Ad",
    category: "AI ad",
    overview: "A 56 second ad for a deodorant that does not exist, set inside a zombie film. One man walks among the dead because he smells like them, until he showers and puts on deodorant. Everything in it was made with AI: the characters, the camera, the narration and the sound, in a wide cut for the web and a vertical cut for Instagram.",
    duration: "56 seconds · 16:9 and 9:16",
    clientName: "Concept project",
    role: "Concept, script, direction, AI production, sound and editing",
    challenges: [
      { title: "A deodorant ad people watch to the end", description: "Grooming ads nearly always look the same: a shower, a smile and a product on a shelf. I wanted a story that holds you to the last second, with the product as its twist rather than its decoration." },
      { title: "The same faces in every shot", description: "The hero, the dead and the street had to look the same from shot to shot, in the same cold blue light, even though every shot was made on its own." },
      { title: "Action that looks real", description: "A fall, a drag and a frenzy in one unbroken shot, without the body flipping halfway and without the product jumping from place to place." },
    ],
    solutions: [
      { title: "References before anything else", description: "First I fixed the characters, the street and the product in reference pictures. Every shot was made from them, from an opening and a closing frame, so the cuts between shots meet frame on frame." },
      { title: "The product inside the story", description: "The narrator speaks to the hero like a father to a son: to survive, you have to smell like them. The deodorant that protects you from everything is exactly what gives him away, and the whole film is built around that moment." },
      { title: "Cut to the sound", description: "One narrator, a tension score that turns into lift music in the shower, and a scream that breaks the silence. The picture moves to the sound, not the other way round." },
      { title: "Two cuts from the same material", description: "A wide cut for the site and YouTube, and a vertical cut for Instagram that opens on the scream and follows the faces in every shot. [What a concept ad is](/en/guides/what-is-a-concept-ad)." },
    ],
    results: [
      "One finished 56 second ad in two cuts, 16:9 and 9:16, with narration, sound and a closing logo",
      "Not one day of filming: no crew, no actors and no location",
      "The same process works for a real product: [what an AI video costs](/en/guides/ai-video-cost-guide)",
    ],
  },
  {
    slug: "villa-limon",
    title: "Villa Limon · An AI Real Estate Ad",
    category: "Real estate ad",
    overview: "A 74 second ad for a villa that does not exist. A pink house, forty-two drawers, a gardener who is not included in the price and a pool attendant who cannot swim. Everything in it was made with AI, in Hebrew and in English, in the spirit of Wes Anderson's films.",
    duration: "74 seconds · 9:16",
    clientName: "Concept project",
    role: "Concept, script, direction, AI production, music and editing",
    challenges: [
      { title: "Every property film looks the same", description: "A drone, a slow piano and a list of rooms. I wanted an ad people watch to the end because it is funny, and that still tells them how many bedrooms there are, how long the pool is and what the house costs." },
      { title: "One house, dozens of shots", description: "The villa was never built. The facade, the hall, the kitchen, the orchard and the pool all had to look like the same property, in the same light and the same faded colours, from every angle." },
      { title: "Three people who never smile", description: "The estate agent, the gardener and the pool attendant had to keep the same face and the same clothes from shot to shot, and stay completely serious while the narrator is not." },
    ],
    solutions: [
      { title: "References before the first shot", description: "First I fixed the house, the rooms and the three characters in reference pictures. Every shot was made from them, on a storyboard that was approved frame by frame before anything moved." },
      { title: "A joke with the facts inside it", description: "Every scene gives one real detail and then a dry line. Six bedrooms, far enough that you won't hear the guests. The information stays because the joke carries it." },
      { title: "Symmetry, stillness and a late cut", description: "Centred frames, a camera that barely moves, and people who hold still a moment too long. The rhythm comes from the edit, not from effects." },
      { title: "Two versions, not a translation", description: "The Hebrew and the English each have their own narrator, their own character names and their own captions, and the picture and the music are timed to each language's lines." },
    ],
    results: [
      "One finished ad in two languages, 74 seconds each, with narration, original music and burned-in captions",
      "Not one day of filming: no crew, no actors and no house",
      "The same process works for a real project that is still only a plan: [AI videos for developers](/en/guides/ai-videos-for-real-estate-developers)",
    ],
  },
  {
    slug: "luxury-residence",
    category: "AI Film for Real Estate",
    overview: "A conceptual AI film for a luxury residential property, made to feel like a walkthrough of the property rather than a brochure.",
    duration: "About two weeks",
    clientName: "Luxury Residence (independent concept)",
    challenges: [
      { title: "Background & Problem", description: "Most real estate marketing reduces a home to a photo gallery. The goal was to let the viewer feel they are moving through the space." },
    ],
    solutions: [
      { title: "Cinematic Direction", description: "A calm pace, warm light and slow camera movement, letting the architecture and the materials lead." },
      { title: "AI Production", description: "Every space and shot was generated with AI, with no shoot day and no built property." },
    ],
    results: ["Independent concept project, built to demonstrate capability, with no commissioning client."],
  },
  {
    slug: "automotive-2077",
    category: "Creative Direction / AI Film / Interactive Experience",
    overview: "What happens when vehicle design, film, AI and web development become a single project? A futuristic car brand built from scratch.",
    duration: "About a month",
    clientName: "Automotive 2077 (independent concept)",
    challenges: [
      { title: "The Challenge", description: "To prove that one person can take an idea from concept to a complete visual world and a live digital product." },
    ],
    solutions: [
      { title: "The Concept", description: "Creating the language, the vehicle, the characters and the world of the Automotive 2077 car brand." },
      { title: "Digital Experience", description: "An interactive site experience presenting the film, the vehicle and the brand world together." },
      { title: "The Process", description: "Sketch → AI generation → design → code → final product, all in one continuous pipeline." },
    ],
    results: ["Independent concept project, not client-commissioned work."],
  },
  {
    slug: "fashion-campaign",
    category: "AI Campaign / E-commerce / Digital Art Direction",
    overview: "A fashion campaign produced entirely with AI, testing how far art direction can carry an image without a physical shoot.",
    duration: "About a week",
    clientName: "Fashion Campaign (independent concept)",
    challenges: [
      { title: "The Challenge", description: "To show that campaign-level visuals don't require a production budget or a studio." },
    ],
    solutions: [
      { title: "Art Direction", description: "Dark, cinematic styling: treating the AI output like location photography, not like an obviously synthetic image." },
    ],
    results: ["Independent concept project."],
  },
  {
    slug: "aura-jewelry",
    category: "AI Visual Campaign",
    overview: "A visual campaign for a jewelry brand produced entirely with AI, from concept to final frame.",
    duration: "About a week",
    clientName: "Aura (independent concept)",
    challenges: [
      { title: "The Challenge", description: "To deliver product-campaign quality without a physical shoot day." },
    ],
    solutions: [
      { title: "Art Direction", description: "Tight, intimate framing that treats the product like a character, not a catalog shot." },
    ],
    results: ["Independent concept project."],
  },
  {
    slug: "second-skin",
    category: "AI Skincare Campaign",
    overview: "A skincare campaign produced entirely with AI: macro skin detail, natural light, zero retouch filters.",
    duration: "About a week",
    clientName: "Second Skin (independent concept)",
    challenges: [
      { title: "The Challenge", description: "To prove AI beauty visuals can hold up to the detail a real macro lens demands." },
    ],
    solutions: [
      { title: "Art Direction", description: "Warm, sun-washed, hyper-realistic skin texture, imperfections preserved, not smoothed away." },
    ],
    results: ["Independent concept project."],
  },
  {
    slug: "no-address",
    category: "Streetwear Film / AI Campaign",
    overview: "A film for a streetwear brand exploring anonymity and movement: a figure disappearing into a back alley, no face, no logos, just presence.",
    duration: "About a week",
    clientName: "No Address (independent concept)",
    challenges: [
      { title: "The Challenge", description: "To build brand mood entirely through absence: no product shots, no faces, just atmosphere and clothing." },
    ],
    solutions: [
      { title: "Camera Direction", description: "Restrained, sun-washed camera language, in a documentary-handheld style." },
    ],
    results: ["Independent concept project."],
  },
  {
    slug: "serve",
    category: "Brand Film / AI Campaign",
    overview: "An idea served like a tennis ball: it goes up, enters the screen, comes out the other side as six finished worlds, and lands back at my feet. The Made by RAZ brand film · 26 seconds, no set, no crew.",
    duration: "26 seconds · 9:16",
    clientName: "Made by RAZ (self-produced)",
    role: "Concept, direction, production and edit",
    challenges: [
      { title: "Show, Don't Explain", description: "AI creative can't be sold in copy, and a reel of client work says nothing about who actually made it." },
      { title: "26 Seconds, Muted", description: "It runs vertical and silent in the feed. The first two seconds are the whole opportunity." },
      { title: "Six Unrelated Worlds", description: "A tennis court, a grey cyc, an alley, a product tube, a beauty macro and a typographic set. Without a through-line that is a collage, not a film." },
    ],
    solutions: [
      { title: "One Object Carries The Film", description: "The ball is served, enters the screen, exits into six worlds and rolls back to my sneaker. Every cut is motivated by its movement." },
      { title: "The Head As The Thesis Image", description: "An idea that stayed in your head becomes one shot of my own head resting on the floor beside me. No voiceover explains it." },
      { title: "Past Work As Its Own B-Roll", description: "The worlds are frames from No Address, tutti, Aura and Nova Skin · work already live on the site." },
    ],
    results: ["Self-produced brand film: no set, no crew, no shoot day."],
  },
  {
    slug: "milk-x-cookies",
    title: "Milk x Cookies · E-commerce Build",
    category: "E-commerce",
    overview: "An online store for a streetwear label. A full WordPress and WooCommerce shop with product pages, cart and checkout, designed around the brand rather than around a template. In streetwear the image is half the product, so the store has to look like the label and not like one more online shop.",
    duration: "",
    clientName: "Milk x Cookies",
    role: "Design and development",
    challenges: [
      { title: "A store that looks like the brand, not like a template", description: "In streetwear the image is half the product. Most WordPress stores start from an off-the-shelf theme, and it shows in a second: same header, same grid, same spacing. A label built on style cannot afford a shop that looks like everyone else." },
      { title: "A product page that closes the decision", description: "In fashion the decision comes down to size, photography and shipping terms. A page that buries that below the fold does not only lose the sale, it creates returns." },
      { title: "Day-to-day management without a developer", description: "Collections change, stock runs out, a weekend sale goes up. A store where every change needs a developer stalls exactly when it needs to move." },
      { title: "Most buyers arrive on a phone", description: "Traffic for a fashion label comes from Instagram, which means a phone screen on a mobile network. A store that loads slowly loses the buyer before they have seen a single product." },
    ],
    solutions: [
      { title: "Design driven by the brand, not by a theme", description: "Typography, colour and page rhythm were built around the label's own language and only then implemented as a dedicated template. The result reads as a continuation of the feed rather than a shop bought off the shelf." },
      { title: "A complete product page", description: "Large image gallery, size and colour selector, stock state, and shipping and returns at eye level. Cart and checkout are localised and built for mobile, keeping the path from product to payment short." },
      { title: "WooCommerce as a real admin", description: "Products, categories, stock, coupons and promotions are managed from the dashboard. The owner changes a price or uploads a collection without writing code and without waiting for me." },
      { title: "Built for mobile speed", description: "Images compressed and served at the right size, scripts kept to what the page actually needs, and loading that starts with the content people see first. That is both what Google measures and what a buyer coming from a feed will or will not tolerate." },
    ],
    results: [],
  },
  {
    slug: "ironshield",
    title: "IronShield · Website for a Security Company",
    category: "Cybersecurity",
    overview: "A website for a security company building browser-level protection for organisations. The browser is where most employees actually work, which makes it where most of an organisation's exposure opens up, and the site has to explain a technical product to an audience that knows exactly what it is reading.",
    duration: "",
    clientName: "IronShield",
    role: "Design and development",
    challenges: [
      { title: "Explaining a technical product to a technical audience", description: "The buyer of a security product is a security person. They spot marketing language instantly, and they are looking for what the product actually does, where it sits in the architecture, and what it does not do. A site that speaks in slogans loses them on the first scroll." },
      { title: "A category where every site looks the same", description: "Dark background, blue grid, a padlock. Almost every cyber company uses the same visual language, and when everyone looks alike nobody is remembered. The differentiation had to come from the design, not only from the copy." },
      { title: "Browser-level security is an idea that needs explaining", description: "The browser is where the SaaS, the data and the extensions live, and therefore where most of the exposure opens up. That is not an obvious point of view, and the site has to land it before it sells anything." },
      { title: "A site that is also a sales tool", description: "A deal like this does not close on the website. The site has to produce the meeting: move someone from understanding the problem to requesting a demo, without dragging them through a ten-field form." },
    ],
    solutions: [
      { title: "A structure that moves from problem to product", description: "The page follows the order the reader thinks in: what the exposure is, why existing tools do not cover it, what the product actually does, and how it lands in an organisation. Each section answers the question the previous one opened." },
      { title: "A visual language that leaves the category", description: "Sharp typography, generous space, and colour used for emphasis rather than decoration. Instead of another matrix background, a design that looks like a serious software product, because that is what this buyer respects." },
      { title: "Technical content without the weight", description: "Short explanations pitched at a professional reader, with a hierarchy that supports both scanning and depth. Headlines for those who want headlines, detail for those who keep reading." },
      { title: "One clear path to contact", description: "A single call to action repeated down the page, and a short form. The point of the site is a meeting, not a pile of form fields." },
    ],
    results: [],
  },
  {
    slug: "kiddoz",
    title: "Kiddoz · A Kindergarten Search Platform",
    category: "Search platform",
    overview: "A directory and search platform for kindergartens, nurseries and home daycares. A parent finds a setting by location and sees availability, price and travel distance in real time, and a kindergarten owner gets an advertising tool in front of the parents searching in their area. I specified, designed and developed it in custom code on Next.js, and it went live in August 2025.",
    duration: "About two months",
    clientName: "Kiddoz",
    role: "Specification, UI/UX design and development",
    challenges: [
      { title: "Two audiences that need opposite things", description: "A parent comes in and wants an answer fast. A kindergarten wants to be listed, manage its profile and receive enquiries. A platform that tries to satisfy both on the same screen usually serves neither." },
      { title: "A geographic search in several layers", description: "Location, radius, type of setting and availability. A multi-layer filter that has to return a result immediately, or the parent gives up." },
      { title: "Hundreds of points on one map", description: "Showing hundreds of kindergartens on the map without slowing the site down, even on an older phone on a mobile network." },
      { title: "Parents search on the move", description: "Most searches happen on a phone, on the way to pick-up or in a break at work. The site had to be built for mobile first and for the big screen second." },
    ],
    solutions: [
      { title: "A real-time interactive map", description: "The map shows the parent's location against the kindergartens around it, with distance and travel time to each one: on foot, by car or by bicycle." },
      { title: "A dynamic radius slider", description: "The parent sets the search range around them, and the map and results update immediately, with no page refresh." },
      { title: "Map and list on one screen", description: "The map sits beside the result list, with a quick-view panel that shows price and availability in one click, without leaving the search." },
      { title: "Next.js with server-side rendering", description: "Every city and area page is rendered on the server, loads fast and is fully indexed by Google. That is what turned a search tool into a source of traffic." },
    ],
    results: [
      "Top Google positions on competitive queries such as \"find a kindergarten\" within weeks of launch",
      "Finding a kindergarten in one step: a location, and results on the map straight away",
      "A platform that handles thousands of records and real-time price updates without slowing down",
    ],
  },
  {
    slug: "real-estate-website",
    title: "Website for a Real Estate Company",
    category: "Real estate",
    overview: "A company and projects website for Dahan Real Estate, a residential developer based in Petah Tikva. A developer has no single product: it has projects that keep changing, each at a different stage, and three different audiences: a buyer looking for a flat now, an investor weighing the numbers and a business partner checking whether the company is serious. I built a site that holds all three, and the company updates it itself.",
    duration: "3 weeks",
    clientName: "Dahan Real Estate",
    role: "Design and development",
    challenges: [
      { title: "A project catalogue that keeps changing", description: "Projects move from building permit to construction to occupancy. The site needed a structure that makes filtering between them easy, and a landing page of its own for every flagship project, such as Weizmann Holon." },
      { title: "Three audiences, one home page", description: "A buyer, an investor and a business partner look for completely different things. The same home page has to lead each of them to the right information, without three menus." },
      { title: "Values next to technical detail", description: "The company talks about planning that starts with people and building without shortcuts, and on the same site has to show specifications, flat sizes and permit stages. Those two registers sound foreign to each other unless they are planned together." },
      { title: "An enquiry about a specific project", description: "A real estate lead is worth a lot. Instead of one generic contact form at the bottom of the site, it needed short forms that ask about one particular project." },
    ],
    solutions: [
      { title: "Filtering by construction stage", description: "Projects are their own content type, classified by stage: occupied, under construction and permit received. The same filter works on the projects page and in the featured projects on the home page, so a visitor sees the scale of the company at once." },
      { title: "A full landing page per project", description: "A description that sells the location and not only the flat, counters for buildings, floors and units, flat models with area, balcony and features, status, a location map and an enquiry form." },
      { title: "A five-stage process page", description: "Building permit, structure, finishing, Form 4 preparation and handover. Each stage explains what happens in it and who is responsible, so a buyer understands what they are buying and when." },
      { title: "A quiet visual language", description: "A background video of a furnished flat, deep blue, spacious typography and a precise grid, with a Buckminster Fuller quote as an anchor beside the technical information." },
      { title: "Conversion and SEO groundwork", description: "Short forms on the home page and on every project page, a blog for professional content, and clean titles, descriptions and URLs for every page." },
    ],
    results: [
      "A site the company uses as a sales tool with buyers, partners and suppliers",
      "Fast access to everything about each project, from its stage to its flat models",
      "Projects, stages and content managed from the CMS, with no developer",
      "Live in January 2026, after three weeks of work",
    ],
  },
  {
    slug: "migdal-nof",
    title: "Migdal Nof · A Real Estate Project Website with Floor Selection and 360 Tours",
    category: "Real estate",
    overview: "A website for Migdal Nof, a seven-storey residential building at 12 Sderot HaDekalim, set in a palm garden. The site is built around the question every off-plan buyer asks: what will it feel like inside. Instead of one more render and one more floor plan, the buyer chooses a floor on the building itself, a drone flies them in through the glass, and from there they turn 360 degrees in every room and move from room to room as if standing in the flat. Behind the experience is a full real estate site: a live units table with prices and statuses, specifications, construction progress, a protected lead form, accessibility and two languages.",
    duration: "December 2026",
    clientName: "Migdal Nof",
    role: "Specification, AI production, UI/UX design and development",
    challenges: [
      { title: "Selling a flat that does not exist yet", description: "In an off-plan project the buyer decides on a multi-million deal from a floor plan and one render. Every developer site shows the same thing, so none of them helps the buyer imagine themselves in the flat. The site had to close that gap, not just decorate it." },
      { title: "The way from the building into the flat", description: "Choosing a floor and going inside is the heart of the experience. Every jump between a picture, a video and a room, every black screen or load in the middle, breaks the feeling of a real place and turns it back into a slideshow." },
      { title: "Floor selection that has to be exact", description: "A floor that lights half a row above the right place, or a tap that lands on the floor next door, destroys trust faster than any design. Every floor had to sit exactly on the lines of the building, on a wide screen, a tablet and a phone." },
      { title: "Rooms that agree with each other", description: "When every room is generated separately, the living room looks onto a different balcony, the balcony onto a different view, and the light changes from room to room. In a 360 tour you turn and see everything, so any mismatch and every seam in a panorama shows at once." },
      { title: "Heavy content, light on a phone", description: "8K panoramas and flight videos are heavy files, and most people browsing a real estate site do it on a phone, sometimes on a mobile network and sometimes in low power mode, which blocks autoplaying video." },
      { title: "A real estate site behind the experience", description: "An impressive experience with no inventory, prices, specifications or form is a demo. The site had to work as an everyday sales tool the developer updates themselves, and meet what an Israeli site needs: accessibility, privacy and terms." },
    ],
    solutions: [
      { title: "Choosing a floor on the building itself", description: "Every floor was measured and drawn as an SVG path along the real lines of the building, curved balconies included. The same geometry drives the highlight and the hit test, so what lights up is exactly what you click. A glass panel beside it shows the floor number, what is on it and what is available." },
      { title: "A drone flight that ends inside the room", description: "Each entrance has an AI drone video whose last frame is exactly the first frame of the tour, at the same angle and field of view. I checked the hand-off frame by frame: the viewer cannot see where the video ends and the room begins." },
      { title: "A 360 viewer written from scratch in WebGL", description: "No library: a shader that renders the panorama, hotspots on the doorways, and a transition in which the room you leave keeps moving toward the door while the next one arrives. Between the main rooms there are real drone flights as well, there and back." },
      { title: "One flat, one light", description: "Every room was produced again at the same dusk you see from outside, with the same palm garden beyond the window. Each room used its neighbour as a reference, so what you see through a doorway is the room that is really there. The panorama seams were repaired one by one with targeted masking." },
      { title: "Speed on a phone", description: "Separate panorama sizes for phone and desktop, every video re-encoded from 111MB to 54MB with no visible loss, the flight for the chosen floor loaded ahead of time, and every asset cached. In low power mode the site detects that video is blocked and continues with a camera move on the still, never a frozen frame." },
      { title: "Desktop, tablet and phone done properly", description: "On a phone the panel becomes a bottom sheet that does not cover the building, on a tablet the layout is chosen by aspect ratio and not only width, and during the flight the frame is locked so the building does not jump." },
      { title: "A full real estate site behind the experience", description: "A units table filtered by number of rooms, prices and statuses updated from the admin, an isometric cutaway of every flat type with an explanation for each room, specifications, a construction timeline, a lead form with a database rate limit, and accessibility, privacy and terms pages in Hebrew and English." },
      { title: "Brand language: dusk", description: "The brand rests on the hour the building looks its best, dusk. Cream paper, night-blue ink and a single gold for hairlines, numbers and the active state. The type is Noto Sans Hebrew, with very light headlines and one emphasised word in each. The same language runs from the first screen to the form and the footer, so the site, the building and the flat feel like one brand." },
    ],
    results: [
      "A buyer chooses a floor, flies in and turns in every room of the flat, with no black screen and no jump between picture and video",
      "One continuous experience from the building to the balcony, at the same hour and in the same light, on desktop and on a phone",
      "A complete sales site: live inventory, prices, specifications, construction progress and a protected lead form",
      "Every visual produced with AI, with no shoot day and no architect's renders",
      "Full Hebrew and English, with an accessibility statement, privacy policy and terms",
    ],
  },
  {
    slug: "buyrobots",
    title: "BuyRobots · An Index of Robots and AI Gadgets in Israel",
    category: "Index",
    overview: "BuyRobots is a Hebrew index of robots and AI gadgets: robot vacuums, smart glasses, smart rings, AI recorders, maker kits and humanoids. It is not a store. Every product page says what the product does, whether it is sold in Israel, what it costs and where to buy it, and a price appears only with its source and the date it was checked. The site holds 105 products and 21 guides across more than 300 pages, with comparisons, a short quiz that finds a product, and an admin that manages products, stores and leads.",
    duration: "December 2026",
    clientName: "BuyRobots",
    role: "Specification, branding, UI/UX design, development and SEO",
    challenges: [
      { title: "An index people can trust", description: "Prices of gadgets in Israel change every week and many sites show numbers nobody checked. An index is worth something only if the reader knows where every price came from and when it was last looked at." },
      { title: "Is it sold in Israel at all", description: "Many of these products never reach Israel officially, or arrive through a parallel importer with a different warranty. The buyer needs that answer before the price, and it is different for every product." },
      { title: "Hundreds of pages search engines can read", description: "An index lives on search. Over 300 pages of products, categories, comparisons and guides each needed their own title, description and structured data, and had to be readable by search engines and by AI answer engines." },
      { title: "A site that keeps itself up to date", description: "New products come out every week. A catalogue that depends on someone remembering to update it goes stale within a month." },
      { title: "Earning without hiding it", description: "The site earns from affiliate links. That had to be said next to every buy button, and never change what is written about a product." },
    ],
    solutions: [
      { title: "A price only with a source and a date", description: "Each price is stored with the store it came from and the date it was checked, and is shown that way. A product with no checked price says so plainly and shows no number." },
      { title: "Israel status on every product", description: "Each product carries its status in Israel: official importer, parallel import, personal import or not available, alongside the Hebrew support and warranty that come with it." },
      { title: "Every page prerendered", description: "The build writes all 326 pages as static HTML, each with its own title, canonical address and structured data, plus a sitemap of 321 addresses. The crawler reads a finished page, and the visitor gets it at once." },
      { title: "Comparisons and a product finder", description: "Any two products can be put side by side, with a bottom line written from the checked data. A short quiz asks what the visitor is looking for and leads to the matching category." },
      { title: "An admin for the whole operation", description: "Products, guides, stores, affiliate links and leads are managed from one admin, with clicks to stores per day and the leads waiting. A daily scan adds new products and re-checks existing ones." },
      { title: "Disclosure beside every button", description: "Every buy button sits next to a line saying the link may pay a commission, and the methodology and disclosure pages explain how products are chosen and checked." },
    ],
    results: [
      "105 products and 21 guides live, across 326 prerendered pages",
      "Every price shown with its source and the date it was checked",
      "A sitemap of 321 addresses, open to search engines and AI answer engines",
      "An admin that manages products, stores, clicks and leads in one place",
      "Privacy, terms, accessibility and affiliate disclosure pages, with no tracking before consent",
    ],
  },
  {
    slug: "mitve",
    title: "Mitve · A Website for a Residential Developer",
    category: "Real estate",
    overview: "A concept website I designed and built for Mitve, a fictional residential developer. The idea runs through the whole site: first a line, then a wall. It opens on a line drawing of a building that turns into the finished one as you scroll, and goes on to four projects, thirteen home types, measured floor plans and a clear buying process, in Hebrew and English.",
    duration: "December 2026",
    clientName: "Concept project",
    role: "Specification, branding, AI production, UI/UX design and development",
    challenges: [
      { title: "A company, not one building", description: "A project website sells one place. A developer's website has to introduce a company, several projects at different stages and many kinds of homes, without the visitor getting lost on the way to the home that suits them." },
      { title: "Plans that can be read", description: "Floor plans on developers' websites are often a scanned picture that cannot be read on a phone. A buyer wants to know how big each room is and to compare one home with another." },
      { title: "Buildings that do not exist", description: "Four projects needed four different characters, inside and out, and still had to look like the work of one company." },
    ],
    solutions: [
      { title: "An opening that draws the building", description: "The first screen is an architect's line drawing. As you scroll it becomes the finished building at dusk, and the company's idea is clear before a word about it is read." },
      { title: "Every plan in one place", description: "Thirteen home types across all the projects on one page, filtered by number of rooms, by project and by what is still available, with area, starting price and how many are left." },
      { title: "Floor plans drawn in code", description: "Each plan is drawn as SVG from its real room sizes, so it stays sharp on any screen, and the rooms and areas are also listed beside it as text. A cutaway of the home turns by dragging." },
      { title: "A brand from the first line", description: "A logo built from a roof line, warm paper, dark ink and one gold. The same language runs through the headlines, the plans, the buttons and the legal pages." },
      { title: "Readable by Google and by AI", description: "All 28 pages are written as full HTML at build time, each with its own title, description and share image, so search engines and AI assistants read the content without running the site." },
    ],
    results: [
      "A complete developer's website: projects, homes, floor plans, buying process, site updates, questions and contact",
      "Thirteen home types to filter and compare, on desktop and on a phone",
      "Every picture produced with AI, with no shoot day",
      "Full Hebrew and English, with an accessibility statement, privacy policy and terms",
    ],
  },
  {
    slug: "positivus",
    title: "Positivus · A Bilingual Landing Page for a Digital Marketing Agency",
    category: "Landing page",
    overview: "A landing page for Positivus, a digital marketing agency. The brand is built on black and white cards with a hard black shadow, lime green highlights and single-line illustrations, and the site had to carry that character into Hebrew as well. I developed the site in React, with full right-to-left Hebrew alongside the English, and adapted every section for mobile.",
    duration: "",
    clientName: "Positivus",
    role: "Development",
    challenges: [
      { title: "A brand built for English", description: "The Positivus language runs left to right. In Hebrew every section flips: cards, arrows, the accordion and the tags. What looks right in English breaks easily if you only reverse the direction." },
      { title: "From the wide screen to mobile", description: "The design comes at desktop width. On a phone you have to decide what stacks, what shortens and what stays large, without losing the black-shadow cards that are the brand's signature." },
      { title: "A page that leads to one conversation", description: "A marketing agency is judged by its own landing page. Every section has to move the visitor toward asking for a proposal, not just list services." },
    ],
    solutions: [
      { title: "The brand language in two languages", description: "Lime green highlights on headlines, cards alternating white, green and black with a hard black shadow, and single-line illustrations. All of it built as components that flip correctly in Hebrew, so the brand looks the same in both languages." },
      { title: "Two languages in the same code", description: "A Hebrew and English switch in the header, and every section built once with a direction that flips, so the two languages stay in step and new content enters both together." },
      { title: "Components that follow the brand", description: "Service cards, case studies, the working-process accordion, a testimonials carousel and a contact form, each as its own React component in Tailwind." },
      { title: "A call to action down the whole page", description: "A proposal request in the header, on the first screen and in the closing form, with a free consultation block halfway down, so at every point in the scroll there is one next step." },
    ],
    results: [],
  },
  {
    slug: "hey-roni-iphone-app",
    title: "HEY RONI · An AI Assistant iPhone App",
    category: "iPhone app",
    overview: "HEY RONI is an iPhone app for an AI personal assistant that I specified, designed and built from scratch. Roni lives in the Dynamic Island and on the Lock Screen: you talk to him like a person, in Hebrew or English, and he reminds you, reads your mail and calendar, knows your clients and drafts replies, and nothing goes out in your name until you say yes.",
    duration: "Since October 2026, in active development",
    clientName: "My own product",
    role: "Product specification, UI/UX design and development",
    challenges: [
      { title: "Another chat is not the answer", description: "Mail in one app, the calendar in another, clients in your head and AI spread across a few more chats. An assistant you have to open, type to and copy from is one more app, not an assistant. The goal was a request in one press, without opening anything." },
      { title: "An AI that acts needs limits", description: "An assistant that only answers is safe. One that sends mail or books meetings in your name can be expensive with a single mistake. It had to do all the work and still let nothing leave without an explicit yes." },
      { title: "iOS does not like apps living in the background", description: "iOS closes background apps, a Dynamic Island card ends after eight hours, and recording from the Island without opening the app takes precise work against Apple's limits. An assistant that disappears exactly when you need it is worth nothing." },
      { title: "Real Hebrew, not a translation", description: "Right to left on every screen, dates and times the way people say them in Israel, and a user who corrects themselves mid-sentence (\"at seven, no, half past seven\"). An assistant that only understands tidy English does not last a day with an Israeli user." },
      { title: "Meeting the App Store's rules", description: "An app that sends data to AI must ask for explicit consent, let people delete their account inside the app, offer a way to report an answer and sell subscriptions through Apple. Any one of these missing is a reason for rejection." },
    ],
    solutions: [
      { title: "Roni lives in the Dynamic Island", description: "A talk button on the Lock Screen, in the Dynamic Island, on the Action Button and in Control Center. Press, say what you need, and the answer arrives right there without opening the app. Roni's face moves with what he is doing (listening, thinking, speaking), and the Apple Watch shows answers, the agenda and reminders." },
      { title: "Everything in your name waits for a yes", description: "Roni reads the mail, sums up what matters and drafts a reply in the user's tone, but the draft is shown whole with Yes, send or Don't allow. The same approval works straight from the Dynamic Island. It is the principle behind all of my [AI-powered functionality](/en/services/web-design/ai-functionality): the AI acts, the person decides." },
      { title: "A brain in the cloud, a thin app", description: "The smart part runs on a cloud server, not on the phone, so Roni keeps working with the iPhone in a pocket. The screens are a web app inside a native shell, and native code is written only where there is no choice: the Dynamic Island, recording, the Keychain, notifications, Sign in with Apple and subscriptions. A change to a screen reaches users without waiting for a new store version." },
      { title: "Memory and clients in one place", description: "\"Where are we with Studio Carmel?\" returns one card from the mail, the calendar, open work and notes. Roni works out which client is meant, remembers what was written and sent, and checks that a mail has not already gone before offering to send it again. That is what [business automation](/en/guides/business-automation-save-hours) should be: fewer things to remember, not another system to maintain." },
      { title: "Built for Apple's review from day one", description: "A consent screen that says who gets what (Anthropic, Groq for transcription, ElevenLabs for the voice) before the first message, deleting the account and all data from inside the app, reporting an answer, a privacy manifest for every target and subscriptions through StoreKit 2. The design went through the process I describe in [UX/UI design with AI](/en/guides/ux-ui-design-with-ai): fast, but tested against a real user." },
    ],
    results: [
      "A complete iPhone app with a Live Activity in the Dynamic Island and on the Lock Screen, widgets and an Apple Watch app, in Hebrew and English",
      "One assistant for mail, calendar, reminders and clients, with an approval before anything goes out",
      "Answers, reminders, timers and payments that arrive straight in the Dynamic Island, without opening the app",
      "A build that passed App Store review, with subscriptions through StoreKit 2",
      "The whole product was built working closely with AI, the method I explain in [what vibe coding is](/en/guides/what-is-vibe-coding)",
    ],
  },
  {
    slug: "roni-stick",
    title: "Roni Stick · A Voice AI Assistant on a Device, and Its Early Sign-up Page",
    category: "Device · landing page",
    overview: "Roni Stick is Roni, my personal assistant, on a thumb-sized device that sits by the computer. Hold the button, talk, and Roni answers aloud. I built the firmware, the in-browser setup wizard and stick.heyroni.app, a landing page with one goal: early sign-up.",
    duration: "Since November 2026, in active development",
    clientName: "My own product",
    role: "Product specification, firmware and the landing page",
    challenges: [
      { title: "An assistant without a big screen", description: "A screen a few centimetres wide has no room for a chat, buttons or typing. Everything had to go through one button, a microphone and a speaker, and still feel like talking to someone." },
      { title: "Setup that does not scare people off", description: "A device that needs software, drivers and a command line to install its firmware loses most people at the first step. Setup had to work from the browser, with nothing to download." },
      { title: "A device that moves between networks", description: "The Stick goes from home to the office to a café. A device that needs its Wi-Fi set again in every new place does not leave the drawer." },
      { title: "A page that explains a device you do not hold yet", description: "It is hard to sell something physical the visitor cannot pick up. The page had to show the Stick, say exactly what is needed to run it, and lead to sign-up with no cookies and no tracking." },
    ],
    solutions: [
      { title: "One button, one voice", description: "Hold the button and talk, and Roni answers aloud. He also speaks first when he should: a morning summary, a reminder on time. The small screen shows only Roni's face, which moves with what he is doing: listening, thinking, speaking." },
      { title: "Firmware in one click from the browser", description: "A browser wizard leads the whole setup in about twenty minutes. The firmware goes onto the device over the cable, in one click and with no software, through Web Serial." },
      { title: "Wi-Fi that sorts itself out", description: "The Stick remembers several networks and switches by itself between the home Wi-Fi and the phone's hotspot. Lost or stolen, one click makes it ring, or wipes it." },
      { title: "A landing page with one goal", description: "stick.heyroni.app is a [landing page](/en/services/web-design/landing-pages) where everything leads to early sign-up: a 3D Stick you can press and rotate, a video of the device in hand, three setup steps, a clear list of what you need, a four-step form, no cookies or tracking, in Hebrew and English, with an accessibility statement." },
    ],
    results: [
      "A working device: hold, talk, and Roni answers aloud",
      "Setup in about twenty minutes from the browser, with no software to download",
      "A bilingual landing page with early sign-up open at stick.heyroni.app",
      "Built working closely with AI, the method I explain in [what vibe coding is](/en/guides/what-is-vibe-coding)",
    ],
  },
  {
    slug: "heyroni-app-website",
    title: "heyroni.app · A Product Website for an AI App",
    category: "Product website",
    overview: "heyroni.app is the product website of HEY RONI, my iPhone app for an AI personal assistant. The site has to explain a new product at a glance, show it working, and lead to the waiting list, in Hebrew and English.",
    duration: "November 2026",
    clientName: "My own product",
    role: "Specification, copy, design and development",
    challenges: [
      { title: "A product nobody has a name for yet", description: "\"A personal assistant in the Dynamic Island\" is a sentence nobody searched for. The site had to say what Roni does in its first line, before the visitor moves on." },
      { title: "Show, do not describe", description: "An app that lives in the Dynamic Island is hard to explain in words. The visitor had to see it working, and if possible try it." },
      { title: "\"How is this different from ChatGPT?\"", description: "It is the first question everyone arrives with. Without a straight answer to it, the waiting-list button does not get pressed." },
    ],
    solutions: [
      { title: "A headline that names the pain", description: "\"Stop jumping between chats. One Roni, who knows you.\" Under it an iPhone with Roni in the Island, and the waiting-list button already on the first screen." },
      { title: "A live demo", description: "\"Tap a card\": the visitor picks weather, calendar, a reminder or a payment, and the Dynamic Island on the page changes as it would on the phone. After it come real screenshots from the app, not mock-ups." },
      { title: "A comparison and a price with no small print", description: "A table of Roni against ChatGPT, Siri and a secretary, the price written plainly with what each plan includes, and an FAQ that answers what visitors actually ask. The design went through the process I describe in [UX/UI design with AI](/en/guides/ux-ui-design-with-ai)." },
    ],
    results: [
      "A bilingual product website, Hebrew and English, with an open waiting list",
      "A Dynamic Island demo you can tap, and real screenshots from the app",
      "The structure of a [landing page](/en/services/web-design/landing-pages): every part leads to the same one action",
    ],
  },
]

/**
 * The project title lives in Supabase in Hebrew only, so the English pages
 * printed a Hebrew <h1> and <title>. Falls back to the stored title, which is
 * already English for the concept projects.
 */
export function translateProjectTitle(slug: string, fallback: string): string {
  return getProjectTranslation(slug)?.title ?? fallback
}

export function getProjectTranslation(slug: string) {
  return projectTranslations.find((p) => p.slug === slug)
}
