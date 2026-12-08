---
id: "getting-started-webxr-react-three-fiber"
title: "Getting Started with WebXR & React Three Fiber in 2026"
slug: "getting-started-webxr-react-three-fiber"
category: "tutorial"
date: "2026-11-02"
updatedAt: "2026-11-02"
readTime: "8 min read"
featured: false
primaryKeyword: "WebXR React Three Fiber tutorial"
keywords:
  - "WebXR React Three Fiber tutorial"
  - "Three.js WebXR Device API"
  - "Meta Quest Browser VR"
  - "browser virtual reality"
metaDescription: "A practical WebXR React Three Fiber tutorial for beginners: check navigator.xr support, build an immersive Three.js scene, and test on Meta Quest."
tags: ["WebXR", "Three.js", "React Three Fiber", "Tutorial"]
author:
  name: "Ubed Khan"
  role: "Web Dev Lead"
  avatar: "UK"
coverGradient: "linear-gradient(135deg, #0d9488 0%, #0891b2 100%)"
coverEmoji: "🌐"
relatedProjectId: "360-ies-building"
relatedEventSlug: "llc-classes-2026"
---

## Why WebXR Is the Fastest Way to Ship VR

If you want to build immersive 3D experiences without forcing users through app-store approvals, **WebXR** is unbeatable. With a single URL, your scene runs on desktop, mobile AR, and inside the Meta Quest Browser. This **WebXR React Three Fiber tutorial** walks through the minimal setup we teach in RealXR's **LLC Classes**.

## Step 1: Scaffold Vite + React Three Fiber

```bash
npm create vite@latest my-webxr-app -- --template react
cd my-webxr-app
npm install three @react-three/fiber @react-three/drei @react-three/xr
```

## Step 2: Create an XR Store & Canvas

In `@react-three/xr` v6+, `createXRStore()` connects your React Three Fiber `<Canvas>` directly to the browser's `navigator.xr` session lifecycle:

```jsx
import { Canvas } from "@react-three/fiber";
import { XR, createXRStore } from "@react-three/xr";

const store = createXRStore();

export default function App() {
  return (
    <>
      <button onClick={() => store.enterVR()}>Enter VR</button>
      <Canvas>
        <XR store={store}>
          <ambientLight intensity={0.6} />
          <mesh position={[0, 1.5, -2]}>
            <boxGeometry />
            <meshStandardMaterial color="#00F5D4" />
          </mesh>
        </XR>
      </Canvas>
    </>
  );
}
```

## Testing on Meta Quest Over HTTPS

Remember that the **WebXR Device API** requires a secure context (`https://` or `localhost`). During local development at RealXR (IES IPS Academy, Indore), we test directly over USB ADB port-forwarding (`adb reverse tcp:5173 tcp:5173`) or deploy previews to Vercel.

Continue learning with our [Resources Vault](/resources) or read how we applied this in our [360° Campus Tour DevLog](/blogs/360-ies-building-webxr-virtual-tour).
