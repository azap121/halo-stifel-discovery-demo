import { useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisVertical,
  faMagnifyingGlass,
} from '@fortawesome/pro-light-svg-icons';
import { moondust, ruby } from '~/theme/halo/theme';
import { PartyAvatar, PARTY_COLORS } from '../shared/PartyAvatar';
import { QuickLookPanel } from './QuickLookPanel';
import type { Member, Party } from '../mockData';
import { PARTIES } from '../mockData';

interface FlatRow {
  id: string;
  member: Member;
  party: Party | null;
  folderCount: number;
  docCount: number;
  sectionType: 'internal' | 'external';
  sectionLabel: string;
}

const STATUS_DOT_COLOR: Record<string, string> = {
  active:  '#639922',
  invited: '#EF9F27',
  pending: moondust[400],
};

function buildRows(): FlatRow[] {
  const rows: FlatRow[] = [];
  for (const party of PARTIES.filter((p) => p.side === 'internal')) {
    for (const m of party.members) {
      rows.push({ id: `${party.id}-${m.id}`, member: m, party, folderCount: party.folderCount, docCount: party.docCount, sectionType: 'internal', sectionLabel: 'Internal' });
    }
  }
  for (const party of PARTIES.filter((p) => p.side === 'external')) {
    for (const m of party.members) {
      rows.push({ id: `${party.id}-${m.id}`, member: m, party, folderCount: party.folderCount, docCount: party.docCount, sectionType: 'external', sectionLabel: 'External' });
    }
  }
  return rows;
}

interface ListViewProps {
  onNavigateToAccess: (partyId: string) => void;
}

export function ListView({ onNavigateToAccess }: ListViewProps) {
  const allRows = useMemo(() => buildRows(), []);
  const [search, setSearch] = useState('');
  const [filterSide, setFilterSide] = useState<'internal' | 'external' | null>(null);
  const [filterPending, setFilterPending] = useState(false);
  const [quickLookRowId, setQuickLookRowId] = useState<string | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    let rows = allRows;
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter((r) => r.member.name.toLowerCase().includes(q) || r.member.email.toLowerCase().includes(q) || (r.party?.label ?? '').toLowerCase().includes(q));
    }
    if (filterSide) rows = rows.filter((r) => r.sectionType === filterSide);
    if (filterPending) rows = rows.filter((r) => r.member.status === 'pending' || r.member.status === 'invited');
    return rows;
  }, [allRows, search, filterSide, filterPending]);

  const counts = useMemo(() => ({
    active:  allRows.filter((r) => r.member.status === 'active').length,
    invited: allRows.filter((r) => r.member.status === 'invited').length,
    pending: allRows.filter((r) => r.member.status === 'pending').length,
  }), [allRows]);

  const sectionOrder: Array<'internal' | 'external'> = ['internal', 'external'];

  const quickLookRow = quickLookRowId ? filtered.find((r) => r.id === quickLookRowId) : null;

  return (
    <Box sx={{ position: 'relative' }}>
      {/* Toolbar */}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
        <TextField
          size="small"
          placeholder="Search people or parties…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: 260 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, color: moondust[500] }} />
              </InputAdornment>
            ),
          }}
        />
        {[
          { label: 'Internal', active: filterSide === 'internal', toggle: () => setFilterSide((v) => v === 'internal' ? null : 'internal') },
          { label: 'External', active: filterSide === 'external', toggle: () => setFilterSide((v) => v === 'external' ? null : 'external') },
          { label: 'Pending',  active: filterPending,             toggle: () => setFilterPending((v) => !v) },
        ].map(({ label, active, toggle }) => (
          <Button
            key={label}
            size="small"
            variant={active ? 'contained' : 'outlined'}
            onClick={toggle}
            sx={{
              textTransform: 'none',
              fontSize: 12,
              fontWeight: 400,
              ...(active ? {} : { color: 'text.secondary', borderColor: 'divider' }),
            }}
          >
            {label}
          </Button>
        ))}
      </Stack>

      {/* Summary bar */}
      <Stack direction="row" spacing={2} sx={{ mb: 1.5 }}>
        {[
          { label: `${counts.active} active`,   color: 'text.secondary' },
          { label: `${counts.invited} invited`, color: 'text.secondary' },
          { label: `${counts.pending} pending`, color: 'text.secondary' },
        ].map(({ label, color }) => (
          <Typography key={label} sx={{ fontSize: 12, color }}>
            {label}
          </Typography>
        ))}
      </Stack>

      {/* Table + quick look container */}
      <Box sx={{ position: 'relative' }}>
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }} ref={tableRef}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'background.default' }}>
                {['Person', 'Team', 'Access', 'Status', 'Actions'].map((h) => (
                  <TableCell key={h} sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {sectionOrder.map((section) => {
                const sectionRows = filtered.filter((r) => r.sectionType === section);
                if (sectionRows.length === 0) return null;
                return [
                  <TableRow key={`section-${section}`} sx={{ bgcolor: 'background.default', pointerEvents: 'none' }}>
                    <TableCell colSpan={5} sx={{ py: 0.75, px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Typography sx={{ fontSize: 11, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {sectionRows[0].sectionLabel}
                      </Typography>
                    </TableCell>
                  </TableRow>,
                  ...sectionRows.map((row) => {
                    const isQuickLookOpen = quickLookRowId === row.id;
                    return (
                      <TableRow
                        key={row.id}
                        sx={{
                          '&:hover': { bgcolor: 'action.hover' },
                          bgcolor: isQuickLookOpen ? 'action.selected' : 'transparent',
                        }}
                      >
                        {/* Person */}
                        <TableCell sx={{ py: 1, width: '28%' }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <PartyAvatar
                              initials={row.member.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                              colorScheme={row.party?.colorScheme ?? 'gray'}
                              size={26}
                            />
                            <Box>
                              <Typography sx={{ fontSize: 13, color: 'text.primary', lineHeight: '18px' }}>
                                {row.member.name}
                              </Typography>
                              <Typography sx={{ fontSize: 11, color: 'text.disabled', lineHeight: '14px' }}>
                                {row.member.email}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>

                        {/* Party */}
                        <TableCell sx={{ py: 1, width: '20%' }}>
                          {row.party ? (
                            <Chip
                              label={row.party.label}
                              size="small"
                              sx={{
                                fontSize: 11,
                                height: 20,
                                bgcolor: PARTY_COLORS[row.party.colorScheme].bg,
                                color: PARTY_COLORS[row.party.colorScheme].text,
                                '& .MuiChip-label': { px: 1 },
                              }}
                            />
                          ) : (
                            <Chip
                              label="No party"
                              size="small"
                              sx={{
                                fontSize: 11,
                                height: 20,
                                bgcolor: moondust[100],
                                color: moondust[500],
                                '& .MuiChip-label': { px: 1 },
                              }}
                            />
                          )}
                        </TableCell>

                        {/* Access */}
                        <TableCell sx={{ py: 1, width: '24%' }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                              {row.party?.isFullAccess
                                ? 'Full access'
                                : `${row.folderCount} folders · ${row.docCount} docs`}
                            </Typography>
                            {!row.party?.isFullAccess && (
                              <Button
                                size="small"
                                variant="text"
                                onClick={() => setQuickLookRowId(isQuickLookOpen ? null : row.id)}
                                sx={{
                                  fontSize: 11,
                                  textTransform: 'none',
                                  color: 'text.secondary',
                                  px: 0.75,
                                  py: 0.25,
                                  minWidth: 0,
                                  '&:hover': { color: 'text.primary' },
                                }}
                              >
                                Quick look
                              </Button>
                            )}
                          </Stack>
                        </TableCell>

                        {/* Status */}
                        <TableCell sx={{ py: 1, width: '14%' }}>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <Box
                              sx={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                bgcolor: STATUS_DOT_COLOR[row.member.status] ?? moondust[400],
                                flexShrink: 0,
                              }}
                            />
                            <Typography sx={{ fontSize: 12, color: 'text.secondary', textTransform: 'capitalize' }}>
                              {row.member.status}
                            </Typography>
                          </Stack>
                        </TableCell>

                        {/* Actions */}
                        <TableCell sx={{ py: 1, width: '14%' }}>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <Tooltip title="More options" arrow>
                              <IconButton
                                size="small"
                                aria-label="Row actions"
                                onClick={(e) => setAnchorEl(e.currentTarget)}
                                sx={{ color: 'text.disabled' }}
                              >
                                <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  }),
                ];
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Quick look overlay */}
        {quickLookRow?.party && (
          <Box sx={{ position: 'absolute', top: 0, right: 0, zIndex: 10 }}>
            <QuickLookPanel
              party={quickLookRow.party}
              memberName={quickLookRow.member.name}
              onClose={() => setQuickLookRowId(null)}
              onViewFull={() => { setQuickLookRowId(null); onNavigateToAccess(quickLookRow.party!.id); }}
            />
          </Box>
        )}
      </Box>

      {/* Overflow menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem sx={{ fontSize: 13 }}>Edit access</MenuItem>
        <MenuItem sx={{ fontSize: 13 }}>Resend invite</MenuItem>
        <MenuItem sx={{ fontSize: 13, color: ruby[700] }}>Remove</MenuItem>
      </Menu>
    </Box>
  );
}
