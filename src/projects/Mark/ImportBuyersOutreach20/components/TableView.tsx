/**
 * TableView — the table representation of the buyer tracker (V1).
 *
 * Pared-back column set per the V1 brief:
 *   Company (anchor chip on the RHS) │ Stage (inline Select + days) │
 *   Priority │ Score │ Requires attention │ Last activity │ Notes │ Assignee
 *
 * Removed from V1: Source, HQ, Contacts (still in the buyer detail panel).
 */
import {
  faChevronDown,
  faComment,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { forwardRef } from 'react';
import {
  Box,
  Checkbox,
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

/** Custom Select icon — replaces MUI's default ▼ triangle with the same
 *  Halo chevron used by the filter buttons. Uses `forwardRef` and passes
 *  through `className` so MUI's own positioning rules (the
 *  `.MuiSelect-icon` class — absolute, right: 7px, vertically centred)
 *  apply identically whether the menu is closed or open. No extra padding
 *  on the wrapper or the chevron drifts. */
const SelectChevron = forwardRef<HTMLSpanElement, { className?: string }>(
  function SelectChevron({ className }, ref) {
    return (
      <Box
        component="span"
        ref={ref}
        className={className}
        sx={{
          color: 'text.secondary',
          display: 'flex',
          alignItems: 'center',
          fontSize: 11,
          pointerEvents: 'none',
        }}
      >
        <FontAwesomeIcon icon={faChevronDown} />
      </Box>
    );
  },
);

import { STAGES, type Buyer, type Stage } from '../../../Joe/BuyerTrackerOutreach/data';
import {
  AnchorIcon,
  LastActivity,
  OwnerAvatar,
  PriorityPill,
  ScoreBar,
  WarningIcon,
} from './BuyerPills';

export type SortKey =
  | 'company'
  | 'stage'
  | 'priority'
  | 'score'
  | 'warning'
  | 'lastActivity'
  | 'notes'
  | 'owner';

export interface SortState {
  key: SortKey;
  dir: 'asc' | 'desc';
}

interface Props {
  rows: Buyer[];
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  allSelected: boolean;
  someSelected: boolean;
  onOpen: (id: string) => void;
  onChangeStage: (id: string, next: Stage) => void;
  sort: SortState;
  onSort: (k: SortKey) => void;
}

export default function TableView({
  rows,
  selected,
  onToggleSelect,
  onToggleAll,
  allSelected,
  someSelected,
  onOpen,
  onChangeStage,
  sort,
  onSort,
}: Props) {
  return (
    <Box sx={{ flex: 1, overflow: 'auto', bgcolor: 'background.default' }}>
      <Table size="small" stickyHeader sx={{ '& th, & td': { fontSize: 13.5 } }}>
        <TableHead>
          <TableRow>
            <TableCell padding="checkbox" sx={{ pl: 3, bgcolor: 'background.default' }}>
              <Checkbox
                size="small"
                checked={allSelected}
                indeterminate={someSelected}
                onChange={onToggleAll}
              />
            </TableCell>
            <SortHeader sort={sort} k="company" label="Company" onClick={onSort} />
            <SortHeader sort={sort} k="stage" label="Stage" onClick={onSort} />
            <SortHeader sort={sort} k="priority" label="Priority" onClick={onSort} />
            <SortHeader sort={sort} k="score" label="Score" onClick={onSort} />
            <SortHeader sort={sort} k="warning" label="Requires attention" onClick={onSort} align="center" />
            <SortHeader sort={sort} k="lastActivity" label="Last activity" onClick={onSort} />
            <SortHeader sort={sort} k="notes" label="Notes" onClick={onSort} align="center" />
            <SortHeader sort={sort} k="owner" label="Assignee" onClick={onSort} align="center" />
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((b) => {
            const isSel = selected.has(b.id);
            return (
              <TableRow
                key={b.id}
                hover
                selected={isSel}
                onClick={() => onOpen(b.id)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell padding="checkbox" sx={{ pl: 3 }} onClick={(e) => e.stopPropagation()}>
                  <Checkbox size="small" checked={isSel} onChange={() => onToggleSelect(b.id)} />
                </TableCell>
                {/* Company: name on LHS, anchor chip pushed to the RHS of the
                    cell so anchor buyers read as a deliberate marker. */}
                <TableCell sx={{ width: 260, minWidth: 220 }}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ width: '100%', justifyContent: 'space-between' }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {b.name}
                    </Typography>
                    {b.anchor && (
                      <Box sx={{ flexShrink: 0 }}>
                        <AnchorIcon size={11} />
                      </Box>
                    )}
                  </Stack>
                </TableCell>
                {/* Stage: real dropdown to set the stage inline, with the
                    days-in-stage label sitting to the right of the control.
                    All Selects render at the same fixed width — longer
                    stage names (e.g. "Management Presentation") truncate
                    with an ellipsis rather than stretching the column. */}
                <TableCell
                  sx={{ width: 240, minWidth: 240 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Select
                      size="small"
                      value={b.stage}
                      onChange={(e) => onChangeStage(b.id, e.target.value as Stage)}
                      IconComponent={SelectChevron}
                      // Render the selected value through a truncating Box
                      // so long stage names ellipsis cleanly.
                      renderValue={(v) => (
                        <Box
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {v as string}
                        </Box>
                      )}
                      sx={{
                        // Fixed width across every row so the column reads
                        // as a column, not a ragged list of dropdowns.
                        width: 170,
                        '& .MuiSelect-select': { py: 0.5, fontSize: 13 },
                      }}
                    >
                      {STAGES.map((s) => (
                        <MenuItem key={s} value={s} sx={{ fontSize: 13 }}>{s}</MenuItem>
                      ))}
                    </Select>
                    {b.stage !== 'Passed' && (
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                      >
                        {b.stageDays}d
                      </Typography>
                    )}
                  </Stack>
                </TableCell>
                <TableCell sx={{ width: 110, minWidth: 110 }}>
                  <PriorityPill p={b.priority} />
                </TableCell>
                <TableCell sx={{ width: 180, minWidth: 180 }}>
                  <ScoreBar score={b.score} direction={b.scoreDir} />
                </TableCell>
                <TableCell align="center" sx={{ width: 160, minWidth: 160 }}>
                  {/* WarningIcon is a flex Stack — text-align on the cell
                      doesn't centre it. Wrap in a centring Box. */}
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <WarningIcon count={b.warnings.length} />
                  </Box>
                </TableCell>
                <TableCell sx={{ width: 130, minWidth: 130, whiteSpace: 'nowrap', color: 'text.secondary' }}>
                  <LastActivity iso={b.lastActivity} />
                </TableCell>
                <TableCell align="center" sx={{ width: 80, minWidth: 80 }}>
                  {b.notes.length > 0 && (
                    <Tooltip title={`${b.notes.length} note${b.notes.length === 1 ? '' : 's'}`}>
                      <Stack
                        component="span"
                        direction="row"
                        alignItems="center"
                        spacing={0.5}
                        sx={{ color: 'text.secondary', display: 'inline-flex' }}
                      >
                        <FontAwesomeIcon icon={faComment} style={{ fontSize: 13 }} />
                        <Typography variant="caption" sx={{ fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
                          {b.notes.length}
                        </Typography>
                      </Stack>
                    </Tooltip>
                  )}
                </TableCell>
                <TableCell align="center" sx={{ width: 90, minWidth: 90 }}>
                  {/* Box wrapper because Avatar is display: flex — text-align
                      on the cell doesn't centre it. */}
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <OwnerAvatar ownerId={b.ownerId} />
                  </Box>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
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
  align?: 'right' | 'center';
}) {
  const isActive = sort.key === k;
  return (
    <TableCell
      onClick={() => onClick(k)}
      align={align}
      sx={{
        cursor: 'pointer',
        userSelect: 'none',
        bgcolor: 'background.default',
        color: 'text.primary',
        fontWeight: 500,
        '&:hover': { color: 'primary.main' },
        pr: align === 'right' ? 3 : undefined,
        whiteSpace: 'nowrap',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        sx={{
          display: 'inline-flex',
          justifyContent: align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start',
        }}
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
