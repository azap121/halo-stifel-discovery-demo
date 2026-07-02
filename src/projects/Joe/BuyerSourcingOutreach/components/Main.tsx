/**
 * Buyer Sourcing — main page UI.
 *
 * Halo-themed React + MUI port of the Outreach 2.0 buyer sourcing HTML
 * prototype. All colors map to theme tokens (theme.palette.*); no hardcoded
 * hex values in the page UI.
 */
import {
  faArrowUpRightFromSquare,
  faBox,
  faBriefcase,
  faBuilding,
  faBuildingCircleArrowRight,
  faChevronDown,
  faCircleDollar,
  faCircleInfo,
  faCloud,
  faCompress,
  faFileExcel,
  faExpand,
  faFlag,
  faHouse,
  faLayerGroup,
  faMagnifyingGlass,
  faMoneyBill,
  faSparkles,
  faTag,
  faTrashCan,
  faUsers,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  Drawer,
  IconButton,
  LinearProgress,
  Slider,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { moondust } from '~/theme/halo/theme';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  HaloButton,
  HaloChip,
  HaloIconButton,
  HaloMenu,
  HaloSnackbar,
  HaloSwitch,
  HaloTextField,
} from '~/theme/halo/components';
import {
  ALL_BUYERS,
  type Buyer,
  type BuyerType,
  type Source,
  SOURCES,
  TYPES,
  fmtDate,
  fmtMoney,
  fmtNum,
  fmtPct,
  hqLabel,
  regionFor,
  REGIONS,
} from '../data';

// ── Halo-aligned chip styling ─────────────────────────────────────────────
//
// Halo is monochromatic with restrained accent. Source and Type chips use
// outlined variants on muted brand tones — enough differentiation to scan,
// no traffic-light loudness. The HaloChip wrapper layers correct typography
// and the theme handles the rest.

function sourceChipProps(s: Source) {
  // CRM → neutral grey; Datasite → muted warning (brand orange); Grata → blue.
  if (s === 'CRM') return { color: 'default' as const, variant: 'outlined' as const };
  if (s === 'Datasite') return { color: 'warning' as const, variant: 'outlined' as const };
  return { color: 'info' as const, variant: 'outlined' as const };
}

function typeChipProps(t: BuyerType) {
  // Strategic vs Financial — both outlined, slight semantic tone.
  if (t === 'Strategic') return { color: 'success' as const, variant: 'outlined' as const };
  return { color: 'info' as const, variant: 'outlined' as const };
}

// ── Sort + filter state ────────────────────────────────────────────────────

type SortKey = 'company' | 'source' | 'type' | 'hq' | 'contacts' | 'score';
interface SortState {
  key: SortKey;
  dir: 'asc' | 'desc';
}

interface Filters {
  source: Set<string>;
  type: Set<string>;
  hq: Set<string>; // 'reg/<region>' or 'sub/<region>/<sub>'
  score: [number, number]; // [0, 100] = no filter applied
}

const emptyFilters = (): Filters => ({
  source: new Set(),
  type: new Set(),
  hq: new Set(),
  score: [0, 100],
});

function isScoreActive(range: [number, number]) {
  return range[0] > 0 || range[1] < 100;
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function BuyerSourcing({ onNewCountChange }: { onNewCountChange?: (count: number) => void } = {}) {
  const theme = useTheme();

  const [buyers, setBuyers] = useState<Buyer[]>(ALL_BUYERS);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [showOnlyNew, setShowOnlyNew] = useState(false);
  const [sort, setSort] = useState<SortState>({ key: 'score', dir: 'desc' });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [snack, setSnack] = useState<{ msg: string; action?: string; undo?: () => void } | null>(null);
  const [panelFull, setPanelFull] = useState(false);

  // Filter dropdown anchors
  const [sourceAnchor, setSourceAnchor] = useState<HTMLElement | null>(null);
  const [typeAnchor, setTypeAnchor] = useState<HTMLElement | null>(null);
  const [hqAnchor, setHqAnchor] = useState<HTMLElement | null>(null);
  const [scoreAnchor, setScoreAnchor] = useState<HTMLElement | null>(null);

  // ── Derived rows ─────────────────────────────────────────────────────────
  const filteredRows = useMemo(() => {
    return buyers.filter((c) => {
      if (showOnlyNew && !c.isNew) return false;
      if (search) {
        const blob = (c.name + ' ' + c.industry + ' ' + c.keywords.join(' ') + ' ' + c.hq.city + ' ' + c.hq.country).toLowerCase();
        if (!blob.includes(search.toLowerCase())) return false;
      }
      if (filters.source.size && !filters.source.has(c.source)) return false;
      if (filters.type.size && !filters.type.has(c.type)) return false;
      if (filters.hq.size) {
        const r = regionFor(c.hq.country);
        const subId = 'sub/' + r.region + '/' + r.sub;
        if (!filters.hq.has(subId)) return false;
      }
      if (isScoreActive(filters.score)) {
        if (c.score < filters.score[0] || c.score > filters.score[1]) return false;
      }
      return true;
    });
  }, [buyers, showOnlyNew, search, filters]);

  const sortedRows = useMemo(() => {
    const dir = sort.dir === 'asc' ? 1 : -1;
    const rows = [...filteredRows];
    rows.sort((a, b) => {
      let av: string | number = 0;
      let bv: string | number = 0;
      if (sort.key === 'company') {
        av = a.name.toLowerCase();
        bv = b.name.toLowerCase();
      } else if (sort.key === 'source') {
        av = a.source;
        bv = b.source;
      } else if (sort.key === 'type') {
        av = a.type;
        bv = b.type;
      } else if (sort.key === 'hq') {
        av = a.hq.country + a.hq.city;
        bv = b.hq.country + b.hq.city;
      } else if (sort.key === 'contacts') {
        av = a.contacts;
        bv = b.contacts;
      } else {
        av = a.score;
        bv = b.score;
      }
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return a.name.localeCompare(b.name);
    });
    return rows;
  }, [filteredRows, sort]);

  // ── Stats for header ─────────────────────────────────────────────────────
  const totalCount = buyers.length;
  const strategicCount = buyers.filter((c) => c.type === 'Strategic').length;
  const financialCount = buyers.filter((c) => c.type === 'Financial').length;
  const newCount = buyers.filter((c) => c.isNew).length;

  useEffect(() => {
    onNewCountChange?.(newCount);
  }, [newCount, onNewCountChange]);

  // ── Sort handler ─────────────────────────────────────────────────────────
  function clickHeader(key: SortKey) {
    setSort((cur) => {
      if (cur.key === key) {
        return { key, dir: cur.dir === 'asc' ? 'desc' : 'asc' };
      }
      return { key, dir: ['score', 'contacts'].includes(key) ? 'desc' : 'asc' };
    });
  }

  // ── Filter toggle helpers ────────────────────────────────────────────────
  function toggleFilterValue(group: 'source' | 'type' | 'hq', value: string) {
    setFilters((cur) => {
      const next: Filters = { ...cur, [group]: new Set(cur[group]) };
      const set = next[group];
      if (set.has(value)) set.delete(value);
      else set.add(value);
      return next;
    });
  }

  // Toggle every sub in a region at once. If any sub is already checked,
  // the click clears the whole region; otherwise it selects all subs.
  function toggleHqRegion(region: string) {
    setFilters((cur) => {
      const next = new Set(cur.hq);
      const subs = Object.keys(REGIONS[region]).map((s) => 'sub/' + region + '/' + s);
      const anyOn = subs.some((id) => next.has(id));
      if (anyOn) subs.forEach((id) => next.delete(id));
      else subs.forEach((id) => next.add(id));
      return { ...cur, hq: next };
    });
  }

  function clearAllFilters() {
    setSearch('');
    setFilters(emptyFilters());
    setShowOnlyNew(false);
  }

  const anyFilter =
    !!search ||
    filters.source.size > 0 ||
    filters.type.size > 0 ||
    filters.hq.size > 0 ||
    isScoreActive(filters.score) ||
    showOnlyNew;

  // ── Selection ────────────────────────────────────────────────────────────
  const visibleIds = sortedRows.map((r) => r.id);
  const selectedVisible = visibleIds.filter((id) => selected.has(id));
  const allSelected = visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
  const someSelected = selectedVisible.length > 0 && !allSelected;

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

  // Remove buyers, return an undo restorer.
  function removeFromList(ids: string[]): () => void {
    const idSet = new Set(ids);
    const snapshot = buyers.filter((c) => idSet.has(c.id));
    setBuyers((cur) => cur.filter((c) => !idSet.has(c.id)));
    setSelected((cur) => {
      const next = new Set(cur);
      ids.forEach((id) => next.delete(id));
      return next;
    });
    if (openId && idSet.has(openId)) setOpenId(null);
    return () => {
      // Restore — preserve original order by inserting alongside ALL_BUYERS.
      setBuyers((cur) => {
        const present = new Set(cur.map((c) => c.id));
        const merged = [...cur, ...snapshot.filter((s) => !present.has(s.id))];
        const orderIndex = new Map(ALL_BUYERS.map((b, i) => [b.id, i] as const));
        return merged.sort((a, b) => (orderIndex.get(a.id) ?? 0) - (orderIndex.get(b.id) ?? 0));
      });
    };
  }

  function addToTracker(id: string) {
    const c = buyers.find((b) => b.id === id);
    if (!c) return;
    const undo = removeFromList([id]);
    setSnack({
      msg: `Added ${c.name} (${c.contacts} contacts) to your buyer tracker`,
      action: 'Undo',
      undo,
    });
  }

  function bulkAddToTracker() {
    const ids = [...selected].filter((id) => visibleIds.includes(id));
    if (!ids.length) return;
    const totalContacts = ids.reduce((s, id) => s + (buyers.find((c) => c.id === id)?.contacts ?? 0), 0);
    const undo = removeFromList(ids);
    setSnack({
      msg: `Added ${ids.length} ${ids.length === 1 ? 'buyer' : 'buyers'} (${totalContacts} contacts) to your buyer tracker`,
      action: 'Undo',
      undo,
    });
  }
  function bulkRemove() {
    const ids = [...selected].filter((id) => visibleIds.includes(id));
    if (!ids.length) return;
    const undo = removeFromList(ids);
    setSnack({
      msg: `Removed ${ids.length} buyer suggestion${ids.length === 1 ? '' : 's'}`,
      action: 'Undo',
      undo,
    });
  }

  const openBuyer = openId ? buyers.find((c) => c.id === openId) ?? null : null;

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, bgcolor: 'background.default' }}>
      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      <Box sx={{ flexShrink: 0, px: 4, pt: 2.5, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={3}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: 0.4, color: 'text.secondary', mb: 0.5 }}>
              Buyer sourcing
            </Typography>
            <Typography variant="h4" sx={{ fontSize: 24, fontWeight: 600, lineHeight: 1.334, color: 'text.primary', m: 0 }}>
              Helios Climate Systems
            </Typography>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', color: 'text.secondary' }}>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>{totalCount}</Box> potential buyers identified
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>{strategicCount}</Box> strategic
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>{financialCount}</Box> financial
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
                      setSnack({ msg: `Filtered to ${newCount} new buyers since you last looked` });
                    }}
                    sx={{ cursor: 'pointer', height: 28, fontSize: 13 }}
                  />
                </>
              )}
            </Stack>
          </Box>
          <Button variant="outlined" color="inherit" startIcon={<FontAwesomeIcon icon={faFileExcel} style={{ fontSize: 13 }} />}>
            Export to Excel
          </Button>
        </Stack>
      </Box>

      {/* ── FILTERS ────────────────────────────────────────────────────── */}
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexShrink: 0, px: 4, py: 2, flexWrap: 'wrap', gap: 1 }}>
        <HaloTextField
          placeholder="Search potential buyers"
          value={search}
          onChange={setSearch}
          sx={{ width: 320 }}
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

        <FilterButton
          label="Source"
          count={filters.source.size}
          onClick={(e) => setSourceAnchor(e.currentTarget)}
        />
        <FilterButton
          label="Type"
          count={filters.type.size}
          onClick={(e) => setTypeAnchor(e.currentTarget)}
        />
        <FilterButton
          label="HQ"
          count={filters.hq.size}
          onClick={(e) => setHqAnchor(e.currentTarget)}
        />
        <FilterButton
          label="Score"
          badge={isScoreActive(filters.score) ? `${filters.score[0]}–${filters.score[1]}` : undefined}
          onClick={(e) => setScoreAnchor(e.currentTarget)}
        />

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

      {/* ── FILTER MENUS ───────────────────────────────────────────────── */}
      <FilterListMenu
        anchorEl={sourceAnchor}
        onClose={() => setSourceAnchor(null)}
        items={SOURCES.map((s) => ({ value: s, label: s, count: buyers.filter((c) => c.source === s).length }))}
        selected={filters.source}
        onToggle={(v) => toggleFilterValue('source', v)}
        onClear={() => setFilters((c) => ({ ...c, source: new Set() }))}
      />
      <FilterListMenu
        anchorEl={typeAnchor}
        onClose={() => setTypeAnchor(null)}
        items={TYPES.map((t) => ({ value: t, label: t, count: buyers.filter((c) => c.type === t).length }))}
        selected={filters.type}
        onToggle={(v) => toggleFilterValue('type', v)}
        onClear={() => setFilters((c) => ({ ...c, type: new Set() }))}
      />
      <HqFilterMenu
        anchorEl={hqAnchor}
        onClose={() => setHqAnchor(null)}
        buyers={buyers}
        selected={filters.hq}
        onToggleSub={(v) => toggleFilterValue('hq', v)}
        onToggleRegion={toggleHqRegion}
        onClear={() => setFilters((c) => ({ ...c, hq: new Set() }))}
      />
      <ScoreFilterMenu
        anchorEl={scoreAnchor}
        onClose={() => setScoreAnchor(null)}
        value={filters.score}
        onChange={(v) => setFilters((c) => ({ ...c, score: v }))}
        onClear={() => setFilters((c) => ({ ...c, score: [0, 100] }))}
      />

      {/* ── BULK ACTION BAR ────────────────────────────────────────────── */}
      <Box
        sx={{
          flexShrink: 0,
          overflow: 'hidden',
          maxHeight: selectedVisible.length > 0 ? 52 : 0,
          transition: 'max-height 200ms ease-out',
          bgcolor: 'grey.900',
          color: 'common.white',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 4, height: 52 }}>
          <Typography variant="body2" sx={{ fontWeight: 400 }}>
            {selectedVisible.length} {selectedVisible.length === 1 ? 'buyer' : 'buyers'} selected
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<FontAwesomeIcon icon={faBuildingCircleArrowRight} />}
              onClick={bulkAddToTracker}
              sx={{
                color: 'common.white',
                borderColor: alpha(theme.palette.common.white, 0.4),
                '&:hover': { borderColor: 'common.white', bgcolor: alpha(theme.palette.common.white, 0.08) },
              }}
            >
              Move to buyer tracker
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<FontAwesomeIcon icon={faTrashCan} />}
              onClick={bulkRemove}
              sx={{
                color: 'common.white',
                borderColor: alpha(theme.palette.common.white, 0.4),
                '&:hover': { borderColor: 'common.white', bgcolor: alpha(theme.palette.common.white, 0.08) },
              }}
            >
              {selectedVisible.length === 1 ? 'Remove suggestion' : 'Remove suggestions'}
            </Button>
          </Stack>
          <Box sx={{ flex: 1 }} />
          <Button size="small" onClick={() => setSelected(new Set())} sx={{ color: 'common.white' }}>
            Clear selection
          </Button>
        </Stack>
      </Box>

      {/* ── TABLE ──────────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflow: 'auto', bgcolor: 'background.default' }}>
        {sortedRows.length === 0 ? (
          <Stack alignItems="center" sx={{ py: 10, color: 'text.secondary', textAlign: 'center' }}>
            <Box
              sx={{
                width: 64, height: 64, borderRadius: '50%',
                bgcolor: 'background.paperAlt', display: 'flex',
                alignItems: 'center', justifyContent: 'center', mb: 2.5,
              }}
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 28 }} />
            </Box>
            <Typography variant="h6" sx={{ color: 'text.primary' }}>No buyers match these filters</Typography>
            <Typography variant="body2" sx={{ maxWidth: 360, mt: 0.5 }}>
              Try clearing one or more filters, or adjust your search to see more results.
            </Typography>
          </Stack>
        ) : (
          <Table size="small" stickyHeader sx={{ '& th, & td': { fontSize: 14 }, '& tbody td': { color: 'text.secondary' } }}>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox" sx={{ pl: 3, bgcolor: 'background.default' }}>
                  <Checkbox
                    size="small"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={toggleAll}
                  />
                </TableCell>
                <SortHeader sort={sort} k="company" label="Company" onClick={clickHeader} />
                <SortHeader sort={sort} k="source" label="Source" onClick={clickHeader} />
                <SortHeader sort={sort} k="type" label="Type" onClick={clickHeader} />
                <SortHeader sort={sort} k="hq" label="HQ" onClick={clickHeader} />
                <SortHeader sort={sort} k="contacts" label="Contacts" onClick={clickHeader} align="right" />
                <SortHeader sort={sort} k="score" label="Score" onClick={clickHeader} />
                <TableCell sx={{ width: 60, bgcolor: 'background.default' }} />
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedRows.map((c) => {
                const isSel = selected.has(c.id);
                return (
                  <TableRow
                    key={c.id}
                    hover
                    selected={isSel}
                    onClick={() => setOpenId(c.id)}
                    sx={{ cursor: 'pointer', '& .row-action': { opacity: 0 }, '&:hover .row-action': { opacity: 1 } }}
                  >
                    <TableCell padding="checkbox" sx={{ pl: 3 }} onClick={(e) => e.stopPropagation()}>
                      <Checkbox size="small" checked={isSel} onChange={() => toggleSelect(c.id)} />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%' }}>
                        <Typography variant="body2" sx={{ fontWeight: 400, flex: 1, minWidth: 0 }}>{c.name}</Typography>
                        {c.isNew && (
                          <HaloChip
                            size="small"
                            color="primary"
                            label="New"
                            sx={{ ml: 'auto', flexShrink: 0 }}
                          />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <HaloChip size="small" {...sourceChipProps(c.source)} label={c.source} />
                    </TableCell>
                    <TableCell>
                      <HaloChip size="small" {...typeChipProps(c.type)} label={c.type} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.primary' }}>{hqLabel(c.hq)}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', pr: 4 }}>{c.contacts}</TableCell>
                    <TableCell sx={{ minWidth: 160 }}>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <LinearProgress
                          variant="determinate"
                          value={c.score}
                          sx={{
                            flex: 1,
                            height: 6,
                            borderRadius: 100,
                            bgcolor: alpha(theme.palette.text.primary, 0.08),
                            '& .MuiLinearProgress-bar': { bgcolor: 'text.primary', borderRadius: 100 },
                          }}
                        />
                        <Typography variant="body2" sx={{ width: 28, textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 400 }}>{c.score}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ width: 60, pr: 2 }} onClick={(e) => e.stopPropagation()}>
                      <Box className="row-action" sx={{ transition: 'opacity 150ms ease-out' }}>
                        <Tooltip title="Move to buyer tracker">
                          <IconButton
                            size="small"
                            onClick={() => addToTracker(c.id)}
                            sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
                          >
                            <FontAwesomeIcon icon={faBuildingCircleArrowRight} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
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
          {sortedRows.length} of {totalCount} potential buyers shown
        </Typography>
        <Typography variant="caption" sx={{ fontSize: 13 }}>
          Sorted by {sortLabel(sort.key)} ({sortDirLabel(sort)})
        </Typography>
      </Stack>

      {/* ── DETAIL DRAWER ──────────────────────────────────────────────── */}
      <Drawer
        anchor="right"
        open={!!openBuyer}
        onClose={() => {
          setOpenId(null);
          setPanelFull(false);
        }}
        PaperProps={{
          sx: {
            width: panelFull ? '100vw' : 720,
            maxWidth: '100vw',
            transition: 'width 220ms ease-out',
          },
        }}
      >
        {openBuyer && (
          <BuyerPanel
            buyer={openBuyer}
            fullscreen={panelFull}
            onToggleFullscreen={() => setPanelFull((v) => !v)}
            onClose={() => {
              setOpenId(null);
              setPanelFull(false);
            }}
            onAdd={() => {
              const included = openBuyer.contactsList.filter((p) => p.include).length;
              setOpenId(null);
              const undo = removeFromList([openBuyer.id]);
              setSnack({
                msg: `Added ${openBuyer.name} (${included} contacts) to your buyer tracker`,
                action: 'Undo',
                undo,
              });
            }}
            onRemove={() => {
              setOpenId(null);
              const undo = removeFromList([openBuyer.id]);
              setSnack({ msg: `Removed ${openBuyer.name} from buyer suggestions`, action: 'Undo', undo });
            }}
          />
        )}
      </Drawer>

      {/* ── SNACKBAR ───────────────────────────────────────────────────── */}
      <HaloSnackbar
        open={!!snack}
        onClose={() => setSnack(null)}
        message={snack?.msg ?? ''}
        action={
          snack?.action && snack?.undo ? (
            <HaloButton
              size="small"
              variant="contained"
              color="inherit"
              onClick={() => {
                snack.undo?.();
                setSnack(null);
              }}
            >
              {snack.action}
            </HaloButton>
          ) : (
            snack?.action
          )
        }
        autoHideDuration={6000}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

// ── Sort header cell ───────────────────────────────────────────────────────
function SortHeader({
  sort,
  k,
  label,
  onClick,
  align,
}: {
  sort: SortState;
  k: SortKey;
  label: string;
  onClick: (k: SortKey) => void;
  align?: 'right';
}) {
  const isActive = sort.key === k;
  return (
    <TableCell
      onClick={() => onClick(k)}
      align={align}
      sx={{
        cursor: 'pointer', userSelect: 'none', bgcolor: 'background.default',
        color: 'text.primary',
        fontWeight: 600,
        '&:hover': { color: 'primary.main' },
        pr: align === 'right' ? 4 : undefined,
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

// ── Filter button ──────────────────────────────────────────────────────────
function FilterButton({
  label,
  count,
  badge,
  onClick,
}: {
  label: string;
  count?: number;
  badge?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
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
              minWidth: 18, height: 18, px: 0.625, borderRadius: 100,
              bgcolor: 'primary.main', color: 'primary.contrastText',
              fontSize: 11, fontWeight: 500, lineHeight: '18px', textAlign: 'center',
            }}
          >
            {display}
          </Box>
        )}
      </Stack>
    </Button>
  );
}

// ── Simple checkbox filter menu ────────────────────────────────────────────
function FilterListMenu({
  anchorEl,
  onClose,
  items,
  selected,
  onToggle,
  onClear,
}: {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  items: Array<{ value: string; label: string; count: number }>;
  selected: Set<string>;
  onToggle: (v: string) => void;
  onClear: () => void;
}) {
  return (
    <HaloMenu anchorEl={anchorEl} open={!!anchorEl} onClose={onClose}>
      <Box sx={{ minWidth: 240 }}>
        {items.map((it) => (
          <Box
            key={it.value}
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

// ── HQ filter menu (region + sub) ──────────────────────────────────────────
function HqFilterMenu({
  anchorEl,
  onClose,
  buyers,
  selected,
  onToggleSub,
  onToggleRegion,
  onClear,
}: {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  buyers: Buyer[];
  selected: Set<string>;
  onToggleSub: (v: string) => void;
  onToggleRegion: (region: string) => void;
  onClear: () => void;
}) {
  return (
    <HaloMenu anchorEl={anchorEl} open={!!anchorEl} onClose={onClose}>
      <Box sx={{ minWidth: 280, maxHeight: 420, overflowY: 'auto', py: 0.5 }}>
        {Object.keys(REGIONS).map((region) => {
          const rcount = buyers.filter((c) => regionFor(c.hq.country).region === region).length;
          if (!rcount) return null;
          const subKeys = Object.keys(REGIONS[region]).filter((sub) =>
            buyers.some((c) => {
              const r = regionFor(c.hq.country);
              return r.region === region && r.sub === sub;
            }),
          );
          const subIds = subKeys.map((s) => 'sub/' + region + '/' + s);
          const selectedSubs = subIds.filter((id) => selected.has(id));
          const allSelected = subIds.length > 0 && selectedSubs.length === subIds.length;
          const someSelected = selectedSubs.length > 0 && !allSelected;
          return (
            <Box key={region}>
              <Box
                onClick={() => onToggleRegion(region)}
                sx={{
                  display: 'flex', alignItems: 'center', gap: 1.25,
                  px: 2, py: 1, cursor: 'pointer',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Checkbox
                  size="small"
                  checked={allSelected}
                  indeterminate={someSelected}
                  sx={{ p: 0 }}
                />
                <Typography variant="body2" sx={{ flex: 1, fontWeight: 400 }}>{region}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{rcount}</Typography>
              </Box>
              {subKeys.map((sub) => {
                const scount = buyers.filter((c) => {
                  const r = regionFor(c.hq.country);
                  return r.region === region && r.sub === sub;
                }).length;
                const subId = 'sub/' + region + '/' + sub;
                return (
                  <Box
                    key={sub}
                    onClick={() => onToggleSub(subId)}
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 1.25,
                      pl: 4, pr: 2, py: 1, cursor: 'pointer',
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                  >
                    <Checkbox size="small" checked={selected.has(subId)} sx={{ p: 0 }} />
                    <Typography variant="body2" sx={{ flex: 1, fontWeight: 300 }}>{sub}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{scount}</Typography>
                  </Box>
                );
              })}
            </Box>
          );
        })}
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

// ── Score filter menu (slider) ─────────────────────────────────────────────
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
  const active = value[0] > 0 || value[1] < 100;
  return (
    <HaloMenu anchorEl={anchorEl} open={!!anchorEl} onClose={onClose}>
      <Box sx={{ minWidth: 280, px: 2, py: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 0.4, fontWeight: 500 }}>
            Score Range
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
              { value: 0, label: '0' },
              { value: 50, label: '50' },
              { value: 100, label: '100' },
            ]}
            sx={{
              color: 'text.primary',
              '& .MuiSlider-markLabel': { fontSize: 11, color: 'text.secondary' },
            }}
          />
        </Box>
        {active && (
          <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 1, pt: 0.5 }}>
            <Button size="small" onClick={onClear} sx={{ color: 'text.primary' }}>
              Reset
            </Button>
          </Box>
        )}
      </Box>
    </HaloMenu>
  );
}

// ── Sort labels for footer ─────────────────────────────────────────────────
function sortLabel(k: SortKey): string {
  return ({ company: 'Company name', source: 'Source', type: 'Type', hq: 'HQ', contacts: 'Contacts', score: 'Score' } as const)[k];
}
function sortDirLabel(s: SortState): string {
  if (s.dir === 'asc') return 'A→Z';
  return ['score', 'contacts'].includes(s.key) ? 'high to low' : 'Z→A';
}

// ── Buyer detail panel ─────────────────────────────────────────────────────

type TabKey = 'company' | 'rationale' | 'acquisitions' | 'contacts' | 'news' | 'crm';

function BuyerPanel({
  buyer,
  fullscreen,
  onToggleFullscreen,
  onClose,
  onAdd,
  onRemove,
}: {
  buyer: Buyer;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onClose: () => void;
  onAdd: () => void;
  onRemove: () => void;
}) {
  const [tab, setTab] = useState<TabKey>('company');
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [contacts, setContacts] = useState(buyer.contactsList);

  const includedCount = contacts.filter((c) => c.include).length;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box sx={{ flexShrink: 0, px: 3, pt: 2.25, pb: 1.75, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1.25} sx={{ flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>{buyer.name}</Typography>
              {buyer.isNew && <HaloChip size="small" color="primary" label="New" />}
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mt: 0.5, flexWrap: 'wrap' }}>
              <HaloChip size="small" {...sourceChipProps(buyer.source)} label={buyer.source} />
              <HaloChip size="small" {...typeChipProps(buyer.type)} label={buyer.type} />
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>{hqLabel(buyer.hq)}</Typography>
              <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>
                Score <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>{buyer.score}</Box>
              </Typography>
            </Stack>
          </Box>
          <Stack direction="row" spacing={0.5}>
            <HaloIconButton
              size="small"
              aria-label={fullscreen ? 'Collapse panel' : 'Expand panel'}
              onClick={onToggleFullscreen}
            >
              <FontAwesomeIcon icon={fullscreen ? faCompress : faExpand} />
            </HaloIconButton>
            <HaloIconButton size="small" onClick={onClose} aria-label="Close">
              <FontAwesomeIcon icon={faXmark} />
            </HaloIconButton>
          </Stack>
        </Stack>
      </Box>

      {/* Tabs */}
      <Box sx={{ flexShrink: 0, px: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tab}
          onChange={(_, v: TabKey) => setTab(v)}
          variant="scrollable"
          scrollButtons={false}
          sx={{ '& .MuiTab-root': { textTransform: 'none' } }}
        >
          <Tab value="company" label="Company info" />
          <Tab value="rationale" label="Score" />
          <Tab value="acquisitions" label="Recent acquisitions" />
          <Tab value="contacts" label="Contacts" />
          <Tab value="news" label="Company news" />
          {buyer.crm && <Tab value="crm" label="CRM info" />}
        </Tabs>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 3 }}>
        {tab === 'company' && (
          <CompanyTab buyer={buyer} showFull={showFullDesc} onToggleDesc={() => setShowFullDesc((v) => !v)} />
        )}
        {tab === 'rationale' && <RationaleTab buyer={buyer} />}
        {tab === 'acquisitions' && <AcquisitionsTab buyer={buyer} />}
        {tab === 'contacts' && (
          <ContactsTab
            contacts={contacts}
            fullscreen={fullscreen}
            onToggle={(i) => setContacts((cs) => cs.map((c, idx) => (idx === i ? { ...c, include: !c.include } : c)))}
          />
        )}
        {tab === 'news' && <NewsTab buyer={buyer} />}
        {tab === 'crm' && buyer.crm && <CrmTab buyer={buyer} />}
      </Box>

      {/* Footer */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ flexShrink: 0, px: 3, py: 1.75, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paperAlt' }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ color: 'text.secondary' }}>
          <FontAwesomeIcon icon={faBuildingCircleArrowRight} style={{ fontSize: 14 }} />
          <Typography variant="caption" sx={{ fontSize: 13 }}>
            {includedCount} of {contacts.length} contacts will be added
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" color="error" startIcon={<FontAwesomeIcon icon={faTrashCan} />} onClick={onRemove}>
            Remove suggestion
          </Button>
          <Button variant="contained" color="primary" startIcon={<FontAwesomeIcon icon={faBuildingCircleArrowRight} />} onClick={onAdd}>
            Move to buyer tracker ({includedCount})
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

// ── Tab: Company info (matches bake-off "Company info" layout) ─────────────
function CompanyTab({ buyer, showFull, onToggleDesc }: { buyer: Buyer; showFull: boolean; onToggleDesc: () => void }) {
  const theme = useTheme();

  // Detect whether the clamped description actually overflows so we only
  // render "Show more" when there's more content to reveal.
  const descRef = useRef<HTMLParagraphElement | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  useLayoutEffect(() => {
    const el = descRef.current;
    if (!el) return;
    // When clamped, scrollHeight > clientHeight indicates overflow.
    setHasOverflow(el.scrollHeight - el.clientHeight > 1);
  }, [buyer.desc, showFull]);

  const items: Array<{ label: string; value: string; icon: typeof faCircleDollar }> = [
    { label: 'Estimated Revenue', value: fmtMoney(buyer.revenue), icon: faCircleDollar },
    { label: 'Employee Estimate', value: fmtNum(buyer.employees), icon: faUsers },
    { label: 'Industry', value: buyer.industry, icon: faTag },
    { label: 'Ownership', value: buyer.ownership, icon: faBriefcase },
    { label: 'Headquarters', value: hqLabel(buyer.hq), icon: faHouse },
    { label: 'Year Founded', value: String(buyer.yearFounded), icon: faFlag },
    { label: 'Funding Stage', value: buyer.fundingStage, icon: faLayerGroup },
    { label: 'Total Funding', value: fmtMoney(buyer.totalFunding), icon: faMoneyBill },
    { label: 'Business Model', value: buyer.businessModel, icon: faBox },
    { label: 'End Customer', value: buyer.endCustomer, icon: faBuilding },
  ];

  return (
    <Stack gap={2.5}>
      {/* Social pills row */}
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <Chip
          component="a"
          href="#"
          target="_blank"
          rel="noopener"
          clickable
          icon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 12 }} />}
          label="Website"
          variant="outlined"
          sx={{ height: 32 }}
        />
        <IconButton size="small" component="a" href="#" target="_blank" rel="noopener" aria-label="LinkedIn" sx={{ width: 32, height: 32, color: 'text.primary' }}>
          <SocialMark kind="linkedin" />
        </IconButton>
      </Stack>

      {/* About */}
      <Box>
        <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: 0.4, color: 'text.secondary', mb: 0.75 }}>About</Typography>
        <Typography
          ref={descRef}
          sx={{
            fontSize: 14, fontWeight: 300, lineHeight: 1.6, color: 'text.primary',
            ...(showFull ? {} : {
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }),
          }}
        >
          {buyer.desc}
        </Typography>
        {(hasOverflow || showFull) && (
          <Button
            size="small"
            variant="text"
            onClick={onToggleDesc}
            aria-expanded={showFull}
            endIcon={
              <FontAwesomeIcon
                icon={faChevronDown}
                style={{
                  fontSize: 11,
                  transform: showFull ? 'rotate(180deg)' : 'none',
                  transition: 'transform 150ms',
                }}
              />
            }
            sx={{ mt: 0.5, ml: -1, textTransform: 'none', fontSize: 13, color: 'text.primary' }}
          >
            {showFull ? 'See less' : 'See more'}
          </Button>
        )}
      </Box>

      {/* Tile grid of datapoints */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 1.25 }}>
        {items.map((it) => (
          <Box
            key={it.label}
            sx={{
              bgcolor: 'background.paperAlt',
              border: '1px solid',
              borderColor: alpha(moondust[900], 0.06),
              borderRadius: 1,
              p: 1.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.75,
            }}
          >
            <Box
              sx={{
                width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: '4px', bgcolor: alpha(theme.palette.text.primary, 0.04), color: 'text.secondary',
              }}
            >
              <FontAwesomeIcon icon={it.icon} style={{ fontSize: 14 }} />
            </Box>
            <Typography sx={{ fontSize: 11, fontWeight: 400, color: 'text.secondary', letterSpacing: 0.4 }}>{it.label}</Typography>
            <Typography sx={{ fontSize: 13, fontWeight: 400, color: 'text.primary' }}>{it.value}</Typography>
          </Box>
        ))}
      </Box>

      {/* Employee growth tiles */}
      <Box>
        <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: 0.4, color: 'text.secondary', mb: 0.75 }}>Employee Growth</Typography>
        <Stack direction="row" spacing={1}>
          {([
            ['1mo', '1 Month'],
            ['3mo', '3 Months'],
            ['6mo', '6 Months'],
            ['1y', '1 Year'],
          ] as const).map(([k, label]) => {
            const v = buyer.empGrowth[k];
            const color = v > 0 ? theme.palette.success.main : v < 0 ? theme.palette.error.main : theme.palette.text.primary;
            return (
              <Box key={k} sx={{ flex: 1, py: 1.25, px: 1.5, bgcolor: 'background.paperAlt', border: '1px solid', borderColor: alpha(moondust[900], 0.06), borderRadius: 1, textAlign: 'center' }}>
                <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', letterSpacing: 0.2, fontSize: 11 }}>{label}</Typography>
                <Typography variant="body1" sx={{ color, fontWeight: 400, fontVariantNumeric: 'tabular-nums' }}>{fmtPct(v)}</Typography>
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Stack>
  );
}

// ── Tab: Rationale (fully monochrome) ──────────────────────────────────────
function RationaleTab({ buyer }: { buyer: Buyer }) {
  const theme = useTheme();
  const subs: Array<[string, number, string]> = [
    ['Strategic fit', buyer.scores.strategicFit, 'How closely this buyer\'s stated investment thesis, portfolio mix, and recent M&A activity overlaps with the target\'s vertical and ICP.'],
    ['Acquisition history', buyer.scores.acquisitionHistory, 'Frequency, recency, and average cheque size of comparable platform or bolt-on acquisitions in the last 36 months.'],
    ['Financial capacity', buyer.scores.financialCapacity, 'Available dry powder, balance-sheet strength, and leverage headroom relative to the target\'s likely deal size.'],
    ['Relationship signals', buyer.scores.relationshipSignals, 'Warm intros, prior NDA history, conference touchpoints, and shared portfolio connections sourced from Datasite\'s CRM graph.'],
  ];
  const overallTip =
    'A 0–100 composite of the four sub-scores, weighted by deal-stage relevance. 85+ is high-conviction; 70–84 is primary outreach; below 70 is conditional.';
  return (
    <Stack spacing={3}>
      <Stack direction="row" alignItems="center" spacing={2.5} sx={{ p: 2, bgcolor: 'background.paperAlt', border: '1px solid', borderColor: alpha(moondust[900], 0.06), borderRadius: 1 }}>
        <DonutScore score={buyer.score} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Typography variant="caption" sx={{ letterSpacing: 0.4, fontWeight: 500, color: 'text.secondary' }}>Overall Fit Score</Typography>
            <Tooltip title={overallTip} arrow placement="top">
              <Box component="span" sx={{ color: 'text.secondary', display: 'inline-flex', cursor: 'help' }}>
                <FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 12 }} />
              </Box>
            </Tooltip>
          </Stack>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            {buyer.score >= 85 ? 'Top-tier match — high conviction outreach candidate.' : buyer.score >= 70 ? 'Strong match — recommended for primary outreach wave.' : 'Conditional match — review before adding to outreach.'}
          </Typography>
        </Box>
      </Stack>

      <Box>
        <SectionTitle>Score Breakdown</SectionTitle>
        <Stack spacing={1.5}>
          {subs.map(([label, val, tip]) => (
            <Box key={label}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <Typography variant="body2">{label}</Typography>
                  <Tooltip title={tip} arrow placement="top">
                    <Box component="span" sx={{ color: 'text.secondary', display: 'inline-flex', cursor: 'help' }}>
                      <FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 12 }} />
                    </Box>
                  </Tooltip>
                </Stack>
                <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums' }}>{val}</Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={val}
                sx={{
                  height: 6, borderRadius: 100,
                  bgcolor: alpha(theme.palette.text.primary, 0.08),
                  '& .MuiLinearProgress-bar': { bgcolor: 'text.primary', borderRadius: 100 },
                }}
              />
            </Box>
          ))}
        </Stack>
      </Box>

      {/* AI rationale — sparkles kept here because AI is explicit */}
      <Box sx={{
        p: 2,
        bgcolor: 'background.paperAlt',
        border: '1px solid',
        borderColor: alpha(moondust[900], 0.06),
        borderRadius: 1,
      }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1, color: 'text.secondary', letterSpacing: 0.4, fontSize: 12 }}>
          <FontAwesomeIcon icon={faSparkles} />
          <Typography variant="caption" sx={{ fontWeight: 500, letterSpacing: 0.4 }}>AI Rationale</Typography>
        </Stack>
        {buyer.narrative.split('\n\n').map((p, i) => (
          <Typography key={i} variant="body2" sx={{ lineHeight: 1.6, mb: 1.25, '&:last-child': { mb: 0 } }}>
            {p}
          </Typography>
        ))}
      </Box>
    </Stack>
  );
}

// ── Tab: Acquisitions (Halo table styling, matching bake-off FUNDING) ──────
function AcquisitionsTab({ buyer }: { buyer: Buyer }) {
  return (
    <Stack spacing={1.25}>
      <Table size="small" sx={{ '& th, & td': { fontSize: 14 }, '& tbody td': { color: 'text.secondary' } }}>
        <TableHead>
          <TableRow>
            {['Date', 'Company acquired', 'Acq. value', 'EV', 'Bank', 'Revenue', 'Type'].map((h) => (
              <TableCell
                key={h}
                sx={{
                  fontWeight: 600, color: 'text.primary',
                  bgcolor: 'background.default',
                }}
              >
                {h}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {buyer.acquisitions.map((a, i) => (
            <TableRow key={i} hover>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{fmtDate(a.date)}</TableCell>
              <TableCell>
                <Box component="a" href="#" sx={{
                  color: 'text.primary', textDecoration: 'none', fontWeight: 400,
                  '&:hover': { textDecoration: 'underline', textUnderlineOffset: '3px' },
                }}>
                  {a.target}
                </Box>
              </TableCell>
              <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(a.acquisitionValue)}</TableCell>
              <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(a.enterpriseValue)}</TableCell>
              <TableCell>{a.bank}</TableCell>
              <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(a.revenue)}</TableCell>
              <TableCell>{a.maType}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.5 }}>
        {buyer.acquisitions.length} recent acquisition{buyer.acquisitions.length === 1 ? '' : 's'}
      </Typography>
    </Stack>
  );
}

// ── Tab: Contacts (matches bake-off MgmtBios pattern) ──────────────────────
// Curated Unsplash photos of professionals in business attire — neutral
// backgrounds, suits/blazers, head-and-shoulders crops. These read as
// M&A-credible far more reliably than pravatar.cc (which is uncurated and
// often returns casual or non-portrait shots).
const PRO_HEADSHOTS = [
  'https://images.unsplash.com/photo-1560250097-0b93528c311a',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7',
  'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e',
  'https://images.unsplash.com/photo-1521119989659-a83eee488004',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80',
  'https://images.unsplash.com/photo-1542190891-2093d38760f2',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e',
  'https://images.unsplash.com/photo-1564564321837-a57b7070ac4f',
  'https://images.unsplash.com/photo-1551836022-deb4988cc6c0',
  'https://images.unsplash.com/photo-1463453091185-61582044d556',
  'https://images.unsplash.com/photo-1593104547489-5cfb3839a3b5',
];

function headshotFor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return PRO_HEADSHOTS[h % PRO_HEADSHOTS.length] + '?w=120&h=120&fit=crop&crop=faces&auto=format';
}

function ContactsTab({
  contacts,
  onToggle,
  fullscreen,
}: {
  contacts: Buyer['contactsList'];
  onToggle: (i: number) => void;
  fullscreen: boolean;
}) {
  // Bake-off's MgmtBios has both a summary (1-line role) and a Career History
  // block. Our seeded data only has one blurb, so we use the first sentence as
  // the summary and the rest as career history. Matches the bake-off layout
  // exactly otherwise.
  function splitBlurb(blurb: string): { summary: string; history: string } {
    const idx = blurb.indexOf('. ');
    if (idx < 0 || idx === blurb.length - 2) return { summary: blurb, history: '' };
    return { summary: blurb.slice(0, idx + 1), history: blurb.slice(idx + 2) };
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: fullscreen
          ? { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }
          : { xs: '1fr', sm: 'repeat(2, 1fr)' },
        gap: 1.5,
        alignItems: 'stretch',
      }}
    >
      {contacts.map((c, idx) => {
        const { summary, history } = splitBlurb(c.summary);
        return (
          <Stack
            key={idx}
            gap={1.5}
            sx={{
              bgcolor: 'background.paperAlt',
              border: '1px solid',
              borderColor: alpha(moondust[900], 0.06),
              borderRadius: 1,
              p: 2,
              height: '100%',
            }}
          >
            <Stack direction="row" alignItems="center" gap={1.5}>
              <Avatar
                src={headshotFor(c.first + '-' + c.last + '-' + c.title)}
                sx={{ width: 48, height: 48, bgcolor: c.avatarColor, color: 'common.white' }}
              >
                {c.first[0]}{c.last[0]}
              </Avatar>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontSize: 16, fontWeight: 600, lineHeight: 1.4, color: 'text.primary' }}>{c.first} {c.last}</Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{c.title}</Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.5 }}>{c.location}</Typography>
              </Box>
            </Stack>
            <Typography sx={{ fontSize: 13, fontWeight: 300, lineHeight: 1.6, color: 'text.primary' }}>{summary}</Typography>
            {history && (
              <Box sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
                <Typography sx={{ fontSize: 11, fontWeight: 400, color: 'text.secondary', letterSpacing: 0.15, mb: 0.5 }}>Career History</Typography>
                <Typography sx={{ fontSize: 12, fontWeight: 300, color: 'text.primary', lineHeight: 1.5 }}>{history}</Typography>
              </Box>
            )}
            <Stack direction="row" gap={1} alignItems="center" sx={{ mt: 'auto', pt: 1, borderTop: 1, borderColor: 'divider' }}>
              <Button
                size="small"
                variant="text"
                component="a"
                href="#"
                target="_blank"
                startIcon={<SocialMark kind="linkedin" />}
                sx={{ fontSize: 12, color: 'text.secondary', ml: -0.5 }}
              >
                LinkedIn
              </Button>
              <Button
                size="small"
                variant="text"
                component="a"
                href="#"
                target="_blank"
                startIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 11 }} />}
                sx={{ fontSize: 12, color: 'text.secondary' }}
              >
                Bio
              </Button>
              <Box sx={{ flex: 1 }} />
              <HaloSwitch
                checked={c.include}
                onChange={() => onToggle(idx)}
                label="Included"
                labelPlacement="start"
                labelProps={{
                  sx: {
                    ml: 0,
                    '& .MuiFormControlLabel-label': { fontSize: 12, color: 'text.secondary', mr: 1 },
                  },
                }}
              />
            </Stack>
          </Stack>
        );
      })}
    </Box>
  );
}

// ── Tab: News (matches bake-off pattern — date|source on left, story on right) ──
function NewsTab({ buyer }: { buyer: Buyer }) {
  return (
    <Box>
      {/* Section header — matches bake-off SectionHdr ("title + meta + actions") */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 2 }}>
        <Stack direction="row" alignItems="baseline" gap={1.5} flexWrap="wrap" sx={{ minWidth: 0 }}>
          <Typography variant="h5" sx={{ fontSize: 20, fontWeight: 300, lineHeight: 1, color: 'text.primary', m: 0 }}>Company news</Typography>
          <Typography component="span" sx={{ fontSize: 14, fontWeight: 400, lineHeight: 1, color: 'text.secondary' }}>Last 6 months</Typography>
        </Stack>
      </Stack>
      <Stack gap={1}>
        {buyer.news.map((n, i) => (
          <Box
            key={i}
            sx={{
              display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '100px 1fr' },
              gap: 2.5, p: 2,
              bgcolor: 'background.paperAlt',
              border: '1px solid',
              borderColor: alpha(moondust[900], 0.06),
              borderRadius: 1,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 400, color: 'text.primary' }}>{fmtDate(n.date)}</Typography>
              <Typography sx={{ fontSize: 12, fontWeight: 400, color: 'text.secondary', letterSpacing: '0.15px' }}>{n.source}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: 15, fontWeight: 400, color: 'text.primary', display: 'block', mb: 0.5 }}>
                {n.headline}
              </Typography>
              {n.byline && (
                <Typography sx={{ fontSize: 12, fontWeight: 300, color: 'text.secondary', mb: 1 }}>{n.byline}</Typography>
              )}
              <Stack component="ul" gap={0.5} sx={{ p: 0, m: 0, listStyle: 'none' }}>
                {n.bullets.map((b, j) => (
                  <Typography
                    component="li"
                    key={j}
                    sx={{
                      fontSize: 13, fontWeight: 300, lineHeight: 1.55, color: 'text.primary',
                      pl: 1.75, position: 'relative',
                      '&::before': {
                        content: '""', position: 'absolute',
                        left: 0, top: 8, width: 4, height: 4,
                        borderRadius: '50%', bgcolor: 'text.secondary',
                      },
                    }}
                  >
                    {b}
                  </Typography>
                ))}
              </Stack>
              <Box
                component="a"
                href="#"
                sx={{
                  mt: 1, display: 'inline-flex', alignItems: 'center', gap: 0.75,
                  fontSize: 12, fontWeight: 400, color: 'text.secondary', textDecoration: 'none',
                  '&:hover': { color: 'text.primary', textDecoration: 'underline', textUnderlineOffset: '3px' },
                }}
              >
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 11 }} />
                Read full article
              </Box>
            </Box>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

// ── Tab: CRM (Halo metadata grid + Salesforce link button) ─────────────────
function CrmTab({ buyer }: { buyer: Buyer }) {
  if (!buyer.crm) return null;
  const rows: Array<[string, string]> = [
    ['Account Name', buyer.crm.accountName],
    ['Account Type', buyer.crm.accountType],
    ['Owner', buyer.crm.owner],
  ];
  return (
    <Stack spacing={3}>
      <Box>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
          <SectionTitle>Salesforce Account</SectionTitle>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            startIcon={<FontAwesomeIcon icon={faCloud} />}
            endIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 11 }} />}
          >
            Open in Salesforce
          </Button>
        </Stack>
        <Box>
          {rows.map(([k, v]) => (
            <Stack
              key={k}
              direction="row"
              spacing={2}
              sx={{ py: 1.25, borderBottom: 1, borderColor: 'divider', alignItems: 'baseline' }}
            >
              <Typography variant="caption" sx={{ flex: '0 0 140px', color: 'text.secondary', letterSpacing: 0.2, fontWeight: 500 }}>
                {k}
              </Typography>
              <Typography variant="body2" sx={{ flex: 1 }}>{v}</Typography>
            </Stack>
          ))}
        </Box>
      </Box>

      <Box>
        <SectionTitle>Recent Activity</SectionTitle>
        <Typography variant="body2" sx={{ lineHeight: 1.55 }}>{buyer.crm.recentActivity}</Typography>
      </Box>
    </Stack>
  );
}


// ── DonutScore — score / 100 inside a donut chart ─────────────────────────
function DonutScore({ score, size = 96, stroke = 10 }: { score: number; size?: number; stroke?: number }) {
  const theme = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <Box component="svg" width={size} height={size} sx={{ transform: 'rotate(-90deg)' }} aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={alpha(theme.palette.text.primary, 0.08)}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={theme.palette.text.primary}
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${c}`}
          strokeLinecap="round"
        />
      </Box>
      <Box
        sx={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Typography sx={{ fontSize: 28, fontWeight: 600, lineHeight: 1, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
          {score}
        </Typography>
      </Box>
    </Box>
  );
}

function SocialMark({ kind }: { kind: 'linkedin' }) {
  if (kind === 'linkedin') {
    return (
      <Box component="svg" viewBox="0 0 24 24" sx={{ width: 13, height: 13, flexShrink: 0 }} aria-hidden>
        <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.76s.78-1.76 1.75-1.76 1.75.79 1.75 1.76-.78 1.76-1.75 1.76zM20 19h-3v-5.6c0-1.12-.83-2-1.78-2-1.13 0-1.92.85-1.92 2V19h-3V8h3v1.5c.5-.92 1.45-1.5 2.45-1.5 2.39 0 4.25 1.97 4.25 4.6V19z" fill="currentColor" />
      </Box>
    );
  }
  return null;
}

// ── Section title ──────────────────────────────────────────────────────────
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      variant="caption"
      sx={{ display: 'block', mb: 1.25, color: 'text.secondary', letterSpacing: 0.4, fontSize: 12, fontWeight: 500 }}
    >
      {children}
    </Typography>
  );
}
