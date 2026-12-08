import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

export default function RedSection() {
  const containerRef = useRef(null);
  const redPanelRef = useRef(null);

  // Scoped typography refs
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const line3Ref = useRef(null);
  const taglineRef = useRef(null);
  const bgWatermarkRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 768px)",
          isMobile: "(max-width: 767px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isMobile, reduceMotion } = context.conditions;

          if (reduceMotion) {
            gsap.set(bgWatermarkRef.current, { opacity: 0.08, scale: 1 });
            return;
          }

          // Single combined ScrollTrigger for pinning + scrub timeline
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: redPanelRef.current,
              start: "top top",
              end: isMobile ? "+=85%" : "+=130%",
              pin: true,
              pinSpacing: true,
              anticipatePin: 1,
              scrub: isMobile ? 0.6 : 1,
              invalidateOnRefresh: true,
            },
          });

          const shiftX = isMobile ? 14 : 25;

          tl.to(line1Ref.current, { xPercent: -shiftX, opacity: 0, ease: "none" }, 0)
            .to(line3Ref.current, { xPercent: shiftX, opacity: 0, ease: "none" }, 0)
            // Strictly GPU-composited properties (no letterSpacing reflow)
            .to(
              line2Ref.current,
              {
                scale: isMobile ? 1.03 : 1.05,
                yPercent: -8,
                opacity: 0.15,
                ease: "none",
              },
              0
            )
            .to(
              taglineRef.current,
              {
                yPercent: 15,
                opacity: 0,
                scale: 0.95,
                ease: "none",
              },
              0
            )
            .fromTo(
              bgWatermarkRef.current,
              { scale: 0.85, opacity: 0 },
              { scale: isMobile ? 1.05 : 1.1, opacity: 0.08, ease: "none" },
              0
            );
        }
      );

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="w-full relative bg-[#0A0A0C]">
      <div
        ref={redPanelRef}
        className="relative z-10 w-full h-[100dvh] min-h-[560px] bg-[#FF5A60] text-white overflow-hidden"
      >
        {/* Kinetic Abstract Watermark Layer */}
        <div
          ref={bgWatermarkRef}
          className="absolute syne-800 inset-0 flex items-center justify-center font-black text-[18vw] md:text-[13vw] uppercase tracking-tighter text-black select-none pointer-events-none will-change-transform"
        >
          REAL XR
        </div>

        {/* Core Layout Interface Container */}
        <div className="relative z-10 w-full h-full flex flex-col justify-center md:flex-row md:justify-between md:items-center gap-8 sm:gap-10 px-6 py-12 sm:px-12 md:px-16 lg:px-24 md:py-16">
          {/* Main Typography Track */}
          <div className="select-none w-full md:max-w-2xl lg:max-w-4xl">
            <h2 className="syne-800 tracking-tight uppercase flex flex-col space-y-1.5 sm:space-y-2">
              <span
                ref={line1Ref}
                className="inline-block will-change-transform text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight text-white/90 font-bold"
              >
                Built At
              </span>
              <span
                ref={line2Ref}
                className="inline-block will-change-transform origin-left text-black/85 md:text-black md:mix-blend-overlay font-black text-[clamp(1.85rem,7.2vw,4rem)] leading-[1.06] tracking-tighter"
              >
                <span className="block">Institute of</span>
                <span className="block">Engineering and Science</span>
              </span>
              <span
                ref={line3Ref}
                className="inline-block will-change-transform text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight text-white font-bold"
              >
                IPS Academy
              </span>
            </h2>
          </div>

          {/* Right Text Block Frame */}
          <div
            ref={taglineRef}
            className="shrink-0 md:text-right w-full max-w-xs md:max-w-sm lg:max-w-md will-change-transform"
          >
            <p className="orbitron-600 text-xs sm:text-base md:text-lg lg:text-xl tracking-wider uppercase leading-relaxed sm:leading-8 lg:leading-10 text-white/95">
              Where Imagination <br /> Meets Engineering
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
