import type { Metadata, Viewport } from "next";
import { HrvtPadel } from "@/components/hrvtpadel/HrvtPadel";

export const metadata: Metadata = {
  title: "HRVT PADEL: pályafoglalás, árak, edzők (koncepcióterv, kitalált klub)",
  description: "Koncepcióterv egy kitalált padel klubról: fedett panoráma pályák, árkalkulátor, bérletek, edzők, versenyek. Minden adat minta.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#1a0f2e", colorScheme: "dark" };

export default function Page() {
  return <HrvtPadel />;
}
