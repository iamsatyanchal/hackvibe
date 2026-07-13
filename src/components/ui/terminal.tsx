// src/components/ui/terminal.tsx
import React, { useEffect, useState } from "react";
import clsx from "clsx";

interface TerminalLine {
  text: React.ReactNode;
  delay?: number; // ms
  type?: 'input' | 'output' | 'output-fetched'; // 'input' and 'output' for typing, 'output-fetched' for fade-in
  color?: string;
}

interface TerminalProps {
  lines: TerminalLine[];
  prompt?: string;
  className?: string;
  title?: string;
}

export const Terminal: React.FC<TerminalProps> = ({
  lines,
  prompt = '>',
  className = '',
  title,
}) => {
  const [visibleCount, setVisibleCount] = useState(0);
  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    if (visibleCount < lines.length) {
      const currentLine = lines[visibleCount];
      if (currentLine?.type === 'output-fetched') {
        // Fade-in for output-fetched lines
        const timeout = setTimeout(() => {
          setVisibleCount((v) => v + 1);
        }, currentLine?.delay ?? 600);
        return () => clearTimeout(timeout);
      } else {
        // Typing effect for input and output lines
        let charIndex = 0;
        setTypedText('');
        const typeChar = () => {
          if (charIndex <= String(currentLine.text).length) {
            setTypedText(String(currentLine.text).slice(0, charIndex));
            charIndex++;
            setTimeout(typeChar, 24); // Typing speed
          } else {
            setTimeout(() => setVisibleCount((v) => v + 1), currentLine.delay ?? 600);
          }
        };
        typeChar();
        return () => {};
      }
    }
  }, [visibleCount, lines]);

  // Scroll to bottom when new line appears
  const bodyRef = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [visibleCount, typedText]);

  return (
    <div
      className={clsx(
        'bg-background rounded-lg border w-full mx-auto font-mono overflow-hidden',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center px-4 py-2 border-b rounded-t-lg bg-background sticky top-0 z-10" style={{background: 'inherit'}}>
        <span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span>
        <span className="w-3 h-3 rounded-full bg-yellow-400 mr-2"></span>
        <span className="w-3 h-3 rounded-full bg-green-500"></span>
        <span className="ml-4 text-xs text-zinc-400">{title}</span>
      </div>
      {/* Body */}
      <div
        ref={bodyRef}
        className="px-4 py-4 overflow-y-auto"
        style={{maxHeight: '88%', scrollbarWidth: 'none'}}
      >
        {lines.slice(0, visibleCount).map((line, i) => (
          <div
            key={i}
            className={clsx(
              'flex items-start gap-2 text-sm',
              line.type === 'output-fetched' ? 'animate-fade-in-down' : 'terminal-typing-line'
            )}
            style={{
              animationDelay: `${i * 0.1}s`,
              animationDuration: '0.5s',
            }}
          >
            {line.type === 'input' && (
              <span className="text-zinc-500 select-none">{prompt}</span>
            )}
            <span className={line.color ? line.color : ''}>{line.text}</span>
          </div>
        ))}
        {/* Typing effect for the current line if not output-fetched */}
        {visibleCount < lines.length && lines[visibleCount]?.type !== 'output-fetched' && (
          <div className="flex items-start gap-2 text-sm terminal-typing-line">
            {lines[visibleCount]?.type === 'input' && (
              <span className="text-zinc-500 select-none">{prompt}</span>
            )}
            <span>
              {typedText}
              <span className="terminal-cursor">|</span>
            </span>
          </div>
        )}
      </div>
      <style jsx>{`
        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-down {
          animation: fade-in-down 0.5s both;
        }
        .terminal-typing-line span.terminal-cursor {
          display: inline-block;
          width: 1ch;
          animation: blink 1s steps(1) infinite;
        }
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default Terminal;
