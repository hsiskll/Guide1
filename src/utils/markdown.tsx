import React from 'react';
import { Info } from 'lucide-react';

export function openExternalUrl(url: string) {
  if (typeof window !== 'undefined') {
    const cap = (window as any).Capacitor;
    if (cap && cap.Plugins && cap.Plugins.Browser) {
      try {
        cap.Plugins.Browser.open({ url });
        return;
      } catch (err) {
        console.error('Capacitor browser plugin failed, falling back:', err);
      }
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export interface MarkdownHighlight {
  id?: string;
  text: string;
  color: string;
  style?: 'highlight' | 'underline';
  note?: string;
}

/**
 * Parses markdown text into highly-styled React elements tailored to CSEGuide theme.
 * Handles headings (###, ##, #), bullet lists (*, -, •), numbered lists (1.), 
 * inline bold (**bold**), and inline code (`code`).
 * Optionally renders highlighted/underlined text matches with interactive click handlers.
 */
export function renderFormattedMarkdown(
  text: string | undefined,
  highlights?: MarkdownHighlight[],
  onHighlightClick?: (h: MarkdownHighlight, e: React.MouseEvent) => void
): React.ReactNode {
  if (!text) return null;

  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  
  let inList = false;
  let listItems: React.ReactNode[] = [];
  let listKey = 0;

  const renderHighlightedString = (rawText: string) => {
    if (!highlights || highlights.length === 0 || !rawText) return rawText;

    const validHighlights = highlights.filter(h => h.text && h.text.trim().length > 0);
    if (validHighlights.length === 0) return rawText;

    const sorted = [...validHighlights].sort((a, b) => b.text.length - a.text.length);
    const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const patterns = sorted.map(h => escapeRegExp(h.text));

    if (patterns.length === 0) return rawText;

    try {
      const regex = new RegExp(`(${patterns.join('|')})`, 'gi');
      const parts = rawText.split(regex);

      return parts.map((subPart, pIdx) => {
        const match = sorted.find(h => h.text.toLowerCase() === subPart.toLowerCase());
        if (match) {
          const isUnderline = match.style === 'underline' || match.color.startsWith('underline');
          const colorClass = isUnderline
            ? (match.color === 'underline-emerald' ? 'bg-emerald-500/10 text-[var(--t1)] underline decoration-2 decoration-emerald-500 underline-offset-4' :
               match.color === 'underline-pink' ? 'bg-pink-500/10 text-[var(--t1)] underline decoration-2 decoration-pink-500 underline-offset-4' :
               'bg-[var(--gd)]/10 text-[var(--t1)] underline decoration-2 decoration-[var(--gd)] underline-offset-4')
            : (match.color === 'green' ? 'bg-emerald-300 text-black' :
               match.color === 'pink' ? 'bg-pink-300 text-black' :
               'bg-yellow-200 text-black');

          return (
            <mark
              key={pIdx}
              className={`${colorClass} px-0.5 rounded font-serif select-text cursor-pointer hover:opacity-85 transition-all duration-150 inline-flex items-center gap-0.5`}
              title={match.note ? `Note: ${match.note}` : "Click to view options, Ask AI, or notes"}
              onClick={(e) => {
                e.stopPropagation();
                if (onHighlightClick) onHighlightClick(match, e);
              }}
            >
              <span>{subPart}</span>
              {match.note && (
                <span className="inline-flex items-center justify-center text-[9px] bg-red-600 text-white rounded-full w-3.5 h-3.5 align-middle font-sans font-bold select-none ml-0.5">
                  📝
                </span>
              )}
            </mark>
          );
        }
        return subPart;
      });
    } catch (e) {
      return rawText;
    }
  };

  const parseInlineStyles = (lineText: string) => {
    // Splits text into text, bold (**bold**), code (`code`), standard markdown link ([text](url)), 
    // bracketed Wikipedia/external link ([url]), and raw Wikipedia link.
    const parts = lineText.split(/(\*\*.*?\*\*|`.*?`|\[.*?\]\(.*?\)|\[https?:\/\/(?:[a-z]+\.)?wikipedia\.org\/[^\s\]]+\]|https?:\/\/(?:[a-z]+\.)?wikipedia\.org\/[^\s\)\|\]\"\'>]+)/gi);

    return parts.map((part, index) => {
      if (!part) return null;

      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-extrabold text-[var(--t1)]">{renderHighlightedString(part.slice(2, -2))}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={index} className="px-1.5 py-0.5 bg-[var(--ra)] text-[var(--gd)] font-mono text-[10px] rounded border border-[var(--bd)]">{part.slice(1, -1)}</code>;
      }
      if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
        const match = part.match(/\[(.*?)\]\((.*?)\)/);
        if (match) {
          const linkText = match[1];
          const linkUrl = match[2];
          return (
            <a 
              key={index} 
              href={linkUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              onClick={(e) => {
                e.preventDefault();
                openExternalUrl(linkUrl);
              }}
              className="text-[var(--gd)] hover:text-[var(--gd2)] underline font-medium transition-colors cursor-pointer"
            >
              {renderHighlightedString(linkText)}
            </a>
          );
        }
      }
      if (part.startsWith('[') && part.endsWith(']') && part.toLowerCase().includes('wikipedia.org')) {
        const url = part.slice(1, -1);
        return (
          <a
            key={index}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              openExternalUrl(url);
            }}
            className="text-[var(--gd)] hover:text-[var(--gd2)] underline font-medium transition-colors cursor-pointer"
          >
            Wikipedia
          </a>
        );
      }
      if (part.toLowerCase().startsWith('http') && part.toLowerCase().includes('wikipedia.org')) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              openExternalUrl(part);
            }}
            className="text-[var(--gd)] hover:text-[var(--gd2)] underline font-medium transition-colors cursor-pointer"
          >
            Wikipedia Link
          </a>
        );
      }
      return renderHighlightedString(part);
    });
  };


  let inTable = false;
  let tableRows: string[][] = [];

  const flushTable = () => {
    if (tableRows.length > 0) {
      const hasSeparator = tableRows.length > 1 && tableRows[1].every(cell => /^:?-+:?$/.test(cell));
      let headers: string[] = [];
      let bodyRows: string[][] = [];
      if (hasSeparator) {
        headers = tableRows[0];
        bodyRows = tableRows.slice(2);
      } else {
        bodyRows = tableRows;
      }

      elements.push(
        <div key={`table-${listKey++}`} className="overflow-x-auto my-4.5 rounded-xl border border-[var(--bd)]/50 shadow-sm">
          <table className="min-w-full divide-y divide-[var(--bd)]/40 text-xs text-left">
            {headers.length > 0 && (
              <thead className="bg-[var(--ra)]/80 font-sans font-bold text-[var(--t1)]">
                <tr>
                  {headers.map((h, idx) => (
                    <th key={idx} className="px-4 py-3 border-b border-[var(--bd)]/40 font-semibold tracking-wider">
                      {parseInlineStyles(h)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-[var(--bd)]/20 bg-[var(--sur)]">
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-[var(--ra)]/20' : ''}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 text-[var(--t2)] leading-relaxed font-sans align-top">
                      {parseInlineStyles(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
      inTable = false;
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${listKey++}`} className="list-none pl-1 space-y-2.5 my-3.5">
          {listItems}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  const flushAll = () => {
    flushList();
    flushTable();
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      flushAll();
      continue;
    }

    // Table row (line starting with '|')
    if (line.startsWith('|')) {
      flushList();
      const cells = line.split('|').map(s => s.trim());
      if (line.startsWith('|')) cells.shift();
      if (line.endsWith('|')) cells.pop();
      tableRows.push(cells);
      inTable = true;
    }
    // Heading level 3 (###)
    else if (line.startsWith('### ')) {
      flushAll();
      elements.push(
        <h4 key={`h3-${i}`} className="text-xs font-bold text-[var(--gd)] font-sans uppercase mt-5 mb-2.5 tracking-wider border-b border-[var(--bd)]/30 pb-1 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[var(--gd)] shrink-0" />
          {parseInlineStyles(line.slice(4))}
        </h4>
      );
    } 
    // Heading level 2 or 1 (##, #)
    else if (line.startsWith('## ') || line.startsWith('# ')) {
      flushAll();
      const content = line.startsWith('## ') ? line.slice(3) : line.slice(2);
      elements.push(
        <h3 key={`h2-${i}`} className="text-sm font-bold text-[var(--t1)] font-sans border-l-3 border-[var(--gd)] pl-3 my-4.5 tracking-tight uppercase">
          {parseInlineStyles(content)}
        </h3>
      );
    } 
    // Bullet lists
    else if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
      flushTable();
      inList = true;
      const content = line.slice(2);
      listItems.push(
        <li key={`li-${i}`} className="flex items-start gap-2.5 text-xs text-[var(--t2)] leading-relaxed">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--gd)] mt-2 shrink-0 animate-pulse" />
          <div className="flex-1">{parseInlineStyles(content)}</div>
        </li>
      );
    } 
    // Numbered lists (1., 2.)
    else if (/^\d+\.\s/.test(line)) {
      flushAll();
      const match = line.match(/^(\d+)\.\s(.*)/);
      if (match) {
        const num = match[1];
        const content = match[2];
        elements.push(
          <div key={`num-${i}`} className="flex items-start gap-3.5 my-3.5 p-3.5 bg-[var(--ra)]/55 border border-[var(--bd)]/40 rounded-xl text-xs">
            <span className="flex items-center justify-center w-5.5 h-5.5 rounded-full bg-[var(--gd)]/15 text-[var(--gd)] font-bold text-xs shrink-0 border border-[var(--gd)]/30">
              {num}
            </span>
            <div className="flex-1 leading-relaxed text-[var(--t2)] pt-0.5">{parseInlineStyles(content)}</div>
          </div>
        );
      }
    } 
    // Standard text paragraph
    else {
      flushAll();
      elements.push(
        <p key={`p-${i}`} className="text-xs text-[var(--t2)] leading-relaxed text-justify mb-3 font-serif">
          {parseInlineStyles(line)}
        </p>
      );
    }
  }

  flushAll();
  return <div className="space-y-1.5 font-sans">{elements}</div>;
}
