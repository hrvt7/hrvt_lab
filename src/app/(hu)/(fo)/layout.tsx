import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "./x.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<><style>{`html,body{background:#1b1d20}.grain{display:none}.pointer-events-none.fixed.z-\\[95\\]{display:none!important}html{scroll-behavior:smooth;scroll-padding-top:72px}`}</style>{children}</>);
}
