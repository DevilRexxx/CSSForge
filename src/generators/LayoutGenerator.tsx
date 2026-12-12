import React, { useMemo, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CodeOutput, PreviewSurface } from '../types/studio';
import { PreviewCanvas } from '../components/PreviewCanvas';
import { CodeOutputPanel } from '../components/CodeOutputPanel';
import {
  PresetStrip,
  SectionCard,
  SegmentedControl,
  SliderControl,
} from '../components/Controls';

type LayoutMode = 'grid' | 'flex';
type GridAlign = 'stretch' | 'start' | 'center' | 'end';
type FlexDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse';
type FlexWrap = 'nowrap' | 'wrap' | 'wrap-reverse';
type FlexJustify =
  | 'flex-start'
  | 'center'
  | 'flex-end'
  | 'space-between'
  | 'space-around'
  | 'space-evenly';
type FlexAlign = 'stretch' | 'flex-start' | 'center' | 'flex-end';
type FlexAlignSelf = 'auto' | 'stretch' | 'flex-start' | 'center' | 'flex-end';

interface LayoutItem {
  id: string;
  label: string;
  colSpan: number;
  rowSpan: number;
  flexGrow: number;
  alignSelf: FlexAlignSelf;
}

interface LayoutPreset {
  id: string;
  label: string;
  mode: LayoutMode;
  cols: number;
  rows: number;
  gap: number;
  gridAlignItems: GridAlign;
  gridJustifyItems: GridAlign;
  flexDirection: FlexDirection;
  flexWrap: FlexWrap;
  justifyContent: FlexJustify;
  flexAlignItems: FlexAlign;
  items: Omit<LayoutItem, 'id'>[];
}

const PRESETS: LayoutPreset[] = [
  {
    id: 'bento',
    label: 'Bento Grid',
    mode: 'grid',
    cols: 4,
    rows: 3,
    gap: 12,
    gridAlignItems: 'stretch',
    gridJustifyItems: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    flexAlignItems: 'stretch',
    items: [
      { label: 'Hero', colSpan: 2, rowSpan: 2, flexGrow: 0, alignSelf: 'auto' },
      { label: 'Stats', colSpan: 2, rowSpan: 1, flexGrow: 0, alignSelf: 'auto' },
      { label: 'Feed', colSpan: 1, rowSpan: 1, flexGrow: 0, alignSelf: 'auto' },
      { label: 'Pulse', colSpan: 1, rowSpan: 1, flexGrow: 0, alignSelf: 'auto' },
      { label: 'Footer', colSpan: 4, rowSpan: 1, flexGrow: 0, alignSelf: 'auto' },
    ],
  },
  {
    id: 'holy-grail',
    label: 'Dashboard',
    mode: 'grid',
    cols: 3,
    rows: 3,
    gap: 14,
    gridAlignItems: 'stretch',
    gridJustifyItems: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    flexAlignItems: 'stretch',
    items: [
      { label: 'Topbar', colSpan: 3, rowSpan: 1, flexGrow: 0, alignSelf: 'auto' },
      { label: 'Sidebar', colSpan: 1, rowSpan: 2, flexGrow: 0, alignSelf: 'auto' },
      { label: 'Canvas', colSpan: 2, rowSpan: 2, flexGrow: 0, alignSelf: 'auto' },
    ],
  },
  {
    id: 'flex-grow',
    label: 'Flex Split',
    mode: 'flex',
    cols: 3,
    rows: 2,
    gap: 12,
    gridAlignItems: 'stretch',
    gridJustifyItems: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    flexAlignItems: 'center',
    items: [
      { label: 'Nav', colSpan: 1, rowSpan: 1, flexGrow: 0, alignSelf: 'auto' },
      { label: 'Main', colSpan: 1, rowSpan: 1, flexGrow: 2, alignSelf: 'stretch' },
      { label: 'Aside', colSpan: 1, rowSpan: 1, flexGrow: 1, alignSelf: 'auto' },
    ],
  },
  {
    id: 'flex-center',
    label: 'Centered Row',
    mode: 'flex',
    cols: 3,
    rows: 2,
    gap: 16,
    gridAlignItems: 'stretch',
    gridJustifyItems: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    flexAlignItems: 'center',
    items: [
      { label: 'Card 1', colSpan: 1, rowSpan: 1, flexGrow: 0, alignSelf: 'auto' },
      { label: 'Card 2', colSpan: 1, rowSpan: 1, flexGrow: 0, alignSelf: 'flex-start' },
      { label: 'Card 3', colSpan: 1, rowSpan: 1, flexGrow: 0, alignSelf: 'flex-end' },
      { label: 'Card 4', colSpan: 1, rowSpan: 1, flexGrow: 0, alignSelf: 'auto' },
    ],
  },
];

let layoutUid = 1;
const nextItemId = () => `li-${layoutUid++}`;

export const LayoutGenerator: React.FC = () => {
  const [surface, setSurface] = useState<PreviewSurface>('grid');
  const [activePreset, setActivePreset] = useState<string>('bento');
  const [mode, setMode] = useState<LayoutMode>('grid');
  const [cols, setCols] = useState<number>(4);
  const [rows, setRows] = useState<number>(3);
  const [gap, setGap] = useState<number>(12);
  const [gridAlignItems, setGridAlignItems] = useState<GridAlign>('stretch');
  const [gridJustifyItems, setGridJustifyItems] = useState<GridAlign>('stretch');

  const [flexDirection, setFlexDirection] = useState<FlexDirection>('row');
  const [flexWrap, setFlexWrap] = useState<FlexWrap>('wrap');
  const [justifyContent, setJustifyContent] =
    useState<FlexJustify>('space-between');
  const [flexAlignItems, setFlexAlignItems] = useState<FlexAlign>('center');

  const [items, setItems] = useState<LayoutItem[]>(() =>
    PRESETS[0].items.map((item) => ({ ...item, id: nextItemId() })),
  );
  const [selectedId, setSelectedId] = useState<string>('');

  const selectedItem =
    items.find((i) => i.id === selectedId) ?? items[0] ?? null;

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    const nextItems = p.items.map((item) => ({ ...item, id: nextItemId() }));
    setActivePreset(id);
    setMode(p.mode);
    setCols(p.cols);
    setRows(p.rows);
    setGap(p.gap);
    setGridAlignItems(p.gridAlignItems);
    setGridJustifyItems(p.gridJustifyItems);
    setFlexDirection(p.flexDirection);
    setFlexWrap(p.flexWrap);
    setJustifyContent(p.justifyContent);
    setFlexAlignItems(p.flexAlignItems);
    setItems(nextItems);
    setSelectedId(nextItems[0]?.id ?? '');
  };

  const updateItem = (id: string, patch: Partial<LayoutItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
    setActivePreset('');
  };

  const addItem = () => {
    const created: LayoutItem = {
      id: nextItemId(),
      label: `Item ${items.length + 1}`,
      colSpan: 1,
      rowSpan: 1,
      flexGrow: 0,
      alignSelf: 'auto',
    };
    setItems((prev) => [...prev, created]);
    setSelectedId(created.id);
    setActivePreset('');
  };

  const handleCellClick = (item: LayoutItem) => {
    setSelectedId(item.id);
    if (mode === 'grid') {
      // Cycle colSpan smoothly on click when already selected
      if (selectedItem?.id === item.id) {
        const nextCol = item.colSpan >= cols ? 1 : item.colSpan + 1;
        updateItem(item.id, { colSpan: nextCol });
      }
    }
  };

  const codeOutput: CodeOutput = useMemo(() => {
    if (mode === 'grid') {
      const containerCss = `.forge-grid {\n  display: grid;\n  grid-template-columns: repeat(${cols}, minmax(0, 1fr));\n  grid-template-rows: repeat(${rows}, minmax(64px, 1fr));\n  gap: ${gap}px;\n  align-items: ${gridAlignItems};\n  justify-items: ${gridJustifyItems};\n}`;
      const itemOverrides = items
        .map((it, idx) => {
          const rules: string[] = [];
          if (it.colSpan > 1) rules.push(`  grid-column: span ${Math.min(it.colSpan, cols)};`);
          if (it.rowSpan > 1) rules.push(`  grid-row: span ${Math.min(it.rowSpan, rows)};`);
          if (rules.length === 0) return '';
          return `\n.forge-grid-item-${idx + 1} {\n${rules.join('\n')}\n}`;
        })
        .filter(Boolean)
        .join('\n');

      const css = `${containerCss}${itemOverrides ? `\n${itemOverrides}` : ''}`;

      const alignMap: Record<GridAlign, string> = {
        stretch: 'items-stretch',
        start: 'items-start',
        center: 'items-center',
        end: 'items-end',
      };
      const justifyMap: Record<GridAlign, string> = {
        stretch: 'justify-items-stretch',
        start: 'justify-items-start',
        center: 'justify-items-center',
        end: 'justify-items-end',
      };

      const childrenHtml = items
        .map((it) => {
          const classes: string[] = [];
          const cs = Math.min(it.colSpan, cols);
          const rs = Math.min(it.rowSpan, rows);
          if (cs > 1) classes.push(`col-span-${cs}`);
          if (rs > 1) classes.push(`row-span-${rs}`);
          const cls = classes.length ? ` class="${classes.join(' ')}"` : '';
          return `  <div${cls}>${it.label}</div>`;
        })
        .join('\n');

      const tailwind = `<div class="grid grid-cols-${cols} grid-rows-${rows} gap-[${gap}px] ${alignMap[gridAlignItems]} ${justifyMap[gridJustifyItems]}">\n${childrenHtml}\n</div>`;
      return { css, tailwind };
    }

    const containerCss = `.forge-flex {\n  display: flex;\n  flex-direction: ${flexDirection};\n  flex-wrap: ${flexWrap};\n  justify-content: ${justifyContent};\n  align-items: ${flexAlignItems};\n  gap: ${gap}px;\n}`;
    const itemOverrides = items
      .map((it, idx) => {
        const rules: string[] = [];
        if (it.flexGrow > 0) rules.push(`  flex-grow: ${it.flexGrow};`);
        if (it.alignSelf !== 'auto') rules.push(`  align-self: ${it.alignSelf};`);
        if (rules.length === 0) return '';
        return `\n.forge-flex-item-${idx + 1} {\n${rules.join('\n')}\n}`;
      })
      .filter(Boolean)
      .join('\n');
    const css = `${containerCss}${itemOverrides ? `\n${itemOverrides}` : ''}`;

    const dirMap: Record<FlexDirection, string> = {
      row: 'flex-row',
      'row-reverse': 'flex-row-reverse',
      column: 'flex-col',
      'column-reverse': 'flex-col-reverse',
    };
    const wrapMap: Record<FlexWrap, string> = {
      nowrap: 'flex-nowrap',
      wrap: 'flex-wrap',
      'wrap-reverse': 'flex-wrap-reverse',
    };
    const justMap: Record<FlexJustify, string> = {
      'flex-start': 'justify-start',
      center: 'justify-center',
      'flex-end': 'justify-end',
      'space-between': 'justify-between',
      'space-around': 'justify-around',
      'space-evenly': 'justify-evenly',
    };
    const alignMap: Record<FlexAlign, string> = {
      stretch: 'items-stretch',
      'flex-start': 'items-start',
      center: 'items-center',
      'flex-end': 'items-end',
    };
    const selfMap: Record<FlexAlignSelf, string> = {
      auto: '',
      stretch: 'self-stretch',
      'flex-start': 'self-start',
      center: 'self-center',
      'flex-end': 'self-end',
    };

    const childrenHtml = items
      .map((it) => {
        const classes: string[] = [];
        if (it.flexGrow === 1) classes.push('grow');
        else if (it.flexGrow > 1) classes.push(`grow-[${it.flexGrow}]`);
        if (it.alignSelf !== 'auto') classes.push(selfMap[it.alignSelf]);
        const cls = classes.length ? ` class="${classes.join(' ')}"` : '';
        return `  <div${cls}>${it.label}</div>`;
      })
      .join('\n');

    const tailwind = `<div class="flex ${dirMap[flexDirection]} ${wrapMap[flexWrap]} ${justMap[justifyContent]} ${alignMap[flexAlignItems]} gap-[${gap}px]">\n${childrenHtml}\n</div>`;
    return { css, tailwind };
  }, [
    mode,
    cols,
    rows,
    gap,
    gridAlignItems,
    gridJustifyItems,
    flexDirection,
    flexWrap,
    justifyContent,
    flexAlignItems,
    items,
  ]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Controls */}
      <div className="xl:col-span-5 space-y-4">
        <SectionCard title="Layout Presets">
          <PresetStrip
            presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))}
            activeId={activePreset}
            onSelect={applyPreset}
          />
        </SectionCard>

        <SectionCard title="Engine Mode">
          <SegmentedControl
            value={mode}
            onChange={(m) => {
              setMode(m);
              setActivePreset('');
            }}
            options={[
              { value: 'grid', label: 'CSS Grid' },
              { value: 'flex', label: 'Flexbox' },
            ]}
          />

          {mode === 'grid' ? (
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <SliderControl
                  label="Columns"
                  value={cols}
                  min={1}
                  max={6}
                  onChange={(v) => {
                    setCols(v);
                    setActivePreset('');
                  }}
                />
                <SliderControl
                  label="Rows"
                  value={rows}
                  min={1}
                  max={5}
                  onChange={(v) => {
                    setRows(v);
                    setActivePreset('');
                  }}
                />
              </div>
              <SliderControl
                label="Gap"
                value={gap}
                min={0}
                max={36}
                unit="px"
                onChange={(v) => {
                  setGap(v);
                  setActivePreset('');
                }}
              />
              <div className="space-y-2">
                <span className="text-xs font-medium text-zinc-400">align-items</span>
                <SegmentedControl
                  size="sm"
                  value={gridAlignItems}
                  onChange={(v) => {
                    setGridAlignItems(v);
                    setActivePreset('');
                  }}
                  options={[
                    { value: 'stretch', label: 'stretch' },
                    { value: 'start', label: 'start' },
                    { value: 'center', label: 'center' },
                    { value: 'end', label: 'end' },
                  ]}
                />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-medium text-zinc-400">justify-items</span>
                <SegmentedControl
                  size="sm"
                  value={gridJustifyItems}
                  onChange={(v) => {
                    setGridJustifyItems(v);
                    setActivePreset('');
                  }}
                  options={[
                    { value: 'stretch', label: 'stretch' },
                    { value: 'start', label: 'start' },
                    { value: 'center', label: 'center' },
                    { value: 'end', label: 'end' },
                  ]}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-zinc-400">flex-direction</span>
                <SegmentedControl
                  size="sm"
                  value={flexDirection}
                  onChange={(v) => {
                    setFlexDirection(v);
                    setActivePreset('');
                  }}
                  options={[
                    { value: 'row', label: 'row' },
                    { value: 'row-reverse', label: 'row-rev' },
                    { value: 'column', label: 'col' },
                    { value: 'column-reverse', label: 'col-rev' },
                  ]}
                />
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-zinc-400">flex-wrap</span>
                <SegmentedControl
                  size="sm"
                  value={flexWrap}
                  onChange={(v) => {
                    setFlexWrap(v);
                    setActivePreset('');
                  }}
                  options={[
                    { value: 'nowrap', label: 'nowrap' },
                    { value: 'wrap', label: 'wrap' },
                    { value: 'wrap-reverse', label: 'wrap-rev' },
                  ]}
                />
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-zinc-400">justify-content</span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      'flex-start',
                      'center',
                      'flex-end',
                      'space-between',
                      'space-around',
                      'space-evenly',
                    ] as FlexJustify[]
                  ).map((j) => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => {
                        setJustifyContent(j);
                        setActivePreset('');
                      }}
                      className={`rounded-md px-2 py-1.5 text-[11px] font-medium border cursor-pointer transition-colors ${
                        justifyContent === j
                          ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {j.replace('flex-', '').replace('space-', '')}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-zinc-400">align-items</span>
                <SegmentedControl
                  size="sm"
                  value={flexAlignItems}
                  onChange={(v) => {
                    setFlexAlignItems(v);
                    setActivePreset('');
                  }}
                  options={[
                    { value: 'stretch', label: 'stretch' },
                    { value: 'flex-start', label: 'start' },
                    { value: 'center', label: 'center' },
                    { value: 'flex-end', label: 'end' },
                  ]}
                />
              </div>
              <SliderControl
                label="Gap"
                value={gap}
                min={0}
                max={36}
                unit="px"
                onChange={(v) => {
                  setGap(v);
                  setActivePreset('');
                }}
              />
            </div>
          )}
        </SectionCard>

        {selectedItem && (
          <SectionCard
            title={`Selected Item: ${selectedItem.label}`}
            rightSlot={
              items.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setItems((prev) => prev.filter((i) => i.id !== selectedItem.id));
                    setActivePreset('');
                  }}
                  className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                  title="Remove selected item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )
            }
          >
            {mode === 'grid' ? (
              <div className="grid grid-cols-2 gap-3">
                <SliderControl
                  label="Column Span"
                  value={Math.min(selectedItem.colSpan, cols)}
                  min={1}
                  max={cols}
                  onChange={(v) => updateItem(selectedItem.id, { colSpan: v })}
                />
                <SliderControl
                  label="Row Span"
                  value={Math.min(selectedItem.rowSpan, rows)}
                  min={1}
                  max={rows}
                  onChange={(v) => updateItem(selectedItem.id, { rowSpan: v })}
                />
              </div>
            ) : (
              <div className="space-y-3">
                <SliderControl
                  label="flex-grow"
                  value={selectedItem.flexGrow}
                  min={0}
                  max={4}
                  onChange={(v) => updateItem(selectedItem.id, { flexGrow: v })}
                />
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-zinc-400">align-self</span>
                  <SegmentedControl
                    size="sm"
                    value={selectedItem.alignSelf}
                    onChange={(v) => updateItem(selectedItem.id, { alignSelf: v })}
                    options={[
                      { value: 'auto', label: 'auto' },
                      { value: 'stretch', label: 'stretch' },
                      { value: 'flex-start', label: 'start' },
                      { value: 'center', label: 'center' },
                      { value: 'flex-end', label: 'end' },
                    ]}
                  />
                </div>
              </div>
            )}
          </SectionCard>
        )}
      </div>

      {/* Preview + Output */}
      <div className="xl:col-span-7 space-y-5">
        <PreviewCanvas
          surface={surface}
          onSurfaceChange={setSurface}
          title={
            mode === 'grid'
              ? 'Grid Stage (Click item to select / cycle col-span)'
              : 'Flexbox Stage (Click item to edit grow & align-self)'
          }
          toolbarRight={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 rounded-md bg-indigo-500/20 border border-indigo-500/40 px-2 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/30 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Item
              </button>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setItems((prev) => prev.slice(0, -1));
                    setActivePreset('');
                  }}
                  className="inline-flex items-center gap-1 rounded-md bg-zinc-950 border border-zinc-800 px-2 py-1 text-[11px] text-zinc-300 hover:border-zinc-700 cursor-pointer"
                  title="Remove last item"
                >
                  <Minus className="w-3 h-3" />
                </button>
              )}
            </div>
          }
        >
          <div
            className="w-full max-w-2xl min-h-[270px] rounded-2xl border border-dashed border-indigo-500/40 bg-indigo-500/[0.04] p-3"
            style={
              mode === 'grid'
                ? {
                    display: 'grid',
                    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${rows}, minmax(64px, 1fr))`,
                    gap: `${gap}px`,
                    alignItems: gridAlignItems,
                    justifyItems: gridJustifyItems,
                  }
                : {
                    display: 'flex',
                    flexDirection,
                    flexWrap,
                    justifyContent,
                    alignItems: flexAlignItems,
                    gap: `${gap}px`,
                  }
            }
          >
            {items.map((item, idx) => {
              const isSelected = selectedItem?.id === item.id;
              const cs = Math.min(item.colSpan, cols);
              const rs = Math.min(item.rowSpan, rows);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleCellClick(item)}
                  style={
                    mode === 'grid'
                      ? {
                          gridColumn: cs > 1 ? `span ${cs}` : undefined,
                          gridRow: rs > 1 ? `span ${rs}` : undefined,
                        }
                      : {
                          flexGrow: item.flexGrow,
                          alignSelf: item.alignSelf,
                          minWidth: '72px',
                          minHeight: '56px',
                        }
                  }
                  className={`rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer flex flex-col justify-between border ${
                    isSelected
                      ? 'bg-indigo-500/25 border-indigo-400 text-white shadow-[0_0_0_2px_rgba(129,140,248,0.28)]'
                      : 'bg-zinc-900/85 border-zinc-700/80 text-zinc-200 hover:border-indigo-400/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{item.label}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/35 text-indigo-200">
                      #{idx + 1}
                    </span>
                  </div>
                  <div className="mt-2 font-mono text-[10px] text-zinc-300/80">
                    {mode === 'grid'
                      ? `${cs}c × ${rs}r`
                      : `grow:${item.flexGrow} · ${item.alignSelf}`}
                  </div>
                </button>
              );
            })}
          </div>
        </PreviewCanvas>

        <CodeOutputPanel output={codeOutput} />
      </div>
    </div>
  );
};
