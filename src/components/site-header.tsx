"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <div className="header-left">
        <a className="brand" href="/" aria-label="Felix John home">
          <svg className="brand-symbol" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="m20 3 15 9v17l-15 9-15-9V12L20 3Z" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" />
            <path d="m20 3-5 17 20-8-15 26-5-18-10 9" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" />
            <path d="m20 3 15 9-20 8 5-17Z" fill="currentColor" fillOpacity=".15" />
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
        <Link href="/sources" aria-current={pathname.startsWith("/sources") ? "page" : undefined}>Notes</Link>
        <a href="https://github.com/FeJo5952/Portfolio-RAG" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
  );
}
