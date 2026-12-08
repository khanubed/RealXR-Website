---
id: "building-realxr-website-threejs-gsap-devlog"
title: "Building the RealXR Website: React Three Fiber, Custom GLSL Fluid & GSAP"
slug: "building-realxr-website-threejs-gsap-devlog"
category: "devlog"
date: "2026-11-28"
updatedAt: "2026-12-08"
readTime: "12 min read"
featured: false
primaryKeyword: "Three.js GSAP ScrollTrigger Lenis React"
keywords:
  - "Three.js GSAP ScrollTrigger Lenis React"
  - "React Three Fiber fluid shader"
  - "WebGL performance optimization"
  - "RealXR website Ubed Khan"
metaDescription: "Deep-dive engineering devlog of the RealXR website by Ubed Khan (with help from Sourabh & Sara): Three.js, GLSL fluid shaders, GSAP ScrollTrigger, Lenis, and Rolldown."
tags: ["Three.js", "GSAP", "Lenis", "React", "WebGL"]
author:
  name: "Ubed Khan"
  role: "Web Dev Lead"
  avatar: "UK"
coverGradient: "linear-gradient(135deg, #1e1b4b 0%, #ec4899 100%)"
coverEmoji: "🌊"
relatedProjectId: "360-ies-building"
relatedEventSlug: ""
---

## Engineering an Awwwards-Style WebGL Portfolio

The **RealXR** web platform was architected, designed, and built by **[Ubed Khan](https://ubed.in)** — with supporting contributions from **Sourabh Prajapat** and **Sara Thakur** — to make the website itself a demonstration of our spatial computing craft at **IES IPS Academy, Indore**. Instead of a static club brochure, the platform combines an interactive 3D VR headset, a full-screen GPU viscous fluid simulation, custom vertex-distorted typography, frame-accurate scroll-scrubbed WebM video, and pinned editorial showcases.

Shipping those effects cleanly on both high-refresh desktops and mid-range mobile phones required disciplined coordination between **Three.js, GSAP ScrollTrigger, Lenis, and React**.

## Core Tech Stack & Code-First Architecture

- **Runtime & Bundling:** React 19, Vite 8 (Rolldown bundler), Tailwind CSS v4, and React Router v7 with route-level `lazy()` + `Suspense`.
- **3D & Shaders:** Three.js (`r185`), React Three Fiber, Drei, and custom GLSL vertex/fragment shaders.
- **Motion & Scroll:** GSAP 3.15 (`useGSAP`, `ScrollTrigger`, `gsap.matchMedia`) synchronized with Lenis smooth scroll.
- **Zero-Backend Data Store:** All projects, events, teams, resources, and Markdown blogs live inside `src/data/*` and `src/content/blogs/*` for 0ms database overhead.

## 1. Interactive 3D VR Headset & Viscous GLSL Fluid Canvas

At the top of the experience, `HeroScene.jsx` renders an interactive 3D VR headset grounded over a reflective floor (`MeshReflectorMaterial`). Using `e.target.setPointerCapture(e.pointerId)`, visitors can drag and inspect the headset even if the pointer leaves the canvas bounds; on release, a GSAP `power3.out` spring tween smoothly returns rotation to `[0, 0, 0]`.

Behind every section sits `FluidCanvas.jsx` powered by `ViscousFluidMaterial.jsx` — a custom GLSL fragment shader that computes:

1. **2D Domain Warping:** Multi-octave simplex noise warped recursively to mimic viscous liquid inertia.
2. **Velocity Injection:** Normalized pointer deltas (`uPointer`, `uVelocity`) that push directional ripples through the surface.
3. **Satin Specular Highlights:** Surface normal gradients evaluated per fragment to catch light along wave crests.

Because the WebGL fluid layer remains visible underneath sections, all home sections avoid opaque `bg-white` wrappers so the shader flows continuously down the page.

## 2. Syncing Lenis Smooth Scroll with GSAP Ticker

Running Lenis on its own `requestAnimationFrame` loop while GSAP runs another causes subtle frame drift on pinned sections (`Domains`, `RainIntro`, and `RedSection`). Inside `RootLayout.jsx`, Lenis is driven directly from `gsap.ticker`:

```javascript
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});

lenis.on("scroll", ScrollTrigger.update);

const tickerFn = (time) => lenis.raf(time * 1000);
gsap.ticker.add(tickerFn);
gsap.ticker.lagSmoothing(0);
```

This keeps virtual scroll offsets and **Three.js, GSAP ScrollTrigger, Lenis, and React** animations locked to the exact same frame. We also preserve natural DOM-order `refreshPriority` across pinned sections so upstream pins calculate spacing cleanly before downstream triggers.

## 3. Keeping WebGL Cool: Viewport Gating, Tab Throttling & DPR Clamping

Uncontrolled WebGL canvases drain mobile batteries quickly. We enforce three strict GPU safeguards:

- **Viewport Gating (`frameloop="never"`):** `HeroScene.jsx` and `DistortText.jsx` attach an `IntersectionObserver` (`150px` root margin) that switches R3F's `frameloop` between `"always"` and `"never"` — dropping off-screen GPU draw calls to zero.
- **Tab Visibility Pausing:** `RootLayout.jsx` listens to `document.visibilitychange` and halts `FluidCanvas` rendering whenever the tab is backgrounded.
- **DPR Clamping:** All canvases clamp `dpr={[1, 1.5]}` with `antialias: false` and `powerPreference: "high-performance"`, preventing 3×/4× Retina displays from shading unnecessary fragment pixels.

## 4. Real-Readiness Preloader & All-Keyframe Video Scrubbing

Rather than a blind fixed timer, `Preloader.jsx` gates `Lenis` and `ScrollTrigger` initialization behind real browser milestones: `document.fonts.ready` (preventing `Syne` / `Orbitron` font flashes), two `requestAnimationFrame` WebGL paint ticks, `window.load`, and `<video>` `loadedmetadata` — combined with `sessionStorage` so repeat in-session visits load instantaneously.

For `HeroVideo.jsx`, standard video keyframe spacing (`-g 240`) stalls when `ScrollTrigger` scrubs `video.currentTime`. Re-encoding `hero.webm` with `-g 1 -keyint_min 1 -auto-alt-ref 0` turns all 120 frames into instant-seek keyframes, while `gsap.matchMedia()` switches mobile to clean one-time playback and ignores height-only address-bar resize events.

## 5. Rolldown Code Splitting & `vite-imagetools`

Using `manualChunks` in `vite.config.js`, monolithic libraries (`vendor-three`, `vendor-react`, `vendor-gsap`, `vendor-ui`) are split away from the main entry bundle, dropping initial app entry code from **1.44 MB down to ~142 kB** (`~43 kB` gzipped). Non-home routes (`/projects`, `/gallery`, `/resources`, `/blogs`) load lazily via `React.lazy()`, and `vite-imagetools` generates lightweight `480px` WebP thumbnails at build time for `RainIntro` and mobile cards without duplicating source images in Git.

## Website Credits & Resources

This website's UI/UX, 3D WebGL shaders, GSAP choreography, and frontend architecture were designed and engineered by **[Ubed Khan](https://ubed.in)**, with supporting help from **Sourabh Prajapat** and **Sara Thakur**. Explore our open learning guides on the [Resources page](/resources) or inspect our club builds on [Projects](/projects).
