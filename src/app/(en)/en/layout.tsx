import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "../../(hu)/(fo)/x.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<>
    <link rel="preload" href="/fonts/satoshi-500.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    <style>{`html,body{background:#1b1d20}.grain{display:none}.pointer-events-none.fixed.z-\\[95\\]{display:none!important}html{scroll-behavior:smooth;scroll-padding-top:72px}`}</style>{children}</>);
}
