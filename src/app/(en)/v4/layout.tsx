import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/wdth.css";
import "@fontsource-variable/martian-mono";
import "./v4.css";
import { Ready } from "@/components/Ready";
import { Track } from "@/components/motion/Track";

export const metadata: Metadata = { title: "HRVT — preview", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#0c0c0f", colorScheme: "dark" };

export default function V4Layout({ children }: { children: React.ReactNode }) {
  return <><style>{`html{background:#0c0c0f}`}</style><Ready /><Track />{children}</>;
}
