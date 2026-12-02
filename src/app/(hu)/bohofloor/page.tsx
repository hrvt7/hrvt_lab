import type { Metadata, Viewport } from "next";
import { BohoFloor } from "@/components/bohofloor/BohoFloor";
export const metadata: Metadata = {
  title: "Boho Floor – Interaktív LED padló és VR élmény Szombathelyen | Koncepcióterv",
  description: "Koncepcióterv: 16×16 mezős, 23 m²-es világító LED padló és fal, VR, társasjátékok és szülinapok Szombathelyen. Próbáld ki a Color Match és a Survival kört!",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#050507", colorScheme: "dark" };
const ld = {
  "@context": "https://schema.org", "@type": "EntertainmentBusiness", name: "Boho Floor",
  telephone: "+36 20 248 0623", email: "jatek@bohofloor.hu", url: "https://bohofloor.hu/",
  address: { "@type": "PostalAddress", streetAddress: "Kőszegi utca 2.", postalCode: "9700", addressLocality: "Szombathely", addressCountry: "HU" },
  sameAs: ["https://www.instagram.com/bohofloor/", "https://www.facebook.com/profile.php?id=61595216282523"],
};
export default function Page() {
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><BohoFloor /></>);
}
