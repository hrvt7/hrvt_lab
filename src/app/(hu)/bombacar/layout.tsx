import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/geist-mono/index.css";
import "./bc.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<><style>{`html,body{background:#101114}.grain{display:none}.pointer-events-none.fixed.z-\\[95\\]{display:none!important}`}</style>{children}</>);
}
