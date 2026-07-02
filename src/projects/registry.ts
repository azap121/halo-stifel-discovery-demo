import { lazy } from 'react';
import type { PrototypeEntry } from './types';

export const registry: PrototypeEntry[] = [
  {
    slug: 'paza-william-blair-qa-search',
    type: 'project',
    discipline: 'product',
    designer: 'Paza',
    title: 'William Blair Q&A / Search',
    description:
      'Discovery prototype for Robbin Momoh: AI-assisted buyer Q&A triage, agentic search, skills, templates, and right-panel evidence review.',
    updatedAt: '2026-07-02',
    chromeless: true,
    audience: ['daniel'],
    component: lazy(() => import('./Paza/WilliamBlairQaSearch')),
  },
];
