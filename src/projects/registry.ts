import { lazy } from 'react';
import type { PrototypeEntry } from './types';

export const registry: PrototypeEntry[] = [
  {
    slug: 'paza-stifel-deal-assistant',
    type: 'project',
    discipline: 'product',
    designer: 'Paza',
    title: 'Stifel Deal Assistant — Tom & Jaime',
    description:
      'Discovery scaffold for Tom Koula (Associate) & Jaime Bergaz (Analyst): agentic Q&A triage with approval-gated plans, seat switcher, and right-panel evidence canvas. Content placeholder pending Quartet telemetry.',
    updatedAt: '2026-07-16',
    chromeless: true,
    audience: ['daniel'],
    component: lazy(() => import('./Paza/StifelDealAssistant')),
  },
];
