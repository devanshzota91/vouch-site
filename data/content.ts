import type { SourceId } from "./sources";

export type Stat = { value: string; label: string; src: SourceId[] };
export type BarRow = { label: string; value: number; display: string; src: SourceId[]; alt?: boolean };
export type Cited = { text: string; src: SourceId[] };

export const pages = [
  { href: "/", label: "Home", short: "Home" },
  { href: "/market", label: "The market", short: "Market" },
  { href: "/evidence", label: "Does AI styling sell?", short: "Evidence" },
  { href: "/rivals", label: "Myntra, Ajio, Glance", short: "Rivals" },
  { href: "/closet-apps", label: "Closet apps worldwide", short: "Closet apps" },
  { href: "/pricing", label: "Will India pay?", short: "Pricing" },
  { href: "/questions", label: "Big questions", short: "Questions" },
] as const;

/* ---------- Market ---------- */
export const marketStats: Stat[] = [
  { value: "~$11B", label: "India's online fashion market today, projected ~25% a year to $35B by 2028", src: ["entrepreneur"] },
  { value: "52%", label: "Gen Z share of Amazon Fashion India shoppers, up from about 30% two years earlier", src: ["apparelGenZ"] },
  { value: "~Half", label: "of Myntra's customers are Gen Z, per its CEO", src: ["myntraGenZ"] },
];

export const growthBars: BarRow[] = [
  { label: "Entrepreneur India, to 2028", value: 25, display: "~25%", src: ["entrepreneur"] },
  { label: "Technavio, 2025–30", value: 21.1, display: "21.1%", src: ["technavio"], alt: true },
  { label: "Credence, 2025–35", value: 18.31, display: "18.3%", src: ["credence"], alt: true },
];

export const marketWhy: Cited[] = [
  { text: "Gen Z makes up 40–45% of India's e-retail shoppers overall.", src: ["clickpost"] },
  { text: "A Redseer projection has the cohort driving about half of India's fashion market by 2030.", src: ["redseer"] },
];

/* ---------- Evidence ---------- */
export const evidence: { big: string; text: string; src: SourceId[]; note: string }[] = [
  { big: "₹2,000 → ₹3,500", text: "Average order value at The Bear House after adding Glance's AI styling agent; returns fell 20% with Glance try-on.", src: ["bearHouse"], note: "Indian apparel brand, stated at an Inc42 event" },
  { big: "2x conversion", text: "On Myntra Beauty makeup products using virtual try-on, with 1.5x higher consideration.", src: ["myntraBeauty"], note: "Indian platform, beauty category" },
  { big: "+63% conversion", text: "Maybelline on Amazon.in with a lipstick finder and virtual try-on, 2024–25 campaign.", src: ["maybelline"], note: "India, beauty, advertiser case study" },
  { big: "2.77x conversion", text: "Shoppers using Metail try-on at abof (Aditya Birla) converted 2.77x more and spent 3x more.", src: ["abof"], note: "Indian apparel, vendor case study, older" },
  { big: "~27% conversion lift", text: "Average across Dopplr's Indian brand clients, with returns down up to 37%.", src: ["dopplr"], note: "Vendor-reported" },
  { big: "+46% buyer conversion", text: "FILA India footwear pages with Dopplr 3D try-on, across ~400,000 sessions.", src: ["fila"], note: "Vendor case study" },
];

/* ---------- Rivals ---------- */
export type Launch = { who: "Myntra" | "Ajio" | "Glance" | "General AI"; when: string; text: string; src: SourceId[] };
export const launches: Launch[] = [
  { who: "Myntra", when: "2023–24", text: "Launched MyFashionGPT, the Maya conversational shopping assistant and the MyStylist personal stylist.", src: ["myntraMS"] },
  { who: "Myntra", when: "2026", text: "Contextual Styling Suite pairs looks across the catalogue in real time.", src: ["myntraSuite"] },
  { who: "Myntra", when: "Jul 2026", text: "\u201cTry it on Me\u201d rolling out to show outfits on the shopper's own photo; Maya has a 25% repeat interaction rate among engaged users.", src: ["myntraAI"] },
  { who: "Ajio", when: "May 2025", text: "ZIP, a conversational AI shopping assistant built on Fynd Kaily, went live; product discovery is 38% of its conversations.", src: ["ajioZip"] },
  { who: "Ajio", when: "2023", text: "Visual search with ViSenze: about 1 in 5 shoppers arriving via visual search convert.", src: ["ajioVisual"] },
  { who: "Glance", when: "Feb 2025", text: "Glance AI app tested in the US; affiliate model with 400 partner sites; India rollout planned.", src: ["glanceTC"] },
  { who: "Glance", when: "May 2025", text: "Glance AI launched: upload a selfie, get AI-styled shoppable looks; rolled out in India.", src: ["glanceLaunch", "glanceIndia"] },
  { who: "Glance", when: "Jun 2025", text: "$200M investment behind Glance AI; on Samsung Galaxy lock screens in the US.", src: ["glanceSamsung"] },
  { who: "General AI", when: "Dec 2025", text: "Google's apparel \u201ctry it on\u201d tool arrives in India across Search and Shopping.", src: ["googleTryOn"] },
  { who: "General AI", when: "Oct 2026", text: "ChatGPT launches virtual try-on globally from a selfie or full-body photo.", src: ["chatgptTryOn"] },
];

/* ---------- Closet apps ---------- */
export const comps: { name: string; rows: { k: string; v: string; src: SourceId[] }[] }[] = [
  {
    name: "Alta (New York)",
    rows: [
      { k: "Funding", v: "$11M seed led by Menlo Ventures, June 2025; $20M Series A pre-empted by Forerunner, Oct 2026", src: ["altaSeed", "altaA"] },
      { k: "Users", v: "Not disclosed", src: [] },
      { k: "Product", v: "Styles from your closet plus new items, with avatar try-on, using a dozen-plus in-house fashion models", src: ["altaSeed"] },
      { k: "Business model", v: "Consumer app plus B2B: powers AI outfits and avatars inside Rent the Runway, where engagement is 35%; embedded on Public School's site", src: ["altaA", "altaCB"] },
    ],
  },
  {
    name: "Whering (London)",
    rows: [
      { k: "Funding", v: "$7M seed led by eBay Ventures and Google AI Futures Fund, July 2026; about $14M total", src: ["whering"] },
      { k: "Users", v: "10M+ globally, mostly Gen Z", src: ["whering"] },
      { k: "Product", v: "Digital wardrobe, outfit suggestions, wear tracking; virtual try-on on the roadmap", src: ["whering"] },
      { k: "Business model", v: "Freemium plus a cut of sales from recommendations; App Store lists credit packs from $2.99 to $12.99 and a $4.99 Outfit Maker", src: ["wheringModel", "wheringStore"] },
    ],
  },
  {
    name: "Reference price point",
    rows: [
      { k: "Cladwell", v: "$7.99 a month for unlimited outfits and wardrobe analytics", src: ["cladwell"] },
      { k: "Read-across", v: "About ₹700 at today's rates, five times Spotify India's ₹139. Western pricing won't port straight to India.", src: [] },
    ],
  },
];

/* ---------- Pricing ---------- */
export const payStats: Stat[] = [
  { value: "$1B+", label: "India in-app purchase revenue in 2025; projected $1.25B in 2026", src: ["sensorApr"] },
  { value: "$345M", label: "Record quarterly consumer app spending, Q2 2026, up 35% year on year", src: ["sensorJul"] },
  { value: "$0.03", label: "Revenue per download in India, vs over $0.20 in Southeast Asia and Latin America", src: ["sensorApr"] },
  { value: "54%", label: "of surveyed mobile users pay for video content", src: ["lumikai"] },
];

export const priceLadder: BarRow[] = [
  { label: "Spotify Student", value: 69, display: "₹69", src: ["spotify"] },
  { label: "Spotify Premium Standard", value: 139, display: "₹139", src: ["spotify"] },
  { label: "Spotify Platinum", value: 299, display: "₹299", src: ["spotify"] },
  { label: "ChatGPT Go (list price)", value: 399, display: "₹399", src: ["chatgptGo"] },
];

/* ---------- Questions ---------- */
export type Question = { title: string; forV: Cited[]; against: Cited[]; take: string };
export const questions: Question[] = [
  {
    title: "Will Indians pay?",
    forV: [
      { text: "India's in-app purchase revenue passed $1B in 2025 and is projected at $1.25B in 2026.", src: ["sensorApr"] },
      { text: "Q2 2026 consumer app spending hit a record $345M, up 35% year on year.", src: ["sensorJul"] },
      { text: "54% of surveyed mobile users pay for video, a third through monthly plans.", src: ["lumikai"] },
      { text: "Whering and Alta show the category can earn from brands and commissions, not only subscriptions.", src: ["altaA", "wheringModel"] },
    ],
    against: [
      { text: "India earns about $0.03 per download, against over $0.20 in Southeast Asia and Latin America.", src: ["sensorApr"] },
      { text: "Much of India's app spend goes to global subscription products.", src: ["techRepublic"] },
      { text: "OpenAI made its ₹399 ChatGPT Go plan free for a year in India; coverage noted paid growth there had been hard.", src: ["chatgptFree", "chatgptGo"] },
      { text: "Spotify cut India prices 30% in May 2026; India has about 14M paid music subscriptions against 200M+ paid video subscribers.", src: ["spotify", "eyMusic"] },
    ],
    take: "The pattern so far: Indians pay for things they use daily, at low prices. Closet apps abroad lean on shopping commissions and brand deals rather than subscriptions alone.",
  },
  {
    title: "Will ChatGPT make Vouch obsolete?",
    forV: [
      { text: "General assistants hold no item-level record of what you own; ChatGPT's try-on works from shopping results or uploaded images.", src: ["chatgptTryOn"] },
      { text: "Alta closed a $20M Series A three weeks after ChatGPT launched try-on on 1 October 2026.", src: ["altaFortune", "chatgptTryOn"] },
      { text: "Alta trains a dozen-plus fashion-specific models in-house, and Whering reached 10M users despite free general AI.", src: ["altaSeed", "whering"] },
      { text: "Glance found users still wanted to browse and compare rather than accept a single AI answer.", src: ["glanceCloud"] },
    ],
    against: [
      { text: "ChatGPT now has virtual try-on globally and can build complete outfits from a style description.", src: ["chatgptTryOn"] },
      { text: "It stores a reference photo for reuse across shopping sessions, a step toward a persistent profile.", src: ["chatgptPhoto"] },
      { text: "Google's try-on has been live in India since December 2025, and ChatGPT Go was free for Indian users.", src: ["googleTryOn", "chatgptFree"] },
      { text: "Cataloguing a closet takes time and is a top user complaint; if AI can infer a closet from photos, that edge shrinks.", src: ["justStyle"] },
    ],
    take: "The deciding factor is whether people keep a closet up to date. A general assistant can dress you in something new; knowing what is already on your rail, from kurtas to festive wear, is the harder part.",
  },
  {
    title: "Will Myntra build this?",
    forV: [
      { text: "Myntra's AI tools start from its catalogue, pairing looks across products it sells; it only sees what was bought on Myntra.", src: ["myntraSuite"] },
      { text: "A neutral closet spans every store, offline buys and gifts; no single marketplace has that.", src: [] },
      { text: "Incumbents back closet apps too: eBay Ventures led Whering's round, and Rent the Runway embeds Alta.", src: ["whering", "altaA"] },
    ],
    against: [
      { text: "Myntra already ships the pieces: MyFashionGPT, Maya, MyStylist, a styling suite and \u201cTry it on Me\u201d.", src: ["myntraMS", "myntraSuite", "myntraAI"] },
      { text: "About half of Myntra's customers are Gen Z, the same users Vouch targets.", src: ["myntraGenZ"] },
      { text: "Maya shows a 25% repeat rate among engaged users; Ajio's ZIP and Glance AI compete for the same moment.", src: ["myntraAI", "ajioZip", "glanceLaunch"] },
    ],
    take: "Myntra can copy features, but a store has little reason to recommend what you already own or something from a rival. A closet that sits above every store is a different kind of product.",
  },
];

/* ---------- Closet check toy (sample data, not Vouch's model) ---------- */
export const closetItems = ["White shirt", "Blue jeans", "Black trousers", "Denim jacket", "Kurta", "Palazzo pants", "White sneakers", "Kolhapuri sandals"] as const;
export const cartItems: Record<string, string[]> = {
  "Printed dupatta": ["Kurta", "Palazzo pants", "White shirt", "Kolhapuri sandals"],
  "Linen blazer": ["White shirt", "Black trousers", "Blue jeans", "White sneakers"],
  "Graphic tee": ["Blue jeans", "Denim jacket", "Black trousers", "White sneakers"],
  "Sequin saree": [],
};
