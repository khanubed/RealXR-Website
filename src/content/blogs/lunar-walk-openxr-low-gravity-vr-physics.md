---
id: "lunar-walk-openxr-low-gravity-vr-physics"
title: "Simulating 1/6th Gravity in VR: How We Built Lunar Walk with OpenXR"
slug: "lunar-walk-openxr-low-gravity-vr-physics"
category: "devlog"
date: "2026-10-10"
updatedAt: "2026-10-10"
readTime: "8 min read"
featured: false
primaryKeyword: "OpenXR Unity VR physics locomotion"
keywords:
  - "OpenXR Unity VR physics locomotion"
  - "Lunar Walk RealXR"
  - "low gravity VR simulation"
  - "XR Interaction Toolkit"
metaDescription: "How RealXR engineered 1/6th Earth gravity locomotion and comfortable physics jumping in Lunar Walk using Unity, OpenXR, and XR Interaction Toolkit."
tags: ["OpenXR", "Unity", "VR Physics", "Meta Quest 3"]
author:
  name: "Mahendra Nayak"
  role: "3D Environments Lead"
  avatar: "MN"
coverGradient: "linear-gradient(135deg, #0f172a 0%, #4f46e5 100%)"
coverEmoji: "🌑"
relatedProjectId: "lunar-walk"
relatedEventSlug: "education-fair-2025"
---

## Designing Comfortable Low-Gravity VR

In **Lunar Walk**, players explore the Moon's surface in 6-DOF virtual reality under 1/6th Earth gravity (`~1.62 m/s²`). While changing `Physics.gravity` in Unity takes one line, building **OpenXR Unity VR physics locomotion** that feels floaty without triggering motion sickness requires careful tuning of acceleration, air drag, and horizon stability.

## Tuning Gravity & Jump Curves in OpenXR

On Earth, a quick jump lands in under half a second. On the Moon, a naive physics jump keeps the player airborne for 3+ seconds — which disorients first-time VR users if vertical velocity changes abruptly.

```csharp
using UnityEngine;

public class LunarGravityController : MonoBehaviour
{
    [SerializeField] private float lunarGravity = -1.62f;
    [SerializeField] private CharacterController controller;
    private Vector3 velocity;

    void Update()
    {
        if (controller.isGrounded && velocity.y < 0f)
            velocity.y = -0.5f;

        velocity.y += lunarGravity * Time.deltaTime;
        controller.Move(velocity * Time.deltaTime);
    }
}
```

## Keeping Comfort High at Public Demos

When **RealXR** demonstrated Lunar Walk to 100+ guests at **Education Fair 2025**, we paired smooth **OpenXR** locomotion with subtle peripheral vignetting during jumps and high-contrast lunar terrain shadows baked in Blender. That combination kept frame rates locked at 90 FPS on Meta Quest 3 and eliminated simulator fatigue.

See Lunar Walk alongside our other VR projects on the [Projects page](/projects).
