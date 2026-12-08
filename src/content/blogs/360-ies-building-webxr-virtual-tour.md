---
id: "360-ies-building-webxr-virtual-tour"
title: "How We Built a 360° WebXR Virtual Campus Tour of IES IPS Academy"
slug: "360-ies-building-webxr-virtual-tour"
category: "devlog"
date: "2026-11-15"
updatedAt: "2026-11-15"
readTime: "9 min read"
featured: true
primaryKeyword: "WebXR virtual campus tour Three.js"
keywords:
  - "WebXR virtual campus tour Three.js"
  - "React Three Fiber 360 panorama"
  - "IES IPS Academy Indore"
  - "equirectangular sphere Three.js"
metaDescription: "Engineering devlog on how RealXR built a 360-degree WebXR virtual campus tour of IES IPS Academy using Three.js, React Three Fiber, and equirectangular WebP panoramas."
tags: ["WebXR", "Three.js", "React Three Fiber", "Case Study"]
author:
  name: "Ubed Khan"
  role: "Web Dev Lead"
  avatar: "UK"
coverGradient: "linear-gradient(135deg, #0891b2 0%, #6366f1 100%)"
coverEmoji: "🏛️"
relatedProjectId: "360-ies-building"
relatedEventSlug: "education-fair-2025"
---

## Why Build a WebXR Virtual Campus Tour?

Prospective students, parents, and visiting mentors often want to explore the **Institute of Engineering and Science (IES), IPS Academy, Indore** before stepping onto campus. Native VR apps require a headset and a multi-gigabyte download, so our WebXR team decided to build a **WebXR virtual campus tour using Three.js** and React Three Fiber that opens instantly in any mobile or desktop browser — and still supports immersive VR mode on Meta Quest.

## Capturing & Optimizing Equirectangular Panoramas

A 360-degree tour lives or dies by texture clarity and load speed. Uncompressed 8K equirectangular JPEGs quickly stall mobile browsers, so we built a strict optimization pipeline:

1. Capture aligned 360° equirectangular panoramas of key campus blocks, labs, and corridors.
2. Convert panoramas to **WebP** (`max-width: 4096px` for desktop, `2048px` fallback for mobile) to cut payload size by over 80%.
3. Preload adjacent room nodes only when the user hovers or approaches a navigation hotspot.

## Rendering the 360° Sphere in React Three Fiber

At the core of any **WebXR virtual campus tour in Three.js** is an inverted sphere (`THREE.BackSide`) mapped with an equirectangular texture:

```jsx
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

export function PanoramaSphere({ imageUrl }) {
  const texture = useTexture(imageUrl);
  texture.colorSpace = THREE.SRGBColorSpace;

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[50, 64, 32]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}
```

Flipping `scale={[-1, 1, 1]}` ensures signage and building text inside IES IPS Academy read left-to-right instead of mirrored.

## Spatial Hotspots & Smooth Transitions

To move between hallways and labs without jarring cuts, we placed 3D hotspot pins in spherical coordinates (`phi`, `theta`) and tweened camera FOV + opacity using GSAP during room transitions. On Meta Quest Browser, `@react-three/xr` maps the same scene into 3-DOF/6-DOF stereo view with zero duplicate codebase.

## Results & What's Next

Showcasing the **WebXR virtual campus tour** at our Education Fair booths proved that browser-based VR removes friction for first-time users. Explore the full project details on our [Projects page](/projects) or check our [WebXR Beginner Guide](/blogs/getting-started-webxr-react-three-fiber) to build your own.
