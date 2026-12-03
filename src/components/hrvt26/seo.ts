import type { Metadata } from "next";
import { T, EMAIL, PHONE_TEL, INSTA, type Lang } from "./copy";

const BASE = "https://hrvtmotion.com";
const M = {
  hu: {
    title: "AI agent fejlesztés és üzleti automatizálás kkv-knak | HRVT",
    desc: "AI agenteket és automatizációkat építek kis- és középvállalkozásoknak: ajánlatkérés, számlázás, időpontok, napi riport. Összekötöm az e-mailt, a táblázatot, a számlázót és a CRM-et, te csak jóváhagyod.",
    og: "Az ismétlődő munka lefut magától.",
    path: "/", locale: "hu_HU",
  },
  en: {
    title: "AI agent development & business automation for small businesses | HRVT",
    desc: "I build AI agents and automations for small and mid-sized businesses: quote requests, invoicing, scheduling, daily reports. Connected to your email, spreadsheets, invoicing and CRM, and you just approve.",
    og: "Repetitive work runs on its own.",
    path: "/en", locale: "en_US",
  },
};

export function meta(lang: Lang): Metadata {
  const m = M[lang];
  return {
    metadataBase: new URL(BASE),
    title: { absolute: m.title },
    description: m.desc,
    alternates: { canonical: m.path, languages: { hu: "/", en: "/en", "x-default": "/" } },
    openGraph: { title: `HRVT – ${m.og}`, description: m.desc, url: m.path, siteName: "HRVT", type: "website", locale: m.locale, alternateLocale: [lang === "hu" ? "en_US" : "hu_HU"], images: [{ url: `/og/${lang}.png`, width: 1200, height: 630, alt: `HRVT – ${m.og}` }] },
    twitter: { card: "summary_large_image", title: `HRVT – ${m.og}`, description: m.desc, images: [`/og/${lang}.png`] },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    icons: { icon: "/brand/hrvt-mark.svg", apple: "/apple-icon.png" },
  };
}

export function jsonLd(lang: Lang) {
  const t = T[lang]; const m = M[lang]; const url = BASE + (lang === "hu" ? "/" : "/en");
  const org = {
    "@type": "ProfessionalService", "@id": BASE + "/#hrvt", name: "HRVT", url: BASE + "/", logo: BASE + "/brand/hrvt-logo-light.png",
    image: BASE + `/og/${lang}.png`, email: EMAIL, telephone: PHONE_TEL, sameAs: [INSTA], founder: { "@type": "Person", name: "Ádám" },
    description: m.desc, areaServed: [{ "@type": "Country", name: "Hungary" }, { "@type": "Country", name: "Austria" }], knowsLanguage: ["hu", "en"],
    address: { "@type": "PostalAddress", addressCountry: "HU" },
    hasOfferCatalog: { "@type": "OfferCatalog", name: t.patEye, itemListElement: t.pats.map(([n, d]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: n, description: d } })) },
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      org,
      { "@type": "WebSite", "@id": BASE + "/#site", url: BASE + "/", name: "HRVT", inLanguage: ["hu", "en"], publisher: { "@id": BASE + "/#hrvt" } },
      { "@type": "WebPage", "@id": url + "#page", url, name: m.title, description: m.desc, inLanguage: lang, isPartOf: { "@id": BASE + "/#site" }, about: { "@id": BASE + "/#hrvt" } },
      { "@type": "FAQPage", "@id": url + "#faq", inLanguage: lang, mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
}
