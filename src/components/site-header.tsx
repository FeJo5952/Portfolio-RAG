"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <div className="header-left">
        <a className="brand" href="/" aria-label="Felix John home">
          <svg className="brand-symbol" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M4 18V4H18M10 24H24V10" stroke="currentColor" strokeWidth="3.5" />
          </svg>
          <span>Felix John</span>
        </a>
        <nav className="primary-nav" aria-label="Main navigation">
          {/* Home intentionally starts a fresh conversation, including on this route. */}
          <a href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</a>
          <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined}>About</Link>
        </nav>
      </div>
      <nav className="resource-nav" aria-label="Explore the portfolio">
        <Link href="/about#work">Selected work <span aria-hidden="true">↗</span></Link>
        <Link href="/sources" aria-current={pathname.startsWith("/sources") ? "page" : undefined}>Notes</Link>
      </nav>
    </header>
  );
}
