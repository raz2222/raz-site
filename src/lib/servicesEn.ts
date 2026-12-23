export type SubServiceEn = {
  slug: string
  hubSlug: "web-design" | "ai-content" | "automation"
  title: string
  tagline: string
  heroVideo: string | null
  explanation: string
  whoFor: string[]
  problem: string
  benefits: string[]
  process: { title: string; text: string }[]
  deliverables: string[]
  useCases: string[]
  faq: { q: string; a: string }[]
  relatedSlugs: string[]
  relatedGuideSlug: string | null
}

export type ServiceHubEn = {
  slug: "web-design" | "ai-content" | "automation"
  title: string
  tagline: string
  heroDescription: string
  ctaLabel: string
}

export const SERVICE_HUBS_EN: ServiceHubEn[] = [
  {
    slug: "ai-content",
    title: "AI Content Creation",
    tagline: "Cinema-grade ads, without a shoot day.",
    heroDescription:
      "Product videos, ads, visuals, and content for social media.\n\nI use AI to make things that used to require a much bigger production, but AI is just the tool. The idea, the concept, the direction, and the editing are what make the difference.",
    ctaLabel: "Start a visual project",
  },
  {
    slug: "web-design",
    title: "Web Design",
    tagline: "A site that looks like your business, not like a template.",
    heroDescription:
      "I design and build websites for businesses and brands, from WordPress and e-commerce to interactive sites and AI-built sites.\n\nI've already built over 200 websites, so to me a good website isn't just good-looking design. It has to be fast, clear, easy to use, and keep working properly after it goes live.",
    ctaLabel: "Start a website project",
  },
  {
    "slug": "automation",
    "title": "Business Automation",
    "tagline": "The work that repeats itself every day, done without you.",
    "heroDescription": "A website chatbot, a WhatsApp bot, internal automations, AI agents and connections between the systems you already have.\n\nI build this for myself first: a lead from my own site is logged by itself, a quote turns into a contract, and the signature opens the payment details for the client. The same thinking, fitted to your business.",
    "ctaLabel": "Start an automation project"
  },
]

export const SUB_SERVICES_EN: SubServiceEn[] = [
  // ---------- AI Content ----------
  {
    slug: "ai-ugc",
    hubSlug: "ai-content",
    title: "AI UGC Video",
    tagline: "Your hook-testing layer. Twenty openers a month, not twenty shoot days.",
    heroVideo: "/videos/no-address.mp4",
    explanation:
      "UGC is the format that looks like a real customer shot it on a phone, and that is exactly why it converts. AI production is not here to replace your creators. It is the layer that finds out which hooks work at all, before you spend a real creator on a concept that has not proved itself yet.",
    whoFor: [
      "Brands already working with creators where the bottleneck is hook volume",
      "Brands who want to test directions before commissioning a creator",
      "Businesses needing UGC volume a single creator cannot supply",
    ],
    problem:
      "This is how performance teams actually work now: an AI avatar as the testing layer, a human creator for the concepts that proved out. The reason is simple. A live campaign consumes twenty hooks a month, and you cannot book a creator twenty times. What runs short is not budget, it is the number of ideas that got tested.",
    benefits: [
      "Twenty hook variants for one product, out of one production",
      "Test a direction before spending on a human creator",
      "A-roll and B-roll from the same production, faceless format included",
    ],
    process: [
      { title: "Script and hooks", text: "The openers to test, drawn from the angles the product can sell on." },
      { title: "Production", text: "A-roll, B-roll and product close-ups, with the product consistent in every frame." },
      { title: "Versions", text: "The same ad body with different openers, to run in parallel." },
      { title: "Delivery", text: "Hebrew subtitles, formats per platform, ready to upload." },
    ],
    deliverables: [
      "A set of UGC videos with several hook variants",
      "A faceless version of the same product where it fits",
      "Hebrew subtitles and per-platform formats",
    ],
    useCases: [
      "Testing hooks before commissioning a human creator",
      "A brand needing standing UGC volume for feed and campaign",
      "A product launch where the selling angle is not settled yet",
    ],
    faq: [
      { q: "Does this replace a human UGC creator?", a: "No, and that is not the claim. This is how performance teams work in 2026: AI as the hook-testing layer, a human creator for the concept that has proved it converts. The reason is volume. Twenty hooks a month is not something you book a creator for twenty times." },
      { q: "What is a hook and why so many versions?", a: "The hook is the first three to five seconds, and it decides whether anyone stays. The same ad body with five different openers is five different ads as far as results go, which is why it is the unit that gets tested." },
      { q: "What is faceless UGC?", a: "A format with no person on camera at all: hands, product close-ups, screen recording, voiceover and captions. It is the easiest format to produce at volume, and it works especially well for products that show themselves." },
      { q: "Will the Hebrew sound right?", a: "This is the point self-serve tools give themselves away on. A faceless format with voiceover and captions sidesteps it entirely, and in a speaking format it is a decision made up front rather than discovered at the end." },
      { q: "Can we use this in paid media?", a: "The usage included by default is organic. Paid media is a separate rights package agreed in advance, and with UGC that is usually exactly what is wanted, so it is worth saying at the start." },
      { q: "How many versions a month do we need?", a: "It follows the media budget. A brand spending ten to fifty thousand a month needs roughly four to eight new units a week to keep ads out of fatigue." },
    ],
    relatedSlugs: ["ai-ads", "virtual-influencers"],
    relatedGuideSlug: "ai-ugc-content-that-converts",
  },
  {
    slug: "virtual-influencers",
    hubSlug: "ai-content",
    title: "Virtual Influencers and AI Models",
    tagline: "One character who stays the same character, in every post and every campaign.",
    heroVideo: "/videos/second-skin.mp4",
    explanation:
      "A virtual influencer is not one good-looking shot. It is a character who has to look the same in six months, in different light, in different clothes and from a different angle. Otherwise it is not a character, it is a series of people who resemble each other. Character consistency is the whole job here, and it is exactly where self-serve tools break.",
    whoFor: [
      "Brands who want a constant face without signing an influencer",
      "Brands who may not, or do not want to, show real customers",
      "Fashion and beauty brands needing a model for every collection",
    ],
    problem:
      "A human influencer costs again for every campaign, arrives with their own schedule, and takes the audience with them when the deal ends. A model for every collection is another shoot day. A character the brand owns solves both, but only if it genuinely stays the same character.",
    benefits: [
      "A constant face the brand owns, with no contract to renew",
      "The same character in every post, campaign and season",
      "New content without booking a shoot or waiting on anyone's availability",
    ],
    process: [
      { title: "Building the character", text: "Who she is, how she looks, and what defines her so she can be reproduced." },
      { title: "Reference kit", text: "The set of references every future production leans on. This is what makes her consistent." },
      { title: "Production", text: "Video and stills with the character, in the settings and clothes the campaign needs." },
      { title: "Ongoing cycle", text: "New content with the same character, at the rate the brand consumes." },
    ],
    deliverables: [
      "A defined character with a reference kit for reproduction",
      "Video and stills featuring the character",
      "An ongoing content cycle in the same character",
    ],
    useCases: [
      "A brand wanting a constant face without an influencer",
      "A model for a new collection",
      "Standing feed content with a recognisable character",
    ],
    faq: [
      { q: "How is this different from just generating a character with AI?", a: "A single character is easy to produce. A character that looks the same in six months, in different light and from a different angle, is a matter of a reference kit and direction. That is the difference between a brand asset and a collection of similar faces." },
      { q: "Does it actually sell?", a: "Honestly: the press coverage in Israel outruns the results. AI characters generate excellent attention, and brands have found it hard to translate that into loyalty over time. It works best as a consistent face for a brand, not as a substitute for the trust a real person builds." },
      { q: "Do we have to disclose that the character is not real?", a: "Yes, and it is also better that way. Platforms require AI-generated content to be labelled, and an audience that works it out for itself reacts far worse than one that knew up front." },
      { q: "Can the character be combined with our real product?", a: "Yes, and it is usually the strongest use: the character holds, wears or uses the product, with both the character and the product staying consistent across every frame." },
      { q: "Do we own the character?", a: "The character and the kit built for her are a brand asset. Usage terms are set in the agreement, as with any work: organic use is included, and paid media is a separate rights package." },
      { q: "Can she speak?", a: "She can, and Hebrew is the real test here. Hebrew lip-sync is the part that gives it away most, which is why some brands choose subtitles over speech." },
    ],
    relatedSlugs: ["ai-ugc", "beauty-brands"],
    relatedGuideSlug: "ai-ugc-content-that-converts",
  },
  {
    slug: "ecommerce-brands",
    hubSlug: "ai-content",
    title: "AI Video for Ecommerce Brands",
    tagline: "New creative at the rate the campaign burns it, without a shoot day per version.",
    heroVideo: "/videos/raz-showreel-4.mp4",
    explanation:
      "An ecommerce brand does not need a video. It needs a stream of them: an ad that works wears out in two to three weeks, and a catalogue that refreshes brings in new products every month. AI production makes both from one visual language, without booking a shoot for each.",
    whoFor: [
      "D2C brands running a standing media budget",
      "Stores with a catalogue that refreshes monthly",
      "Brands whose bottleneck is creative rather than budget",
    ],
    problem:
      "A brand spending tens of thousands a month on media needs four to eight new creative units a week for delivery to keep working. A shoot day cannot fill that, which is why campaigns get stuck on the same two ads until they stop performing.",
    benefits: [
      "A standing stream of creative instead of a one-off production",
      "Every new product gets assets without a shoot cycle",
      "One visual language across dozens of versions",
    ],
    process: [
      { title: "Catalogue mapping", text: "Which products enter the cycle, and the rate the campaign consumes." },
      { title: "Visual language", text: "One frame every version leans on, so the feed reads as one brand." },
      { title: "Production in cycles", text: "A batch per cycle, rather than a single production that dates." },
      { title: "Versions and testing", text: "Different hooks and formats for the same product, to run against the audience." },
    ],
    deliverables: [
      "Creative batches on an agreed cycle",
      "Video and stills for every product in the catalogue",
      "Feed, story and vertical versions",
    ],
    useCases: [
      "A brand with a catalogue that refreshes monthly",
      "A paid campaign that wears out every three weeks",
      "Launching a collection or a new product line",
    ],
    faq: [
      { q: "How many creatives a month do we need?", a: "It follows the budget. A brand spending ten to fifty thousand a month needs roughly four to eight new units a week to keep ads out of fatigue." },
      { q: "Do we have to send physical products?", a: "No. Good product photography is enough as a starting point for all the assets." },
      { q: "How do you keep the product right in every version?", a: "Holding the product consistent across frames is the part that takes direction, not a tool. That is the difference between a batch you can run and clips that each look like a different brand." },
      { q: "Can we work on a standing monthly cycle?", a: "Yes, and it is the shape that fits most ecommerce brands: a regular cycle instead of a one-off production that dates." },
      { q: "What happens with a new product?", a: "It joins the next cycle and gets assets in the same visual language, without starting a new process from scratch." },
    ],
    relatedSlugs: ["ai-ads", "product-videos"],
    relatedGuideSlug: "ai-video-cost-guide",
  },
  {
    slug: "importers",
    hubSlug: "ai-content",
    title: "AI Video for Importers and Distributors",
    tagline: "A whole catalogue gets assets, without a shoot day per item.",
    heroVideo: "/videos/raz-showreel-5.mp4",
    explanation:
      "An importer holds hundreds of products and has no in-house studio. The familiar result is a catalogue where some items have a manufacturer's photo and the rest have nothing. AI production makes assets for the whole catalogue from material that already exists, at a rate you can actually keep up with.",
    whoFor: [
      "Importers and distributors with catalogues of hundreds of items",
      "Companies selling through resellers who need consistent material",
      "Businesses relying on manufacturer photography who want their own",
    ],
    problem:
      "Photographing hundreds of products is a project that gets postponed every year, so most of the catalogue stays bare. When a reseller or retailer asks for material, they get whatever the manufacturer sent, which looks like everyone else's.",
    benefits: [
      "Assets across the whole catalogue, not just the hero items",
      "Consistent material to send resellers and retailers",
      "A new item gets material the day it lands",
    ],
    process: [
      { title: "Catalogue review", text: "Which items, what material already exists, and what is missing." },
      { title: "One template", text: "A single visual frame so the catalogue reads as a series." },
      { title: "Batch production", text: "Working by product group rather than item by item." },
      { title: "Delivery", text: "Files organised by SKU, ready for the site and for resellers." },
    ],
    deliverables: [
      "Video and stills for catalogue items",
      "A consistent asset kit for resellers",
      "Files organised by SKU",
    ],
    useCases: [
      "A catalogue of hundreds of items with no material",
      "A kit to send resellers and retailers",
      "A new product line arriving",
    ],
    faq: [
      { q: "How many items can you cover?", a: "The work is done in batches rather than item by item, which is exactly why a large catalogue is where this pays. The scope follows the catalogue itself." },
      { q: "Do we need to send the products?", a: "No. Existing photographs, including ones received from the manufacturer, are enough as a starting point." },
      { q: "What about products that look very similar?", a: "The single template is the advantage here: variants of the same product come out as a series rather than as items produced separately." },
      { q: "Can we get the material organised by SKU?", a: "Yes. Delivery is organised by SKU so it can go straight onto the site or out to resellers without sorting work." },
      { q: "Does this replace catalogue photography?", a: "For simple stills on white, catalogue photography in Israel is cheap and effective, and worth using. The advantage here is motion and versions, which catalogue photography does not provide." },
    ],
    relatedSlugs: ["product-videos", "ecommerce-brands"],
    relatedGuideSlug: "ai-product-photos-without-a-studio",
  },
  {
    slug: "chains",
    hubSlug: "ai-content",
    title: "AI Video for Chains",
    tagline: "Content for every branch, out of one production.",
    heroVideo: "/videos/raz-showreel-2.mp4",
    explanation:
      "A chain faces a problem a single business does not: one brand has to show up in ten places without each branch inventing its own language. One production makes the base, and versions come out of it for every branch, with the local name, address and offer, in the same visual language.",
    whoFor: [
      "Retail, food, fitness and clinic chains with several branches",
      "Franchises where each branch advertises for itself",
      "Chains who want a national offer to go live everywhere on the same day",
    ],
    problem:
      "When each branch makes its own content, the brand looks different everywhere and quality depends on who runs that branch. When head office makes everything, it jams: one production for ten branches is ten coordinations.",
    benefits: [
      "One language across every branch instead of ten versions of the brand",
      "A national offer that goes live in every branch on the same day",
      "A new branch gets a kit the day it opens",
    ],
    process: [
      { title: "Brand base", text: "The central production every version is derived from." },
      { title: "Branch layer", text: "Name, address and local offer, without touching the visual language." },
      { title: "Batch for all branches", text: "Producing every version in parallel rather than branch by branch." },
      { title: "Delivery to head office", text: "A kit organised by branch, ready to distribute." },
    ],
    deliverables: [
      "A central production serving the whole chain",
      "A version per branch with the local details",
      "A kit organised by branch for head office to distribute",
    ],
    useCases: [
      "A national offer that has to run in every branch",
      "Opening a new branch",
      "A chain that wants to stop each branch improvising",
    ],
    faq: [
      { q: "How many branches does this suit?", a: "From a few upward. A single business does not need this versioning layer, and a chain of ten is exactly where one production saves ten." },
      { q: "Can each branch ask for changes?", a: "The local layer, name, address and offer, is built to change. The visual language is not, and that is precisely what keeps the brand consistent." },
      { q: "Who distributes the material to branches?", a: "Delivery is a kit organised by branch, so head office can distribute without any cutting work." },
      { q: "Can we work on a monthly cycle?", a: "Yes, and it is the common shape for chains: a standing cycle covering that month's offer across every branch." },
      { q: "Do you have to film in the branches?", a: "Not necessarily. The base can be built in AI production, and existing footage can be worked in where you want it." },
    ],
    relatedSlugs: ["ai-ads", "social-content"],
    relatedGuideSlug: "ai-campaign-end-to-end",
  },
  {
    slug: "real-estate",
    hubSlug: "ai-content",
    title: "AI Video for Property Developers",
    tagline: "Marketing a project that is not built yet, across the whole selling period.",
    heroVideo: "/videos/raz-showreel.mp4",
    explanation:
      "A property project is marketed for eighteen to twenty-four months, and the visual material is very nearly all there is to sell with, because the apartment does not exist yet. AI production makes that material and lets it be refreshed across the campaign, instead of one render round at the start.",
    whoFor: [
      "Developers and property companies marketing a project over time",
      "Companies running several projects in parallel",
      "Property marketing agencies who need fresh material through the campaign",
    ],
    problem:
      "The render round happens once at the start of marketing and then ends, but the campaign runs another eighteen months. What actually happens is that the same three renders are shown until the last unit sells, long after the audience has seen them.",
    benefits: [
      "Fresh material across the whole selling period, not only at the start",
      "Versions by audience: families, investors, downsizers",
      "A new project starts in the same language rather than from zero",
    ],
    process: [
      { title: "Project material", text: "Plans, existing renders and the surroundings as a starting point." },
      { title: "Visual language", text: "The atmosphere the project sells on, consistent across every asset." },
      { title: "Production", text: "Video and stills for the marketing stage the project is actually in." },
      { title: "Refresh through the campaign", text: "Further cycles instead of one round that ends." },
    ],
    deliverables: [
      "Marketing films for the project, for the site and the campaign",
      "Versions by target audience",
      "Refreshed material across the selling period",
    ],
    useCases: [
      "Launching a new project",
      "Mid-campaign, when the material has worn out",
      "Addressing investors alongside families",
    ],
    faq: [
      { q: "Does this replace architectural renders?", a: "No. An architectural render accurate to the plans is different work, and it is the foundation. What gets built here is the marketing layer above it: atmosphere, motion and versions, which a render round does not provide." },
      { q: "What do you need to start?", a: "Plans, existing renders if there are any, and material about the surroundings. A project at an early stage works with less than that." },
      { q: "Can we get versions for different audiences?", a: "Yes, and it is one of the main advantages: the same project presented differently to families, investors and downsizers, from one production." },
      { q: "What happens when something in the project changes?", a: "Updating a scene or a detail does not require a new production from scratch, which is very hard in a normal render round." },
      { q: "Can you work on several projects at once?", a: "Yes. A company with several projects is exactly where one language spanning all of them saves the most." },
    ],
    relatedSlugs: ["ai-ads", "brand-films"],
    relatedGuideSlug: "ai-campaign-end-to-end",
  },
  {
    slug: "beauty-brands",
    hubSlug: "ai-content",
    title: "AI Video for Beauty and Skincare Brands",
    tagline: "The category that burns the most creative, without exposing a single customer.",
    heroVideo: "/videos/raz-showreel-7.mp4",
    explanation:
      "Beauty and skincare runs the highest creative volume in media, and is at the same time the category most restricted in what it may show. AI production answers both in one move: it makes many versions, and it needs no real person in front of a camera.",
    whoFor: [
      "Skincare, cosmetics and pharmacy brands",
      "Brands who want a visual result without exposing real customers",
      "Brands in a category that wears out unusually fast",
    ],
    problem:
      "Beauty brands need a larger creative stream than average, and at the same time may not use a customer's face or show a claim they cannot prove. That combination makes every additional version expensive and slow.",
    benefits: [
      "High creative volume without shoot cycles",
      "Visuals without exposing real customers",
      "One visual language across a whole product line",
    ],
    process: [
      { title: "The product line", text: "What enters the cycle, and how fast the category burns." },
      { title: "Visual language", text: "One frame for the whole line, so the feed reads as a brand." },
      { title: "Production", text: "Product, texture and atmosphere, with no real person on camera." },
      { title: "Versions", text: "Hooks and formats to test, at the rate the campaign demands." },
    ],
    deliverables: [
      "Creative batches on an agreed cycle",
      "Material for every product in the line",
      "Feed, story and vertical versions",
    ],
    useCases: [
      "Launching a product line",
      "A paid campaign in a category that wears out fast",
      "Standing feed content for a beauty brand",
    ],
    faq: [
      { q: "Can you show a treatment result?", a: "You can show product, texture and atmosphere. Showing a result you cannot substantiate is a regulatory and advertising problem whether it was generated with AI or filmed. That is a line worth keeping." },
      { q: "Why not use real customers?", a: "You can, but it needs consent, coordination and a shoot cycle per version. In a category that burns creative quickly, that is what prevents volume." },
      { q: "Why this category in particular?", a: "Beauty and skincare runs more versions than any other category in media, so the gap between what the campaign consumes and what traditional production supplies is the widest here." },
      { q: "Can we work on a monthly cycle?", a: "Yes, and it suits here more than anywhere: a standing cycle rather than a single production." },
      { q: "Do we need to send products?", a: "No. Good product photography is enough as a starting point." },
    ],
    relatedSlugs: ["ai-ugc", "virtual-influencers"],
    relatedGuideSlug: "ai-ugc-content-that-converts",
  },
  {
    slug: "ai-ads",
    hubSlug: "ai-content",
    title: "AI Ads",
    tagline: "A finished ad, from concept to a file ready to run, with no set and no crew.",
    heroVideo: "/videos/ai-campaign-ad.mp4",
    explanation:
      "An AI ad is not a clip that falls out of a generator. It is concept, script, direction and production, where AI replaces the shoot day and not the thinking. The result is an ad you can actually run: in several versions, in whatever format each platform wants.",
    whoFor: [
      "Brands running paid campaigns who need fresh creative every few weeks",
      "Businesses who want production-grade advertising without a set, crew or casting",
      "Brands who want to test several directions before committing media budget",
    ],
    problem:
      "Traditional ad production needs a set, a crew and casting, and every extra variation is another shoot day. In a live campaign the ad wears out within two to three weeks, so the variations are exactly what runs short, and exactly what costs most to produce.",
    benefits: [
      "A complete ad with no set, no crew and no casting",
      "Several versions of one idea, to run and test in the campaign",
      "Feed, story and vertical cuts out of the same production",
    ],
    process: [
      { title: "Concept", text: "What the ad says and to whom, before a single frame is produced." },
      { title: "Script and storyboard", text: "Seeing the idea as a sequence of shots rather than a description." },
      { title: "Production", text: "Building the shots, holding the product and the character consistent across all of them." },
      { title: "Edit and versions", text: "Colour, pacing, sound, and the formats the campaign needs." },
    ],
    deliverables: [
      "A finished ad in the format the platform requires",
      "Further versions of the same concept to test in the campaign",
      "Feed, story and vertical cuts from the same production",
    ],
    useCases: [
      "A product launch or a seasonal campaign",
      "A paid campaign that needs new creative every few weeks",
      "Testing several directions before spending on media",
    ],
    faq: [
      { q: "How is an AI ad different from what a generator produces?", a: "A generator gives you a shot. An ad is a sequence with a concept, pacing and a call to action, holding the product and character consistent across every shot. That is precisely the part self-serve tools do not do." },
      { q: "How many versions can come out of one concept?", a: "That is the main advantage: once the concept and the production exist, each additional version costs far less than the first. The number follows what the campaign needs to test." },
      { q: "How long does it take?", a: "It depends on complexity and the number of versions. The full stage-by-stage timeline is in the guide on producing an AI ad." },
      { q: "Do you need the physical product?", a: "No. Good photographs of the product are enough as a starting point." },
      { q: "Will the ad pass Meta's review?", a: "Formats and lengths are built to the platform's requirements. Content that breaks advertising policy gets rejected whether it was generated with AI or shot on camera." },
      { q: "Can the ad run as paid media?", a: "The usage included by default is organic: your own channels and your own site. Paid media is a separate rights package, agreed in advance." },
    ],
    relatedSlugs: ["product-videos", "campaign-visuals"],
    relatedGuideSlug: "ai-commercial-production-timeline",
  },
  {
    slug: "brand-films",
    hubSlug: "ai-content",
    title: "AI Brand Films",
    tagline: "The film that explains who you are, without shoot days or a production crew.",
    heroVideo: "/videos/raz-showreel-7.mp4",
    explanation:
      "A brand film is the one that sits on your homepage, gets sent to a client before a meeting and plays at a conference. Producing it traditionally means shoot days, locations and a crew. With AI you can reach the same job from material you already have, on a completely different timeline.",
    whoFor: [
      "Businesses who need a brand film for the homepage and for sales meetings",
      "Companies whose existing film no longer describes what they actually do",
      "Brands who want a long version for the site and short cuts for social",
    ],
    problem:
      "A brand film is usually the most expensive thing a business produces, which is why it gets made once and then dates. A company that has changed its product, its audience or its positioning is left with a film that is no longer accurate, because a new production starts from zero.",
    benefits: [
      "A full brand film with no shoot days and no locations",
      "Update a version when something in the business changes, without going back to zero",
      "A long version for the site and short cuts for social from one production",
    ],
    process: [
      { title: "What the film has to say", text: "Who you are, who you are talking to, and the line that should stay with them." },
      { title: "Script and storyboard", text: "The structure as a sequence of shots, before anything is produced." },
      { title: "Production", text: "Building the shots, with one visual language across the whole film." },
      { title: "Edit and voice", text: "Pacing, music, voiceover or subtitles, and the versions out." },
    ],
    deliverables: [
      "A finished brand film for the site and for meetings",
      "Short cuts for social from the same production",
      "A source file for future updates",
    ],
    useCases: [
      "The film on the site's homepage",
      "A deck or a sales meeting with a client",
      "A conference, a trade show or a careers page",
    ],
    faq: [
      { q: "How is a brand film different from an ad?", a: "An ad sells one product to one audience and runs in a campaign. A brand film explains who the company is and what it does, and serves for years: on the site, in meetings and at conferences." },
      { q: "Do you have to film the team or the office?", a: "Not necessarily. The film can be built entirely from existing material and AI production. If you have footage you want to include, it can be worked in." },
      { q: "How long does it take?", a: "Less than a traditional production, which has to coordinate shoot days and locations. The actual time depends on the length and the number of versions." },
      { q: "What is the right length for a brand film?", a: "For a homepage, usually between thirty and ninety seconds. For meetings and conferences a longer version works, and the same production also yields short cuts for social." },
      { q: "Can the film be updated in a year?", a: "Yes, and that is one of the main reasons to make it this way. Updating a scene or a message does not require a new production from scratch the way filming does." },
      { q: "Will it look like an AI video?", a: "The aim is the opposite. Direction, a consistent visual language and the edit are what separate a film that looks produced from a clip you can spot." },
    ],
    relatedSlugs: ["real-estate", "creative-direction"],
    relatedGuideSlug: "ai-videos-for-business",
  },
  {
    slug: "product-videos",
    hubSlug: "ai-content",
    title: "Product Videos",
    tagline: "Product footage in motion, from every angle, studio quality, without a studio shoot.",
    heroVideo: "/videos/raz-showreel-5.mp4",
    explanation:
      "A complete product video (angles, motion, detail) produced with AI from your existing product photos. The result can look like a professional production, without booking a studio shoot.",
    whoFor: [
      "Brands who want to show a product in motion, not just a static photo",
      "Online stores that want video content for product pages",
      "Businesses with an existing product photo archive who want to turn it into video",
    ],
    problem:
      "Professional studio product photography is expensive and takes time to schedule. AI production gets a similar-quality result from photos you already have, at a fraction of the cost and time.",
    benefits: [
      "Quality video content without a shoot day",
      "Multiple angles and versions from the same product",
      "Significantly lower cost and turnaround than traditional production",
    ],
    process: [
      { title: "Base Images", text: "Quality product photos as the starting point." },
      { title: "Motion Concept", text: "Which angles and movements show the product best." },
      { title: "Production", text: "Generating the actual video with AI tools." },
      { title: "Editing", text: "Color, pacing, and sound for the final result." },
    ],
    deliverables: [
      "A finished product video, in the right format for the platform",
      "Multiple angles/versions if needed",
      "Full professional editing",
    ],
    useCases: ["A product page in an online store", "A short ad for social media", "Content for a new product launch"],
    faq: [
      { q: "Do you need the physical product?", a: "No: quality photos of the product are enough as a starting point." },
      { q: "How long does it take?", a: "Usually a few days, depending on complexity and number of versions." },
      { q: "How many product photos do you need as a base?", a: "One quality, clear photo is enough to start; more photos give more flexibility with angles." },
      { q: "Can you show the product in use?", a: "Yes, we can build usage scenes, not just an animated static shot." },
      { q: "Will the result look like a real production?", a: "That's exactly the goal, not a recognizable AI clip, a studio-grade product video." },
      { q: "Can you also produce short clips for social?", a: "Yes, the same production can also output a feed or story version." },
    ],
    relatedSlugs: ["ai-ads", "ai-photography"],
    relatedGuideSlug: null,
  },
  {
    slug: "campaign-visuals",
    hubSlug: "ai-content",
    title: "Campaign Visuals",
    tagline: "Multiple visual variations for a campaign, without coordinating a new shoot for each one.",
    heroVideo: "/videos/raz-showreel-2.mp4",
    explanation:
      "Building a consistent visual set for a full campaign: images and short videos that share one visual language, adapted for multiple platforms and formats.",
    whoFor: [
      "Brands running a multi-platform ad campaign",
      "Businesses who want to test several message directions before committing to a full production",
      "Marketing teams that need visual assets at a fast pace",
    ],
    problem:
      "Traditional campaign production needs a separate shoot day for every variation. AI lets you produce a whole set of consistent visuals in parallel, at a significantly lower cost.",
    benefits: [
      "One consistent visual language across the whole campaign",
      "Multiple variations for A/B testing",
      "Fast adaptation to different formats (story, feed, ad)",
    ],
    process: [
      { title: "Campaign Brief", text: "Message, audience, and target platforms." },
      { title: "Visual Direction", text: "Building one consistent language for the whole campaign." },
      { title: "Producing the Set", text: "Creating every required asset in parallel." },
      { title: "Platform Adaptation", text: "Cropping and editing for every required format." },
    ],
    deliverables: ["A consistent set of visual assets", "Versions adapted for each platform", "Files ready to publish"],
    useCases: ["A multi-platform product launch campaign", "A seasonal campaign with several message variations", "A/B testing between creative directions"],
    faq: [
      { q: "How many variations can you produce?", a: "AI allows producing a meaningful number of versions quickly, set by the specific campaign's needs." },
      { q: "Does this work for a brand with an existing visual language?", a: "Yes, the existing direction is used as the base for the new language, not a blank slate." },
      { q: "What formats do I get at the end?", a: "Whatever's needed: feed, stories, banners, different length versions for each platform." },
      { q: "Do I need a ready brief in advance?", a: "It helps, but it's not required. We can also start from a general direction and build from there." },
      { q: "Can I A/B test between versions?", a: "Yes, that's exactly one of the advantages: produce several versions and see what actually works." },
      { q: "How long does a full campaign take?", a: "Depends on scope, but usually significantly faster than an equivalent traditional production." },
      { q: "Who decides on the creative direction?", a: "We work on it together: I bring professional direction, you know the brand best." },
    ],
    relatedSlugs: ["ai-ads", "ecommerce-brands"],
    relatedGuideSlug: "how-many-campaign-variations",
  },
  {
    slug: "social-content",
    hubSlug: "ai-content",
    title: "Social Content",
    tagline: "An ongoing content pipeline, not a one-off project.",
    heroVideo: "/videos/raz-showreel-4.mp4",
    explanation:
      "Ongoing visual content production for social media (short videos, creatives, and UGC-style content) at a pace that matches real publishing needs, not traditional video-production pace.",
    whoFor: [
      "Businesses that need a steady stream of social content at a fast pace",
      "Brands who want a mix of polished ad content and more natural content",
      "Marketing teams who want to reduce production load without sacrificing quality",
    ],
    problem:
      "Consistent social posting needs a volume of content traditional production can't supply at the required pace. AI keeps the publishing rate high without hurting quality.",
    benefits: ["A higher publishing rate", "A mix of content styles (ad-like, UGC, editorial)", "Significantly lower cost relative to content volume"],
    process: [
      { title: "Content Planning", text: "Building a monthly content calendar around publishing needs." },
      { title: "Production", text: "Creating the content with dedicated AI tools." },
      { title: "Editing", text: "Adapting to each platform's format and style." },
      { title: "Delivery", text: "Files ready to publish at the agreed pace." },
    ],
    deliverables: ["An ongoing monthly content package", "A mix of formats (story, reel, feed)", "Visual consistency across all content"],
    useCases: ["A fixed monthly content package for a business", "UGC-style content to build trust", "Seasonal or event-based content"],
    faq: [
      { q: "Are there monthly content packages?", a: "Yes, a fixed monthly volume can be agreed on: more efficient than one-off projects." },
      { q: "How much content can you produce per month?", a: "Depends on the agreed scope, but AI allows a significantly higher publishing pace than traditional production." },
      { q: "Do I need to plan a campaign in advance?", a: "It helps to plan a general direction, but we can also work at an ongoing pace based on what's happening in the business." },
      { q: "Can you do UGC-style content?", a: "Yes, that's one of the most common formats: content that feels authentic, not like an ad." },
      { q: "Who writes the captions and copy?", a: "Either: whatever works best for you." },
      { q: "Is the content adapted to each platform?", a: "Yes, formatted and cropped for the specific platform: TikTok, Instagram, and so on." },
    ],
    relatedSlugs: ["ai-ugc", "chains"],
    relatedGuideSlug: null,
  },
  {
    slug: "ai-photography",
    hubSlug: "ai-content",
    title: "AI Photography",
    tagline: "Professional product and brand photography without a studio shoot.",
    heroVideo: "/videos/raz-showreel.mp4",
    explanation:
      "Creating professional-grade product and brand images with AI (changing backgrounds, virtual lighting, extra angles) from photos you already have, without booking a re-shoot.",
    whoFor: [
      "Businesses that need product photos in several backgrounds or contexts",
      "Brands who want to refresh existing photos without a new shoot",
      "Stores that need consistent images across a full catalog",
    ],
    problem:
      "A studio shoot for every background or context variation is expensive and slow. AI generates multiple variations from one quality base photo.",
    benefits: ["Many variations from a single base photo", "Significantly lower cost than a re-shoot", "Visual consistency across a full catalog"],
    process: [
      { title: "Base Images", text: "Choosing quality product photos as the starting point." },
      { title: "Defining Variations", text: "Which backgrounds, angles, and contexts are needed." },
      { title: "Production", text: "Generating the actual images." },
      { title: "Quality Control", text: "Making sure every image is consistent and clean." },
    ],
    deliverables: ["A finished set of product images", "Background/angle variations as needed", "High-quality files ready to use"],
    useCases: ["Refreshing an existing product catalog", "Images for a seasonal campaign", "Brand images for the site and social"],
    faq: [
      { q: "Can you change the background on an existing photo?", a: "Yes, that's one of the most common uses: same product, new background." },
      { q: "Do you need a professional photo as the base?", a: "A clear, quality photo improves the result significantly, but it doesn't need to be a full studio production." },
      { q: "How many images can you produce from one base photo?", a: "As many as needed: each variation (background, angle, lighting) is a separate production from the same source photo, no re-shoot required." },
      { q: "Will the images look artificial?", a: "Not if it's done right. The combination of a quality base photo and precise post-production is what determines whether the result looks real." },
      { q: "Can I use the images in paid ads?", a: "Yes, the images are yours to use freely across any channel: ads, social, your site." },
      { q: "How long does it take to produce a set of images?", a: "Usually a few days from receiving the base material, depending on the number of variations." },
      { q: "Can you combine several products in one image?", a: "Yes, we can build a scene with several items in the same piece." },
      { q: "What if the result isn't right?", a: "There's a revision round built into the process: the goal is you get an image you actually want to use." },
    ],
    relatedSlugs: ["product-videos", "importers"],
    relatedGuideSlug: "ai-product-photos-without-a-studio",
  },
  {
    slug: "creative-direction",
    hubSlug: "ai-content",
    title: "Creative Direction",
    tagline: "The direction that turns an AI experiment into content that looks like a real campaign.",
    heroVideo: "/videos/raz-showreel-7.mp4",
    explanation:
      "Creative direction is the layer above the tools: decisions about tone, pacing, visual consistency, and story. It's what determines whether the final content looks polished or like an AI experiment.",
    whoFor: [
      "Brands who want AI content that feels like a real production, not an experiment",
      "Businesses with several content assets that need one consistent voice",
      "Projects that need design decisions beyond the technical production",
    ],
    problem:
      "AI tools produce content: but without creative direction, the result feels disconnected and inconsistent. Direction is what ties individual scenes into one complete experience.",
    benefits: ["Consistent tone and feel across all content", "Visual decisions based on experience, not guesswork", "A result that feels like a real production"],
    process: [
      { title: "Defining Tone", text: "What feeling the content needs to carry." },
      { title: "Building a Visual World", text: "Color, lighting, pace: the language that repeats across every asset." },
      { title: "Guiding Production", text: "Real-time decisions on every scene." },
      { title: "Final Edit", text: "Making sure the final result is true to the direction that was set." },
    ],
    deliverables: ["A defined creative direction, documented", "Guidance through every production stage", "A consistent result across all content assets"],
    useCases: ["A campaign with several content assets that need one voice", "A new brand that needs to define its AI visual identity", "A complex project with several media types"],
    faq: [
      { q: "Is this a separate service from the content production itself?", a: "Usually it's an integral part of every project, not a separate add-on: it's the layer that makes sure the result is good." },
      { q: "What does creative direction actually mean in practice?", a: "Decisions about tone, pace, color, motion, and consistency between scenes: the layer that turns a collection of clips into one video with an identity." },
      { q: "When do I need this?", a: "In any project with more than one scene, or when it matters that the content matches the brand's language." },
      { q: "Can I hire just direction on content that already exists?", a: "Usually we work on a project from the start, but it's worth discussing a specific case." },
    ],
    relatedSlugs: ["brand-films", "concept-development"],
    relatedGuideSlug: null,
  },
  {
    slug: "concept-development",
    hubSlug: "ai-content",
    title: "Concept Development",
    tagline: "Before producing anything, nailing down the idea that will actually work.",
    heroVideo: "/videos/raz-showreel-2.mp4",
    explanation:
      "Concept development is the creative definition stage, turning a general idea (\"a video for the business\") into a concrete message, story, and short script before touching any production tool. This stage determines whether the final content will work.",
    whoFor: [
      "Businesses with a general idea that needs to become a defined concept",
      "Brands who want to test several concept directions before production",
      "Projects that need creative thinking before technical execution",
    ],
    problem:
      "Jumping straight from a general idea to production leads to weak content. Early concept development avoids wasting production on an idea that wasn't clear enough.",
    benefits: ["Clarity before investing in production", "The ability to test several directions quickly", "A final result with a clear story, not just nice pictures"],
    process: [
      { title: "Open Brief", text: "What the business wants to communicate, to whom, and why." },
      { title: "Concept Directions", text: "Building 2-3 different concept directions." },
      { title: "Selection & Refinement", text: "Choosing the strongest direction and developing it into a short script." },
      { title: "Handoff to Production", text: "A smooth transition from the idea stage to execution." },
    ],
    deliverables: ["A concept document or short script", "A defined visual direction", "A clear base for actual production"],
    useCases: ["An initial video idea that needs to become something clear", "Testing several campaign directions before choosing", "A standalone concept project to demonstrate capability"],
    faq: [
      { q: "Is this a separate paid stage?", a: "Usually it's part of a project's overall process, not a separate service: unless it's concept consulting only." },
      { q: "Can I get a concept without production afterward?", a: "Yes, you can hire just the concept-development stage if that's what you need." },
      { q: "What do I get at the end of the concept stage?", a: "A short concept document: direction, message, script, or an initial sketch: something you can move forward from." },
      { q: "How long does concept development take?", a: "Usually a few days, depending on the project's complexity." },
      { q: "What if I'm not sure what I want?", a: "That's exactly the right place to start: you don't need a finished idea, a general direction is enough." },
      { q: "Can you develop a few directions to choose from?", a: "Yes, more than one direction can be presented before moving forward." },
    ],
    relatedSlugs: ["ai-ads", "brand-films"],
    relatedGuideSlug: null,
  },
  // ---------- Web Design ----------
  {
    slug: "site-design",
    hubSlug: "web-design",
    title: "Site Design",
    tagline: "Design that doesn't look like a template, a visual identity a competitor can't just copy without it looking off.",
    heroVideo: "/videos/raz-showreel-7.mp4",
    explanation:
      "Website design, for me, isn't picking a template and dropping in content: it's a process that starts by asking what actually makes your brand different, then builds a visual language (tone, typography, motion, spacing) that carries through every page consistently.",
    whoFor: [
      "Businesses whose current site looks generic, or like every other competitor",
      "Brands with a strong identity who want the site to reflect it, not contradict it",
      "Companies starting a new site who want design built around them, not around a template",
    ],
    problem:
      "Most sites are built from a ready-made template with the colors and logo swapped, the result looks professional but isn't memorable. A visitor doesn't remember a site that looks like dozens of others.",
    benefits: [
      "A consistent visual identity that sets the brand apart",
      "A user experience built around how people actually browse, not a template's structure",
      "Design that translates properly between desktop and mobile, not just \"shrinks\"",
    ],
    process: [
      { title: "Research & Discovery", text: "Understanding the brand, the audience, and competitors: what already exists and what's missing." },
      { title: "Design Directions", text: "Building 2-3 different design directions to test, not one direction for approval." },
      { title: "Full Design", text: "Developing the chosen direction across every page of the site, fully consistent." },
      { title: "Handoff to Build", text: "A smooth transition from design into actual construction." },
    ],
    deliverables: ["A complete design system: colors, typography, components", "Design for every page of the site, desktop and mobile", "Organized source files"],
    useCases: ["Rebranding an existing site that no longer represents the business", "Designing a new site for a brand with a clear visual identity", "Adapting an existing identity (print/social) to a digital language"],
    faq: [
      { q: "How long does a full site design take?", a: "On average 2-4 weeks, depending on page scope and rounds of feedback." },
      { q: "Do you use ready-made templates?", a: "Not as a starting point. Templates are used at most as technical inspiration, never as the final design." },
      { q: "Can I see a few directions before choosing?", a: "Yes, that's a standard part of the process: 2-3 directions before going deeper." },
      { q: "Will the design work on mobile too?", a: "Yes, every page is planned for desktop and mobile in parallel, not just checked at the end." },
      { q: "Do I need a logo and brand identity ready in advance?", a: "It helps, but if you don't have one yet, it can be built as part of the process too." },
      { q: "How many feedback rounds are included in the design?", a: "As many as needed to reach a result you're happy with, not a fixed, closed number." },
      { q: "Who writes the content for the site?", a: "Either way: working with what you already have, or building it together." },
    ],
    relatedSlugs: ["interactive-websites", "creative-development"],
    relatedGuideSlug: "memorable-website-design-2026",
  },
  {
    slug: "creative-development",
    hubSlug: "web-design",
    title: "Creative Development",
    tagline: "For when the site needs to do something no plugin will do for you.",
    heroVideo: "/videos/raz-showreel-5.mp4",
    explanation:
      "Creative development means writing dedicated code to build experiences that don't exist as a template: custom animations, transitions between states, interactions that respond to scroll or cursor movement, everything that turns a site from \"good\" into \"memorable.\"",
    whoFor: [
      "Brands who want a distinctive browsing experience, not just static pages",
      "Projects with a visual concept that requires custom code to work right",
      "Businesses who already tried a \"template with animations\" and it felt generic",
    ],
    problem:
      "Ready-made animation plugins give a uniform result that looks like every other site using the same plugin. A truly distinctive experience needs code written around the specific concept, not a generic tool's configuration.",
    benefits: [
      "Motion and interaction that serves the message, not just decorates it",
      "High performance because the code is written for exactly what's needed, not dragged down by a general-purpose library",
      "An experience that sets the brand apart from competitors",
    ],
    process: [
      { title: "Concept", text: "What the motion is meant to communicate, and where it serves the message." },
      { title: "Prototype", text: "Building an early version to test the actual feel, not just describe it." },
      { title: "Full Build", text: "Final construction with a focus on performance on every device." },
      { title: "Fine-Tuning", text: "Adjusting pace, timing, and feel until it's right." },
    ],
    deliverables: ["Custom interactive components", "High-performance animations (GSAP / custom CSS)", "Clean code that keeps working after handoff"],
    useCases: ["A brand site with a \"wow\" entrance moment that represents the brand", "A product page with an interaction that demonstrates use", "A cinematic scroll experience for a portfolio project"],
    faq: [
      { q: "Doesn't this hurt site speed?", a: "Not if it's built right. The code is written and tested for performance, not just visual effect." },
      { q: "Can this be added to an existing site?", a: "Yes, absolutely: targeted creative development can be added into a site that already exists." },
      { q: "Are there examples to see?", a: "Yes, the work page has several projects with full creative development." },
      { q: "Do I need to know exactly what I want in advance?", a: "It helps, but part of the work is also finding, together, the idea that fits the brand best." },
      { q: "Does it work on mobile too?", a: "Yes, every interaction is planned and tested for mobile too, not just desktop." },
      { q: "How long does creative development take?", a: "Depends on the interaction's complexity: could be a few days or a few weeks." },
    ],
    relatedSlugs: ["site-design", "custom-development"],
    relatedGuideSlug: null,
  },
  {
    slug: "interactive-websites",
    hubSlug: "web-design",
    title: "Interactive Websites",
    tagline: "A site visitors play with, not just scroll through.",
    heroVideo: "/videos/raz-showreel.mp4",
    explanation:
      "An interactive site responds to the user, it doesn't just display information. That can be a calculator, a selection tool, a visualization that changes based on input, or any component that turns passive browsing into active engagement.",
    whoFor: [
      "Businesses whose process (a quote, personalization) can become an interactive tool",
      "Brands who want visitors to \"discover\" things about the product, not just read about them",
      "Projects in a field where engagement equals conversion",
    ],
    problem:
      "A static site delivers information, but doesn't create engagement. When a visitor just scrolls and reads, they remember less and get less interested than when they're active in the process.",
    benefits: [
      "Longer time spent on the site",
      "An experience that makes the visitor remember the brand",
      "The ability to collect relevant information about the visitor's need through the interaction itself",
    ],
    process: [
      { title: "Defining the Mechanic", text: "Exactly what the visitor does, and what they get in return." },
      { title: "Flow Design", text: "Building a clear path from the start to the end of the interaction." },
      { title: "Development", text: "Building the actual logic, with a focus on immediate responsiveness." },
      { title: "Testing", text: "Making sure the interaction is clear and not confusing, on every device." },
    ],
    deliverables: ["A functional, complete interactive component", "Logic built exactly for the business need", "Design that fits the flow, not just \"decorated\""],
    useCases: ["A dynamic quote calculator", "A product personalization tool", "An interactive map or data visualization"],
    faq: [
      { q: "Is this more expensive than a regular site?", a: "Depends on the logic's complexity: a relatively simple one (a basic calculator) isn't much different from a regular page's price." },
      { q: "Does it need special maintenance?", a: "If the logic is stable, no. If it depends on changing data, it's worth planning content updates in advance." },
      { q: "What kinds of interactions can be built?", a: "Calculators, selection tools, configurators, visualizations that respond to input: based on what the business needs." },
      { q: "Is it complicated for the user?", a: "Not if it's built right: the goal is for the interaction to feel natural, not add friction." },
      { q: "Can this be integrated into a WordPress site?", a: "Depends on the complexity: sometimes yes, sometimes it's better as a separate component." },
    ],
    relatedSlugs: ["creative-development", "ai-functionality"],
    relatedGuideSlug: null,
  },
  {
    slug: "ecommerce",
    hubSlug: "web-design",
    title: "E-commerce",
    tagline: "A store that sells on its own, not just displays products.",
    heroVideo: "/videos/raz-showreel-4.mp4",
    explanation:
      "Building a complete online store: product catalog, shopping cart, checkout, inventory and shipping management. Whether on WordPress/WooCommerce or fully custom-built, the goal is the same: a smooth purchase flow that doesn't lose customers halfway through.",
    whoFor: [
      "Businesses selling physical or digital products at a fixed quantity and price",
      "Brands moving from selling on social media to an independent store",
      "Existing stores that want to upgrade their platform or purchase experience",
    ],
    problem:
      "A store built quickly without thinking through the purchase flow loses customers at exactly the critical moment, between adding to cart and actually paying. Every unnecessary step in the process lowers the conversion rate.",
    benefits: [
      "A fast, clear purchase flow that converts better",
      "Product and inventory management that doesn't need ongoing technical help",
      "Proper integration with an Israeli payment provider",
    ],
    process: [
      { title: "Mapping the Catalog", text: "How many products, categories, and how inventory is managed." },
      { title: "Choosing a Platform", text: "WooCommerce or a custom build: based on scope and need." },
      { title: "Build", text: "Catalog, cart, checkout, shipping: all connected and tested." },
      { title: "Full Purchase Test", text: "Going through the entire flow like a real customer before launch." },
    ],
    deliverables: ["A live store with catalog, cart, and checkout", "Integration with an Israeli payment provider", "Independent inventory management"],
    useCases: ["Moving from selling on Instagram to an independent store", "A new store for a DTC brand", "Upgrading a slow or outdated store"],
    faq: [
      { q: "WooCommerce or a custom build?", a: "WooCommerce fits most cases and gives management flexibility. Custom development is relevant when you need performance or logic no plugin provides." },
      { q: "How many products can you manage?", a: "From a few dozen up to large catalogs, with proper planning in advance." },
      { q: "Which payment providers are supported?", a: "Most common Israeli payment providers, through the right integrations." },
      { q: "How long does it take to build a store?", a: "Depends on the catalog scope and features, usually a few weeks." },
      { q: "Can an existing catalog be imported?", a: "Yes, it can be imported from an existing system instead of starting data entry from scratch." },
      { q: "Is there support for Israeli shipping and VAT?", a: "Yes, including integrations with Israeli shipping carriers and correct VAT calculation." },
      { q: "What about inventory management?", a: "Included: inventory management, variations (size, color), and low-stock alerts." },
    ],
    relatedSlugs: ["wordpress-development", "landing-pages"],
    relatedGuideSlug: "woocommerce-store-checklist",
  },
  {
    slug: "landing-pages",
    hubSlug: "web-design",
    title: "Landing Pages",
    tagline: "One page, one message, one call to action: built to sell.",
    heroVideo: "/videos/raz-showreel-2.mp4",
    explanation:
      "A focused landing page for a specific campaign, not a full site, but a single page where every element is built around one goal: getting the visitor to act. Fast to build, easy to test, and precise on conversion.",
    whoFor: [
      "Businesses running a focused ad campaign",
      "A new product or service launch that needs a dedicated page",
      "Lead collection for a time-limited marketing activity",
    ],
    problem:
      "Sending campaign traffic to a general homepage scatters attention and lowers conversion, the visitor has to find what's relevant on their own. A focused landing page does exactly the opposite.",
    benefits: ["One clear message, no distractions", "A short build time (days, not weeks)", "Easy to test several versions (A/B) and measure what works"],
    process: [
      { title: "Campaign Brief", text: "What the goal is, who the audience is, and where the traffic comes from." },
      { title: "Structure & Message", text: "Building an information hierarchy that leads to one action." },
      { title: "Build", text: "Designing and building the page, including form/tracking." },
      { title: "Launch & Tracking", text: "Going live and connecting measurement to real results." },
    ],
    deliverables: ["A live, fast landing page, built for mobile", "A connected lead-collection form", "Basic conversion tracking"],
    useCases: ["A social media ad campaign", "A new product or service launch", "Collecting signups for an event or webinar"],
    faq: [
      { q: "How long does it take to build a landing page?", a: "Usually 2-4 business days from a closed brief." },
      { q: "Can I test several versions?", a: "Yes: that's exactly one of the advantages of a focused landing page, easy to produce variations and test." },
      { q: "How much does it cost?", a: "There's a detailed pricing guide on the site: a landing page is usually the cheapest, fastest project." },
      { q: "Is the landing page connected to pixels and analytics?", a: "Yes, connected from the start to Meta Pixel, Google Analytics, and any tracking system you need." },
      { q: "Can this be connected to a paid campaign that's already running?", a: "Yes, that's exactly the point: a focused page for traffic from a specific campaign." },
      { q: "Who writes the marketing copy?", a: "Either way: I can help write it, or work with copy you already have ready." },
      { q: "Can the page be changed after launch?", a: "Yes, especially if the results show something needs improving." },
    ],
    relatedSlugs: ["ai-functionality", "ecommerce"],
    relatedGuideSlug: "landing-page-in-two-days",
  },
  {
    slug: "wordpress-development",
    hubSlug: "web-design",
    title: "WordPress Development",
    tagline: "When content-management flexibility is the requirement: the most proven platform in the world, done right.",
    heroVideo: "/videos/raz-showreel-5.mp4",
    explanation:
      "Professional, custom WordPress sites: built with Elementor Pro, a minimal and well-maintained plugin structure, and custom code (PHP/ACF/CPT) where needed for functionality no plugin covers.",
    whoFor: [
      "Businesses who need an in-house team (not a developer) to edit content themselves",
      "Stores that need WooCommerce",
      "Owners of an old WordPress site that's slow or hard to maintain",
    ],
    problem:
      "Many WordPress sites are built with dozens of unmaintained plugins, which makes them slow and insecure. A properly built WordPress site is a stable, flexible platform for years.",
    benefits: ["Full independent control over content", "A huge ecosystem of reliable plugins", "Stability and performance when built without unnecessary plugin bloat"],
    process: [
      { title: "Brief & Scope", text: "Which pages, features, and level of content independence are needed." },
      { title: "Choosing the Stack", text: "Which plugins are actually necessary and which aren't." },
      { title: "Build", text: "Design and build with Elementor, including custom code where needed." },
      { title: "Handoff & Training", text: "A short training session for independent management." },
    ],
    deliverables: ["A fast, clean WordPress site", "A minimal, maintained plugin structure", "Content-management training"],
    useCases: ["A brand site with ongoing content updates", "A WooCommerce store", "Upgrading an old, slow WordPress site"],
    faq: [
      { q: "Why WordPress instead of a custom build?", a: "When you need ongoing content independence without depending on a developer, WordPress is the right choice." },
      { q: "What about Elementor Pro?", a: "Included when the project needs a Theme Builder, advanced forms, or consistent templates across the site." },
      { q: "Can you upgrade an existing WordPress site?", a: "Yes, that's a large part of the work: upgrading without rebuilding from scratch." },
      { q: "Will the site be fast?", a: "Yes: built with a minimal, maintained plugin structure, not a pile of plugins that slows the site down." },
      { q: "Will I be able to edit content myself?", a: "Yes, that's exactly WordPress's advantage: a simple management interface for ongoing content updates." },
      { q: "What about security and updates?", a: "You can continue with me for ongoing maintenance, including security updates and backups." },
      { q: "Will the site be SEO-friendly?", a: "Yes, a proper technical SEO foundation is a standard part of the build, not a paid add-on." },
    ],
    relatedSlugs: ["ecommerce", "custom-development"],
    relatedGuideSlug: "why-is-my-website-slow",
  },
  {
    slug: "custom-development",
    hubSlug: "web-design",
    title: "Custom Development",
    tagline: "When performance and interactivity are the requirement, not a template, code built exactly for you.",
    heroVideo: "/videos/raz-showreel.mp4",
    explanation:
      "Building a site from scratch in real code (React / TypeScript), using AI as a workflow, not as a replacement for professional judgment. Right when you need performance, flexibility, or an experience that doesn't exist in any template.",
    whoFor: [
      "Businesses who want a modern, fast site without waiting months",
      "Startups who need an MVP within days",
      "Anyone who wants features and interactions that don't exist in a ready-made template",
    ],
    problem:
      "Building a custom site the traditional way takes weeks to months because every line of code is written by hand. AI shortens the writing time without hurting quality, when it's kept under professional control.",
    benefits: ["A live site in real code, not a closed website builder", "High performance and fast load times", "Code you can keep developing in the future"],
    process: [
      { title: "Brief & Scope", text: "Understanding the business need in depth." },
      { title: "Design Concept", text: "Building design directions and testing them fast." },
      { title: "Development", text: "Writing code with AI under full professional control." },
      { title: "Launch", text: "Testing, content, and going live." },
    ],
    deliverables: ["A site in real React/TypeScript code", "Fully custom design", "Measured performance, not just promised"],
    useCases: ["A site with complex interactivity", "A fast MVP for a startup", "Moving from an old WordPress site to a modern stack"],
    faq: [
      { q: "Is this more expensive than WordPress?", a: "Depends on scope: simple projects are similarly priced, more complex ones cost more based on the flexibility needed." },
      { q: "What is \"vibe coding\"?", a: "Working with AI tools that write code from a natural-language description, under a developer's review and control throughout the process." },
      { q: "Can this be developed further later?", a: "Yes: it's regular code any developer can keep working on, not a closed proprietary platform." },
      { q: "Do I need to know how to code to maintain this?", a: "No, but if you have a technical team, it's regular code any React developer can keep working on." },
      { q: "How long does a custom development project take?", a: "Depends on scope, usually a few weeks: an exact timeline is set after the brief." },
      { q: "Can a content management system be added?", a: "Yes, a management interface is built for the content you need to update yourself." },
      { q: "Is this suitable for a small project?", a: "Usually not the most cost-effective for a small, simple project: WordPress or a landing page fits better there." },
    ],
    relatedSlugs: ["creative-development", "ai-functionality"],
    relatedGuideSlug: "what-is-vibe-coding",
  },
  {
    slug: "ai-functionality",
    hubSlug: "web-design",
    title: "AI-Powered Functionality",
    tagline: "Real AI capabilities inside the site, not a buzzword, a feature that actually works.",
    heroVideo: "/videos/raz-showreel-2.mp4",
    explanation:
      "Adding functional AI capabilities to the site itself: a support chatbot, smart search, dynamic content generation, personalized recommendations: integrated into the site experience, not a disconnected widget.",
    whoFor: [
      "Businesses who want automated first-line customer support",
      "Stores who want personalized product recommendations",
      "Content sites that need smart search or dynamic content generation",
    ],
    problem:
      "Most sites \"add AI\" as a floating widget that doesn't really help. Good AI functionality is woven into the site's natural flow and solves a real problem, not just adds a marketing sticker.",
    benefits: [
      "A smarter user experience without extra manual work",
      "First-line response to customers even outside business hours",
      "Content and information that adapts itself to the visitor's specific need",
    ],
    process: [
      { title: "Defining the Need", text: "Exactly what business problem the AI is meant to solve." },
      { title: "Choosing the Approach", text: "Chatbot, search, recommendations: the right tool for the need." },
      { title: "Integration", text: "Connecting and writing the logic inside the site itself." },
      { title: "Testing & Tuning", text: "Making sure the results are relevant and accurate." },
    ],
    deliverables: ["A functional AI feature integrated into the site", "Expected running cost estimated up front", "Documentation of how it works"],
    useCases: ["A first-line support chatbot on the site", "Smart search across a product catalog", "Automatic product description generation"],
    faq: [
      { q: "Is it expensive to run?", a: "The API cost for most uses is relatively low for a mid-sized business, checked and priced in advance." },
      { q: "Can this be added to an existing site?", a: "Yes, absolutely: AI features can be integrated into a site that already exists without rebuilding it." },
      { q: "What kinds of features can be built?", a: "A support chatbot, smart search, personalized recommendations, dynamic content generation: anything that solves a real problem for the user, not just a floating widget." },
      { q: "Is my customers' data secure?", a: "Yes, work follows accepted standards for data security and privacy." },
      { q: "How long does it take to integrate an AI feature?", a: "Depends on complexity: from a short conversation up to a few weeks for more complex features." },
      { q: "Who maintains it after launch?", a: "You can continue with me for maintenance, or hand it off to another technical team: the code is open to work with, not a closed platform." },
    ],
    relatedSlugs: ["custom-development", "interactive-websites"],
    relatedGuideSlug: null,
  },
  // ---------- Business Automation ----------
  {
    "slug": "website-chatbot",
    "hubSlug": "automation",
    "title": "Website Chatbot",
    "tagline": "A bot that answers visitors at 2am and leaves you a tidy lead in the morning.",
    "heroVideo": null,
    "explanation": "A website chatbot is a chat window on your site that answers visitors in real time. The difference between a good bot and an annoying one is what it answers from: I connect it to the real information of the business, meaning price list, services, opening hours and common questions, so it says what you would say and does not make things up. When the visitor is ready, the bot collects their details and hands you a lead with a summary of the conversation.",
    "whoFor": [
      "Businesses that get the same questions again and again by phone and WhatsApp",
      "Sites with traffic that does not turn into enquiries",
      "Businesses whose customers browse in the evening, when nobody is around to answer",
      "Online stores with questions about shipping, sizing and returns"
    ],
    "problem": "Most visitors never fill in a form. They have one small question, and if nobody answers it now they close the tab and move on to a competitor. A bot that answers at once keeps the conversation open at the exact moment the customer is interested, and leaves you a lead even while you sleep.",
    "benefits": [
      "Instant answers at any hour, without staffing a chat",
      "Answers from your business information, not a general model's guesses",
      "A lead that arrives with a name, a phone number and a summary of the request",
      "Handover to a person when the question goes beyond what the bot knows",
      "Natural language, in the tone of the brand",
      "You see which questions repeat, and improve the site accordingly"
    ],
    "process": [
      {
        "title": "Collect the knowledge",
        "text": "We go through the questions customers really ask and the answers you give today."
      },
      {
        "title": "Build the bot",
        "text": "Character, limits and what happens when it does not know, connected to your business information."
      },
      {
        "title": "Connect the destination",
        "text": "Leads go to the CRM, to email or to WhatsApp, the way you work."
      },
      {
        "title": "Test and improve",
        "text": "Real conversations, weak answers fixed, then live."
      }
    ],
    "deliverables": [
      "A chatbot embedded in the site, fitted to the design and to mobile",
      "An organised knowledge base you can update",
      "A connection to the lead destination you chose",
      "Rules for handing over to a person",
      "A short walkthrough on updating answers",
      "A support period after launch"
    ],
    "useCases": [
      "When the phone rings with questions the site already answers",
      "Before a campaign that brings new traffic to the site",
      "When you want answers outside opening hours too",
      "When the catalogue is large and customers struggle to find the right product"
    ],
    "faq": [
      {
        "q": "How much does a website chatbot cost?",
        "a": "It depends on how much the bot needs to know and what it connects to. A bot that answers common questions and collects details is a small project. A bot connected to stock, a calendar or a CRM takes more work. Beyond setup there is a monthly usage cost for the AI model, which depends on the number of conversations. After a short call you get a clear quote."
      },
      {
        "q": "Can the bot make up wrong answers?",
        "a": "That is the main risk, which is why most of the work goes into it. The bot is set to answer only from the information it was given, and to say it does not know and offer to take details when a question is out of scope. Before launch it is tested on deliberately hard questions."
      },
      {
        "q": "Can the bot be installed on an existing site?",
        "a": "Yes. It is embedded with one line of code and works on WordPress, Wix, Shopify and custom-coded sites. The site does not need rebuilding."
      },
      {
        "q": "What happens when a customer wants a person?",
        "a": "That is defined in advance: the bot offers to take details, or moves the conversation to the business WhatsApp with a summary of what was said, so the customer does not start from the beginning."
      },
      {
        "q": "How long does it take to set up?",
        "a": "It is a short project: a few days to a few weeks, depending on how much the bot needs to know and how many systems it connects to. Most of the time goes into collecting the knowledge and testing."
      }
    ],
    "relatedSlugs": [
      "whatsapp-bot",
      "lead-automation"
    ],
    "relatedGuideSlug": "business-automation-save-hours"
  },
  {
    "slug": "whatsapp-bot",
    "hubSlug": "automation",
    "title": "WhatsApp Bot for Business",
    "tagline": "Your customers are already on WhatsApp. The bot makes sure someone answers within seconds.",
    "heroVideo": null,
    "explanation": "A WhatsApp bot answers customers on your business number: it sends a price list, answers common questions, books an appointment and collects details. I set it up on the official WhatsApp API and not on tools that imitate the app, because a blocked business number is damage that is hard to undo. When a conversation needs a person, it moves to you with the full context.",
    "whoFor": [
      "Businesses whose enquiries mostly arrive on WhatsApp",
      "Clinics, salons and service providers who book appointments",
      "Businesses that miss messages in the evenings and at weekends",
      "Teams where several people answer from the same number"
    ],
    "problem": "A customer who sends a WhatsApp message expects an answer within minutes. When the answer arrives three hours later, they have already closed with someone else. On the other hand, answering every \"how much is it\" and \"where are you\" by hand eats hours a day. A bot takes the repeating questions and leaves you the conversations that really need you.",
    "benefits": [
      "Answers within seconds, at night and at weekends too",
      "Appointments booked straight into the calendar, without message ping-pong",
      "The official WhatsApp API, with no needless risk to the business number",
      "Every lead logged in the CRM with what they asked for",
      "A smooth handover to a person, with the conversation history",
      "Orderly outbound messages: appointment reminder, order confirmation, follow-up"
    ],
    "process": [
      {
        "title": "Map the conversations",
        "text": "We go through the messages that arrive today and decide what the bot closes alone and what comes to you."
      },
      {
        "title": "Connect the number",
        "text": "The business number is connected to the official API and the message templates are approved with Meta."
      },
      {
        "title": "Build the scenarios",
        "text": "Common questions, booking, collecting details and handover to a person."
      },
      {
        "title": "Test and launch",
        "text": "Real conversations, fixes, then connection to the CRM and calendar."
      }
    ],
    "deliverables": [
      "A live bot on your business number",
      "A connection to the CRM, calendar or spreadsheet",
      "Approved message templates for reminders and follow-up",
      "Rules for handing over to a person",
      "A short document explaining how to change answers"
    ],
    "useCases": [
      "When dozens of messages a day ask the same questions",
      "When appointments are booked and cancelled by manual messaging",
      "When a campaign sends leads straight to WhatsApp",
      "When you want reminders and confirmations sent without remembering to do it"
    ],
    "faq": [
      {
        "q": "How much does a WhatsApp bot cost?",
        "a": "There are two parts: setup, which depends on the number of scenarios and connections, and the running cost. Running, you pay for the platform that operates the bot, and Meta charges for messages the business initiates, such as reminders and promotions. Replies to a customer who contacted you, within a 24-hour window, are usually not charged by Meta. After a short call you get a quote that covers both parts."
      },
      {
        "q": "Do I need a new phone number?",
        "a": "Not necessarily. An existing number can be connected, but in most setups a number connected to the API stops working in the regular app, and there is now also an option to combine the two. Many businesses choose a dedicated number for the bot. We decide that together at the start."
      },
      {
        "q": "Can WhatsApp block my number?",
        "a": "The risk is mainly with unofficial tools that connect through WhatsApp Web. On the official API you work by Meta's rules: approved templates for outbound messages and the customer's consent to receive them. Anyone sending spam gets blocked either way."
      },
      {
        "q": "Can the bot book appointments?",
        "a": "Yes. It connects to the calendar, offers free slots, books, and sends a confirmation and a reminder before the appointment. Cancelling or changing happens in the same conversation."
      },
      {
        "q": "What is the difference between a menu bot and an AI bot?",
        "a": "A menu bot shows buttons and leads the customer down a fixed path. An AI bot understands free text and answers from the business information. In most cases the combination works best: buttons for common actions, and AI for everything the customer writes in their own words."
      }
    ],
    "relatedSlugs": [
      "website-chatbot",
      "lead-automation"
    ],
    "relatedGuideSlug": "business-automation-save-hours"
  },
  {
    "slug": "business-process-automation",
    "hubSlug": "automation",
    "title": "Business Process Automation",
    "tagline": "The things someone on the team does by hand every day, happening by themselves.",
    "heroVideo": null,
    "explanation": "An internal automation takes an action that repeats itself, like copying an order into a spreadsheet, issuing an invoice or sending a summary email, and makes it happen by itself every time the condition is met. You do not need to replace systems for this. I connect the tools you already have, and start with the process that bothers you most.",
    "whoFor": [
      "Businesses where someone copies data from one system to another",
      "Owners who do the admin themselves in the evening",
      "Teams where tasks fall between the chairs",
      "Businesses that grew while their processes stayed as they were with three people"
    ],
    "problem": "Manual work does not feel like a problem, because each action takes a minute. But ten such actions a day are a working day a month, and that is before the mistakes: a forgotten invoice, a customer who got no update, a number typed wrong. Automation cuts both the time and the mistakes, because it does exactly the same thing every time.",
    "benefits": [
      "Hours back to the team every week",
      "Fewer typing mistakes and fewer forgotten things",
      "The customer is updated at that moment, not when someone gets to it",
      "Works with your existing systems, without replacing them",
      "Every process is documented, so it does not depend on one person",
      "Start with one process and expand by what works"
    ],
    "process": [
      {
        "title": "Mapping",
        "text": "We go through a normal working week and mark what repeats and how long it takes."
      },
      {
        "title": "Choosing the first process",
        "text": "We start with what saves the most time at the least risk."
      },
      {
        "title": "Building",
        "text": "The automation is set up in Make, in n8n or in code, whichever fits."
      },
      {
        "title": "Monitoring",
        "text": "An alert is added in case something fails, with support through the first weeks."
      }
    ],
    "deliverables": [
      "A live automation for the chosen process",
      "Short documentation of what happens and when",
      "Failure alerts, so nothing drops silently",
      "Full access for you to the accounts and scenarios",
      "A support and fixes period after launch"
    ],
    "useCases": [
      "Issuing and sending an invoice after every payment",
      "A weekly report that builds itself and arrives by email",
      "Onboarding a new employee or customer across several systems at once",
      "Reminders about contracts about to end and payments that have not arrived"
    ],
    "faq": [
      {
        "q": "How much does business automation cost?",
        "a": "It depends on the number of steps and the systems being connected. A simple automation between two systems is a small project, and a branching process with conditions and checks takes more. There is also a monthly subscription for the automation tool itself, usually small compared with the time saved. After a short mapping you get a quote for the first process."
      },
      {
        "q": "Which processes should be automated first?",
        "a": "The ones that repeat often, follow clear rules and need no judgement: moving data, fixed messages, generating documents and reminders. A process that changes every time or needs a human decision stays manual, or the automation prepares it and a person approves."
      },
      {
        "q": "What happens if the automation fails?",
        "a": "Every automation I build includes a failure alert, so you know at once and do not find out a week later. In most cases the cause is a change in an outside system, and the fix is short."
      },
      {
        "q": "Do we need to replace our systems?",
        "a": "Almost never. Most tools businesses use, such as Google Sheets, invoicing systems, CRMs and online stores, connect to one another. If a system is completely closed, I will say so at the start."
      },
      {
        "q": "Will I depend on you afterwards?",
        "a": "No. The accounts and scenarios are in your name, and you get documentation of what each step does. You can continue with me for maintenance, or hand it to anyone else who knows the tools."
      }
    ],
    "relatedSlugs": [
      "integrations",
      "lead-automation"
    ],
    "relatedGuideSlug": "business-automation-save-hours"
  },
  {
    "slug": "lead-automation",
    "hubSlug": "automation",
    "title": "Lead & CRM Automation",
    "tagline": "A lead answered within a minute is worth more than a lead that waits until tomorrow.",
    "heroVideo": null,
    "explanation": "Lead automation connects every place enquiries come from, meaning site forms, Facebook lead ads, Google and WhatsApp, into one place. Every lead is logged with its source, the customer gets a message at once, and whoever needs to call back gets a task. This is how I built lead handling for my own business, and I know first-hand what happens when it is missing.",
    "whoFor": [
      "Businesses that advertise and get leads from several channels",
      "Sales teams whose leads get forgotten in spreadsheets and inboxes",
      "Businesses that call back after hours rather than minutes",
      "Anyone who cannot tell today which channel really brings customers"
    ],
    "problem": "You pay for every lead, and then it sits in an inbox until someone sees it. Meanwhile the customer has left their details with two others. And when you do call back, there is no follow-up: whoever did not pick up the first time is forgotten. The problem is almost never the number of leads, it is what happens to them in the first hour.",
    "benefits": [
      "Every lead in one place, wherever it came from",
      "A first reply within a minute, automatically",
      "You see which campaign each customer came from",
      "Follow-up reminders, so no lead is forgotten",
      "A phone alert for every new enquiry",
      "A report showing how many leads closed and from where"
    ],
    "process": [
      {
        "title": "Map the sources",
        "text": "We list every place enquiries come from today and where they go."
      },
      {
        "title": "Build the pipeline",
        "text": "Everything is connected to a CRM, existing or new, with fields and a source on every lead."
      },
      {
        "title": "Reply and follow-up",
        "text": "We build the first message to the customer and the reminder sequence for the team."
      },
      {
        "title": "Measurement",
        "text": "A simple report is added: how many came in, how many were answered, how many closed."
      }
    ],
    "deliverables": [
      "All lead sources connected to one CRM",
      "An automatic reply by WhatsApp, SMS or email",
      "A defined follow-up sequence for the team",
      "Source and campaign tagging on every lead",
      "A weekly lead report"
    ],
    "useCases": [
      "When launching a campaign and no lead may be missed",
      "When moving from a spreadsheet to a proper CRM",
      "When several salespeople get leads and they need distributing",
      "When you want to know which channel pays for itself"
    ],
    "faq": [
      {
        "q": "I have no CRM. Do I need one first?",
        "a": "You do not need a big system. A small business can start with an organised spreadsheet or a light CRM; what matters is one place every lead goes into. If you already have a system, we connect to it."
      },
      {
        "q": "Which sources can leads be pulled from?",
        "a": "Site forms, Facebook and Instagram lead ads, Google forms, WhatsApp, emails and landing pages. Almost any source that produces an enquiry can be connected."
      },
      {
        "q": "What does the automatic reply say?",
        "a": "A short message confirming the enquiry arrived, saying when someone will be in touch, and sometimes asking one question that helps prepare the call. We write the wording together so it sounds like you and not like a robot."
      },
      {
        "q": "How long does it take to set up?",
        "a": "Connecting a source or two to a CRM with an automatic reply is a short project. Several sources, distribution between salespeople and reports take longer. The scope is settled after the mapping."
      },
      {
        "q": "Does it work with the CRM we already have?",
        "a": "In most cases yes. Systems such as monday, HubSpot, Pipedrive and Zoho connect directly, and many others connect through an API or a webhook. We check that before starting."
      }
    ],
    "relatedSlugs": [
      "whatsapp-bot",
      "business-process-automation"
    ],
    "relatedGuideSlug": "business-automation-save-hours"
  },
  {
    "slug": "ai-agents",
    "hubSlug": "automation",
    "title": "AI Agents for Business",
    "tagline": "Not another chat that answers questions. An assistant that carries the task through.",
    "heroVideo": null,
    "explanation": "An AI agent is a language model given access to the tools of the business, able to carry out a task in several steps: read an email, understand what is being asked, look up the figure in the system, prepare a reply and update the record. The difference from ordinary automation is judgement. Automation follows fixed rules, and an agent also copes with a request worded differently from what you expected.",
    "whoFor": [
      "Businesses with many free-text enquiries that need reading and sorting",
      "Teams that prepare the same kind of document again and again",
      "Owners who want an assistant that prepares the work for approval",
      "Anyone who tried automations and got stuck on cases that fit no rule"
    ],
    "problem": "A lot of office work is not hard, it just needs reading and understanding: a customer email, a request for a quote, a CV, a supplier invoice. Ordinary automation breaks here, because every request is written differently. An AI agent can read it, and what took a person ten minutes becomes half a minute of checking and approving.",
    "benefits": [
      "Copes with free text, not only with forms",
      "Prepares the work, and you only approve",
      "Human approval on every action that matters",
      "Works from the systems and documents of the business",
      "Every action is logged, and you can see why the agent decided what it did",
      "Start with one narrow task and expand"
    ],
    "process": [
      {
        "title": "Choose the task",
        "text": "We find one task that repeats often and whose result is easy to check."
      },
      {
        "title": "Set the limits",
        "text": "What the agent may do alone, and what waits for your approval."
      },
      {
        "title": "Build and connect",
        "text": "The agent gets its tools and information, and is tested on real past cases."
      },
      {
        "title": "Supervised run",
        "text": "At first the agent only suggests. Once it proves itself, its permissions widen."
      }
    ],
    "deliverables": [
      "A live agent for the defined task",
      "A connection to the relevant email, CRM or documents",
      "A screen or channel where its actions are approved",
      "A full action log",
      "Documentation of limits and permissions"
    ],
    "useCases": [
      "Sorting a shared inbox and drafting replies",
      "Preparing a first quote from a customer enquiry",
      "Extracting data from invoices and scanned documents",
      "Summarising calls and meetings and updating the CRM"
    ],
    "faq": [
      {
        "q": "What is the difference between an AI agent and a chatbot?",
        "a": "A chatbot answers questions. An agent carries out actions: it can open a record, send an email, update a spreadsheet or prepare a document. A good chatbot can be the face of such an agent, but the agent is what does the work behind it."
      },
      {
        "q": "Can an AI agent be trusted to act alone?",
        "a": "Not for everything, and not from day one. That is why we define in advance what it does alone and what waits for approval. An action that can be undone, like a draft or a tag, can run alone. An action that goes out to a customer or touches money passes through a person."
      },
      {
        "q": "Is my business information safe?",
        "a": "The agent gets access only to what it needs for the task, and we work with AI providers whose business terms say they do not train models on your information. For especially sensitive information we decide together what passes through the agent at all."
      },
      {
        "q": "How much does it cost to build an AI agent?",
        "a": "More than a simple automation, because there is more testing. The price depends on how many tools the agent connects to and how much judgement it needs. There is also a monthly usage cost for the model, by volume of work. We start with one task, so the first investment is small and clear."
      },
      {
        "q": "Which AI model does the agent use?",
        "a": "It is chosen by the task. Tasks that need understanding and judgement use the strong models, such as Claude or GPT, and simple frequent tasks use lighter, cheaper ones. You are not locked into one provider."
      }
    ],
    "relatedSlugs": [
      "website-chatbot",
      "business-process-automation"
    ],
    "relatedGuideSlug": "business-automation-save-hours"
  },
  {
    "slug": "integrations",
    "hubSlug": "automation",
    "title": "System Integrations",
    "tagline": "Your systems talking to each other, so you do not have to go between them.",
    "heroVideo": null,
    "explanation": "Every business has several systems, each good at what it does, and none of them knows what happens in the other. An integration is the pipe between them: an order in the store updates the accounting, a new customer in the CRM joins the mailing list, and a booked appointment appears in the calendar. I build these connections in the tool that fits the case, from Make and n8n to custom code when needed.",
    "whoFor": [
      "Businesses working with three or more systems that are not in sync",
      "Online stores updating stock and invoices by hand",
      "Anyone who built scenarios in Make or Zapier that keep breaking",
      "Businesses with an old system that needs connecting to new tools"
    ],
    "problem": "When systems are not connected, a person becomes the connection: exporting a file from here, importing it there, and fixing what did not match. It works until someone forgets, or until there are two versions of the same figure and nobody knows which is right. A real connection means the figure is typed once and appears everywhere.",
    "benefits": [
      "One figure, up to date in every system",
      "No more manual export and import of files",
      "The tool is chosen by need, not by fashion",
      "Monitoring and an alert when a connection fails",
      "Documented scenarios any professional can maintain",
      "Systems with no ready-made connector can be connected too, through an API"
    ],
    "process": [
      {
        "title": "Map the data",
        "text": "Which figure is born where, and where it needs to arrive."
      },
      {
        "title": "Choose the tool",
        "text": "Make, n8n, Zapier or code, by volume, price and complexity."
      },
      {
        "title": "Build and test",
        "text": "The connection is set up and run on real data before it is relied on."
      },
      {
        "title": "Monitoring",
        "text": "Alerts are added, and one failure is kept from bringing down the whole chain."
      }
    ],
    "deliverables": [
      "Live connections between the defined systems",
      "Documentation of every scenario and what triggers it",
      "Failure alerts",
      "Accounts and full access in your name",
      "Repair of existing scenarios, if any"
    ],
    "useCases": [
      "Syncing an online store with accounting and stock",
      "Moving customers from the CRM to the mailing system",
      "Connecting a booking system to a calendar and reminders",
      "Replacing an expensive Zapier scenario with something cheaper and steadier"
    ],
    "faq": [
      {
        "q": "What is the difference between Make, n8n and Zapier?",
        "a": "All three connect systems without writing code from scratch. Zapier is the simplest of the three and gets expensive at volume. Make is more flexible and suits branching scenarios at a fair price. n8n is open source and can run on your own server, which suits high volume or sensitive information. I choose by the case, not by habit."
      },
      {
        "q": "What if my system has no ready-made connector?",
        "a": "If it has an API or a webhook, it can be connected without a ready-made module. If it has no interface at all, sometimes automatic file exports or email will do. And if there really is no way, I will say so before we start."
      },
      {
        "q": "How much does connecting systems cost?",
        "a": "A simple connection between two systems with a ready-made module is a small project. Two-way sync, error handling and systems with no ready connector take more. There is also a monthly subscription for the tool, depending on the number of operations. After mapping you get a quote by the connections needed."
      },
      {
        "q": "Can you fix scenarios someone else built?",
        "a": "Yes. Much of the work is exactly that: scenarios built quickly that work most of the time and fail without anyone knowing. We go through them, add error handling and alerts, and document."
      },
      {
        "q": "When is custom code better than Make or n8n?",
        "a": "When there is a very large volume of operations, complex logic, or security requirements an outside tool cannot meet. For most small and medium businesses a ready-made tool is enough, cheaper and faster to set up."
      }
    ],
    "relatedSlugs": [
      "business-process-automation",
      "ai-agents"
    ],
    "relatedGuideSlug": "business-automation-save-hours"
  },
]

export function findSubServiceEn(hubSlug?: string, subSlug?: string) {
  return SUB_SERVICES_EN.find((s) => s.hubSlug === hubSlug && s.slug === subSlug) ?? null
}

export function findServiceHubEn(hubSlug?: string) {
  return SERVICE_HUBS_EN.find((h) => h.slug === hubSlug) ?? null
}
