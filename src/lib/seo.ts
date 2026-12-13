/* JSON-LD builders. Only describe what is actually visible on the page. */
const SITE = import.meta.env.SITE.replace(/\/$/, "");

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Liftalk",
  alternateName: "リフトーク",
  url: `${SITE}/`,
  inLanguage: "ja",
  description: "スキー・スノーボードで使える英会話フレーズ集",
};

/** Home is always the first crumb; pass the rest in order. */
export function breadcrumbs(items: { name: string; path: string }[]) {
  const all = [{ name: "Liftalk", path: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE}${it.path}`,
    })),
  };
}

/** The slang dictionary: the list page, with every term pointing at its own page. */
export function definedTermSet(name: string, path: string, terms: { name: string; description: string; path: string }[]) {
  const url = `${SITE}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": url,
    name,
    url,
    inLanguage: "ja",
    hasDefinedTerm: terms.map((t) => ({
      "@type": "DefinedTerm",
      "@id": `${SITE}${t.path}`,
      name: t.name,
      description: t.description,
      url: `${SITE}${t.path}`,
      inDefinedTermSet: url,
    })),
  };
}

/** One term's own page. `setPath` is the dictionary it belongs to. */
export function definedTerm(t: { name: string; alternateName?: string; description: string; path: string }, setPath: string) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    "@id": `${SITE}${t.path}`,
    name: t.name,
    ...(t.alternateName && { alternateName: t.alternateName }),
    description: t.description,
    url: `${SITE}${t.path}`,
    inLanguage: "ja",
    inDefinedTermSet: `${SITE}${setPath}`,
  };
}

/** A question and its answer exactly as the page shows them (see Faq.astro). */
export interface FaqItem {
  q: string;
  a: string;
  /** English phrase shown (with a Listen button) under the answer. */
  en?: string;
  /** Optional "read more" link under the answer. */
  href?: string;
  hrefLabel?: string;
}

/** FAQPage for questions rendered visibly on the same page. Google only shows FAQ rich results for a few
 *  authoritative sites, so this is for understanding (search and AI answers), not for a SERP feature. */
export function faqPage(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.en ? `${it.a} “${it.en}”` : it.a },
    })),
  };
}
