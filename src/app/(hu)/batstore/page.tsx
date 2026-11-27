import type { Metadata, Viewport } from "next";
import { Bat } from "@/components/batstore/Bat";
export const metadata: Metadata = {
  title: "BAT store — Pulóverek | Koncepcióterv",
  description: "Koncepcióterv a BAT store pulóver-kollekciójához: a darabok kötélen lógnak, koppintásra megfordulnak.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#f2f0eb", colorScheme: "light" };
export default function Page() { return <Bat />; }
