import React, { useMemo, useState } from 'react';
import type { CodeOutput, PreviewSurface } from '../types/studio';
import { formatCssArbitrary, hexToRgba } from '../utils/color';
import { PreviewCanvas } from '../components/PreviewCanvas';
import { CodeOutputPanel } from '../components/CodeOutputPanel';
import {
  ColorControl,
  PresetStrip,
  SectionCard,
  SliderControl,
  ToggleControl,
} from '../components/Controls';

interface FilterPreset {
  id: string;
  label: string;
  blur: number;
  brightness: number;
  contrast: number;
  hueRotate: number;
  saturate: number;
  grayscale: number;
  sepia: number;
  dropX: number;
  dropY: number;
  dropBlur: number;
  dropColor: string;
  dropOpacity: number;
  textAngle: number;
  textColors: [string, string, string];
  shimmer: boolean;
  textGlow: number;
}

const PRESETS: FilterPreset[] = [
  {
    id: 'holographic',
    label: 'Holographic',
    blur: 0,
    brightness: 108,
    contrast: 112,
    hueRotate: 0,
    saturate: 145,
    grayscale: 0,
    sepia: 0,
    dropX: 0,
    dropY: 14,
    dropBlur: 24,
    dropColor: '#818cf8',
    dropOpacity: 50,
    textAngle: 120,
    textColors: ['#38bdf8', '#c084fc', '#f472b6'],
    shimmer: true,
    textGlow: 14,
  },
  {
    id: 'cyber',
    label: 'Cyber Neon',
    blur: 0,
    brightness: 115,
    contrast: 125,
    hueRotate: 15,
    saturate: 180,
    grayscale: 0,
    sepia: 0,
    dropX: 0,
    dropY: 0,
    dropBlur: 22,
    dropColor: '#22d3ee',
    dropOpacity: 75,
    textAngle: 90,
    textColors: ['#22d3ee', '#818cf8', '#f43f5e'],
    shimmer: true,
    textGlow: 20,
  },
  {
    id: 'vhs',
    label: 'VHS Retro',
    blur: 0.5,
    brightness: 98,
    contrast: 130,
    hueRotate: 320,
    saturate: 135,
    grayscale: 0,
    sepia: 18,
    dropX: 4,
    dropY: 4,
    dropBlur: 0,
    dropColor: '#ec4899',
    dropOpacity: 85,
    textAngle: 135,
    textColors: ['#fde047', '#fb7185', '#a855f7'],
    shimmer: false,
    textGlow: 8,
  },
  {
    id: 'chrome',
    label: 'Acid Chrome',
    blur: 0,
    brightness: 112,
    contrast: 135,
    hueRotate: 85,
    saturate: 165,
    grayscale: 0,
    sepia: 0,
    dropX: 0,
    dropY: 10,
    dropBlur: 18,
    dropColor: '#10b981',
    dropOpacity: 55,
    textAngle: 110,
    textColors: ['#a7f3d0', '#34d399', '#38bdf8'],
    shimmer: true,
    textGlow: 12,
  },
  {
    id: 'noir',
    label: 'Warm Noir',
    blur: 0,
    brightness: 95,
    contrast: 140,
    hueRotate: 0,
    saturate: 65,
    grayscale: 85,
    sepia: 25,
    dropX: 0,
    dropY: 16,
    dropBlur: 28,
    dropColor: '#000000',
    dropOpacity: 80,
    textAngle: 90,
    textColors: ['#ffffff', '#a1a1aa', '#52525b'],
    shimmer: false,
    textGlow: 4,
  },
];

export const FiltersGenerator: React.FC = () => {
  const [surface, setSurface] = useState<PreviewSurface>('dark');
  const [activePreset, setActivePreset] = useState<string>('holographic');

  const [blur, setBlur] = useState<number>(0);
  const [brightness, setBrightness] = useState<number>(108);
  const [contrast, setContrast] = useState<number>(112);
  const [hueRotate, setHueRotate] = useState<number>(0);
  const [saturate, setSaturate] = useState<number>(145);
  const [grayscale, setGrayscale] = useState<number>(0);
  const [sepia, setSepia] = useState<number>(0);

  const [dropX, setDropX] = useState<number>(0);
  const [dropY, setDropY] = useState<number>(14);
  const [dropBlur, setDropBlur] = useState<number>(24);
  const [dropColor, setDropColor] = useState<string>('#818cf8');
  const [dropOpacity, setDropOpacity] = useState<number>(50);

  const [headline, setHeadline] = useState<string>('CSSFORGE FX');
  const [textAngle, setTextAngle] = useState<number>(120);
  const [textColors, setTextColors] = useState<[string, string, string]>([
    '#38bdf8',
    '#c084fc',
    '#f472b6',
  ]);
  const [shimmer, setShimmer] = useState<boolean>(true);
  const [textGlow, setTextGlow] = useState<number>(14);

  const applyPreset = (id: string) => {
    const p = PRESETS.find((item) => item.id === id);
    if (!p) return;
    setActivePreset(id);
    setBlur(p.blur);
    setBrightness(p.brightness);
    setContrast(p.contrast);
    setHueRotate(p.hueRotate);
    setSaturate(p.saturate);
    setGrayscale(p.grayscale);
    setSepia(p.sepia);
    setDropX(p.dropX);
    setDropY(p.dropY);
    setDropBlur(p.dropBlur);
    setDropColor(p.dropColor);
    setDropOpacity(p.dropOpacity);
    setTextAngle(p.textAngle);
    setTextColors([...p.textColors]);
    setShimmer(p.shimmer);
    setTextGlow(p.textGlow);
  };

  const dropRgba = hexToRgba(dropColor, dropOpacity);

  const filterValue = useMemo(() => {
    const parts: string[] = [];
    if (blur > 0) parts.push(`blur(${blur}px)`);
    if (brightness !== 100) parts.push(`brightness(${brightness}%)`);
    if (contrast !== 100) parts.push(`contrast(${contrast}%)`);
    if (hueRotate !== 0) parts.push(`hue-rotate(${hueRotate}deg)`);
    if (saturate !== 100) parts.push(`saturate(${saturate}%)`);
    if (grayscale > 0) parts.push(`grayscale(${grayscale}%)`);
    if (sepia > 0) parts.push(`sepia(${sepia}%)`);
    if (dropOpacity > 0 && (dropX !== 0 || dropY !== 0 || dropBlur > 0)) {
      parts.push(`drop-shadow(${dropX}px ${dropY}px ${dropBlur}px ${dropRgba})`);
    }
    return parts.length > 0 ? parts.join(' ') : 'none';
  }, [
    blur,
    brightness,
    contrast,
    hueRotate,
    saturate,
    grayscale,
    sepia,
    dropX,
    dropY,
    dropBlur,
    dropOpacity,
    dropRgba,
  ]);

  const textGradientValue = useMemo(() => {
    return `linear-gradient(${textAngle}deg, ${textColors[0]} 0%, ${textColors[1]} 50%, ${textColors[2]} 100%)`;
  }, [textAngle, textColors]);

  const textGlowFilter =
    textGlow > 0
      ? `drop-shadow(0 0 ${textGlow}px ${hexToRgba(textColors[1], 65)})`
      : 'none';

  const codeOutput: CodeOutput = useMemo(() => {
    const shimmerCss = shimmer
      ? `\n  background-size: 200% auto;\n  animation: forge-shimmer 4s ease infinite;`
      : '';
    const shimmerKeyframes = shimmer
      ? `\n\n@keyframes forge-shimmer {\n  0%, 100% { background-position: 0% 50%; }\n  50% { background-position: 100% 50%; }\n}`
      : '';

    const css = `.forge-filtered {\n  filter: ${filterValue};\n}\n\n.forge-gradient-text {\n  background-image: ${textGradientValue};\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n  -webkit-text-fill-color: transparent;${
      textGlow > 0 ? `\n  filter: ${textGlowFilter};` : ''
    }${shimmerCss}\n}${shimmerKeyframes}`;

    const twFilterClasses: string[] = [];
    if (blur > 0) twFilterClasses.push(`blur-[${blur}px]`);
    if (brightness !== 100) twFilterClasses.push(`brightness-[${brightness}%]`);
    if (contrast !== 100) twFilterClasses.push(`contrast-[${contrast}%]`);
    if (hueRotate !== 0) twFilterClasses.push(`hue-rotate-[${hueRotate}deg]`);
    if (saturate !== 100) twFilterClasses.push(`saturate-[${saturate}%]`);
    if (grayscale > 0) twFilterClasses.push(`grayscale-[${grayscale}%]`);
    if (sepia > 0) twFilterClasses.push(`sepia-[${sepia}%]`);
    if (dropOpacity > 0 && (dropX !== 0 || dropY !== 0 || dropBlur > 0)) {
      twFilterClasses.push(
        `drop-shadow-[${dropX}px_${dropY}px_${dropBlur}px_${dropRgba.replace(
          /\s+/g,
          '',
        )}]`,
      );
    }

    const twTextClasses = [
      `bg-[${formatCssArbitrary(textGradientValue)}]`,
      'bg-clip-text',
      'text-transparent',
      textGlow > 0
        ? `drop-shadow-[0_0_${textGlow}px_${hexToRgba(textColors[1], 65).replace(
            /\s+/g,
            '',
          )}]`
        : '',
    ]
      .filter(Boolean)
      .join(' ');

    const tailwind = `<!-- Filtered media / card -->\n<div class="${
      twFilterClasses.join(' ') || 'filter-none'
    }">...</div>\n\n<!-- Holographic / Neon Gradient Text -->\n<h1 class="${twTextClasses} font-extrabold">\n  ${headline}\n</h1>`;

    return { css, tailwind };
  }, [
    filterValue,
    textGradientValue,
    textGlow,
    textGlowFilter,
    shimmer,
    blur,
    brightness,
    contrast,
    hueRotate,
    saturate,
    grayscale,
    sepia,
    dropOpacity,
    dropX,
    dropY,
    dropBlur,
    dropRgba,
    textColors,
    headline,
  ]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Controls */}
      <div className="xl:col-span-5 space-y-4">
        <SectionCard title="Effect Presets">
          <PresetStrip
            presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))}
            activeId={activePreset}
            onSelect={applyPreset}
          />
        </SectionCard>

        <SectionCard title="CSS Filter Pipeline">
          <div className="grid grid-cols-2 gap-3">
            <SliderControl
              label="Blur"
              value={blur}
              min={0}
              max={16}
              step={0.5}
              unit="px"
              onChange={(v) => {
                setBlur(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Brightness"
              value={brightness}
              min={40}
              max={180}
              unit="%"
              onChange={(v) => {
                setBrightness(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Contrast"
              value={contrast}
              min={50}
              max={200}
              unit="%"
              onChange={(v) => {
                setContrast(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Saturate"
              value={saturate}
              min={0}
              max={250}
              unit="%"
              onChange={(v) => {
                setSaturate(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Hue Rotate"
              value={hueRotate}
              min={0}
              max={360}
              unit="deg"
              onChange={(v) => {
                setHueRotate(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Grayscale"
              value={grayscale}
              min={0}
              max={100}
              unit="%"
              onChange={(v) => {
                setGrayscale(v);
                setActivePreset('');
              }}
            />
          </div>
          <SliderControl
            label="Sepia"
            value={sepia}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => {
              setSepia(v);
              setActivePreset('');
            }}
          />
        </SectionCard>

        <SectionCard title="Filter Drop-Shadow">
          <div className="grid grid-cols-3 gap-2.5">
            <SliderControl
              label="X"
              value={dropX}
              min={-30}
              max={30}
              unit="px"
              onChange={(v) => {
                setDropX(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Y"
              value={dropY}
              min={-30}
              max={30}
              unit="px"
              onChange={(v) => {
                setDropY(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Blur"
              value={dropBlur}
              min={0}
              max={48}
              unit="px"
              onChange={(v) => {
                setDropBlur(v);
                setActivePreset('');
              }}
            />
          </div>
          <ColorControl
            label="Drop Color"
            color={dropColor}
            onColorChange={(c) => {
              setDropColor(c);
              setActivePreset('');
            }}
            opacity={dropOpacity}
            onOpacityChange={(o) => {
              setDropOpacity(o);
              setActivePreset('');
            }}
          />
        </SectionCard>

        <SectionCard title="Neon / Holographic Gradient Text">
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-300 block">
              Headline Text
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <SliderControl
              label="Angle"
              value={textAngle}
              min={0}
              max={360}
              unit="deg"
              onChange={(v) => {
                setTextAngle(v);
                setActivePreset('');
              }}
            />
            <SliderControl
              label="Neon Glow"
              value={textGlow}
              min={0}
              max={36}
              unit="px"
              onChange={(v) => {
                setTextGlow(v);
                setActivePreset('');
              }}
            />
          </div>
          <div className="space-y-2">
            {textColors.map((col, idx) => (
              <ColorControl
                key={idx}
                label={`Stop ${idx + 1}`}
                color={col}
                onColorChange={(c) => {
                  setTextColors((prev) => {
                    const next: [string, string, string] = [...prev];
                    next[idx] = c;
                    return next;
                  });
                  setActivePreset('');
                }}
              />
            ))}
          </div>
          <ToggleControl
            label="Holographic Shimmer"
            description="Animate gradient background-position"
            checked={shimmer}
            onChange={(v) => {
              setShimmer(v);
              setActivePreset('');
            }}
          />
        </SectionCard>
      </div>

      {/* Preview + Output */}
      <div className="xl:col-span-7 space-y-5">
        <PreviewCanvas
          surface={surface}
          onSurfaceChange={setSurface}
          title="Filter & Gradient Text Stage"
        >
          <div className="w-full max-w-xl flex flex-col items-center gap-7">
            {/* Gradient Text Specimen */}
            <div className="text-center px-3">
              <div
                className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight select-none"
                style={{
                  backgroundImage: textGradientValue,
                  backgroundSize: shimmer ? '200% auto' : '100% auto',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  WebkitTextFillColor: 'transparent',
                  filter: textGlowFilter,
                  animation: shimmer
                    ? 'forge-shimmer 4s ease infinite'
                    : undefined,
                }}
              >
                {headline || 'CSSFORGE FX'}
              </div>
              <p className="text-xs opacity-65 mt-1 font-mono">
                background-clip: text + drop-shadow
              </p>
            </div>

            {/* Filtered Vector Artwork Badge / Card */}
            <div
              className="w-full max-w-sm rounded-2xl p-5 border border-white/15 bg-gradient-to-br from-indigo-950 via-zinc-900 to-fuchsia-950 text-white"
              style={{ filter: filterValue }}
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-rose-500 shrink-0 shadow-lg flex items-center justify-center">
                  <svg viewBox="0 0 32 32" className="w-9 h-9 text-white fill-current">
                    <path d="M16 3l3.6 7.4L28 11.6l-6 5.8 1.4 8.2L16 21.7l-7.4 3.9 1.4-8.2-6-5.8 8.4-1.2L16 3z" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-bold">Filtered Subject</div>
                  <div className="text-xs text-zinc-300 mt-0.5 leading-snug">
                    Live CSS <code className="text-cyan-300">filter</code> chain
                    with hue, contrast, saturation &amp; drop-shadow.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </PreviewCanvas>

        <CodeOutputPanel output={codeOutput} />
      </div>
    </div>
  );
};
