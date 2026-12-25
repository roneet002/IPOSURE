// MoneyNaama — database seed (dev)
// Run: node scripts/seed.mjs   (requires MariaDB running; see .env for credentials)
// Wipes and re-inserts demo data. Do NOT run on production.
// NOTE: sab data fictional dummy hai (koi real company/registrar naam nahi). Dates seed-run
//       din ke relative generate hoti hain, taaki open/upcoming/listed sections hamesha sahi dikhein.
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env manually (simple parser)
const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "iposure",
  charset: "utf8mb4",
});

console.log("Connected. Seeding iposure database...");

// ---- date helper: local-timezone "YYYY-MM-DD" offset from today ----
const NOW = new Date();
const dstr = (off) => {
  const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + off);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// ---- wipe (FK-safe order) ----
for (const t of ["subscriptions","performances","events","timelines","news","podcasts","faqs","glossary","learn","subscribers","ipos","users","settings"]) {
  await conn.query(`DELETE FROM ${t}`);
}
await conn.query("ALTER TABLE ipos AUTO_INCREMENT = 1");
await conn.query("ALTER TABLE users AUTO_INCREMENT = 1");

// ---- users ----
const users = [
  { name: "Super Admin", email: "superadmin@moneynaama.com", role: "superadmin", pass: "Superadmin@123" },
  { name: "Site Admin", email: "admin@moneynaama.com", role: "admin", pass: "Admin@123" },
  { name: "Content Editor", email: "editor@moneynaama.com", role: "editor", pass: "Editor@123" },
];
for (const u of users) {
  const hash = await bcrypt.hash(u.pass, 10);
  await conn.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)",
    [u.name, u.email, hash, u.role]
  );
}
console.log("users: 3 seeded (superadmin@moneynaama.com / admin@moneynaama.com / editor@moneynaama.com)");

// ---- settings ----
const settings = [
  ["site_name", "MoneyNaama"],
  ["tagline", "IPO • NEWS • LISTING"],
  ["hero_eyebrow.en", "IPO • LISTING — SIMPLIFIED"],
  ["hero_eyebrow.hi", "IPO • लिस्टिंग — सरल भाषा में"],
  ["hero_title.en", "Har IPO, ek saaf-saaf page."],
  ["hero_title.hi", "हर IPO, एक साफ-साफ पेज।"],
  ["hero_subtitle.en", "MoneyNaama par open IPOs, upcoming issues aur listing gains — calm layout me, taaki aap bina noise ke decide kar sakein."],
  ["hero_subtitle.hi", "MoneyNaama पर ओपन IPO, आने वाले इश्यू और लिस्टिंग गेन — शांत लेआउट में, ताकि आप बिना शोर के फैसला कर सकें।"],
  ["hero_cta_primary.en", "Explore Open IPOs"],
  ["hero_cta_primary.hi", "ओपन IPO देखें"],
  ["hero_cta_secondary.en", "Listing Performance"],
  ["hero_cta_secondary.hi", "लिस्टिंग परफॉर्मेंस"],
  ["announcement_bar", ""],
  ["footer_about.en", "MoneyNaama — IPO, listing aur market ki simple, honest jaankari. Har IPO ka ek saaf-saaf page."],
  ["footer_about.hi", "MoneyNaama — IPO, लिस्टिंग और मार्केट की सरल, ईमानदार जानकारी। हर IPO का एक साफ-साफ पेज।"],
  ["newsletter_title.en", "Daily IPO alert chahiye?"],
  ["newsletter_title.hi", "रोज़ाना IPO अलर्ट चाहिए?"],
  ["newsletter_subtitle.en", "Har subah open IPOs ka short summary — bina spam ke."],
  ["newsletter_subtitle.hi", "हर सुबह ओपन IPO का छोटा सारांश — बिना स्पैम के।"],
  ["contact_email", "hello@moneynaama.com"],
  ["contact_phone", ""],
  ["contact_address", ""],
  ["socials", JSON.stringify({ twitter: "", youtube: "", spotify: "", telegram: "" })],
  ["disclaimer.en", "Disclaimer: MoneyNaama ke data sirf jaankari ke liye hain — yeh investment advice nahi hai. Invest karne se pehle RHP/prospectus padhein."],
  ["disclaimer.hi", "अस्वीकरण: MoneyNaama का डेटा केवल जानकारी के लिए है — यह निवेश सलाह नहीं है। निवेश से पहले RHP/प्रॉस्पेक्टस पढ़ें।"],
  ["seo_title.en", "MoneyNaama — Mainboard IPO List, Allotment & Listing Performance"],
  ["seo_title.hi", "MoneyNaama — मेनबोर्ड IPO लिस्ट, अलॉटमेंट और लिस्टिंग परफॉर्मेंस"],
  ["seo_description.en", "MoneyNaama brings every Mainboard IPO on one clean page — open issues, upcoming IPOs, allotment status, calendar and listing performance."],
  ["seo_description.hi", "MoneyNaama हर मेनबोर्ड IPO को एक साफ पेज पर लाता है — ओपन इश्यू, अपकमिंग IPO, अलॉटमेंट स्टेटस, कैलेंडर और लिस्टिंग परफॉर्मेंस।"],
];
for (const [k, v] of settings) {
  await conn.query("INSERT INTO settings (skey, sval) VALUES (?,?)", [k, v]);
}
console.log("settings: seeded");

// ---- IPOs (fictional) ----
// [name, slug, cat, industry, tag, priceMin, priceMax, lot, issueCr, openOff, closeOff, allotOff, listOff, status, about, website, registrar]
// Offsets = days relative to seed-run date. Open IPOs straddle today; upcoming open in future; listed already listed.
const REG_A = "Meridian Registrar Services";
const REG_B = "EquityLine Registrars";
const REG_C = "Corpus Registry Ltd";
const ipos = [
  // OPEN now (6)
  ["Shine Solar Fab", "shine-solar-fab", "mainboard", "Solar", "hot", 118, 124, 120, 210, -2, 2, 6, 9, "open",
    "Solar module manufacturer with an order book of 1.4 GW across utility and rooftop segments.", "https://example.com/shine-solar", REG_A],
  ["Urban Spice Foods", "urban-spice-foods", "sme", "FMCG", "new", 92, 97, 150, 48, -2, 2, 6, 9, "open",
    "Packaged spices and ready-to-cook mixes brand with a strong north-India retail network.", "https://example.com/urban-spice", REG_B],
  ["Nexa Logistics Co.", "nexa-logistics-co", "mainboard", "Logistics", "hot", 201, 212, 70, 620, -1, 3, 7, 10, "open",
    "Pan-India express logistics and warehousing player serving e-commerce and industrial clients.", "https://example.com/nexa-logistics", REG_C],
  ["BrightPay Fintech", "brightpay-fintech", "mainboard", "Fintech", "trending", 340, 358, 41, 1450, -1, 3, 7, 10, "open",
    "Payment gateway and merchant solutions provider processing over ₹90,000 Cr annually.", "https://example.com/brightpay", REG_B],
  ["GreenLeaf Agro", "greenleaf-agro", "sme", "Agriculture", "value", 68, 72, 200, 36, 0, 4, 8, 12, "open",
    "Agri-produce processor and exporter focused on dehydrated vegetables and spices.", "https://example.com/greenleaf-agro", REG_A],
  ["CloudNest Digital", "cloudnest-digital", "mainboard", "IT Services", "tech", 155, 163, 90, 380, 0, 5, 9, 13, "open",
    "Cloud migration and managed services company with 300+ enterprise customers.", "https://example.com/cloudnest", REG_C],
  // LISTED recently (7) — feed recently-listed + performance
  ["Sharma Energy", "sharma-energy", "mainboard", "Power", null, 165, 180, 83, 540, -25, -23, -20, -18, "listed",
    "Independent power producer with 1.2 GW of operating renewable capacity.", "https://example.com/sharma-energy", REG_A],
  ["City Infra", "city-infra", "mainboard", "Infrastructure", null, 132, 145, 103, 410, -24, -22, -19, -16, "listed",
    "Urban infrastructure EPC contractor with roads, water and metro packages.", "https://example.com/city-infra", REG_B],
  ["Skyline Tiles Ltd.", "skyline-tiles", "mainboard", "Building Materials", null, 106, 112, 133, 260, -22, -20, -17, -14, "listed",
    "Ceramic and vitrified tile manufacturer with two plants in Gujarat.", "https://example.com/skyline-tiles", REG_C],
  ["PureDairy Organics", "puredairy-organics", "mainboard", "FMCG", null, 80, 84, 178, 220, -20, -18, -15, -12, "listed",
    "Organic dairy and value-added milk products brand.", "https://example.com/puredairy", REG_A],
  ["VoltEdge Mobility", "voltedge-mobility", "mainboard", "EV Components", null, 188, 198, 75, 610, -18, -16, -13, -10, "listed",
    "EV powertrain and battery management systems supplier.", "https://example.com/voltedge", REG_B],
  ["Mehta Jewels Co.", "mehta-jewels", "mainboard", "Jewellery", null, 138, 145, 103, 190, -16, -14, -11, -8, "listed",
    "Gold and diamond jewellery retailer with 28 stores in west India.", "https://example.com/mehta-jewels", REG_C],
  ["FreshKart Retail", "freshkart-retail", "sme", "Retail", null, 72, 76, 197, 62, -14, -12, -9, -5, "listed",
    "Grocery and fresh-produce retail chain across tier-2 cities.", "https://example.com/freshkart", REG_A],
  // UPCOMING (3)
  ["Riverline Infra", "riverline-infra", "mainboard", "Infrastructure", null, 180, 190, 78, 420, 5, 8, 12, 15, "upcoming",
    "Road & EPC orders in 4 states. Issue size approx. ₹420 Cr.", "https://example.com/riverline", REG_B],
  ["Aroma Home Care", "aroma-home-care", "sme", "Consumer", null, 88, 92, 160, 44, 7, 10, 14, 17, "upcoming",
    "D2C cleaning & care brand with 1,200+ retail touchpoints.", "https://example.com/aroma", REG_A],
  ["Orbit Precision Parts", "orbit-precision-parts", "mainboard", "Auto Components", null, 265, 279, 53, 480, 9, 13, 16, 19, "upcoming",
    "Auto & defence components. Strong export mix.", "https://example.com/orbit", REG_C],
];

const ipoIds = {};
const ipoDates = {};
for (const [name, slug, cat, industry, tag, pmin, pmax, lot, issue, oO, cO, aO, lO, status, about, website, reg] of ipos) {
  const open = dstr(oO), close = dstr(cO), allot = dstr(aO), list = dstr(lO);
  ipoDates[slug] = { open, close, allot, list };
  const [r] = await conn.query(
    `INSERT INTO ipos (name, slug, category, industry, tag, price_min, price_max, lot_size, issue_size_cr,
       open_date, close_date, allotment_date, listing_date, status, about, website, registrar,
       drhp_filed, watchlist)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [name, slug, cat, industry, tag, pmin, pmax, lot, issue, open, close, allot, list, status, about, website, reg,
     status === "upcoming" && name === "Riverline Infra" ? 1 : 0,
     status === "upcoming" && name === "Orbit Precision Parts" ? 1 : 0]
  );
  ipoIds[slug] = r.insertId;
}
console.log(`ipos: ${ipos.length} seeded (dates relative to ${dstr(0)})`);

// ---- subscriptions (open IPOs) ----
const subs = [
  ["brightpay-fintech", 11.76, 12.4, 9.2, 13.1],
  ["shine-solar-fab", 8.42, 7.1, 10.6, 8.9],
  ["nexa-logistics-co", 6.05, 5.2, 6.8, 6.4],
  ["urban-spice-foods", 4.18, 2.9, 6.1, 3.9],
  ["cloudnest-digital", 3.61, 4.8, 2.9, 3.4],
  ["greenleaf-agro", 2.94, 1.8, 4.2, 2.6],
];
for (const [slug, total, qib, nii, rii] of subs) {
  await conn.query(
    "INSERT INTO subscriptions (ipo_id, total, qib, nii, rii) VALUES (?,?,?,?,?)",
    [ipoIds[slug], total, qib, nii, rii]
  );
}
console.log("subscriptions: seeded");

// ---- performances (listed IPOs) ----
const perfs = [
  ["sharma-energy", 180, 226, 25.6, 248, 37.8],
  ["city-infra", 145, 176, 21.4, 162, 11.7],
  ["skyline-tiles", 112, 141.2, 26.07, 141.2, 26.07],
  ["puredairy-organics", 84, 92.4, 10.0, 92.4, 10.0],
  ["voltedge-mobility", 198, 187.1, -5.51, 165, -16.7],
  ["mehta-jewels", 145, 176.8, 21.93, 176.8, 21.93],
  ["freshkart-retail", 76, 81.3, 6.97, 81.3, 6.97],
];
for (const [slug, ip, lp, lg, cp, gi] of perfs) {
  await conn.query(
    "INSERT INTO performances (ipo_id, issue_price, listing_price, listing_gain_pct, current_price, gain_from_issue_pct, listed_on) VALUES (?,?,?,?,?,?,?)",
    [ipoIds[slug], ip, lp, lg, cp, gi, ipoDates[slug].list]
  );
}
console.log("performances: seeded");

// ---- calendar events (from every IPO's dates) ----
const evs = [];
for (const slug of Object.keys(ipoDates)) {
  const { open, close, allot, list } = ipoDates[slug];
  evs.push([ipoIds[slug], open, "open"]);
  evs.push([ipoIds[slug], close, "close"]);
  evs.push([ipoIds[slug], allot, "allotment"]);
  evs.push([ipoIds[slug], list, "listing"]);
}
for (const e of evs) {
  await conn.query(
    "INSERT INTO events (ipo_id, event_date, event_type) VALUES (?,?,?) ON DUPLICATE KEY UPDATE event_type = event_type",
    e
  );
}
console.log(`events: ${evs.length} seeded`);

// ---- allotment timelines (3 recently listed) ----
const steps = [
  [1, "Basis of Allotment", "Allotment ka base decide hota hai"],
  [2, "Refunds", "Non-allotted amount unblock hota hai"],
  [3, "Demat Credit", "Allotted shares demat me aate hain"],
  [4, "Listing", "Shares exchange par list hote hain"],
];
for (const slug of ["sharma-energy", "city-infra", "skyline-tiles"]) {
  for (const [no, name, desc] of steps) {
    await conn.query(
      "INSERT INTO timelines (ipo_id, step_no, step_name, step_desc, step_status, done_date) VALUES (?,?,?,?,?,?)",
      [ipoIds[slug], no, name, desc, "done", ipoDates[slug].allot]
    );
  }
}
console.log("timelines: seeded");

// ---- news ----
const news = [
  ["ipo", "December IPO calendar gets busier: six issues line up in one week",
    "december-ipo-calendar-gets-busier-six-issues-line-up-in-one-week",
    "Mainboard and SME issues are crowding the first two weeks. Here is how to read price bands, lot sizes and subscription numbers without rushing.",
    "December has started with six IPOs opening in the first week alone — four on the mainboard and two on the SME segment. That means more choices, but also more homework. Before applying, check the price band, lot size and minimum investment. Then track the subscription numbers category-wise — QIB, NII and retail.\n\nThe busiest window is when four issues overlap. If you have a limited budget, prioritise the issue with the strongest anchor book, better financials and a reasonable valuation — not just the one everyone is talking about.",
    null, `${dstr(-2)} 09:42:00`],
  ["finance", "New IPO application rules: what first-time applicants should check",
    "new-ipo-application-rules-what-first-time-applicants-should-check",
    "Small changes in mandate, cut-off price and lot selection can decide whether an application goes through. A short checklist before you tap apply.",
    "For first-time applicants, the application flow has a few checkpoints that decide success. First, verify that your UPI mandate is approved before the window closes — an unapproved mandate means a rejected application even if you filled everything else correctly. Second, choose cut-off price if you want the maximum chance of allotment in the retail category; bidding below the final price band can disqualify your bid.\n\nThird, stick to one application per PAN across all categories. Multiple applications under the same PAN lead to rejection. Finally, keep your application number safe — you will need it for allotment checks after the basis of allotment is finalised.",
    null, `${dstr(-3)} 08:15:00`],
  ["ipo", "Subscription numbers: how to read QIB, NII and retail demand",
    "subscription-numbers-how-to-read-qib-nii-and-retail-demand",
    "Issue kitni baar cover hua — teeno categories ka alag-alag matlab hota hai. Yahan simple bhasha me samjha gaya hai.",
    "Subscription numbers batate hain ki ek issue kitni baar cover hua — lekin teeno categories ko alag-alag padhna chahiye. QIB (qualified institutional buyers) ki strong participation ka matlab hai institutions ne due diligence ki hai. NII demand high hone par aksar retail subscription bhi bharti hai kyunki HNI paisa late enter karta hai.\n\nRetail (RII) numbers listing ke din ke behaviour ka sabse seedha signal hote hain. Agar teeno categories strong hain toh allotment ke chances lottery par depend karenge. Sirf overall number par react karne ke bajaye category-wise split dekhein — wahi asli picture batata hai.",
    null, `${dstr(-4)} 18:10:00`],
  ["finance", "How to read a prospectus without getting lost in jargon",
    "how-to-read-a-prospectus-without-getting-lost-in-jargon",
    "Start with business, risks, use of funds and financials. The rest is detail — this order keeps the big picture clear.",
    "A red herring prospectus runs into hundreds of pages, but you only need to read four parts in order. Start with the business section: what the company sells, who its customers are, and where it earns its money. Then read the risk factors — every IPO has them, and the serious ones sit near the top.\n\nNext, check the objects of the issue: how much money goes to growth, how much to debt repayment, and how much to selling shareholders. Finally, scan three years of financials — revenue, profit and cash flow. Read in this order and the rest of the document becomes optional detail.",
    null, `${dstr(-5)} 11:25:00`],
];
for (const [cat, title, slug, excerpt, content, img, published] of news) {
  await conn.query(
    "INSERT INTO news (category, title, slug, excerpt, content, image_url, published_at, status) VALUES (?,?,?,?,?,?,?,1)",
    [cat, title, slug, excerpt, content, img, published]
  );
}
console.log("news: 4 seeded");

// ---- podcasts ----
const pods = [
  [12, "Ep 12 — Is Hafte Ke IPO Samjho",
    "Is hafte ke open IPOs, subscription aur allotment ko simple bhasha me samjha gaya hai.",
    18, dstr(-1), "Beginners ke liye", "Aarav Mehta", 1],
  [11, "Ep 11 — Allotment ka full process, step by step",
    "Basis of allotment se lekar demat credit tak — allotment ka poora process simple steps me.",
    14, dstr(-7), "Allotment", "Aarav Mehta", 0],
  [10, "Ep 10 — Subscription numbers ko kaise padhein",
    "QIB, NII aur RII subscription ka matlab — ek balanced nazariya.",
    16, dstr(-14), "Subscription", "Aarav Mehta", 0],
  [9, "Ep 09 — SME vs Mainboard: kya farak hai?",
    "Dono segments ka farak — lot size, risk aur listing behaviour.",
    12, dstr(-21), "Basics", "Aarav Mehta", 0],
];
for (const [no, title, desc, dur, date, cat, host, featured] of pods) {
  await conn.query(
    "INSERT INTO podcasts (episode_no, title, description, duration_min, published_on, category, host, featured, status) VALUES (?,?,?,?,?,?,?,?,1)",
    [no, title, desc, dur, date, cat, host, featured]
  );
}
console.log("podcasts: 4 seeded");

// ---- faqs ----
const faqs = [
  ["IPO me apply kaise karte hain?",
    "UPI ya ASBA se apply hota hai. Price band ke andar apni bid, lot size aur cut-off price choose karein. Mandate approve karna zaroori hota hai, warna application reject ho sakti hai."],
  ["Subscription numbers ka matlab kya hota hai?",
    "Subscription batata hai ki IPO kitni baar cover hua — jaise 5x matlab demand 5 guna zyada thi. QIB, NII aur RII categories ka number alag-alag dekhein; overall number se zyada category-wise split asli picture deta hai."],
  ["Lot size ka matlab kya hai?",
    "Lot size shares ki woh minimum ginti hai jo aapko ek application me lena hota hai. Jaise lot size 41 hai toh aap sirf 41 ke multiples me apply kar sakte hain — 41, 82, 123 shares, aadi."],
  ["Allotment nahi mila toh paisa kab wapas aata hai?",
    "Basis of allotment ke baad, non-allotted applicants ka amount 1-2 working days ke andar unblock/refund ho jaata hai. Timeline har IPO ke RHP me mention hota hai."],
  ["Mainboard aur SME IPO me kya farak hai?",
    "Mainboard IPO NSE/BSE ke main segment me list hote hain aur minimum lot size generally ₹10,000–₹15,000 ka hota hai. SME IPO chhoti companies ke liye hote hain jinka minimum investment ₹1 lakh+ hota hai aur risk bhi zyada hota hai."],
];
let order = 0;
for (const [q, a] of faqs) {
  await conn.query(
    "INSERT INTO faqs (question, answer, sort_order, status) VALUES (?,?,?,1)",
    [q, a, order++]
  );
}
console.log("faqs: 5 seeded");

// ---- glossary ----
const gloss = [
  ["Subscription", "subscription", "Issue kitni baar cover hua — QIB, NII aur RII categories me alag-alag bataya jaata hai."],
  ["Price Band", "price-band", "Woh range jiske andar aap IPO me bid kar sakte hain — jaise ₹340 – ₹358."],
  ["Lot Size", "lot-size", "Minimum shares jo ek application me lene hote hain."],
  ["Cut-off Price", "cut-off-price", "Highest price band par bid karna — retail investors ke liye allotment ka best chance."],
  ["Allotment", "allotment", "IPO me apply kiye gaye shares ka milna ya na milna — basis of allotment ke baad final hota hai."],
  ["Listing", "listing", "Shares ka stock exchange par pehli baar trade hona — listing price issue price se upar ya neeche ho sakti hai."],
  ["Issue Size", "issue-size", "IPO me company kitna paisa utha rahi hai — fresh issue + offer for sale milakar."],
  ["ASBA", "asba", "Application Supported by Blocked Amount — aapka paisa bank me block rehta hai, cut nahi hota."],
  ["UPI Mandate", "upi-mandate", "UPI se apply karne par bank se payment block karne ki approval — bina iske application complete nahi hoti."],
  ["RII", "rii", "Retail Individual Investor — ₹2 lakh tak apply karne wale individual investors."],
  ["QIB", "qib", "Qualified Institutional Buyer — mutual funds, banks, insurance companies jaise bade institutions."],
  ["NII", "nii", "Non-Institutional Investor — ₹2 lakh se zyada apply karne wale investors (HNI)."],
  ["Basis of Allotment", "basis-of-allotment", "Woh process jisme decide hota hai kis applicant ko kitne shares milenge."],
  ["DRHP", "drhp", "Draft Red Herring Prospectus — SEBI ke paas file kiya gaya draft document jo IPO details batata hai."],
];
order = 0;
for (const [term, slug, def] of gloss) {
  await conn.query(
    "INSERT INTO glossary (term, slug, definition, sort_order, status) VALUES (?,?,?,?,1)",
    [term, slug, def, order++]
  );
}
console.log("glossary: 14 seeded");

// ---- learn ----
const learn = [
  ["basics", "IPO me apply kaise karein — step by step", "ipo-me-apply-kaise-karein-step-by-step",
    "IPO me apply karna simple hai agar steps sahi order me kiye jayein.\n\n**Step 1 — Demat account:** IPO shares demat account me aate hain, isliye active demat account zaroori hai.\n\n**Step 2 — Application:** Apne broker ke app ya bank ke ASBA portal se IPO chunein. Price band ke andar bid amount daalein. Retail investors ke liye cut-off price best option hai.\n\n**Step 3 — UPI Mandate:** UPI se apply karne par mandate approval aayega — use approve karna zaroori hai.\n\n**Step 4 — Allotment:** Basis of allotment ke baad status check karein. Allotment milne par shares demat me aate hain, nahi milne par paisa unblock ho jaata hai.\n\n**Step 5 — Listing:** Listing day par shares exchange par trade hote hain."],
  ["basics", "Mainboard vs SME IPO — kya farak hai?", "mainboard-vs-sme-ipo-kya-farak-hai",
    "Mainboard aur SME IPO dono company ke liye paisa uthane ke raste hain, lekin rules alag hain.\n\n**Mainboard IPO:** NSE/BSE ke main segment me list hota hai. Company ka size bada hota hai, reporting zyada strict hoti hai. Retail investors ke liye minimum lot size ₹10,000–₹15,000 ke around hota hai.\n\n**SME IPO:** Chhoti companies ke liye alag platform hai. Minimum investment zyada hota hai (₹1 lakh+). Liquidity kam ho sakti hai aur price swings zyada hote hain — risk bhi zyada hota hai.\n\nPehli baar invest karne walon ke liye mainboard IPO comparatively safer shuruaat hai."],
  ["basics", "Allotment process samjhein — basis se listing tak", "allotment-process-samjhein-basis-se-listing-tak",
    "IPO band hone ke baad allotment ka process shuru hota hai.\n\n**1. Basis of Allotment:** Registrar decide karta hai kis applicant ko kitne shares milenge. Zyada subscription par retail category me lucky draw hota hai.\n\n**2. Refunds / Unblock:** Jinhe allotment nahi mila unka paisa 1-2 din me wapas/unblock ho jaata hai.\n\n**3. Demat Credit:** Allotted shares demat account me credit hote hain — listing se 1 din pehle tak.\n\n**4. Listing:** Shares stock exchange par list hote hain aur trading shuru hoti hai."],
];
order = 0;
for (const [type, title, slug, content] of learn) {
  await conn.query(
    "INSERT INTO learn (type, title, slug, content, sort_order, status) VALUES (?,?,?,?,?,1)",
    [type, title, slug, content, order++]
  );
}
console.log("learn: 3 seeded");

await conn.end();
console.log("\nSeed complete. Admin login: /admin  (superadmin@moneynaama.com / Superadmin@123)");
