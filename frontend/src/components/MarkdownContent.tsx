import React from 'react';

interface MarkdownContentProps {
  content: string;
}

export const MarkdownContent: React.FC<MarkdownContentProps> = ({ content }) => {
  if (!content) return null;

  // Split content by code blocks first
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="markdown-rendered-body" style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem', lineHeight: 1.55 }}>
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          // Code Block
          const lines = block.slice(3, -3).trim().split('\n');
          const firstLine = lines[0].trim();
          const hasLang = /^[a-zA-Z0-9_-]+$/.test(firstLine);
          const lang = hasLang ? firstLine : '';
          const codeText = hasLang ? lines.slice(1).join('\n') : lines.join('\n');

          return (
            <div 
              key={bIdx} 
              style={{
                margin: '8px 0',
                background: '#0f172a',
                color: '#f8fafc',
                borderRadius: '8px',
                padding: '12px 14px',
                overflowX: 'auto',
                border: '1.5px solid #1e293b',
                fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                fontSize: '0.82rem'
              }}
            >
              {lang && (
                <div style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 700 }}>
                  {lang}
                </div>
              )}
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'inherit' }}>{codeText}</pre>
            </div>
          );
        }

        // Parse regular lines
        const rawLines = block.split('\n');
        const elements: React.ReactNode[] = [];
        let currentList: { type: 'ul' | 'ol'; items: string[] } | null = null;

        const flushList = () => {
          if (currentList) {
            if (currentList.type === 'ul') {
              elements.push(
                <ul key={`ul-${elements.length}`} style={{ margin: '4px 0 8px 0', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {currentList.items.map((item, idx) => (
                    <li key={idx} style={{ lineHeight: 1.5 }}>
                      {renderInlineTokens(item)}
                    </li>
                  ))}
                </ul>
              );
            } else {
              elements.push(
                <ol key={`ol-${elements.length}`} style={{ margin: '4px 0 8px 0', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {currentList.items.map((item, idx) => (
                    <li key={idx} style={{ lineHeight: 1.5 }}>
                      {renderInlineTokens(item)}
                    </li>
                  ))}
                </ol>
              );
            }
            currentList = null;
          }
        };

        rawLines.forEach((line, lIdx) => {
          const trimmed = line.trim();

          // Empty line
          if (!trimmed) {
            flushList();
            return;
          }

          // Horizontal rule
          if (/^(\*\*\*|---|___)$/.test(trimmed)) {
            flushList();
            elements.push(
              <hr key={`hr-${lIdx}`} style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '10px 0' }} />
            );
            return;
          }

          // Headers (matches #, ##, ###, ####, etc. with or without space)
          const hMatch = trimmed.match(/^(#{1,6})\s*(.*)$/);
          if (hMatch) {
            flushList();
            const level = hMatch[1].length;
            const hText = hMatch[2];

            if (level === 1) {
              elements.push(
                <h2 key={`h1-${lIdx}`} style={{ margin: '12px 0 6px', fontSize: '1.2rem', fontWeight: 800, color: 'inherit', lineHeight: 1.25, borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '4px' }}>
                  {renderInlineTokens(hText)}
                </h2>
              );
              return;
            }
            if (level === 2) {
              elements.push(
                <h3 key={`h2-${lIdx}`} style={{ margin: '10px 0 4px', fontSize: '1.08rem', fontWeight: 700, color: 'inherit', lineHeight: 1.3 }}>
                  {renderInlineTokens(hText)}
                </h3>
              );
              return;
            }
            if (level === 3) {
              elements.push(
                <h4 key={`h3-${lIdx}`} style={{ margin: '8px 0 4px', fontSize: '0.98rem', fontWeight: 700, color: 'inherit', lineHeight: 1.35 }}>
                  {renderInlineTokens(hText)}
                </h4>
              );
              return;
            }
            elements.push(
              <h5 key={`h4-${lIdx}`} style={{ margin: '6px 0 2px', fontSize: '0.9rem', fontWeight: 700, color: 'inherit', lineHeight: 1.35 }}>
                {renderInlineTokens(hText)}
              </h5>
            );
            return;
          }

          // Blockquotes
          if (trimmed.startsWith('> ')) {
            flushList();
            elements.push(
              <blockquote 
                key={`bq-${lIdx}`} 
                style={{ 
                  margin: '6px 0', 
                  padding: '8px 14px', 
                  borderLeft: '3px solid #2563eb', 
                  background: 'rgba(37, 99, 235, 0.05)', 
                  borderRadius: '0 6px 6px 0',
                  color: 'inherit',
                  fontStyle: 'italic'
                }}
              >
                {renderInlineTokens(trimmed.slice(2))}
              </blockquote>
            );
            return;
          }

          // Math formula line ($$...$$)
          if (trimmed.startsWith('$$') && trimmed.endsWith('$$')) {
            flushList();
            const formula = trimmed.slice(2, -2).trim();
            elements.push(
              <div 
                key={`math-${lIdx}`} 
                style={{ 
                  margin: '8px 0', 
                  padding: '8px 12px', 
                  background: '#f8fafc', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '6px', 
                  fontFamily: 'Consolas, Monaco, monospace', 
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  color: '#1e293b',
                  textAlign: 'center'
                }}
              >
                {formula}
              </div>
            );
            return;
          }

          // Bullet list items
          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            const itemText = trimmed.slice(2);
            if (!currentList || currentList.type !== 'ul') {
              flushList();
              currentList = { type: 'ul', items: [itemText] };
            } else {
              currentList.items.push(itemText);
            }
            return;
          }

          // Ordered list items
          const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
          if (numMatch) {
            const itemText = numMatch[2];
            if (!currentList || currentList.type !== 'ol') {
              flushList();
              currentList = { type: 'ol', items: [itemText] };
            } else {
              currentList.items.push(itemText);
            }
            return;
          }

          // Normal Paragraph line
          flushList();
          elements.push(
            <p key={`p-${lIdx}`} style={{ margin: '4px 0', lineHeight: 1.55 }}>
              {renderInlineTokens(trimmed)}
            </p>
          );
        });

        flushList();

        return (
          <React.Fragment key={bIdx}>
            {elements}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// Inline Token Parser for Bold+Italic (***), Bold (**), Italic (*), Code (`), and Ticket IDs ([FB-XXXX])
function renderInlineTokens(text: string): React.ReactNode {
  if (!text) return null;

  // Split by:
  // 1. Bold Italic (***text***)
  // 2. Bold (**text**)
  // 3. Italic (*text*)
  // 4. Inline code (`code`)
  // 5. Ticket markers ([FB-\d+])
  const tokenRegex = /(\*\*\*[\s\S]+?\*\*\*|\*\*[\s\S]+?\*\*|\*[^\s\*][^\*]*?\*|`[^`]+?`|\[FB-\d+\])/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (!part) return null;

    // Bold + Italic (***text***)
    if (part.startsWith('***') && part.endsWith('***') && part.length >= 6) {
      const inner = part.slice(3, -3);
      return (
        <strong key={i} style={{ fontWeight: 800, fontStyle: 'italic', color: 'inherit' }}>
          {renderInlineTokens(inner)}
        </strong>
      );
    }

    // Bold (**text**)
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={i} style={{ fontWeight: 700, color: 'inherit' }}>
          {renderInlineTokens(inner)}
        </strong>
      );
    }

    // Italic (*text*)
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <em key={i} style={{ fontStyle: 'italic', color: 'inherit' }}>
          {renderInlineTokens(inner)}
        </em>
      );
    }

    // Inline Code
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const code = part.slice(1, -1);
      return (
        <code 
          key={i} 
          style={{ 
            background: 'rgba(0, 0, 0, 0.08)', 
            padding: '2px 6px', 
            borderRadius: '4px', 
            fontFamily: 'Consolas, Monaco, monospace', 
            fontSize: '0.84em',
            color: '#be185d',
            fontWeight: 600
          }}
        >
          {code}
        </code>
      );
    }

    // Ticket Reference [FB-1234]
    if (/^\[FB-\d+\]$/.test(part)) {
      return (
        <span 
          key={i} 
          style={{ 
            fontFamily: 'monospace', 
            fontWeight: 800, 
            color: '#2563eb', 
            background: '#eff6ff', 
            border: '1px solid #bfdbfe',
            padding: '1px 6px', 
            borderRadius: '4px',
            fontSize: '0.88em'
          }}
        >
          {part}
        </span>
      );
    }

    return part;
  });
}
