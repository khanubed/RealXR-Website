---
id: "building-realxr-website-threejs-gsap-devlog"
title: "Building the RealXR Website: React Three Fiber, Custom GLSL Fluid & GSAP"
slug: "building-realxr-website-threejs-gsap-devlog"
category: "devlog"
date: "2026-11-28"
updatedAt: "2026-11-28"
readTime: "11 min read"
featured: false
primaryKeyword: "Three.js GSAP ScrollTrigger Lenis React"
keywords:
  - "Three.js GSAP ScrollTrigger Lenis React"
  - "React Three Fiber fluid shader"
  - "WebGL performance optimization"
  - "RealXR website"
metaDescription: "Architecture devlog of the RealXR portfolio: syncing Three.js, React Three Fiber, custom GLSL fluid shaders, GSAP ScrollTrigger, and Lenis at 60 FPS."
tags: ["Three.js", "GSAP", "Lenis", "React"]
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

When we rebuilt the **RealXR** web platform, we wanted the site itself to demonstrate our spatial computing craft: an interactive 3D VR headset, a viscous GLSL fluid simulation running behind the page, scroll-scrubbed WebM video, and pinned horizontal showcases. Achieving 60 FPS on mobile required tight coordination between **Three.js, GSAP ScrollTrigger, Lenis, and React**.

## 1. Syncing Lenis with GSAP Ticker

Running Lenis on its own `requestAnimationFrame` loop while GSAP runs another causes subtle frame drift on pinned sections. Instead, `RootLayout.jsx` drives Lenis from `gsap.ticker`:

```javascript
const lenis = new Lenis({ smoothWheel: true });
lenis.on("scroll", ScrollTrigger.update);

const tickerFn = (time) => lenis.raf(time * 1000);
gsap.ticker.add(tickerFn);
gsap.ticker.lagSmoothing(0);
```

## 2. Viewport-Gating Three.js Canvases (`frameloop="never"`)

Every active `<Canvas>` burns GPU cycles even when scrolled off-screen. By wrapping `HeroScene` and `DistortText` in an `IntersectionObserver`, we toggle `frameloop={isInView ? "always" : "never"}` and clamp `dpr={[1, 1.5]}`, dropping off-screen GPU draw calls to zero.

## 3. All-Keyframe WebM Video Scrubbing & `vite-imagetools`

For `HeroVideo`, standard keyframe spacing causes stutter when setting `video.currentTime` on scroll. Re-encoding `hero.webm` with `-g 1` (every frame a keyframe) and using `vite-imagetools` for `480px` rain thumbnails keeps **Three.js, GSAP ScrollTrigger, Lenis, and React** smooth even on mid-range phones.

Explore our open learning guides on the [Resources page](/resources).
