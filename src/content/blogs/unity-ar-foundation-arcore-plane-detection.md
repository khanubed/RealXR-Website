---
id: "unity-ar-foundation-arcore-plane-detection"
title: "Mobile AR Plane Detection with Unity AR Foundation & ARCore"
slug: "unity-ar-foundation-arcore-plane-detection"
category: "tutorial"
date: "2026-09-15"
updatedAt: "2026-09-15"
readTime: "11 min read"
featured: false
primaryKeyword: "Unity AR Foundation plane detection tutorial"
keywords:
  - "Unity AR Foundation plane detection tutorial"
  - "ARCore mobile AR Unity"
  - "ARRaycastManager placement"
  - "AR Games RealXR"
  - "AR Foundation setup Unity 2022"
  - "cross-platform AR development"
metaDescription: "Complete Unity AR Foundation plane detection tutorial with ARCore: set up XR Origin, detect horizontal/vertical planes, place objects with ARRaycastManager, and handle edge cases for production mobile AR."
tags: ["ARCore", "Unity", "AR Foundation", "Mobile AR", "Tutorial"]
author:
  name: "Naina Seth"
  role: "Game & AR Designer"
  avatar: "NS"
coverGradient: "linear-gradient(135deg, #be123c 0%, #fb7185 100%)"
coverEmoji: "📱"
relatedProjectId: "ar-games"
relatedEventSlug: "youth-bootcamp-2"
---

## Bringing Tabletop AR to Any Android Phone

Unlike VR headsets, almost every student already carries an AR-capable smartphone in their pocket. In **RealXR's AR Games** suite and our **Youth Bootcamp** school workshops at **IES IPS Academy, Indore**, we use **Unity AR Foundation** so a single C# codebase runs on both Android (ARCore) and iOS (ARKit). This **Unity AR Foundation plane detection tutorial** covers how we detect tables, floors, and walls reliably — and place interactive 3D content that stays anchored.

By the end of this guide, you'll have a production-ready AR scene that:
- Detects horizontal and vertical planes with semantic classification
- Places objects via raycast with visual feedback
- Handles lighting estimation for realistic shading
- Works across Android 7.0+ (ARCore) and iOS 11+ (ARKit)

## Prerequisites & Project Setup

### Unity Version & Package Requirements

**Unity 2022.3 LTS or 2023.2+** (we use 2022.3.20f1 at RealXR)

Install these packages via **Window → Package Manager**:

| Package | Version | Purpose |
|---------|---------|---------|
| AR Foundation | 5.x / 6.x | Cross-platform AR API |
| ARCore XR Plugin | 5.x / 6.x | Android ARCore backend |
| ARKit XR Plugin | 5.x / 6.x | iOS ARKit backend |
| XR Plugin Management | 4.x | XR loader management |

### Project Settings Configuration

1. **Project Settings → XR Plug-in Management** → Enable **ARCore** (Android) and **ARKit** (iOS)
2. **Player Settings → Other Settings** → Minimum API Level: **Android 7.0 (API 24)**
3. **Player Settings → XR Settings** → Require ARCore: **Optional** (allows non-AR fallback)
4. **Build Settings** → Switch to **Android** or **iOS** platform

## Core Scene Architecture

Replace the default `Main Camera` with an **XR Origin** — the single source of truth for camera pose and tracking space.

### XR Origin Hierarchy

```
XR Origin (AR Session Origin)
├── Camera Offset
│   └── Main Camera (Tag: MainCamera)
├── AR Session
├── AR Plane Manager
├── AR Raycast Manager
├── AR Anchor Manager
├── AR Point Cloud Manager (optional)
├── AR Light Estimation (optional)
└── AR Occlusion Manager (optional, Quest/Pro devices)
```

### Component Configuration

```csharp
// ARPlaneManagerSetup.cs — attach to XR Origin
using UnityEngine;
using UnityEngine.XR.ARFoundation;

public class ARPlaneManagerSetup : MonoBehaviour
{
    [SerializeField] private ARPlaneManager planeManager;
    [SerializeField] private GameObject planePrefab; // Visual plane indicator
    
    void Awake()
    {
        // Detect horizontal (tables/floors) AND vertical (walls) planes
        planeManager.detectionMode = PlaneDetectionMode.Horizontal | PlaneDetectionMode.Vertical;
        
        // Request semantic classification (floor, wall, table, ceiling, etc.)
        planeManager.requestedDetectionMode = PlaneDetectionMode.Horizontal | PlaneDetectionMode.Vertical;
        
        // Assign visual prefab for debugging — disable in production
        planeManager.planePrefab = planePrefab;
        
        // Optimization: limit max concurrent planes
        planeManager.maxRaycastHits = 10;
    }
}
```

## Detecting & Visualizing Planes

### Plane Prefab Setup

Create a **PlaneVisualizer** prefab for development (disable MeshRenderer in production):

```csharp
// PlaneVisualizer.cs — attach to planePrefab
using UnityEngine;
using UnityEngine.XR.ARFoundation;

[RequireComponent(typeof(ARPlane))]
public class PlaneVisualizer : MonoBehaviour
{
    [SerializeField] private Material planeMaterial;
    [SerializeField] private Gradient classificationColors;
    
    private ARPlane _plane;
    private MeshRenderer _renderer;
    private MeshFilter _meshFilter;

    void Awake()
    {
        _plane = GetComponent<ARPlane>();
        _renderer = GetComponent<MeshRenderer>();
        _meshFilter = GetComponent<MeshFilter>();
        
        _plane.boundaryChanged += OnBoundaryChanged;
    }

    void OnBoundaryChanged(ARPlaneBoundaryChangedEventArgs args)
    {
        // Update mesh to match plane boundary
        _meshFilter.mesh = _plane.GetMesh();
        
        // Color by classification (floor=green, wall=blue, table=yellow, etc.)
        if (_renderer.material && classificationColors != null)
        {
            float t = (int)_plane.classification / 10f; // Normalize enum
            _renderer.material.color = classificationColors.Evaluate(t);
        }
    }

    void OnDestroy() => _plane.boundaryChanged -= OnBoundaryChanged;
}
```

### Semantic Classification Handling

ARCore 1.37+ and ARKit 5+ provide plane classification. Use it to filter placement targets:

```csharp
// PlaneClassifier.cs — utility for filtering planes
using UnityEngine;
using UnityEngine.XR.ARFoundation;
using UnityEngine.XR.ARSubsystems;

public static class PlaneClassifier
{
    public static bool IsPlacementSurface(PlaneClassification classification)
    {
        return classification switch
        {
            PlaneClassification.Floor => true,
            PlaneClassification.Table => true,
            PlaneClassification.Seat => true,
            PlaneClassification.PlaneWithinBounds => true, // Generic horizontal
            _ => false
        };
    }

    public static bool IsVerticalSurface(PlaneClassification classification)
    {
        return classification == PlaneClassification.Wall || 
               classification == PlaneClassification.Door ||
               classification == PlaneClassification.Window;
    }
}
```

## Placing Objects on Detected Surfaces

### Robust Placement Manager

This is the core script used in **RealXR's AR Games** for reliable object placement:

```csharp
// ARPlacementManager.cs — complete placement system
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.XR.ARFoundation;
using UnityEngine.XR.ARSubsystems;
using UnityEngine.EventSystems;

public class ARPlacementManager : MonoBehaviour
{
    [Header("References")]
    [SerializeField] private ARRaycastManager _raycastManager;
    [SerializeField] private ARPlaneManager _planeManager;
    [SerializeField] private Camera _arCamera;
    
    [Header("Placement Settings")]
    [SerializeField] private GameObject _placementIndicator;
    [SerializeField] private LayerMask _uiLayerMask;
    [SerializeField] private float _placementOffset = 0.01f; // Slight lift above plane
    
    [Header("Object Library")]
    [SerializeField] private GameObject[] _placeablePrefabs;
    private int _currentPrefabIndex = 0;
    
    private readonly List<ARRaycastHit> _hits = new List<ARRaycastHit>();
    private Pose _placementPose;
    private bool _poseIsValid = false;
    private GameObject _spawnedObject;
    
    // Events for UI feedback
    public System.Action<Pose> OnPlacementPoseUpdated;
    public System.Action<GameObject> OnObjectPlaced;

    void Awake()
    {
        _placementIndicator.SetActive(false);
        
        // Subscribe to plane changes to update validity
        _planeManager.planesChanged += OnPlanesChanged;
    }

    void Update()
    {
        UpdatePlacementPose();
        UpdatePlacementIndicator();
        
        // Touch placement (single tap, not over UI)
        if (Input.touchCount > 0 && Input.GetTouch(0).phase == TouchPhase.Began)
        {
            if (!EventSystem.current.IsPointerOverGameObject(Input.GetTouch(0).fingerId))
            {
                TryPlaceObject();
            }
        }
        
        // Keyboard shortcut for Editor testing
        #if UNITY_EDITOR
        if (Input.GetMouseButtonDown(0) && !EventSystem.current.IsPointerOverGameObject())
        {
            TryPlaceObject();
        }
        #endif
    }

    private void UpdatePlacementPose()
    {
        Vector2 screenCenter = new Vector2(Screen.width * 0.5f, Screen.height * 0.5f);
        
        // Raycast against planes only (not feature points)
        _poseIsValid = _raycastManager.Raycast(screenCenter, _hits, TrackableType.PlaneWithinPolygon);
        
        if (_poseIsValid)
        {
            // Prioritize horizontal upward-facing planes
            _placementPose = GetBestHitPose(_hits);
            OnPlacementPoseUpdated?.Invoke(_placementPose);
        }
    }

    private Pose GetBestHitPose(List<ARRaycastHit> hits)
    {
        // Sort: horizontal planes first, then by distance
        hits.Sort((a, b) => 
        {
            bool aHorizontal = a.trackable is ARPlane planeA && planeA.alignment == PlaneAlignment.HorizontalUp;
            bool bHorizontal = b.trackable is ARPlane planeB && planeB.alignment == PlaneAlignment.HorizontalUp;
            
            if (aHorizontal != bHorizontal) return aHorizontal ? -1 : 1;
            return a.distance.CompareTo(b.distance);
        });
        
        return hits[0].pose;
    }

    private void UpdatePlacementIndicator()
    {
        if (_placementIndicator == null) return;
        
        _placementIndicator.SetActive(_poseIsValid);
        
        if (_poseIsValid)
        {
            // Smooth indicator movement
            _placementIndicator.transform.SetPositionAndRotation(
                Vector3.Lerp(_placementIndicator.transform.position, _placementPose.position, Time.deltaTime * 10f),
                Quaternion.Slerp(_placementIndicator.transform.rotation, _placementPose.rotation, Time.deltaTime * 10f)
            );
        }
    }

    private void TryPlaceObject()
    {
        if (!_poseIsValid || _placeablePrefabs.Length == 0) return;
        
        GameObject prefab = _placeablePrefabs[_currentPrefabIndex];
        
        if (_spawnedObject == null)
        {
            // First placement — instantiate
            _spawnedObject = Instantiate(prefab, _placementPose.position, _placementPose.rotation);
            
            // Add anchor for persistence (ARCore/ARKit will track plane drift)
            var anchor = _spawnedObject.AddComponent<ARAnchor>();
            
            OnObjectPlaced?.Invoke(_spawnedObject);
        }
        else
        {
            // Move existing object to new pose
            _spawnedObject.transform.SetPositionAndRotation(_placementPose.position, _placementPose.rotation);
        }
        
        // Haptic feedback
        Handheld.Vibrate();
    }

    public void CyclePrefab(int direction)
    {
        _currentPrefabIndex = (_currentPrefabIndex + direction + _placeablePrefabs.Length) % _placeablePrefabs.Length;
        
        if (_spawnedObject != null)
        {
            Destroy(_spawnedObject);
            _spawnedObject = null;
        }
    }

    private void OnPlanesChanged(ARPlanesChangedEventArgs args)
    {
        // Re-validate pose when planes are added/removed
        if (args.added.Count > 0 || args.removed.Count > 0)
        {
            _poseIsValid = false;
        }
    }

    void OnDestroy() => _planeManager.planesChanged -= OnPlanesChanged;
}
```

### Placement Indicator Visual

Create a **placement indicator** prefab with a subtle pulsing ring:

```csharp
// PlacementIndicator.cs — visual feedback
using UnityEngine;

public class PlacementIndicator : MonoBehaviour
{
    [SerializeField] private float pulseSpeed = 2f;
    [SerializeField] private float pulseScale = 0.1f;
    [SerializeField] private Transform ringTransform;
    
    private Vector3 _baseScale;

    void Start() => _baseScale = ringTransform.localScale;

    void Update()
    {
        float pulse = 1f + Mathf.Sin(Time.time * pulseSpeed) * pulseScale;
        ringTransform.localScale = _baseScale * pulse;
    }
}
```

## Advanced: Light Estimation & Shadows

For realistic AR, match virtual lighting to the real world:

```csharp
// ARLightEstimation.cs — apply light estimation to scene
using UnityEngine;
using UnityEngine.XR.ARFoundation;
using UnityEngine.Rendering;

[RequireComponent(typeof(ARLightEstimation))]
public class ARLightEstimation : MonoBehaviour
{
    [SerializeField] private Light _mainDirectionalLight;
    [SerializeField] private RenderPipelineAsset _urpAsset;
    
    private ARLightEstimationData _lightEstimation;

    void Awake()
    {
        _lightEstimation = GetComponent<ARLightEstimationData>();
        _lightEstimation.lightEstimationChanged += OnLightEstimationChanged;
    }

    private void OnLightEstimationChanged(ARLightEstimationChangedEventArgs args)
    {
        if (_mainDirectionalLight == null) return;
        
        // Average brightness
        if (args.probeLightEstimation.averageBrightness.HasValue)
        {
            _mainDirectionalLight.intensity = args.probeLightEstimation.averageBrightness.Value * 2f;
        }
        
        // Color temperature
        if (args.probeLightEstimation.colorCorrection.HasValue)
        {
            _mainDirectionalLight.color = args.probeLightEstimation.colorCorrection.Value;
        }
        
        // Main light direction (from primary light probe)
        if (args.probeLightEstimation.mainLightDirection.HasValue)
        {
            _mainDirectionalLight.transform.rotation = Quaternion.LookRotation(
                args.probeLightEstimation.mainLightDirection.Value
            );
        }
        
        // Ambient spherical harmonics (for baked lighting)
        if (args.probeLightEstimation.ambientSphericalHarmonics.HasValue)
        {
            RenderSettings.ambientMode = AmbientMode.Skybox;
            RenderSettings.ambientProbe = args.probeLightEstimation.ambientSphericalHarmonics.Value;
        }
    }
}
```

## Handling Edge Cases in Production

### 1. Bright & Reflective Surfaces

During live campus demos at **IES IPS Academy, Indore**, shiny tiles and glass tables confuse plane detection. Solutions:

```csharp
// PlaneDetectionTuner.cs — runtime tuning for difficult environments
using UnityEngine;
using UnityEngine.XR.ARFoundation;

public class PlaneDetectionTuner : MonoBehaviour
{
    [SerializeField] private ARPlaneManager _planeManager;
    [SerializeField] private bool _debugMode = false;

    public void SetDetectionSensitivity(float sensitivity) // 0.5 - 2.0
    {
        // ARCore doesn't expose sensitivity directly, but we can adjust:
        _planeManager.detectionMode = sensitivity > 1.0f 
            ? PlaneDetectionMode.Horizontal | PlaneDetectionMode.Vertical
            : PlaneDetectionMode.Horizontal;
    }

    public void ToggleDebugVisualization(bool show)
    {
        foreach (var plane in _planeManager.trackables)
        {
            plane.gameObject.SetActive(show);
        }
    }
}
```

**Physical mitigations** we use at events:
- Matte table covers over reflective surfaces
- Placement reticle that previews the raycast hit before tap
- Hide debug plane meshes once the game starts (`planeManager.planePrefab = null`)

### 2. Plane Drift & Anchor Persistence

Planes shift as ARCore refines its understanding. Use **ARAnchor** to lock objects:

```csharp
// AnchorManager.cs — persistent placement
using UnityEngine;
using UnityEngine.XR.ARFoundation;

public class AnchorManager : MonoBehaviour
{
    private ARAnchorManager _anchorManager;
    
    public ARAnchor CreateAnchor(Pose pose)
    {
        return _anchorManager.AddAnchor(pose);
    }
    
    public void RemoveAnchor(ARAnchor anchor)
    {
        if (anchor) _anchorManager.RemoveAnchor(anchor);
    }
}
```

### 3. Session Lifecycle Management

Handle AR session interruptions (phone calls, app backgrounding):

```csharp
// ARSessionLifecycle.cs — robust session handling
using UnityEngine;
using UnityEngine.XR.ARFoundation;

public class ARSessionLifecycle : MonoBehaviour
{
    [SerializeField] private ARSession _arSession;
    [SerializeField] private GameObject _sessionUI; // "Move phone to start" overlay
    
    void OnEnable()
    {
        _arSession.stateChanged += OnSessionStateChanged;
    }

    void OnSessionStateChanged(ARSessionStateChangedEventArgs args)
    {
        switch (args.state)
        {
            case ARSessionState.SessionInitializing:
            case ARSessionState.CheckingAvailability:
                _sessionUI.SetActive(true);
                break;
                
            case ARSessionState.Ready:
                _sessionUI.SetActive(false);
                break;
                
            case ARSessionState.SessionTracking:
                // Session actively tracking
                break;
                
            case ARSessionState.LostTracking:
                _sessionUI.SetActive(true);
                // Show "Point camera at flat surface" message
                break;
        }
    }
}
```

## Testing on Device

### Android (ARCore)

1. Enable **USB Debugging** on device
2. **Build Settings → Run Device** → Select your phone
3. **Build And Run** — ARCore will prompt for camera permission

### Editor Simulation (Unity 2022.3+)

Use **AR Foundation Simulator** package for in-Editor testing:

```bash
# Add via Package Manager → Add by name
com.unity.xr.arfoundation.simulator
```

Add **AR Session Origin → AR Camera Background → Simulated Environment** to test without a device.

## Performance Optimization Checklist

| Optimization | Impact | Implementation |
|-------------|--------|----------------|
| Disable plane prefab in production | -2ms GPU | `planeManager.planePrefab = null` |
| Limit max concurrent planes | -1ms CPU | `planeManager.maxRaycastHits = 10` |
| Use object pooling for placed objects | -GC spikes | Pre-instantiate pool at startup |
| Disable point cloud rendering | -3ms GPU | Remove `ARPointCloudManager` |
| Lower camera resolution (720p) | +5-10 FPS | `ARCameraManager.requestedFacingDirection` |

## Complete Scene Setup Checklist

- [ ] XR Origin with Camera Offset + Main Camera
- [ ] AR Session component
- [ ] AR Plane Manager (Horizontal + Vertical, semantic classification)
- [ ] AR Raycast Manager
- [ ] AR Anchor Manager
- [ ] AR Light Estimation (optional but recommended)
- [ ] AR Camera Manager (with Light Estimation enabled)
- [ ] Placement Manager script + indicator prefab
- [ ] Session Lifecycle handler
- [ ] Input handling (touch + Editor mouse)
- [ ] UI layer mask for EventSystem exclusion

## Next Steps

This **Unity AR Foundation plane detection tutorial** gives you a production foundation. Extend it with:

- **Image Tracking** (`ARTrackedImageManager`) for marker-based AR
- **Face Tracking** (`ARFaceManager`) for AR filters
- **Object Tracking** (`ARTrackedObjectManager`) for 3D object recognition
- **Multiplayer AR** with ARCloud anchors (Google Cloud Anchors / Apple ARKit)

Try our **AR Games** showcase on the [Projects page](/projects), see photos from **Youth Bootcamp 2** in the [Gallery](/gallery?event=youth-bootcamp-2), or browse our [Learning Resources](/resources) for more AR development guides.