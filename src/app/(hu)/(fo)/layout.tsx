import "@fontsource/tomorrow/600.css";
import "@fontsource/tomorrow/700.css";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/hanken-grotesk/600.css";
import "./k.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<><style>{`html,body{background:#e8e5de}.grain{display:none}.pointer-events-none.fixed.z-\\[95\\]{display:none!important}html{scroll-behavior:smooth}`}</style>{children}</>);
}
