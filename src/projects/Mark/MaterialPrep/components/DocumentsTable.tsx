/**
 * DocumentsTable — header, filters, materials table, and footer.
 * Visual language mirrors Joe's Buyer Tracker / Task Manager:
 *   • header  — caption + h4 deal name + inline stats (+ attention chip)
 *   • filters — HaloTextField + FilterButton row, no inline status line
 *   • table   — sortable headers, centered numerics, footer count + sort dir
 */
import {
  faCircleInfo,
  faMagnifyingGlass,
  faPlus,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  IconButton,
  Menu,
  Popover,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { HaloTextField } from '~/theme/halo/components';
import {
  applicableBuyerIds,
  availableBuyerIds,
  fmtRelative,
  PROJECT_USERS,
  seenByBuyerIds,
  userById,
  type BuyerTag,
  type Document,
  type DocType,
} from '../data';
import { DocTypeIcon, FilterButton, scopeChipSx, UploaderAvatar } from './atoms';

// ── Sort ───────────────────────────────────────────────────────────────
type SortKey = 'name' | 'type' | 'scope' | 'availability' | 'seen' | 'version' | 'uploaded' | 'uploader';
interface SortState { key: SortKey; dir: 'asc' | 'desc' }
const DEFAULT_SORT: SortState = { key: 'uploaded', dir: 'desc' };

const TYPE_OPTIONS: DocType[] = ['Teaser', 'CIM', 'Process Letter', 'NDA', 'Mgmt. presentation docs'];
const SCOPE_OPTIONS: BuyerTag[] = ['Generic', 'Type-specific', 'Buyer-specific'];
const AVAILABILITY_OPTIONS = [
  { value: 'available',     label: 'Buyers have access' },
  { value: 'not-available', label: 'Not yet accessible to buyers' },
] as const;
type AvailabilityValue = (typeof AVAILABILITY_OPTIONS)[number]['value'];

const SEEN_OPTIONS = [
  { value: 'seen',     label: 'Viewed by buyers' },
  { value: 'not-seen', label: 'Not yet viewed by buyers' },
] as const;
type SeenValue = (typeof SEEN_OPTIONS)[number]['value'];

interface Filters {
  type: Set<DocType>;
  scope: Set<BuyerTag>;
  availability: Set<AvailabilityValue>;
  seen: Set<SeenValue>;
  uploader: Set<string>; // ProjectUser id
}
const emptyFilters = (): Filters => ({
  type: new Set(),
  scope: new Set(),
  availability: new Set(),
  seen: new Set(),
  uploader: new Set(),
});

interface Props {
  documents: Document[];
  onOpenDoc: (id: string) => void;
  onAddDocument: () => void;
  attentionCount: number;
  onOpenIssues: () => void;
}

export default function DocumentsTable({
  documents,
  onOpenDoc,
  onAddDocument,
  attentionCount,
  onOpenIssues,
}: Props) {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const [menu, setMenu] = useState<{ key: keyof Filters | null; el: HTMLElement | null }>({ key: null, el: null });
  const [infoAnchor, setInfoAnchor] = useState<HTMLElement | null>(null);

  function openMenu(key: keyof Filters, e: React.MouseEvent<HTMLElement>) {
    setMenu({ key, el: e.currentTarget });
  }
  function closeMenu() { setMenu({ key: null, el: null }); }

  function toggleFilterValue<K extends keyof Filters>(group: K, value: Filters[K] extends Set<infer V> ? V : never) {
    setFilters((cur) => {
      const next: Filters = { ...cur, [group]: new Set(cur[group] as Set<unknown>) } as Filters;
      const set = next[group] as Set<unknown>;
      if (set.has(value)) set.delete(value);
      else set.add(value);
      return next;
    });
  }

  function clearFilterKey<K extends keyof Filters>(group: K) {
    setFilters((cur) => ({ ...cur, [group]: new Set() } as Filters));
  }

  function clearAllFilters() {
    setSearch('');
    setFilters(emptyFilters());
  }

  // ── Filter ────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (q && !(d.name + ' ' + d.type + ' ' + (d.tagDetail ?? '')).toLowerCase().includes(q)) return false;
      if (filters.type.size && !filters.type.has(d.type)) return false;
      if (filters.scope.size && !filters.scope.has(d.tag)) return false;
      if (filters.availability.size) {
        const hasAccess = availableBuyerIds(d).length > 0;
        const matchAvailable    = filters.availability.has('available')    && hasAccess;
        const matchNotAvailable = filters.availability.has('not-available') && !hasAccess;
        if (!matchAvailable && !matchNotAvailable) return false;
      }
      if (filters.seen.size) {
        const seen = seenByBuyerIds(d).length > 0;
        const matchSeen    = filters.seen.has('seen')     && seen;
        const matchNotSeen = filters.seen.has('not-seen') && !seen;
        if (!matchSeen && !matchNotSeen) return false;
      }
      if (filters.uploader.size) {
        const latest = d.versions[d.versions.length - 1];
        if (!filters.uploader.has(latest.uploaderId)) return false;
      }
      return true;
    });
  }, [documents, search, filters]);

  // ── Sort ──────────────────────────────────────────────────────────────
  const sorted = useMemo(() => {
    const sign = sort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      let av: string | number = 0;
      let bv: string | number = 0;
      switch (sort.key) {
        case 'name':         av = a.name.toLowerCase(); bv = b.name.toLowerCase(); break;
        case 'type':         av = a.type;               bv = b.type;               break;
        case 'scope':        av = a.tag;                bv = b.tag;                break;
        case 'availability': av = availableBuyerIds(a).length;   bv = availableBuyerIds(b).length;   break;
        case 'seen':         av = seenByBuyerIds(a).length;       bv = seenByBuyerIds(b).length;       break;
        case 'version':      av = parseInt(a.currentVersion.replace(/\D/g, ''), 10) || 0;
                             bv = parseInt(b.currentVersion.replace(/\D/g, ''), 10) || 0; break;
        case 'uploaded':     av = a.versions[a.versions.length - 1].uploadedAt;
                             bv = b.versions[b.versions.length - 1].uploadedAt; break;
        case 'uploader':     av = a.versions[a.versions.length - 1].uploaderId;
                             bv = b.versions[b.versions.length - 1].uploaderId; break;
      }
      if (av < bv) return -1 * sign;
      if (av > bv) return 1 * sign;
      return a.name.localeCompare(b.name);
    });
  }, [filtered, sort]);

  function toggleSort(key: SortKey) {
    setSort((cur) => (cur.key === key ? { key, dir: cur.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  }

  const anyFilter = !!search ||
    filters.type.size + filters.scope.size + filters.availability.size + filters.seen.size + filters.uploader.size > 0;

  // ── Header stats — deal-level rollups across every document. ─────────
  const headerStats = useMemo(() => {
    const scoped = new Set<string>();
    const available = new Set<string>();
    const viewed = new Set<string>();
    documents.forEach((d) => {
      applicableBuyerIds(d).forEach((id) => scoped.add(id));
      availableBuyerIds(d).forEach((id) => available.add(id));
      seenByBuyerIds(d).forEach((id) => viewed.add(id));
    });
    return { scoped: scoped.size, available: available.size, viewed: viewed.size };
  }, [documents]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, bgcolor: 'background.default' }}>
      {/* ── HEADER ──────────────────────────────────────────────────────── */}
      <Box sx={{ flexShrink: 0, px: 4, pt: 2.5, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={3}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.5 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: 0.4, color: 'text.secondary' }}>
                Documents
              </Typography>
              <Tooltip title="How documents reach buyers">
                <IconButton
                  size="small"
                  onClick={(e) => setInfoAnchor((cur) => (cur ? null : e.currentTarget))}
                  sx={{ color: 'text.secondary', p: 0.25 }}
                >
                  <FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 12 }} />
                </IconButton>
              </Tooltip>
            </Stack>
            <Typography variant="h4" sx={{ fontSize: 24, fontWeight: 600, lineHeight: 1.334, color: 'text.primary', m: 0 }}>
              Project Atlas
            </Typography>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1, color: 'text.secondary', flexWrap: 'wrap', rowGap: 0.5 }}>
              <Typography variant="body2">
                Scoped to{' '}
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>{headerStats.scoped}</Box>{' '}
                {headerStats.scoped === 1 ? 'buyer' : 'buyers'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
              <Typography variant="body2">
                Available to{' '}
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>{headerStats.available}</Box>{' '}
                {headerStats.available === 1 ? 'buyer' : 'buyers'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
              <Typography variant="body2">
                Viewed by{' '}
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>{headerStats.viewed}</Box>
              </Typography>
              {attentionCount > 0 && (
                <>
                  <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
                  <Chip
                    size="small"
                    color="warning"
                    icon={<FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 11 }} />}
                    label={`${attentionCount} require${attentionCount === 1 ? 's' : ''} attention`}
                    onClick={onOpenIssues}
                    sx={{ cursor: 'pointer', height: 24, fontSize: 12, pl: 0.5 }}
                  />
                </>
              )}
            </Stack>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<FontAwesomeIcon icon={faPlus} />}
              onClick={onAddDocument}
            >
              Add document
            </Button>
          </Stack>
        </Stack>
      </Box>

      {/* ── FILTERS ─────────────────────────────────────────────────────── */}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0, px: 4, py: 1.5, flexWrap: 'wrap', gap: 1 }}>
        <HaloTextField
          placeholder="Search documents"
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
        <FilterButton label="Type"         count={filters.type.size}         onClick={(e) => openMenu('type', e)} />
        <FilterButton label="Scope"         count={filters.scope.size}        onClick={(e) => openMenu('scope', e)} />
        <FilterButton label="Available to"  count={filters.availability.size} onClick={(e) => openMenu('availability', e)} />
        <FilterButton label="Viewed by"     count={filters.seen.size}         onClick={(e) => openMenu('seen', e)} />
        <FilterButton label="Uploaded by"  count={filters.uploader.size}     onClick={(e) => openMenu('uploader', e)} />

        <Box sx={{ flex: 1 }} />

        {anyFilter && (
          <Button
            variant="text"
            color="inherit"
            startIcon={<FontAwesomeIcon icon={faXmark} />}
            onClick={clearAllFilters}
          >
            Clear filters
          </Button>
        )}
      </Stack>

      {/* Filter menus */}
      <FilterListMenu
        anchorEl={menu.key === 'type' ? menu.el : null}
        onClose={closeMenu}
        items={TYPE_OPTIONS.map((t) => ({ value: t, label: t, count: documents.filter((d) => d.type === t).length }))}
        selected={filters.type as Set<string>}
        onToggle={(v) => toggleFilterValue('type', v as DocType)}
        onClear={() => clearFilterKey('type')}
      />
      <FilterListMenu
        anchorEl={menu.key === 'scope' ? menu.el : null}
        onClose={closeMenu}
        items={SCOPE_OPTIONS.map((s) => ({ value: s, label: s === 'Generic' ? 'All buyers' : s, count: documents.filter((d) => d.tag === s).length }))}
        selected={filters.scope as Set<string>}
        onToggle={(v) => toggleFilterValue('scope', v as BuyerTag)}
        onClear={() => clearFilterKey('scope')}
      />
      <FilterListMenu
        anchorEl={menu.key === 'availability' ? menu.el : null}
        onClose={closeMenu}
        items={AVAILABILITY_OPTIONS.map((o) => ({
          value: o.value,
          label: o.label,
          count: o.value === 'available'
            ? documents.filter((d) => availableBuyerIds(d).length > 0).length
            : documents.filter((d) => availableBuyerIds(d).length === 0).length,
        }))}
        selected={filters.availability as Set<string>}
        onToggle={(v) => toggleFilterValue('availability', v as AvailabilityValue)}
        onClear={() => clearFilterKey('availability')}
      />
      <FilterListMenu
        anchorEl={menu.key === 'seen' ? menu.el : null}
        onClose={closeMenu}
        items={SEEN_OPTIONS.map((o) => ({
          value: o.value,
          label: o.label,
          count: o.value === 'seen'
            ? documents.filter((d) => seenByBuyerIds(d).length > 0).length
            : documents.filter((d) => seenByBuyerIds(d).length === 0).length,
        }))}
        selected={filters.seen as Set<string>}
        onToggle={(v) => toggleFilterValue('seen', v as SeenValue)}
        onClear={() => clearFilterKey('seen')}
      />
      <FilterListMenu
        anchorEl={menu.key === 'uploader' ? menu.el : null}
        onClose={closeMenu}
        items={PROJECT_USERS.map((u) => ({
          value: u.id,
          label: `${u.first} ${u.last}`,
          count: documents.filter((d) => d.versions[d.versions.length - 1].uploaderId === u.id).length,
        }))}
        selected={filters.uploader}
        onToggle={(v) => toggleFilterValue('uploader', v)}
        onClear={() => clearFilterKey('uploader')}
      />

      {/* ── TABLE ──────────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflow: 'auto', bgcolor: 'background.default' }}>
        <Table size="small" stickyHeader sx={{ '& th, & td': { fontSize: 13.5 } }}>
          <TableHead>
            <TableRow>
              <SortHeader label="Name"          k="name"         sort={sort} onSort={toggleSort} sx={{ pl: 4 }} />
              <SortHeader label="Type"          k="type"         sort={sort} onSort={toggleSort} />
              <SortHeader label="Scope"         k="scope"        sort={sort} onSort={toggleSort} />
              <SortHeader label="Available to"  k="availability" sort={sort} onSort={toggleSort} align="center" />
              <SortHeader label="Viewed by"     k="seen"         sort={sort} onSort={toggleSort} align="center" />
              <SortHeader label="Version"       k="version"      sort={sort} onSort={toggleSort} align="center" />
              <SortHeader label="Uploaded"      k="uploaded"     sort={sort} onSort={toggleSort} />
              <SortHeader label="Uploaded by"   k="uploader"     sort={sort} onSort={toggleSort} align="center" />
            </TableRow>
          </TableHead>
          <TableBody>
            {sorted.map((doc) => {
              const latest = doc.versions[doc.versions.length - 1];
              const applicable  = applicableBuyerIds(doc).length;
              const available   = availableBuyerIds(doc).length;
              return (
                <TableRow
                  key={doc.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onOpenDoc(doc.id)}
                >
                  <TableCell sx={{ pl: 4 }}>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <DocTypeIcon format={doc.format} type={doc.type} />
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{doc.name}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{doc.type}</Typography>
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const label = doc.tag === 'Generic' ? 'All buyers' : doc.tagDetail ?? doc.tag;
                      return (
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Chip
                            size="small"
                            variant="outlined"
                            label={label}
                            sx={{
                              bgcolor: 'transparent',
                              height: 22,
                              fontSize: 12,
                              ...scopeChipSx(label, doc.tag),
                            }}
                          />
                          <Typography variant="caption" color="text.secondary" sx={{ fontFeatureSettings: '"tnum"' }}>
                            {applicable}
                          </Typography>
                        </Stack>
                      );
                    })()}
                  </TableCell>
                  <TableCell align="center" sx={{ fontFeatureSettings: '"tnum"' }}>{available}</TableCell>
                  <TableCell align="center" sx={{ fontFeatureSettings: '"tnum"' }}>{seenByBuyerIds(doc).length}</TableCell>
                  <TableCell align="center" sx={{ fontFeatureSettings: '"tnum"' }}>{doc.currentVersion}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{fmtRelative(latest.uploadedAt)}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                      <UploaderAvatar uploaderId={latest.uploaderId} />
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {sorted.length === 0 && (
          <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
            <Typography variant="body2">No documents match your filters.</Typography>
          </Box>
        )}
      </Box>

      {/* Info popover — non-modal, anchored to the header info icon. */}
      <Popover
        open={!!infoAnchor}
        anchorEl={infoAnchor}
        onClose={() => setInfoAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ paper: { sx: { mt: 0.5, p: 2.5, width: 380, boxShadow: '0 8px 28px rgba(0,0,0,0.12)' } } }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1} sx={{ mb: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
            How documents reach buyers
          </Typography>
          <IconButton size="small" onClick={() => setInfoAnchor(null)} sx={{ mt: -0.5, mr: -0.5 }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 13 }} />
          </IconButton>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Documents are released to a buyer's portal as they progress through the workflow - set
          them up once and they'll appear at the right moment.
        </Typography>
        <Typography variant="caption" sx={{ display: 'block', fontWeight: 600, letterSpacing: 0.4, color: 'text.primary', mt: 1.5, mb: 0.75 }}>
          Release schedule
        </Typography>
        <Stack spacing={0.5}>
          <Typography variant="body2" color="text.secondary">
            <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>Contacted</Box> - Teasers
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>NDA Out</Box> - NDAs
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>CIM Sent</Box> - CIMs & process letters
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>Management Presentation</Box> - Mgmt. presentation docs
          </Typography>
        </Stack>
      </Popover>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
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
          {sorted.length} of {documents.length} {documents.length === 1 ? 'document' : 'documents'} shown
        </Typography>
        <Typography variant="caption" sx={{ fontSize: 13 }}>
          Sorted by {labelForKey(sort.key)} ({sort.dir === 'asc' ? 'asc' : 'desc'})
        </Typography>
      </Stack>
    </Box>
  );
}

// ── Sortable header cell — matches Joe's TaskManager SortHeader ────────
function SortHeader({
  label, k, sort, onSort, align, sx,
}: {
  label: string;
  k: SortKey;
  sort: SortState;
  onSort: (k: SortKey) => void;
  align?: 'left' | 'center' | 'right';
  sx?: object;
}) {
  const isActive = sort.key === k;
  return (
    <TableCell
      align={align ?? 'left'}
      onClick={() => onSort(k)}
      sx={{
        cursor: 'pointer',
        userSelect: 'none',
        bgcolor: 'background.default',
        color: 'text.primary',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        '&:hover': { color: 'primary.main' },
        ...(sx ?? {}),
      }}
    >
      <Stack
        direction="row"
        spacing={0.5}
        alignItems="center"
        justifyContent={align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start'}
        sx={{ display: 'inline-flex' }}
      >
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

function labelForKey(k: SortKey): string {
  switch (k) {
    case 'name':         return 'name';
    case 'type':         return 'type';
    case 'scope':        return 'scope';
    case 'availability': return 'available to';
    case 'seen':         return 'viewed by';
    case 'version':      return 'version';
    case 'uploaded':     return 'uploaded';
    case 'uploader':     return 'uploader';
  }
}

// ── FilterListMenu — mirrors Joe's TaskManager FilterListMenu ──────────
function FilterListMenu({
  anchorEl,
  onClose,
  items,
  selected,
  onToggle,
  onClear,
  avatarFor,
}: {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  items: Array<{ value: string; label: string; count: number }>;
  selected: Set<string>;
  onToggle: (v: string) => void;
  onClear: () => void;
  /** Optional render of a small avatar/icon for each row (Uploaded by). */
  avatarFor?: (value: string) => React.ReactNode;
}) {
  return (
    <Menu
      open={!!anchorEl}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{ paper: { sx: { minWidth: 260, maxHeight: 420 } } }}
    >
      <Box sx={{ py: 0.5 }}>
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
            {avatarFor && avatarFor(it.value)}
            <Typography variant="body2" sx={{ flex: 1 }}>{it.label}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>{it.count}</Typography>
          </Box>
        ))}
        {selected.size > 0 && (
          <>
            <Divider sx={{ my: 0.5 }} />
            <Box sx={{ px: 1 }}>
              <Button size="small" onClick={onClear} sx={{ color: 'text.primary' }}>
                Clear
              </Button>
            </Box>
          </>
        )}
      </Box>
    </Menu>
  );
}
