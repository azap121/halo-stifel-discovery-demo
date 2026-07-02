import {
  faArrowDownToLine,
  faArrowUpFromBracket,
  faCircleCheck,
  faCircleDot,
  faEllipsisVertical,
  faEye,
  faFile,
  faFileChartColumn,
  faFileContract,
  faFileExcel,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFolder,
  faFolderOpen,
  faMagnifyingGlass,
  faStar,
  faStarHalfStroke,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Box,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { DatasitePageHeader, DatasitePrototypeShell } from '~/shared';

// ── Types ─────────────────────────────────────────────────────────────────────

type DocStatus = 'published' | 'under-review' | 'draft';
type DocType = 'pdf' | 'excel' | 'word' | 'powerpoint' | 'chart' | 'contract' | 'other';

interface Doc {
  id: string;
  name: string;
  type: DocType;
  workstream: string;
  folder: string;
  status: DocStatus;
  uploadedBy: string;
  initials: string;
  updatedAt: string;
  size: string;
  views: number;
  starred: boolean;
}

// ── Static data ───────────────────────────────────────────────────────────────

const docs: Doc[] = [
  {
    id: '1',
    name: 'Q1 2026 Financial Model — Final.xlsx',
    type: 'excel',
    workstream: 'Financial DD',
    folder: 'Financial Models',
    status: 'published',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 29, 2026',
    size: '4.2 MB',
    views: 38,
    starred: true,
  },
  {
    id: '2',
    name: 'Management Presentation — Project Lighthouse.pptx',
    type: 'powerpoint',
    workstream: 'Commercial & Market',
    folder: 'Management Presentations',
    status: 'published',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 28, 2026',
    size: '12.1 MB',
    views: 91,
    starred: true,
  },
  {
    id: '3',
    name: 'Revenue Recognition Policy.pdf',
    type: 'pdf',
    workstream: 'Legal & Compliance',
    folder: 'Policies',
    status: 'published',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 27, 2026',
    size: '1.8 MB',
    views: 22,
    starred: false,
  },
  {
    id: '4',
    name: 'HR Org Chart v3.pdf',
    type: 'pdf',
    workstream: 'HR & People',
    folder: 'Org Charts',
    status: 'under-review',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 26, 2026',
    size: '0.9 MB',
    views: 15,
    starred: false,
  },
  {
    id: '5',
    name: 'IT Security Assessment Summary.docx',
    type: 'word',
    workstream: 'IT & Technology',
    folder: 'Security',
    status: 'draft',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 25, 2026',
    size: '2.3 MB',
    views: 4,
    starred: false,
  },
  {
    id: '6',
    name: 'Tax Structuring Analysis — Draft.pdf',
    type: 'pdf',
    workstream: 'Tax',
    folder: 'Tax Analysis',
    status: 'under-review',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 24, 2026',
    size: '3.1 MB',
    views: 9,
    starred: false,
  },
  {
    id: '7',
    name: 'EBITDA Bridge 2023–2025.xlsx',
    type: 'excel',
    workstream: 'Financial DD',
    folder: 'Financial Models',
    status: 'published',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 23, 2026',
    size: '5.7 MB',
    views: 44,
    starred: true,
  },
  {
    id: '8',
    name: 'Customer Contract — Acme Corp.pdf',
    type: 'contract',
    workstream: 'Legal & Compliance',
    folder: 'Contracts',
    status: 'published',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 22, 2026',
    size: '2.0 MB',
    views: 17,
    starred: false,
  },
  {
    id: '9',
    name: 'Market Share Analysis — Competitors.pdf',
    type: 'chart',
    workstream: 'Commercial & Market',
    folder: 'Market Research',
    status: 'published',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 21, 2026',
    size: '1.5 MB',
    views: 29,
    starred: false,
  },
  {
    id: '10',
    name: 'Employment Agreement Template.docx',
    type: 'word',
    workstream: 'HR & People',
    folder: 'Templates',
    status: 'draft',
    uploadedBy: 'Annie Johnson',
    initials: 'AJ',
    updatedAt: 'Apr 20, 2026',
    size: '0.4 MB',
    views: 2,
    starred: false,
  },
];

const workstreams = ['All', 'Financial DD', 'Commercial & Market', 'Legal & Compliance', 'HR & People', 'IT & Technology', 'Tax'];

// ── Helpers ───────────────────────────────────────────────────────────────────

function fileIcon(type: DocType) {
  const icons: Record<DocType, typeof faFile> = {
    pdf: faFilePdf,
    excel: faFileExcel,
    word: faFileWord,
    powerpoint: faFilePowerpoint,
    chart: faFileChartColumn,
    contract: faFileContract,
    other: faFile,
  };
  return icons[type];
}

function fileIconColor(type: DocType): string {
  const colors: Record<DocType, string> = {
    pdf: '#E94160',    // ruby
    excel: '#286648',  // emerald
    word: '#2F3F7F',   // tanzanite
    powerpoint: '#B34814', // amber
    chart: '#5C6AA6',  // tanzanite light
    contract: '#5E3E79', // amethyst
    other: '#6A6A69',
  };
  return colors[type];
}

function statusConfig(status: DocStatus) {
  if (status === 'published')    return { label: 'Published',    color: 'success.main', bg: 'background.alertSuccess', icon: faCircleCheck };
  if (status === 'under-review') return { label: 'Under Review', color: 'warning.main', bg: 'background.alertWarning', icon: faStarHalfStroke };
  return { label: 'Draft', color: 'text.secondary', bg: 'action.hover', icon: faCircleDot };
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function DiligenceDocumentDashboard() {
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState('');
  const [activeWorkstream, setActiveWorkstream] = useState('All');

  const tabFilter = (doc: Doc) => {
    if (tab === 1) return doc.starred;
    if (tab === 2) return doc.status === 'draft' || doc.status === 'under-review';
    return true;
  };

  const wsFilter = (doc: Doc) =>
    activeWorkstream === 'All' || doc.workstream === activeWorkstream;

  const searchFilter = (doc: Doc) =>
    !search || doc.name.toLowerCase().includes(search.toLowerCase()) ||
    doc.folder.toLowerCase().includes(search.toLowerCase());

  const filtered = docs.filter((d) => tabFilter(d) && wsFilter(d) && searchFilter(d));

  return (
    <DatasitePrototypeShell productMode="diligence" defaultExpanded>
      <DatasitePageHeader
        title="My Documents"
        description="Project Lighthouse — documents you've uploaded or contributed"
        actions={
          <Stack direction="row" spacing={1}>
            <Chip
              icon={<FontAwesomeIcon icon={faFolder} style={{ fontSize: 11 }} />}
              label={`${docs.length} documents`}
              size="small"
              sx={{ bgcolor: 'action.hover', fontWeight: 500 }}
            />
          </Stack>
        }
      />

      <Box sx={{ bgcolor: 'background.defaultAlt', minHeight: '100%' }}>

        {/* Toolbar */}
        <Box sx={{ px: 4, pt: 3, pb: 0, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36, py: 0, fontSize: 13 } }}
            >
              <Tab label="All Documents" />
              <Tab label={<Stack direction="row" spacing={0.75} alignItems="center"><FontAwesomeIcon icon={faStar} /><span>Starred</span></Stack>} />
              <Tab label="In Progress" />
            </Tabs>

            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                size="small"
                placeholder="Search documents…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ width: 240, '& .MuiInputBase-root': { fontSize: 13 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Box sx={{ color: 'text.disabled', fontSize: 13 }}>
                        <FontAwesomeIcon icon={faMagnifyingGlass} />
                      </Box>
                    </InputAdornment>
                  ),
                }}
              />
              <Tooltip title="Upload document">
                <IconButton size="small" color="primary">
                  <FontAwesomeIcon icon={faArrowUpFromBracket} style={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>

          {/* Workstream filter chips */}
          <Stack direction="row" spacing={1} sx={{ pb: 2, overflowX: 'auto', flexWrap: 'nowrap' }}>
            {workstreams.map((ws) => (
              <Chip
                key={ws}
                label={ws}
                size="small"
                onClick={() => setActiveWorkstream(ws)}
                variant={activeWorkstream === ws ? 'filled' : 'outlined'}
                color={activeWorkstream === ws ? 'primary' : 'default'}
                sx={{ fontSize: 12, flexShrink: 0 }}
              />
            ))}
          </Stack>
        </Box>

        {/* Document table */}
        <Box sx={{ px: 4, py: 3 }}>
          {filtered.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Box sx={{ color: 'text.disabled', fontSize: 32, mb: 2 }}>
                <FontAwesomeIcon icon={faFolderOpen} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                No documents match your filters.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& .MuiTableCell-root': { py: 1.5, fontSize: 12, fontWeight: 600, color: 'text.secondary', bgcolor: 'background.defaultAlt' } }}>
                    <TableCell sx={{ width: 40 }} />
                    <TableCell>Name</TableCell>
                    <TableCell>Workstream</TableCell>
                    <TableCell>Folder</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Updated</TableCell>
                    <TableCell align="right">Views</TableCell>
                    <TableCell align="right">Size</TableCell>
                    <TableCell sx={{ width: 80 }} />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((doc, i) => {
                    const status = statusConfig(doc.status);
                    return (
                      <TableRow
                        key={doc.id}
                        sx={{
                          cursor: 'pointer',
                          '&:hover': { bgcolor: 'action.hover' },
                          '& .MuiTableCell-root': { py: 1.5, fontSize: 13 },
                          borderTop: i === 0 ? 'none' : '1px solid',
                          borderColor: 'divider',
                        }}
                      >
                        {/* Star */}
                        <TableCell sx={{ pl: 2, pr: 0 }}>
                          <Box sx={{ color: doc.starred ? 'warning.main' : 'action.disabled', fontSize: 13 }}>
                            <FontAwesomeIcon icon={faStar} />
                          </Box>
                        </TableCell>

                        {/* Name + file icon */}
                        <TableCell>
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Box sx={{ color: fileIconColor(doc.type), fontSize: 16, flexShrink: 0 }}>
                              <FontAwesomeIcon icon={fileIcon(doc.type)} />
                            </Box>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.3 }}>
                                {doc.name}
                              </Typography>
                              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
                                <Avatar sx={{ width: 14, height: 14, fontSize: 8, bgcolor: 'primary.main' }}>
                                  {doc.initials}
                                </Avatar>
                                <Typography variant="caption" color="text.secondary">
                                  {doc.uploadedBy}
                                </Typography>
                              </Stack>
                            </Box>
                          </Stack>
                        </TableCell>

                        {/* Workstream */}
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">{doc.workstream}</Typography>
                        </TableCell>

                        {/* Folder */}
                        <TableCell>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <Box sx={{ color: 'text.disabled', fontSize: 12 }}>
                              <FontAwesomeIcon icon={faFolder} />
                            </Box>
                            <Typography variant="body2" color="text.secondary">{doc.folder}</Typography>
                          </Stack>
                        </TableCell>

                        {/* Status */}
                        <TableCell>
                          <Chip
                            icon={<FontAwesomeIcon icon={status.icon} style={{ fontSize: 10 }} />}
                            label={status.label}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: 11,
                              fontWeight: 600,
                              color: status.color,
                              bgcolor: status.bg,
                              '& .MuiChip-icon': { color: 'inherit', ml: 0.75 },
                            }}
                          />
                        </TableCell>

                        {/* Updated */}
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">{doc.updatedAt}</Typography>
                        </TableCell>

                        {/* Views */}
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="flex-end">
                            <Box sx={{ color: 'text.disabled', fontSize: 12 }}>
                              <FontAwesomeIcon icon={faEye} />
                            </Box>
                            <Typography variant="body2" color="text.secondary">{doc.views}</Typography>
                          </Stack>
                        </TableCell>

                        {/* Size */}
                        <TableCell align="right">
                          <Typography variant="body2" color="text.secondary">{doc.size}</Typography>
                        </TableCell>

                        {/* Actions */}
                        <TableCell>
                          <Stack direction="row" spacing={0} justifyContent="flex-end">
                            <Tooltip title="Download">
                              <IconButton size="small" sx={{ opacity: 0.5, '&:hover': { opacity: 1 } }}>
                                <FontAwesomeIcon icon={faArrowDownToLine} style={{ fontSize: 13 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="More">
                              <IconButton size="small" sx={{ opacity: 0.5, '&:hover': { opacity: 1 } }}>
                                <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              <Divider />
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="caption" color="text.secondary">
                  Showing {filtered.length} of {docs.length} documents
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </DatasitePrototypeShell>
  );
}
