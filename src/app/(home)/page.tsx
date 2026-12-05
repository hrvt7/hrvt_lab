import type { Viewport } from "next";
import { Site } from "@/components/hrvt26/Site";
import { meta, jsonLd } from "@/components/hrvt26/seo";
export const metadata = meta("hu");
export const viewport: Viewport = { themeColor: "#1b1d20", colorScheme: "dark" };
export default function Page() {
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd("hu")) }} /><Site lang="hu" /></>);
}
