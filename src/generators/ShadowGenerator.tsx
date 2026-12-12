import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';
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

interface ShadowLayer {
  id: string;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
  enabled: boolean;
}

interface ShadowPreset {
  id: string;
  label: string;
  cardBg: string;
  cardRadius: number;
  recommendedSurface?: PreviewSurface;
  layers: Omit<ShadowLayer, 'id'>[];
}

const PRESETS: ShadowPreset[] = [
  {
    id: 'subtle',
    label: 'Subtle',
    cardBg: '#18181b',
    cardRadius: 16,
    layers: [
      { x: 0, y: 1, blur: 2, spread: 0, color: '#000000', opacity: 35, inset: false, enabled: true },
      { x: 0, y: 4, blur: 12, spread: -2, color: '#000000', opacity: 25, inset: false, enabled: true },
    ],
  },
  {
    id: 'card',
    label: 'Card',
    cardBg: '#18181b',
    cardRadius: 20,
    layers: [
      { x: 0, y: 1, blur: 0, spread: 1, color: '#ffffff', opacity: 8, inset: true, enabled: true },
      { x: 0, y: 10, blur: 25, spread: -5, color: '#000000', opacity: 50, inset: false, enabled: true },
      { x: 0, y: 24, blur: 48, spread: -12, color: '#6366f1', opacity: 22, inset: false, enabled: true },
    ],
  },
  {
    id: 'floating',
    label: 'Floating',
    cardBg: '#ffffff',
    cardRadius: 24,
    recommendedSurface: 'light',
    layers: [
      { x: 0, y: 2, blur: 4, spread: 0, color: '#0f172a', opacity: 6, inset: false, enabled: true },
      { x: 0, y: 12, blur: 24, spread: -4, color: '#0f172a', opacity: 12, inset: false, enabled: true },
      { x: 0, y: 32, blur: 64, spread: -12, color: '#4f46e5', opacity: 22, inset: false, enabled: true },
    ],
  },
  {
    id: 'brutal',
    label: 'Brutal',
    cardBg: '#facc15',
    cardRadius: 8,
    recommendedSurface: 'light',
    layers: [
      { x: 6, y: 6, blur: 0, spread: 0, color: '#09090b', opacity: 100, inset: false, enabled: true },
      { x: 12, y: 12, blur: 0, spread: 0, color: '#6366f1', opacity: 100, inset: false, enabled: true },
    ],
  },
  {
    id: 'neon',
    label: 'Neon Glow',
    cardBg: '#09090b',
    cardRadius: 20,
    recommendedSurface: 'dark',
    layers: [
      { x: 0, y: 0, blur: 12, spread: 0, color: '#22d3ee', opacity: 55, inset: false, enabled: true },
      { x: 0, y: 0, blur: 40, spread: -4, color: '#a855f7', opacity: 65, inset: false, enabled: true },
      { x: 0, y: 0, blur: 16, spread: 1, color: '#22d3ee', opacity: 30, inset: true, enabled: true },
    ],
  },
];

let shadowUid = 1;
const nextShadowId = () => `sh-${shadowUid++}`;

export const ShadowGenerator: React.FC = () => {
  const [surface, setSurface] = useState<PreviewSurface>('dark');
  const [activePreset, setActivePreset] = useState<string>('card');
  const [cardBg, setCardBg] = useState<string>('#18181b');
  const [cardRadius, setCardRadius] = useState<number>(20);
  const [layers, setLayers] = useState<ShadowLayer[]>(() =>
    PRESETS[1].layers.map((l) => ({ ...l, id: nextShadowId() })),
  );
  const [selectedId, setSelectedId] = useState<string>(() => '');

  const activeLayer =
    layers.find((l) => l.id === selectedId) ?? layers[0] ?? null;

  const applyPreset = (id: string) => {
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    const nextLayers = preset.layers.map((l) => ({ ...l, id: nextShadowId() }));
    setActivePreset(id);
    setCardBg(preset.cardBg);
    setCardRadius(preset.cardRadius);
    if (preset.recommendedSurface) {
      setSurface(preset.recommendedSurface);
    }
    setLayers(nextLayers);
    setSelectedId(nextLayers[0]?.id ?? '');
  };

  const updateLayer = (id: string, patch: Partial<ShadowLayer>) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    setActivePreset('');
  };

  const moveLayer = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= layers.length) return;
    setLayers((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setActivePreset('');
  };

  const addLayer = () => {
    const created: ShadowLayer = {
      id: nextShadowId(),
      x: 0,
      y: 16,
      blur: 32,
      spread: -4,
      color: '#6366f1',
      opacity: 35,
      inset: false,
      enabled: true,
    };
    setLayers((prev) => [...prev, created]);
    setSelectedId(created.id);
    setActivePreset('');
  };

  const shadowValue = useMemo(() => {
    const enabled = layers.filter((l) => l.enabled);
    if (enabled.length === 0) return 'none';
    return enabled
      .map((l) => {
        const prefix = l.inset ? 'inset ' : '';
        return `${prefix}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${hexToRgba(
          l.color,
          l.opacity,
        )}`;
      })
      .join(', ');
  }, [layers]);

  const codeOutput: CodeOutput = useMemo(() => {
    const enabled = layers.filter((l) => l.enabled);
    const formattedMultiline =
      enabled.length === 0
        ? 'none'
        : enabled
            .map((l) => {
              const prefix = l.inset ? 'inset ' : '';
              return `${prefix}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${hexToRgba(
                l.color,
                l.opacity,
              )}`;
            })
            .join(',\n    ');

    const css = `.forge-shadow {\n  background: ${cardBg};\n  border-radius: ${cardRadius}px;\n  box-shadow:\n    ${formattedMultiline};\n}`;

    const twArbitrary =
      shadowValue === 'none'
        ? 'shadow-none'
        : `shadow-[${formatCssArbitrary(shadowValue)}]`;
    const tailwind = `<!-- Utility classes -->\n<div class="bg-[${cardBg}] rounded-[${cardRadius}px] ${twArbitrary}"></div>\n\n/* Or in app.css (Tailwind v4 @theme) */\n@theme {\n  --shadow-forge: ${shadowValue};\n}\n/* Use: shadow-forge rounded-[${cardRadius}px] */`;

    return { css, tailwind };
  }, [layers, shadowValue, cardBg, cardRadius]);

  const isLightCard =
    cardBg.toLowerCase() === '#ffffff' || cardBg.toLowerCase() === '#facc15';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Controls */}
      <div className="xl:col-span-5 space-y-4">
        <SectionCard title="Elevation Presets">
          <PresetStrip
            presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))}
            activeId={activePreset}
            onSelect={applyPreset}
          />
        </SectionCard>

        <SectionCard
          title={`Shadow Layers (${layers.length})`}
          rightSlot={
            <button
              type="button"
              onClick={addLayer}
              className="inline-flex items-center gap-1 rounded-md bg-indigo-500/15 border border-indigo-500/35 px-2 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/25 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Layer
            </button>
          }
        >
          <div className="space-y-1.5 max-h-[200px] overflow-y-auto pr-1">
            {layers.map((layer, index) => {
              const isSelected = activeLayer?.id === layer.id;
              return (
                <div
                  key={layer.id}
                  onClick={() => setSelectedId(layer.id)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-indigo-500/12 border-indigo-500/45'
                      : 'bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded border border-white/20 shrink-0"
                      style={{ backgroundColor: hexToRgba(layer.color, layer.opacity) }}
                    />
                    <span className="text-xs font-mono text-zinc-200 truncate">
                      {layer.inset ? 'inset ' : ''}
                      {layer.x} {layer.y} {layer.blur} {layer.spread}
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => moveLayer(index, -1)}
                      disabled={index === 0}
                      className="p-1 text-zinc-400 hover:text-zinc-100 disabled:opacity-30 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLayer(index, 1)}
                      disabled={index === layers.length - 1}
                      className="p-1 text-zinc-400 hover:text-zinc-100 disabled:opacity-30 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(layer.id, { enabled: !layer.enabled })
                      }
                      className="p-1 text-zinc-400 hover:text-indigo-300 cursor-pointer"
                      title={layer.enabled ? 'Hide layer' : 'Show layer'}
                    >
                      {layer.enabled ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-zinc-600" />
                      )}
                    </button>
                    {layers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setLayers((prev) => prev.filter((l) => l.id !== layer.id));
                          setActivePreset('');
                        }}
                        className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                        title="Delete layer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {activeLayer && (
          <SectionCard title="Active Layer Properties">
            <div className="grid grid-cols-2 gap-3">
              <SliderControl
                label="Offset X"
                value={activeLayer.x}
                min={-60}
                max={60}
                unit="px"
                onChange={(v) => updateLayer(activeLayer.id, { x: v })}
              />
              <SliderControl
                label="Offset Y"
                value={activeLayer.y}
                min={-60}
                max={60}
                unit="px"
                onChange={(v) => updateLayer(activeLayer.id, { y: v })}
              />
              <SliderControl
                label="Blur"
                value={activeLayer.blur}
                min={0}
                max={120}
                unit="px"
                onChange={(v) => updateLayer(activeLayer.id, { blur: v })}
              />
              <SliderControl
                label="Spread"
                value={activeLayer.spread}
                min={-40}
                max={40}
                unit="px"
                onChange={(v) => updateLayer(activeLayer.id, { spread: v })}
              />
            </div>

            <ColorControl
              label="Shadow Color"
              color={activeLayer.color}
              onColorChange={(c) => updateLayer(activeLayer.id, { color: c })}
              opacity={activeLayer.opacity}
              onOpacityChange={(o) => updateLayer(activeLayer.id, { opacity: o })}
            />

            <ToggleControl
              label="Inset Shadow"
              description="Cast shadow inside the element border"
              checked={activeLayer.inset}
              onChange={(checked) => updateLayer(activeLayer.id, { inset: checked })}
            />
          </SectionCard>
        )}

        <SectionCard title="Preview Card Surface">
          <ColorControl
            label="Card Fill"
            color={cardBg}
            onColorChange={(c) => {
              setCardBg(c);
              setActivePreset('');
            }}
          />
          <SliderControl
            label="Border Radius"
            value={cardRadius}
            min={0}
            max={48}
            unit="px"
            onChange={(r) => {
              setCardRadius(r);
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
          title="Shadow Elevation Stage"
        >
          <div
            className="w-64 h-44 sm:w-72 sm:h-48 flex flex-col justify-between p-5 transition-all duration-150 border border-white/10"
            style={{
              backgroundColor: cardBg,
              borderRadius: `${cardRadius}px`,
              boxShadow: shadowValue,
              color: isLightCard ? '#09090b' : '#f4f4f5',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-60">
                Elevation
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400">
                {layers.filter((l) => l.enabled).length} layers
              </span>
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight">CSSForge Card</div>
              <div className="text-xs opacity-65 mt-0.5">
                Multi-layer shadow &amp; glow preview
              </div>
            </div>
          </div>
        </PreviewCanvas>

        <CodeOutputPanel output={codeOutput} />
      </div>
    </div>
  );
};
