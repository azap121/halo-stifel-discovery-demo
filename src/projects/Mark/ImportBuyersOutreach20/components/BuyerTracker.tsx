/**
 * BuyerTracker — main page UI for the Import buyers: Outreach 2.0 prototype.
 *
 * Forked from Joe/BuyerTrackerOutreach. Same table / kanban / buyer-panel
 * UX, but the page-level "Add buyers" button is now a single dropdown CTA:
 * clicking it (anywhere on the label or the trailing chevron) opens a menu
 * with the four import flows + "Review AI suggested buyers". The parent
 * receives the picked flow via `onPickFlow('excel' | 'crm' | 'url' | 'manual')`.
 *
 * The buyers list arrives through the `buyers` prop so the import flows in
 * Mark's `Main.tsx` can append rows from outside. Per-buyer mutations
 * (stage, priority, anchor, contacts, notes, …) still happen here and bubble
 * back through `onBuyersChange`.
 */
import {
  faAnchor,
  faBuildingColumns,
  faBuildingMagnifyingGlass,
  faChartKanban,
  faChevronDown,
  faFileExcel,
  faFlag,
  faHand,
  faLink,
  faMagnifyingGlass,
  faTableList,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  Slider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useEffect, useMemo, useState } from 'react';
import {
  HaloChip,
  HaloMenu,
  HaloSnackbar,
  HaloTextField,
} from '~/theme/halo/components';
import {
  ACTIVE_STAGES,
  PRIORITIES,
  PRIORITY_ORDER,
  PROJECT_USERS,
  STAGE_ORDER,
  STAGES,
  TYPES,
  nextActionFor,
  type Buyer,
  type BuyerType,
  type Priority,
  type Stage,
} from '../../../Joe/BuyerTrackerOutreach/data';
import BuyerPanel, { type PanelTab } from './BuyerPanel';

/** Imperative-ish prop to let the host (index.tsx) ask the tracker to open a
 *  buyer drawer from outside React state (e.g. from a bell-popover click). */
export interface OpenBuyerSignal {
  buyerId: string;
  ts: number;
}
// (Pill atoms imported elsewhere; Assignee filter no longer renders an avatar.)
import KanbanView from './KanbanView';
import TableView, { type SortKey, type SortState } from './TableView';

// ── Filter shape ───────────────────────────────────────────────────────────

interface Filters {
  type: Set<BuyerType>;
  anchor: Set<'True' | 'False'>;
  priority: Set<Priority>;
  stage: Set<Stage>;
  // Score is a [min, max] range now (slider). [0, 100] = no constraint.
  score: [number, number];
  warning: Set<'True' | 'False'>;
  // Internally still "owner" so we don't churn data shape; UI says "Assignee".
  owner: Set<string>; // user.id | '__unassigned'
}

/** Truly-empty filter set — used when the user clicks "Clear filters". */
const emptyFilters = (): Filters => ({
  type: new Set(),
  anchor: new Set(),
  priority: new Set(),
  stage: new Set(),
  score: [0, 100],
  warning: new Set(),
  owner: new Set(),
});

/** Initial / default filter set on first load. Excludes the Passed stage
 *  by default — but the Stage filter count badge counts this default as
 *  "applied" (10 stages selected), and Clear filters returns the state
 *  to emptyFilters above. */
const defaultFilters = (): Filters => ({
  ...emptyFilters(),
  stage: new Set(ACTIVE_STAGES),
});

function isScoreActive(range: [number, number]) {
  return range[0] > 0 || range[1] < 100;
}

type ViewMode = 'table' | 'kanban';

// ── Sorters ────────────────────────────────────────────────────────────────

const defaultSort: SortState = { key: 'score', dir: 'desc' };

function compareDefault(a: Buyer, b: Buyer): number {
  if (a.anchor !== b.anchor) return a.anchor ? -1 : 1;
  const pa = PRIORITY_ORDER[a.priority];
  const pb = PRIORITY_ORDER[b.priority];
  if (pa !== pb) return pa - pb;
  if (a.score !== b.score) return b.score - a.score;
  return a.name.localeCompare(b.name);
}

function compareBy(key: SortKey, dir: 'asc' | 'desc') {
  const sign = dir === 'asc' ? 1 : -1;
  return (a: Buyer, b: Buyer) => {
    let av: string | number = 0;
    let bv: string | number = 0;
    switch (key) {
      case 'company':       av = a.name.toLowerCase(); bv = b.name.toLowerCase(); break;
      case 'stage':         av = STAGE_ORDER[a.stage]; bv = STAGE_ORDER[b.stage]; break;
      case 'priority':      av = PRIORITY_ORDER[a.priority]; bv = PRIORITY_ORDER[b.priority]; break;
      case 'score':         av = a.score; bv = b.score; break;
      case 'warning':       av = a.warnings.length; bv = b.warnings.length; break;
      case 'lastActivity':  av = a.lastActivity; bv = b.lastActivity; break;
      case 'notes':         av = a.notes.length; bv = b.notes.length; break;
      case 'owner':         av = a.ownerId ? 1 : 0; bv = b.ownerId ? 1 : 0; break;
    }
    if (av < bv) return -1 * sign;
    if (av > bv) return 1 * sign;
    return a.name.localeCompare(b.name);
  };
}

// ── Main ───────────────────────────────────────────────────────────────────

/** Identifier for one of Mark's four import flows — passed back to the
 *  parent so it can open the right dialog/drawer. */
export type FlowKey = 'excel' | 'crm' | 'url' | 'manual';

export default function BuyerTracker({
  buyers,
  onBuyersChange,
  onPickFlow,
  aiSuggestedCount = 0,
  openBuyerSignal,
  onAttentionCountChange,
}: {
  /** Controlled buyers list — the parent owns it so import flows can append
   *  rows from outside. */
  buyers: Buyer[];
  /** Updater for the controlled buyers list. */
  onBuyersChange: (updater: (cur: Buyer[]) => Buyer[]) => void;
  /** Called with the chosen flow when the user picks an item from the
   *  "Add buyers" dropdown menu. */
  onPickFlow: (flow: FlowKey) => void;
  /** Count surfaced next to the "Review AI suggested buyers" menu item. */
  aiSuggestedCount?: number;
  /** When set, opens the referenced buyer in the detail drawer. The host
   *  (index.tsx) uses this to drive opens from the bell popover. */
  openBuyerSignal?: OpenBuyerSignal | null;
  /** Bubble the live "requires attention" count to the host so the nav
   *  rail can render the right badge value. */
  onAttentionCountChange?: (count: number) => void;
}) {
  // ── State ────────────────────────────────────────────────────────────────
  // Buyers list is controlled by the parent; `setBuyers` is a thin alias for
  // `onBuyersChange` so the bulk of this file (forked from the original
  // tracker) doesn't need to change.
  const setBuyers = onBuyersChange;

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [view, setView] = useState<ViewMode>('table');
  const [sort, setSort] = useState<SortState>(defaultSort);
  const [sortApplied, setSortApplied] = useState(false); // false = default multi-sort

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [openTab, setOpenTab] = useState<PanelTab>('summary');
  const [panelFull, setPanelFull] = useState(false);

  const [snack, setSnack] = useState<{ msg: string; action?: string; cb?: () => void } | null>(null);

  const [passedReason, setPassedReason] = useState<{ buyerId: string; previous: Stage } | null>(null);
  const [reasonText, setReasonText] = useState('');

  // Filter menu anchors
  const [anchor, setAnchor] = useState<{ key: keyof Filters | null; el: HTMLElement | null }>({ key: null, el: null });
  function openMenu(key: keyof Filters, e: React.MouseEvent<HTMLElement>) {
    setAnchor({ key, el: e.currentTarget });
  }
  function closeMenu() {
    setAnchor({ key: null, el: null });
  }

  // ── Derived: filtered rows ───────────────────────────────────────────────
  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return buyers.filter((b) => {
      if (q) {
        const blob = (b.name + ' ' + b.description + ' ' + b.hq.city + ' ' + b.hq.country).toLowerCase();
        if (!blob.includes(q)) return false;
      }
      if (filters.type.size && !filters.type.has(b.type)) return false;
      if (filters.anchor.size) {
        if (!filters.anchor.has(b.anchor ? 'True' : 'False')) return false;
      }
      if (filters.priority.size && !filters.priority.has(b.priority)) return false;
      if (filters.stage.size && !filters.stage.has(b.stage)) return false;
      if (isScoreActive(filters.score)) {
        if (b.score < filters.score[0] || b.score > filters.score[1]) return false;
      }
      if (filters.warning.size) {
        const has = b.warnings.length > 0 ? 'True' : 'False';
        if (!filters.warning.has(has)) return false;
      }
      if (filters.owner.size) {
        const key = b.ownerId ?? '__unassigned';
        if (!filters.owner.has(key)) return false;
      }
      return true;
    });
  }, [buyers, search, filters]);

  // ── Sorted rows for the table ────────────────────────────────────────────
  const sortedRows = useMemo(() => {
    const rows = [...filteredRows];
    if (sortApplied) {
      rows.sort(compareBy(sort.key, sort.dir));
    } else {
      rows.sort(compareDefault);
    }
    return rows;
  }, [filteredRows, sort, sortApplied]);

  // ── Selection ────────────────────────────────────────────────────────────
  const visibleIds = useMemo(() => sortedRows.map((r) => r.id), [sortedRows]);
  const visibleSelected = visibleIds.filter((id) => selected.has(id));
  const allSelected = visibleIds.length > 0 && visibleSelected.length === visibleIds.length;
  const someSelected = visibleSelected.length > 0 && !allSelected;

  function toggleSelect(id: string) {
    setSelected((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function toggleAll() {
    if (allSelected) {
      setSelected((cur) => {
        const next = new Set(cur);
        visibleIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelected((cur) => {
        const next = new Set(cur);
        visibleIds.forEach((id) => next.add(id));
        return next;
      });
    }
  }
  function toggleStageSelection(stage: Stage) {
    const ids = sortedRows.filter((b) => b.stage === stage).map((b) => b.id);
    const allInStage = ids.every((id) => selected.has(id));
    setSelected((cur) => {
      const next = new Set(cur);
      if (allInStage) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  }

  // ── Filter toggle helpers ────────────────────────────────────────────────
  function toggleFilterValue<K extends keyof Filters>(group: K, value: Filters[K] extends Set<infer V> ? V : never) {
    setFilters((cur) => {
      const next: Filters = { ...cur, [group]: new Set(cur[group] as Set<unknown>) } as Filters;
      const set = next[group] as Set<unknown>;
      if (set.has(value)) set.delete(value);
      else set.add(value);
      return next;
    });
  }

  function clearFilters() {
    setSearch('');
    setFilters(emptyFilters());
  }

  const anyFilter = useMemo(() => {
    if (search) return true;
    if (isScoreActive(filters.score)) return true;
    // Any stage selection counts as "filtered" — including the default
    // set (10 active stages), so the Clear filters button is visible from
    // the initial state. The user has to explicitly click Clear to drop
    // the stage filter back to truly empty.
    return (
      filters.stage.size +
        filters.type.size +
        filters.anchor.size +
        filters.priority.size +
        filters.warning.size +
        filters.owner.size >
      0
    );
  }, [search, filters]);

  // ── Header stats ─────────────────────────────────────────────────────────
  const stageCounts = useMemo(() => {
    const c: Record<Stage, number> = STAGES.reduce(
      (acc, s) => ({ ...acc, [s]: 0 }),
      {} as Record<Stage, number>,
    );
    buyers.forEach((b) => { c[b.stage] += 1; });
    return c;
  }, [buyers]);

  // "In active stages" = post-approval workflow stages (Approved → Final
  // Round). Excludes Identified (long-listed, not yet approved) and Passed.
  const workflowActiveStages: Stage[] = (STAGES as readonly Stage[]).filter(
    (s) => s !== 'Identified' && s !== 'Passed',
  );
  const totalBuyers = buyers.length;
  const totalActive = workflowActiveStages.reduce((s, st) => s + stageCounts[st], 0);

  // ── Buyer mutation helpers ───────────────────────────────────────────────
  function updateBuyer(id: string, patch: Partial<Buyer>) {
    setBuyers((cur) => cur.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }
  function changeBuyerStage(id: string, next: Stage) {
    setBuyers((cur) => cur.map((b) => {
      if (b.id !== id) return b;
      if (next === 'Passed') {
        // Hold for reason dialog
        return b;
      }
      return { ...b, stage: next, stageDays: 0, passedReason: undefined };
    }));
    if (next === 'Passed') {
      const cur = buyers.find((b) => b.id === id);
      if (cur) {
        setPassedReason({ buyerId: id, previous: cur.stage });
        setReasonText('');
      }
    } else {
      setSnack({ msg: `Updated stage to ${next}` });
    }
  }
  function confirmPassed(reason: string) {
    if (!passedReason) return;
    setBuyers((cur) => cur.map((b) =>
      b.id === passedReason.buyerId ? { ...b, stage: 'Passed', stageDays: 0, passedReason: reason } : b
    ));
    setPassedReason(null);
    setSnack({ msg: `Marked as Passed (${reason})` });
  }
  function reactivateBuyer(id: string) {
    setBuyers((cur) => cur.map((b) =>
      b.id === id ? { ...b, stage: 'Identified', stageDays: 0, passedReason: undefined } : b
    ));
    setSnack({ msg: 'Buyer reactivated and moved to Identified' });
  }

  // ── Snack helpers ────────────────────────────────────────────────────────
  function fireSnack(msg: string, action?: string, cb?: () => void) {
    setSnack({ msg, action, cb });
  }

  // ── Drawer helpers ───────────────────────────────────────────────────────
  function openBuyer(id: string, tab: PanelTab = 'summary') {
    setOpenId(id);
    setOpenTab(tab);
  }
  /** Filter the table to buyers that require attention (= have ≥1 warning).
   *  Triggered by clicking the header chip OR the nav-rail attention badge. */
  function filterToAttention() {
    setFilters((cur) => ({ ...cur, warning: new Set(['True']) }));
    setSnack({ msg: `Filtered to buyers that require attention` });
  }

  // React to imperative "open buyer X" signals from the host (used by the
  // bell-notifications popover in index.tsx).
  useEffect(() => {
    if (openBuyerSignal && buyers.some((b) => b.id === openBuyerSignal.buyerId)) {
      openBuyer(openBuyerSignal.buyerId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openBuyerSignal]);

  // Bubble up the requires-attention count whenever buyers change.
  const attentionBuyerCount = useMemo(
    () => buyers.filter((b) => b.warnings.length > 0).length,
    [buyers],
  );
  useEffect(() => {
    onAttentionCountChange?.(attentionBuyerCount);
  }, [attentionBuyerCount, onAttentionCountChange]);

  const openBuyerObj = openId ? buyers.find((b) => b.id === openId) ?? null : null;

  // ── Bulk operations ──────────────────────────────────────────────────────
  function applyBulk(patch: (b: Buyer) => Partial<Buyer>) {
    setBuyers((cur) => cur.map((b) => (selected.has(b.id) ? { ...b, ...patch(b) } : b)));
  }
  function bulkStage(stage: Stage) {
    if (stage === 'Passed') {
      // Show reason dialog; reuse the passedReason flow for the first selected id.
      const ids = [...selected];
      if (ids.length === 0) return;
      setPassedReason({ buyerId: ids.join(','), previous: 'Identified' });
      setReasonText('');
      return;
    }
    applyBulk(() => ({ stage, stageDays: 0, passedReason: undefined }));
    fireSnack(`Moved ${selected.size} buyer${selected.size === 1 ? '' : 's'} to ${stage}`);
    setSelected(new Set());
  }
  function confirmBulkPassed(reason: string) {
    if (!passedReason) return;
    const ids = passedReason.buyerId.split(',');
    setBuyers((cur) => cur.map((b) =>
      ids.includes(b.id) ? { ...b, stage: 'Passed', stageDays: 0, passedReason: reason } : b
    ));
    setPassedReason(null);
    fireSnack(`Marked ${ids.length} buyer${ids.length === 1 ? '' : 's'} as Passed (${reason})`);
    setSelected(new Set());
  }

  // ── Persist filters across mount toggles (kept for show, not localStorage) ──
  useEffect(() => {
    if (!sortApplied) {
      // ensure the default sort label matches what is in `sort`
      setSort(defaultSort);
    }
  }, [sortApplied]);

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, bgcolor: 'background.default' }}>
      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      {/*
        Header convention mirrors Buyer Sourcing / Bake-off Prep / Task Manager
        / Q&A:
          1. Small caption with the prototype/page name
          2. h4 (24px / 600) with the deal name
          3. Inline stats row (body2, dot-separated) with attention chips
          4. Right-side action button(s)
      */}
      <Box sx={{ flexShrink: 0, px: 4, pt: 2.5, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={3}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: 0.4, color: 'text.secondary', mb: 0.5 }}>
              Buyer tracker
            </Typography>
            <Typography variant="h4" sx={{ fontSize: 24, fontWeight: 600, lineHeight: 1.334, color: 'text.primary', m: 0 }}>
              Helios Climate Systems
            </Typography>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', color: 'text.secondary' }}>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>{totalBuyers}</Box> {totalBuyers === 1 ? 'buyer' : 'buyers'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>{totalActive}</Box> active
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>{stageCounts.Passed}</Box> passed
              </Typography>
              {attentionBuyerCount > 0 && (
                <>
                  <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
                  <Tooltip title="Filter the table to buyers that require attention">
                    <HaloChip
                      color="warning"
                      icon={<FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 11 }} />}
                      label={`${attentionBuyerCount} require${attentionBuyerCount === 1 ? 's' : ''} attention`}
                      onClick={filterToAttention}
                      sx={{ cursor: 'pointer', height: 28, fontSize: 13 }}
                    />
                  </Tooltip>
                </>
              )}
            </Stack>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ flexShrink: 0 }}>
            <ToggleButtonGroup
              value={view}
              exclusive
              size="small"
              onChange={(_, v: ViewMode | null) => v && setView(v)}
            >
              <ToggleButton value="table" sx={{ px: 1.5, textTransform: 'none' }}>
                <FontAwesomeIcon icon={faTableList} style={{ marginRight: 6 }} />
                Table
              </ToggleButton>
              <ToggleButton value="kanban" sx={{ px: 1.5, textTransform: 'none' }}>
                <FontAwesomeIcon icon={faChartKanban} style={{ marginRight: 6 }} />
                Kanban
              </ToggleButton>
            </ToggleButtonGroup>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<FontAwesomeIcon icon={faFileExcel} style={{ fontSize: 13 }} />}
            >
              Export to Excel
            </Button>
            <AddBuyersMenuButton
              onPickFlow={onPickFlow}
              aiSuggestedCount={aiSuggestedCount}
            />
          </Stack>
        </Stack>

        {/* Stage visualisation */}
        <Box sx={{ mt: 2 }}>
          <StageVisualization
            counts={stageCounts}
            total={totalActive}
            selectedStages={filters.stage}
            onClickStage={(s) => {
              setFilters((cur) => {
                // Single-stage focus pattern: clicking jumps to "just this stage".
                const isSolo = cur.stage.size === 1 && cur.stage.has(s);
                return { ...cur, stage: isSolo ? new Set(ACTIVE_STAGES) : new Set([s]) };
              });
            }}
          />
        </Box>
      </Box>

      {/* ── FILTERS ────────────────────────────────────────────────────── */}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0, px: 4, py: 1.5, flexWrap: 'wrap', gap: 1 }}>
        <HaloTextField
          placeholder="Search buyers"
          value={search}
          onChange={setSearch}
          sx={{ width: 280 }}
          startAdornment={
            <Box sx={{ color: 'text.secondary', display: 'flex', mr: 1 }}>
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </Box>
          }
          endAdornment={
            search ? (
              <IconButton size="small" onClick={() => setSearch('')} sx={{ color: 'text.secondary' }}>
                <FontAwesomeIcon icon={faXmark} size="xs" />
              </IconButton>
            ) : undefined
          }
        />

        <FilterButton label="Type"     count={filters.type.size}     onClick={(e) => openMenu('type', e)} />
        <FilterButton label="Anchor"   count={filters.anchor.size}   onClick={(e) => openMenu('anchor', e)} />
        <FilterButton label="Priority" count={filters.priority.size} onClick={(e) => openMenu('priority', e)} />
        <FilterButton
          label="Stage"
          count={filters.stage.size}
          onClick={(e) => openMenu('stage', e)}
        />
        <FilterButton
          label="Score"
          badge={isScoreActive(filters.score) ? `${filters.score[0]}–${filters.score[1]}` : undefined}
          onClick={(e) => openMenu('score', e)}
        />
        <FilterButton label="Requires attention" count={filters.warning.size} onClick={(e) => openMenu('warning', e)} />
        <FilterButton label="Assignee" count={filters.owner.size}    onClick={(e) => openMenu('owner', e)} />

        <Box sx={{ flex: 1 }} />

        {anyFilter && (
          <Button
            variant="text"
            color="inherit"
            startIcon={<FontAwesomeIcon icon={faXmark} />}
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        )}
      </Stack>

      {/* Filter menus */}
      <FilterMenu
        anchorEl={anchor.key === 'type' ? anchor.el : null}
        onClose={closeMenu}
        items={TYPES.map((t) => ({ value: t, label: t, count: buyers.filter((b) => b.type === t).length }))}
        selected={filters.type as Set<string>}
        onToggle={(v) => toggleFilterValue('type', v as BuyerType)}
        onClear={() => setFilters((c) => ({ ...c, type: new Set() }))}
      />
      <FilterMenu
        anchorEl={anchor.key === 'anchor' ? anchor.el : null}
        onClose={closeMenu}
        items={[
          { value: 'True',  label: 'Anchor buyers',     count: buyers.filter((b) => b.anchor).length },
          { value: 'False', label: 'Non-anchor buyers', count: buyers.filter((b) => !b.anchor).length },
        ]}
        selected={filters.anchor as Set<string>}
        onToggle={(v) => toggleFilterValue('anchor', v as 'True' | 'False')}
        onClear={() => setFilters((c) => ({ ...c, anchor: new Set() }))}
      />
      <FilterMenu
        anchorEl={anchor.key === 'priority' ? anchor.el : null}
        onClose={closeMenu}
        items={PRIORITIES.map((p) => ({ value: p, label: p, count: buyers.filter((b) => b.priority === p).length }))}
        selected={filters.priority as Set<string>}
        onToggle={(v) => toggleFilterValue('priority', v as Priority)}
        onClear={() => setFilters((c) => ({ ...c, priority: new Set() }))}
      />
      <FilterMenu
        anchorEl={anchor.key === 'stage' ? anchor.el : null}
        onClose={closeMenu}
        items={STAGES.map((s) => ({ value: s, label: s, count: buyers.filter((b) => b.stage === s).length }))}
        selected={filters.stage as Set<string>}
        onToggle={(v) => toggleFilterValue('stage', v as Stage)}
        onClear={() => setFilters((c) => ({ ...c, stage: new Set() }))}
      />
      <ScoreFilterMenu
        anchorEl={anchor.key === 'score' ? anchor.el : null}
        onClose={closeMenu}
        value={filters.score}
        onChange={(v) => setFilters((c) => ({ ...c, score: v }))}
        onClear={() => setFilters((c) => ({ ...c, score: [0, 100] }))}
      />
      <FilterMenu
        anchorEl={anchor.key === 'warning' ? anchor.el : null}
        onClose={closeMenu}
        items={[
          { value: 'True',  label: 'Requires attention',        count: buyers.filter((b) => b.warnings.length > 0).length },
          { value: 'False', label: "Doesn't require attention", count: buyers.filter((b) => b.warnings.length === 0).length },
        ]}
        selected={filters.warning as Set<string>}
        onToggle={(v) => toggleFilterValue('warning', v as 'True' | 'False')}
        onClear={() => setFilters((c) => ({ ...c, warning: new Set() }))}
      />
      <AssigneeFilterMenu
        anchorEl={anchor.key === 'owner' ? anchor.el : null}
        onClose={closeMenu}
        buyers={buyers}
        selected={filters.owner}
        onToggle={(v) => toggleFilterValue('owner', v)}
        onClear={() => setFilters((c) => ({ ...c, owner: new Set() }))}
      />

      {/* ── BULK ACTIONS ───────────────────────────────────────────────── */}
      <Box
        sx={{
          flexShrink: 0,
          overflow: 'hidden',
          maxHeight: visibleSelected.length > 0 ? 56 : 0,
          transition: 'max-height 200ms ease-out',
          bgcolor: 'grey.900',
          color: 'common.white',
        }}
      >
        <BulkActions
          count={visibleSelected.length}
          onAnchor={(v) => { applyBulk(() => ({ anchor: v })); fireSnack(`Anchor set to ${v ? 'on' : 'off'} for ${visibleSelected.length} buyers`); }}
          onPriority={(p) => { applyBulk(() => ({ priority: p })); fireSnack(`Priority set to ${p} for ${visibleSelected.length} buyers`); setSelected(new Set()); }}
          onType={(t) => { applyBulk(() => ({ type: t })); fireSnack(`Type set to ${t} for ${visibleSelected.length} buyers`); setSelected(new Set()); }}
          onStage={(s) => bulkStage(s)}
          onClear={() => setSelected(new Set())}
        />
      </Box>

      {/* ── BODY (TABLE OR KANBAN) ─────────────────────────────────────── */}
      {sortedRows.length === 0 ? (
        <EmptyState onClear={clearFilters} />
      ) : view === 'table' ? (
        <TableView
          rows={sortedRows}
          selected={selected}
          onToggleSelect={toggleSelect}
          onToggleAll={toggleAll}
          allSelected={allSelected}
          someSelected={someSelected}
          onOpen={(id) => openBuyer(id)}
          onChangeStage={(id, next) => changeBuyerStage(id, next)}
          sort={sort}
          onSort={(k) => {
            setSortApplied(true);
            setSort((cur) => (cur.key === k ? { key: k, dir: cur.dir === 'asc' ? 'desc' : 'asc' } : { key: k, dir: ['score', 'warning', 'notes', 'lastActivity'].includes(k) ? 'desc' : 'asc' }));
          }}
        />
      ) : (
        <KanbanView
          rows={sortedRows}
          totalsByStage={stageCounts}
          visibleStages={STAGES.filter((s) => filters.stage.has(s))}
          selected={selected}
          onToggleSelect={toggleSelect}
          onToggleStage={toggleStageSelection}
          onOpen={(id) => openBuyer(id)}
          onMoveStage={(id, stage) => {
            if (stage === 'Passed') {
              const cur = buyers.find((b) => b.id === id);
              if (cur) {
                setPassedReason({ buyerId: id, previous: cur.stage });
                setReasonText('');
              }
            } else {
              setBuyers((cur) => cur.map((b) => (b.id === id ? { ...b, stage, stageDays: 0, passedReason: undefined } : b)));
              fireSnack(`Moved buyer to ${stage}`);
            }
          }}
        />
      )}

      {/* ── FOOTER ─────────────────────────────────────────────────────── */}
      {view === 'table' && sortedRows.length > 0 && (
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ flexShrink: 0, px: 4, py: 1.25, borderTop: 1, borderColor: 'divider', fontSize: 13, color: 'text.secondary' }}
        >
          <Typography variant="caption" sx={{ fontSize: 13 }}>
            {sortedRows.length} of {buyers.length} buyers shown
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="caption" sx={{ fontSize: 13 }}>
              {sortApplied ? `Sorted by ${sortLabel(sort.key)} (${sortDirLabel(sort)})` : 'Default sort: Anchor, Priority, Score, Company'}
            </Typography>
            {sortApplied && (
              <Button size="small" onClick={() => { setSortApplied(false); setSort(defaultSort); }} sx={{ fontSize: 12 }}>
                Reset
              </Button>
            )}
          </Stack>
        </Stack>
      )}

      {/* ── BUYER DETAIL DRAWER ────────────────────────────────────────── */}
      <Drawer
        anchor="right"
        open={!!openBuyerObj}
        onClose={() => { setOpenId(null); setPanelFull(false); }}
        PaperProps={{ sx: { width: panelFull ? '100vw' : 760, maxWidth: '100vw', transition: 'width 220ms ease-out' } }}
      >
        {openBuyerObj && (
          <BuyerPanel
            buyer={openBuyerObj}
            fullscreen={panelFull}
            onToggleFullscreen={() => setPanelFull((v) => !v)}
            onClose={() => { setOpenId(null); setPanelFull(false); }}
            onUpdate={(patch) => updateBuyer(openBuyerObj.id, patch)}
            onAddContact={(c) => {
              setBuyers((cur) => cur.map((b) => (b.id === openBuyerObj.id ? { ...b, contacts: [...b.contacts, c] } : b)));
              fireSnack(`Added ${c.first} ${c.last} as a contact`);
            }}
            onRemoveContact={(id) => {
              setBuyers((cur) => cur.map((b) => (b.id === openBuyerObj.id ? { ...b, contacts: b.contacts.filter((c) => c.id !== id) } : b)));
              fireSnack('Contact removed');
            }}
            onAddNote={(n) => {
              setBuyers((cur) => cur.map((b) => (b.id === openBuyerObj.id ? { ...b, notes: [n, ...b.notes] } : b)));
              fireSnack('Note added');
            }}
            onUpdateNote={(id, patch) => {
              setBuyers((cur) => cur.map((b) =>
                b.id === openBuyerObj.id
                  ? { ...b, notes: b.notes.map((n) => (n.id === id ? { ...n, ...patch } : n)) }
                  : b
              ));
              fireSnack('Note updated');
            }}
            onMarkTaskDone={(id) => {
              setBuyers((cur) => cur.map((b) =>
                b.id === openBuyerObj.id
                  ? { ...b, tasks: b.tasks.map((t) => (t.id === id ? { ...t, done: true } : t)) }
                  : b
              ));
              fireSnack('Task marked done');
            }}
            onMarkNewsSeen={(id) => {
              setBuyers((cur) => cur.map((b) =>
                b.id === openBuyerObj.id
                  ? { ...b, news: b.news.map((n) => (n.id === id ? { ...n, seen: true } : n)) }
                  : b
              ));
            }}
            onPanelAction={(action) => {
              // Pass action may come through as 'pass' (legacy) OR as
              // 'pass:<reason>' from the new inline reasons dropdown.
              if (action.startsWith('pass')) {
                const reason = action.includes(':') ? action.slice('pass:'.length).trim() : '';
                if (reason) {
                  // Apply directly — no confirmation dialog needed.
                  setBuyers((cur) => cur.map((b) =>
                    b.id === openBuyerObj.id
                      ? { ...b, stage: 'Passed', stageDays: 0, passedReason: reason }
                      : b
                  ));
                  fireSnack(`Marked as Passed (${reason})`);
                  setOpenId(null);
                  return;
                }
                // No reason supplied — fall back to the legacy reason dialog.
                setPassedReason({ buyerId: openBuyerObj.id, previous: openBuyerObj.stage });
                setReasonText('');
                return;
              }
              if (action === 'view-portal') {
                fireSnack('Buyer portal preview not wired up in this prototype');
                return;
              }
              // 'primary'
              const nextAction = nextActionFor(openBuyerObj.stage);
              if (nextAction.intent === 'reactivate') {
                reactivateBuyer(openBuyerObj.id);
                return;
              }
              // For approve buyer (Identified → Approved) update stage, otherwise dead link snack.
              if (openBuyerObj.stage === 'Identified') {
                changeBuyerStage(openBuyerObj.id, 'Approved');
              } else if (openBuyerObj.stage === 'IOI Received') {
                changeBuyerStage(openBuyerObj.id, 'Shortlisted');
              } else if (openBuyerObj.stage === 'Management Presentation') {
                changeBuyerStage(openBuyerObj.id, 'Final Round');
              } else {
                fireSnack(`${nextAction.label} — dead link for now`);
              }
            }}
            initialTab={openTab}
          />
        )}
      </Drawer>

      {/* (Warnings drawer removed. Clicking the "Requires attention" header
          chip — or the matching badge in the left-hand nav rail — now
          filters the table to buyers that need attention. Per-warning detail
          and dismiss live inside each buyer's detail panel.) */}
      {/* (Notifications drawer has also moved out of the tracker. The bell
          icon in the left-hand nav owns that surface — see index.tsx for
          the popover anchored at the shell's bell.) */}

      {/* ── PASSED-REASON DIALOG ───────────────────────────────────────── */}
      <Dialog open={!!passedReason} onClose={() => setPassedReason(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pb: 1 }}>Why are you passing on this buyer?</DialogTitle>
        <DialogContent>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
            The reason will appear next to the Passed status so the rest of the deal team has context later.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            size="small"
            multiline
            minRows={3}
            value={reasonText}
            onChange={(e) => setReasonText(e.target.value)}
            placeholder="e.g. Outside investment mandate"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPassedReason(null)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            disabled={!reasonText.trim()}
            onClick={() => {
              const reason = reasonText.trim();
              if (passedReason?.buyerId.includes(',')) {
                confirmBulkPassed(reason);
              } else {
                confirmPassed(reason);
              }
            }}
          >
            Mark as Passed
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── SNACKBAR ───────────────────────────────────────────────────── */}
      <HaloSnackbar
        open={!!snack}
        onClose={() => setSnack(null)}
        message={snack?.msg ?? ''}
        action={
          snack?.action && snack?.cb ? (
            <Button
              size="small"
              onClick={() => {
                snack.cb?.();
                setSnack(null);
              }}
              sx={{ color: 'common.white' }}
            >
              {snack.action}
            </Button>
          ) : undefined
        }
        autoHideDuration={5000}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

// ── Stage visualization ────────────────────────────────────────────────────

function StageVisualization({
  counts,
  total,
  selectedStages,
  onClickStage,
}: {
  counts: Record<Stage, number>;
  total: number;
  selectedStages: Set<Stage>;
  onClickStage: (s: Stage) => void;
}) {
  const theme = useTheme();
  const stages = ACTIVE_STAGES;
  return (
    <Box
      sx={{
        display: 'grid',
        // Equal-sized cards that fill the full row width.
        // `auto-fit` wraps when the viewport is too narrow to keep cards above the min width.
        gridTemplateColumns: {
          xs: 'repeat(auto-fit, minmax(120px, 1fr))',
          sm: 'repeat(auto-fit, minmax(110px, 1fr))',
          md: `repeat(${stages.length}, minmax(0, 1fr))`,
        },
        gap: 0.75,
        width: '100%',
      }}
    >
      {stages.map((s) => {
        const count = counts[s];
        const pct = total > 0 ? Math.max(0.04, count / total) : 0;
        const isActive = selectedStages.has(s) && selectedStages.size === 1;
        return (
          <Tooltip key={s} title={`Filter to ${s}`}>
            <Box
              onClick={() => onClickStage(s)}
              role="button"
              tabIndex={0}
              sx={{
                cursor: 'pointer',
                p: 1,
                minWidth: 0,
                border: 1,
                borderColor: isActive ? 'primary.main' : 'divider',
                borderRadius: 1,
                bgcolor: isActive ? alpha(theme.palette.primary.main, 0.06) : 'background.paper',
                transition: 'border-color 120ms, background 120ms',
                '&:hover': { borderColor: isActive ? 'primary.main' : alpha(theme.palette.text.primary, 0.4) },
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  color: 'text.secondary',
                  fontSize: 11,
                  letterSpacing: 0.2,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {s}
              </Typography>
              <Stack direction="row" alignItems="baseline" spacing={0.5} sx={{ minWidth: 0 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                  {count}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>
                  {total > 0 ? `${Math.round(pct * 100)}%` : ''}
                </Typography>
              </Stack>
              <Box sx={{ mt: 0.75, height: 4, bgcolor: alpha(theme.palette.text.primary, 0.08), borderRadius: 100, overflow: 'hidden' }}>
                <Box sx={{ height: '100%', width: `${pct * 100}%`, bgcolor: 'text.primary', borderRadius: 100 }} />
              </Box>
            </Box>
          </Tooltip>
        );
      })}
    </Box>
  );
}

// ── Filter button ──────────────────────────────────────────────────────────

function FilterButton({
  label,
  count,
  badge,
  onClick,
}: {
  label: string;
  /** Numeric applied-count for set-based filters (Type, Stage, etc.). */
  count?: number;
  /** Free-text indicator for non-set filters (e.g. score range "20–80"). */
  badge?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const display = badge ?? ((count ?? 0) > 0 ? String(count) : undefined);
  const active = display !== undefined;
  return (
    <Button
      variant="outlined"
      color="inherit"
      onClick={onClick}
      endIcon={<FontAwesomeIcon icon={faChevronDown} />}
      sx={{
        textTransform: 'none',
        fontWeight: 400,
        color: 'text.primary',
        borderColor: active ? 'primary.main' : undefined,
        minWidth: 100,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <span>{label}</span>
        {active && (
          // Outlined indicator (not filled) so it reads as a quiet count, but
          // is still clearly visible against the button background.
          <Box
            component="span"
            sx={{
              minWidth: 20,
              height: 18,
              px: 0.75,
              borderRadius: 100,
              bgcolor: 'transparent',
              color: 'primary.main',
              border: 1,
              borderColor: 'primary.main',
              fontSize: 11,
              fontWeight: 500,
              lineHeight: '16px',
              textAlign: 'center',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {display}
          </Box>
        )}
      </Stack>
    </Button>
  );
}

// ── Generic filter menu ────────────────────────────────────────────────────

function FilterMenu({
  anchorEl,
  onClose,
  items,
  selected,
  onToggle,
  onClear,
  clearLabel = 'Clear',
}: {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  items: Array<{ value: string; label: string; count: number }>;
  selected: Set<string>;
  onToggle: (v: string) => void;
  onClear: () => void;
  clearLabel?: string;
}) {
  return (
    <HaloMenu anchorEl={anchorEl} open={!!anchorEl} onClose={onClose}>
      <Box sx={{ minWidth: 240, maxHeight: 380, overflowY: 'auto' }}>
        {items.map((it) => (
          <Box
            key={it.value}
            onClick={() => onToggle(it.value)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              px: 2,
              py: 1,
              minHeight: 36,
              cursor: 'pointer',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <Checkbox size="small" checked={selected.has(it.value)} sx={{ p: 0 }} />
            <Typography variant="body2" sx={{ flex: 1 }}>{it.label}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>{it.count}</Typography>
          </Box>
        ))}
        <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 0.5, pt: 0.5, px: 1 }}>
          <Button size="small" onClick={onClear} sx={{ color: 'text.primary', fontSize: 12 }}>
            {clearLabel}
          </Button>
        </Box>
      </Box>
    </HaloMenu>
  );
}

/** Internally still keyed on ownerId for data shape, but UI says "Assignee"
 *  to match the Task Manager prototype convention. */
function AssigneeFilterMenu({
  anchorEl,
  onClose,
  buyers,
  selected,
  onToggle,
  onClear,
}: {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  buyers: Buyer[];
  selected: Set<string>;
  onToggle: (v: string) => void;
  onClear: () => void;
}) {
  // Ordering convention from Task Manager / other Outreach 2.0 prototypes:
  //   me · divider · Unassigned · divider · everyone else alphabetically
  // Sarah Chen is treated as the "me" user in V1.
  const me = PROJECT_USERS.find((u) => u.first === 'Sarah');
  const rest = PROJECT_USERS
    .filter((u) => u.id !== me?.id)
    .slice()
    .sort((a, b) => `${a.first} ${a.last}`.localeCompare(`${b.first} ${b.last}`));
  const items: Array<{ id: string; label: string } | 'divider'> = [];
  if (me) items.push({ id: me.id, label: `${me.first} ${me.last} (you)` });
  if (me) items.push('divider');
  items.push({ id: '__unassigned', label: 'Unassigned' });
  if (rest.length > 0) items.push('divider');
  rest.forEach((u) => items.push({ id: u.id, label: `${u.first} ${u.last}` }));

  return (
    <HaloMenu anchorEl={anchorEl} open={!!anchorEl} onClose={onClose}>
      <Box sx={{ minWidth: 260, maxHeight: 380, overflowY: 'auto' }}>
        {items.map((item, idx) => {
          if (item === 'divider') {
            return (
              <Box
                key={`divider-${idx}`}
                sx={{ my: 0.5, mx: 1, borderTop: 1, borderColor: 'divider' }}
              />
            );
          }
          const count = buyers.filter((b) => (b.ownerId ?? '__unassigned') === item.id).length;
          return (
            <Box
              key={item.id}
              onClick={() => onToggle(item.id)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                px: 2,
                py: 1,
                minHeight: 36,
                cursor: 'pointer',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Checkbox size="small" checked={selected.has(item.id)} sx={{ p: 0 }} />
              <Typography variant="body2" sx={{ flex: 1 }}>{item.label}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>{count}</Typography>
            </Box>
          );
        })}
        <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 0.5, pt: 0.5, px: 1 }}>
          <Button size="small" onClick={onClear} sx={{ color: 'text.primary', fontSize: 12 }}>Clear</Button>
        </Box>
      </Box>
    </HaloMenu>
  );
}

// ── Score filter menu (slider) — mirrors Buyer Sourcing ───────────────────

function ScoreFilterMenu({
  anchorEl,
  onClose,
  value,
  onChange,
  onClear,
}: {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  value: [number, number];
  onChange: (v: [number, number]) => void;
  onClear: () => void;
}) {
  const active = isScoreActive(value);
  return (
    <HaloMenu anchorEl={anchorEl} open={!!anchorEl} onClose={onClose}>
      <Box sx={{ minWidth: 280, px: 2, py: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 0.4, fontWeight: 500 }}>
            Score range
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.primary', fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
            {value[0]} – {value[1]}
          </Typography>
        </Stack>
        <Box sx={{ px: 1 }}>
          <Slider
            value={value}
            onChange={(_, v) => Array.isArray(v) && onChange([v[0], v[1]] as [number, number])}
            min={0}
            max={100}
            step={1}
            valueLabelDisplay="auto"
            marks={[
              { value: 0,   label: '0'   },
              { value: 50,  label: '50'  },
              { value: 100, label: '100' },
            ]}
            sx={{
              color: 'text.primary',
              '& .MuiSlider-markLabel': { fontSize: 11, color: 'text.secondary' },
            }}
          />
        </Box>
        <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 1, pt: 0.5, px: 1 }}>
          <Button size="small" onClick={onClear} disabled={!active} sx={{ color: 'text.primary', fontSize: 12 }}>
            Clear
          </Button>
        </Box>
      </Box>
    </HaloMenu>
  );
}

// ── Bulk actions ───────────────────────────────────────────────────────────

function BulkActions({
  count,
  onAnchor,
  onPriority,
  onType,
  onStage,
  onClear,
}: {
  count: number;
  onAnchor: (v: boolean) => void;
  onPriority: (p: Priority) => void;
  onType: (t: BuyerType) => void;
  onStage: (s: Stage) => void;
  onClear: () => void;
}) {
  const [anchorMenu, setAnchorMenu] = useState<{ key: string | null; el: HTMLElement | null }>({ key: null, el: null });
  const close = () => setAnchorMenu({ key: null, el: null });
  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 4, height: 56 }}>
      <Typography variant="body2">
        {count} buyer{count === 1 ? '' : 's'} selected
      </Typography>
      <BulkBtn label="Anchor" onClick={(e) => setAnchorMenu({ key: 'anchor', el: e.currentTarget })} />
      <BulkBtn label="Priority" onClick={(e) => setAnchorMenu({ key: 'priority', el: e.currentTarget })} />
      <BulkBtn label="Type" onClick={(e) => setAnchorMenu({ key: 'type', el: e.currentTarget })} />
      <BulkBtn label="Stage" onClick={(e) => setAnchorMenu({ key: 'stage', el: e.currentTarget })} />
      <Box sx={{ flex: 1 }} />
      <Button size="small" onClick={onClear} sx={{ color: 'common.white' }} startIcon={<FontAwesomeIcon icon={faXmark} />}>
        Clear selection
      </Button>

      <HaloMenu anchorEl={anchorMenu.key === 'anchor' ? anchorMenu.el : null} open={anchorMenu.key === 'anchor'} onClose={close}>
        <Box>
          {[{ v: true, l: 'Mark as anchor' }, { v: false, l: 'Remove anchor' }].map((o) => (
            <Box
              key={String(o.v)}
              onClick={() => { onAnchor(o.v); close(); }}
              sx={{ px: 2, py: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <FontAwesomeIcon icon={faAnchor} style={{ fontSize: 12 }} />
                <Typography variant="body2">{o.l}</Typography>
              </Stack>
            </Box>
          ))}
        </Box>
      </HaloMenu>
      <HaloMenu anchorEl={anchorMenu.key === 'priority' ? anchorMenu.el : null} open={anchorMenu.key === 'priority'} onClose={close}>
        <Box>
          {PRIORITIES.map((p) => (
            <Box
              key={p}
              onClick={() => { onPriority(p); close(); }}
              sx={{ px: 2, py: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <FontAwesomeIcon icon={faFlag} style={{ fontSize: 12 }} />
                <Typography variant="body2">{p}</Typography>
              </Stack>
            </Box>
          ))}
        </Box>
      </HaloMenu>
      <HaloMenu anchorEl={anchorMenu.key === 'type' ? anchorMenu.el : null} open={anchorMenu.key === 'type'} onClose={close}>
        <Box>
          {TYPES.map((t) => (
            <Box
              key={t}
              onClick={() => { onType(t); close(); }}
              sx={{ px: 2, py: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
            >
              <Typography variant="body2">{t}</Typography>
            </Box>
          ))}
        </Box>
      </HaloMenu>
      <HaloMenu anchorEl={anchorMenu.key === 'stage' ? anchorMenu.el : null} open={anchorMenu.key === 'stage'} onClose={close}>
        <Box sx={{ maxHeight: 320, overflowY: 'auto' }}>
          {STAGES.map((s) => (
            <Box
              key={s}
              onClick={() => { onStage(s); close(); }}
              sx={{ px: 2, py: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
            >
              <Typography variant="body2">{s}</Typography>
            </Box>
          ))}
        </Box>
      </HaloMenu>
    </Stack>
  );
}

function BulkBtn({ label, onClick }: { label: string; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void }) {
  const theme = useTheme();
  return (
    <Button
      size="small"
      variant="outlined"
      endIcon={<FontAwesomeIcon icon={faChevronDown} />}
      onClick={onClick}
      sx={{
        color: 'common.white',
        borderColor: alpha(theme.palette.common.white, 0.4),
        textTransform: 'none',
        fontWeight: 400,
        '&:hover': { borderColor: 'common.white', bgcolor: alpha(theme.palette.common.white, 0.08) },
      }}
    >
      {label}
    </Button>
  );
}


// ── Empty state ────────────────────────────────────────────────────────────

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <Stack alignItems="center" justifyContent="center" sx={{ flex: 1, color: 'text.secondary', py: 10 }}>
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          bgcolor: 'background.paperAlt',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2.5,
        }}
      >
        <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 28 }} />
      </Box>
      <Typography variant="h6" sx={{ color: 'text.primary' }}>No buyers match these filters</Typography>
      <Typography variant="body2" sx={{ maxWidth: 360, mt: 0.5, textAlign: 'center' }}>
        Try clearing one or more filters, or adjust your search to see more results.
      </Typography>
      <Button variant="outlined" color="inherit" onClick={onClear} sx={{ mt: 2 }} startIcon={<FontAwesomeIcon icon={faXmark} />}>
        Clear filters
      </Button>
    </Stack>
  );
}

// ── Footer sort labels ─────────────────────────────────────────────────────

function sortLabel(k: SortKey): string {
  return (
    {
      company: 'Company name',
      stage: 'Stage',
      priority: 'Priority',
      score: 'Score',
      warning: 'Requires attention',
      lastActivity: 'Last activity',
      notes: 'Notes',
      owner: 'Assignee',
    } as const
  )[k];
}

function sortDirLabel(s: SortState): string {
  if (s.dir === 'asc') return s.key === 'company' ? 'A→Z' : 'low to high';
  return s.key === 'company' ? 'Z→A' : 'high to low';
}

// ── Add buyers menu button ────────────────────────────────────────────────

/**
 * Single CTA with a trailing chevron. Clicking anywhere on the button opens
 * a dropdown menu listing the four import flows + "Review AI suggested
 * buyers". There is no separate chooser dialog any more.
 */
function AddBuyersMenuButton({
  onPickFlow,
  aiSuggestedCount,
}: {
  onPickFlow: (flow: FlowKey) => void;
  aiSuggestedCount: number;
}) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const open = Boolean(menuAnchor);
  const close = () => setMenuAnchor(null);
  function pick(flow: FlowKey) {
    close();
    onPickFlow(flow);
  }
  return (
    <>
      <Button
        variant="contained"
        color="primary"
        disableElevation
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => setMenuAnchor(e.currentTarget)}
        endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11 }} />}
      >
        Add buyers
      </Button>
      <HaloMenu
        anchorEl={menuAnchor}
        open={open}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 0.5, minWidth: 260 } } }}
      >
        <FlowMenuItem icon={faFileExcel} label="Import from Excel" onClick={() => pick('excel')} />
        <FlowMenuItem icon={faBuildingColumns} label="Import from CRM" onClick={() => pick('crm')} />
        <FlowMenuItem icon={faLink} label="Add by URL" onClick={() => pick('url')} />
        <FlowMenuItem icon={faHand} label="Add manually" onClick={() => pick('manual')} />
        <FlowMenuItem
          icon={faBuildingMagnifyingGlass}
          label="Review AI suggested buyers"
          onClick={close}
          trailing={
            aiSuggestedCount > 0 ? (
              <Box
                component="span"
                sx={{
                  ml: 2,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  bgcolor: 'text.primary',
                  color: 'background.paper',
                  fontSize: 11,
                  fontWeight: 500,
                  lineHeight: 1,
                }}
              >
                {aiSuggestedCount}
              </Box>
            ) : undefined
          }
        />
      </HaloMenu>
    </>
  );
}

function FlowMenuItem({
  icon,
  label,
  onClick,
  trailing,
}: {
  icon: typeof faFileExcel;
  label: string;
  onClick: () => void;
  trailing?: React.ReactNode;
}) {
  return (
    <Box
      onClick={onClick}
      sx={{
        px: 2,
        py: 1.25,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        cursor: 'pointer',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Box sx={{ color: 'text.secondary', width: 16, display: 'flex', justifyContent: 'center' }}>
        <FontAwesomeIcon icon={icon} style={{ fontSize: 14 }} />
      </Box>
      <Typography variant="body2" sx={{ flex: 1 }}>{label}</Typography>
      {trailing}
    </Box>
  );
}
