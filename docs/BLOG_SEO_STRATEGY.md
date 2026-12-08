# RealXR — Blog & SEO Content Strategy

> **Document Version:** 1.0.0  
> **Club:** RealXR — Spatial Computing Lab (Institute of Engineering and Science, IPS Academy, Indore · Est. 2022)  
> **Content Format:** One Markdown (`.md`) file per post in `src/content/blogs/<slug>.md`, loaded via Vite `import.meta.glob` in `src/data/blogsData.js`.  
> **Goal:** Rank RealXR organically for campus/regional AR-VR searches in Indore, showcase real shipped XR/Game Dev builds, and attract students, hackathon partners, and industry mentors.

---

## 1. Why Blogs Matter for RealXR's SEO

Currently, RealXR's website showcases visual portfolio sections (`/`, `/projects`, `/gallery`, `/resources`), which are image/3D-heavy and contain relatively little crawlable long-form text. Adding structured Markdown blogs solves four SEO gaps:

1. **Topical Authority:** Long-form guides (800–1,500 words) signal to Google that RealXR is an active authority in **WebXR, Unity XR, OpenXR, Unreal Engine, Blender, and Spatial Computing**.
2. **Local & Institutional Discovery:** Dedicated posts mentioning **IES IPS Academy, Indore** capture high-intent local searches from incoming freshers, school outreach visitors, and regional tech sponsors.
3. **Internal Link Equity:** Every blog links directly to [`/projects`](https://realxr.in/projects), [`/gallery`](https://realxr.in/gallery), [`/resources`](https://realxr.in/resources), and `/#join`, strengthening crawl depth across the entire site.
4. **Rich Search Snippets:** Each post emits `BlogPosting` JSON-LD structured data and unique `<title>`, `<meta name="description">`, and canonical URLs via `usePageMeta`.

---

## 2. Content Architecture: `.md` Files + Thin JS Loader

Instead of storing long escaped strings inside `src/data/blogsData.js`, each article lives in its own Markdown file:

```text
src/
├── content/
│   └── blogs/
│       ├── inside-realxr-ies-ips-academy-indore.md
│       ├── 360-ies-building-webxr-virtual-tour.md
│       ├── virtomo-meta-quest-3-hand-tracking-unity.md
│       └── ...
└── data/
    └── blogsData.js   # Thin loader using import.meta.glob(".../blogs/*.md?raw")
```

### Standard Frontmatter Schema

Every `.md` file in `src/content/blogs/` must begin with this YAML frontmatter:

```yaml
---
id: "360-ies-building-webxr-virtual-tour"
title: "How We Built a 360° WebXR Virtual Campus Tour of IES IPS Academy"
slug: "360-ies-building-webxr-virtual-tour"
category: "devlog" # tutorial | devlog | research | career | events | opinion
date: "2026-11-15"
updatedAt: "2026-11-15"
readTime: "9 min read"
featured: true
primaryKeyword: "WebXR virtual campus tour Three.js"
keywords:
  - "WebXR virtual campus tour Three.js"
  - "React Three Fiber 360 panorama"
  - "IES IPS Academy Indore"
  - "RealXR Spatial Computing Lab"
metaDescription: "Step-by-step engineering breakdown of how RealXR built a 360-degree WebXR virtual tour of IES IPS Academy, Indore using Three.js and React Three Fiber."
tags: ["WebXR", "Three.js", "React Three Fiber", "Campus Tour"]
author:
  name: "Ubed Khan"
  role: "Web Dev Lead"
  avatar: "UK"
coverGradient: "linear-gradient(135deg, #0d9488 0%, #0891b2 100%)"
coverEmoji: "🏛️"
relatedProjectId: "360-ies-building"
relatedEventSlug: ""
---
```

---

## 3. Recommended Blog Catalog (14 High-Impact Posts)

Grounded directly in RealXR's shipped projects (`projectData.js`), events (`eventsData.js`), domains (`domainsData.js`), and learning resources (`resourceData.js`):

### Pillar A — Local & Campus Authority (Indore / IPS Academy)

| # | Title | Slug | Primary Keyword | RealXR Anchor |
|---|---|---|---|---|
| 1 | **Inside RealXR: The AR/VR & Spatial Computing Lab at IES IPS Academy, Indore** | `inside-realxr-ies-ips-academy-indore` | `AR VR club IPS Academy Indore` | `aboutData`, `teamsData`, `domainsData` |
| 2 | **How We Built a 360° WebXR Virtual Campus Tour of IES IPS Academy** | `360-ies-building-webxr-virtual-tour` | `WebXR virtual campus tour Three.js` | `360° IES Building` (`projectData`) |
| 3 | **RealXR Education Fair 2025: Taking 100+ Visitors Into VR Live** | `education-fair-2025-vr-hardware-expo-recap` | `VR hardware demo expo college India` | `Education Fair 2025` (`eventsData`) |
| 4 | **Induction 2026 & LLC Classes: How Freshers Go from Zero to Building XR** | `induction-2026-llc-classes-xr-cohort` | `learn AR VR in college India` | `Induction 2026`, `LLC Classes 2026` |

### Pillar B — Project Case Studies & Engineering DevLogs

| # | Title | Slug | Primary Keyword | RealXR Anchor |
|---|---|---|---|---|
| 5 | **Building Virtomo: Controller-Free Hand Tracking on Meta Quest 3** | `virtomo-meta-quest-3-hand-tracking-unity` | `Meta Quest 3 hand tracking Unity tutorial` | `Virtomo` (`projectData`) |
| 6 | **Simulating 1/6th Gravity in VR: How We Built Lunar Walk with OpenXR** | `lunar-walk-openxr-low-gravity-vr-physics` | `OpenXR Unity VR physics locomotion` | `Lunar Walk` (`projectData`) |
| 7 | **RealCarX DevLog: Suspension, Drift Physics & Shader Graph in Unity** | `realcarx-unity-vehicle-drift-physics-devlog` | `Unity wheel collider drift physics` | `RealCarX` (`projectData`) |
| 8 | **Building the RealXR Website: React Three Fiber, Custom GLSL Fluid & GSAP** | `building-realxr-website-threejs-gsap-devlog` | `Three.js GSAP ScrollTrigger Lenis React` | `FluidCanvas`, `HeroVideo`, `RainIntro` |

### Pillar C — Technical Tutorials (Global Organic Search)

| # | Title | Slug | Primary Keyword | RealXR Anchor |
|---|---|---|---|---|
| 9 | **Getting Started with WebXR & React Three Fiber in 2026** | `getting-started-webxr-react-three-fiber` | `WebXR React Three Fiber tutorial` | `WebXR` domain |
| 10 | **The Complete Blender to Unity & Unreal Asset Pipeline for Student Devs** | `blender-to-unity-unreal-asset-pipeline` | `Blender to Unity asset pipeline` | `3D Modelling` domain, `LLC Classes` |
| 11 | **Mobile AR Plane Detection with Unity AR Foundation & ARCore** | `unity-ar-foundation-arcore-plane-detection` | `Unity AR Foundation plane detection tutorial` | `AR Games` (`projectData`) |
| 12 | **GSAP ScrollTrigger + Lenis: Scroll-Scrubbed Video Without Jank** | `gsap-scrolltrigger-lenis-scroll-video` | `GSAP ScrollTrigger Lenis smooth scroll` | `HeroVideo.jsx`, `RootLayout.jsx` |

### Pillar D — Career, Roadmaps & Outreach

| # | Title | Slug | Primary Keyword | RealXR Anchor |
|---|---|---|---|---|
| 13 | **The Fresher's 6-Month AR/VR & Game Dev Roadmap (2026 Edition)** | `fresher-6-month-xr-development-roadmap` | `AR VR developer roadmap for students` | `resourceData.js`, `LLC Classes` |
| 14 | **AR vs VR vs Game Dev in 2026: Which RealXR Track Fits You?** | `ar-vs-vr-vs-game-dev-career-2026` | `AR vs VR development career India` | `domainsData.js` |

---

## 4. Keyword Placement & Repetition Frequency Rules

Target **900–1,400 words** for tutorials/devlogs and **650–900 words** for event recaps.

| Keyword Tier | Target Count (per 1,000 words) | Density | Required Placements |
|---|---|---|---|
| **Primary Keyword** | **4–7 times** | **0.5% – 1.0%** | 1× in `title` (`H1`), 1× in `slug`, 1× in `metaDescription`, 1× in the first 100 words, 1–2× in `H2`/`H3` headings, 1–2× naturally in body/conclusion |
| **Secondary / LSI Keywords** (3–5 terms) | **2–4 times each** | **0.2% – 0.5% each** | Subheadings (`H2`/`H3`), code walkthroughs, `tags`, image `alt` attributes |
| **Brand & Location Anchor** (`RealXR`, `IES IPS Academy`, `Indore`) | **2–3 times** | Natural | Intro context + closing CTA linking to `/projects` or `/#join` |

### Anti-Stuffing Rules
- Never repeat the exact primary keyword in consecutive sentences.
- Keep primary keyword density strictly **below 1.5%**.
- Use natural semantic variations (e.g., *"browser-based VR"*, *"Quest 3 hand tracking"*, *"spatial web experience"*).
- Every image inside a post must be WebP (`< 250 KB`) with descriptive `alt` text (not `"image1.webp"`).

---

## 5. UI/UX & Technical SEO Design

- **Listing Page (`/blogs`):**
  - Matches RealXR's dark editorial aesthetic (`#06070A` canvas, `Syne` headings, `Space Grotesk` body, `#00F5D4` & `#FFB13C` accents).
  - Featured Hero card + 2–3 column responsive grid reusing `SearchBar`, `FilterTabs`, and `Pagination`.
- **Article Reader (`/blogs/:slug`):**
  - Top reading progress bar, breadcrumb (`Home / Blogs / Category`), author chip, read time, and tags.
  - Sticky desktop Table of Contents generated from `H2` headings + Related Project/Event card linking internally to `/projects` or `/gallery`.
  - Dynamic `<head>` tags via `usePageMeta` + `BlogPosting` JSON-LD structured data.

---

## 6. Maintenance & Publishing Cadence

1. **7-Day Event Recap Rule:** Within 7 days of any event (`Education Fair`, `Induction`, `Bootcamp`, `LLC Classes`), publish a recap `.md` post linking to `/gallery`.
2. **Project Ship Rule:** Every new `live` project added to `src/data/projectData.js` gets a companion engineering DevLog in `src/content/blogs/`.
3. **Monthly & Quarterly SEO Hygiene:**
   - Add every new `/blogs/<slug>` URL to `public/sitemap.xml` and update `<lastmod>`.
   - Quarterly audit: refresh year-sensitive titles (`2026` → `2027`), check Google Search Console for rising queries, and add internal links between older and newer posts.
