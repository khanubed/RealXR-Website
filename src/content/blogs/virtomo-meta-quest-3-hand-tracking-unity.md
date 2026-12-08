---
id: "virtomo-meta-quest-3-hand-tracking-unity"
title: "Building Virtomo: Controller-Free Hand Tracking on Meta Quest 3"
slug: "virtomo-meta-quest-3-hand-tracking-unity"
category: "devlog"
date: "2026-11-08"
updatedAt: "2026-11-08"
readTime: "12 min read"
featured: true
primaryKeyword: "Meta Quest 3 hand tracking Unity tutorial"
keywords:
  - "Meta Quest 3 hand tracking Unity tutorial"
  - "Virtomo RealXR"
  - "Meta XR Core SDK"
  - "controller-free VR interaction"
  - "Unity XR Interaction Toolkit"
  - "hand tracking calibration"
metaDescription: "Engineering devlog on Virtomo — how RealXR built controller-free hand tracking interactions on Meta Quest 3 using Unity and Meta XR Core SDK with 26-joint skeleton tracking."
tags: ["Meta Quest 3", "Hand Tracking", "Unity", "Virtomo", "XR Interaction Toolkit"]
author:
  name: "Hiteshi Vishwakarma"
  role: "VR Developer"
  avatar: "HV"
coverGradient: "linear-gradient(135deg, #312e81 0%, #06b6d4 100%)"
coverEmoji: "🖐️"
relatedProjectId: "virtomo"
relatedEventSlug: "education-fair-2025"
---

## Why Controller-Free Hand Tracking for Engineering Labs?

When we designed **Virtomo** — RealXR's spatial laboratory for engineering simulations and molecular modeling at **IES IPS Academy, Indore** — we wanted users to pick up mechanical parts, rotate 3D molecules, and manipulate assembly constraints as naturally as they would on a physical workbench. Controllers add cognitive overhead for first-time learners, especially during our **Education Fair 2025** demos where visitors had only 2–3 minutes per headset. We built Virtomo around a **Meta Quest 3 hand tracking Unity** pipeline using the **Meta XR Core SDK** to eliminate that friction entirely.

The decision wasn't just about accessibility. Hand tracking enables **bimanual manipulation** — using both hands simultaneously to hold a base component with one hand while inserting a fastener with the other — which is fundamental to mechanical assembly tasks. Our testing at **RealXR (IES IPS Academy, Indore)** showed that students with zero VR experience could complete a 5-part spatial assembly in under 90 seconds using bare hands, compared to 3+ minutes with controllers.

## Setting Up Meta XR Core SDK for Hand Tracking

To get reliable 26-joint hand skeleton tracking on Quest 3, the foundation must be solid. Here's our production-ready setup:

### 1. Package Installation via Unity Package Manager

Add these packages through **Window → Package Manager → Add package by name**:

```
com.meta.xr.sdk.core       // Meta XR Core SDK (required)
com.meta.xr.sdk.interaction // Meta XR Interaction SDK
com.unity.xr.interaction.toolkit // Unity XR Interaction Toolkit
com.unity.xr.management     // XR Management
com.unity.xr.meta           // Meta XR Provider
```

### 2. Project Settings Configuration

In **Project Settings → XR Plug-in Management**, enable **Meta XR** for both **Standalone** and **Android** build targets. This ensures the same hand tracking code works in the Editor (via Link/Air Link) and on-device.

### 3. OVRManager Hand Tracking Setup

On your **XR Origin** GameObject, ensure the `OVRManager` component has:

- **Hand Tracking Support**: `Controllers and Hands` (allows seamless fallback)
- **Hand Tracking Frequency**: `High` (30 Hz for smoother visuals)
- **Hand Tracking Version**: `V2` (improved wrist joint accuracy)

```csharp
// Runtime toggle for demos — useful when passing headset between users
public void SetHandTrackingMode(bool handsOnly)
{
    OVRManager.instance.handTrackingSupport = handsOnly
        ? OVRManager.HandTrackingSupport.HandsOnly
        : OVRManager.HandTrackingSupport.ControllersAndHands;
}
```

### 4. Interaction SDK Primitives

The **Interaction SDK** provides `HandGrabInteractable`, `PokeInteractable`, and `HandGrabInteractor` components that handle the heavy lifting. For Virtomo's lab parts, we use `HandGrabInteractable` with custom snap logic:

```csharp
using Oculus.Interaction;
using UnityEngine;

[RequireComponent(typeof(HandGrabInteractable))]
public class LabPartSnap : MonoBehaviour
{
    [SerializeField] private Transform snapTarget;
    [SerializeField] private float snapDistance = 0.08f;
    [SerializeField] private float snapRotationThreshold = 15f;
    [SerializeField] private AudioClip snapSound;

    private HandGrabInteractable _grabInteractable;
    private Rigidbody _rb;
    private bool _isSnapped = false;

    void Awake()
    {
        _grabInteractable = GetComponent<HandGrabInteractable>();
        _rb = GetComponent<Rigidbody>();
        
        // Subscribe to release event
        _grabInteractable.WhenPointerEventRaised += OnPointerEvent;
    }

    private void OnPointerEvent(PointerEvent evt)
    {
        if (evt.Type == PointerEventType.Select && !evt.IsTriggered) // On release
        {
            TrySnap();
        }
    }

    private void TrySnap()
    {
        if (_isSnapped) return;
        
        float dist = Vector3.Distance(transform.position, snapTarget.position);
        float rotDiff = Quaternion.Angle(transform.rotation, snapTarget.rotation);

        if (dist <= snapDistance && rotDiff <= snapRotationThreshold)
        {
            StartCoroutine(SnapRoutine());
        }
    }

    private System.Collections.IEnumerator SnapRoutine()
    {
        _isSnapped = true;
        _rb.isKinematic = true;
        
        // Smooth snap with slight overshoot for juice
        float t = 0f;
        Vector3 startPos = transform.position;
        Quaternion startRot = transform.rotation;
        
        while (t < 1f)
        {
            t += Time.deltaTime * 8f;
            float eased = 1f - Mathf.Pow(1f - t, 3f); // Cubic ease-out
            transform.SetPositionAndRotation(
                Vector3.Lerp(startPos, snapTarget.position, eased),
                Quaternion.Slerp(startRot, snapTarget.rotation, eased)
            );
            yield return null;
        }
        
        transform.SetPositionAndRotation(snapTarget.position, snapTarget.rotation);
        
        if (snapSound) AudioSource.PlayClipAtPoint(snapSound, transform.position);
        
        // Haptic feedback on both hands
        TriggerHaptics(0.3f, 0.1f);
    }

    private void TriggerHaptics(float amplitude, float duration)
    {
        var hands = FindObjectsOfType<OVRHand>();
        foreach (var hand in hands)
        {
            if (hand.IsTracked)
            {
                OVRInput.SetControllerVibration(amplitude, 0f, hand.Handedness == Handedness.Left 
                    ? OVRInput.Controller.LTouch : OVRInput.Controller.RTouch);
            }
        }
    }
}
```

## Solving Common Hand Tracking Pitfalls

During testing at **RealXR (IES IPS Academy, Indore)** with 50+ students across **Induction 2026** and **Education Fair 2025**, two issues surfaced immediately that required engineering solutions:

### Pinch Jitter on Release

Raw finger-tip positions jitter slightly right as a user opens their thumb and index finger. The `HandGrabInteractable` release event fires *before* the pinch pose fully stabilizes, causing parts to fly across the lab.

**Solution: Velocity Smoothing Buffer**

```csharp
public class PinchStabilizer : MonoBehaviour
{
    private readonly Queue<Vector3> _positionHistory = new Queue<Vector3>(8);
    private readonly Queue<Quaternion> _rotationHistory = new Queue<Quaternion>(8);
    
    public Vector3 SmoothedPosition { get; private set; }
    public Quaternion SmoothedRotation { get; private set; }

    void Update()
    {
        var hand = GetComponent<OVRHand>();
        if (!hand.IsTracked) return;

        _positionHistory.Enqueue(hand.PointerPose.position);
        _rotationHistory.Enqueue(hand.PointerPose.rotation);
        
        if (_positionHistory.Count > 4) _positionHistory.Dequeue();
        if (_rotationHistory.Count > 4) _rotationHistory.Dequeue();

        // Exponential moving average for release smoothing
        SmoothedPosition = Vector3.zero;
        SmoothedRotation = Quaternion.identity;
        
        float weightSum = 0f;
        float weight = 1f;
        foreach (var pos in _positionHistory)
        {
            SmoothedPosition += pos * weight;
            weightSum += weight;
            weight *= 0.5f; // Older samples weigh less
        }
        SmoothedPosition /= weightSum;
        
        // Slerp for rotation
        weight = 1f; weightSum = 0f;
        foreach (var rot in _rotationHistory)
        {
            SmoothedRotation = Quaternion.Slerp(SmoothedRotation, rot, weight / (weightSum + weight));
            weightSum += weight;
            weight *= 0.5f;
        }
    }
}
```

### Occlusion When Crossing Hands

When one hand blocks the headset cameras from seeing the other, tracking confidence drops below 0.5 and the skeleton freezes. This happens frequently during bimanual assembly.

**Solution: Generous Hover Colliders & UI Angling**

```csharp
// On interactable prefabs — expand hover zone 40% beyond visual bounds
[SerializeField] private float hoverColliderScale = 1.4f;

void Awake()
{
    var collider = GetComponent<BoxCollider>();
    if (collider)
    {
        collider.size *= hoverColliderScale;
        collider.isTrigger = true;
    }
}

// In scene setup — angle workbench toward user at 15°
// Reduces self-occlusion when reaching across body midline
workbenchTransform.rotation = Quaternion.Euler(0f, -15f, 0f);
```

### Lighting & Camera Calibration

Quest 3's IR cameras struggle in direct sunlight (common at Indore campus events). We added a **calibration overlay** that appears on first launch:

```csharp
public class HandTrackingCalibration : MonoBehaviour
{
    [SerializeField] private GameObject calibrationUI;
    [SerializeField] private TextMeshProUGUI statusText;
    
    IEnumerator Start()
    {
        yield return new WaitForSeconds(1f); // Wait for OVRManager init
        
        float startTime = Time.time;
        while (Time.time - startTime < 5f)
        {
            if (OVRHand.GetHandConfidence(Handedness.Left) > 0.7f &&
                OVRHand.GetHandConfidence(Handedness.Right) > 0.7f)
            {
                calibrationUI.SetActive(false);
                yield break;
            }
            statusText.text = "Position hands in view... " + 
                $"L: {OVRHand.GetHandConfidence(Handedness.Left):P0} " +
                $"R: {OVRHand.GetHandConfidence(Handedness.Right):P0}";
            yield return null;
        }
        
        statusText.text = "Low tracking — move to shaded area";
        statusText.color = Color.red;
    }
}
```

## Performance Optimization for 90 FPS on Quest 3

Hand tracking adds CPU overhead (~2-3ms per frame). To maintain 90 FPS in Virtomo's multi-part assemblies:

1. **Layer Culling**: Only render hand meshes on `HandTracking` layer; disable shadow casting
2. **Skeleton LOD**: Switch to 15-joint simplified skeleton beyond 1.5m distance
3. **Physics Batching**: Use `Physics.autoSimulation = false` and step manually at 60Hz for non-critical parts

```csharp
// In FixedUpdate — only simulate physics for grabbed objects
void FixedUpdate()
{
    if (!_anyObjectGrabbed) return;
    
    Physics.autoSimulation = false;
    foreach (var rb in _grabbedRigidbodies)
    {
        if (rb) rb.MovePosition(rb.position + rb.velocity * Time.fixedDeltaTime);
    }
    Physics.autoSimulation = true;
}
```

## What's Next for Virtomo

We are expanding Virtomo's spatial assembly modules with:
- **Multi-part snapping constraints** (gear meshes, bolt threads, press-fits)
- **Exploded view animations** driven by hand-gesture timeline scrubbing
- **Passthrough AR mode** using Quest 3's color cameras for mixed-reality lab overlays
- **Multiplayer synchronization** via Photon Fusion for remote collaborative assembly

Explore **Virtomo** and our other VR builds on the [Projects page](/projects), see event photos from **Education Fair 2025** in the [Gallery](/gallery?event=education-fair-2025), or [apply to join RealXR](/#join) and contribute to the next generation of spatial engineering tools.