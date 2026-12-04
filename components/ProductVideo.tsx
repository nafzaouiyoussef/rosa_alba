import type { Lang } from "@/lib/types";
import { tr } from "@/lib/tr";

const VIDEOS = {
  gamme: { fr: "La gamme Rosa Alba en vidéo", ar: "منتجات Rosa Alba بالفيديو" },
  huile: { fr: "L'huile sèche en vidéo", ar: "الزيت الجاف بالفيديو" }
};

/** Short presentation video. Nothing but the poster loads until the visitor presses play. */
export default function ProductVideo({ slug, lang }: { slug?: string; lang: Lang }) {
  const id = slug === "huile-seche-moukhalat" ? "huile" : "gamme";
  const title = tr(lang, VIDEOS[id].fr, VIDEOS[id].ar);
  return (
    <section className="section">
      <div className="container-x text-center">
        <h2 className="h-section">{title}</h2>
        <video
          className="mx-auto mt-6 aspect-[9/16] w-full max-w-[340px] rounded-3xl bg-ink shadow-soft"
          controls
          playsInline
          preload="none"
          poster={`/videos/${id}.jpg`}
          aria-label={title}
        >
          <source src={`/videos/${id}.mp4`} type="video/mp4" />
        </video>
      </div>
    </section>
  );
}
