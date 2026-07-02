import { faPlus, faMagnifyingGlass } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Chip,
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { AppLogo } from './shared/AppLogo';
import { StarRating } from './shared/StarRating';

export interface Partner {
  initials: string;
  color: string;
  name: string;
  contact: string;
  type: string;
  tier: string;
  status: string;
  pendingCount?: number;
  rating: number;
  ratingCount: number;
}

const PARTNERS: Partner[] = [
  { initials: 'ON', color: 'blue', name: 'Ontra', contact: 'S. Kim · s.kim@ontra.ai', type: 'Technology', tier: 'Strategic', status: 'published', rating: 4.6, ratingCount: 8 },
  { initials: 'GR', color: 'green', name: 'Grata', contact: 'J. Park · j.park@grata.com', type: 'Technology', tier: 'Strategic', status: 'published', rating: 4.5, ratingCount: 12 },
  { initials: 'ML', color: 'purple', name: 'Mergerlinks', contact: 'D. Reyes · d.reyes@mergerlinks.com', type: 'Go-to-market', tier: 'Listed', status: 'published', rating: 4.2, ratingCount: 5 },
  { initials: 'SH', color: 'teal', name: 'Sherpany', contact: 'L. Müller · l.muller@sherpany.com', type: 'Technology', tier: 'Preferred', status: 'update-pending', pendingCount: 1, rating: 4.3, ratingCount: 9 },
  { initials: 'PW', color: 'red', name: 'PwC', contact: 'L. Nguyen · l.nguyen@pwc.com', type: 'Go-to-market', tier: 'Strategic', status: 'published', rating: 4.6, ratingCount: 11 },
];

function StatusChip({ status, pendingCount }: { status: string; pendingCount?: number }) {
  if (status === 'published') return <Chip label="Published" size="small" color="success" />;
  if (status === 'featured') return <Chip label="Featured" size="small" sx={{ bgcolor: 'action.selected', color: 'text.secondary' }} />;
  if (status === 'update-pending')
    return <Chip label={`${pendingCount ?? 1} Pending Update${(pendingCount ?? 1) > 1 ? 's' : ''}`} size="small" color="warning" />;
  return null;
}

interface Props {
  onEdit: (partner: Partner) => void;
  onAdd: () => void;
  onReview: (partner: Partner) => void;
}

export function PartnershipsListPage({ onEdit, onAdd, onReview }: Props) {
  const [search, setSearch] = useState('');

  const filtered = PARTNERS.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.type.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 3,
          py: 1.5,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          flexShrink: 0,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 500 }}>
          Published Partnerships
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField
          size="small"
          placeholder="Search partners…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: 200 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, opacity: 0.5 }} />
                </InputAdornment>
              ),
            },
          }}
        />
        <Button
          variant="contained"
          size="small"
          startIcon={<FontAwesomeIcon icon={faPlus} />}
          onClick={onAdd}
        >
          Add Partner
        </Button>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: 'background.default' }}>
        <Paper variant="outlined" sx={{ borderRadius: 2 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Partner</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Tier</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Rating</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow
                    key={p.name}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={p.status === 'update-pending' ? () => onReview(p) : () => onEdit(p)}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <AppLogo initials={p.initials} color={p.color} />
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {p.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {p.contact}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{p.type}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{p.tier}</Typography>
                    </TableCell>
                    <TableCell>
                      <StatusChip status={p.status} pendingCount={p.pendingCount} />
                    </TableCell>
                    <TableCell>
                      <StarRating value={p.rating} count={p.ratingCount} />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      {p.status === 'update-pending' ? (
                        <Button size="small" variant="text" onClick={() => onReview(p)}>
                          Review Update
                        </Button>
                      ) : (
                        <Button size="small" variant="text" onClick={() => onEdit(p)}>
                          Edit
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </Box>
  );
}
