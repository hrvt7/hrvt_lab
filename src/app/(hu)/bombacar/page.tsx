import type { Metadata, Viewport } from "next";
import { BombaCar } from "@/components/bombacar/BombaCar";
export const metadata: Metadata = { title: "Bomba Car — Autókereskedés Szombathely | Koncepcióterv", description: "Koncepcióterv: húzd körbe az autót a 3D-s stúdióban.", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#101114", colorScheme: "dark" };
export default function Page() { return <BombaCar />; }
