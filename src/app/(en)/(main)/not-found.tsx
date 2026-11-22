export const metadata = { title: "Media offline — 404 | HRVT" };
/** 404 as the editor's missing-clip frame. */
export default function NotFound() {
  return (
    <div className="mo intro-go intro-done off" lang="en">
      <nav className="nav" aria-label="Main"><a href="/" className="nav-logo" aria-label="HRVT — SaaS motion design"><i aria-hidden /><span>Motion</span></a><a href="/" className="nav-cta" style={{ marginLeft: "auto" }}>Home</a></nav>
      <main className="off-main">
        <div className="off-frame" role="img" aria-label="Missing clip">
          <span className="off-tc mono">00:04:04</span>
          <h1>Media <em>offline</em></h1>
          <p className="mono">Error 404 · this clip is not in the project</p>
        </div>
        <div className="off-tl" aria-hidden><i /><i className="miss" /><i /></div>
        <a className="btn btn-main btn-big" href="/"><span>Relink to homepage</span><b aria-hidden>→</b></a>
      </main>
    </div>
  );
}
