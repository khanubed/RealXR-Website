import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Keep this as a local fallback just in case the API doesn't return a video URL
import heroVideoFallback from "../../assets/video/hero.webm";
import { heroData } from "../../data/heroData";

gsap.registerPlugin(ScrollTrigger);

const defaultContent = heroData;

const DESKTOP_QUERY = "(min-width: 769px)";
const MOBILE_QUERY = "(max-width: 768px)";
const FALLBACK_DURATION_SEC = 4;

// Kick the decoder once so later seeks are near-instant instead of stalling
// on the first few frames. Muted autoplay is allowed, and the fixed layer is
// hidden at this point, so the brief play/pause is invisible.
function warmDecoder(video) {
  if (video.readyState >= 1 && video.paused) {
    video.play().catch(() => {});
    video.pause();
  }
}

const HeroVideo = ({ content = defaultContent }) => {
  const wrapperRef = useRef(null);
  const fixedRef = useRef(null);
  const videoRef = useRef(null);
  const videoInnerRef = useRef(null);
  const bigTextRef = useRef(null);
  const h1Ref = useRef(null);

  useGSAP(
    () => {
      const video = videoRef.current;
      const wrapper = wrapperRef.current;
      const fixedEl = fixedRef.current;
      const videoInner = videoInnerRef.current;
      const bigText = bigTextRef.current;
      const h1Element = h1Ref.current;

      let hideTimer = null;

      const showFixed = () => {
        if (hideTimer) {
          clearTimeout(hideTimer);
          hideTimer = null;
        }
        fixedEl.style.visibility = "visible";
        fixedEl.style.opacity = 1;
      };

      const hideFixed = (self) => {
        if (hideTimer) clearTimeout(hideTimer);
        fixedEl.style.opacity = 0;
        hideTimer = setTimeout(() => {
          if (!self.isActive) fixedEl.style.visibility = "hidden";
          hideTimer = null;
        }, 300);
      };

      const mm = gsap.matchMedia();

      // ---------------------------------------------------------------
      // DESKTOP: scroll-scrubbed video (scrub -> fade -> slide)
      // ---------------------------------------------------------------
      mm.add(DESKTOP_QUERY, () => {
        let lastWidth = window.innerWidth;
        let duration = video.duration || FALLBACK_DURATION_SEC;

        const getMetrics = () => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const totalScrollDistance = h1Element.offsetWidth;
          const scrubPx = duration * 500;
          const fadePx = vh * 0.8;
          const slidePx = totalScrollDistance * 1.2;
          const totalPx = scrubPx + fadePx + slidePx;
          return { vw, vh, totalScrollDistance, scrubPx, fadePx, slidePx, totalPx };
        };

        const applyHeight = () => {
          const { vh, totalPx } = getMetrics();
          wrapper.style.height = `${vh + totalPx}px`;
        };

        video.pause();
        video.currentTime = 0;
        warmDecoder(video);
        applyHeight();

        gsap.set(videoInner, { opacity: 1 });
        gsap.set(bigText, { x: window.innerWidth, opacity: 0 });

        const st = ScrollTrigger.create({
          trigger: wrapper,
          start: "top 20%",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onEnter: showFixed,
          onEnterBack: showFixed,
          onLeave: hideFixed,
          onLeaveBack: hideFixed,
          onUpdate: (self) => {
            if (!videoInner || !bigText || !h1Element) return;
            const { vw, totalScrollDistance, scrubPx, fadePx, totalPx } =
              getMetrics();
            const scrubRatio = scrubPx / totalPx;
            const fadeRatio = fadePx / totalPx;

            if (self.progress <= scrubRatio) {
              // PHASE 1: video scrubbing
              const videoProgress = self.progress / scrubRatio;
              const targetTime = videoProgress * duration;
              if (Math.abs(video.currentTime - targetTime) > 0.01) {
                video.currentTime = targetTime;
              }

              gsap.set(videoInner, { opacity: 1 });
              gsap.set(bigText, { x: vw, opacity: 0 });
            } else if (self.progress <= scrubRatio + fadeRatio) {
              // PHASE 2: video fades, held on last frame
              if (Math.abs(video.currentTime - duration) > 0.01) {
                video.currentTime = duration;
              }
              const fadeProgress = (self.progress - scrubRatio) / fadeRatio;

              gsap.set(videoInner, { opacity: 1 - fadeProgress });
              gsap.set(bigText, { x: vw, opacity: 0 });
            } else {
              // PHASE 3: text marquee slides in
              if (Math.abs(video.currentTime - duration) > 0.01) {
                video.currentTime = duration;
              }
              gsap.set(videoInner, { opacity: 0 });

              const slideStart = scrubRatio + fadeRatio;
              const slideProgress =
                (self.progress - slideStart) / (1 - slideStart);
              const textX = vw - slideProgress * totalScrollDistance;

              gsap.set(bigText, {
                x: textX,
                opacity: Math.min(1, slideProgress * 8),
              });
            }
          },
        });

        const onMetadata = () => {
          duration = video.duration || FALLBACK_DURATION_SEC;
          warmDecoder(video);
          applyHeight();
          ScrollTrigger.refresh();
        };

        const handleResize = () => {
          if (window.innerWidth === lastWidth) return;
          lastWidth = window.innerWidth;
          applyHeight();
          ScrollTrigger.refresh();
        };

        if (video.readyState < 1) {
          video.addEventListener("loadedmetadata", onMetadata, { once: true });
        }
        window.addEventListener("resize", handleResize);
        ScrollTrigger.refresh();

        return () => {
          video.removeEventListener("loadedmetadata", onMetadata);
          window.removeEventListener("resize", handleResize);
          st.kill();
        };
      });

      // ---------------------------------------------------------------
      // MOBILE: one-time playback on entering view, freeze on last frame,
      // then fade + text marquee continue with normal scroll.
      // ---------------------------------------------------------------
      mm.add(MOBILE_QUERY, () => {
        let lastWidth = window.innerWidth;
        let hasPlayed = false;

        const getMetrics = () => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const totalScrollDistance = h1Element.offsetWidth;
          const playPx = vh * 0.85;
          const fadePx = vh * 0.8;
          const slidePx = totalScrollDistance * 1.2;
          const totalPx = playPx + fadePx + slidePx;
          return { vw, vh, totalScrollDistance, playPx, fadePx, slidePx, totalPx };
        };

        const applyHeight = () => {
          const { vh, totalPx } = getMetrics();
          wrapper.style.height = `${vh + totalPx}px`;
        };

        video.pause();
        video.currentTime = 0;
        warmDecoder(video);
        applyHeight();

        gsap.set(videoInner, { opacity: 1 });
        gsap.set(bigText, { x: window.innerWidth, opacity: 0 });

        const playOnce = () => {
          if (hasPlayed) return;
          hasPlayed = true;
          video.currentTime = 0;
          video.play().catch(() => {
            video.currentTime = video.duration || FALLBACK_DURATION_SEC;
          });
        };

        const st = ScrollTrigger.create({
          trigger: wrapper,
          start: "top center",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onEnter: () => {
            showFixed();
            playOnce();
          },
          onEnterBack: () => {
            showFixed();
            playOnce();
          },
          onLeave: (self) => {
            hasPlayed = false;
            hideFixed(self);
          },
          onLeaveBack: (self) => {
            hasPlayed = false;
            hideFixed(self);
          },
          onUpdate: (self) => {
            if (!videoInner || !bigText || !h1Element) return;
            const { vw, totalScrollDistance, playPx, fadePx, totalPx } =
              getMetrics();
            const playRatio = playPx / totalPx;
            const fadeRatio = fadePx / totalPx;
            const targetEnd = video.duration || FALLBACK_DURATION_SEC;

            if (self.progress <= playRatio) {
              // PHASE 1 (mobile): video plays on its own, not scroll-tied.
              gsap.set(videoInner, { opacity: 1 });
              gsap.set(bigText, { x: vw, opacity: 0 });
            } else if (self.progress <= playRatio + fadeRatio) {
              // PHASE 2: pause and fade out the last frame
              if (!video.paused) video.pause();
              if (Math.abs(video.currentTime - targetEnd) > 0.05) {
                video.currentTime = targetEnd;
              }
              const fadeProgress = (self.progress - playRatio) / fadeRatio;
              gsap.set(videoInner, { opacity: 1 - fadeProgress });
              gsap.set(bigText, { x: vw, opacity: 0 });
            } else {
              // PHASE 3: text marquee slides in
              if (!video.paused) video.pause();
              gsap.set(videoInner, { opacity: 0 });

              const slideStart = playRatio + fadeRatio;
              const slideProgress =
                (self.progress - slideStart) / (1 - slideStart);
              const textX = vw - slideProgress * totalScrollDistance;

              gsap.set(bigText, {
                x: textX,
                opacity: Math.min(1, slideProgress * 8),
              });
            }
          },
        });

        const handleResize = () => {
          // Ignore height-only resizes caused by mobile browser toolbar collapse
          if (window.innerWidth === lastWidth) return;
          lastWidth = window.innerWidth;
          applyHeight();
          ScrollTrigger.refresh();
        };

        window.addEventListener("resize", handleResize);
        ScrollTrigger.refresh();

        return () => {
          window.removeEventListener("resize", handleResize);
          st.kill();
        };
      });

      return () => {
        if (hideTimer) clearTimeout(hideTimer);
        mm.revert();
      };
    },
    { scope: wrapperRef, dependencies: [content] }
  );

  return (
    <>
      <div className="w-full h-32 bg-gradient-to-b from-white to-black" />

      {/* Tall spacer */}
      <div
        ref={wrapperRef}
        style={{ position: "relative", width: "100%", background: "#000" }}
      />

      {/* Fixed layer */}
      <div
        ref={fixedRef}
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100dvh",
          background: "#000",
          overflow: "hidden",
          visibility: "hidden",
          opacity: 0,
          pointerEvents: "none",
          transition: "opacity 0.25s ease",
          zIndex: 20,
        }}
      >
        {/* Video Frame */}
        <div
          ref={videoInnerRef}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            willChange: "opacity",
          }}
        >
          {/* Dynamic Video Element */}
          <video
            ref={videoRef}
            src={content.videoUrl || heroVideoFallback}
            muted
            playsInline
            preload="auto"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Text Layer */}
        <div
          ref={bigTextRef}
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            userSelect: "none",
            willChange: "transform, opacity",
            width: "max-content",
          }}
        >
          {/* Dynamic Marquee Text */}
          <h1
            ref={h1Ref}
            style={{
              color: "#ffffff",
              fontSize: "clamp(4rem, 10vw, 11rem)",
              fontFamily: "Syne, sans-serif",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              whiteSpace: "nowrap",
              display: "inline-block",
            }}
          >
            {content.marqueeText}
          </h1>
        </div>

        {/* Bottom fade Overlay */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: 160,
            background: "linear-gradient(to bottom, transparent, #000)",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />

        {/* Dynamic Scroll tracker graphics */}
        <div
          style={{
            position: "absolute",
            bottom: 36,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            zIndex: 5,
          }}
        >
          <span
            style={{
              fontSize: "0.6rem",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.3)",
              fontFamily: "Space Grotesk, sans-serif",
            }}
          >
            {content.scrollText}
          </span>
          <div
            style={{
              width: 1,
              height: 44,
              background: "linear-gradient(to bottom, #00F5D4, transparent)",
              animation: "scrollLine 2s ease infinite",
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes scrollLine {
          0%   { transform: scaleY(0); transform-origin: top; }
          50%  { transform: scaleY(1); transform-origin: top; }
          51%  { transform: scaleY(1); transform-origin: bottom; }
          100% { transform: scaleY(0); transform-origin: bottom; }
        }
      `}</style>
    </>
  );
};

export default HeroVideo;
