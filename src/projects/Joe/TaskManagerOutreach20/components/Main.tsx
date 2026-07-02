/**
 * Task Manager — main page UI.
 *
 * Halo-themed React + MUI port of the Outreach 2.0 task manager UX spec.
 * Visual conventions mirror Buyer Sourcing: Outreach 2.0 — same header
 * shape, FilterButton + HaloMenu filter pattern, frameless table with
 * sticky header, fixed footer, and slide-in detail panel.
 *
 * All colors map to theme tokens (theme.palette.*); no hardcoded hex
 * values in the page UI.
 */
import {
  faCheck,
  faChevronDown,
  faFileExcel,
  faFlag,
  faMagnifyingGlass,
  faPlus,
  faRotateLeft,
  faUser,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { faFlag as faFlagSolid } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Divider,
  Drawer,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { moondust } from '~/theme/halo/theme';
import dayjs, { type Dayjs } from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import {
  HaloChip,
  HaloDatePicker,
  HaloIconButton,
  HaloMenu,
  HaloSnackbar,
  HaloTextField,
} from '~/theme/halo/components';
import {
  BUYERS,
  CURRENT_USER_ID,
  DUE_BUCKETS,
  type DueBucket,
  PROJECT_NAME,
  SEED_TASKS,
  TODAY,
  type Task,
  type TaskStatus,
  USERS,
  buyerName,
  dueBucketFor,
  fmtDateLong,
  isOverdue,
  relativeDueLabel,
  userById,
  userFullName,
  userInitials,
} from '../data';

interface MainProps {
  /**
   * Count surfaced to the left-rail nav badge. We surface the "new since
   * you last looked" count (isNew + Open + visible to current user) so the
   * badge signals *what needs attention*, not the total open backlog.
   */
  onNewCountChange?: (count: number) => void;
}

// ── HaloSelect-equivalent styling for MUI Selects ────────────────────────
// HaloSelect (the Halo wrapper) is closed — its options-only API doesn't
// let us inject Divider children, which we need for the Buyer/Assignee
// groupings. We mirror HaloSelect's exact sx here and apply it to the
// underlying MUI Select so the result is visually identical to Halo's
// component while still allowing custom menu content.
const HALO_SELECT_SX = (theme: any) => ({
  bgcolor: 'background.paper',
  minHeight: '36px',
  borderRadius: `${theme.shape.borderRadius}px`,
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: alpha(moondust[900], 0.23),
    borderRadius: `${theme.shape.borderRadius}px`,
  },
  '&:hover:not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': {
    borderColor: 'text.primary',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: alpha(moondust[900], 0.5),
    borderWidth: '2px',
  },
  '& .MuiSelect-select': {
    fontFamily: theme.typography.fontFamily,
    fontSize: '0.875rem',
    fontWeight: 400,
    lineHeight: '24px',
    letterSpacing: '0.15px',
    color: 'text.primary',
    py: '6px',
    pl: '8px',
    pr: '32px !important',
  },
  // Chevron positioning — parent-scoped selector wins specificity vs MUI's
  // default `.MuiSelect-icon { top: calc(50% - .5em) }` which doesn't
  // reliably centre the FA chevron glyph.
  '& .MuiSelect-icon': {
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    transition: 'transform 200ms ease',
    color: 'text.secondary',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
  },
  '& .MuiSelect-iconOpen': {
    transform: 'translateY(-50%) rotate(180deg)',
  },
});

const HALO_SELECT_MENU_PROPS = {
  PaperProps: {
    elevation: 0,
    sx: (theme: any) => ({
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: `${theme.shape.borderRadius}px`,
      mt: '2px',
      maxHeight: 360,
      '& .MuiList-root': { pt: '4px', pb: '8px' },
      '& .MuiMenuItem-root': {
        fontFamily: theme.typography.fontFamily,
        fontSize: '0.875rem',
        fontWeight: 400,
        lineHeight: '24px',
        letterSpacing: '0.17px',
        color: 'text.primary',
        px: '16px',
        py: '8px',
        '&:hover': { bgcolor: 'action.hover' },
        '&.Mui-selected': {
          bgcolor: 'action.selected',
          '&:hover': { bgcolor: 'divider' },
        },
      },
    }),
  },
};

// ── Chevron dropdown icon (matches HaloSelect's faAngleDown placement) ───
// MUI's default Select uses a triangle (ArrowDropDownIcon). Halo uses
// faAngleDown. We use faChevronDown to match the FilterButton chevron in
// the filter row above, keeping every dropdown on the page consistent.
// Leaf component — positioning + rotation are handled by the parent's
// HALO_SELECT_SX rule (`& .MuiSelect-icon { ... }`), where descendant
// specificity reliably beats MUI's `.MuiSelect-icon` default styles.
function ChevronDownIcon(props: { className?: string }) {
  return (
    <Box component="span" className={props.className} sx={{ pointerEvents: 'none' }}>
      <FontAwesomeIcon icon={faChevronDown} />
    </Box>
  );
}

type SortKey = 'description' | 'priority' | 'buyer' | 'dueDate' | 'status' | 'assignee';
interface SortState {
  key: SortKey;
  dir: 'asc' | 'desc';
}

interface Filters {
  search: string;
  priority: Set<'true' | 'false'>;
  buyers: Set<string>; // buyer id or 'unassigned'
  due: Set<DueBucket>;
  status: Set<TaskStatus>;
  assignees: Set<string>; // user id or 'unassigned'
  reporters: Set<string>; // user id
}

const DEFAULT_FILTERS = (): Filters => ({
  search: '',
  priority: new Set(),
  buyers: new Set(),
  due: new Set(),
  status: new Set<TaskStatus>(['Open']),
  assignees: new Set<string>([CURRENT_USER_ID, 'unassigned']),
  reporters: new Set(),
});

const DEFAULT_SORT: SortState = { key: 'dueDate', dir: 'asc' };

// ── Option lists ───────────────────────────────────────────────────────────

const PRIORITY_OPTIONS = [
  { value: 'true', label: 'High priority' },
  { value: 'false', label: 'No priority' },
] as const;

const STATUS_OPTIONS: TaskStatus[] = ['Open', 'Done'];

// Buyer dropdowns: Unassigned first, divider, then alphabetical.
const sortedBuyers = [...BUYERS].sort((a, b) => a.name.localeCompare(b.name));

// Assignee order: current user → divider → Unassigned → divider → rest alphabetical.
const assigneeOrderedIds: Array<string | 'divider'> = (() => {
  const restSorted = USERS.filter((u) => u.id !== CURRENT_USER_ID)
    .sort((a, b) => userFullName(a).localeCompare(userFullName(b)))
    .map((u) => u.id);
  return [CURRENT_USER_ID, 'divider', 'unassigned', 'divider', ...restSorted];
})();

const reporterOrderedIds = USERS.map((u) => u.id).sort((a, b) => {
  const ua = USERS.find((u) => u.id === a)!;
  const ub = USERS.find((u) => u.id === b)!;
  return userFullName(ua).localeCompare(userFullName(ub));
});

// ── Component ─────────────────────────────────────────────────────────────

export default function TaskManager({ onNewCountChange }: MainProps) {
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showOnlyNew, setShowOnlyNew] = useState(false);

  // Filter menus (anchor refs)
  const [priorityAnchor, setPriorityAnchor] = useState<HTMLElement | null>(null);
  const [buyerAnchor, setBuyerAnchor] = useState<HTMLElement | null>(null);
  const [dueAnchor, setDueAnchor] = useState<HTMLElement | null>(null);
  const [statusAnchor, setStatusAnchor] = useState<HTMLElement | null>(null);
  const [assigneeAnchor, setAssigneeAnchor] = useState<HTMLElement | null>(null);
  const [reporterAnchor, setReporterAnchor] = useState<HTMLElement | null>(null);

  // Side panel for single-task management
  const [panelTaskId, setPanelTaskId] = useState<string | null>(null);
  const [panelDraft, setPanelDraft] = useState<Task | null>(null);
  // `isCreating` flips the side panel into "add a new task" mode — same
  // fields, blank defaults, Save creates the task instead of patching.
  const [isCreating, setIsCreating] = useState(false);

  // Snackbar (transient confirmation)
  const [snack, setSnack] = useState<string | null>(null);

  // ── Filter + sort pipeline ──────────────────────────────────────────────
  const visibleTasks = useMemo(() => {
    let rows = tasks;

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      rows = rows.filter((t) => t.description.toLowerCase().includes(q));
    }
    if (filters.priority.size > 0) {
      rows = rows.filter((t) => filters.priority.has(t.priority ? 'true' : 'false'));
    }
    if (filters.buyers.size > 0) {
      rows = rows.filter((t) => filters.buyers.has(t.buyerId ?? 'unassigned'));
    }
    if (filters.due.size > 0) {
      rows = rows.filter((t) => filters.due.has(dueBucketFor(t.dueDate)));
    }
    if (filters.status.size > 0) {
      rows = rows.filter((t) => filters.status.has(t.status));
    }
    if (filters.assignees.size > 0) {
      rows = rows.filter((t) => filters.assignees.has(t.assigneeId ?? 'unassigned'));
    }
    if (filters.reporters.size > 0) {
      rows = rows.filter((t) => filters.reporters.has(t.reporterId));
    }
    if (showOnlyNew) {
      rows = rows.filter((t) => t.isNew);
    }

    return [...rows].sort((a, b) => sortRows(a, b, sort));
  }, [tasks, filters, sort, showOnlyNew]);

  // Nav badge: "new since you last looked" tasks visible to current user
  // (isNew + Open + assigned-to-me or unassigned).
  useEffect(() => {
    const count = tasks.filter(
      (t) =>
        t.isNew &&
        t.status === 'Open' &&
        (t.assigneeId === CURRENT_USER_ID || t.assigneeId === null),
    ).length;
    onNewCountChange?.(count);
  }, [tasks, onNewCountChange]);

  // ── Header aggregation counts ────────────────────────────────────────────
  // Aggregations cover ALL tasks (not filtered) — same convention as buyer
  // sourcing: shape of the dataset, not the current view.
  const openTasks = tasks.filter((t) => t.status === 'Open');
  const openCount = openTasks.length;
  const priorityCount = openTasks.filter((t) => t.priority).length;
  const availableToMeCount = openTasks.filter(
    (t) => t.assigneeId === CURRENT_USER_ID || t.assigneeId === null,
  ).length;
  const totalCount = tasks.length;
  const newCount = tasks.filter(
    (t) =>
      t.isNew &&
      t.status === 'Open' &&
      (t.assigneeId === CURRENT_USER_ID || t.assigneeId === null),
  ).length;

  // ── Filter helpers ──────────────────────────────────────────────────────
  // Buyer Sourcing rule: any non-empty filter set counts as "applied".
  // The initial defaults (Status={Open}, Assignee={you, unassigned}) are
  // themselves applied filters — the FilterButton count badges show "1"
  // and "2" — so Clear Filters appears on initial load too. Clicking it
  // strips every filter to fully empty; the user can re-apply defaults
  // through the menus if they want.
  const anyFilter =
    filters.search.length > 0 ||
    filters.priority.size > 0 ||
    filters.buyers.size > 0 ||
    filters.due.size > 0 ||
    filters.status.size > 0 ||
    filters.assignees.size > 0 ||
    filters.reporters.size > 0 ||
    showOnlyNew;

  function clearAllFilters() {
    setFilters({
      search: '',
      priority: new Set(),
      buyers: new Set(),
      due: new Set(),
      status: new Set(),
      assignees: new Set(),
      reporters: new Set(),
    });
    setShowOnlyNew(false);
  }

  function toggleFilterValue<K extends keyof Filters>(key: K, value: string) {
    setFilters((prev) => {
      const set = new Set(prev[key] as Set<string>);
      if (set.has(value)) set.delete(value);
      else set.add(value);
      return { ...prev, [key]: set } as Filters;
    });
  }

  function clearFilterKey<K extends keyof Filters>(key: K) {
    setFilters((prev) => ({ ...prev, [key]: new Set() } as Filters));
  }

  // ── Selection handlers ──────────────────────────────────────────────────
  const allVisibleSelected =
    visibleTasks.length > 0 && visibleTasks.every((t) => selectedIds.has(t.id));
  const someVisibleSelected =
    visibleTasks.some((t) => selectedIds.has(t.id)) && !allVisibleSelected;

  function toggleAllVisible() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        visibleTasks.forEach((t) => next.delete(t.id));
      } else {
        visibleTasks.forEach((t) => next.add(t.id));
      }
      return next;
    });
  }

  function toggleRow(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  // ── Task update handlers ────────────────────────────────────────────────
  function patchTask(id: string, patch: Partial<Task>) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  function patchTasks(ids: string[], patch: Partial<Task>) {
    setTasks((prev) => prev.map((t) => (ids.includes(t.id) ? { ...t, ...patch } : t)));
  }

  function closeTaskInline(id: string) {
    patchTask(id, { status: 'Done' });
    setSnack('Task marked as done');
  }

  function openPanel(task: Task) {
    setIsCreating(false);
    setPanelTaskId(task.id);
    setPanelDraft(task);
  }

  function openCreatePanel() {
    setIsCreating(true);
    setPanelTaskId(null);
    setPanelDraft({
      id: 'new',
      description: '',
      priority: false,
      buyerId: null,
      dueDate: null,
      status: 'Open',
      assigneeId: null,
      reporterId: CURRENT_USER_ID,
      isNew: false,
      createdAt: TODAY.toISOString().slice(0, 10),
    });
  }

  function closePanel() {
    setPanelTaskId(null);
    setPanelDraft(null);
    setIsCreating(false);
  }

  const currentPanelTask = panelTaskId ? tasks.find((t) => t.id === panelTaskId) ?? null : null;
  const panelHasEdits =
    !!panelDraft &&
    !!currentPanelTask &&
    JSON.stringify(panelDraft) !== JSON.stringify(currentPanelTask);

  function savePanel() {
    if (!panelTaskId || !panelDraft) return;
    patchTask(panelTaskId, panelDraft);
    setSnack('Changes saved');
  }

  function saveNewTask() {
    if (!panelDraft || panelDraft.description.trim().length === 0) return;
    const newTask: Task = {
      ...panelDraft,
      id: `t-new-${Date.now()}`,
      description: panelDraft.description.trim(),
    };
    setTasks((prev) => [newTask, ...prev]);
    setSnack('Task created');
    closePanel();
  }

  function cancelPanelEdits() {
    if (currentPanelTask) setPanelDraft(currentPanelTask);
  }

  function toggleTaskStatus(task: Task) {
    const next: TaskStatus = task.status === 'Open' ? 'Done' : 'Open';
    patchTask(task.id, { status: next });
    setPanelDraft((draft) => (draft ? { ...draft, status: next } : draft));
    setSnack(next === 'Done' ? 'Task marked as done' : 'Task reopened');
  }

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, bgcolor: 'background.default' }}>
      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      <Box sx={{ flexShrink: 0, px: 4, pt: 2.5, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={3}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: 0.4, color: 'text.secondary', mb: 0.5 }}>
              Task manager
            </Typography>
            <Typography variant="h4" sx={{ fontSize: 24, fontWeight: 600, lineHeight: 1.334, color: 'text.primary', m: 0 }}>
              {PROJECT_NAME}
            </Typography>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', color: 'text.secondary' }}>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>{openCount}</Box> open tasks
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>{priorityCount}</Box> priority
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>{availableToMeCount}</Box> available to me
              </Typography>
              {newCount > 0 && (
                <>
                  <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
                  <HaloChip
                    color="primary"
                    label={`${newCount} new since you last looked`}
                    onClick={() => {
                      clearAllFilters();
                      setShowOnlyNew(true);
                      setSnack(`Filtered to ${newCount} new tasks since you last looked`);
                    }}
                    sx={{ cursor: 'pointer', height: 28, fontSize: 13 }}
                  />
                </>
              )}
            </Stack>
          </Box>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexShrink: 0 }}>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<FontAwesomeIcon icon={faFileExcel} style={{ fontSize: 13 }} />}
              onClick={() => setSnack('Exported to Excel')}
            >
              Export to Excel
            </Button>
            <Button
              variant="contained"
              startIcon={<FontAwesomeIcon icon={faPlus} />}
              onClick={openCreatePanel}
              sx={{ textTransform: 'none' }}
            >
              Add task
            </Button>
          </Stack>
        </Stack>
      </Box>

      {/* ── FILTERS ────────────────────────────────────────────────────── */}
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexShrink: 0, px: 4, py: 2, flexWrap: 'wrap', gap: 1 }}>
        <HaloTextField
          placeholder="Search tasks"
          value={filters.search}
          onChange={(v) => setFilters((f) => ({ ...f, search: v }))}
          sx={{ width: 280 }}
          startAdornment={
            <Box sx={{ color: 'text.secondary', display: 'flex', mr: 1 }}>
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </Box>
          }
          endAdornment={
            filters.search ? (
              <IconButton size="small" onClick={() => setFilters((f) => ({ ...f, search: '' }))} sx={{ color: 'text.secondary' }}>
                <FontAwesomeIcon icon={faXmark} size="xs" />
              </IconButton>
            ) : undefined
          }
        />

        <FilterButton label="Priority" count={filters.priority.size} onClick={(e) => setPriorityAnchor(e.currentTarget)} />
        <FilterButton label="Buyer" count={filters.buyers.size} onClick={(e) => setBuyerAnchor(e.currentTarget)} />
        <FilterButton label="Due date" count={filters.due.size} onClick={(e) => setDueAnchor(e.currentTarget)} />
        <FilterButton label="Status" count={filters.status.size} onClick={(e) => setStatusAnchor(e.currentTarget)} />
        <FilterButton label="Assignee" count={filters.assignees.size} onClick={(e) => setAssigneeAnchor(e.currentTarget)} />
        <FilterButton label="Reporter" count={filters.reporters.size} onClick={(e) => setReporterAnchor(e.currentTarget)} />

        <Box sx={{ flex: 1 }} />

        {anyFilter && (
          <Button
            variant="text"
            color="inherit"
            startIcon={<FontAwesomeIcon icon={faXmark} />}
            onClick={clearAllFilters}
          >
            Clear Filters
          </Button>
        )}
      </Stack>

      {/* ── FILTER MENUS ───────────────────────────────────────────────── */}
      <FilterListMenu
        anchorEl={priorityAnchor}
        onClose={() => setPriorityAnchor(null)}
        items={PRIORITY_OPTIONS.map((o) => ({
          value: o.value,
          label: o.label,
          count: tasks.filter((t) => (t.priority ? 'true' : 'false') === o.value).length,
        }))}
        selected={filters.priority as Set<string>}
        onToggle={(v) => toggleFilterValue('priority', v)}
        onClear={() => clearFilterKey('priority')}
      />
      <FilterListMenu
        anchorEl={buyerAnchor}
        onClose={() => setBuyerAnchor(null)}
        items={[
          {
            value: 'unassigned',
            label: 'Unassigned',
            count: tasks.filter((t) => t.buyerId === null).length,
          },
          ...sortedBuyers.map((b) => ({
            value: b.id,
            label: b.name,
            count: tasks.filter((t) => t.buyerId === b.id).length,
          })),
        ]}
        dividerAfter={['unassigned']}
        selected={filters.buyers}
        onToggle={(v) => toggleFilterValue('buyers', v)}
        onClear={() => clearFilterKey('buyers')}
      />
      <FilterListMenu
        anchorEl={dueAnchor}
        onClose={() => setDueAnchor(null)}
        items={DUE_BUCKETS.map((b) => ({
          value: b,
          label: b,
          count: tasks.filter((t) => dueBucketFor(t.dueDate) === b).length,
        }))}
        selected={filters.due as Set<string>}
        onToggle={(v) => toggleFilterValue('due', v)}
        onClear={() => clearFilterKey('due')}
      />
      <FilterListMenu
        anchorEl={statusAnchor}
        onClose={() => setStatusAnchor(null)}
        items={STATUS_OPTIONS.map((s) => ({
          value: s,
          label: s,
          count: tasks.filter((t) => t.status === s).length,
        }))}
        selected={filters.status as Set<string>}
        onToggle={(v) => toggleFilterValue('status', v)}
        onClear={() => clearFilterKey('status')}
      />
      <FilterListMenu
        anchorEl={assigneeAnchor}
        onClose={() => setAssigneeAnchor(null)}
        items={buildAssigneeFilterItems(tasks)}
        dividerAfter={[CURRENT_USER_ID, 'unassigned']}
        selected={filters.assignees}
        onToggle={(v) => toggleFilterValue('assignees', v)}
        onClear={() => clearFilterKey('assignees')}
      />
      <FilterListMenu
        anchorEl={reporterAnchor}
        onClose={() => setReporterAnchor(null)}
        items={reporterOrderedIds.map((id) => {
          const u = USERS.find((u) => u.id === id)!;
          return {
            value: id,
            label: id === CURRENT_USER_ID ? `${userFullName(u)} (you)` : userFullName(u),
            count: tasks.filter((t) => t.reporterId === id).length,
          };
        })}
        selected={filters.reporters}
        onToggle={(v) => toggleFilterValue('reporters', v)}
        onClear={() => clearFilterKey('reporters')}
      />

      {/* ── BULK OPERATION PANEL (conditional) ──────────────────────────── */}
      <Box
        sx={{
          flexShrink: 0,
          overflow: 'hidden',
          maxHeight: selectedIds.size > 0 ? 80 : 0,
          transition: 'max-height 200ms ease-out',
          bgcolor: 'grey.900',
          color: 'common.white',
        }}
      >
        <BulkOperationPanel
          selectedCount={selectedIds.size}
          onApply={(patch) => {
            patchTasks(Array.from(selectedIds), patch);
            const n = selectedIds.size;
            setSnack(`Updated ${n} task${n === 1 ? '' : 's'}`);
            clearSelection();
          }}
          onClear={clearSelection}
        />
      </Box>

      {/* ── TABLE ──────────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
        <Table size="small" stickyHeader sx={{ '& th, & td': { borderColor: 'divider' } }}>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" sx={{ bgcolor: 'background.default', pl: 4 }}>
                <Checkbox
                  size="small"
                  checked={allVisibleSelected}
                  indeterminate={someVisibleSelected}
                  onChange={toggleAllVisible}
                />
              </TableCell>
              <SortHeader label="Task" k="description" sort={sort} onSort={setSort} />
              <SortHeader label="Priority" k="priority" sort={sort} onSort={setSort} align="center" />
              <SortHeader label="Buyer" k="buyer" sort={sort} onSort={setSort} />
              <SortHeader label="Due" k="dueDate" sort={sort} onSort={setSort} />
              <SortHeader label="Status" k="status" sort={sort} onSort={setSort} />
              <SortHeader label="Assignee" k="assignee" sort={sort} onSort={setSort} align="center" />
              <TableCell sx={{ bgcolor: 'background.default', width: 60, pr: 2 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleTasks.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} sx={{ textAlign: 'center', py: 6, color: 'text.secondary', border: 'none' }}>
                  <Typography variant="body2">No tasks match your filters.</Typography>
                </TableCell>
              </TableRow>
            )}
            {visibleTasks.map((task) => {
              const assignee = userById(task.assigneeId, USERS);
              const isDone = task.status === 'Done';
              const overdue = task.status === 'Open' && isOverdue(task.dueDate);
              const canClose =
                task.status === 'Open' &&
                (task.assigneeId === CURRENT_USER_ID || task.assigneeId === null);
              const checked = selectedIds.has(task.id);

              // Done rows fade ONLY the task description column to
              // text.secondary. Priority flag, buyer and due-date cells
              // keep their normal contrast — the Done status pill is the
              // signal, the dim description is the reinforcement.
              const descriptionColor = isDone ? 'text.secondary' : 'text.primary';

              return (
                <TableRow
                  key={task.id}
                  hover
                  selected={checked}
                  onClick={() => openPanel(task)}
                  sx={{
                    cursor: 'pointer',
                    '& .row-action': { opacity: 0 },
                    '&:hover .row-action': { opacity: 1 },
                  }}
                >
                  <TableCell padding="checkbox" sx={{ pl: 4 }} onClick={(e) => e.stopPropagation()}>
                    <Checkbox size="small" checked={checked} onChange={() => toggleRow(task.id)} />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 480 }}>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%' }}>
                      <Typography
                        variant="body2"
                        sx={{
                          color: descriptionColor,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          fontWeight: task.isNew ? 500 : 400,
                          minWidth: 0,
                          flex: 1,
                        }}
                      >
                        {task.description}
                      </Typography>
                      {task.isNew && (
                        <HaloChip
                          size="small"
                          color="primary"
                          label="New"
                          sx={{ ml: 'auto', flexShrink: 0 }}
                        />
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell align="center">
                    {task.priority ? (
                      <Tooltip title="High priority">
                        <Box component="span" sx={{ color: 'warning.main', display: 'inline-flex' }}>
                          <FontAwesomeIcon icon={faFlagSolid} fontSize={14} />
                        </Box>
                      </Tooltip>
                    ) : (
                      <Tooltip title="No priority">
                        <Box component="span" sx={{ color: 'text.disabled', display: 'inline-flex' }}>
                          <FontAwesomeIcon icon={faFlag} fontSize={14} />
                        </Box>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{ color: task.buyerId ? 'text.primary' : 'text.secondary' }}
                    >
                      {buyerName(task.buyerId, BUYERS)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{
                        color: overdue
                          ? 'error.main'
                          : task.dueDate
                            ? 'text.primary'
                            : 'text.secondary',
                        fontWeight: overdue ? 500 : 400,
                      }}
                    >
                      {relativeDueLabel(task.dueDate)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusPill status={task.status} />
                  </TableCell>
                  <TableCell align="center">
                    {/* Box wrapper because Avatar is display: flex — text-align
                        on the cell doesn't centre it. */}
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                      <AssigneeAvatar user={assignee} />
                    </Box>
                  </TableCell>
                  <TableCell align="right" sx={{ width: 60, pr: 2 }} onClick={(e) => e.stopPropagation()}>
                    {canClose && (
                      <Tooltip title="Mark as done">
                        <IconButton
                          size="small"
                          className="row-action"
                          onClick={() => closeTaskInline(task.id)}
                        >
                          <FontAwesomeIcon icon={faCheck} fontSize={14} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>

      {/* ── FOOTER ─────────────────────────────────────────────────────── */}
      <Stack
        direction="row"
        justifyContent="space-between"
        sx={{
          flexShrink: 0, px: 4, py: 1.25,
          borderTop: 1, borderColor: 'divider',
          fontSize: 13, color: 'text.secondary',
        }}
      >
        <Typography variant="caption" sx={{ fontSize: 13 }}>
          {visibleTasks.length} of {totalCount} tasks shown
        </Typography>
        <Typography variant="caption" sx={{ fontSize: 13 }}>
          Sorted by {sortLabel(sort.key)} ({sortDirLabel(sort)})
        </Typography>
      </Stack>

      {/* ── TASK MGMT. PANEL (drawer) ──────────────────────────────────── */}
      <Drawer
        anchor="right"
        open={!!currentPanelTask || isCreating}
        onClose={closePanel}
        PaperProps={{ sx: { width: 480, bgcolor: 'background.paper' } }}
      >
        {(currentPanelTask || isCreating) && panelDraft && (
          <TaskPanel
            task={currentPanelTask}
            draft={panelDraft}
            isCreating={isCreating}
            onChange={setPanelDraft}
            onClose={closePanel}
            hasEdits={isCreating ? panelDraft.description.trim().length > 0 : panelHasEdits}
            onSave={isCreating ? saveNewTask : savePanel}
            onCancel={isCreating ? closePanel : cancelPanelEdits}
            onToggleStatus={() => currentPanelTask && toggleTaskStatus(currentPanelTask)}
          />
        )}
      </Drawer>

      {/* ── SNACKBAR ──────────────────────────────────────────────────── */}
      <HaloSnackbar
        open={!!snack}
        onClose={() => setSnack(null)}
        message={snack ?? ''}
        autoHideDuration={3200}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

// ── Sort header cell ──────────────────────────────────────────────────────

interface SortHeaderProps {
  sort: SortState;
  k: SortKey;
  label: string;
  onSort: (s: SortState) => void;
  align?: 'left' | 'center' | 'right';
}

function SortHeader({ sort, k, label, onSort, align = 'left' }: SortHeaderProps) {
  const isActive = sort.key === k;
  return (
    <TableCell
      onClick={() => onSort({ key: k, dir: isActive && sort.dir === 'asc' ? 'desc' : 'asc' })}
      align={align}
      sx={{
        cursor: 'pointer',
        userSelect: 'none',
        bgcolor: 'background.default',
        color: 'text.primary',
        fontWeight: 600,
        '&:hover': { color: 'primary.main' },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ display: 'inline-flex' }}>
        <span>{label}</span>
        {isActive && (
          <Box component="span" sx={{ fontSize: 12, color: 'text.secondary' }}>
            {sort.dir === 'asc' ? '↑' : '↓'}
          </Box>
        )}
      </Stack>
    </TableCell>
  );
}

// ── Filter button ─────────────────────────────────────────────────────────

interface FilterButtonProps {
  label: string;
  count?: number;
  badge?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

function FilterButton({ label, count, badge, onClick }: FilterButtonProps) {
  const active = badge !== undefined || (count !== undefined && count > 0);
  const display = badge ?? (count && count > 0 ? String(count) : undefined);
  return (
    <Button
      variant="outlined"
      color="inherit"
      onClick={onClick}
      endIcon={<FontAwesomeIcon icon={faChevronDown} />}
      sx={{
        minWidth: 110,
        justifyContent: 'space-between',
        fontWeight: 300,
        color: 'text.primary',
        borderColor: active ? 'primary.main' : undefined,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <span>{label}</span>
        {display !== undefined && (
          <Box
            component="span"
            sx={{
              // Outlined count chip — matches Q&A: Outreach 2.0 filter row.
              // Inline-flex centring is the only reliable way to make
              // numerals sit dead-centre in a small circle.
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 18,
              height: 18,
              px: 0.625,
              borderRadius: 100,
              border: 1,
              borderColor: 'primary.main',
              color: 'primary.main',
              fontSize: 11,
              fontWeight: 500,
              lineHeight: 1,
              boxSizing: 'border-box',
            }}
          >
            {display}
          </Box>
        )}
      </Stack>
    </Button>
  );
}

// ── Filter list menu (matches buyer sourcing FilterListMenu) ──────────────

interface FilterListMenuProps {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  items: Array<{ value: string; label: string; count: number }>;
  selected: Set<string>;
  onToggle: (v: string) => void;
  onClear: () => void;
  /** Values after which to render a divider line. */
  dividerAfter?: string[];
}

function FilterListMenu({
  anchorEl,
  onClose,
  items,
  selected,
  onToggle,
  onClear,
  dividerAfter = [],
}: FilterListMenuProps) {
  return (
    <HaloMenu anchorEl={anchorEl} open={!!anchorEl} onClose={onClose}>
      <Box sx={{ minWidth: 260, maxHeight: 420, overflowY: 'auto' }}>
        {items.map((it) => (
          <Box key={it.value}>
            <Box
              onClick={() => onToggle(it.value)}
              sx={{
                display: 'flex', alignItems: 'center', gap: 1.25,
                px: 2, py: 1, minHeight: 36, cursor: 'pointer',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Checkbox size="small" checked={selected.has(it.value)} sx={{ p: 0 }} />
              <Typography variant="body2" sx={{ flex: 1, fontWeight: 300 }}>{it.label}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>{it.count}</Typography>
            </Box>
            {dividerAfter.includes(it.value) && <Divider sx={{ my: 0.5 }} />}
          </Box>
        ))}
        {selected.size > 0 && (
          <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 0.5, pt: 0.5, px: 1 }}>
            <Button size="small" onClick={onClear} sx={{ color: 'text.primary' }}>
              Clear
            </Button>
          </Box>
        )}
      </Box>
    </HaloMenu>
  );
}

// ── Status pill, priority flag, assignee avatar ──────────────────────────

function StatusPill({ status }: { status: TaskStatus }) {
  if (status === 'Open') {
    return <HaloChip label="Open" size="small" color="info" variant="outlined" sx={{ height: 22 }} />;
  }
  return <HaloChip label="Done" size="small" color="success" variant="outlined" sx={{ height: 22 }} />;
}

function AssigneeAvatar({ user, size = 24 }: { user: typeof USERS[number] | null; size?: number }) {
  if (!user) return <UnassignedAvatar size={size} />;
  return (
    <Tooltip title={userFullName(user)}>
      <Avatar
        sx={{
          width: size,
          height: size,
          fontSize: size <= 22 ? 10 : 11,
          fontWeight: 500,
          bgcolor: user.avatarColor,
          color: 'common.white',
          letterSpacing: 0.5,
        }}
      >
        {userInitials(user)}
      </Avatar>
    </Tooltip>
  );
}

function UnassignedAvatar({ size = 24 }: { size?: number }) {
  return (
    <Tooltip title="Unassigned">
      <Avatar
        sx={{
          width: size,
          height: size,
          bgcolor: 'action.hover',
          color: 'text.secondary',
        }}
      >
        <FontAwesomeIcon icon={faUser} fontSize={size <= 22 ? 10 : 12} />
      </Avatar>
    </Tooltip>
  );
}

// ── Bulk operation panel ─────────────────────────────────────────────────

interface BulkPatch {
  priority?: boolean;
  buyerId?: string | null;
  dueDate?: string | null;
  status?: TaskStatus;
  assigneeId?: string | null;
}

interface BulkOperationPanelProps {
  selectedCount: number;
  onApply: (patch: Partial<Task>) => void;
  onClear: () => void;
}

function BulkOperationPanel({ selectedCount, onApply, onClear }: BulkOperationPanelProps) {
  const [patch, setPatch] = useState<BulkPatch>({});
  const hasChanges = Object.keys(patch).length > 0;

  function apply() {
    onApply(patch as Partial<Task>);
    setPatch({});
  }

  return (
    <Stack direction="row" spacing={1.25} alignItems="center" sx={{ px: 4, height: 80, flexWrap: 'wrap' }}>
      <Typography variant="body2" sx={{ fontWeight: 500, mr: 0.5 }}>
        {selectedCount} {selectedCount === 1 ? 'task' : 'tasks'} selected
      </Typography>

      <BulkSelect
        label="Priority"
        value={patch.priority === undefined ? '' : patch.priority ? 'true' : 'false'}
        onChange={(v) => {
          if (v === '') {
            const { priority: _omit, ...rest } = patch;
            setPatch(rest);
          } else {
            setPatch({ ...patch, priority: v === 'true' });
          }
        }}
        options={[
          { value: 'true', label: 'High priority' },
          { value: 'false', label: 'No priority' },
        ]}
      />
      <BulkSelect
        label="Buyer"
        value={patch.buyerId === undefined ? '' : (patch.buyerId ?? 'unassigned')}
        onChange={(v) => {
          if (v === '') {
            const { buyerId: _omit, ...rest } = patch;
            setPatch(rest);
          } else {
            setPatch({ ...patch, buyerId: v === 'unassigned' ? null : v });
          }
        }}
        options={[
          { value: 'unassigned', label: 'Unassigned' },
          ...sortedBuyers.map((b) => ({ value: b.id, label: b.name })),
        ]}
      />
      <Box sx={{ minWidth: 160 }}>
        <HaloDatePicker
          label=""
          value={patch.dueDate !== undefined && patch.dueDate ? dayjs(patch.dueDate) : null}
          onChange={(v: Dayjs | null) =>
            setPatch({ ...patch, dueDate: v ? v.format('YYYY-MM-DD') : null })
          }
          slotProps={{
            textField: { size: 'small', placeholder: 'Due date', sx: { width: '100%', bgcolor: 'common.white', borderRadius: 1 } },
          }}
        />
      </Box>
      <BulkSelect
        label="Status"
        value={patch.status ?? ''}
        onChange={(v) => {
          if (v === '') {
            const { status: _omit, ...rest } = patch;
            setPatch(rest);
          } else {
            setPatch({ ...patch, status: v as TaskStatus });
          }
        }}
        options={STATUS_OPTIONS.map((s) => ({ value: s, label: s }))}
      />
      <BulkSelect
        label="Assignee"
        value={patch.assigneeId === undefined ? '' : (patch.assigneeId ?? 'unassigned')}
        onChange={(v) => {
          if (v === '') {
            const { assigneeId: _omit, ...rest } = patch;
            setPatch(rest);
          } else {
            setPatch({ ...patch, assigneeId: v === 'unassigned' ? null : v });
          }
        }}
        options={assigneeOptionsFlat()}
      />

      <Box sx={{ flex: 1 }} />

      <Button variant="contained" size="small" disabled={!hasChanges} onClick={apply} sx={{ textTransform: 'none' }}>
        Apply
      </Button>
      <Tooltip title="Clear selection">
        <IconButton size="small" onClick={onClear} sx={{ color: 'common.white' }}>
          <FontAwesomeIcon icon={faXmark} fontSize={14} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

function assigneeOptionsFlat(): Array<{ value: string; label: string }> {
  return assigneeOrderedIds
    .filter((id): id is string => id !== 'divider')
    .map((id) => {
      if (id === 'unassigned') return { value: 'unassigned', label: 'Unassigned' };
      const u = USERS.find((u) => u.id === id)!;
      return {
        value: id,
        label: id === CURRENT_USER_ID ? `${userFullName(u)} (you)` : userFullName(u),
      };
    });
}

interface BulkSelectProps {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (next: string) => void;
}

function BulkSelect({ label, value, options, onChange }: BulkSelectProps) {
  return (
    <Select
      displayEmpty
      value={value}
      onChange={(e) => onChange(e.target.value as string)}
      size="small"
      IconComponent={ChevronDownIcon}
      sx={{
        minWidth: 140,
        bgcolor: 'common.white',
        '& .MuiSelect-select': { py: 0.75, fontSize: 14, pr: '32px !important' },
        '& .MuiSelect-icon': {
          right: '10px',
          top: '50%',
          transform: 'translateY(-50%)',
          transition: 'transform 200ms ease',
          color: 'text.secondary',
          fontSize: '12px',
          display: 'flex',
          alignItems: 'center',
        },
        '& .MuiSelect-iconOpen': { transform: 'translateY(-50%) rotate(180deg)' },
      }}
      renderValue={(v) => {
        if (!v) return <Box component="span" sx={{ color: 'text.secondary' }}>{label}</Box>;
        const opt = options.find((o) => o.value === v);
        return (
          <Box component="span" sx={{ color: 'text.primary' }}>
            <Box component="span" sx={{ color: 'text.secondary' }}>{label}: </Box>
            {opt?.label ?? String(v)}
          </Box>
        );
      }}
      MenuProps={{ PaperProps: { sx: { maxHeight: 360, mt: 0.5 } } }}
    >
      <MenuItem value="" sx={{ py: 0.75 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>No change</Typography>
      </MenuItem>
      {options.map((opt) => (
        <MenuItem key={opt.value} value={opt.value} sx={{ py: 0.75 }}>
          <Typography variant="body2">{opt.label}</Typography>
        </MenuItem>
      ))}
    </Select>
  );
}

// ── Task management panel ────────────────────────────────────────────────

interface TaskPanelProps {
  task: Task | null;
  draft: Task;
  isCreating?: boolean;
  onChange: (draft: Task) => void;
  onClose: () => void;
  hasEdits: boolean;
  onSave: () => void;
  onCancel: () => void;
  onToggleStatus: () => void;
}

function TaskPanel({ task, draft, isCreating = false, onChange, onClose, hasEdits, onSave, onCancel, onToggleStatus }: TaskPanelProps) {
  const reporter = userById(draft.reporterId, USERS);
  // Header title — live-updates from the draft description so typing in
  // the description field flows into the panel title. Falls back to "Add
  // a new task" while empty in create mode. Same primary-text styling in
  // both edit and create mode.
  const headerTitle = draft.description.trim().length > 0
    ? draft.description
    : (isCreating ? 'Add a new task' : '');

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header — live-updating title (mirrors draft.description while editing). */}
      <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1 }}>
        <Tooltip title={headerTitle.length > 50 ? headerTitle : ''} placement="bottom-start">
          <Typography
            variant="subtitle1"
            color="text.primary"
            sx={{
              flex: 1,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {headerTitle}
          </Typography>
        </Tooltip>
        <HaloIconButton size="small" onClick={onClose}>
          <FontAwesomeIcon icon={faXmark} fontSize={16} />
        </HaloIconButton>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2.5 }}>
        <Stack spacing={2.5}>
          <FieldRow label="Description">
            <HaloTextField
              value={draft.description}
              onChange={(v) => onChange({ ...draft, description: v })}
              multiline
              minRows={2}
              fullWidth
            />
          </FieldRow>

          <FieldRow label="Priority">
            <Select
              value={draft.priority ? 'true' : 'false'}
              onChange={(e) => onChange({ ...draft, priority: e.target.value === 'true' })}
              size="small"
              fullWidth
              IconComponent={ChevronDownIcon}
              renderValue={(v) => (
                <Typography variant="body2">
                  {v === 'true' ? 'High priority' : 'No priority'}
                </Typography>
              )}
              sx={HALO_SELECT_SX}
              MenuProps={HALO_SELECT_MENU_PROPS}
            >
              <MenuItem value="true">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box component="span" sx={{ color: 'warning.main', display: 'inline-flex' }}>
                    <FontAwesomeIcon icon={faFlagSolid} fontSize={12} />
                  </Box>
                  <Typography variant="body2">High priority</Typography>
                </Stack>
              </MenuItem>
              <MenuItem value="false">
                <Typography variant="body2">No priority</Typography>
              </MenuItem>
            </Select>
          </FieldRow>

          <FieldRow label="Buyer">
            <Select
              value={draft.buyerId ?? 'unassigned'}
              onChange={(e) =>
                onChange({
                  ...draft,
                  buyerId: e.target.value === 'unassigned' ? null : (e.target.value as string),
                })
              }
              size="small"
              fullWidth
              IconComponent={ChevronDownIcon}
              sx={HALO_SELECT_SX}
              MenuProps={HALO_SELECT_MENU_PROPS}
            >
              <MenuItem value="unassigned">
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>Unassigned</Typography>
              </MenuItem>
              <Divider sx={{ my: 0.5 }} />
              {sortedBuyers.map((b) => (
                <MenuItem key={b.id} value={b.id}>
                  <Typography variant="body2">{b.name}</Typography>
                </MenuItem>
              ))}
            </Select>
          </FieldRow>

          <FieldRow label="Due date">
            <HaloDatePicker
              value={draft.dueDate ? dayjs(draft.dueDate) : null}
              onChange={(v: Dayjs | null) =>
                onChange({ ...draft, dueDate: v ? v.format('YYYY-MM-DD') : null })
              }
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  placeholder: 'No due date',
                  // Match the Select fields: 8px radius (theme default)
                  // instead of HaloDatePicker's spec-required 4px, and
                  // identical input padding so all field rows are the
                  // same height.
                  sx: {
                    '& .MuiOutlinedInput-root': { borderRadius: 1 },
                    '& .MuiOutlinedInput-input': { py: '6.5px', fontSize: 14 },
                  },
                },
                // Clear button lives in the picker popup's footer, separated
                // by a top divider — matches the Buyer Sourcing FilterListMenu
                // "Clear" pattern (text button, text.primary).
                actionBar: {
                  actions: ['clear'],
                  sx: {
                    borderTop: 1,
                    borderColor: 'divider',
                    px: 1,
                    py: 0.5,
                    justifyContent: 'flex-start',
                    '& .MuiButton-root': {
                      color: 'text.primary',
                      textTransform: 'none',
                      fontWeight: 400,
                    },
                  },
                },
              }}
            />
          </FieldRow>

          <FieldRow label="Status">
            <Select
              value={draft.status}
              onChange={(e) => onChange({ ...draft, status: e.target.value as TaskStatus })}
              size="small"
              fullWidth
              IconComponent={ChevronDownIcon}
              sx={HALO_SELECT_SX}
              MenuProps={HALO_SELECT_MENU_PROPS}
            >
              {STATUS_OPTIONS.map((s) => (
                <MenuItem key={s} value={s}>
                  <Typography variant="body2">{s}</Typography>
                </MenuItem>
              ))}
            </Select>
          </FieldRow>

          <FieldRow label="Assignee">
            <Select
              value={draft.assigneeId ?? 'unassigned'}
              onChange={(e) =>
                onChange({
                  ...draft,
                  assigneeId: e.target.value === 'unassigned' ? null : (e.target.value as string),
                })
              }
              size="small"
              fullWidth
              IconComponent={ChevronDownIcon}
              sx={HALO_SELECT_SX}
              MenuProps={HALO_SELECT_MENU_PROPS}
              renderValue={(v) => {
                if (v === 'unassigned') return <Typography variant="body2" sx={{ color: 'text.secondary' }}>Unassigned</Typography>;
                const u = USERS.find((u) => u.id === v);
                if (!u) return null;
                return (
                  <Typography variant="body2">
                    {u.id === CURRENT_USER_ID ? `${userFullName(u)} (you)` : userFullName(u)}
                  </Typography>
                );
              }}
            >
              {assigneeOrderedIds.map((id, i) => {
                if (id === 'divider') return <Divider key={`d-${i}`} sx={{ my: 0.5 }} />;
                if (id === 'unassigned') {
                  return (
                    <MenuItem key="unassigned" value="unassigned">
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Unassigned</Typography>
                    </MenuItem>
                  );
                }
                const u = USERS.find((u) => u.id === id)!;
                return (
                  <MenuItem key={id} value={id}>
                    <Typography variant="body2">
                      {u.id === CURRENT_USER_ID ? `${userFullName(u)} (you)` : userFullName(u)}
                    </Typography>
                  </MenuItem>
                );
              })}
            </Select>
          </FieldRow>

          {/* Reporter row is read-only history — only meaningful in edit
              mode. In create mode the reporter would always be the current
              user and the relative date would be "Today", so we hide the
              whole row to keep the new-task form focused. */}
          {!isCreating && (
            <FieldRow label="Reporter">
              <Stack direction="row" alignItems="center" spacing={1} sx={{ minHeight: 36 }}>
                {reporter ? (
                  <>
                    <AssigneeAvatar user={reporter} size={24} />
                    <Typography variant="body2">{userFullName(reporter)}</Typography>
                    <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
                    <Tooltip title={fmtDateLong(draft.createdAt)} placement="top">
                      <Typography
                        variant="body2"
                        sx={{ color: 'text.secondary', cursor: 'default' }}
                      >
                        {relativeDueLabel(draft.createdAt)}
                      </Typography>
                    </Tooltip>
                  </>
                ) : (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>—</Typography>
                )}
              </Stack>
            </FieldRow>
          )}
        </Stack>
      </Box>

      {/* Sticky footer */}
      <Box
        sx={{
          px: 3,
          py: 2,
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          position: 'sticky',
          bottom: 0,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between">
          {/* Status toggle — only on existing tasks. In create mode the
              task doesn't exist yet, so there's nothing to mark-as-done.
              Edit mode: primary "Mark as done" closes the panel after
              flipping; secondary "Reopen task" keeps the panel open. */}
          {!isCreating && task ? (
            task.status === 'Open' ? (
              <Button
                variant="contained"
                startIcon={<FontAwesomeIcon icon={faCheck} />}
                onClick={() => { onToggleStatus(); onClose(); }}
                sx={{ textTransform: 'none' }}
              >
                Mark as done
              </Button>
            ) : (
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<FontAwesomeIcon icon={faRotateLeft} />}
                onClick={onToggleStatus}
                sx={{ textTransform: 'none', borderColor: 'divider', color: 'text.primary' }}
              >
                Reopen task
              </Button>
            )
          ) : (
            // Placeholder keeps the right-aligned button cluster anchored
            // to the right of the footer in create mode.
            <Box />
          )}

          {/* Edit actions — disabled until there's something to save
              (any field changed in edit mode; non-empty description in
              create mode). Cancel resets the draft in edit mode, closes
              the panel in create mode. */}
          <Stack direction="row" spacing={1.5}>
            <Button
              variant="text"
              color="inherit"
              disabled={!isCreating && !hasEdits}
              onClick={onCancel}
              sx={{ textTransform: 'none' }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              disabled={!hasEdits}
              onClick={onSave}
              sx={{ textTransform: 'none' }}
            >
              Save
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography
        variant="body2"
        sx={{ display: 'block', mb: 0.75, color: 'text.secondary', fontWeight: 400 }}
      >
        {label}
      </Typography>
      {children}
    </Box>
  );
}

// ── Assignee filter items helper (current-user + Unassigned + alphabetical) ──

function buildAssigneeFilterItems(tasks: Task[]) {
  return assigneeOrderedIds
    .filter((id): id is string => id !== 'divider')
    .map((id) => {
      if (id === 'unassigned') {
        return {
          value: 'unassigned',
          label: 'Unassigned',
          count: tasks.filter((t) => t.assigneeId === null).length,
        };
      }
      const u = USERS.find((u) => u.id === id)!;
      return {
        value: id,
        label: id === CURRENT_USER_ID ? `${userFullName(u)} (you)` : userFullName(u),
        count: tasks.filter((t) => t.assigneeId === id).length,
      };
    });
}

// ── Sort helpers ──────────────────────────────────────────────────────────

function sortRows(a: Task, b: Task, sort: SortState): number {
  const { key, dir } = sort;
  const mult = dir === 'asc' ? 1 : -1;

  if (key === 'description') {
    return mult * a.description.localeCompare(b.description);
  }
  if (key === 'priority') {
    if (a.priority === b.priority) return secondarySort(a, b);
    return mult * (a.priority ? -1 : 1);
  }
  if (key === 'buyer') {
    // Group "unassigned" outside of the buyer sort: always sinks to the bottom.
    const aUn = a.buyerId == null;
    const bUn = b.buyerId == null;
    if (aUn && bUn) return secondarySort(a, b);
    if (aUn) return 1;
    if (bUn) return -1;
    return mult * buyerName(a.buyerId, BUYERS).localeCompare(buyerName(b.buyerId, BUYERS));
  }
  if (key === 'dueDate') {
    // Sort strictly on the underlying timestamp — `Date.getTime()` of the
    // task's dueDate — NOT on the relative label rendered in the cell
    // ("Today" / "Yesterday" / "2 days ago" / etc.). Tasks with no due
    // date sink to the bottom regardless of sort direction. Tasks with
    // the same dueDate are tie-broken by priority (high first), then
    // assignee A→Z (Unassigned last).
    const aTs = a.dueDate ? new Date(a.dueDate).getTime() : null;
    const bTs = b.dueDate ? new Date(b.dueDate).getTime() : null;
    if (aTs == null && bTs == null) return dueDateTieBreak(a, b);
    if (aTs == null) return 1;
    if (bTs == null) return -1;
    if (aTs !== bTs) return mult * (aTs - bTs);
    return dueDateTieBreak(a, b);
  }
  if (key === 'status') {
    return mult * a.status.localeCompare(b.status);
  }
  if (key === 'assignee') {
    // Unassigned flips with sort direction (top in one direction, bottom in
    // the other).
    const aUn = a.assigneeId == null;
    const bUn = b.assigneeId == null;
    if (aUn && bUn) return secondarySort(a, b);
    if (aUn) return -1 * mult;
    if (bUn) return 1 * mult;
    const ua = USERS.find((u) => u.id === a.assigneeId)!;
    const ub = USERS.find((u) => u.id === b.assigneeId)!;
    return mult * userFullName(ua).localeCompare(userFullName(ub));
  }
  return 0;
}

function secondarySort(a: Task, b: Task): number {
  if (a.priority !== b.priority) return a.priority ? -1 : 1;
  if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
  if (a.dueDate) return -1;
  if (b.dueDate) return 1;
  return 0;
}

// Tie-break for the dueDate column: priority (high first), then assignee
// A→Z (Unassigned last). Used when two tasks share the same dueDate or
// when both have no dueDate at all.
function dueDateTieBreak(a: Task, b: Task): number {
  if (a.priority !== b.priority) return a.priority ? -1 : 1;
  const aUn = a.assigneeId == null;
  const bUn = b.assigneeId == null;
  if (aUn && bUn) return 0;
  if (aUn) return 1;
  if (bUn) return -1;
  const ua = USERS.find((u) => u.id === a.assigneeId)!;
  const ub = USERS.find((u) => u.id === b.assigneeId)!;
  return userFullName(ua).localeCompare(userFullName(ub));
}

function sortLabel(k: SortKey): string {
  return ({
    description: 'task',
    priority: 'priority',
    buyer: 'buyer',
    dueDate: 'due date',
    status: 'status',
    assignee: 'assignee',
  } as const)[k];
}

function sortDirLabel(s: SortState): string {
  if (s.key === 'priority') return s.dir === 'asc' ? 'high to low' : 'low to high';
  if (s.key === 'dueDate') return s.dir === 'asc' ? 'most overdue first' : 'furthest out first';
  return s.dir === 'asc' ? 'A → Z' : 'Z → A';
}
