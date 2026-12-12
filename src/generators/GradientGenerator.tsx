import React, { useMemo, useRef, useState } from 'react';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import type { CodeOutput, PreviewSurface } from '../types/studio';
import { clampNum, formatCssArbitrary, hexToRgba } from '../utils/color';
import { PreviewCanvas } from '../components/PreviewCanvas';
import { CodeOutputPanel } from '../components/CodeOutputPanel';
import {
  ColorControl,
  PresetStrip,
  SectionCard,
  SegmentedControl,
  SliderControl,
} from '../components/Controls';

type GradientMode = 'linear' | 'radial' | 'conic' | 'mesh';

interface GradientStop {
  id: string;
  color: string;
  position: number;
  opacity: number;
}

interface MeshNode {
  id: string;
  x: number;
  y: number;
  size: number;
  color: string;
  opacity: number;
}

interface GradientPreset {
  id: string;
  label: string;
  swatch: string;
  mode: GradientMode;
  angle: number;
  radialX: number;
  radialY: number;
  radialShape: 'circle' | 'ellipse';
  meshBase: string;
  stops: Omit<GradientStop, 'id'>[];
  meshNodes: Omit<MeshNode, 'id'>[];
}

const PRESETS: GradientPreset[] = [
  {
    id: 'aurora',
    label: 'Aurora',
    swatch: 'linear-gradient(135deg, #06b6d4, #6366f1, #10b981)',
    mode: 'mesh',
    angle: 135,
    radialX: 50,
    radialY: 50,
    radialShape: 'ellipse',
    meshBase: '#090d1a',
    stops: [
      { color: '#10b981', position: 0, opacity: 100 },
      { color: '#06b6d4', position: 50, opacity: 100 },
      { color: '#6366f1', position: 100, opacity: 100 },
    ],
    meshNodes: [
      { x: 18, y: 22, size: 65, color: '#10b981', opacity: 85 },
      { x: 82, y: 26, size: 60, color: '#06b6d4', opacity: 80 },
      { x: 54, y: 78, size: 70, color: '#6366f1', opacity: 85 },
      { x: 15, y: 82, size: 55, color: '#a855f7', opacity: 60 },
    ],
  },
  {
    id: 'sunset',
    label: 'Sunset',
    swatch: 'linear-gradient(135deg, #f97316, #ec4899, #8b5cf6)',
    mode: 'linear',
    angle: 135,
    radialX: 50,
    radialY: 50,
    radialShape: 'ellipse',
    meshBase: '#1a0b1c',
    stops: [
      { color: '#f59e0b', position: 0, opacity: 100 },
      { color: '#ef4444', position: 48, opacity: 100 },
      { color: '#a855f7', position: 100, opacity: 100 },
    ],
    meshNodes: [
      { x: 20, y: 25, size: 62, color: '#f59e0b', opacity: 90 },
      { x: 75, y: 35, size: 65, color: '#ec4899', opacity: 85 },
      { x: 45, y: 80, size: 68, color: '#7c3aed', opacity: 85 },
    ],
  },
  {
    id: 'cyber',
    label: 'Cyber',
    swatch: 'linear-gradient(135deg, #00f5d4, #7b2cbf, #f72585)',
    mode: 'conic',
    angle: 215,
    radialX: 50,
    radialY: 50,
    radialShape: 'circle',
    meshBase: '#0b0618',
    stops: [
      { color: '#06b6d4', position: 0, opacity: 100 },
      { color: '#ec4899', position: 42, opacity: 100 },
      { color: '#8b5cf6', position: 76, opacity: 100 },
      { color: '#06b6d4', position: 100, opacity: 100 },
    ],
    meshNodes: [
      { x: 25, y: 20, size: 60, color: '#06b6d4', opacity: 90 },
      { x: 78, y: 72, size: 62, color: '#ec4899', opacity: 88 },
      { x: 72, y: 20, size: 52, color: '#8b5cf6', opacity: 80 },
    ],
  },
  {
    id: 'ocean',
    label: 'Ocean',
    swatch: 'linear-gradient(135deg, #0ea5e9, #2563eb, #0f172a)',
    mode: 'radial',
    angle: 160,
    radialX: 30,
    radialY: 25,
    radialShape: 'circle',
    meshBase: '#051428',
    stops: [
      { color: '#38bdf8', position: 0, opacity: 100 },
      { color: '#2563eb', position: 52, opacity: 100 },
      { color: '#0f172a', position: 100, opacity: 100 },
    ],
    meshNodes: [
      { x: 28, y: 24, size: 68, color: '#38bdf8', opacity: 85 },
      { x: 76, y: 65, size: 70, color: '#2563eb', opacity: 82 },
      { x: 20, y: 80, size: 55, color: '#14b8a6', opacity: 60 },
    ],
  },
  {
    id: 'midnight',
    label: 'Midnight',
    swatch: 'linear-gradient(135deg, #1e1b4b, #4338ca, #09090b)',
    mode: 'mesh',
    angle: 145,
    radialX: 50,
    radialY: 50,
    radialShape: 'ellipse',
    meshBase: '#07070c',
    stops: [
      { color: '#312e81', position: 0, opacity: 100 },
      { color: '#4f46e5', position: 55, opacity: 100 },
      { color: '#09090b', position: 100, opacity: 100 },
    ],
    meshNodes: [
      { x: 25, y: 30, size: 62, color: '#4f46e5', opacity: 75 },
      { x: 78, y: 25, size: 58, color: '#0ea5e9', opacity: 48 },
      { x: 55, y: 78, size: 65, color: '#7e22ce', opacity: 62 },
    ],
  },
];

let uidCounter = 1;
const makeId = (prefix: string) => `${prefix}-${uidCounter++}`;

export const GradientGenerator: React.FC = () => {
  const [surface, setSurface] = useState<PreviewSurface>('dark');
  const [activePreset, setActivePreset] = useState<string>('aurora');
  const [mode, setMode] = useState<GradientMode>('mesh');
  const [angle, setAngle] = useState<number>(135);
  const [radialX, setRadialX] = useState<number>(50);
  const [radialY, setRadialY] = useState<number>(50);
  const [radialShape, setRadialShape] = useState<'circle' | 'ellipse'>('ellipse');
  const [meshBase, setMeshBase] = useState<string>('#090d1a');
  const [showMeshPins, setShowMeshPins] = useState<boolean>(true);
  const [stops, setStops] = useState<GradientStop[]>(() =>
    PRESETS[0].stops.map((s) => ({ ...s, id: makeId('stop') })),
  );
  const [meshNodes, setMeshNodes] = useState<MeshNode[]>(() =>
    PRESETS[0].meshNodes.map((n) => ({ ...n, id: makeId('node') })),
  );

  const previewBoxRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<SVGSVGElement>(null);

  const applyPreset = (id: string) => {
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setActivePreset(id);
    setMode(preset.mode);
    setAngle(preset.angle);
    setRadialX(preset.radialX);
    setRadialY(preset.radialY);
    setRadialShape(preset.radialShape);
    setMeshBase(preset.meshBase);
    setStops(preset.stops.map((s) => ({ ...s, id: makeId('stop') })));
    setMeshNodes(preset.meshNodes.map((n) => ({ ...n, id: makeId('node') })));
  };

  const gradientCssValue = useMemo(() => {
    const sortedStops = [...stops].sort((a, b) => a.position - b.position);
    const stopList = sortedStops
      .map((s) => `${hexToRgba(s.color, s.opacity)} ${s.position}%`)
      .join(', ');

    if (mode === 'linear') {
      return `linear-gradient(${angle}deg, ${stopList})`;
    }
    if (mode === 'radial') {
      return `radial-gradient(${radialShape} at ${radialX}% ${radialY}%, ${stopList})`;
    }
    if (mode === 'conic') {
      return `conic-gradient(from ${angle}deg at ${radialX}% ${radialY}%, ${stopList})`;
    }
    const layers = meshNodes.map(
      (node) =>
        `radial-gradient(at ${node.x}% ${node.y}%, ${hexToRgba(
          node.color,
          node.opacity,
        )} 0px, transparent ${node.size}%)`,
    );
    return layers.join(', ');
  }, [mode, angle, radialX, radialY, radialShape, stops, meshNodes]);

  const codeOutput: CodeOutput = useMemo(() => {
    if (mode === 'mesh') {
      const layersFormatted = meshNodes
        .map(
          (node) =>
            `    radial-gradient(at ${node.x}% ${node.y}%, ${hexToRgba(
              node.color,
              node.opacity,
            )} 0px, transparent ${node.size}%)`,
        )
        .join(',\n');

      const css = `.forge-gradient {\n  background-color: ${meshBase};\n  background-image:\n${layersFormatted};\n}`;
      const arbitraryLayers = formatCssArbitrary(gradientCssValue);
      const tailwind = `<!-- Utility classes -->\n<div class="bg-[${meshBase}] bg-[image:${arbitraryLayers}]"></div>\n\n/* Or in app.css (Tailwind v4 @theme) */\n@theme {\n  --background-image-forge-mesh: ${gradientCssValue};\n}\n/* Use: bg-[${meshBase}] bg-forge-mesh */`;
      return { css, tailwind };
    }

    const css = `.forge-gradient {\n  background: ${gradientCssValue};\n}`;
    const tailwind = `<!-- Utility class -->\n<div class="bg-[${formatCssArbitrary(
      gradientCssValue,
    )}]"></div>\n\n/* Or in app.css (Tailwind v4 @theme) */\n@theme {\n  --background-image-forge-gradient: ${gradientCssValue};\n}\n/* Use: bg-forge-gradient */`;
    return { css, tailwind };
  }, [mode, meshBase, meshNodes, gradientCssValue]);

  const handleDialPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = dialRef.current;
    if (!svg) return;
    const updateFromClient = (clientX: number, clientY: number) => {
      const rect = svg.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rad = Math.atan2(clientY - cy, clientX - cx);
      let deg = Math.round((rad * 180) / Math.PI + 90);
      if (deg < 0) deg += 360;
      setAngle(deg % 360);
      setActivePreset('');
    };
    updateFromClient(e.clientX, e.clientY);
    const onMove = (ev: PointerEvent) => updateFromClient(ev.clientX, ev.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleDragMeshNode = (
    nodeId: string,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
    const box = previewBoxRef.current;
    if (!box) return;
    const updatePos = (clientX: number, clientY: number) => {
      const rect = box.getBoundingClientRect();
      const x = clampNum(Math.round(((clientX - rect.left) / rect.width) * 100), 0, 100);
      const y = clampNum(Math.round(((clientY - rect.top) / rect.height) * 100), 0, 100);
      setMeshNodes((prev) =>
        prev.map((n) => (n.id === nodeId ? { ...n, x, y } : n)),
      );
      setActivePreset('');
    };
    const onMove = (ev: PointerEvent) => updatePos(ev.clientX, ev.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const addStop = () => {
    setStops((prev) => [
      ...prev,
      {
        id: makeId('stop'),
        color: '#a855f7',
        position: prev.length ? clampNum(prev[prev.length - 1].position + 15, 0, 100) : 50,
        opacity: 100,
      },
    ]);
    setActivePreset('');
  };

  const addMeshNode = () => {
    const palette = ['#f43f5e', '#22d3ee', '#a855f7', '#10b981', '#f59e0b'];
    const color = palette[meshNodes.length % palette.length];
    setMeshNodes((prev) => [
      ...prev,
      {
        id: makeId('node'),
        x: 20 + ((prev.length * 23) % 60),
        y: 25 + ((prev.length * 19) % 55),
        size: 60,
        color,
        opacity: 80,
      },
    ]);
    setActivePreset('');
  };

  const dialRad = ((angle - 90) * Math.PI) / 180;
  const dialHandleX = 36 + Math.cos(dialRad) * 24;
  const dialHandleY = 36 + Math.sin(dialRad) * 24;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Controls Column */}
      <div className="xl:col-span-5 space-y-4">
        <SectionCard title="Presets">
          <PresetStrip
            presets={PRESETS}
            activeId={activePreset}
            onSelect={applyPreset}
          />
        </SectionCard>

        <SectionCard title="Gradient Type">
          <SegmentedControl
            value={mode}
            onChange={(m) => {
              setMode(m);
              setActivePreset('');
            }}
            options={[
              { value: 'linear', label: 'Linear' },
              { value: 'radial', label: 'Radial' },
              { value: 'conic', label: 'Conic' },
              { value: 'mesh', label: 'Mesh' },
            ]}
          />

          {(mode === 'linear' || mode === 'conic') && (
            <div className="flex items-center gap-4 pt-2">
              <svg
                ref={dialRef}
                viewBox="0 0 72 72"
                onPointerDown={handleDialPointer}
                className="w-18 h-18 shrink-0 cursor-crosshair select-none"
              >
                <circle
                  cx="36"
                  cy="36"
                  r="30"
                  fill="#09090b"
                  stroke="#27272a"
                  strokeWidth="2"
                />
                <line
                  x1="36"
                  y1="36"
                  x2={dialHandleX}
                  y2={dialHandleY}
                  stroke="#818cf8"
                  strokeWidth="2"
                />
                <circle cx="36" cy="36" r="3" fill="#6366f1" />
                <circle
                  cx={dialHandleX}
                  cy={dialHandleY}
                  r="5.5"
                  fill="#c084fc"
                  stroke="#09090b"
                  strokeWidth="2"
                />
              </svg>
              <div className="flex-1">
                <SliderControl
                  label="Angle"
                  value={angle}
                  min={0}
                  max={360}
                  unit="deg"
                  onChange={(v) => {
                    setAngle(v);
                    setActivePreset('');
                  }}
                />
              </div>
            </div>
          )}

          {(mode === 'radial' || mode === 'conic') && (
            <div className="space-y-3 pt-2 border-t border-zinc-800/70">
              {mode === 'radial' && (
                <SegmentedControl
                  size="sm"
                  value={radialShape}
                  onChange={(v) => {
                    setRadialShape(v);
                    setActivePreset('');
                  }}
                  options={[
                    { value: 'ellipse', label: 'Ellipse' },
                    { value: 'circle', label: 'Circle' },
                  ]}
                />
              )}
              <SliderControl
                label="Center X"
                value={radialX}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => {
                  setRadialX(v);
                  setActivePreset('');
                }}
              />
              <SliderControl
                label="Center Y"
                value={radialY}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => {
                  setRadialY(v);
                  setActivePreset('');
                }}
              />
            </div>
          )}
        </SectionCard>

        {mode !== 'mesh' ? (
          <SectionCard
            title={`Color Stops (${stops.length})`}
            rightSlot={
              <button
                type="button"
                onClick={addStop}
                className="inline-flex items-center gap-1 rounded-md bg-indigo-500/15 border border-indigo-500/35 px-2 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/25 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Stop
              </button>
            }
          >
            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {stops.map((stop, idx) => (
                <div
                  key={stop.id}
                  className="rounded-lg border border-zinc-800/90 bg-zinc-950/60 p-2.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-zinc-400">
                      Stop #{idx + 1}
                    </span>
                    {stops.length > 2 && (
                      <button
                        type="button"
                        onClick={() => {
                          setStops((prev) => prev.filter((s) => s.id !== stop.id));
                          setActivePreset('');
                        }}
                        className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                        title="Remove stop"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <ColorControl
                    label="Color"
                    color={stop.color}
                    onColorChange={(c) => {
                      setStops((prev) =>
                        prev.map((s) => (s.id === stop.id ? { ...s, color: c } : s)),
                      );
                      setActivePreset('');
                    }}
                    opacity={stop.opacity}
                    onOpacityChange={(o) => {
                      setStops((prev) =>
                        prev.map((s) => (s.id === stop.id ? { ...s, opacity: o } : s)),
                      );
                      setActivePreset('');
                    }}
                  />
                  <SliderControl
                    label="Position"
                    value={stop.position}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(p) => {
                      setStops((prev) =>
                        prev.map((s) => (s.id === stop.id ? { ...s, position: p } : s)),
                      );
                      setActivePreset('');
                    }}
                  />
                </div>
              ))}
            </div>
          </SectionCard>
        ) : (
          <SectionCard
            title={`Mesh Nodes (${meshNodes.length})`}
            rightSlot={
              <button
                type="button"
                onClick={addMeshNode}
                className="inline-flex items-center gap-1 rounded-md bg-indigo-500/15 border border-indigo-500/35 px-2 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/25 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Node
              </button>
            }
          >
            <ColorControl
              label="Base Canvas"
              color={meshBase}
              onColorChange={(c) => {
                setMeshBase(c);
                setActivePreset('');
              }}
            />
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 pt-1">
              {meshNodes.map((node, idx) => (
                <div
                  key={node.id}
                  className="rounded-lg border border-zinc-800/90 bg-zinc-950/60 p-2.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-zinc-400">
                      Node #{idx + 1} ({node.x}%, {node.y}%)
                    </span>
                    {meshNodes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setMeshNodes((prev) => prev.filter((n) => n.id !== node.id));
                          setActivePreset('');
                        }}
                        className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                        title="Remove node"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <ColorControl
                    label="Color"
                    color={node.color}
                    onColorChange={(c) => {
                      setMeshNodes((prev) =>
                        prev.map((n) => (n.id === node.id ? { ...n, color: c } : n)),
                      );
                      setActivePreset('');
                    }}
                    opacity={node.opacity}
                    onOpacityChange={(o) => {
                      setMeshNodes((prev) =>
                        prev.map((n) => (n.id === node.id ? { ...n, opacity: o } : n)),
                      );
                      setActivePreset('');
                    }}
                  />
                  <SliderControl
                    label="Spread"
                    value={node.size}
                    min={20}
                    max={100}
                    unit="%"
                    onChange={(sz) => {
                      setMeshNodes((prev) =>
                        prev.map((n) => (n.id === node.id ? { ...n, size: sz } : n)),
                      );
                      setActivePreset('');
                    }}
                  />
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>

      {/* Preview & Output Column */}
      <div className="xl:col-span-7 space-y-5">
        <PreviewCanvas
          surface={surface}
          onSurfaceChange={setSurface}
          title={
            mode === 'mesh'
              ? 'Mesh Canvas (Drag pins directly)'
              : 'Gradient Canvas'
          }
          toolbarRight={
            <div className="flex items-center gap-1.5">
              {mode === 'mesh' && (
                <button
                  type="button"
                  onClick={() => setShowMeshPins((v) => !v)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium border cursor-pointer transition-colors ${
                    showMeshPins
                      ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-200'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}
                >
                  {showMeshPins ? 'Hide Pins' : 'Show Pins'}
                </button>
              )}
              <button
                type="button"
                onClick={() => applyPreset(activePreset || 'aurora')}
                className="inline-flex items-center gap-1 rounded-md bg-zinc-950 border border-zinc-800 px-2 py-1 text-[11px] text-zinc-300 hover:border-zinc-700 cursor-pointer"
                title="Reset"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
          }
        >
          <div
            ref={previewBoxRef}
            className="relative w-full max-w-xl h-72 sm:h-80 rounded-2xl border border-white/15 shadow-2xl overflow-hidden select-none"
            style={{
              backgroundColor: mode === 'mesh' ? meshBase : undefined,
              backgroundImage: gradientCssValue,
            }}
          >
            {mode === 'mesh' &&
              showMeshPins &&
              meshNodes.map((node, idx) => (
                <button
                  key={node.id}
                  type="button"
                  onPointerDown={(e) => handleDragMeshNode(node.id, e)}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-[10px] font-bold text-white cursor-grab active:cursor-grabbing transition-transform hover:scale-110"
                  title={`Drag Node #${idx + 1}`}
                >
                  <span
                    className="w-full h-full rounded-full flex items-center justify-center"
                    style={{ backgroundColor: node.color }}
                  >
                    {idx + 1}
                  </span>
                </button>
              ))}
          </div>
        </PreviewCanvas>

        <CodeOutputPanel output={codeOutput} />
      </div>
    </div>
  );
};
