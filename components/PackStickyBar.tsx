"use client";

import { useEffect, useState } from "react";
import { tr } from "@/lib/tr";
import { useLang } from "./Providers";

/** Phone-only bar pinned to the bottom: one tap scrolls to the order form. Hidden while the form is on screen. */
export default function PackStickyBar({ price, targetId = "order" }: { price: string; targetId?: string }) {
  const lang = useLang();
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    // hidden while the order form, or the "single product" list, is on screen
    const els = [targetId, "single"].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
        setFormVisible(seen.size > 0);
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [targetId]);

  return () => io.disconnect();
  }, [targetId]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 px-4 py-3 backdrop-blur transition-transform duration-200 lg:hidden ${
        formVisible ? "translate-y-full" : "translate-y-0"
      }`}
    >
      <a
        href={`#${targetId}`}
        className="flex w-full items-center justify-center rounded-full bg-gradient-to-r from-ink to-brand-500 px-5 py-3.5 text-base font-bold text-white shadow-soft"
      >
        {tr(lang, `Commander · ${price}`, `اطلبي الآن · ${price}`)}
      </a>
      <p className="mt-1 text-center text-[11px] text-ink/60">
        {tr(lang, "Paiement à la livraison · Livraison gratuite", "الدفع عند الاستلام · توصيل مجاني")}
      </p>
    </div>
  );
}
