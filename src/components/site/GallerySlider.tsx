"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type GalleryImage = { url?: string; alt: string };

type GalleryLabels = {
  galleryPrevious: string;
  galleryNext: string;
  gallerySlide: string;
  galleryGoTo: string;
  galleryRole: string;
  gallerySlideRole: string;
};

function fill(text: string, n: number, total: number) {
  return text.replace("{n}", String(n)).replace("{total}", String(total));
}

// Galerie d'un projet en diaporama : une image à la fois.
// Téléphone : on fait glisser du doigt (défilement natif « scroll-snap »).
// Ordinateur : flèches, points, ou touches ← → du clavier.
export function GallerySlider({ images, labels }: { images: GalleryImage[]; labels: GalleryLabels }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const total = images.length;

  function goTo(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.max(0, Math.min(total - 1, index));
    // Respect de la préférence « réduire les animations » (REGLES_DESIGN.md, section 7)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: target * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }

  // L'image affichée est déduite de la position du défilement (doigt, flèches ou points)
  function handleScroll() {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setCurrent(Math.round(track.scrollLeft / track.clientWidth));
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(current + 1);
    }
  }

  const arrowClass =
    "absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border bg-card/90 text-foreground shadow-sm transition-[opacity,transform] duration-200 hover:bg-card active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-0 sm:flex";

  return (
    <div
      role="region"
      aria-roledescription={labels.galleryRole}
      aria-label={fill(labels.gallerySlide, current + 1, total)}
      onKeyDown={handleKeyDown}
      className="mx-auto max-w-3xl"
    >
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, index) => (
            <div
              key={`${index}-${image.alt}`}
              role="group"
              aria-roledescription={labels.gallerySlideRole}
              aria-label={fill(labels.gallerySlide, index + 1, total)}
              aria-hidden={index !== current}
              className="relative aspect-[4/3] w-full shrink-0 snap-center overflow-hidden bg-secondary"
            >
              {image.url ? (
                <Image
                  src={image.url}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 768px) 768px, 100vw"
                  // « contain » : l'image est toujours montrée en entier, jamais rognée (planches, affiches carrées…)
                  className="object-contain"
                />
              ) : (
                <div role="img" aria-label={image.alt} className="h-full w-full" />
              )}
            </div>
          ))}
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 0}
              aria-label={labels.galleryPrevious}
              className={cn(arrowClass, "left-3")}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              disabled={current === total - 1}
              aria-label={labels.galleryNext}
              className={cn(arrowClass, "right-3")}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="mt-2 flex items-center justify-center gap-1">
          {images.map((image, index) => (
            <button
              key={`dot-${index}-${image.alt}`}
              type="button"
              onClick={() => goTo(index)}
              aria-label={fill(labels.galleryGoTo, index + 1, total)}
              aria-current={index === current ? "true" : undefined}
              className="group flex h-11 w-7 items-center justify-center"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all duration-200",
                  index === current ? "w-5 bg-highlight" : "w-2 bg-border group-hover:bg-muted-foreground",
                )}
              />
            </button>
          ))}
          <span className="ml-2 text-sm text-muted-foreground tabular-nums" aria-hidden="true">
            {current + 1} / {total}
          </span>
        </div>
      )}
    </div>
  );
}
