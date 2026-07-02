import { faPlus } from '@fortawesome/pro-light-svg-icons';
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
import { faMagnifyingGlass } from '@fortawesome/pro-light-svg-icons';
import { AppLogo } from './shared/AppLogo';
import { StarRating } from './shared/StarRating';

export interface App {
  initials: string;
  color: string;
  name: string;
  company: string;
  category: string;
  version: string;
  status: string;
  phase: string;
  rating: number;
  ratingCount: number;
  pendingCount?: number;
}

const APPS: App[] = [
  { initials: 'WM', color: 'blue', name: 'Watermarking', company: 'Datasite', category: 'Efficiency & Productivity', version: '3.2.0', status: 'published', phase: 'Production', rating: 4.5, ratingCount: 14 },
  { initials: 'CE', color: 'purple', name: 'Convert to Excel', company: 'Datasite', category: 'Efficiency & Productivity', version: '2.1.0', status: 'featured', phase: 'Production', rating: 4.2, ratingCount: 8 },
  { initials: 'RR', color: 'orange', name: 'Rapid Redact', company: 'Datasite', category: 'Efficiency & Productivity', version: '1.5.0', status: 'published', phase: 'Preproduction', rating: 4.0, ratingCount: 6 },
];

function StatusChip({ status, pendingCount }: { status: string; pendingCount?: number }) {
  if (status === 'published') return <Chip label="Published" size="small" sx={{ bgcolor: 'action.selected', color: 'text.secondary' }} />;
  if (status === 'featured') return <Chip label="Featured" size="small" color="success" />;
  if (status === 'update-pending') return <Chip label={`${pendingCount ?? 1} Pending Updates`} size="small" color="warning" />;
  return null;
}

interface Props {
  onEdit: (app: App) => void;
  onAdd: () => void;
  onReview: (app: App) => void;
}

export function AppsListPage({ onEdit, onAdd, onReview }: Props) {
  const [search, setSearch] = useState('');

  const filtered = APPS.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.company.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Page topbar */}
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
          Published Apps
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField
          size="small"
          placeholder="Search apps…"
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
          Add App
        </Button>
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: 'background.default' }}>
        <Paper variant="outlined" sx={{ borderRadius: 2 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>App</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Version</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Release Phase</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Rating</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((app) => (
                  <TableRow
                    key={app.name}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={app.status === 'update-pending' ? () => onReview(app) : () => onEdit(app)}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <AppLogo initials={app.initials} color={app.color} />
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {app.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {app.company} · {app.category}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{app.version}</Typography>
                    </TableCell>
                    <TableCell>
                      <StatusChip status={app.status} pendingCount={app.pendingCount} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {app.phase}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StarRating value={app.rating} count={app.ratingCount} />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      {app.status === 'update-pending' ? (
                        <Button size="small" variant="text" onClick={() => onReview(app)}>
                          Review Update
                        </Button>
                      ) : (
                        <Button size="small" variant="text" onClick={() => onEdit(app)}>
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
