import type { Metadata } from "next";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "@/components/hrvt26/x.css";
import { Logo } from "@/components/hrvt26/Site";
import { MissingPath } from "@/components/hrvt26/MissingPath";

export const metadata: Metadata = { title: { absolute: "404 · Nincs ilyen oldal | HRVT" }, robots: { index: false, follow: true } };

/* Globális 404 (minden nem létező címre, saját HTML-lel): ugyanaz a futási panel, mint a főoldalon, csak ez a futás nem talál semmit. */
export default function GlobalNotFound() {
  return (
    <html lang="hu">
    <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /></head>
    <body>
    <div className="x nf">
      <a className="skip" href="#nf-main">Ugrás a tartalomhoz</a>
      <header className="nav sc">
        <a href="/" className="logo" aria-label="HRVT, vissza a főoldalra"><Logo w={78} /></a>
        <div className="lang" role="group" aria-label="Language"><a href="/" hrefLang="hu" lang="hu">HU</a><a href="/en" hrefLang="en" lang="en">EN</a></div>
      </header>
      <main id="nf-main" className="nf-main wrap">
        <p className="eye mono">404</p>
        <h1>Nincs ilyen oldal.</h1>
        <p className="nf-en" lang="en">There’s no page at this address.</p>
        <div className="panel nf-p">
          <div className="p-bar"><span className="p-run">futás · 404</span></div>
          <div className="p-body">
            <div className="ll in on"><b aria-hidden>$</b><MissingPath /></div>
            <div className="ll ok on"><b aria-hidden>✓</b>keresés: 2 nyelv, minden oldal</div>
            <div className="ll warn on"><b aria-hidden>!</b>nincs ilyen oldal / no such page</div>
            <div className="ll ap on"><i className="blk" aria-hidden />vissza a főoldalra?</div>
          </div>
        </div>
        <div className="ctas"><a className="btn" href="/">Vissza a főoldalra</a><a className="ghost" href="/en" lang="en">Back to the English page</a></div>
      </main>
    </div>
    </body>
    </html>
  );
}
