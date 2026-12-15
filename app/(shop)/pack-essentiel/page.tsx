import type { Metadata } from "next";
import Link from "next/link";
import { getProducts, getReviews, getSettings } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { pick, tr } from "@/lib/tr";
import { faqs } from "@/lib/content";
import { SUBSTITUTE_SLUG, essentialPct, essentialProducts, giftProduct } from "@/lib/offers";
import BundleOrderBox from "@/components/BundleOrderBox";
import VideoCircle from "@/components/VideoCircle";
import PackStickyBar from "@/components/PackStickyBar";
import { fmt, lineTotal } from "@/lib/pricing";
import ProductImage from "@/components/ProductImage";
import FaqList from "@/components/FaqList";
import Reviews from "@/components/Reviews";

export const metadata: Metadata = {
  title: "Pack Essentiel Rosa Alba",
  description: "Les soins Rosa Alba essentiels en pack, avec remise et un gel gommage offert. Livraison gratuite au Maroc, paiement à la livraison.",
  alternates: { canonical: "/pack-essentiel" },
  openGraph: { title: "Pack Essentiel Rosa Alba", description: "3 soins en pack avec remise et un gommage offert.", images: ["/og.jpg"] }
};

export default async function EssentialPackPage() {
  const lang = getLang();
  const [products, settings, reviews] = await Promise.all([getProducts(), getSettings(), getReviews()]);
  const list = essentialProducts(products);
  const gift = giftProduct(products, settings);
  const pct = essentialPct(settings);
  const packTotal = list.reduce((sum, p) => sum + lineTotal(p, 1, pct), 0);

  if (!settings.bundle2_enabled || list.length < 3) {
    return (
      <div className="container-x section text-center">
        <p>{tr(lang, "Ce pack n'est pas disponible pour le moment.", "هذا العرض غير متوفر حالياً.")}</p>
      </div>
    );
  }

  const swapped = list.some((p) => p.slug === SUBSTITUTE_SLUG);

  const steps = [
    tr(lang, "Matin & soir : sérum anti-âge", "صباحاً ومساءً: السيروم"),
    swapped
      ? tr(lang, "Après la douche : huile sèche sur le corps", "بعد الدوش: الزيت الجاف على الجسم")
      : tr(lang, "Le soir : crème de nuit", "مساءً: كريم الليل"),
    tr(lang, "1–2 fois/semaine : masque éclat rose", "مرة إلى مرتين أسبوعياً: ماسك Éclat Rose")
  ];

  return (
    <>
      <section className="bg-gradient-to-b from-brand-50 to-cream">
        <div className="container-x grid gap-8 py-8 lg:grid-cols-2 lg:gap-12 lg:py-14">
          <div>
            <div className="mb-5">
              <VideoCircle preview="/video/pack-preview.mp4" full="/video/pack-demo.mp4" poster="/video/pack-poster.jpg" />
            </div>
            <span className="inline-block rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-widest text-ink">
              {tr(lang, `Pack -${pct}%${gift ? " + cadeau" : ""}`, `باقة -${pct}%${gift ? " + هدية" : ""}`)}
            </span>
            <h1 className="h-display mt-4">{tr(lang, "Le Pack Essentiel Rosa Alba", "باقة Rosa Alba الأساسية")}</h1>
            <p className="mt-4 max-w-lg text-lg text-ink/70">
              {swapped
                ? tr(
                    lang,
                    "Sérum, masque et huile sèche : le visage et le corps, avec un gel gommage offert. Livraison gratuite, paiement à la réception.",
                    "سيروم وماسك وزيت جاف: للوجه والجسم، مع مقشر الوجه هدية. توصيل مجاني والدفع عند الاستلام."
                  )
                : tr(
                    lang,
                    "Sérum, crème de nuit et masque : l'essentiel d'une routine éclat, avec un gel gommage offert. Livraison gratuite, paiement à la réception.",
                    "سيروم وكريم ليلي وماسك: أساس روتين النضارة، مع مقشر الوجه هدية. توصيل مجاني والدفع عند الاستلام."
                  )}
            </p>
            <div className="mt-6 grid grid-cols-4 gap-3">
              {[...list, ...(gift ? [gift] : [])].map((p) => (
                <div key={p.id}>
                  <div className="aspect-[3/4] overflow-hidden rounded-xl shadow-soft"><ProductImage product={p} lang={lang} /></div>
                  <div className="mt-1.5 text-[11px] font-semibold leading-tight">
                    {pick(p, "name", lang) as string}
                    {gift && p.id === gift.id && <span className="ms-1 text-[#7a5d1c]">· {tr(lang, "offert", "هدية")}</span>}
                  </div>
                </div>
              ))}
            </div>
            <ol className="mt-6 space-y-2 text-sm text-ink/75">
              {steps.map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-ink/65">
              {tr(lang, "Un seul soin vous intéresse ? ", "تريدين منتجاً واحداً فقط؟ ")}
              <a href="#single" className="font-semibold text-brand-700 underline">{tr(lang, "Voir les produits à l'unité", "شاهدي المنتجات بشكل فردي")}</a>
            </p>
            {settings.bundle_enabled && (
              <p className="mt-3 text-sm text-ink/65">
                {tr(lang, "Envie de tout ? ", "تريدين كل المنتجات؟ ")}
                <Link href="/routine" className="font-semibold text-brand-700 underline">{tr(lang, "Voir la routine complète", "شاهدي الروتين الكامل")}</Link>
              </p>
            )}
          </div>
          <div><BundleOrderBox kind="essential" products={products} settings={settings} /></div>
        </div>
      </section>

      <PackStickyBar price={fmt(packTotal, lang)} />

      <section id="single" className="section scroll-mt-20">
        <div className="container-x">
          <h2 className="h-section text-center">{tr(lang, "Vous ne voulez qu'un seul soin ?", "تريدين منتجاً واحداً فقط؟")}</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-ink/65">
            {tr(
              lang,
              "Pas de problème : commandez le produit seul, livraison gratuite et paiement à la livraison.",
              "لا مشكل: اطلبي المنتج لوحده، التوصيل مجاني والدفع عند الاستلام."
            )}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}#order`} className="card group block overflow-hidden p-2">
                <div className="aspect-[4/5] overflow-hidden rounded-[1.1rem] bg-brand-50">
                  <ProductImage product={p} lang={lang} />
                </div>
                <div className="px-2 pb-2 pt-3">
                  <div className="text-sm font-semibold leading-tight">{pick(p, "name", lang) as string}</div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="font-bold">{fmt(Number(p.price), lang)}</span>
                    <span className={`text-xs font-semibold ${p.stock > 0 ? "text-brand-700" : "text-ink/50"}`}>
                      {p.stock > 0 ? tr(lang, "Commander →", "اطلبي ←") : tr(lang, "Rupture de stock", "غير متوفر")}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-center text-sm">
            <Link href="/#produits" className="font-semibold text-brand-700 underline">{tr(lang, "Voir tous les produits", "شاهدي جميع المنتجات")}</Link>
          </p>
        </div>
      </section>

      <Reviews reviews={reviews} lang={lang} />

      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-8 text-center">{tr(lang, "Questions fréquentes", "أسئلة شائعة")}</h2>
          <FaqList items={faqs(lang, settings.delivery_days)} />
        </div>
      </section>
    </>
  );
}
