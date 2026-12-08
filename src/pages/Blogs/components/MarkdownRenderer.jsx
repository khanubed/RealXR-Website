import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import { slugifyHeading } from "../../../data/blogsData";

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-6 rounded-xl overflow-hidden border border-[#15141a]/15 bg-[#0c0d12] text-zinc-100 shadow-lg">
      <div className="flex items-center justify-between px-4 py-2 bg-white/[0.04] border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-zinc-400">
        <span>{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-[#00F5D4] transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text) {
  // Split inline tokens: links [label](url), bold **text**, italic *text*, inline code `code`
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (href.startsWith("/")) {
        return (
          <Link
            key={idx}
            to={href}
            className="text-[#008f82] font-semibold underline decoration-[#00bfae]/40 underline-offset-4 hover:text-[#ff3d8f] hover:decoration-[#ff3d8f] transition-colors"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#008f82] font-semibold underline decoration-[#00bfae]/40 underline-offset-4 hover:text-[#ff3d8f] transition-colors"
        >
          {label}
        </a>
      );
    }

    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-[#15141a]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#15141a]/10 text-[#15141a] font-mono text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return part;
  });
}

export function MarkdownRenderer({ content = "" }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push(<CodeBlock key={`code-${i}`} language={lang} code={codeLines.join("\n")} />);
      i++;
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{2,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      const id = slugifyHeading(text);
      if (level === 2) {
        blocks.push(
          <h2
            key={`h2-${i}`}
            id={id}
            className="font-['Syne'] font-extrabold text-2xl sm:text-3xl text-[#15141a] tracking-tight mt-10 mb-4 scroll-mt-28"
          >
            {text}
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={`h3-${i}`}
            id={id}
            className="font-['Syne'] font-bold text-xl text-[#15141a] tracking-tight mt-7 mb-3 scroll-mt-28"
          >
            {text}
          </h3>
        );
      }
      i++;
      continue;
    }

    // Markdown table
    if (line.trim().startsWith("|") && lines[i + 1]?.trim().startsWith("|")) {
      const parseRow = (r) =>
        r
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());

      const headers = parseRow(line);
      i += 2; // skip header & separator row
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }

      blocks.push(
        <div key={`tbl-${i}`} className="my-6 overflow-x-auto rounded-xl border border-[#15141a]/15 bg-white/75">
          <table className="w-full text-left border-collapse font-['Space_Grotesk'] text-sm">
            <thead>
              <tr className="border-b border-[#15141a]/15 bg-[#15141a]/5">
                {headers.map((h, idx) => (
                  <th key={idx} className="px-4 py-3 font-bold text-[#15141a]">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="border-b last:border-b-0 border-[#15141a]/10">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 text-[#15141a]/80">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line.trim())) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-4 pl-6 list-disc space-y-2 text-[#15141a]/80 font-['Space_Grotesk'] leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line.trim())) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-4 pl-6 list-decimal space-y-2 text-[#15141a]/80 font-['Space_Grotesk'] leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !/^#{2,3}\s+/.test(lines[i]) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("|")
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="my-4 text-base sm:text-[17px] text-[#15141a]/80 font-['Space_Grotesk'] leading-[1.78]">
        {renderInline(paraLines.join(" "))}
      </p>
    );
  }

  return <div className="min-w-0">{blocks}</div>;
}
