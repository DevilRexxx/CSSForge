export type GeneratorId =
  | 'gradient'
  | 'shadow'
  | 'glass'
  | 'layout'
  | 'motion'
  | 'clip'
  | 'clamp'
  | 'filters';

export type PreviewSurface = 'dark' | 'light' | 'grid';

export interface CodeOutput {
  css: string;
  tailwind: string;
}

export interface GeneratorMeta {
  id: GeneratorId;
  name: string;
  shortName: string;
  description: string;
  badge: string;
}

export const GENERATORS: GeneratorMeta[] = [
  {
    id: 'gradient',
    name: 'Mesh & Gradient Studio',
    shortName: 'Gradients',
    description: 'Multi-stop Linear, Radial, Conic, and interactive Mesh gradients.',
    badge: 'Color',
  },
  {
    id: 'shadow',
    name: 'Box-Shadow & Glow Architect',
    shortName: 'Shadows',
    description: 'Layered elevations, colored glows, and inset surface depth.',
    badge: 'Depth',
  },
  {
    id: 'glass',
    name: 'Glassmorphism & Frosted Lab',
    shortName: 'Glass Lab',
    description: 'Backdrop blur, saturation, specular borders, and noise grain.',
    badge: 'Surface',
  },
  {
    id: 'layout',
    name: 'Grid & Flexbox Playground',
    shortName: 'Grid / Flex',
    description: 'Interactive cell spanning, track sizing, and flex alignment.',
    badge: 'Layout',
  },
  {
    id: 'motion',
    name: 'Keyframes & Cubic-Bezier',
    shortName: 'Motion',
    description: 'Draggable bezier curve editor with live @keyframes choreography.',
    badge: 'Timing',
  },
  {
    id: 'clip',
    name: 'Clip-Path & Blob Shaper',
    shortName: 'Clip-Path',
    description: 'Interactive polygons, geometric cuts, and 8-point organic blobs.',
    badge: 'Shape',
  },
  {
    id: 'clamp',
    name: 'Fluid Clamp() & Type Scale',
    shortName: 'Fluid Clamp',
    description: 'Viewport-responsive clamp() calculator with live scale specimen.',
    badge: 'Type',
  },
  {
    id: 'filters',
    name: 'Filters & Gradient Text FX',
    shortName: 'Filters & FX',
    description: 'CSS filter pipeline with holographic & neon background-clip text.',
    badge: 'Effects',
  },
];
