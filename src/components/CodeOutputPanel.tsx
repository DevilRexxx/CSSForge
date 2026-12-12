import React, { useState } from 'react';
import { Check, Code2, Copy, Sparkles } from 'lucide-react';
import type { CodeOutput } from '../types/studio';

interface CodeOutputPanelProps {
  output: CodeOutput;
}

export const CodeOutputPanel: React.FC<CodeOutputPanelProps> = ({ output }) => {
  const [tab, setTab] = useState<'css' | 'tailwind'>('css');
  const [copied, setCopied] = useState(false);

  const activeCode = tab === 'css' ? output.css : output.tailwind;
  const lines = activeCode.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy
      const textarea = document.createElement('textarea');
      textarea.value = activeCode;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 overflow-hidden shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-zinc-800/80 bg-zinc-900/90">
        <div className="flex items-center gap-1.5 rounded-lg bg-zinc-950/90 p-0.5 border border-zinc-800">
          <button
            type="button"
            onClick={() => setTab('css')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
              tab === 'css'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-indigo-400" />
            Raw CSS
          </button>
          <button
            type="button"
            onClick={() => setTab('tailwind')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
              tab === 'tailwind'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Tailwind v4
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all cursor-pointer border ${
            copied
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-indigo-500/15 border-indigo-500/35 text-indigo-200 hover:bg-indigo-500/25'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy {tab === 'css' ? 'CSS' : 'Tailwind v4'}
            </>
          )}
        </button>
      </div>

      <div className="relative max-h-[260px] overflow-auto bg-[#0b0c10] p-4 font-mono text-[12px] leading-relaxed">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-white/[0.02]">
                <td className="select-none pr-4 text-right text-zinc-600 w-7 align-top">
                  {idx + 1}
                </td>
                <td className="text-zinc-200 whitespace-pre-wrap break-all">
                  {line || ' '}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
