import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface QuantaMarkdownProps {
  content: string;
}

const SAFE_URL_RE = /^https?:\/\/[^\s<>"']+$/i;

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  // Matches markdown links, bold **...**, italic *...*, inline code `...`, inline math $...$
  const pattern =
    /(\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\$[^$\n]+\$)/g;
  const parts = text.split(pattern);
  return parts.map((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!tok) return null;

    if (tok.startsWith('[')) {
      const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && SAFE_URL_RE.test(linkMatch[2])) {
        return (
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#55C8F2] underline decoration-[#55C8F2]/40 underline-offset-2 hover:text-white"
          >
            {linkMatch[1]}
          </a>
        );
      }
    }

    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={key} className="font-semibold text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }

    if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      return (
        <em key={key} className="italic text-[#E2EDF8]">
          {tok.slice(1, -1)}
        </em>
      );
    }

    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={key}
          className="rounded-none border border-[#55C8F2]/20 bg-[#071525] px-1.5 py-0.5 font-mono text-[11px] text-[#55C8F2]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }

    if (tok.startsWith('$') && tok.endsWith('$') && tok.length > 2) {
      return (
        <span
          key={key}
          className="bg-[#071525]/80 px-1 font-mono text-[11.5px] italic text-[#8CE2FF]"
        >
          {tok.slice(1, -1)}
        </span>
      );
    }

    return <React.Fragment key={key}>{tok}</React.Fragment>;
  });
}

const CodeBlock: React.FC<{ code: string; language?: string }> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard
      ?.writeText(code)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  };

  return (
    <div className="my-2 border border-[#55C8F2]/30 bg-[#040B14]">
      <div className="flex items-center justify-between border-b border-[#55C8F2]/20 bg-[#071525] px-2.5 py-1 font-mono text-[10px] text-[#B8C6D5]">
        <span className="uppercase tracking-wider text-[#55C8F2]">
          {language || 'code / calculation'}
        </span>
        <button
          type="button"
          onClick={copyCode}
          className="inline-flex items-center gap-1 text-[#B8C6D5] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#73D99F]" />
              <span className="text-[#73D99F]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-2.5 font-mono text-[11.5px] leading-relaxed text-[#E2EDF8]">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|');
  return cells.length >= 2 && cells.every((c) => /^\s*:?-{2,}:?\s*$/.test(c));
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

export const QuantaMarkdown: React.FC<QuantaMarkdownProps> = ({ content }) => {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code blocks ```lang
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // consume closing ```
      blocks.push(<CodeBlock key={`code-${i}`} code={codeLines.join('\n')} language={lang} />);
      continue;
    }

    // Display math blocks $$...$$
    if (trimmed.startsWith('$$')) {
      let mathBody = '';
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        mathBody = trimmed.slice(2, -2).trim();
        i++;
      } else {
        const mathLines: string[] = [];
        const firstRem = trimmed.slice(2).trim();
        if (firstRem) mathLines.push(firstRem);
        i++;
        while (i < lines.length && !lines[i].trim().endsWith('$$')) {
          mathLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) {
          const endRem = lines[i].trim().slice(0, -2).trim();
          if (endRem) mathLines.push(endRem);
          i++;
        }
        mathBody = mathLines.join('\n').trim();
      }
      blocks.push(
        <div
          key={`math-${i}`}
          className="my-2 overflow-x-auto border border-[#55C8F2]/25 bg-[#071525] px-3 py-2 font-mono text-xs leading-relaxed text-[#8CE2FF]"
        >
          {mathBody}
        </div>
      );
      continue;
    }

    // Horizontal divider
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-2 border-[#55C8F2]/20" />);
      i++;
      continue;
    }

    // Headings # ## ### ####
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const cls =
        level === 1
          ? 'mt-2.5 mb-1 font-display text-sm font-bold text-white'
          : level === 2
          ? 'mt-2.5 mb-1 font-display text-[13.5px] font-bold text-[#55C8F2]'
          : 'mt-2 mb-0.5 font-mono text-xs font-bold uppercase tracking-wider text-[#FF9933]';
      blocks.push(
        <div key={`h-${i}`} className={cls}>
          {renderInline(headingText, `h-${i}`)}
        </div>
      );
      i++;
      continue;
    }

    // Markdown table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = parseTableRow(line);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && !lines[i].trim().startsWith('```')) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="my-2 overflow-x-auto border border-[#55C8F2]/25">
          <table className="w-full border-collapse text-left text-[11.5px]">
            <thead>
              <tr className="border-b border-[#55C8F2]/25 bg-[#071525] font-mono text-[10px] uppercase tracking-wider text-[#55C8F2]">
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-2.5 py-1.5 font-semibold">
                    {renderInline(h, `th-${i}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#55C8F2]/15 bg-[#0A1B2E]/60 tabular-nums">
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-1.5 text-[#D2DFEC]">
                      {renderInline(row[cIdx] ?? '', `td-${i}-${rIdx}-${cIdx}`)}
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

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-2 border-l-2 border-[#FF9933] bg-[#071525]/75 px-3 py-1.5 text-xs italic text-[#D2DFEC]"
        >
          {renderInline(quoteLines.join(' '), `bq-${i}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-1.5 space-y-1 pl-4 text-xs leading-relaxed sm:text-[13px]">
          {items.map((item, idx) => (
            <li key={idx} className="list-disc text-[#D2DFEC] marker:text-[#55C8F2]">
              {renderInline(item, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-1.5 space-y-1 pl-5 text-xs leading-relaxed sm:text-[13px]">
          {items.map((item, idx) => (
            <li key={idx} className="list-decimal text-[#D2DFEC] marker:font-mono marker:text-[#FF9933]">
              {renderInline(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph (combine consecutive plain text lines until blank line or block syntax)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        cur.startsWith('```') ||
        cur.startsWith('$$') ||
        cur.startsWith('#') ||
        cur.startsWith('>') ||
        /^[-*•]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur) ||
        /^(-{3,}|\*{3,})$/.test(cur) ||
        (cur.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(lines[i].trim());
      i++;
    }

    if (paraLines.length > 0) {
      blocks.push(
        <p key={`p-${i}`} className="my-1.5 text-xs leading-relaxed text-[#D2DFEC] sm:text-[13px]">
          {renderInline(paraLines.join(' '), `p-${i}`)}
        </p>
      );
    }
  }

  return <div className="space-y-1">{blocks}</div>;
};
