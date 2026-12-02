import "@fontsource/bungee/index.css";
import "@fontsource/bungee-outline/index.css";
import "@fontsource-variable/onest/index.css";
import "./bf.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<><style>{`html,body{background:#050507}.grain{display:none}.pointer-events-none.fixed.z-\\[95\\]{display:none!important}`}</style>{children}</>);
}
