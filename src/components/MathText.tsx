import React from 'react';
import katex from 'katex';

function renderKatexHtml(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: true,
    });
  } catch {
    return tex;
  }
}

export const InlineFormula: React.FC<{ tex: string; className?: string }> = ({
  tex,
  className = '',
}) => {
  const html = renderKatexHtml(tex, false);
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface Segment {
  type: 'text' | 'inline-math' | 'display-math' | 'code-inline' | 'bold' | 'italic';
  content: string;
}

function tokenizeInline(input: string): Segment[] {
  const segments: Segment[] = [];
  // Matches: $$...$$, \[...\], \(...\), $(?!\s)...(?<!\s)$, **...**, *...*, `...`
  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?!\s)(?:\\.|[^$\n])+?(?<!\s)\$|\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|`[^`\n]+?`)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: input.slice(lastIndex, match.index),
      });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ type: 'display-math', content: token.slice(2, -2) });
    } else if (token.startsWith('\\[') && token.endsWith('\\]')) {
      segments.push({ type: 'display-math', content: token.slice(2, -2) });
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      segments.push({ type: 'inline-math', content: token.slice(2, -2) });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({ type: 'inline-math', content: token.slice(1, -1) });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ type: 'bold', content: token.slice(2, -2) });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      segments.push({ type: 'italic', content: token.slice(1, -1) });
    } else if (token.startsWith('`') && token.endsWith('`')) {
      segments.push({ type: 'code-inline', content: token.slice(1, -1) });
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', content: input.slice(lastIndex) });
  }
  return segments;
}

const RenderInline: React.FC<{ text: string }> = ({ text }) => {
  const tokens = tokenizeInline(text);
  return (
    <>
      {tokens.map((seg, i) => {
        if (seg.type === 'inline-math') {
          return (
            <span
              key={i}
              className="mx-0.5 inline-block align-middle"
              dangerouslySetInnerHTML={{
                __html: renderKatexHtml(seg.content, false),
              }}
            />
          );
        }
        if (seg.type === 'display-math') {
          return (
            <span
              key={i}
              className="block my-2"
              dangerouslySetInnerHTML={{
                __html: renderKatexHtml(seg.content, true),
              }}
            />
          );
        }
        if (seg.type === 'bold') {
          return (
            <strong key={i} className="font-semibold text-slate-900">
              <RenderInline text={seg.content} />
            </strong>
          );
        }
        if (seg.type === 'italic') {
          return (
            <em key={i} className="italic">
              <RenderInline text={seg.content} />
            </em>
          );
        }
        if (seg.type === 'code-inline') {
          return (
            <code
              key={i}
              className="rounded bg-slate-100 px-1.5 py-0.5 font-mono-tech text-[0.88em] text-indigo-700"
            >
              {seg.content}
            </code>
          );
        }
        return <React.Fragment key={i}>{seg.content}</React.Fragment>;
      })}
    </>
  );
};

interface MathTextProps {
  content: string;
  className?: string;
  compact?: boolean;
}

export const MathText: React.FC<MathTextProps> = ({
  content,
  className = '',
  compact = false,
}) => {
  if (!content) return null;

  // Normalize escaped newlines if any leaked as literal "\n"
  const normalized = content.replace(/\r\n/g, '\n');

  // Split by fenced code blocks first (used for ASCII diagrams / geometry sketches)
  const blocks = normalized.split(/(```[\s\S]*?```)/g);

  return (
    <div className={`math-prose space-y-2.5 leading-relaxed ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block
            .replace(/^```[a-zA-Z0-9_-]*\n?/, '')
            .replace(/\n?```$/, '');
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-xl border border-indigo-200 bg-slate-900 p-4 font-mono-tech text-xs sm:text-sm leading-snug text-amber-200 shadow-inner"
            >
              {inner}
            </pre>
          );
        }

        // Split multi-line display math $$...$$ or \[...\] cleanly
        const mathSplit = block.split(/(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\])/g);

        return (
          <React.Fragment key={bIdx}>
            {mathSplit.map((chunk, cIdx) => {
              if (
                (chunk.startsWith('$$') && chunk.endsWith('$$')) ||
                (chunk.startsWith('\\[') && chunk.endsWith('\\]'))
              ) {
                const tex = chunk.slice(2, -2);
                return (
                  <div
                    key={cIdx}
                    className="my-2 overflow-x-auto rounded-lg bg-slate-50/80 px-3 py-2 text-center"
                    dangerouslySetInnerHTML={{
                      __html: renderKatexHtml(tex, true),
                    }}
                  />
                );
              }

              const lines = chunk.split('\n');
              const elements: React.ReactNode[] = [];
              let i = 0;

              while (i < lines.length) {
                const line = lines[i];
                const trimmed = line.trim();

                if (!trimmed) {
                  i++;
                  continue;
                }

                // Horizontal rule
                if (/^---+$/.test(trimmed)) {
                  elements.push(
                    <hr key={`hr-${i}`} className="my-4 border-stone-200" />
                  );
                  i++;
                  continue;
                }

                // Markdown table detection
                if (
                  trimmed.startsWith('|') &&
                  i + 1 < lines.length &&
                  /^\|[\s:|-]+\|?$/.test(lines[i + 1].trim())
                ) {
                  const tableLines: string[] = [];
                  while (i < lines.length && lines[i].trim().startsWith('|')) {
                    tableLines.push(lines[i].trim());
                    i++;
                  }
                  const parseRow = (row: string) =>
                    row
                      .replace(/^\|/, '')
                      .replace(/\|$/, '')
                      .split('|')
                      .map((cell) => cell.trim());

                  const headers = parseRow(tableLines[0]);
                  const bodyRows = tableLines.slice(2).map(parseRow);

                  elements.push(
                    <div
                      key={`tbl-${i}`}
                      className="my-3 overflow-x-auto rounded-xl border border-stone-200 shadow-xs"
                    >
                      <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
                        <thead className="bg-indigo-50/90 text-indigo-950">
                          <tr>
                            {headers.map((h, hIdx) => (
                              <th
                                key={hIdx}
                                className="px-3.5 py-2.5 font-semibold whitespace-nowrap"
                              >
                                <RenderInline text={h} />
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 bg-white">
                          {bodyRows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className={
                                rIdx % 2 === 1 ? 'bg-stone-50/60' : 'bg-white'
                              }
                            >
                              {row.map((cell, cellIdx) => (
                                <td
                                  key={cellIdx}
                                  className="px-3.5 py-2 align-top text-slate-700"
                                >
                                  <RenderInline text={cell} />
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

                // Headings
                const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
                if (hMatch) {
                  const level = hMatch[1].length;
                  const title = hMatch[2];
                  if (level === 1) {
                    elements.push(
                      <h2
                        key={`h-${i}`}
                        className="mt-5 mb-2 border-b border-stone-200 pb-1.5 font-display text-xl font-bold text-indigo-950"
                      >
                        <RenderInline text={title} />
                      </h2>
                    );
                  } else if (level === 2) {
                    elements.push(
                      <h3
                        key={`h-${i}`}
                        className="mt-4 mb-1.5 font-display text-lg font-bold text-indigo-900"
                      >
                        <RenderInline text={title} />
                      </h3>
                    );
                  } else {
                    elements.push(
                      <h4
                        key={`h-${i}`}
                        className="mt-3 mb-1 text-base font-bold text-slate-900"
                      >
                        <RenderInline text={title} />
                      </h4>
                    );
                  }
                  i++;
                  continue;
                }

                // Bullet lists
                if (/^[-*•]\s+/.test(trimmed)) {
                  const items: string[] = [];
                  while (
                    i < lines.length &&
                    /^[-*•]\s+/.test(lines[i].trim())
                  ) {
                    items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
                    i++;
                  }
                  elements.push(
                    <ul
                      key={`ul-${i}`}
                      className="my-1.5 list-disc space-y-1.5 pl-5 text-slate-700"
                    >
                      {items.map((item, idx) => (
                        <li key={idx}>
                          <RenderInline text={item} />
                        </li>
                      ))}
                    </ul>
                  );
                  continue;
                }

                // Numbered lists
                if (/^\d+[.)]\s+/.test(trimmed)) {
                  const items: string[] = [];
                  while (
                    i < lines.length &&
                    /^\d+[.)]\s+/.test(lines[i].trim())
                  ) {
                    items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ''));
                    i++;
                  }
                  elements.push(
                    <ol
                      key={`ol-${i}`}
                      className="my-1.5 list-decimal space-y-1.5 pl-5 text-slate-700"
                    >
                      {items.map((item, idx) => (
                        <li key={idx}>
                          <RenderInline text={item} />
                        </li>
                      ))}
                    </ol>
                  );
                  continue;
                }

                // Trap Alert / Tip callout line
                if (
                  trimmed.includes('Board Exam Trap Alert') ||
                  trimmed.startsWith('⚠️') ||
                  trimmed.startsWith('> ')
                ) {
                  const cleanLine = trimmed.replace(/^>\s*/, '');
                  const isTrap =
                    cleanLine.includes('Trap') || cleanLine.startsWith('⚠️');
                  elements.push(
                    <div
                      key={`callout-${i}`}
                      className={`my-2 rounded-xl border px-4 py-2.5 text-sm ${
                        isTrap
                          ? 'border-amber-300 bg-amber-50 text-amber-950'
                          : 'border-indigo-200 bg-indigo-50/70 text-indigo-950'
                      }`}
                    >
                      <RenderInline text={cleanLine} />
                    </div>
                  );
                  i++;
                  continue;
                }

                // Regular paragraph line
                elements.push(
                  <p
                    key={`p-${i}`}
                    className={`${
                      compact ? 'text-sm' : 'text-[15px]'
                    } text-slate-700`}
                  >
                    <RenderInline text={trimmed} />
                  </p>
                );
                i++;
              }

              return <React.Fragment key={cIdx}>{elements}</React.Fragment>;
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};
