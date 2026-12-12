import React, { useMemo, useRef, useState } from 'react';
import { Shuffle } from 'lucide-react';
import type { CodeOutput, PreviewSurface } from '../types/studio';
import { clampNum, formatCssArbitrary, roundTo } from '../utils/color';
import { PreviewCanvas } from '../components/PreviewCanvas';
import { CodeOutputPanel } from '../components/CodeOutputPanel';
import {
  PresetStrip,
  SectionCard,
  SliderControl,
  ToggleControl,
} from '../components/Controls';

type ClipKind = 'polygon' | 'circle' | 'ellipse' | 'blob';

interface Point {
  x: number;
  y: number;
}

interface ClipPreset {
  id: string;
  label: string;
  kind: ClipKind;
  points?: Point[];
  circleRadius?: number;
  ellipseRx?: number;
  ellipseRy?: number;
  centerX?: number;
  centerY?: number;
  blobRadii?: number[];
}

const PRESETS: ClipPreset[] = [
  {
    id: 'star',
    label: 'Star',
    kind: 'polygon',
    points: [
      { x: 50, y: 4 },
      { x: 63, y: 35 },
      { x: 96, y: 38 },
      { x: 70, y: 60 },
      { x: 79, y: 94 },
      { x: 50, y: 76 },
      { x: 21, y: 94 },
      { x: 30, y: 60 },
      { x: 4, y: 38 },
      { x: 37, y: 35 },
    ],
  },
  {
    id: 'hexagon',
    label: 'Hexagon',
    kind: 'polygon',
    points: [
      { x: 50, y: 4 },
      { x: 92, y: 27 },
      { x: 92, y: 73 },
      { x: 50, y: 96 },
      { x: 8, y: 73 },
      { x: 8, y: 27 },
    ],
  },
  {
    id: 'ribbon',
    label: 'Ribbon',
    kind: 'polygon',
    points: [
      { x: 6, y: 18 },
      { x: 94, y: 18 },
      { x: 82, y: 50 },
      { x: 94, y: 82 },
      { x: 6, y: 82 },
      { x: 18, y: 50 },
    ],
  },
  {
    id: 'chevron',
    label: 'Chevron',
    kind: 'polygon',
    points: [
      { x: 12, y: 14 },
      { x: 66, y: 14 },
      { x: 92, y: 50 },
      { x: 66, y: 86 },
      { x: 12, y: 86 },
      { x: 38, y: 50 },
    ],
  },
  {
    id: 'diagonal',
    label: 'Diagonal',
    kind: 'polygon',
    points: [
      { x: 0, y: 14 },
      { x: 100, y: 0 },
      { x: 100, y: 86 },
      { x: 0, y: 100 },
    ],
  },
  {
    id: 'circle',
    label: 'Circle',
    kind: 'circle',
    circleRadius: 44,
    centerX: 50,
    centerY: 50,
  },
  {
    id: 'ellipse',
    label: 'Ellipse',
    kind: 'ellipse',
    ellipseRx: 46,
    ellipseRy: 32,
    centerX: 50,
    centerY: 50,
  },
  {
    id: 'blob',
    label: '8-Pt Blob',
    kind: 'blob',
    blobRadii: [42, 34, 46, 38, 44, 33, 45, 37],
  },
];

function computeBlobPolygonPoints(radii: number[], subdivisions = 4): Point[] {
  const n = radii.length;
  const controlPts: Point[] = radii.map((r, i) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    return {
      x: 50 + Math.cos(angle) * r,
      y: 50 + Math.sin(angle) * r,
    };
  });

  // Closed Catmull-Rom spline interpolation for smooth organic perimeter
  const result: Point[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = controlPts[(i - 1 + n) % n];
    const p1 = controlPts[i];
    const p2 = controlPts[(i + 1) % n];
    const p3 = controlPts[(i + 2) % n];

    for (let s = 0; s < subdivisions; s++) {
      const t = s / subdivisions;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      result.push({
        x: roundTo(clampNum(x, 0, 100), 1),
        y: roundTo(clampNum(y, 0, 100), 1),
      });
    }
  }
  return result;
}

export const ClipPathGenerator: React.FC = () => {
  const [surface, setSurface] = useState<PreviewSurface>('grid');
  const [activePreset, setActivePreset] = useState<string>('blob');
  const [kind, setKind] = useState<ClipKind>('blob');
  const [points, setPoints] = useState<Point[]>(PRESETS[0].points ?? []);
  const [circleRadius, setCircleRadius] = useState<number>(44);
  const [ellipseRx, setEllipseRx] = useState<number>(46);
  const [ellipseRy, setEllipseRy] = useState<number>(32);
  const [centerX, setCenterX] = useState<number>(50);
  const [centerY, setCenterY] = useState<number>(50);
  const [blobRadii, setBlobRadii] = useState<number[]>([
    42, 34, 46, 38, 44, 33, 45, 37,
  ]);
  const [showHandles, setShowHandles] = useState<boolean>(true);
  const [selectedVertex, setSelectedVertex] = useState<number>(0);

  const stageRef = useRef<HTMLDivElement>(null);

  const applyPreset = (id: string) => {
    const p = PRESETS.find((item) => item.id === id);
    if (!p) return;
    setActivePreset(id);
    setKind(p.kind);
    if (p.points) setPoints(p.points.map((pt) => ({ ...pt })));
    if (p.circleRadius !== undefined) setCircleRadius(p.circleRadius);
    if (p.ellipseRx !== undefined) setEllipseRx(p.ellipseRx);
    if (p.ellipseRy !== undefined) setEllipseRy(p.ellipseRy);
    if (p.centerX !== undefined) setCenterX(p.centerX);
    if (p.centerY !== undefined) setCenterY(p.centerY);
    if (p.blobRadii) setBlobRadii([...p.blobRadii]);
    setSelectedVertex(0);
  };

  const randomizeBlob = () => {
    setKind('blob');
    setActivePreset('blob');
    setBlobRadii(
      Array.from({ length: 8 }, () => Math.round(26 + Math.random() * 22)),
    );
  };

  const clipPathValue = useMemo(() => {
    if (kind === 'circle') {
      return `circle(${circleRadius}% at ${centerX}% ${centerY}%)`;
    }
    if (kind === 'ellipse') {
      return `ellipse(${ellipseRx}% ${ellipseRy}% at ${centerX}% ${centerY}%)`;
    }
    if (kind === 'blob') {
      const smoothed = computeBlobPolygonPoints(blobRadii, 4);
      return `polygon(${smoothed.map((pt) => `${pt.x}% ${pt.y}%`).join(', ')})`;
    }
    return `polygon(${points.map((pt) => `${pt.x}% ${pt.y}%`).join(', ')})`;
  }, [kind, circleRadius, ellipseRx, ellipseRy, centerX, centerY, blobRadii, points]);

  const codeOutput: CodeOutput = useMemo(() => {
    const css = `.forge-clipped {\n  clip-path: ${clipPathValue};\n}`;
    const tailwind = `<!-- Tailwind v4 arbitrary clip-path -->\n<div class="[clip-path:${formatCssArbitrary(
      clipPathValue,
    )}]"></div>\n\n/* Or reusable Tailwind v4 @utility */\n@utility clip-forge {\n  clip-path: ${clipPathValue};\n}`;
    return { css, tailwind };
  }, [clipPathValue]);

  const handleDragPolygonPoint = (
    idx: number,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => {
    e.preventDefault();
    setSelectedVertex(idx);
    const stage = stageRef.current;
    if (!stage) return;

    const updateFromClient = (clientX: number, clientY: number) => {
      const rect = stage.getBoundingClientRect();
      const x = clampNum(Math.round(((clientX - rect.left) / rect.width) * 100), 0, 100);
      const y = clampNum(Math.round(((clientY - rect.top) / rect.height) * 100), 0, 100);
      setPoints((prev) => prev.map((pt, i) => (i === idx ? { x, y } : pt)));
      setActivePreset('');
    };

    const onMove = (ev: PointerEvent) => updateFromClient(ev.clientX, ev.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleDragBlobPoint = (
    idx: number,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => {
    e.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    const updateFromClient = (clientX: number, clientY: number) => {
      const rect = stage.getBoundingClientRect();
      const px = ((clientX - rect.left) / rect.width) * 100;
      const py = ((clientY - rect.top) / rect.height) * 100;
      const dist = Math.round(Math.hypot(px - 50, py - 50));
      setBlobRadii((prev) =>
        prev.map((r, i) => (i === idx ? clampNum(dist, 16, 50) : r)),
      );
    };

    const onMove = (ev: PointerEvent) => updateFromClient(ev.clientX, ev.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const blobControlCoords: Point[] = useMemo(() => {
    return blobRadii.map((r, i) => {
      const angle = (i / blobRadii.length) * Math.PI * 2 - Math.PI / 2;
      return {
        x: roundTo(50 + Math.cos(angle) * r, 1),
        y: roundTo(50 + Math.sin(angle) * r, 1),
      };
    });
  }, [blobRadii]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Controls */}
      <div className="xl:col-span-5 space-y-4">
        <SectionCard title="Shape Presets">
          <PresetStrip
            presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))}
            activeId={activePreset}
            onSelect={applyPreset}
          />
        </SectionCard>

        {kind === 'blob' && (
          <SectionCard
            title="8-Point Organic Blob Morpher"
            rightSlot={
              <button
                type="button"
                onClick={randomizeBlob}
                className="inline-flex items-center gap-1 rounded-md bg-indigo-500/15 border border-indigo-500/35 px-2 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/25 cursor-pointer"
              >
                <Shuffle className="w-3 h-3" /> Randomize
              </button>
            }
          >
            <div className="grid grid-cols-2 gap-3">
              {blobRadii.map((r, idx) => (
                <SliderControl
                  key={idx}
                  label={`Vertex ${idx + 1}`}
                  value={r}
                  min={16}
                  max={50}
                  unit="%"
                  onChange={(v) =>
                    setBlobRadii((prev) =>
                      prev.map((val, i) => (i === idx ? v : val)),
                    )
                  }
                />
              ))}
            </div>
          </SectionCard>
        )}

        {kind === 'polygon' && (
          <SectionCard title={`Polygon Vertex #${selectedVertex + 1} (of ${points.length})`}>
            {points[selectedVertex] && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {points.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedVertex(idx)}
                      className={`px-2 py-1 rounded-md text-[11px] font-mono border cursor-pointer ${
                        selectedVertex === idx
                          ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      V{idx + 1}
                    </button>
                  ))}
                </div>
                <SliderControl
                  label="Vertex X"
                  value={points[selectedVertex].x}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(x) => {
                    setPoints((prev) =>
                      prev.map((pt, i) =>
                        i === selectedVertex ? { ...pt, x } : pt,
                      ),
                    );
                    setActivePreset('');
                  }}
                />
                <SliderControl
                  label="Vertex Y"
                  value={points[selectedVertex].y}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(y) => {
                    setPoints((prev) =>
                      prev.map((pt, i) =>
                        i === selectedVertex ? { ...pt, y } : pt,
                      ),
                    );
                    setActivePreset('');
                  }}
                />
              </div>
            )}
          </SectionCard>
        )}

        {(kind === 'circle' || kind === 'ellipse') && (
          <SectionCard
            title={kind === 'circle' ? 'Circle Geometry' : 'Ellipse Geometry'}
          >
            {kind === 'circle' ? (
              <SliderControl
                label="Radius"
                value={circleRadius}
                min={5}
                max={70}
                unit="%"
                onChange={(v) => {
                  setCircleRadius(v);
                  setActivePreset('');
                }}
              />
            ) : (
              <>
                <SliderControl
                  label="Radius X"
                  value={ellipseRx}
                  min={5}
                  max={70}
                  unit="%"
                  onChange={(v) => {
                    setEllipseRx(v);
                    setActivePreset('');
                  }}
                />
                <SliderControl
                  label="Radius Y"
                  value={ellipseRy}
                  min={5}
                  max={70}
                  unit="%"
                  onChange={(v) => {
                    setEllipseRy(v);
                    setActivePreset('');
                  }}
                />
              </>
            )}
            <SliderControl
              label="Center X"
              value={centerX}
              min={0}
              max={100}
              unit="%"
              onChange={(v) => {
                setCenterX(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Center Y"
              value={centerY}
              min={0}
              max={100}
              unit="%"
              onChange={(v) => {
                setCenterY(v);
                setActivePreset('');
              }}
            />
          </SectionCard>
        )}

        <SectionCard title="Canvas Options">
          <ToggleControl
            label="Show Interactive Vertex Handles"
            description="Drag control pins directly on the preview"
            checked={showHandles}
            onChange={setShowHandles}
          />
        </SectionCard>
      </div>

      {/* Preview + Output */}
      <div className="xl:col-span-7 space-y-5">
        <PreviewCanvas
          surface={surface}
          onSurfaceChange={setSurface}
          title="Clip-Path Mask Stage"
        >
          <div
            ref={stageRef}
            className="relative w-64 h-64 sm:w-72 sm:h-72 select-none"
          >
            {/* Ghost bounding guide */}
            <div className="absolute inset-0 rounded-xl border border-dashed border-zinc-500/35 pointer-events-none" />

            {/* Masked Element */}
            <div
              className="w-full h-full shadow-2xl transition-all duration-100"
              style={{
                clipPath: clipPathValue,
                background:
                  'linear-gradient(135deg, #6366f1 0%, #a855f7 45%, #06b6d4 100%)',
              }}
            >
              <div
                className="w-full h-full opacity-30"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 30% 30%, #ffffff 0%, transparent 45%), repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0 10px, transparent 10px 20px)',
                }}
              />
            </div>

            {/* Draggable Polygon Handles */}
            {showHandles &&
              kind === 'polygon' &&
              points.map((pt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onPointerDown={(e) => handleDragPolygonPoint(idx, e)}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 text-[9px] font-bold flex items-center justify-center cursor-grab active:cursor-grabbing shadow-md transition-transform hover:scale-115 ${
                    selectedVertex === idx
                      ? 'bg-cyan-400 border-zinc-950 text-zinc-950 z-20'
                      : 'bg-zinc-900 border-white text-white z-10'
                  }`}
                  title={`Drag Vertex ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              ))}

            {/* Draggable Blob Handles */}
            {showHandles &&
              kind === 'blob' &&
              blobControlCoords.map((pt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onPointerDown={(e) => handleDragBlobPoint(idx, e)}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-fuchsia-400 border-2 border-zinc-950 text-zinc-950 text-[9px] font-bold flex items-center justify-center cursor-grab active:cursor-grabbing shadow-md hover:scale-115 z-10"
                  title={`Drag Blob Handle ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              ))}
          </div>
        </PreviewCanvas>

        <CodeOutputPanel output={codeOutput} />
      </div>
    </div>
  );
};
