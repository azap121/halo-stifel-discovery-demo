import {
  faChevronDown,
  faChevronRight,
  faClockRotateLeft,
  faFileExcel,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFolder,
  faFolderOpen,
  faGlobe,
  faInfoCircle,
  faStar,
  faUpload,
  faUser,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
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

interface VersionEntry {
  version: string;
  uploadedBy: string;
  date: string;
  note?: string;
}

interface AccessEntry {
  user: string;
  role: string;
  accessed: string;
  downloads: number;
}

interface DocDetail {
  id: string;
  index: number;
  name: string;
  type: FileType;
  status: 'Published' | 'Not Published';
  size: string;
  uploadedBy: string;
  uploadedDate: string;
  translatedTo: string[];
  translationStatus: 'complete' | 'in-progress' | 'none';
  versions: VersionEntry[];
  access: AccessEntry[];
}

interface FolderRow {
  id: string;
  index: number;
  name: string;
  items: DocDetail[];
}

const DOCS: FolderRow[] = [
  {
    id: 'room1',
    index: 1,
    name: 'Room 1',
    items: [
      {
        id: 'd1',
        index: 2,
        name: 'CIM 2024 Final.pdf',
        type: 'pdf',
        status: 'Published',
        size: '4.2 MB',
        uploadedBy: 'Sarah Mitchell',
        uploadedDate: 'May 3, 2026',
        translatedTo: ['French', 'German'],
        translationStatus: 'complete',
        versions: [
          { version: 'v3', uploadedBy: 'Sarah Mitchell', date: 'May 3, 2026 09:12', note: 'Final version for distribution' },
          { version: 'v2', uploadedBy: 'James Park', date: 'Apr 28, 2026 14:30', note: 'Exec summary revised' },
          { version: 'v1', uploadedBy: 'Sarah Mitchell', date: 'Apr 20, 2026 10:00' },
        ],
        access: [
          { user: 'Sarah Mitchell', role: 'Admin', accessed: '2 hours ago', downloads: 0 },
          { user: 'David Chen', role: 'Reviewer', accessed: 'Yesterday', downloads: 1 },
          { user: 'Anna Kowalski', role: 'Reviewer', accessed: '3 days ago', downloads: 2 },
          { user: 'Marcus Webb', role: 'Viewer', accessed: '5 days ago', downloads: 0 },
        ],
      },
      {
        id: 'd2',
        index: 3,
        name: 'Management Accounts Q1.xlsx',
        type: 'xlsx',
        status: 'Published',
        size: '1.8 MB',
        uploadedBy: 'James Park',
        uploadedDate: 'Apr 28, 2026',
        translatedTo: ['French'],
        translationStatus: 'in-progress',
        versions: [
          { version: 'v2', uploadedBy: 'James Park', date: 'Apr 28, 2026 14:30', note: 'Q1 actuals added' },
          { version: 'v1', uploadedBy: 'James Park', date: 'Apr 15, 2026 09:00' },
        ],
        access: [
          { user: 'David Chen', role: 'Reviewer', accessed: 'Today', downloads: 1 },
          { user: 'Anna Kowalski', role: 'Reviewer', accessed: '2 days ago', downloads: 0 },
        ],
      },
      {
        id: 'd3',
        index: 4,
        name: 'NDA – Executed.pdf',
        type: 'pdf',
        status: 'Not Published',
        size: '344 KB',
        uploadedBy: 'Sarah Mitchell',
        uploadedDate: 'May 4, 2026',
        translatedTo: [],
        translationStatus: 'none',
        versions: [
          { version: 'v1', uploadedBy: 'Sarah Mitchell', date: 'May 4, 2026 11:22' },
        ],
        access: [],
      },
    ],
  },
  {
    id: 'legal',
    index: 5,
    name: 'Legal Documents',
    items: [
      {
        id: 'd4',
        index: 6,
        name: 'Share Purchase Agreement v3.pdf',
        type: 'pdf',
        status: 'Not Published',
        size: '2.6 MB',
        uploadedBy: 'Legal Team',
        uploadedDate: 'Feb 20, 2026',
        translatedTo: [],
        translationStatus: 'none',
        versions: [
          { version: 'v3', uploadedBy: 'Legal Team', date: 'Feb 20, 2026 11:20', note: 'Redlines incorporated' },
          { version: 'v2', uploadedBy: 'Legal Team', date: 'Feb 10, 2026 09:00' },
          { version: 'v1', uploadedBy: 'Legal Team', date: 'Jan 28, 2026 15:45' },
        ],
        access: [
          { user: 'Sarah Mitchell', role: 'Admin', accessed: 'Last week', downloads: 1 },
        ],
      },
      {
        id: 'd5',
        index: 7,
        name: 'IP Assignment Agreement.docx',
        type: 'docx',
        status: 'Not Published',
        size: '218 KB',
        uploadedBy: 'Legal Team',
        uploadedDate: 'Mar 31, 2026',
        translatedTo: [],
        translationStatus: 'none',
        versions: [
          { version: 'v1', uploadedBy: 'Legal Team', date: 'Mar 31, 2026 10:58' },
        ],
        access: [],
      },
    ],
  },
];

const ALL_DOCS = DOCS.flatMap(f => f.items);

// ── Detail panel content (shared between Drawer and Dialog) ──────────────────

function DetailContent({ doc, onClose }: { doc: DocDetail; onClose: () => void }) {
  const [tab, setTab] = useState(0);

  return (
    <>
      {/* Header */}
      <Box sx={{ px: 3, pt: 3, pb: 0 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box sx={{ fontSize: 22, color: FILE_COLORS[doc.type], flexShrink: 0, display: 'flex' }}>
              <FontAwesomeIcon icon={FILE_ICONS[doc.type]} />
            </Box>
            <Box>
              <Typography variant="body1" fontWeight={600} lineHeight={1.3}>
                {doc.name}
              </Typography>
              <Stack direction="row" spacing={1} mt={0.5} alignItems="center">
                <Chip
                  label={doc.status}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: 11,
                    bgcolor: doc.status === 'Published' ? jade[50] : moondust[100],
                    color: doc.status === 'Published' ? jade[700] : moondust[600],
                    border: `1px solid ${doc.status === 'Published' ? jade[200] : moondust[300]}`,
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {doc.size} · Uploaded {doc.uploadedDate}
                </Typography>
              </Stack>
            </Box>
          </Stack>
          <IconButton size="small" onClick={onClose} sx={{ mt: -0.5 }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ mt: 2, borderBottom: `1px solid ${moondust[200]}` }}
        >
          <Tab label="Overview" sx={{ fontSize: 13, minHeight: 40 }} />
          <Tab label="History" sx={{ fontSize: 13, minHeight: 40 }} />
          <Tab label="Translations" sx={{ fontSize: 13, minHeight: 40 }} />
          <Tab label="Access" sx={{ fontSize: 13, minHeight: 40 }} />
        </Tabs>
      </Box>

      {/* Tab content */}
      <Box sx={{ px: 3, py: 2.5, overflowY: 'auto' }}>
        {/* Overview */}
        {tab === 0 && (
          <Stack spacing={2.5}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 2,
              }}
            >
              {[
                { label: 'File type', value: doc.type.toUpperCase() },
                { label: 'File size', value: doc.size },
                { label: 'Uploaded by', value: doc.uploadedBy },
                { label: 'Uploaded', value: doc.uploadedDate },
                { label: 'Current version', value: doc.versions[0]?.version ?? 'v1' },
                { label: 'Total versions', value: String(doc.versions.length) },
              ].map(({ label, value }) => (
                <Box key={label}>
                  <Typography variant="caption" color="text.secondary" display="block" mb={0.25}>
                    {label}
                  </Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {value}
                  </Typography>
                </Box>
              ))}
            </Box>

            <Divider />

            <Box>
              <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                Translation status
              </Typography>
              {doc.translationStatus === 'none' ? (
                <Typography variant="body2" color="text.secondary">
                  No translations
                </Typography>
              ) : (
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {doc.translatedTo.map(lang => (
                    <Chip
                      key={lang}
                      label={lang}
                      size="small"
                      sx={{ height: 20, fontSize: 12, bgcolor: jade[50], color: jade[700], border: `1px solid ${jade[200]}` }}
                    />
                  ))}
                  {doc.translationStatus === 'in-progress' && (
                    <Chip
                      label="Translating…"
                      size="small"
                      sx={{ height: 20, fontSize: 12, bgcolor: amber[50], color: amber[700], border: `1px solid ${amber[200]}` }}
                    />
                  )}
                </Stack>
              )}
            </Box>
          </Stack>
        )}

        {/* History */}
        {tab === 1 && (
          <Stack spacing={0}>
            {doc.versions.map((v, i) => (
              <Box key={v.version}>
                <Stack direction="row" spacing={2} py={1.5} alignItems="flex-start">
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      bgcolor: i === 0 ? tanzanite[600] : moondust[100],
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <FontAwesomeIcon
                      icon={i === 0 ? faClockRotateLeft : faClockRotateLeft}
                      style={{ fontSize: 13, color: i === 0 ? '#fff' : moondust[500] }}
                    />
                  </Box>
                  <Box flex={1}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="body2" fontWeight={600}>
                          {v.version}
                        </Typography>
                        {i === 0 && (
                          <Chip
                            label="Current"
                            size="small"
                            sx={{ height: 16, fontSize: 10, bgcolor: tanzanite[50], color: tanzanite[700], border: `1px solid ${tanzanite[200]}` }}
                          />
                        )}
                      </Stack>
                      <Button
                        size="small"
                        variant="text"
                        sx={{ fontSize: 12, color: tanzanite[600], minWidth: 'auto', px: 1 }}
                      >
                        Download
                      </Button>
                    </Stack>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {v.uploadedBy} · {v.date}
                    </Typography>
                    {v.note && (
                      <Typography variant="caption" color="text.secondary" display="block" mt={0.25}>
                        {v.note}
                      </Typography>
                    )}
                  </Box>
                </Stack>
                {i < doc.versions.length - 1 && (
                  <Box sx={{ ml: 2, width: 1, height: 16, borderLeft: `2px solid ${moondust[200]}` }} />
                )}
              </Box>
            ))}
          </Stack>
        )}

        {/* Translations */}
        {tab === 2 && (
          <Stack spacing={2}>
            {doc.translationStatus === 'none' ? (
              <Box
                sx={{
                  py: 4,
                  textAlign: 'center',
                  bgcolor: moondust[50],
                  borderRadius: 1,
                  border: `1px solid ${moondust[200]}`,
                }}
              >
                <Box sx={{ color: moondust[400], fontSize: 24, mb: 1, display: 'flex', justifyContent: 'center' }}>
                  <FontAwesomeIcon icon={faGlobe} />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  This document has not been translated.
                </Typography>
                <Button size="small" variant="outlined" sx={{ mt: 2 }}>
                  Request translation
                </Button>
              </Box>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: moondust[50] }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Language</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Completed</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {doc.translatedTo.map(lang => (
                    <TableRow key={lang}>
                      <TableCell>
                        <Typography variant="body2">{lang}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label="Complete"
                          size="small"
                          sx={{ height: 18, fontSize: 11, bgcolor: jade[50], color: jade[700], border: `1px solid ${jade[200]}` }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" fontSize={12}>
                          May 4, 2026
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Button size="small" variant="text" sx={{ fontSize: 12, color: tanzanite[600], minWidth: 'auto', px: 1 }}>
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {doc.translationStatus === 'in-progress' && (
                    <TableRow>
                      <TableCell>
                        <Typography variant="body2">German</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label="In progress"
                          size="small"
                          sx={{ height: 18, fontSize: 11, bgcolor: amber[50], color: amber[700], border: `1px solid ${amber[200]}` }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" fontSize={12}>—</Typography>
                      </TableCell>
                      <TableCell />
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </Stack>
        )}

        {/* Access */}
        {tab === 3 && (
          doc.access.length === 0 ? (
            <Box
              sx={{
                py: 4,
                textAlign: 'center',
                bgcolor: moondust[50],
                borderRadius: 1,
                border: `1px solid ${moondust[200]}`,
              }}
            >
              <Box sx={{ color: moondust[400], fontSize: 24, mb: 1, display: 'flex', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faUser} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                No one has accessed this document yet.
              </Typography>
            </Box>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: moondust[50] }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>User</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Last accessed</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Downloads</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {doc.access.map(a => (
                  <TableRow key={a.user}>
                    <TableCell>
                      <Typography variant="body2">{a.user}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">{a.role}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary" fontSize={12}>{a.accessed}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary" fontSize={12}>{a.downloads}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )
        )}
      </Box>
    </>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function DocumentDeepDive() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['room1']));
  const [selectedDoc, setSelectedDoc] = useState<DocDetail | null>(null);
  const [viewMode, setViewMode] = useState<'panel' | 'dialog'>('panel');
  const [activeTab, setActiveTab] = useState(0);

  const navItems = diligenceNavItems.map(item => ({
    ...item,
    active: item.label === 'Documents',
  }));

  const toggleFolder = (id: string) =>
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const handleDocClick = (doc: DocDetail) => {
    setSelectedDoc(prev => prev?.id === doc.id ? null : doc);
  };

  const closeDetail = () => setSelectedDoc(null);

  const isDialogMode = viewMode === 'dialog';
  const isPanelOpen = viewMode === 'panel' && Boolean(selectedDoc);

  return (
    <DatasitePrototypeShell productMode="diligence" navItems={navItems}>
      <DatasitePageHeader
        title="Documents"
        description="Project Phoenix — Index"
      />

      <Box sx={{ px: 3, pb: 4 }}>
        {/* View mode toggle */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            sx={{ borderBottom: `1px solid ${moondust[200]}` }}
          >
            <Tab label="Insights" />
            <Tab label="Folders & Shortcuts" />
          </Tabs>

          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <FontAwesomeIcon icon={faInfoCircle} style={{ fontSize: 12, color: moondust[400] }} />
              <Typography variant="caption" color="text.secondary">
                Document detail:
              </Typography>
            </Stack>
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, v) => v && setViewMode(v)}
              size="small"
              sx={{ height: 28 }}
            >
              <ToggleButton value="panel" sx={{ px: 1.5, fontSize: 12 }}>
                Panel
              </ToggleButton>
              <ToggleButton value="dialog" sx={{ px: 1.5, fontSize: 12 }}>
                Dialog
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>
        </Stack>

        {/* Main layout: table + optional right panel */}
        <Stack direction="row" spacing={0} sx={{ alignItems: 'flex-start' }}>
          {/* Table */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ border: `1px solid ${moondust[200]}`, borderRadius: isPanelOpen ? '4px 0 0 4px' : 1, overflow: 'hidden' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: moondust[50] }}>
                    <TableCell width={32} padding="none" />
                    <TableCell width={48} sx={{ fontWeight: 600, fontSize: 12 }}>Index</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Name</TableCell>
                    <TableCell width={90} sx={{ fontWeight: 600, fontSize: 12 }}>Type</TableCell>
                    <TableCell width={110} sx={{ fontWeight: 600, fontSize: 12 }}>Status</TableCell>
                    <TableCell width={160} sx={{ fontWeight: 600, fontSize: 12 }}>Translations</TableCell>
                    <TableCell width={130} sx={{ fontWeight: 600, fontSize: 12 }}>Date</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {DOCS.map(folder => {
                    const isOpen = expanded.has(folder.id);
                    return (
                      <Fragment key={folder.id}>
                        <TableRow
                          hover
                          onClick={() => toggleFolder(folder.id)}
                          sx={{ cursor: 'pointer', bgcolor: moondust[50] }}
                        >
                          <TableCell padding="none" align="center">
                            <IconButton size="small" sx={{ color: moondust[400] }} onClick={e => e.stopPropagation()}>
                              <FontAwesomeIcon icon={faStar} style={{ fontSize: 11 }} />
                            </IconButton>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary" fontSize={12}>{folder.index}</Typography>
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <Box sx={{ color: moondust[500], fontSize: 11, width: 14, display: 'flex' }}>
                                <FontAwesomeIcon icon={isOpen ? faChevronDown : faChevronRight} />
                              </Box>
                              <Box sx={{ color: moondust[600], fontSize: 15, display: 'flex' }}>
                                <FontAwesomeIcon icon={isOpen ? faFolderOpen : faFolder} />
                              </Box>
                              <Typography variant="body2" fontWeight={600}>{folder.name}</Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary" fontSize={12}>Folder</Typography>
                          </TableCell>
                          <TableCell colSpan={3} />
                        </TableRow>

                        {isOpen && folder.items.map(doc => {
                          const isSelected = selectedDoc?.id === doc.id;
                          return (
                            <TableRow
                              key={doc.id}
                              hover
                              selected={isSelected}
                              onClick={() => handleDocClick(doc)}
                              sx={{
                                cursor: 'pointer',
                                ...(isSelected && {
                                  bgcolor: `${tanzanite[50]} !important`,
                                  '& td': { borderLeft: 0 },
                                  '& > td:first-of-type': { borderLeft: `3px solid ${tanzanite[600]}` },
                                }),
                              }}
                            >
                              <TableCell padding="none" align="center">
                                <IconButton size="small" sx={{ color: moondust[400] }} onClick={e => e.stopPropagation()}>
                                  <FontAwesomeIcon icon={faStar} style={{ fontSize: 11 }} />
                                </IconButton>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" color="text.secondary" fontSize={12}>{doc.index}</Typography>
                              </TableCell>
                              <TableCell sx={{ pl: 4 }}>
                                <Stack direction="row" alignItems="center" spacing={1.5}>
                                  <Box sx={{ fontSize: 15, color: FILE_COLORS[doc.type], flexShrink: 0, display: 'flex' }}>
                                    <FontAwesomeIcon icon={FILE_ICONS[doc.type]} />
                                  </Box>
                                  <Typography variant="body2">{doc.name}</Typography>
                                </Stack>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" color="text.secondary" fontSize={12} sx={{ textTransform: 'uppercase' }}>{doc.type}</Typography>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={doc.status}
                                  size="small"
                                  sx={{
                                    height: 18,
                                    fontSize: 11,
                                    bgcolor: doc.status === 'Published' ? jade[50] : moondust[100],
                                    color: doc.status === 'Published' ? jade[700] : moondust[600],
                                    border: `1px solid ${doc.status === 'Published' ? jade[200] : moondust[300]}`,
                                  }}
                                />
                              </TableCell>
                              <TableCell>
                                {doc.translatedTo.length > 0 ? (
                                  <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                    {doc.translatedTo.map(lang => (
                                      <Chip
                                        key={lang}
                                        label={lang}
                                        size="small"
                                        sx={{ height: 16, fontSize: 10, bgcolor: jade[50], color: jade[700], border: `1px solid ${jade[200]}` }}
                                      />
                                    ))}
                                    {doc.translationStatus === 'in-progress' && (
                                      <Chip
                                        label="…"
                                        size="small"
                                        sx={{ height: 16, fontSize: 10, bgcolor: amber[50], color: amber[700], border: `1px solid ${amber[200]}` }}
                                      />
                                    )}
                                  </Stack>
                                ) : (
                                  <Typography variant="body2" sx={{ color: moondust[400], fontSize: 12 }}>—</Typography>
                                )}
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" color="text.secondary" fontSize={12}>{doc.uploadedDate}</Typography>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>

            {/* Status bar */}
            <Box
              sx={{
                px: 2,
                py: 1,
                bgcolor: moondust[50],
                border: `1px solid ${moondust[200]}`,
                borderTop: 0,
                borderRadius: '0 0 4px 4px',
              }}
            >
              <Typography variant="caption" color="text.secondary">
                {selectedDoc
                  ? `${selectedDoc.name} selected — ${viewMode === 'panel' ? 'see details panel →' : 'detail dialog is open'}`
                  : 'Click a document to see details.'}
              </Typography>
            </Box>
          </Box>

          {/* Right panel (panel mode only) */}
          {isPanelOpen && selectedDoc && (
            <Box
              sx={{
                width: 380,
                flexShrink: 0,
                border: `1px solid ${moondust[200]}`,
                borderLeft: `1px solid ${tanzanite[200]}`,
                borderRadius: '0 4px 4px 0',
                bgcolor: 'background.paper',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: 600,
                overflow: 'hidden',
              }}
            >
              <DetailContent doc={selectedDoc} onClose={closeDetail} />
            </Box>
          )}
        </Stack>
      </Box>

      {/* Dialog mode */}
      {isDialogMode && selectedDoc && (
        <Dialog
          open
          onClose={closeDetail}
          maxWidth="md"
          fullWidth
          PaperProps={{ sx: { height: '75vh', display: 'flex', flexDirection: 'column' } }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
            <DetailContent doc={selectedDoc} onClose={closeDetail} />
          </Box>
        </Dialog>
      )}
    </DatasitePrototypeShell>
  );
}
