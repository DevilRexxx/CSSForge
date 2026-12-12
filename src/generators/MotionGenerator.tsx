import React, { useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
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

type MotionKind = 'slide' | 'bounce' | 'rotate' | 'scale';
type IterationMode = 'infinite' | '1' | '2' | '3';
type DirectionMode = 'alternate' | 'normal';

interface MotionPreset {
  id: string;
  label: string;
  p1: [number, number];
  p2: [number, number];
  duration: number;
  kind: MotionKind;
  direction: DirectionMode;
}

const PRESETS: MotionPreset[] = [
  {
    id: 'expo',
    label: 'Out Expo',
    p1: [0.16, 1],
    p2: [0.3, 1],
    duration: 900,
    kind: 'slide',
    direction: 'alternate',
  },
  {
    id: 'spring',
    label: 'Spring',
    p1: [0.34, 1.56],
    p2: [0.64, 1],
    duration: 850,
    kind: 'scale',
    direction: 'alternate',
  },
  {
    id: 'snappy',
    label: 'Snappy',
    p1: [0.22, 1],
    p2: [0.36, 1],
    duration: 550,
    kind: 'bounce',
    direction: 'alternate',
  },
  {
    id: 'quint',
    label: 'InOut Quint',
    p1: [0.83, 0],
    p2: [0.17, 1],
    duration: 1100,
    kind: 'rotate',
    direction: 'alternate',
  },
  {
    id: 'linear',
    label: 'Linear',
    p1: [0, 0],
    p2: [1, 1],
    duration: 1400,
    kind: 'rotate',
    direction: 'normal',
  },
];

// SVG coordinate mapping inside a 220x220 box with vertical padding for overshoot
const SVG_W = 220;
const SVG_H = 220;
const PAD_X = 28;
const PAD_Y = 50;
const GRAPH_W = SVG_W - PAD_X * 2; // 164
const GRAPH_H = SVG_H - PAD_Y * 2; // 120

function toSvgX(nx: number): number {
  return PAD_X + nx * GRAPH_W;
}

function toSvgY(ny: number): number {
  return PAD_Y + (1 - ny) * GRAPH_H;
}

export const MotionGenerator: React.FC = () => {
  const [surface, setSurface] = useState<PreviewSurface>('grid');
  const [activePreset, setActivePreset] = useState<string>('expo');
  const [p1, setP1] = useState<[number, number]>([0.16, 1]);
  const [p2, setP2] = useState<[number, number]>([0.3, 1]);
  const [kind, setKind] = useState<MotionKind>('slide');
  const [duration, setDuration] = useState<number>(900);
  const [delay, setDelay] = useState<number>(0);
  const [iterations, setIterations] = useState<IterationMode>('infinite');
  const [direction, setDirection] = useState<DirectionMode>('alternate');
  const [playing, setPlaying] = useState<boolean>(true);
  const [replayKey, setReplayKey] = useState<number>(0);

  const svgRef = useRef<SVGSVGElement>(null);

  const applyPreset = (id: string) => {
    const p = PRESETS.find((item) => item.id === id);
    if (!p) return;
    setActivePreset(id);
    setP1(p.p1);
    setP2(p.p2);
    setDuration(p.duration);
    setKind(p.kind);
    setDirection(p.direction);
    setPlaying(true);
    setReplayKey((k) => k + 1);
  };

  const handleDragPoint = (
    which: 'p1' | 'p2',
    e: React.PointerEvent<SVGCircleElement>,
  ) => {
    e.preventDefault();
    const svg = svgRef.current;
    if (!svg) return;

    const updatePoint = (clientX: number, clientY: number) => {
      const rect = svg.getBoundingClientRect();
      const sx = ((clientX - rect.left) / rect.width) * SVG_W;
      const sy = ((clientY - rect.top) / rect.height) * SVG_H;
      const nx = roundTo(clampNum((sx - PAD_X) / GRAPH_W, 0, 1), 2);
      const ny = roundTo(clampNum(1 - (sy - PAD_Y) / GRAPH_H, -0.5, 1.5), 2);
      if (which === 'p1') setP1([nx, ny]);
      else setP2([nx, ny]);
      setActivePreset('');
    };

    const onMove = (ev: PointerEvent) => updatePoint(ev.clientX, ev.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const bezierStr = `cubic-bezier(${p1[0]}, ${p1[1]}, ${p2[0]}, ${p2[1]})`;

  const keyframeBody = useMemo(() => {
    switch (kind) {
      case 'slide':
        return `  0% {\n    transform: translateX(-84px);\n    opacity: 0.75;\n  }\n  100% {\n    transform: translateX(84px);\n    opacity: 1;\n  }`;
      case 'bounce':
        return `  0% {\n    transform: translateY(42px) scaleY(0.92);\n  }\n  100% {\n    transform: translateY(-48px) scaleY(1.04);\n  }`;
      case 'rotate':
        return `  0% {\n    transform: rotate(0deg) scale(0.9);\n  }\n  100% {\n    transform: rotate(360deg) scale(1.06);\n  }`;
      case 'scale':
        return `  0% {\n    transform: scale(0.65);\n    border-radius: 28px;\n  }\n  100% {\n    transform: scale(1.18);\n    border-radius: 14px;\n  }`;
    }
  }, [kind]);

  const codeOutput: CodeOutput = useMemo(() => {
    const delayPart = delay > 0 ? ` ${delay}ms` : '';
    const css = `@keyframes forge-motion {\n${keyframeBody}\n}\n\n.forge-animated {\n  animation: forge-motion ${duration}ms ${bezierStr}${delayPart} ${iterations} ${direction} both;\n}\n\n/* Or for hover/state transitions */\n.forge-transition {\n  transition: transform ${duration}ms ${bezierStr}${delayPart};\n}`;

    const tailwind = `/* In app.css (Tailwind v4 @theme) */\n@theme {\n  --ease-forge: ${bezierStr};\n  --animate-forge: forge-motion ${duration}ms var(--ease-forge)${delayPart} ${iterations} ${direction} both;\n}\n\n@keyframes forge-motion {\n${keyframeBody}\n}\n\n<!-- Usage -->\n<div class="animate-forge">...</div>\n<button class="transition-transform duration-[${duration}ms] ease-forge hover:scale-105">...</button>`;

    return { css, tailwind };
  }, [keyframeBody, duration, bezierStr, delay, iterations, direction]);

  const p0x = toSvgX(0);
  const p0y = toSvgY(0);
  const p1x = toSvgX(p1[0]);
  const p1y = toSvgY(p1[1]);
  const p2x = toSvgX(p2[0]);
  const p2y = toSvgY(p2[1]);
  const p3x = toSvgX(1);
  const p3y = toSvgY(1);

  const dynamicCss = `@keyframes forge-preview-${kind} {\n${keyframeBody}\n}`;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <style>{dynamicCss}</style>

      {/* Controls */}
      <div className="xl:col-span-5 space-y-4">
        <SectionCard title="Easing Presets">
          <PresetStrip
            presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))}
            activeId={activePreset}
            onSelect={applyPreset}
          />
        </SectionCard>

        <SectionCard
          title="Cubic-Bezier Curve (Drag P1 & P2)"
          rightSlot={
            <span className="font-mono text-[11px] text-indigo-300">
              ({p1[0]}, {p1[1]}, {p2[0]}, {p2[1]})
            </span>
          }
        >
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-52 h-52 rounded-xl bg-zinc-950 border border-zinc-800 shrink-0 select-none touch-none"
            >
              {/* Unit box */}
              <rect
                x={PAD_X}
                y={PAD_Y}
                width={GRAPH_W}
                height={GRAPH_H}
                fill="rgba(99, 102, 241, 0.04)"
                stroke="#27272a"
                strokeDasharray="3 3"
              />
              {/* Linear reference */}
              <line
                x1={p0x}
                y1={p0y}
                x2={p3x}
                y2={p3y}
                stroke="#3f3f46"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              {/* Control arms */}
              <line
                x1={p0x}
                y1={p0y}
                x2={p1x}
                y2={p1y}
                stroke="#22d3ee"
                strokeWidth="1.5"
              />
              <line
                x1={p3x}
                y1={p3y}
                x2={p2x}
                y2={p2y}
                stroke="#c084fc"
                strokeWidth="1.5"
              />
              {/* Curve */}
              <path
                d={`M ${p0x} ${p0y} C ${p1x} ${p1y}, ${p2x} ${p2y}, ${p3x} ${p3y}`}
                fill="none"
                stroke="#818cf8"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Endpoints */}
              <circle cx={p0x} cy={p0y} r="3.5" fill="#71717a" />
              <circle cx={p3x} cy={p3y} r="3.5" fill="#71717a" />
              {/* Draggable handles */}
              <circle
                cx={p1x}
                cy={p1y}
                r="7.5"
                fill="#22d3ee"
                stroke="#09090b"
                strokeWidth="2"
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => handleDragPoint('p1', e)}
              />
              <circle
                cx={p2x}
                cy={p2y}
                r="7.5"
                fill="#c084fc"
                stroke="#09090b"
                strokeWidth="2"
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => handleDragPoint('p2', e)}
              />
            </svg>

            <div className="w-full space-y-2.5 text-xs">
              <div className="rounded-lg bg-zinc-950/70 border border-zinc-800 p-2.5 space-y-1">
                <div className="flex items-center gap-1.5 text-cyan-300 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                  P1 Control
                </div>
                <div className="font-mono text-zinc-300">
                  x1: {p1[0]} · y1: {p1[1]}
                </div>
              </div>
              <div className="rounded-lg bg-zinc-950/70 border border-zinc-800 p-2.5 space-y-1">
                <div className="flex items-center gap-1.5 text-purple-300 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                  P2 Control
                </div>
                <div className="font-mono text-zinc-300">
                  x2: {p2[0]} · y2: {p2[1]}
                </div>
              </div>
              <p className="text-[11px] text-zinc-500">
                Drag handles above or below the dashed box for spring overshoot.
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Animation Choreography">
          <SegmentedControl
            size="sm"
            value={kind}
            onChange={(v) => {
              setKind(v);
              setReplayKey((k) => k + 1);
            }}
            options={[
              { value: 'slide', label: 'Slide' },
              { value: 'bounce', label: 'Bounce' },
              { value: 'rotate', label: 'Rotate' },
              { value: 'scale', label: 'Scale' },
            ]}
          />

          <SliderControl
            label="Duration"
            value={duration}
            min={150}
            max={3000}
            step={50}
            unit="ms"
            onChange={(v) => {
              setDuration(v);
              setActivePreset('');
            }}
          />
          <SliderControl
            label="Delay"
            value={delay}
            min={0}
            max={1500}
            step={50}
            unit="ms"
            onChange={setDelay}
          />

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-400">Iterations</span>
              <SegmentedControl
                size="sm"
                value={iterations}
                onChange={setIterations}
                options={[
                  { value: 'infinite', label: '∞' },
                  { value: '1', label: '1x' },
                  { value: '2', label: '2x' },
                  { value: '3', label: '3x' },
                ]}
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-400">Direction</span>
              <SegmentedControl
                size="sm"
                value={direction}
                onChange={setDirection}
                options={[
                  { value: 'alternate', label: 'Alt' },
                  { value: 'normal', label: 'Normal' },
                ]}
              />
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Preview + Output */}
      <div className="xl:col-span-7 space-y-5">
        <PreviewCanvas
          surface={surface}
          onSurfaceChange={setSurface}
          title="Motion Playback Stage"
          toolbarRight={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1 rounded-md bg-indigo-500/20 border border-indigo-500/40 px-2.5 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/30 cursor-pointer"
              >
                {playing ? (
                  <>
                    <Pause className="w-3 h-3" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" /> Play
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(true);
                  setReplayKey((k) => k + 1);
                }}
                className="inline-flex items-center gap-1 rounded-md bg-zinc-950 border border-zinc-800 px-2 py-1 text-[11px] text-zinc-300 hover:border-zinc-700 cursor-pointer"
                title="Replay animation"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          }
        >
          <div className="relative w-full max-w-md h-64 flex flex-col items-center justify-center">
            {/* Guide rail for slide/bounce */}
            {kind === 'slide' && (
              <div className="absolute w-52 h-1 rounded-full bg-zinc-700/40" />
            )}
            {kind === 'bounce' && (
              <div className="absolute bottom-14 w-28 h-2 rounded-full bg-black/30 blur-sm" />
            )}

            <div
              key={`${kind}-${replayKey}`}
              className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 shadow-[0_12px_35px_rgba(99,102,241,0.45)] border border-white/25 flex items-center justify-center text-white font-bold text-xs tracking-wider"
              style={{
                animationName: `forge-preview-${kind}`,
                animationDuration: `${duration}ms`,
                animationTimingFunction: bezierStr,
                animationDelay: `${delay}ms`,
                animationIterationCount: iterations,
                animationDirection: direction,
                animationFillMode: 'both',
                animationPlayState: playing ? 'running' : 'paused',
              }}
            >
              FORGE
            </div>
          </div>
        </PreviewCanvas>

        <CodeOutputPanel output={codeOutput} />
      </div>
    </div>
  );
};
