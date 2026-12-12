import React, { useEffect, useState } from 'react';
import {
  Activity,
  Github,
  Grid,
  Layers,
  Palette,
  Scissors,
  Sparkles,
  SquareStack,
  Type,
  Wand2,
} from 'lucide-react';
import { GENERATORS, type GeneratorId } from './types/studio';
import { GradientGenerator } from './generators/GradientGenerator';
import { ShadowGenerator } from './generators/ShadowGenerator';
import { GlassGenerator } from './generators/GlassGenerator';
import { LayoutGenerator } from './generators/LayoutGenerator';
import { MotionGenerator } from './generators/MotionGenerator';
import { ClipPathGenerator } from './generators/ClipPathGenerator';
import { ClampGenerator } from './generators/ClampGenerator';
import { FiltersGenerator } from './generators/FiltersGenerator';

const GENERATOR_ICONS: Record<GeneratorId, React.ReactNode> = {
  gradient: <Palette className="w-4 h-4" />,
  shadow: <SquareStack className="w-4 h-4" />,
  glass: <Layers className="w-4 h-4" />,
  layout: <Grid className="w-4 h-4" />,
  motion: <Activity className="w-4 h-4" />,
  clip: <Scissors className="w-4 h-4" />,
  clamp: <Type className="w-4 h-4" />,
  filters: <Wand2 className="w-4 h-4" />,
};

export function App() {
  const [activeId, setActiveId] = useState<GeneratorId>('gradient');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= GENERATORS.length) {
        setActiveId(GENERATORS[num - 1].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeMeta =
    GENERATORS.find((g) => g.id === activeId) ?? GENERATORS[0];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:shrink-0 lg:flex-col border-r border-zinc-800/80 bg-[#0b0c10] sticky top-0 h-screen">
        {/* Brand */}
        <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 flex items-center justify-center shadow-[0_0_16px_rgba(99,102,241,0.4)]">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">
                CSSForge
              </div>
              <div className="text-[10px] font-mono text-zinc-400">
                CSS &amp; Tailwind v4 Studio
              </div>
            </div>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
            v1.0
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Visual Generators (1–8)
          </div>
          {GENERATORS.map((gen, idx) => {
            const active = gen.id === activeId;
            return (
              <button
                key={gen.id}
                type="button"
                onClick={() => setActiveId(gen.id)}
                className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer border ${
                  active
                    ? 'bg-indigo-500/12 border-indigo-500/40 text-white shadow-sm'
                    : 'bg-transparent border-transparent text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`shrink-0 ${
                      active ? 'text-indigo-400' : 'text-zinc-500'
                    }`}
                  >
                    {GENERATOR_ICONS[gen.id]}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {gen.shortName}
                    </div>
                    <div className="text-[10px] text-zinc-500 truncate">
                      {gen.badge}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-zinc-600 shrink-0">
                  {idx + 1}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex items-center justify-between">
          <span>Zero-runtime export</span>
          <a
            href="https://github.com/DevilRexxx/CSSForge"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Studio Bar */}
        <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
          <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="lg:hidden w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-bold tracking-tight text-white truncate">
                    {activeMeta.name}
                  </h1>
                  <span className="hidden sm:inline-flex items-center rounded-md bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-[10px] font-mono text-indigo-300">
                    {activeMeta.badge}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 truncate">
                  {activeMeta.description}
                </p>
              </div>
            </div>

            <a
              href="https://github.com/DevilRexxx/CSSForge"
              target="_blank"
              rel="noreferrer"
              className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300"
            >
              <Github className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile / Tablet Switcher */}
          <div className="lg:hidden px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
            {GENERATORS.map((gen) => {
              const active = gen.id === activeId;
              return (
                <button
                  key={gen.id}
                  type="button"
                  onClick={() => setActiveId(gen.id)}
                  className={`inline-flex items-center gap-1.5 shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                    active
                      ? 'bg-indigo-500/20 border-indigo-500/50 text-white'
                      : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {GENERATOR_ICONS[gen.id]}
                  <span>{gen.shortName}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Active Generator Workspace */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeId === 'gradient' && <GradientGenerator />}
          {activeId === 'shadow' && <ShadowGenerator />}
          {activeId === 'glass' && <GlassGenerator />}
          {activeId === 'layout' && <LayoutGenerator />}
          {activeId === 'motion' && <MotionGenerator />}
          {activeId === 'clip' && <ClipPathGenerator />}
          {activeId === 'clamp' && <ClampGenerator />}
          {activeId === 'filters' && <FiltersGenerator />}
        </main>
      </div>
    </div>
  );
}

export default App;
