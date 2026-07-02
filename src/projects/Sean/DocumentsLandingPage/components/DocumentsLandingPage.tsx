import {
  faChevronDown,
  faChevronRight,
  faEye,
  faFileExcel,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFolder,
  faFolderOpen,
  faMagnifyingGlass,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Chip,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { Fragment, useState } from 'react';
import {
  DatasitePageHeader,
  DatasitePrototypeShell,
  diligenceNavItems,
} from '~/shared';
import { amber, jade, moondust, ruby, tanzanite } from '~/theme/halo/theme';

type FileType = 'pdf' | 'xlsx' | 'docx' | 'pptx';

interface DocItem {
  id: string;
  name: string;
  type: FileType;
  unread: boolean;
  isNew?: boolean;
  modified: string;
  size: string;
  lastViewed: string | null;
}

interface Folder {
  id: string;
  name: string;
  items: DocItem[];
}

const FILE_COLORS: Record<FileType, string> = {
  pdf: ruby[600],
  xlsx: jade[600],
  docx: tanzanite[600],
  pptx: amber[600],
};

const FILE_ICONS = {
  pdf: faFilePdf,
  xlsx: faFileExcel,
  docx: faFileWord,
  pptx: faFilePowerpoint,
};

const FOLDERS: Folder[] = [
  {
    id: 'financial',
    name: '01 – Financial Statements',
    items: [
      { id: 'f1', name: 'CIM 2024 Final.pdf', type: 'pdf', unread: true, isNew: true, modified: 'May 3, 2026', size: '4.2 MB', lastViewed: null },
      { id: 'f2', name: 'Management Accounts Q1 2026.xlsx', type: 'xlsx', unread: false, modified: 'Apr 28, 2026', size: '1.8 MB', lastViewed: '2 days ago' },
      { id: 'f3', name: 'Pro Forma Model.xlsx', type: 'xlsx', unread: true, modified: 'Apr 30, 2026', size: '3.1 MB', lastViewed: null },
      { id: 'f4', name: 'Revenue Bridge FY2025.xlsx', type: 'xlsx', unread: false, modified: 'Apr 15, 2026', size: '892 KB', lastViewed: '5 days ago' },
    ],
  },
  {
    id: 'legal',
    name: '02 – Legal Documents',
    items: [
      { id: 'l1', name: 'Share Purchase Agreement v3.pdf', type: 'pdf', unread: false, modified: 'Apr 22, 2026', size: '2.6 MB', lastViewed: '1 day ago' },
      { id: 'l2', name: 'NDA – Executed.pdf', type: 'pdf', unread: true, isNew: true, modified: 'May 4, 2026', size: '344 KB', lastViewed: null },
      { id: 'l3', name: 'IP Assignment Agreement.docx', type: 'docx', unread: true, modified: 'Apr 27, 2026', size: '218 KB', lastViewed: null },
    ],
  },
  {
    id: 'mgmt',
    name: '03 – Management Presentations',
    items: [
      { id: 'm1', name: 'Board Deck April 2026.pptx', type: 'pptx', unread: false, modified: 'Apr 18, 2026', size: '7.4 MB', lastViewed: '6 days ago' },
      { id: 'm2', name: 'Strategic Overview.pptx', type: 'pptx', unread: false, modified: 'Apr 10, 2026', size: '5.1 MB', lastViewed: '8 days ago' },
    ],
  },
  {
    id: 'dd',
    name: '04 – Due Diligence Reports',
    items: [
      { id: 'd1', name: 'Environmental Impact Report.pdf', type: 'pdf', unread: true, isNew: true, modified: 'May 4, 2026', size: '9.8 MB', lastViewed: null },
      { id: 'd2', name: 'Technical Due Diligence.pdf', type: 'pdf', unread: true, modified: 'Apr 29, 2026', size: '6.2 MB', lastViewed: null },
      { id: 'd3', name: 'HR Summary Report.pdf', type: 'pdf', unread: false, modified: 'Apr 20, 2026', size: '1.4 MB', lastViewed: '4 days ago' },
      { id: 'd4', name: 'Insurance Schedule 2026.xlsx', type: 'xlsx', unread: true, modified: 'Apr 26, 2026', size: '567 KB', lastViewed: null },
      { id: 'd5', name: 'IT Infrastructure Overview.pptx', type: 'pptx', unread: false, modified: 'Apr 12, 2026', size: '3.3 MB', lastViewed: '10 days ago' },
    ],
  },
];

const UNREAD_TOTAL = FOLDERS.reduce(
  (sum, f) => sum + f.items.filter(d => d.unread).length,
  0,
);

export default function DocumentsLandingPage() {
  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(FOLDERS.map(f => f.id)),
  );
  const [filter, setFilter] = useState<'all' | 'unread' | 'viewed'>('all');
  const [search, setSearch] = useState('');

  const toggleFolder = (id: string) =>
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const navItems = diligenceNavItems.map(item => ({
    ...item,
    active: item.label === 'Documents',
  }));

  const filteredFolders = FOLDERS.map(folder => ({
    ...folder,
    items: folder.items.filter(doc => {
      if (filter === 'unread' && !doc.unread) return false;
      if (filter === 'viewed' && doc.unread) return false;
      if (search && !doc.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    }),
  })).filter(folder => folder.items.length > 0);

  return (
    <DatasitePrototypeShell productMode="diligence" navItems={navItems}>
      <DatasitePageHeader
        title="Documents"
        description="Project Phoenix — Data Room"
      />
      <Box sx={{ px: 3, pb: 4 }}>
        {UNREAD_TOTAL > 0 && filter !== 'unread' && (
          <Alert
            severity="info"
            sx={{ mb: 2 }}
            action={
              <Chip
                label="Show unread only"
                size="small"
                onClick={() => setFilter('unread')}
                sx={{ cursor: 'pointer', alignSelf: 'center' }}
              />
            }
          >
            <Typography variant="body2">
              <strong>{UNREAD_TOTAL} documents</strong> you haven't viewed yet
            </Typography>
          </Alert>
        )}

        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
          <TextField
            size="small"
            placeholder="Search documents…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, color: moondust[500] }} />
                </InputAdornment>
              ),
            }}
            sx={{ width: 280 }}
          />
          <Stack direction="row" spacing={1}>
            {(['all', 'unread', 'viewed'] as const).map(f => (
              <Chip
                key={f}
                label={f === 'unread' ? `Unread (${UNREAD_TOTAL})` : f === 'all' ? 'All' : 'Viewed'}
                size="small"
                variant={filter === f ? 'filled' : 'outlined'}
                color={filter === f ? 'primary' : 'default'}
                onClick={() => setFilter(f)}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Stack>
        </Stack>

        <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell width={24} padding="none" />
                <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Modified</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Size</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Last viewed</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredFolders.map(folder => {
                const folderUnread = folder.items.filter(d => d.unread).length;
                const isOpen = expanded.has(folder.id);
                return (
                  <Fragment key={folder.id}>
                    <TableRow
                      hover
                      onClick={() => toggleFolder(folder.id)}
                      sx={{ cursor: 'pointer', bgcolor: moondust[100] }}
                    >
                      <TableCell padding="none" />
                      <TableCell colSpan={4}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Box sx={{ color: moondust[500], fontSize: 11, width: 12, display: 'flex', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={isOpen ? faChevronDown : faChevronRight} />
                          </Box>
                          <Box sx={{ color: moondust[600], fontSize: 14, display: 'flex', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={isOpen ? faFolderOpen : faFolder} />
                          </Box>
                          <Typography variant="body2" fontWeight={600} color="text.primary">
                            {folder.name}
                          </Typography>
                          {folderUnread > 0 && (
                            <Chip
                              label={`${folderUnread} unread`}
                              size="small"
                              sx={{
                                height: 18,
                                fontSize: 11,
                                bgcolor: tanzanite[50],
                                color: tanzanite[700],
                                border: `1px solid ${tanzanite[200]}`,
                              }}
                            />
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>

                    {isOpen && folder.items.map(doc => (
                      <TableRow
                        key={doc.id}
                        hover
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell padding="none" align="center">
                          {doc.unread && (
                            <Box
                              sx={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                bgcolor: tanzanite[600],
                                mx: 'auto',
                              }}
                            />
                          )}
                        </TableCell>

                        <TableCell sx={{ pl: 4 }}>
                          <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box sx={{ fontSize: 15, color: FILE_COLORS[doc.type], flexShrink: 0, display: 'flex' }}>
                              <FontAwesomeIcon icon={FILE_ICONS[doc.type]} />
                            </Box>
                            <Typography
                              variant="body2"
                              fontWeight={doc.unread ? 600 : 400}
                              color="text.primary"
                            >
                              {doc.name}
                            </Typography>
                            {doc.isNew && (
                              <Chip
                                label="New"
                                size="small"
                                sx={{
                                  height: 16,
                                  fontSize: 10,
                                  bgcolor: tanzanite[600],
                                  color: '#fff',
                                  '& .MuiChip-label': { px: 0.75 },
                                }}
                              />
                            )}
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {doc.modified}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {doc.size}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          {doc.unread ? (
                            <Typography variant="body2" sx={{ color: tanzanite[600], fontWeight: 500 }}>
                              Not viewed
                            </Typography>
                          ) : (
                            <Stack direction="row" alignItems="center" spacing={0.75}>
                              <Box sx={{ color: moondust[400], fontSize: 12, display: 'flex' }}>
                                <FontAwesomeIcon icon={faEye} />
                              </Box>
                              <Typography variant="body2" color="text.secondary">
                                {doc.lastViewed}
                              </Typography>
                            </Stack>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </Box>
      </Box>
    </DatasitePrototypeShell>
  );
}
