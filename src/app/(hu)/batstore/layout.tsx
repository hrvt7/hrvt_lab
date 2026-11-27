import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/instrument-sans";
import "./bat.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<><style>{`html,body{background:#f2f0eb}.grain{display:none}.pointer-events-none.fixed.z-\\[95\\]{display:none!important}`}</style>{children}</>);
}
