"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { PublicSource } from "@/lib/types";
import { normalizeCitations } from "@/lib/citations";

export function Markdown({ text, sources = [] }: { text: string; sources?: PublicSource[] }) {
  const linked = normalizeCitations(text).replace(/\[S(\d+)\]/g, (original, number) => {
    const source = sources[Number(number) - 1];
    return source ? `[S${number}](/sources/${source.id})` : original;
  });
  return <div className="markdown"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{
    a: ({ href, children }) => {
      const citation = href?.startsWith("/sources/") && typeof children === "string" && /^S\d+$/.test(children);
      return <a href={href} className={citation ? "citation-link" : undefined}
        aria-label={citation ? `Source ${children.slice(1)}` : undefined}
        {...(href?.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
    },
  }}>{linked}</ReactMarkdown></div>;
}
