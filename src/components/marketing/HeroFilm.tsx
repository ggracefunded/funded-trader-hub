import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

const FILM = "/media/ggfunded-hero-film.mp4";
const POSTER = "/media/ggfunded-hero-film-poster.jpg";

/**
 * Looping film clip behind the home hero. Plain files in public/media so it works on any host.
 * Muted and decorative; visitors who prefer reduced motion see the still poster only.
 */
export function HeroFilm({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.muted = true;
    video.play().catch(() => undefined);
  }, []);

  return (
    <video
      ref={ref}
      aria-hidden
      tabIndex={-1}
      muted
      loop
      playsInline
      preload="metadata"
      poster={POSTER}
      width={1280}
      height={720}
      className={cn("pointer-events-none size-full object-cover", className)}
    >
      <source src={FILM} type="video/mp4" />
    </video>
  );
}
