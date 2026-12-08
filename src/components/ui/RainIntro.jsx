import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import DistortText from "../three/DistortText.jsx";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_RAIN_CONFIG = {
  scaleRange: [0.3, 1.0],
  durationRange: [8, 16],
  rotationRange: [-35, 35],
  fallRotationRange: [-30, 30],
  opacityRange: [0.3, 0.85],
  spawnY: -200,
  exitYOffset: 200,
};

/**
 * Shared pinned section with infinitely falling, depth-layered 3D photo rain
 * behind a distorted typography header. Used by both TeamIntro and Moments.
 */
const RainIntro = ({
  images = [],
  title,
  subTitle,
  pinEnd = "+=1200",
  maxMobileItems = 10,
  cardClassName = "w-24 h-24 sm:w-36 sm:h-36 md:w-44 md:h-44 rounded shadow-sm bg-gray-50",
  textContainerClassName = "max-w-5xl",
  titleClassName = "text-black syne-800 font-black tracking-tighter uppercase text-4xl sm:text-7xl md:text-[5vw] leading-[0.88] mb-6",
  defaultAlt = "Captured Moment",
  rainConfig = {},
}) => {
  const containerRef = useRef(null);
  const itemsRef = useRef([]);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Cap active DOM/image elements on mobile to reduce texture memory & compositor load
  const visibleImages = useMemo(
    () => (isMobile ? images.slice(0, maxMobileItems) : images),
    [images, isMobile, maxMobileItems]
  );

  const cfg = { ...DEFAULT_RAIN_CONFIG, ...rainConfig };

  useGSAP(
    () => {
      itemsRef.current = itemsRef.current.slice(0, visibleImages.length);

      if (!visibleImages || visibleImages.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduceMotion: "(prefers-reduced-motion: reduce)",
          allowMotion: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { reduceMotion } = context.conditions;

          const startRainCycle = (el, isInitialSpawn = false) => {
            if (!el || !containerRef.current) return;

            const [minScale, maxScale] = cfg.scaleRange;
            const [minDur, maxDur] = cfg.durationRange;
            const [minRot, maxRot] = cfg.rotationRange;
            const [minFallRot, maxFallRot] = cfg.fallRotationRange;
            const [minOp, maxOp] = cfg.opacityRange;

            const randomScale = gsap.utils.random(minScale, maxScale);
            const randomDuration = gsap.utils.random(minDur, maxDur);
            const startX = gsap.utils.random(2, 98);
            const randomRotation = gsap.utils.random(minRot, maxRot);

            const containerHeight = containerRef.current.offsetHeight;
            const startY = isInitialSpawn
              ? gsap.utils.random(-150, containerHeight)
              : cfg.spawnY;

            gsap.set(el, {
              xPercent: -50,
              yPercent: -50,
              left: `${startX}%`,
              y: startY,
              scale: randomScale,
              rotation: randomRotation,
              opacity: gsap.utils.mapRange(minScale, maxScale, minOp, maxOp, randomScale),
              zIndex: Math.round(randomScale * 10),
            });

            if (reduceMotion) return;

            gsap.to(el, {
              y: containerHeight + cfg.exitYOffset,
              rotation: randomRotation + gsap.utils.random(minFallRot, maxFallRot),
              duration: randomDuration,
              ease: "none",
              onComplete: () => startRainCycle(el, false),
            });
          };

          itemsRef.current.forEach((el) => {
            startRainCycle(el, true);
          });

          if (!reduceMotion) {
            ScrollTrigger.create({
              trigger: containerRef.current,
              start: "top top",
              end: pinEnd,
              pin: true,
              pinSpacing: true,
              anticipatePin: 1,
            });
          }
        }
      );

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [visibleImages.length, pinEnd] }
  );

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[100dvh] min-h-[600px] flex flex-col justify-center items-center overflow-hidden select-none"
    >
      {/* BACKGROUND: Falling Photo Rain (low-res thumbnails) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {visibleImages.map((image, index) => {
          const isString = typeof image === "string";
          const src = isString ? image : image.thumb || image.url;
          const alt = isString ? defaultAlt : image.alt || image.name || defaultAlt;
          const key = (!isString && image.id) || `${src}-${index}`;

          return (
            <div
              key={key}
              ref={(el) => (itemsRef.current[index] = el)}
              className={`absolute overflow-hidden will-change-transform ${cardClassName}`}
            >
              <img
                src={src}
                alt={alt}
                className="w-full h-full object-cover pointer-events-none"
                loading="lazy"
                decoding="async"
                fetchPriority="low"
              />
            </div>
          );
        })}
      </div>

      {/* FOREGROUND: Heavy Typography Header Layer */}
      <div
        className={`relative z-20 text-center ${textContainerClassName} px-6 pointer-events-none mix-blend-difference md:mix-blend-normal`}
      >
        <DistortText className={titleClassName} text={title} />
        {subTitle && (
          <p className="text-black font-medium tracking-tight syne-600 text-sm sm:text-base md:text-lg max-w-4xl mx-auto opacity-90">
            {subTitle}
          </p>
        )}
      </div>
    </section>
  );
};

export default RainIntro;
