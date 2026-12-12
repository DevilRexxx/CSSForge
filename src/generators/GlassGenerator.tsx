import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { CodeOutput, PreviewSurface } from '../types/studio';
import { hexToRgba } from '../utils/color';
import { PreviewCanvas } from '../components/PreviewCanvas';
import { CodeOutputPanel } from '../components/CodeOutputPanel';
import {
  ColorControl,
  PresetStrip,
  SectionCard,
  SegmentedControl,
  SliderControl,
  ToggleControl,
} from '../components/Controls';

type SceneKind = 'orbs' | 'mesh' | 'cyber' | 'sunset';

interface GlassPreset {
  id: string;
  label: string;
  blur: number;
  saturate: number;
  tintColor: string;
  tintOpacity: number;
  borderColor: string;
  borderOpacity: number;
  radius: number;
  specular: boolean;
  specularOpacity: number;
  noise: boolean;
  noiseOpacity: number;
}

const PRESETS: GlassPreset[] = [
  {
    id: 'frosted',
    label: 'Frosted Crystal',
    blur: 18,
    saturate: 165,
    tintColor: '#ffffff',
    tintOpacity: 14,
    borderColor: '#ffffff',
    borderOpacity: 28,
    radius: 24,
    specular: true,
    specularOpacity: 35,
    noise: true,
    noiseOpacity: 5,
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    blur: 22,
    saturate: 140,
    tintColor: '#09090b',
    tintOpacity: 48,
    borderColor: '#ffffff',
    borderOpacity: 16,
    radius: 20,
    specular: true,
    specularOpacity: 18,
    noise: true,
    noiseOpacity: 6,
  },
  {
    id: 'aurora',
    label: 'Aurora Ice',
    blur: 14,
    saturate: 185,
    tintColor: '#38bdf8',
    tintOpacity: 16,
    borderColor: '#bae6fd',
    borderOpacity: 36,
    radius: 26,
    specular: true,
    specularOpacity: 40,
    noise: false,
    noiseOpacity: 4,
  },
  {
    id: 'vapor',
    label: 'Neon Vapor',
    blur: 20,
    saturate: 200,
    tintColor: '#a855f7',
    tintOpacity: 18,
    borderColor: '#f0abfc',
    borderOpacity: 40,
    radius: 22,
    specular: true,
    specularOpacity: 42,
    noise: true,
    noiseOpacity: 7,
  },
];

const NOISE_SVG_DATA_URL = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

export const GlassGenerator: React.FC = () => {
  const [surface, setSurface] = useState<PreviewSurface>('dark');
  const [activePreset, setActivePreset] = useState<string>('frosted');
  const [scene, setScene] = useState<SceneKind>('orbs');

  const [blur, setBlur] = useState<number>(18);
  const [saturate, setSaturate] = useState<number>(165);
  const [tintColor, setTintColor] = useState<string>('#ffffff');
  const [tintOpacity, setTintOpacity] = useState<number>(14);
  const [borderColor, setBorderColor] = useState<string>('#ffffff');
  const [borderOpacity, setBorderOpacity] = useState<number>(28);
  const [radius, setRadius] = useState<number>(24);
  const [specular, setSpecular] = useState<boolean>(true);
  const [specularOpacity, setSpecularOpacity] = useState<number>(35);
  const [noise, setNoise] = useState<boolean>(true);
  const [noiseOpacity, setNoiseOpacity] = useState<number>(5);

  const applyPreset = (id: string) => {
    const p = PRESETS.find((item) => item.id === id);
    if (!p) return;
    setActivePreset(id);
    setBlur(p.blur);
    setSaturate(p.saturate);
    setTintColor(p.tintColor);
    setTintOpacity(p.tintOpacity);
    setBorderColor(p.borderColor);
    setBorderOpacity(p.borderOpacity);
    setRadius(p.radius);
    setSpecular(p.specular);
    setSpecularOpacity(p.specularOpacity);
    setNoise(p.noise);
    setNoiseOpacity(p.noiseOpacity);
  };

  const bgRgba = hexToRgba(tintColor, tintOpacity);
  const borderRgba = hexToRgba(borderColor, borderOpacity);
  const specularRgba = `rgba(255, 255, 255, ${Number((specularOpacity / 100).toFixed(2))})`;
  const backdropStr = `blur(${blur}px) saturate(${saturate}%)`;

  const boxShadowStr = specular
    ? `inset 0 1px 0 0 ${specularRgba}, 0 20px 45px -12px rgba(0, 0, 0, 0.45)`
    : `0 20px 45px -12px rgba(0, 0, 0, 0.45)`;

  const codeOutput: CodeOutput = useMemo(() => {
    const noiseBlock = noise
      ? `\n\n.glass-surface::after {\n  content: "";\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  pointer-events: none;\n  opacity: ${Number((noiseOpacity / 100).toFixed(2))};\n  background-image: ${NOISE_SVG_DATA_URL};\n}`
      : '';

    const css = `.glass-surface {\n  position: relative;\n  background: ${bgRgba};\n  backdrop-filter: ${backdropStr};\n  -webkit-backdrop-filter: ${backdropStr};\n  border-radius: ${radius}px;\n  border: 1px solid ${borderRgba};\n  box-shadow: ${boxShadowStr};\n}${noiseBlock}`;

    const twClasses = [
      'relative',
      `rounded-[${radius}px]`,
      `bg-[${bgRgba.replace(/\s+/g, '')}]`,
      `backdrop-blur-[${blur}px]`,
      `backdrop-saturate-[${saturate}%]`,
      `border`,
      `border-[${borderRgba.replace(/\s+/g, '')}]`,
      specular
        ? `shadow-[inset_0_1px_0_0_${specularRgba.replace(/\s+/g, '')},0_20px_45px_-12px_rgba(0,0,0,0.45)]`
        : 'shadow-[0_20px_45px_-12px_rgba(0,0,0,0.45)]',
    ].join(' ');

    const tailwind = `<!-- Tailwind v4 utility classes -->\n<div class="${twClasses}">\n  <!-- Glass content -->\n</div>\n\n/* Or reusable Tailwind v4 @utility */\n@utility glass-forge {\n  background: ${bgRgba};\n  backdrop-filter: ${backdropStr};\n  -webkit-backdrop-filter: ${backdropStr};\n  border: 1px solid ${borderRgba};\n  border-radius: ${radius}px;\n}`;

    return { css, tailwind };
  }, [
    bgRgba,
    backdropStr,
    radius,
    borderRgba,
    boxShadowStr,
    noise,
    noiseOpacity,
    blur,
    saturate,
    specular,
    specularRgba,
  ]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Controls */}
      <div className="xl:col-span-5 space-y-4">
        <SectionCard title="Glass Presets">
          <PresetStrip
            presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))}
            activeId={activePreset}
            onSelect={applyPreset}
          />
        </SectionCard>

        <SectionCard title="Backdrop Optics">
          <SliderControl
            label="Backdrop Blur"
            value={blur}
            min={0}
            max={48}
            unit="px"
            onChange={(v) => {
              setBlur(v);
              setActivePreset('');
            }}
          />
          <SliderControl
            label="Saturation"
            value={saturate}
            min={100}
            max={250}
            unit="%"
            onChange={(v) => {
              setSaturate(v);
              setActivePreset('');
            }}
          />
          <SliderControl
            label="Corner Radius"
            value={radius}
            min={0}
            max={48}
            unit="px"
            onChange={(v) => {
              setRadius(v);
              setActivePreset('');
            }}
          />
        </SectionCard>

        <SectionCard title="Tint & Hairline Border">
          <ColorControl
            label="Surface Tint"
            color={tintColor}
            onColorChange={(c) => {
              setTintColor(c);
              setActivePreset('');
            }}
            opacity={tintOpacity}
            onOpacityChange={(o) => {
              setTintOpacity(o);
              setActivePreset('');
            }}
          />
          <div className="pt-2 border-t border-zinc-800/70">
            <ColorControl
              label="Border Stroke"
              color={borderColor}
              onColorChange={(c) => {
                setBorderColor(c);
                setActivePreset('');
              }}
              opacity={borderOpacity}
              onOpacityChange={(o) => {
                setBorderOpacity(o);
                setActivePreset('');
              }}
            />
          </div>
        </SectionCard>

        <SectionCard title="Micro-Details">
          <ToggleControl
            label="Inner Specular Highlight"
            description="Top-edge glass rim reflection"
            checked={specular}
            onChange={(v) => {
              setSpecular(v);
              setActivePreset('');
            }}
          />
          {specular && (
            <SliderControl
              label="Highlight Intensity"
              value={specularOpacity}
              min={5}
              max={80}
              unit="%"
              onChange={(v) => {
                setSpecularOpacity(v);
                setActivePreset('');
              }}
            />
          )}

          <div className="pt-2 border-t border-zinc-800/70 space-y-2">
            <ToggleControl
              label="Subtle Noise Grain"
              description="SVG fractalNoise tactile frosted overlay"
              checked={noise}
              onChange={(v) => {
                setNoise(v);
                setActivePreset('');
              }}
            />
            {noise && (
              <SliderControl
                label="Noise Opacity"
                value={noiseOpacity}
                min={1}
                max={20}
                unit="%"
                onChange={(v) => {
                  setNoiseOpacity(v);
                  setActivePreset('');
                }}
              />
            )}
          </div>
        </SectionCard>
      </div>

      {/* Preview + Output */}
      <div className="xl:col-span-7 space-y-5">
        <PreviewCanvas
          surface={surface}
          onSurfaceChange={setSurface}
          title="Backdrop Scene & Glass Card"
          toolbarRight={
            <div className="w-44 sm:w-52">
              <SegmentedControl
                size="sm"
                value={scene}
                onChange={setScene}
                options={[
                  { value: 'orbs', label: 'Orbs' },
                  { value: 'mesh', label: 'Mesh' },
                  { value: 'cyber', label: 'Rings' },
                  { value: 'sunset', label: 'Wave' },
                ]}
              />
            </div>
          }
        >
          {/* Live Background Scene */}
          <div className="relative w-full max-w-xl h-80 rounded-2xl overflow-hidden flex items-center justify-center p-6 border border-white/10">
            {scene === 'orbs' && (
              <div className="absolute inset-0 bg-zinc-950">
                <div className="absolute -top-10 -left-10 w-56 h-56 rounded-full bg-indigo-500/75 blur-2xl" />
                <div className="absolute top-12 right-8 w-44 h-44 rounded-full bg-fuchsia-500/70 blur-xl" />
                <div className="absolute -bottom-12 left-1/3 w-64 h-64 rounded-full bg-cyan-400/65 blur-2xl" />
                <div className="absolute top-6 left-1/2 w-24 h-24 rounded-full bg-amber-400/80" />
              </div>
            )}
            {scene === 'mesh' && (
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: '#070b19',
                  backgroundImage:
                    'radial-gradient(at 15% 20%, #10b981 0px, transparent 55%), radial-gradient(at 85% 20%, #6366f1 0px, transparent 55%), radial-gradient(at 70% 85%, #ec4899 0px, transparent 55%)',
                }}
              />
            )}
            {scene === 'cyber' && (
              <div className="absolute inset-0 bg-[#090418] flex items-center justify-center">
                <div className="w-72 h-72 rounded-full border-[18px] border-cyan-400/70 shadow-[0_0_50px_rgba(34,211,238,0.6)]" />
                <div className="absolute w-44 h-44 rounded-full border-[14px] border-fuchsia-500/80" />
                <div className="absolute inset-x-0 top-1/2 h-1 bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-indigo-500" />
              </div>
            )}
            {scene === 'sunset' && (
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(135deg, #f97316 0%, #ec4899 48%, #4f46e5 100%)',
                }}
              >
                <div className="absolute bottom-6 right-10 w-36 h-36 rounded-full bg-yellow-300/80 blur-md" />
              </div>
            )}

            {/* Frosted Glass Card */}
            <div
              className="relative z-10 w-full max-w-sm p-6 text-white overflow-hidden"
              style={{
                background: bgRgba,
                backdropFilter: backdropStr,
                WebkitBackdropFilter: backdropStr,
                borderRadius: `${radius}px`,
                border: `1px solid ${borderRgba}`,
                boxShadow: boxShadowStr,
              }}
            >
              {noise && (
                <div
                  className="pointer-events-none absolute inset-0 rounded-[inherit]"
                  style={{
                    opacity: noiseOpacity / 100,
                    backgroundImage: NOISE_SVG_DATA_URL,
                  }}
                />
              )}
              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium border border-white/20">
                    <Sparkles className="w-3 h-3" />
                    Frosted Surface
                  </div>
                  <span className="font-mono text-[11px] opacity-80">
                    {blur}px blur
                  </span>
                </div>
                <div>
                  <h4 className="text-xl font-bold tracking-tight">
                    CSSForge Glass
                  </h4>
                  <p className="text-xs text-white/80 mt-1 leading-relaxed">
                    Optical backdrop refraction with hairline border and micro
                    noise grain.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs">
                  <span className="font-mono opacity-75">
                    sat({saturate}%)
                  </span>
                  <span className="rounded-lg bg-white/20 px-3 py-1 font-medium">
                    Inspect
                  </span>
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
