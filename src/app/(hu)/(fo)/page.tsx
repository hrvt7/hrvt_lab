import type { Metadata, Viewport } from "next";
import { Kabel } from "@/components/kabel/Kabel";
import { EMAIL, PHONE_TEL, INSTA } from "@/components/kabel/copy";
const D = "AI agenteket és automatizációkat építek, amelyek összekötik az e-mailt, a táblázatot, a számlázót és a CRM-et. Próbáld ki: kábelezz be egy folyamatot.";
export const metadata: Metadata = {
  title: "AI agentek és automatizációk – HRVT | AI agents & automations",
  description: D,
  alternates: { canonical: "/" },
  openGraph: { title: "HRVT – Bekábelezem a munkát, amit ma kézzel csinálsz.", description: D, url: "/", siteName: "HRVT", type: "website", locale: "hu_HU", alternateLocale: ["en_US"] },
  twitter: { card: "summary_large_image", title: "HRVT – AI agentek és automatizációk", description: D },
};
export const viewport: Viewport = { themeColor: "#e8e5de", colorScheme: "light" };
const LD = { "@context": "https://schema.org", "@type": "ProfessionalService", name: "HRVT", url: "https://hrvtmotion.com/", email: EMAIL, telephone: PHONE_TEL, sameAs: [INSTA],
  description: "AI agentek, automatizációk, integrációk és belső eszközök építése.", areaServed: ["HU", "AT", "Worldwide"], knowsLanguage: ["hu", "en"],
  address: { "@type": "PostalAddress", addressCountry: "HU" } };
export default function Page() {
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} /><Kabel /></>);
}
