import React from 'react';
import { Grid3X3, Moon, Sun } from 'lucide-react';
import type { PreviewSurface } from '../types/studio';

interface PreviewCanvasProps {
  surface: PreviewSurface;
  onSurfaceChange: (surface: PreviewSurface) => void;
  title?: string;
  toolbarRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({
  surface,
  onSurfaceChange,
  title = 'Live Canvas',
  toolbarRight,
  children,
  className = '',
}) => {
  const surfaceClasses: Record<PreviewSurface, string> = {
    dark: 'bg-zinc-950 text-zinc-100',
    light: 'bg-slate-100 text-slate-900',
    grid: 'surface-grid-bg text-zinc-100',
  };

  return (
    <div className="flex flex-col rounded-2xl border border-zinc-800/90 bg-zinc-900/40 overflow-hidden shadow-2xl">
      {/* Canvas Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-zinc-800/80 bg-zinc-900/80">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          <span className="text-xs font-medium text-zinc-300">{title}</span>
        </div>

        <div className="flex items-center gap-2">
          {toolbarRight}

          <div
            className="inline-flex items-center rounded-lg bg-zinc-950/90 p-0.5 border border-zinc-800"
            role="group"
            aria-label="Preview surface"
          >
            <button
              type="button"
              onClick={() => onSurfaceChange('dark')}
              title="Dark Surface"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                surface === 'dark'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Moon className="w-3 h-3" />
              <span className="hidden sm:inline">Dark</span>
            </button>
            <button
              type="button"
              onClick={() => onSurfaceChange('light')}
              title="Light Surface"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                surface === 'light'
                  ? 'bg-zinc-200 text-zinc-900'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sun className="w-3 h-3" />
              <span className="hidden sm:inline">Light</span>
            </button>
            <button
              type="button"
              onClick={() => onSurfaceChange('grid')}
              title="Grid Surface"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                surface === 'grid'
                  ? 'bg-indigo-500/25 text-indigo-200 ring-1 ring-indigo-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Grid3X3 className="w-3 h-3" />
              <span className="hidden sm:inline">Grid</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Surface */}
      <div
        className={`relative min-h-[340px] sm:min-h-[390px] w-full flex items-center justify-center p-5 sm:p-8 transition-colors duration-200 overflow-hidden ${surfaceClasses[surface]} ${className}`}
      >
        {children}
      </div>
    </div>
  );
};
