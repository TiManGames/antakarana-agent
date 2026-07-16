---
name: "antakarana-website-editor"
description: "Read and manage the Antakarana Wix website content, including blog posts, events, and form submissions."
model: sonnet
---

# Antakarana Website Editor Skill

This skill is used to read and manage the Antakarana Wix website.

## Site Identity

- **Site Name:** Antakarana (אנטאקראנה)
- **Site ID:** `c55d0262-1689-4ccb-ac61-76b280ca7d97`
- **URL:** https://www.antakarana.org.il
- **Type:** School of Practical Philosophy / Spiritual Community Center
- **Language:** Hebrew only (`he`, `IL`)
- **Address:** Yitzhak Sadeh St 29, Tel Aviv-Yafo, Israel
- **Phone:** 055-5694232
- **Email:** ak7telaviv@gmail.com
- **Currency:** ILS
- **Timezone:** Asia/Jerusalem
- **Wix Account ID:** `21249c9a-b578-4d10-8557-55293c9d1648`
- **Editor Type:** Classic Wix Editor (not Studio)
- **Velo:** Enabled

## Content Authors

| Name | Slug | Role |
|---|---|---|
| אלעד פרוטר (Elad Proter) | `elad_proter` | Director / Head Teacher |
| גור פרי (Gur Perri) | — | Teacher / Author |
| מיתר בייל (Maytar Byle) | `maytarb` | Teacher / Author |
| לימור קופר (Limor Cooper) | `cooper911` | Teacher / Author |
| הילה אורן (Hilla Oren) | `hilla` | Author |
| רינת אלטאוז (Rinat Altauz) | — | Author |
| אנטאקראנה (org account) | `ak7telaviv` | Org account |

## Site Pages (inferred — static pages API not accessible via Wix REST)

- Home (includes static "אירועים הקרובים" / Upcoming Events section — **Editor-only, not API-accessible**)
- Blog / Articles
- Events / Activities
- Volunteering (התנדבות)
- Contact (צרו קשר)
- Introduction Lecture sign-up (הרשמה להרצאת היכרות)
- Intro Course (קורס מבוא)
- Memorial evenings (זיכרון בסלון)

## Blog Structure

- **Total posts:** 29 published, all Hebrew
- **Categories:** 14 (many empty or Hebrew/English duplicates — messy taxonomy)
- **Tags:** 0 (infrastructure exists, completely unused)
- **Most recent post:** שיעור על אהבה מאמא תרזה / רינת אלטאוז (Sep 2025)
- **Most viewed:** סודו של הפניקס / אלעד פרוטר (1,194 views)

### Blog API
- Query posts: `POST https://www.wixapis.com/blog/v3/posts/query`
- Supports `fieldsets: ["URL", "RICH_CONTENT"]`, paging

### Recent Posts

| Title | Author | Published | Views |
|---|---|---|---|
| שיעור על אהבה מאמא תרזה / רינת אלטאוז | Rinat Altauz | Sep 2025 | 93 |
| הסודות של אלאדין / גור פרי | Gur Perri | Apr 2025 | 132 |
| הכוח של האמת - סאטיאגרהא / מיתר בייל | Maytar Byle | Mar 2025 | 154 |
| ראיון עם אלעד פרוטר | — | Jan 2025 | 145 |
| איך יודעים מה טוב? / גור פרי | Gur Perri | Oct 2024 | 319 |
| התפרקות / אלעד פרוטר | Elad Proter | Jun 2024 | 652 |
| אקולוגיה רוחנית / אלעד פרוטר | Elad Proter | May 2024 | 415 |
| סודו של הפניקס / אלעד פרוטר | Elad Proter | Nov 2021 | 1,194 |

## Events System

**IMPORTANT:** The site does NOT use Wix Events or Wix Bookings for event management.
- Wix Events app: installed, **0 events**
- Wix Bookings app: installed, **0 services**

All events are managed through **custom Wix Forms** — a separate form collection per event.
The "אירועים הקרובים" (Upcoming Events) section on the homepage is **static Editor content**, not API-accessible.

### Event Types & Their Form Collections

| Event Type | Hebrew | Key Form Collection(s) | Registrations |
|---|---|---|---|
| Intro lectures | הרצאות היכרות | `Forms/contactForm10`, `WixForms/4ae23ae3` | 229+ |
| Intro course | קורס מבוא | `WixForms/4ae23ae3` | Active |
| Volunteering general | התנדבות | `contactForm8`, `WixForms/214e1ab7` | 440+ |
| Animal rehab farm | חווה שיקומית למען בע"ח | `contactForm2` | 456 |
| Future volunteering (standing) | התנדבויות עתידיות | `Forms/contactForm22` | 102 |
| Beach cleanup | ניקוי חוף | `Forms/contactForm6`, `Forms/contactForm11`, `Forms/contactForm12`, `Forms/contactForm27` | 10–40 |
| Forest cleanup | ניקוי יער | `Forms/contactForm28`, `Forms/contactForm34` | 2–10 |
| Food distribution | חלוקת מזון | `Forms/contactForm7`, `Forms/contactForm23`, `Forms/contactForm29` | 19–53 |
| Memorial evenings | זיכרון בסלון | `Forms/contactForm13`, `Forms/contactForm25`, `WixForms/09bfe41a` | 22–67 |
| Oct 7 memorial | ערב זיכרון 7 באוקטובר | `Forms/contactForm18`, `Forms/contactForm30`, `Forms/contactForm33` | 15 |
| Rinpoche teachings | תהליך המוות שישי | `contactForm11`, `Forms/contactForm` | 34–145 |
| Animal welfare | רווחת בעלי חיים | `Forms/contactForm19`, `Forms/contactForm24`, `Forms/contactForm32` | 5–36 |
| Hanukkah candle lighting | הדלקת נרות עם קשישים | `Forms/contactForm4`, `contactForm9`, `contactForm10` | 0–86 |
| Singing at Habima | שירה בכיכר הבימה | `Forms/contactForm3`, `Forms/contactForm5` | 33 |
| Passover food dist. | חלוקת מזון לפסח | `Forms/contactForm7` | 53 |
| Bob Dylan event | אירוע בוב דילן | `contactForm6` | 51 |
| Peace Spirits event | אירוע רוחות שלום | `Forms/contactForm31` | 19 |
| Jaffa intro lecture | יפו הרצאת הכרות | `Forms/contactForm20` | 54 |
| Agricultural harvest | קטיף חקלאי בקדימה | `contactForm12` | 303 |
| Tzanb Rinpoche | צאנב רינפוצה | `Forms/contactForm` | 34 |

### Standard Form Fields (most event forms share these)
- שם (First Name) — required
- שם משפחה (Last Name)
- טלפון (Phone) — required
- Email — required
- אני מגיע.ה עם רכב (Arriving by car) — BOOLEAN
- אני צריך.ה טרמפ (Need a ride) — BOOLEAN
- אני רוצה לקבל ניוזלטר (Newsletter opt-in) — BOOLEAN
- יש לכם שאלה? (Questions) — TEXT
- submissionTime — DATETIME

## CMS Collections (62 total)

All collections are either system/app collections or form submission collections.
**There are no custom data collections for events, courses, or products.**

### System Collections

| Collection ID | Purpose |
|---|---|
| `Blog/Posts` | Blog articles |
| `Blog/Categories` | Blog taxonomy |
| `Blog/Tags` | Tags (unused) |
| `Members/PublicData` | Public member profiles |
| `Members/PrivateMembersData` | Private member data |
| `Members/FullData` | Full member data |
| `Members/Badges` | Member badges |
| `Locations/Locations` | 1 location: Yitzhak Sadeh 29, TLV |
| `Marketing/Coupons` | Coupons |
| `Forms/lightboxSubscribe08` | Newsletter popup signups |
| `WixForms/9cb858c3` | צרו קשר (Contact Us) |
| `WixForms/3c11b926` | אירועים (Events — 0 items) |

### CMS API
- List collections: `GET https://www.wixapis.com/wix-data/v2/collections`
- Query items: `POST https://www.wixapis.com/wix-data/v2/items/query` with `{ dataCollectionId, query: { paging: { limit, offset } } }`

## Installed Wix Apps

| App | Status | Notes |
|---|---|---|
| Wix Blog | ✅ Active | 29 posts |
| Wix Forms & Payments | ✅ Active | 46+ form collections, ~3,000+ submissions |
| Wix Multilingual | ✅ Installed | Hebrew only, no other languages configured |
| Wix Events | ⚠️ Installed but empty | 0 events |
| Wix Bookings | ⚠️ Installed but empty | 0 services |
| Wix Invoices | ✅ Installed | — |
| Promote SEO | ✅ Installed | — |

## API Limitations

The following data is **NOT accessible** via Wix REST API for this site:

| Data | Reason |
|---|---|
| Static page content | No pages API in Wix REST |
| Navigation menus | No navigation/menus API |
| "אירועים הקרובים" homepage section | Static Editor content |
| Published site URLs | 403 Forbidden |
| Static sitemap | 404 Not Found |
| Wix Editor page structure | Editor-internal, not exposed |

## Key Architectural Insights

1. **Event management is entirely form-based** — each event gets its own form collection. No structured event data model exists.
2. **The homepage "upcoming events" section is static** — it must be manually updated in the Wix Editor; it cannot be driven by any API or collection.
3. **Blog = past lecture recaps** — posts are written after lectures, not announcements of upcoming ones.
4. **~3,000+ total form registrations** across all event forms since site creation.
5. **To make events API-manageable**, the site would need either: (a) migrate to Wix Events app, or (b) create a custom CMS collection for events.
6. **Category taxonomy needs cleanup** — 14 blog categories with Hebrew/English duplicates and many with 0 posts.
7. **Tags system is completely unused** despite being available.
