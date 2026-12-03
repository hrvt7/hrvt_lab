import "@fontsource/schibsted-grotesk/400.css";
import "@fontsource/schibsted-grotesk/500.css";
import "@fontsource/jetbrains-mono/400.css";
import "./c.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<><style>{`html,body{background:#0f0f10}.grain{display:none}.pointer-events-none.fixed.z-\\[95\\]{display:none!important}html{scroll-behavior:smooth}`}</style>{children}</>);
}
