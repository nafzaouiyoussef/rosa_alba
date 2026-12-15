"use client";

import { useEffect, useRef, useState } from "react";
import { tr } from "@/lib/tr";
import { useLang } from "./Providers";

/**
 * Round "story" video bubble that plays the video WITH its voice as soon as the page opens.
 * Browsers only allow sound before any touch in some cases, so: we try with sound first; if the browser refuses,
 * the video plays silently and the sound starts on the visitor's first tap / key press anywhere on the page.
 * The little speaker button mutes / unmutes. Tapping the bubble opens the big player.
 */
export default function VideoCircle({ live, full, poster }: { live: string; full: string; poster: string }) {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(true);
  const bubble = useRef<HTMLVideoElement>(null);
  const big = useRef<HTMLVideoElement>(null);
  const openRef = useRef(false);
  openRef.current = open;

  // start with sound, fall back to silent + unmute on the first touch
  useEffect(() => {
    const el = bubble.current;
    if (!el) return;
    let done = false;
    const events = ["pointerup", "touchend", "click", "keydown"] as const;
    const off = () => events.forEach((e) => document.removeEventListener(e, unlock, true));
    function unlock() {
      if (done || openRef.current) return;
      el!.muted = false;
      el!.play()
        .then(() => {
          done = true;
          setMuted(false);
          off();
        })
        .catch(() => {
          el!.muted = true;
        });
    }
    el.muted = false;
    el.volume = 1;
    el.play()
      .then(() => {
        done = true;
        setMuted(false);
      })
      .catch(() => {
        el.muted = true;
        setMuted(true);
        el.play().catch(() => {});
        events.forEach((e) => document.addEventListener(e, unlock, true));
      });
    const onHide = () => {
      if (document.hidden) el.pause();
      else if (!openRef.current) el.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      off();
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  // big player: pause the bubble (no double voice), close with Esc
  useEffect(() => {
    const el = bubble.current;
    if (!open) {
      el?.play().catch(() => {});
      return;
    }
    el?.pause();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    big.current?.play().catch(() => {});
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  function toggleSound(e: React.MouseEvent) {
    e.stopPropagation();
    const el = bubble.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
    el.play().catch(() => {});
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <span className="relative block h-24 w-24 shrink-0 rounded-full bg-gradient-to-tr from-gold via-brand-400 to-brand-600 p-[3px] shadow-soft sm:h-28 sm:w-28">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="block h-full w-full overflow-hidden rounded-full border-2 border-white bg-brand-50"
            aria-label={tr(lang, "Agrandir la vidéo", "تكبير الفيديو")}
          >
            <video
              ref={bubble}
              src={live}
              poster={poster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="h-full w-full object-cover"
              style={{ objectPosition: "50% 25%" }}
            />
          </button>
          <button
            type="button"
            onClick={toggleSound}
            className="absolute -bottom-0.5 -end-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white ring-2 ring-white"
            aria-label={muted ? tr(lang, "Activer le son", "تشغيل الصوت") : tr(lang, "Couper le son", "كتم الصوت")}
          >
            {muted ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M16.5 12A4.5 4.5 0 0 0 14 8v2.2l2.4 2.4c.1-.2.1-.4.1-.6zM19 12c0 .9-.2 1.8-.5 2.6l1.5 1.5A9 9 0 0 0 21 12c0-4.3-3-7.9-7-8.8v2.1c2.9.9 5 3.5 5 6.7zM4.3 3 3 4.3 7.7 9H3v6h4l5 5v-6.7l4.3 4.3c-.7.5-1.4.9-2.3 1.2v2.1a9 9 0 0 0 3.5-1.8l2.2 2.2 1.3-1.3L4.3 3zM12 4 9.9 6.1 12 8.2V4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1c2.9.9 5 3.5 5 6.7s-2.1 5.8-5 6.7v2.1c4-.9 7-4.5 7-8.8s-3-7.9-7-8.8z" />
              </svg>
            )}
          </button>
        </span>
        <span className="text-sm font-semibold leading-snug text-ink">
          {tr(lang, "Voir en vidéo", "شاهدي الفيديو")}
          <span className="block text-xs font-normal text-ink/60">
            {muted ? tr(lang, "Touchez l'écran pour le son", "المسي الشاشة لتسمعي الصوت") : tr(lang, "Appuyez pour agrandir", "اضغطي للتكبير")}
          </span>
        </span>
      </div>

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
            ref={big}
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
