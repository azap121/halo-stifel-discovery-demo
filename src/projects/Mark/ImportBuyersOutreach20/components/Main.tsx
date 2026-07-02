/**
 * Main — Import buyers: Outreach 2.0.
 *
 * Composes the buyer-tracker UI (forked from Joe/BuyerTrackerOutreach into
 * `./BuyerTracker.tsx`) with Mark's four import flows. The tracker owns the
 * table/kanban/buyer-panel UX; this file owns the cross-flow concerns —
 * current flow, dedup projection, mapping memo, and toast queue.
 *
 * The page-level "Add buyers" button inside BuyerTracker is a single CTA
 * that opens a dropdown menu of the four flows + "Review AI suggested
 * buyers". Picking a flow bubbles a `FlowKey` here via `onPickFlow`, which
 * sets `flow` and renders the corresponding dialog / drawer below.
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import { HaloSnackbar } from '~/theme/halo/components';
import {
  ALL_BUYERS,
  type Buyer,
  type ExistingBuyerRef,
  type ImportBuyer,
  type ImportSource,
  makeBuyer,
  normalizeDomain,
} from '../data';
import BuyerTracker, { type FlowKey } from './BuyerTracker';
import CrmImport from './CrmImport';
import ExcelImport from './ExcelImport';
import ManualAdd from './ManualAdd';
import UrlSearch from './UrlSearch';

export interface ToastInfo {
  id: number;
  message: string;
  severity?: 'success' | 'info' | 'warning';
}

/** Map a flow's `FlowKey` to the source label stamped onto the buyer. */
const FLOW_SOURCE: Record<FlowKey, ImportSource> = {
  excel: 'Excel',
  url: 'URL',
  crm: 'CRM',
  manual: 'Manual',
};

/** Domain projected from a tracker buyer's website ("https://acme.example" →
 *  "acme.example"). Used to build the existingBuyers list the flows dedup on. */
function urlFromWebsite(website: string): string {
  return normalizeDomain(website);
}

export default function Main({
  onAttentionCountChange,
  openBuyerSignal,
}: {
  onAttentionCountChange?: (count: number) => void;
  openBuyerSignal?: { buyerId: string; ts: number } | null;
} = {}) {
  const [buyers, setBuyers] = useState<Buyer[]>(ALL_BUYERS);

  const [flow, setFlow] = useState<FlowKey | null>(null);

  // Toast queue. Only most-recent toast renders.
  const [toast, setToast] = useState<ToastInfo | null>(null);
  const toastIdRef = useRef(0);

  // Persisted across flows in this session — Excel import surfaces a
  // "Mapping remembered from last import" banner when this is set.
  const [savedMapping, setSavedMapping] = useState<Record<string, string> | null>(null);

  const pushToast = useCallback(
    (message: string, severity: ToastInfo['severity'] = 'success') => {
      toastIdRef.current += 1;
      setToast({ id: toastIdRef.current, message, severity });
    },
    [],
  );
  const closeToast = useCallback(() => setToast(null), []);

  // ── Dedup projection ─────────────────────────────────────────────────────
  // Flows only need name + url to detect duplicates. The tracker's rich
  // `website` is normalized down to a domain here so the dedup logic matches
  // whatever shape arrived from the import.
  const existingBuyers = useMemo<ExistingBuyerRef[]>(
    () => buyers.map((b) => ({ name: b.name, url: urlFromWebsite(b.website) })),
    [buyers],
  );
  const existingDomains = useMemo(
    () => new Set(existingBuyers.map((b) => b.url).filter(Boolean)),
    [existingBuyers],
  );

  // ── Add buyers handler ───────────────────────────────────────────────────
  // Flows hand back ImportBuyer[]; widen each into the rich tracker shape
  // via makeBuyer() before prepending to state. `isNew: true` on the widened
  // record drives the tracker's existing new-buyer affordances.
  const addBuyers = useCallback((incoming: ImportBuyer[], flowKey: FlowKey) => {
    if (incoming.length === 0) return;
    const source = FLOW_SOURCE[flowKey];
    const widened = incoming.map((b) => makeBuyer({ ...b, source }));
    setBuyers((cur) => [...widened, ...cur]);
  }, []);

  // ── Open / close orchestration ───────────────────────────────────────────
  const pickFlow = useCallback((next: FlowKey) => {
    setFlow(next);
  }, []);
  const closeFlow = useCallback(() => setFlow(null), []);

  return (
    <>
      <BuyerTracker
        buyers={buyers}
        onBuyersChange={setBuyers}
        onPickFlow={pickFlow}
        openBuyerSignal={openBuyerSignal}
        onAttentionCountChange={onAttentionCountChange}
      />

      {/* ── Flows ──────────────────────────────────────────────────────── */}
      <ExcelImport
        open={flow === 'excel'}
        onClose={closeFlow}
        onAddBuyers={(b) => addBuyers(b, 'excel')}
        existingDomains={existingDomains}
        existingBuyers={existingBuyers}
        savedMapping={savedMapping}
        onSaveMapping={setSavedMapping}
        onToast={pushToast}
      />
      <UrlSearch
        open={flow === 'url'}
        onClose={closeFlow}
        onAddBuyers={(b) => addBuyers(b, 'url')}
        existingDomains={existingDomains}
        existingBuyers={existingBuyers}
        onToast={pushToast}
      />
      <CrmImport
        open={flow === 'crm'}
        onClose={closeFlow}
        onAddBuyers={(b) => addBuyers(b, 'crm')}
        existingDomains={existingDomains}
        existingBuyers={existingBuyers}
        onToast={pushToast}
      />
      <ManualAdd
        open={flow === 'manual'}
        onClose={closeFlow}
        onAddBuyers={(b) => addBuyers(b, 'manual')}
        existingBuyers={existingBuyers}
        onToast={pushToast}
      />

      {/* ── Toast ──────────────────────────────────────────────────────── */}
      <HaloSnackbar
        open={!!toast}
        onClose={closeToast}
        message={toast?.message ?? ''}
        key={toast?.id}
        autoHideDuration={4000}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  );
}
