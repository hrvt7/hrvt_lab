import type { Metadata, Viewport } from "next";
import "@fontsource-variable/funnel-display";
import "@fontsource-variable/geist-mono";
import "@/components/v6/v6.css";
import { Ready } from "@/components/Ready";
import { Track } from "@/components/motion/Track";
export const metadata: Metadata = { title: "HRVT — preview", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#0c0c0f", colorScheme: "dark" };
export default function L({ children }: { children: React.ReactNode }) { return <><style>{`html,body{background:#0c0c0f}`}</style><Ready /><Track />{children}</>; }
