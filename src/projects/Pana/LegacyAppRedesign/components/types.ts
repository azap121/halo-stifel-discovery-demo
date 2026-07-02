import type { ReactNode } from 'react';

export interface AppState {
  id: string;
  label: string;
  /** Short sentence shown below the step label in the controller. Falls back to app tagline. */
  hint?: string;
  /** When undefined, the state renders as a placeholder ("not yet designed"). */
  render?: () => ReactNode;
}

export interface AppDef {
  id: string;
  name: string;
  /** Lookup key into ~/assets/app-logos appLogos map. Null falls back to initial avatar. */
  logoKey: string | null;
  /** One-line tagline shown under the app name in pickers. */
  tagline: string;
  states: AppState[];
}
