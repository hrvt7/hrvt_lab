"use client";
import { useEffect, useState } from "react";
/* A keresett cím kiírása; szerveren egy általános sor áll a helyén. */
export function MissingPath() {
  const [p, setP] = useState("");
  useEffect(() => { setP(decodeURIComponent(location.pathname)); }, []);
  return <>GET {p || "/…"}</>;
}
