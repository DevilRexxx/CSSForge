import React from 'react';

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}

export const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}) => {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-zinc-300">{label}</span>
        <span className="font-mono text-[11px] text-indigo-300 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        className="forge-slider w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
};

interface ColorControlProps {
  label: string;
  color: string;
  onColorChange: (color: string) => void;
  opacity?: number;
  onOpacityChange?: (opacity: number) => void;
}

export const ColorControl: React.FC<ColorControlProps> = ({
  label,
  color,
  onColorChange,
  opacity,
  onOpacityChange,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-300">{label}</span>
        <div className="flex items-center gap-1.5">
          <label className="relative flex items-center cursor-pointer">
            <input
              type="color"
              value={color.length === 7 ? color : '#6366f1'}
              onChange={(e) => onColorChange(e.target.value)}
              className="sr-only"
            />
            <span
              className="w-6 h-6 rounded-md border border-zinc-700 shadow-inner block"
              style={{ backgroundColor: color }}
            />
          </label>
          <input
            type="text"
            value={color}
            onChange={(e) => onColorChange(e.target.value)}
            className="w-20 bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-xs font-mono text-zinc-200 focus:outline-none focus:border-indigo-500"
            aria-label={`${label} hex`}
          />
        </div>
      </div>
      {typeof opacity === 'number' && onOpacityChange && (
        <SliderControl
          label="Opacity"
          value={opacity}
          min={0}
          max={100}
          unit="%"
          onChange={onOpacityChange}
        />
      )}
    </div>
  );
};

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
}: SegmentedControlProps<T>) {
  return (
    <div className="inline-flex w-full rounded-lg bg-zinc-900/90 p-1 border border-zinc-800/90">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-md font-medium transition-all cursor-pointer ${
              size === 'sm' ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
            } ${
              active
                ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-white/10'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface ToggleControlProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const ToggleControl: React.FC<ToggleControlProps> = ({
  label,
  description,
  checked,
  onChange,
}) => {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-3 py-1 text-left cursor-pointer group"
    >
      <div>
        <div className="text-xs font-medium text-zinc-200 group-hover:text-white transition-colors">
          {label}
        </div>
        {description && (
          <div className="text-[11px] text-zinc-500">{description}</div>
        )}
      </div>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-indigo-500' : 'bg-zinc-800 border border-zinc-700'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4.5' : 'translate-x-0.5'
          }`}
        />
      </span>
    </button>
  );
};

interface PresetItem<T extends string = string> {
  id: T;
  label: string;
  swatch?: string;
}

interface PresetStripProps<T extends string = string> {
  presets: PresetItem<T>[];
  activeId?: T;
  onSelect: (id: T) => void;
}

export function PresetStrip<T extends string = string>({
  presets,
  activeId,
  onSelect,
}: PresetStripProps<T>) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {presets.map((preset) => {
        const active = activeId === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelect(preset.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer border ${
              active
                ? 'bg-indigo-500/15 border-indigo-500/50 text-indigo-200 shadow-sm'
                : 'bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/80'
            }`}
          >
            {preset.swatch && (
              <span
                className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                style={{ background: preset.swatch }}
              />
            )}
            <span>{preset.label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface SectionCardProps {
  title: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  rightSlot,
  children,
}) => {
  return (
    <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          {title}
        </h3>
        {rightSlot}
      </div>
      {children}
    </div>
  );
};
