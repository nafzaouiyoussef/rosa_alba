"use client";

import { useEffect, useRef, useState } from "react";
import { tr } from "@/lib/tr";
import { useLang } from "./Providers";

/**
 * Round "story" video bubble: a short muted loop in a gradient ring. Tap it to open the full video with sound.
 * The full video is only fetched when opened (preload none), so the page stays light on mobile data.
 */
export default function VideoCircle({ preview, full, poster }: { preview: string; full: string; poster: string }) {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const player = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    player.current?.play().catch(() => {});
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex items-center gap-3 text-start"
        aria-label={tr(lang, "Voir la vidéo", "شاهدي الفيديو")}
      >
        <span className="relative block h-24 w-24 shrink-0 rounded-full bg-gradient-to-tr from-gold via-brand-400 to-brand-600 p-[3px] shadow-soft transition group-active:scale-95 sm:h-28 sm:w-28">
          <span className="block h-full w-full overflow-hidden rounded-full border-2 border-white bg-brand-50">
            <video
              src={preview}
              poster={poster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="h-full w-full object-cover"
            />
          </span>
          <span className="absolute -bottom-0.5 -end-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white ring-2 ring-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </span>
        <span className="text-sm font-semibold leading-snug text-ink">
          {tr(lang, "Voir en vidéo", "شاهدي الفيديو")}
          <span className="block text-xs font-normal text-ink/60">{tr(lang, "Appuyez pour le son", "اضغطي للصوت")}</span>
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-3"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute end-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-ink"
            aria-label={tr(lang, "Fermer", "إغلاق")}
          >
            ×
          </button>
          <video
            ref={player}
            src={full}
            poster={poster}
            controls
            autoPlay
            playsInline
            preload="none"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-full rounded-2xl bg-black"
          />
        </div>
      )}
    </>
  );
}
