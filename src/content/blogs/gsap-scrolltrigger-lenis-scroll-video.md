---
id: "gsap-scrolltrigger-lenis-scroll-video"
title: "GSAP ScrollTrigger + Lenis: Scroll-Scrubbed Video Without Jank"
slug: "gsap-scrolltrigger-lenis-scroll-video"
category: "tutorial"
date: "2026-09-02"
updatedAt: "2026-09-02"
readTime: "9 min read"
featured: false
primaryKeyword: "GSAP ScrollTrigger Lenis smooth scroll"
keywords:
  - "GSAP ScrollTrigger Lenis smooth scroll"
  - "scroll scrubbed video WebM"
  - "ffmpeg keyframe scrubbing"
  - "React GSAP useGSAP"
metaDescription: "How to pair GSAP ScrollTrigger and Lenis smooth scroll in React for frame-accurate scroll-scrubbed WebM video without mobile layout jitter."
tags: ["GSAP", "Lenis", "ScrollTrigger", "Web Performance"]
author:
  name: "Ubed Khan"
  role: "Web Dev Lead"
  avatar: "UK"
coverGradient: "linear-gradient(135deg, #4c1d95 0%, #db2777 100%)"
coverEmoji: "🎬"
relatedProjectId: "360-ies-building"
relatedEventSlug: ""
---

## Why Scroll-Scrubbed Videos Stutter by Default

Apple-style scroll-scrubbed video looks effortless on desktop, yet breaks easily if two things go wrong: **inter-frame video encoding** (long GOP intervals force the decoder to seek dozens of frames per scroll pixel) and **desynchronized scroll loops**. Pairing **GSAP ScrollTrigger + Lenis smooth scroll** with all-keyframe WebM encoding solves both.

## 1. Encode Video with Every Frame as a Keyframe (`-g 1`)

When `onUpdate` sets `video.currentTime = progress * duration`, the browser needs instant random access to any timestamp:

```bash
ffmpeg -i input.mp4 -vf "scale=960:-2" -c:v libvpx-vp9 -g 1 -keyint_min 1 -auto-alt-ref 0 -lag-in-frames 0 -crf 32 -b:v 0 -an hero.webm
```

Setting `-g 1` and disabling VP9 `auto-alt-ref` eliminates seek stalls on desktop scrub.

## 2. Guard Mobile Toolbars with `gsap.matchMedia()`

On phones, collapsing address bars fire `window.resize`. In `HeroVideo.jsx`, architected by **[Ubed Khan](https://ubed.in)** (with support from Sourabh and Sara), we ignore height-only resizes (`if (window.innerWidth === lastWidth) return;`) and switch mobile to smooth one-time playback using `gsap.matchMedia()` so **GSAP ScrollTrigger + Lenis smooth scroll** stay locked at 60 FPS.

Read the full architecture story in our [RealXR Website DevLog](/blogs/building-realxr-website-threejs-gsap-devlog).
