import React, {
  forwardRef,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import img1 from "../../assets/hero/img1.webp";

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const TUNNEL_DEPTH = 3200;

// Desktop only: how long the hero stays pinned while scrolling.
const PIN_DISTANCE = 3800;

const PERSPECTIVE = 1500;

const MOBILE_QUERY = "(max-width: 767px)";

// Wall size (px) the photo patterns were designed for (~1440x900 desktop).
// On mobile, pixel positions are multiplied by (actualWall / REF_WALL).
const REF_WALL = 468;

const WALL_WIDTH = "var(--wall-width)";
const WALL_HEIGHT = "var(--wall-height)";

const IMAGE_WIDTH = "var(--image-width)";
const IMAGE_HEIGHT = "var(--image-height)";

const MIN_SCALE = 0.68;
const MAX_SCALE = 1.16;

const MIN_STRETCH_X = 0.86;
const MAX_STRETCH_X = 1.1;

const MIN_STRETCH_Y = 0.92;
const MAX_STRETCH_Y = 1.06;

const ROW_SPACING = 205;

const OPACITY_FLOOR_DESKTOP = 0.38;
const OPACITY_FLOOR_MOBILE = 0.25;

type Wall = "top" | "bottom" | "left" | "right";

const WALLS: Wall[] = ["top", "bottom", "left", "right"];

interface Photo {
  id: string;
  wall: Wall;
  row: number;
  column: number;
  src: string;
  position: number;
  size: number;
  rotation: number;
}

const PHOTO_URLS = Array.from({ length: 48 }, () => img1);

/* Desktop: 4 / 4 / 3 photos per row (unchanged) */
const HORIZONTAL_PATTERNS = [
  [-470, -160, 180, 470],
  [-500, -235, 115, 455],
  [-455, -85, 270],
];

const VERTICAL_PATTERNS = [
  [-450, -145, 185, 465],
  [-490, -220, 120, 460],
  [-450, -70, 270],
];

/* Mobile: 3 photos per row, larger and better spaced */
const MOBILE_HORIZONTAL_PATTERNS = [
  [-360, 0, 360],
  [-380, -120, 240],
  [-300, 60, 330],
];

const MOBILE_VERTICAL_PATTERNS = [
  [-360, 0, 360],
  [-370, -110, 250],
  [-300, 70, 340],
];

const SIZE_PATTERN = [
  0.92, 1.04, 0.86, 1.08, 0.96, 0.88, 1.05, 0.9, 1.02, 0.86, 1.08, 0.94,
];

const ROTATION_PATTERN = [
  -2.2, 1.4, -1.5, 2.0, -1.2, 2.4, -1.8, 1.1, -2.0, 1.7, -1.0, 2.2,
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getIsMobile() {
  return (
    typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches
  );
}

function buildWallPhotos(isMobile: boolean): Photo[] {
  const photos: Photo[] = [];
  let imageIndex = 0;

  WALLS.forEach((wall) => {
    const vertical = wall === "left" || wall === "right";

    const patterns = vertical
      ? isMobile
        ? MOBILE_VERTICAL_PATTERNS
        : VERTICAL_PATTERNS
      : isMobile
        ? MOBILE_HORIZONTAL_PATTERNS
        : HORIZONTAL_PATTERNS;

    patterns.forEach((positions, rowIndex) => {
      positions.forEach((position, columnIndex) => {
        photos.push({
          id: `${wall}-${rowIndex}-${columnIndex}`,
          wall,
          row: rowIndex,
          column: columnIndex,
          src: PHOTO_URLS[imageIndex % PHOTO_URLS.length],
          position,
          size: SIZE_PATTERN[imageIndex % SIZE_PATTERN.length],
          rotation: ROTATION_PATTERN[imageIndex % ROTATION_PATTERN.length],
        });

        imageIndex++;
      });
    });
  });

  return photos;
}

const WALL_CLASSES: Record<Wall, string> = {
  top: "absolute left-1/2 top-0 flex items-center justify-center",
  bottom: "absolute bottom-0 left-1/2 flex items-center justify-center",
  left: "absolute left-0 top-1/2 flex items-center justify-center",
  right: "absolute right-0 top-1/2 flex items-center justify-center",
};

function getWallStyle(wall: Wall): React.CSSProperties {
  const horizontal = wall === "top" || wall === "bottom";

  return {
    width: horizontal ? WALL_WIDTH : WALL_HEIGHT,
    height: horizontal ? WALL_HEIGHT : WALL_WIDTH,
    ...(horizontal
      ? { marginLeft: `calc(${WALL_WIDTH} / -2)` }
      : { marginTop: `calc(${WALL_WIDTH} / -2)` }),
    transformStyle: "preserve-3d",
    transformOrigin: "center center",
  };
}

/* ------------------------------------------------------------------ */
/* Photo card                                                          */
/* ------------------------------------------------------------------ */

interface PhotoCardProps {
  photo: Photo;
}

const PhotoCard = forwardRef<HTMLDivElement, PhotoCardProps>(
  ({ photo }, ref) => {
    return (
      <div
        ref={ref}
        className="pointer-events-none absolute left-1/2 top-1/2 overflow-hidden rounded-[6px] border border-white/[0.12] bg-white/[0.025] shadow-[0_6px_16px_rgba(0,0,0,0.35)] md:rounded-[8px] md:shadow-[0_18px_50px_rgba(0,0,0,0.42)] md:will-change-transform"
        style={{
          width: IMAGE_WIDTH,
          height: IMAGE_HEIGHT,
          transformStyle: "preserve-3d",
          transformOrigin: "center center",
        }}
      >
        <img
          src={photo.src}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full select-none object-cover"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-black/20" />
      </div>
    );
  }
);

PhotoCard.displayName = "PhotoCard";

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/*   - Mobile (< 768px): static, shows the final "arrived" state       */
/*   - Desktop (>= 768px): original pinned scroll-driven tunnel        */
/* ------------------------------------------------------------------ */

export default function InfiniteScrollHero() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const wallRefs = useRef<Record<Wall, HTMLDivElement | null>>({
    top: null,
    bottom: null,
    left: null,
    right: null,
  });

  const photoRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [isMobile, setIsMobile] = useState<boolean>(getIsMobile);

  // Switch mode if the viewport crosses the breakpoint (rotation / resize).
  useLayoutEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);

    setIsMobile(mql.matches);
    mql.addEventListener("change", onChange);

    return () => mql.removeEventListener("change", onChange);
  }, []);

  const photos = useMemo(() => buildWallPhotos(isMobile), [isMobile]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const depthEase = gsap.parseEase("power2.inOut");
    const opacityFloor = isMobile
      ? OPACITY_FLOOR_MOBILE
      : OPACITY_FLOOR_DESKTOP;

    let unit = 1;

    // Mobile only: scale pixel positions to the actual wall size.
    const measure = () => {
      if (!isMobile) {
        unit = 1;
        return;
      }

      const wallWidth = wallRefs.current.top?.offsetWidth || REF_WALL;
      unit = wallWidth / REF_WALL;
    };

    // progress: 0 = far end of the tunnel, 1 = final resting state
    const apply = (progress: number) => {
      const z = -TUNNEL_DEPTH + progress * TUNNEL_DEPTH;
      const smoothDepth = depthEase(progress);

      const scale = MIN_SCALE + smoothDepth * (MAX_SCALE - MIN_SCALE);
      const stretchX =
        MIN_STRETCH_X + smoothDepth * (MAX_STRETCH_X - MIN_STRETCH_X);
      const stretchY =
        MIN_STRETCH_Y + smoothDepth * (MAX_STRETCH_Y - MIN_STRETCH_Y);

      const tunnelRotation = (smoothDepth - 0.5) * 1.2;

      const wallTransforms: Record<Wall, string> = {
        top: `translate3d(0, -50%, ${z}px) rotateX(90deg)`,
        bottom: `translate3d(0, 50%, ${z}px) rotateX(-90deg)`,
        left: `translate3d(-50%, 0, ${z}px) rotateY(-90deg)`,
        right: `translate3d(50%, 0, ${z}px) rotateY(90deg)`,
      };

      WALLS.forEach((wall) => {
        const element = wallRefs.current[wall];
        if (!element) return;

        element.style.transform = wallTransforms[wall];
      });

      const rowSpacing = ROW_SPACING * unit;
      const opacity = String(opacityFloor + smoothDepth * (1 - opacityFloor));

      photos.forEach((photo) => {
        const element = photoRefs.current[photo.id];
        if (!element) return;

        const rowPosition = (photo.row - 1) * rowSpacing;
        const finalPosition = photo.position * unit;

        const finalScale = scale * photo.size;
        const finalScaleX = finalScale * stretchX;
        const finalScaleY = finalScale * stretchY;

        const rotation = photo.rotation + tunnelRotation;

        const horizontalWall = photo.wall === "top" || photo.wall === "bottom";

        const x = horizontalWall ? finalPosition : rowPosition;
        const y = horizontalWall ? rowPosition : finalPosition;

        element.style.transform = `translate3d(${x}px, ${y}px, 0) rotateZ(${rotation}deg) scale3d(${finalScaleX}, ${finalScaleY}, 1)`;
        element.style.opacity = opacity;
      });
    };

    /* ---------------- Mobile: static end state ---------------- */
    if (isMobile) {
      measure();
      apply(1);

      const observer = new ResizeObserver(() => {
        measure();
        apply(1);
      });

      observer.observe(section);

      return () => observer.disconnect();
    }

    /* ---------------- Desktop: pinned scroll tunnel ---------------- */
    const ctx = gsap.context(() => {
      gsap.set(sceneRefHolder(section), {
        perspective:
          parseFloat(
            getComputedStyle(section).getPropertyValue("--scene-perspective")
          ) || PERSPECTIVE,
        transformStyle: "preserve-3d",
      });

      Object.values(photoRefs.current).forEach((element) => {
        if (!element) return;

        gsap.set(element, {
          force3D: true,
          transformStyle: "preserve-3d",
        });
      });

      measure();
      apply(0);

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: `+=${PIN_DISTANCE}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,

        onRefresh: (self) => apply(self.progress),
        onUpdate: (self) => apply(self.progress),
      });
    }, section);

    return () => {
      ctx.revert();
    };
  }, [isMobile, photos]);

  return (
    <section
      ref={sectionRef}
      className="relative h-[100svh] w-full overflow-hidden bg-black [--wall-width:min(105vw,68vh)] [--wall-height:min(105vw,68vh)] [--image-width:calc(var(--wall-width)*0.27)] [--image-height:calc(var(--wall-width)*0.27)] [--scene-perspective:1100px] max-sm:min-h-[560px] md:h-screen md:[--wall-width:min(52vw,52vh)] md:[--wall-height:min(52vw,52vh)] md:[--image-width:clamp(105px,10vw,165px)] md:[--image-height:clamp(105px,10vw,165px)] md:[--scene-perspective:1500px]"
    >
      {/* 3D scene */}
      <div
        data-scene
        className="absolute inset-0 overflow-hidden"
        style={{
          perspective: "var(--scene-perspective)",
          perspectiveOrigin: "50% 50%",
          transformStyle: "preserve-3d",
        }}
      >
        {WALLS.map((wall) => (
          <div
            key={wall}
            ref={(element) => {
              wallRefs.current[wall] = element;
            }}
            className={WALL_CLASSES[wall]}
            style={getWallStyle(wall)}
          >
            {photos
              .filter((photo) => photo.wall === wall)
              .map((photo) => (
                <PhotoCard
                  key={photo.id}
                  photo={photo}
                  ref={(element) => {
                    photoRefs.current[photo.id] = element;
                  }}
                />
              ))}
          </div>
        ))}

        <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(68vw,48vh)] -translate-x-1/2 -translate-y-1/2 border border-white/[0.08] md:w-[min(52vw,52vh)]" />

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[38vh] w-[62vw] -translate-x-1/2 -translate-y-1/2 border border-white/[0.045] sm:h-[46vh] sm:w-[46vw]" />
      </div>

      {/* Mobile-only soft backdrop so the copy stays readable */}
      <div className="pointer-events-none absolute inset-0 z-[45] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.75)_0%,transparent_60%)] md:hidden" />

      {/* Copy */}
      <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center px-5 sm:px-6">
        <div className="pointer-events-auto flex w-full max-w-[720px] flex-col items-center text-center">
          <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.22em] text-white/55 sm:mb-5 sm:text-xs sm:tracking-[0.35em] md:text-white/45">
            SaaS Hospitality Platform
          </p>

          <h1 className="text-[34px] font-semibold leading-[1.06] tracking-[-0.045em] text-white sm:text-5xl sm:leading-[1.02] sm:tracking-[-0.05em] md:text-6xl lg:text-[72px]">
            Build smarter.
            <br />
            Grow faster.
          </h1>

          <p className="mt-4 max-w-[540px] text-sm leading-6 text-white/70 sm:mt-6 sm:text-base sm:leading-7 md:text-white/55">
            Powerful hospitality technology designed to simplify operations,
            increase bookings and create better guest experiences.
          </p>

          {/*
            CTA buttons go here. On mobile make them full width, e.g.:
            <div className="mt-6 flex w-full flex-col items-center gap-3 sm:mt-8 sm:w-auto sm:flex-row">
              <a className="w-full sm:w-auto ...">Get started</a>
            </div>
          */}
        </div>
      </div>

      {/* Vignette + edge fades */}
      <div className="pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(circle_at_center,transparent_15%,rgba(0,0,0,0.25)_55%,rgba(0,0,0,0.88)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 h-36 bg-gradient-to-b from-black to-transparent" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-36 bg-gradient-to-t from-black to-transparent" />

      {/* Scroll hint */}
      <div className="absolute bottom-7 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2 text-[9px] uppercase tracking-[0.3em] text-white/30">
        <span>Scroll</span>

        <span className="h-8 w-px bg-gradient-to-b from-white/40 to-transparent" />
      </div>
    </section>
  );
}

/* Finds the 3D scene element inside the section. */
function sceneRefHolder(section: HTMLElement) {
  return section.querySelector<HTMLElement>("[data-scene]") as HTMLElement;
}