import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/wdth.css";
import "./v5.css";
import { Ready } from "@/components/Ready";
import { Track } from "@/components/motion/Track";
export const metadata: Metadata = { title: "HRVT — preview", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#f1efe9", colorScheme: "light" };
export default function L({ children }: { children: React.ReactNode }) { return <><style>{`html,body{background:#f1efe9}`}</style><Ready /><Track />{children}</>; }
