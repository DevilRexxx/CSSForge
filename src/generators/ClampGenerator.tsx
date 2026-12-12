import React, { useMemo, useState } from 'react';
import type { CodeOutput, PreviewSurface } from '../types/studio';
import { clampNum, roundTo } from '../utils/color';
import { PreviewCanvas } from '../components/PreviewCanvas';
import { CodeOutputPanel } from '../components/CodeOutputPanel';
import {
  PresetStrip,
  SectionCard,
  SegmentedControl,
  SliderControl,
} from '../components/Controls';

interface ClampPreset {
  id: string;
  label: string;
  minVw: number;
  maxVw: number;
  minBasePx: number;
  maxBasePx: number;
  minRatio: number;
  maxRatio: number;
}

const PRESETS: ClampPreset[] = [
  {
    id: 'saas',
    label: 'SaaS Hero',
    minVw: 375,
    maxVw: 1440,
    minBasePx: 15,
    maxBasePx: 18,
    minRatio: 1.15,
    maxRatio: 1.333,
  },
  {
    id: 'editorial',
    label: 'Editorial',
    minVw: 360,
    maxVw: 1280,
    minBasePx: 16,
    maxBasePx: 20,
    minRatio: 1.125,
    maxRatio: 1.25,
  },
  {
    id: 'compact',
    label: 'Compact UI',
    minVw: 320,
    maxVw: 1280,
    minBasePx: 14,
    maxBasePx: 16,
    minRatio: 1.125,
    maxRatio: 1.2,
  },
  {
    id: 'poster',
    label: 'Display Poster',
    minVw: 375,
    maxVw: 1600,
    minBasePx: 16,
    maxBasePx: 20,
    minRatio: 1.2,
    maxRatio: 1.414,
  },
];

interface ScaleStep {
  token: string;
  tag: string;
  power: number;
  sample: string;
}

const SCALE_STEPS: ScaleStep[] = [
  { token: 'h1', tag: 'H1 Display', power: 4, sample: 'Forge Fluid Typography' },
  { token: 'h2', tag: 'H2 Section', power: 3, sample: 'Responsive Scale Without Breakpoints' },
  { token: 'h3', tag: 'H3 Subhead', power: 2, sample: 'Smooth Interpolation Across Viewports' },
  { token: 'h4', tag: 'H4 Title', power: 1, sample: 'Design System Token Ready' },
  { token: 'p', tag: 'Body / p', power: 0, sample: 'CSS clamp() pairs a linear viewport slope with strict minimum and maximum bounds.' },
];

function computeClamp(
  minPx: number,
  maxPx: number,
  minVw: number,
  maxVw: number,
  rootPx: number,
): {
  css: string;
  slopeVw: number;
  interceptRem: number;
  minRem: number;
  maxRem: number;
} {
  const safeMaxVw = Math.max(minVw + 40, maxVw);
  const slope = (maxPx - minPx) / (safeMaxVw - minVw);
  const interceptPx = -minVw * slope + minPx;
  const minRem = roundTo(minPx / rootPx, 3);
  const maxRem = roundTo(maxPx / rootPx, 3);
  const interceptRem = roundTo(interceptPx / rootPx, 3);
  const slopeVw = roundTo(slope * 100, 3);

  const sign = slopeVw >= 0 ? '+' : '-';
  const preferred = `${interceptRem}rem ${sign} ${Math.abs(slopeVw)}vw`;
  return {
    css: `clamp(${minRem}rem, ${preferred}, ${maxRem}rem)`,
    slopeVw,
    interceptRem,
    minRem,
    maxRem,
  };
}

function evaluateAtViewport(
  minPx: number,
  maxPx: number,
  minVw: number,
  maxVw: number,
  simVw: number,
): number {
  const safeMaxVw = Math.max(minVw + 40, maxVw);
  const t = clampNum((simVw - minVw) / (safeMaxVw - minVw), 0, 1);
  return roundTo(minPx + (maxPx - minPx) * t, 1);
}

export const ClampGenerator: React.FC = () => {
  const [surface, setSurface] = useState<PreviewSurface>('dark');
  const [activePreset, setActivePreset] = useState<string>('saas');
  const [minVw, setMinVw] = useState<number>(375);
  const [maxVw, setMaxVw] = useState<number>(1440);
  const [rootPx, setRootPx] = useState<number>(16);
  const [minBasePx, setMinBasePx] = useState<number>(15);
  const [maxBasePx, setMaxBasePx] = useState<number>(18);
  const [minRatio, setMinRatio] = useState<number>(1.15);
  const [maxRatio, setMaxRatio] = useState<number>(1.333);
  const [simVw, setSimVw] = useState<number>(960);

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setActivePreset(id);
    setMinVw(p.minVw);
    setMaxVw(p.maxVw);
    setMinBasePx(p.minBasePx);
    setMaxBasePx(p.maxBasePx);
    setMinRatio(p.minRatio);
    setMaxRatio(p.maxRatio);
  };

  const computedScale = useMemo(() => {
    return SCALE_STEPS.map((step) => {
      const minPx = roundTo(minBasePx * Math.pow(minRatio, step.power), 1);
      const maxPx = roundTo(maxBasePx * Math.pow(maxRatio, step.power), 1);
      const clampData = computeClamp(minPx, maxPx, minVw, maxVw, rootPx);
      const currentPx = evaluateAtViewport(minPx, maxPx, minVw, maxVw, simVw);
      return {
        ...step,
        minPx,
        maxPx,
        currentPx,
        clampCss: clampData.css,
      };
    });
  }, [minBasePx, maxBasePx, minRatio, maxRatio, minVw, maxVw, rootPx, simVw]);

  const spacingScale = useMemo(() => {
    const pairs = [
      { name: 'space-xs', min: 8, max: 12 },
      { name: 'space-sm', min: 14, max: 20 },
      { name: 'space-md', min: 20, max: 32 },
      { name: 'space-lg', min: 32, max: 56 },
      { name: 'space-xl', min: 48, max: 96 },
    ];
    return pairs.map((sp) => ({
      ...sp,
      clampCss: computeClamp(sp.min, sp.max, minVw, maxVw, rootPx).css,
    }));
  }, [minVw, maxVw, rootPx]);

  const codeOutput: CodeOutput = useMemo(() => {
    const rootVars = [
      ...computedScale.map((s) => `  --text-${s.token}: ${s.clampCss};`),
      ...spacingScale.map((sp) => `  --${sp.name}: ${sp.clampCss};`),
    ].join('\n');

    const rules = computedScale
      .map(
        (s) =>
          `${s.token} {\n  font-size: var(--text-${s.token});\n  line-height: ${
            s.power >= 3 ? '1.1' : s.power >= 1 ? '1.25' : '1.6'
          };\n}`,
      )
      .join('\n\n');

    const css = `:root {\n  /* Viewport range: ${minVw}px -> ${maxVw}px (1rem = ${rootPx}px) */\n${rootVars}\n}\n\n${rules}`;

    const twThemeVars = [
      ...computedScale.map((s) => `  --text-forge-${s.token}: ${s.clampCss};`),
      ...spacingScale.map((sp) => `  --spacing-forge-${sp.name.replace('space-', '')}: ${sp.clampCss};`),
    ].join('\n');

    const tailwind = `/* In app.css (Tailwind v4 @theme) */\n@theme {\n${twThemeVars}\n}\n\n<!-- Usage -->\n<h1 class="text-forge-h1 font-bold tracking-tight">Heading</h1>\n<p class="text-forge-p mt-forge-sm">Fluid body copy</p>`;

    return { css, tailwind };
  }, [computedScale, spacingScale, minVw, maxVw, rootPx]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Controls */}
      <div className="xl:col-span-5 space-y-4">
        <SectionCard title="Scale Presets">
          <PresetStrip
            presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))}
            activeId={activePreset}
            onSelect={applyPreset}
          />
        </SectionCard>

        <SectionCard title="Viewport Bounds">
          <SliderControl
            label="Min Viewport Width"
            value={minVw}
            min={320}
            max={768}
            step={5}
            unit="px"
            onChange={(v) => {
              setMinVw(v);
              setActivePreset('');
            }}
          />
          <SliderControl
            label="Max Viewport Width"
            value={maxVw}
            min={840}
            max={1920}
            step={10}
            unit="px"
            onChange={(v) => {
              setMaxVw(v);
              setActivePreset('');
            }}
          />
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Root 1rem Size</span>
            <SegmentedControl
              size="sm"
              value={String(rootPx)}
              onChange={(v) => setRootPx(Number(v))}
              options={[
                { value: '14', label: '14px' },
                { value: '16', label: '16px' },
                { value: '18', label: '18px' },
              ]}
            />
          </div>
        </SectionCard>

        <SectionCard title="Base Body & Type Ratio">
          <div className="grid grid-cols-2 gap-3">
            <SliderControl
              label="Min Base (p)"
              value={minBasePx}
              min={12}
              max={22}
              step={0.5}
              unit="px"
              onChange={(v) => {
                setMinBasePx(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Max Base (p)"
              value={maxBasePx}
              min={14}
              max={26}
              step={0.5}
              unit="px"
              onChange={(v) => {
                setMaxBasePx(v);
                setActivePreset('');
              }}
            />
          </div>
          <SliderControl
            label="Min Scale Ratio"
            value={minRatio}
            min={1.06}
            max={1.35}
            step={0.01}
            unit="×"
            onChange={(v) => {
              setMinRatio(v);
              setActivePreset('');
            }}
          />
          <SliderControl
            label="Max Scale Ratio"
            value={maxRatio}
            min={1.12}
            max={1.5}
            step={0.01}
            unit="×"
            onChange={(v) => {
              setMaxRatio(v);
              setActivePreset('');
            }}
          />
        </SectionCard>

        <SectionCard title="Fluid Spacing Tokens">
          <div className="space-y-2">
            {spacingScale.map((sp) => (
              <div
                key={sp.name}
                className="flex items-center justify-between gap-2 rounded-lg bg-zinc-950/70 border border-zinc-800 px-2.5 py-1.5 text-xs"
              >
                <span className="font-mono text-indigo-300">--{sp.name}</span>
                <span className="font-mono text-[11px] text-zinc-400">
                  {sp.min}px → {sp.max}px
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Preview + Output */}
      <div className="xl:col-span-7 space-y-5">
        <PreviewCanvas
          surface={surface}
          onSurfaceChange={setSurface}
          title="Fluid Specimen & Viewport Simulator"
          className="!items-stretch !justify-start"
          toolbarRight={
            <span className="font-mono text-[11px] rounded-md bg-indigo-500/15 border border-indigo-500/35 px-2 py-0.5 text-indigo-200">
              Sim: {simVw}px
            </span>
          }
        >
          <div className="w-full space-y-5">
            {/* Viewport Slider Bar */}
            <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-3 text-zinc-100">
              <SliderControl
                label="Simulated Viewport Width"
                value={simVw}
                min={320}
                max={1600}
                step={5}
                unit="px"
                onChange={setSimVw}
              />
            </div>

            {/* Live Typography Specimen */}
            <div className="space-y-3.5">
              {computedScale.map((item) => (
                <div
                  key={item.token}
                  className="rounded-xl border border-zinc-500/20 bg-zinc-500/[0.04] p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono opacity-75">
                    <span className="font-semibold text-indigo-400">
                      {item.tag}
                    </span>
                    <span>
                      {item.currentPx}px @ {simVw}px ({item.minPx}px → {item.maxPx}px)
                    </span>
                  </div>
                  <div
                    className={
                      item.power >= 2
                        ? 'font-bold tracking-tight leading-tight'
                        : item.power === 1
                        ? 'font-semibold leading-snug'
                        : 'leading-relaxed opacity-85'
                    }
                    style={{ fontSize: `${item.currentPx}px` }}
                  >
                    {item.sample}
                  </div>
                  <div className="font-mono text-[10px] opacity-60 truncate">
                    {item.clampCss}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PreviewCanvas>

        <CodeOutputPanel output={codeOutput} />
      </div>
    </div>
  );
};
