import { L } from "./i18n"

/** Every string here is a [Hebrew, English] pair, read through `t()` at render
 * time: module scope runs once, and a language switch remounts the app. */
export type T = readonly [string, string]
export const t = (p: T) => L(p[0], p[1])

/* ---------------------------------------------------------------- plans */

/** A room on a plan, in metres from the plan's top-start corner. `door` is the
 * wall the door sits in and how far along it, as a fraction. */
export type PlanRoom = {
  name: T
  x: number
  y: number
  w: number
  h: number
  out?: boolean
  door?: { wall: "t" | "b" | "s" | "e"; at: number }
}
export type Plan = { w: number; h: number; rooms: PlanRoom[] }

const R = {
  living: ["סלון ופינת אוכל", "Living & dining"],
  kitchen: ["מטבח", "Kitchen"],
  hall: ["מבואה", "Entrance hall"],
  master: ["חדר הורים", "Principal bedroom"],
  mbath: ["רחצה הורים", "En suite"],
  bath: ["רחצה", "Bathroom"],
  utility: ["שירות", "Utility"],
  room: ["חדר", "Bedroom"],
  safe: ["ממ״ד", "Safe room"],
  study: ["חדר עבודה", "Study"],
  dress: ["חדר ארונות", "Dressing room"],
  balcony: ["מרפסת", "Balcony"],
  terrace: ["מרפסת גג", "Roof terrace"],
  garden: ["גינה פרטית", "Private garden"],
} satisfies Record<string, T>

const r = (name: T, x: number, y: number, w: number, h: number, door?: PlanRoom["door"], out?: boolean): PlanRoom => ({ name, x, y, w, h, door, out })

export const PLANS: Record<string, Plan> = {
  "3": {
    w: 12,
    h: 11.2,
    rooms: [
      r(R.balcony, 0, 0, 7, 2.2, undefined, true),
      r(R.living, 0, 2.2, 7, 5.4),
      r(R.kitchen, 7, 2.2, 5, 3.2, { wall: "b", at: 0.3 }),
      r(R.hall, 7, 5.4, 5, 2.2),
      r(R.master, 0, 7.6, 4.4, 3.6, { wall: "t", at: 0.8 }),
      r(R.mbath, 4.4, 7.6, 2.4, 2.2, { wall: "e", at: 0.5 }),
      r(R.utility, 4.4, 9.8, 2.4, 1.4),
      r(R.safe, 6.8, 7.6, 5.2, 3.6, { wall: "t", at: 0.3 }),
    ],
  },
  "4": {
    w: 14,
    h: 11.8,
    rooms: [
      r(R.balcony, 0, 0, 11, 2.2, undefined, true),
      r(R.living, 0, 2.2, 7.4, 5.6),
      r(R.kitchen, 7.4, 2.2, 3.6, 3.4, { wall: "b", at: 0.4 }),
      r(R.utility, 11, 2.2, 3, 3.4, { wall: "b", at: 0.5 }),
      r(R.hall, 7.4, 5.6, 6.6, 2.2),
      r(R.master, 0, 7.8, 4.6, 4, { wall: "t", at: 0.85 }),
      r(R.mbath, 4.6, 7.8, 2.4, 2.2, { wall: "e", at: 0.5 }),
      r(R.bath, 4.6, 10, 2.4, 1.8, { wall: "e", at: 0.5 }),
      r(R.room, 7, 7.8, 3.6, 4, { wall: "t", at: 0.5 }),
      r(R.safe, 10.6, 7.8, 3.4, 4, { wall: "t", at: 0.5 }),
    ],
  },
  "5": {
    w: 16,
    h: 12.4,
    rooms: [
      r(R.balcony, 0, 0, 13, 2.4, undefined, true),
      r(R.living, 0, 2.4, 8.6, 5.8),
      r(R.kitchen, 8.6, 2.4, 4.4, 3.6, { wall: "b", at: 0.4 }),
      r(R.utility, 13, 2.4, 3, 3.6, { wall: "b", at: 0.5 }),
      r(R.hall, 8.6, 6, 7.4, 2.2),
      r(R.master, 0, 8.2, 4.8, 4.2, { wall: "t", at: 0.85 }),
      r(R.mbath, 4.8, 8.2, 2.6, 2.4, { wall: "e", at: 0.5 }),
      r(R.bath, 4.8, 10.6, 2.6, 1.8, { wall: "e", at: 0.5 }),
      r(R.room, 7.4, 8.2, 2.9, 4.2, { wall: "t", at: 0.5 }),
      r(R.room, 10.3, 8.2, 2.9, 4.2, { wall: "t", at: 0.5 }),
      r(R.safe, 13.2, 8.2, 2.8, 4.2, { wall: "t", at: 0.5 }),
    ],
  },
  ph: {
    w: 18,
    h: 15,
    rooms: [
      r(R.terrace, 0, 0, 18, 4, undefined, true),
      r(R.living, 0, 4, 10, 6.4),
      r(R.kitchen, 10, 4, 4.6, 4, { wall: "b", at: 0.4 }),
      r(R.study, 14.6, 4, 3.4, 4, { wall: "b", at: 0.5 }),
      r(R.hall, 10, 8, 8, 2.4),
      r(R.master, 0, 10.4, 6, 4.6, { wall: "t", at: 0.9 }),
      r(R.mbath, 6, 10.4, 3, 2.6, { wall: "e", at: 0.5 }),
      r(R.dress, 6, 13, 3, 2, { wall: "e", at: 0.5 }),
      r(R.room, 9, 10.4, 4.5, 4.6, { wall: "t", at: 0.5 }),
      r(R.safe, 13.5, 10.4, 4.5, 4.6, { wall: "t", at: 0.5 }),
    ],
  },
  garden: {
    w: 16,
    h: 15,
    rooms: [
      r(R.garden, 0, 0, 16, 5, undefined, true),
      r(R.living, 0, 5, 8.6, 5.8),
      r(R.kitchen, 8.6, 5, 4.4, 3.6, { wall: "b", at: 0.4 }),
      r(R.utility, 13, 5, 3, 3.6, { wall: "b", at: 0.5 }),
      r(R.hall, 8.6, 8.6, 7.4, 2.2),
      r(R.master, 0, 10.8, 4.8, 4.2, { wall: "t", at: 0.85 }),
      r(R.mbath, 4.8, 10.8, 2.6, 2.4, { wall: "e", at: 0.5 }),
      r(R.bath, 4.8, 13.2, 2.6, 1.8, { wall: "e", at: 0.5 }),
      r(R.room, 7.4, 10.8, 2.9, 4.2, { wall: "t", at: 0.5 }),
      r(R.room, 10.3, 10.8, 2.9, 4.2, { wall: "t", at: 0.5 }),
      r(R.safe, 13.2, 10.8, 2.8, 4.2, { wall: "t", at: 0.5 }),
    ],
  },
}

export const area = (p: PlanRoom) => Math.round(p.w * p.h)
export const netArea = (plan: Plan) => Math.round(plan.rooms.filter((x) => !x.out).reduce((s, x) => s + x.w * x.h, 0))
export const outArea = (plan: Plan) => Math.round(plan.rooms.filter((x) => x.out).reduce((s, x) => s + x.w * x.h, 0))

/* ------------------------------------------------------------- projects */

export type Status = "marketing" | "construction" | "delivered"
export const STATUS: Record<Status, T> = {
  marketing: ["בשיווק", "Now selling"],
  construction: ["בבנייה", "Under construction"],
  delivered: ["אוכלס", "Completed"],
}

export type AptType = {
  slug: string
  plan: keyof typeof PLANS
  name: T
  floors: T
  aspect: T
  price?: string
  left?: number
  /** a picture of this flat in particular, else the project's own */
  image?: string
}

export type Project = {
  slug: string
  name: T
  city: T
  address: T
  status: Status
  year: string
  floors: number
  homes: number
  line: T
  story: T[]
  cover: string
  images: { src: string; caption: T }[]
  types: AptType[]
  spec: [T, T][]
  near: [T, string][]
  tour?: string
}

export const PROJECTS: Project[] = [
  {
    slug: "oren",
    name: ["אורן", "Oren"],
    city: ["תל אביב", "Tel Aviv"],
    address: ["שדרות העצמאות 40, תל אביב", "40 HaAtzmaut Blvd, Tel Aviv"],
    status: "marketing",
    year: "2028",
    floors: 14,
    homes: 52,
    line: ["מגדל של 14 קומות מאבן גיר ופליז, ומרפסת עגולה בכל קומה.", "Fourteen floors of limestone and bronze, with a rounded terrace on every level."],
    story: [
      [
        "אורן עומד על שדרה רחבה, בין עצי פיקוס ותיקים לבניינים נמוכים, ולכן כמעט מכל קומה רואים מעבר לגגות. החזית עשויה רצועות אבן גיר בהירה וצלעות פליז דקות, שמצלות על הזכוכית בשעות החמות.",
        "Oren stands on a wide boulevard between old ficus trees and low buildings, so almost every floor sees past the rooftops. The facade is pale limestone banding with slim bronze fins that shade the glass through the hot hours.",
      ],
      [
        "המרפסות עוטפות את הפינות בקו מעוגל. כך כל סלון פתוח לשני כיוונים, ואף מרפסת לא מסתכלת ישר אל השכנה.",
        "The terraces wrap the corners in one rounded line, so every living room opens two ways and no terrace looks straight into a neighbour's.",
      ],
    ],
    cover: "oren-ext",
    images: [
      { src: "oren-ext", caption: ["החזית לשדרה", "The boulevard front"] },
      { src: "oren-living", caption: ["סלון, קומה 11", "Living room, level 11"] },
      { src: "oren-kitchen", caption: ["מטבח", "Kitchen"] },
      { src: "oren-bed", caption: ["חדר הורים", "Principal bedroom"] },
    ],
    types: [
      { slug: "4-rooms", plan: "4", name: ["4 חדרים", "4 rooms"], floors: ["קומות 2 עד 7", "Levels 2 to 7"], aspect: ["דרום מערב", "South west"], price: "3,980,000", left: 6, image: "oren-bed" },
      { slug: "5-rooms", plan: "5", name: ["5 חדרים", "5 rooms"], floors: ["קומות 8 עד 13", "Levels 8 to 13"], aspect: ["ארבעה כיוונים", "Four aspects"], price: "5,240,000", left: 4, image: "oren-living" },
      { slug: "penthouse", plan: "ph", name: ["פנטהאוז", "Penthouse"], floors: ["קומה 14", "Level 14"], aspect: ["כל הקומה", "The whole floor"], price: "11,900,000", left: 1, image: "oren-kitchen" },
    ],
    spec: [
      [["רצפה", "Floors"], ["אבן טרוורטין מושחזת", "Honed travertine"]],
      [["חלונות", "Glazing"], ["זכוכית משולשת, ממרצפת עד תקרה", "Triple glazed, floor to ceiling"]],
      [["גובה תקרה", "Ceiling height"], ["3.10 מ׳ נטו", "3.10 m clear"]],
      [["מטבח", "Kitchen"], ["אי שיש באורך 3.2 מ׳, חזיתות אלון", "3.2 m marble island, oak fronts"]],
      [["מיזוג", "Climate"], ["VRF, שליטה נפרדת בכל חדר", "VRF, zoned per room"]],
      [["חניה", "Parking"], ["2 מקומות ומחסן לכל דירה", "Two spaces and a store per home"]],
    ],
    near: [
      [["פארק הירקון", "Yarkon Park"], "6"],
      [["תחנת הרכבת הקלה", "Light rail station"], "3"],
      [["בית ספר יסודי", "Primary school"], "5"],
      [["חוף הים", "The beach"], "14"],
    ],
  },
  {
    slug: "nof",
    name: ["מגדל נוף", "Nof Tower"],
    city: ["גינת הדקלים", "The palm garden"],
    address: ["שדרות הדקלים 12", "12 HaDkalim Blvd"],
    status: "marketing",
    year: "2027",
    floors: 7,
    homes: 25,
    line: ["שבע קומות עם מרפסות מעוגלות, בתוך גינת דקלים.", "Seven floors of rounded balconies inside a palm garden."],
    story: [
      [
        "מגדל נוף נבנה סביב גינה. הדקלים נשתלו לפני היסודות, והבניין תוכנן כך שכל מרפסת תסתכל אל הצמרות שלהם.",
        "Nof Tower is built around a garden. The palms went in before the foundations, and the building was drawn so every balcony looks into their crowns.",
      ],
      [
        "לפרויקט יש אתר משלו, ובו בוחרים קומה על הבניין, נכנסים בטיסת רחפן ומסתובבים בתוך הדירה.",
        "The project has its own site, where you pick a floor on the building, fly in by drone and look around inside the flat.",
      ],
    ],
    cover: "nof-ext",
    images: [
      { src: "nof-ext", caption: ["הבניין מהגינה", "The building from the garden"] },
      { src: "nof-4", caption: ["סלון, 4 חדרים", "Living room, 4 rooms"] },
      { src: "nof-kitchen", caption: ["מטבח", "Kitchen"] },
      { src: "nof-view-low", caption: ["מהמרפסת", "From the balcony"] },
    ],
    types: [
      { slug: "3-rooms", plan: "3", name: ["3 חדרים", "3 rooms"], floors: ["קומות 1 עד 6", "Levels 1 to 6"], aspect: ["מזרח", "East"], price: "2,690,000", left: 5, image: "nof-cut-3" },
      { slug: "4-rooms", plan: "4", name: ["4 חדרים", "4 rooms"], floors: ["קומות 1 עד 6", "Levels 1 to 6"], aspect: ["דרום מזרח", "South east"], price: "3,240,000", left: 7, image: "nof-cut-4" },
      { slug: "5-rooms", plan: "5", name: ["5 חדרים", "5 rooms"], floors: ["קומות 1 עד 6", "Levels 1 to 6"], aspect: ["דרום מערב", "South west"], price: "3,890,000", left: 4, image: "nof-cut-5" },
      { slug: "penthouse", plan: "ph", name: ["פנטהאוז", "Penthouse"], floors: ["קומה 7", "Level 7"], aspect: ["כל הקומה", "The whole floor"], price: "7,400,000", left: 1, image: "nof-cut-ph" },
    ],
    spec: [
      [["רצפה", "Floors"], ["פורצלן 120 על 120", "120 cm porcelain"]],
      [["חלונות", "Glazing"], ["אלומיניום שחור, זכוכית כפולה", "Black aluminium, double glazed"]],
      [["גובה תקרה", "Ceiling height"], ["2.90 מ׳ נטו", "2.90 m clear"]],
      [["מטבח", "Kitchen"], ["משטח אבן, חזיתות אלון", "Stone top, oak fronts"]],
      [["גינה", "Garden"], ["1.2 דונם משותפים", "1.2 dunams shared"]],
      [["חניה", "Parking"], ["חניה ומחסן לכל דירה", "A space and a store per home"]],
    ],
    near: [
      [["הגן הקהילתי", "Community garden"], "2"],
      [["מרכז מסחרי", "Shopping centre"], "7"],
      [["בית ספר", "School"], "6"],
      [["תחנת רכבת", "Rail station"], "12"],
    ],
    tour: "https://tower-site-razor3.vercel.app",
  },
  {
    slug: "alon",
    name: ["אלון", "Alon"],
    city: ["רמת השרון", "Ramat HaSharon"],
    address: ["רחוב האלונים 8, רמת השרון", "8 HaAlonim St, Ramat HaSharon"],
    status: "construction",
    year: "2027",
    floors: 6,
    homes: 14,
    line: ["בניין בוטיק לבן עם רפפות אלון, ברחוב שקט מתחת לעצים.", "A white boutique building with oak screens, on a quiet street under the trees."],
    story: [
      [
        "ארבע־עשרה דירות בלבד, שתיים בקומה. הבניין לוקח מהבאוהאוס את פסי המרפסות הארוכים, ומוסיף רפפות אלון שמסננות את אור הבוקר.",
        "Fourteen homes, two to a floor. The building takes its long balcony bands from Bauhaus and adds oak screens that filter the morning light.",
      ],
      [
        "השלד הושלם בנובמבר, ועבודות הגמר מתחילות בקומות התחתונות. עדכון מהאתר נשלח לרוכשים פעם בחודש.",
        "The frame topped out in November and finishing starts on the lower floors. Buyers get a site update once a month.",
      ],
    ],
    cover: "alon-ext",
    images: [
      { src: "alon-ext", caption: ["החזית לרחוב", "The street front"] },
      { src: "alon-living", caption: ["סלון ופינת אוכל", "Living and dining"] },
      { src: "alon-kitchen", caption: ["מטבח טראצו", "Terrazzo kitchen"] },
      { src: "alon-bath", caption: ["רחצה", "Bathroom"] },
    ],
    types: [
      { slug: "3-rooms", plan: "3", name: ["3 חדרים", "3 rooms"], floors: ["קומות 1 עד 5", "Levels 1 to 5"], aspect: ["מזרח", "East"], price: "3,150,000", left: 2, image: "alon-kitchen" },
      { slug: "4-rooms", plan: "4", name: ["4 חדרים", "4 rooms"], floors: ["קומות 1 עד 5", "Levels 1 to 5"], aspect: ["מערב", "West"], price: "3,870,000", left: 3, image: "alon-living" },
      { slug: "penthouse", plan: "ph", name: ["פנטהאוז", "Penthouse"], floors: ["קומה 6", "Level 6"], aspect: ["גג מגונן", "Planted roof"], price: "8,300,000", left: 0, image: "alon-bath" },
    ],
    spec: [
      [["רצפה", "Floors"], ["פרקט אלון בלוחות רחבים", "Wide plank oak"]],
      [["חלונות", "Glazing"], ["פס חלונות אופקי רציף", "Continuous horizontal band"]],
      [["גובה תקרה", "Ceiling height"], ["2.95 מ׳ נטו", "2.95 m clear"]],
      [["מטבח", "Kitchen"], ["טראצו לבן, חזיתות אלון בהיר", "White terrazzo, pale oak"]],
      [["רחצה", "Bathroom"], ["מיקרוטופינג, אמבטיית אבן", "Microcement, stone bath"]],
      [["חניה", "Parking"], ["חניה תת־קרקעית ומחסן", "Underground space and store"]],
    ],
    near: [
      [["פארק הנחל", "The stream park"], "4"],
      [["מרכז העיר", "Town centre"], "9"],
      [["גן ילדים", "Kindergarten"], "3"],
      [["תחנת רכבת", "Rail station"], "11"],
    ],
  },
  {
    slug: "tamar",
    name: ["תמר", "Tamar"],
    city: ["כפר סבא", "Kfar Saba"],
    address: ["רחוב התמרים 3, כפר סבא", "3 HaTmarim St, Kfar Saba"],
    status: "delivered",
    year: "2025",
    floors: 4,
    homes: 48,
    line: ["שלושה בניינים נמוכים סביב גינה ובריכה משותפות.", "Three low buildings around a shared garden and pool."],
    story: [
      [
        "תמר אוכלס בקיץ 2025. שלושה בניינים מאבן חול ועץ יושבים סביב גינה של דונם וחצי, עם בריכה, שבילי חצץ ועצי זית שהועברו מהמגרש עצמו.",
        "Tamar was handed over in summer 2025. Three buildings of sandstone and timber sit around a dunam and a half of garden, with a pool, gravel paths and olive trees moved from the plot itself.",
      ],
      [
        "בדירות הגן הסלון נפתח ישר אל הדשא, ובקומה העליונה לכל דירה יש מרפסת גג עם פרגולה.",
        "Garden homes open the living room straight onto the lawn, and every top floor home has a roof terrace under a pergola.",
      ],
    ],
    cover: "tamar-ext",
    images: [
      { src: "tamar-ext", caption: ["הגינה והבריכה", "The garden and pool"] },
      { src: "tamar-living", caption: ["דירת גן", "Garden home"] },
      { src: "tamar-kids", caption: ["חדר ילדים", "Children's room"] },
      { src: "tamar-roof", caption: ["מרפסת גג", "Roof terrace"] },
    ],
    types: [
      { slug: "garden", plan: "garden", name: ["דירת גן 5 חדרים", "5 room garden home"], floors: ["קומת קרקע", "Ground floor"], aspect: ["אל הגינה", "Onto the garden"], left: 0, image: "tamar-living" },
      { slug: "4-rooms", plan: "4", name: ["4 חדרים", "4 rooms"], floors: ["קומות 1 עד 3", "Levels 1 to 3"], aspect: ["אל הבריכה", "Onto the pool"], left: 0, image: "tamar-kids" },
      { slug: "roof", plan: "ph", name: ["דירת גג", "Rooftop home"], floors: ["קומה 4", "Level 4"], aspect: ["פרגולה ונוף", "Pergola and view"], left: 0, image: "tamar-roof" },
    ],
    spec: [
      [["רצפה", "Floors"], ["אבן חול, ממשיכה אל הגינה", "Sandstone, carried into the garden"]],
      [["חלונות", "Glazing"], ["דלתות הזזה בכל רוחב הסלון", "Sliders the width of the living room"]],
      [["גובה תקרה", "Ceiling height"], ["2.85 מ׳ נטו", "2.85 m clear"]],
      [["גינה", "Garden"], ["1.5 דונם, בריכה של 18 מ׳", "1.5 dunams, an 18 m pool"]],
      [["תקרה", "Ceiling"], ["עץ בסלון", "Timber in the living room"]],
      [["חניה", "Parking"], ["2 מקומות לכל דירה", "Two spaces per home"]],
    ],
    near: [
      [["פארק כפר סבא", "Kfar Saba Park"], "5"],
      [["בית ספר", "School"], "4"],
      [["מרכז מסחרי", "Shopping centre"], "6"],
      [["כביש 4", "Highway 4"], "8"],
    ],
  },
]

export const project = (slug: string) => PROJECTS.find((p) => p.slug === slug)

export const COMPANY = {
  email: "hello@madebyraz.co.il",
  office: ["רחוב הברזל 30, תל אביב", "30 HaBarzel St, Tel Aviv"] as T,
  hours: ["א׳ עד ה׳, 9:00 עד 18:00", "Sun to Thu, 9:00 to 18:00"] as T,
}

/** `src` is a name in public/img; screens under 900px get the -sm file */
export const img = (name: string, small = false) => `/img/${name}${small ? "-sm" : ""}.webp`
