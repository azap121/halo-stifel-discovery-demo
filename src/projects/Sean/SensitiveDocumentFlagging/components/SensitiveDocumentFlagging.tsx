import {
  faArrowRight,
  faCircleCheck,
  faEllipsisVertical,
  faFile,
  faFileExcel,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faMagnifyingGlass,
  faScissors,
  faSparkles,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck as faCircleCheckSolid } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  Paper,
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
import { diligenceNavItems } from '~/shared/productNavItems';

// ── Types ─────────────────────────────────────────────────────────────────────

type FileType = 'pdf' | 'excel' | 'word' | 'powerpoint' | 'other';
type DocStatus = 'flagged' | 'cleared' | 'redacted' | 'clean';
type Confidence = 'high' | 'medium' | 'low';
type SensitivityType = 'pii' | 'ssn' | 'bank' | 'compensation' | 'health' | 'confidential';

interface Detection {
  id: string;
  type: SensitivityType;
  label: string;
  page: number;
  excerpt: string;
  state: 'pending' | 'accepted' | 'rejected';
}

interface Doc {
  id: string;
  name: string;
  type: FileType;
  folder: string;
  updatedAt: string;
  uploadedBy: string;
  status: DocStatus;
  confidence: Confidence;
  detections: Detection[];
}

// ── Static data ───────────────────────────────────────────────────────────────

const INITIAL_DOCS: Doc[] = [
  {
    id: '1',
    name: 'Key Employee Agreements.docx',
    type: 'word',
    folder: '03. Organization / 03.02 Employment',
    updatedAt: 'May 1, 2026',
    uploadedBy: 'S. Kim',
    status: 'flagged',
    confidence: 'high',
    detections: [
      { id: 'd1a', type: 'pii',          label: 'PII',            page: 2,  excerpt: 'J•••• H•••••••••, Date of Birth: ••/15/198•', state: 'pending' },
      { id: 'd1b', type: 'ssn',          label: 'SSN',            page: 2,  excerpt: 'Social Security No.: ••• – •• – 5532',         state: 'pending' },
      { id: 'd1c', type: 'bank',         label: 'Bank account',   page: 7,  excerpt: 'Account: ••••••7821 · Routing: 021000089',      state: 'pending' },
      { id: 'd1d', type: 'compensation', label: 'Compensation',   page: 4,  excerpt: 'Base salary of $2••,000 per annum',             state: 'pending' },
    ],
  },
  {
    id: '2',
    name: 'Employee Benefits Summary.pdf',
    type: 'pdf',
    folder: '03. Organization / 03.03 Benefits',
    updatedAt: 'Apr 29, 2026',
    uploadedBy: 'S. Kim',
    status: 'flagged',
    confidence: 'high',
    detections: [
      { id: 'd2a', type: 'health',  label: 'Health record',  page: 3,  excerpt: 'Enrollment in diabetes management plan',  state: 'pending' },
      { id: 'd2b', type: 'pii',    label: 'PII',            page: 1,  excerpt: 'Employee roster: 47 names and addresses',  state: 'pending' },
    ],
  },
  {
    id: '3',
    name: 'Audited Financials FY2023.xlsx',
    type: 'excel',
    folder: '02. Financials / 02.01 Audited',
    updatedAt: 'Apr 22, 2026',
    uploadedBy: 'A. Chen',
    status: 'flagged',
    confidence: 'medium',
    detections: [
      { id: 'd3a', type: 'bank',         label: 'Bank account',   page: 12, excerpt: 'Wire instructions — Account ••••3901',     state: 'pending' },
      { id: 'd3b', type: 'compensation', label: 'Compensation',   page: 8,  excerpt: 'Executive bonus pool: $4.••M aggregate',   state: 'pending' },
    ],
  },
  {
    id: '4',
    name: 'Board Meeting Minutes — Q4 2025.pdf',
    type: 'pdf',
    folder: '05. Governance / 05.01 Board',
    updatedAt: 'Apr 18, 2026',
    uploadedBy: 'R. Torres',
    status: 'flagged',
    confidence: 'medium',
    detections: [
      { id: 'd4a', type: 'confidential', label: 'Confidential',   page: 4,  excerpt: '"...preliminary offer of $•.•B, not for distribution"', state: 'pending' },
      { id: 'd4b', type: 'confidential', label: 'Confidential',   page: 9,  excerpt: 'M&A target: Project ••••••• under NDA',           state: 'pending' },
    ],
  },
  {
    id: '5',
    name: 'IP & Patent Register.xlsx',
    type: 'excel',
    folder: '04. Legal / 04.01 IP',
    updatedAt: 'Apr 12, 2026',
    uploadedBy: 'S. Kim',
    status: 'flagged',
    confidence: 'low',
    detections: [
      { id: 'd5a', type: 'confidential', label: 'Confidential',   page: 2,  excerpt: 'Pending patent filing US2026/••••••••',            state: 'pending' },
    ],
  },
  {
    id: '6',
    name: 'Organization Chart.pdf',
    type: 'pdf',
    folder: '03. Organization / 03.01 Structure',
    updatedAt: 'Apr 18, 2026',
    uploadedBy: 'R. Torres',
    status: 'flagged',
    confidence: 'low',
    detections: [
      { id: 'd6a', type: 'pii',          label: 'PII',            page: 1,  excerpt: '53 employee names and personal titles',            state: 'pending' },
    ],
  },
  {
    id: '7',
    name: 'Revenue Recognition Policy.pdf',
    type: 'pdf',
    folder: '02. Financials / 02.03 Policies',
    updatedAt: 'Apr 15, 2026',
    uploadedBy: 'M. Lawson',
    status: 'cleared',
    confidence: 'low',
    detections: [],
  },
  {
    id: '8',
    name: 'Financial Model v3.xlsx',
    type: 'excel',
    folder: '02. Financials / 02.02 Projections',
    updatedAt: 'Apr 27, 2026',
    uploadedBy: 'A. Chen',
    status: 'cleared',
    confidence: 'low',
    detections: [],
  },
  {
    id: '9',
    name: 'Project Everest – CIM.pdf',
    type: 'pdf',
    folder: '01. Overview / 01.01 CIM & Teasers',
    updatedAt: 'Apr 28, 2026',
    uploadedBy: 'M. Lawson',
    status: 'cleared',
    confidence: 'low',
    detections: [],
  },
  {
    id: '10',
    name: 'Management Presentation.pptx',
    type: 'powerpoint',
    folder: '01. Overview / 01.02 Management',
    updatedAt: 'Apr 25, 2026',
    uploadedBy: 'R. Torres',
    status: 'redacted',
    confidence: 'high',
    detections: [],
  },
  {
    id: '11',
    name: 'Customer Contract — Acme Corp.pdf',
    type: 'pdf',
    folder: '04. Legal / 04.02 Contracts',
    updatedAt: 'Apr 20, 2026',
    uploadedBy: 'S. Kim',
    status: 'redacted',
    confidence: 'high',
    detections: [],
  },
  {
    id: '12',
    name: 'Executive Summary.pdf',
    type: 'pdf',
    folder: '01. Overview / 01.01 CIM & Teasers',
    updatedAt: 'Apr 28, 2026',
    uploadedBy: 'M. Lawson',
    status: 'clean',
    confidence: 'high',
    detections: [],
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

const FILE_ICONS: Record<FileType, typeof faFilePdf> = {
  pdf:        faFilePdf,
  excel:      faFileExcel,
  word:       faFileWord,
  powerpoint: faFilePowerpoint,
  other:      faFile,
};

const FILE_COLORS: Record<FileType, string> = {
  pdf:        '#E74E3C',
  excel:      '#1D7044',
  word:       '#2B579A',
  powerpoint: '#D04425',
  other:      '#6A6A69',
};

const SENSITIVITY_COLOR: Record<SensitivityType, 'error' | 'warning' | 'info' | 'default'> = {
  pii:          'error',
  ssn:          'error',
  health:       'error',
  bank:         'warning',
  compensation: 'warning',
  confidential: 'info',
};

const CONFIDENCE_LABEL: Record<Confidence, string> = {
  high:   'High',
  medium: 'Medium',
  low:    'Low',
};

const CONFIDENCE_COLOR: Record<Confidence, 'error' | 'warning' | 'default'> = {
  high:   'error',
  medium: 'warning',
  low:    'default',
};

const STATUS_TAB_LABEL: Record<DocStatus | 'all', string> = {
  all:      'All',
  flagged:  'Needs review',
  cleared:  'Cleared',
  redacted: 'Sent to redaction',
  clean:    'No flags',
};

// ── Nav override — Documents active ──────────────────────────────────────────

const navItems = diligenceNavItems.map(item => ({
  ...item,
  active: item.label === 'Documents',
}));

// ── Component ─────────────────────────────────────────────────────────────────

export default function SensitiveDocumentFlagging() {
  const [docs, setDocs]           = useState<Doc[]>(INITIAL_DOCS);
  const [tab, setTab]             = useState<DocStatus | 'all'>('all');
  const [search, setSearch]       = useState('');
  const [reviewDoc, setReviewDoc] = useState<Doc | null>(null);

  // Tab counts
  const counts = {
    all:      docs.length,
    flagged:  docs.filter(d => d.status === 'flagged').length,
    cleared:  docs.filter(d => d.status === 'cleared').length,
    redacted: docs.filter(d => d.status === 'redacted').length,
    clean:    docs.filter(d => d.status === 'clean').length,
  };

  const visible = docs.filter(d => {
    const matchTab    = tab === 'all' || d.status === tab;
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  // ── Detection actions inside the drawer ──────────────────────────────────

  function setDetectionState(docId: string, detId: string, state: Detection['state']) {
    setDocs(prev => prev.map(d => {
      if (d.id !== docId) return d;
      return {
        ...d,
        detections: d.detections.map(det =>
          det.id === detId ? { ...det, state } : det,
        ),
      };
    }));
    if (reviewDoc?.id === docId) {
      setReviewDoc(prev => prev && {
        ...prev,
        detections: prev.detections.map(det =>
          det.id === detId ? { ...det, state } : det,
        ),
      });
    }
  }

  function submitReview(docId: string) {
    const doc = docs.find(d => d.id === docId);
    if (!doc) return;
    const anyAccepted = doc.detections.some(det => det.state === 'accepted');
    const newStatus: DocStatus = anyAccepted ? 'redacted' : 'cleared';
    setDocs(prev => prev.map(d => d.id === docId ? { ...d, status: newStatus } : d));
    setReviewDoc(null);
  }

  function acceptAll(docId: string) {
    setDocs(prev => prev.map(d => {
      if (d.id !== docId) return d;
      return { ...d, detections: d.detections.map(det => ({ ...det, state: 'accepted' as const })) };
    }));
    setReviewDoc(prev => prev && {
      ...prev,
      detections: prev.detections.map(det => ({ ...det, state: 'accepted' as const })),
    });
  }

  const pendingCount = reviewDoc?.detections.filter(d => d.state === 'pending').length ?? 0;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <DatasitePrototypeShell productMode="diligence" navItems={navItems}>
      <DatasitePageHeader
        title="Documents"
        description="Project Lighthouse · Diligence data room"
        actions={
          <Stack direction="row" spacing={1} alignItems="center">
            <FontAwesomeIcon icon={faSparkles} style={{ color: '#ED6F1B', fontSize: 14 }} />
            <Typography variant="caption" color="text.secondary">
              AI scan complete · {counts.flagged + counts.redacted} items flagged
            </Typography>
          </Stack>
        }
      />

      <Box sx={{ px: 3, pt: 2, pb: 4 }}>

        {/* AI summary banner */}
        <Alert
          icon={<FontAwesomeIcon icon={faSparkles} />}
          severity="warning"
          sx={{ mb: 2, alignItems: 'center' }}
        >
          <Typography variant="body2">
            <strong>Lana scanned {docs.length} documents</strong> and detected potential sensitive
            content in {counts.flagged} that may require redaction before sharing.
          </Typography>
        </Alert>

        {/* Tabs */}
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ mb: 2, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          {(['all', 'flagged', 'cleared', 'redacted', 'clean'] as const).map(t => (
            <Tab
              key={t}
              value={t}
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>{STATUS_TAB_LABEL[t]}</span>
                  <Chip
                    label={counts[t]}
                    size="small"
                    color={t === 'flagged' && counts[t] > 0 ? 'warning' : 'default'}
                    sx={{ height: 18, fontSize: 11, '& .MuiChip-label': { px: 0.75 } }}
                  />
                </Stack>
              }
            />
          ))}
        </Tabs>

        {/* Search */}
        <TextField
          size="small"
          placeholder="Search documents…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13 }} />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2, width: 300 }}
        />

        {/* Table */}
        <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'background.defaultAlt' }}>
                <TableCell sx={{ fontWeight: 600, width: '35%' }}>Document</TableCell>
                <TableCell sx={{ fontWeight: 600, width: '28%' }}>Detected content</TableCell>
                <TableCell sx={{ fontWeight: 600, width: '10%' }}>Confidence</TableCell>
                <TableCell sx={{ fontWeight: 600, width: '14%' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, width: '13%' }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map(doc => (
                <TableRow
                  key={doc.id}
                  hover
                  sx={{ '&:last-child td': { border: 0 } }}
                >
                  {/* Document name + folder */}
                  <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="flex-start">
                      <Box sx={{ pt: 0.25, flexShrink: 0 }}>
                        <FontAwesomeIcon
                          icon={FILE_ICONS[doc.type]}
                          style={{ fontSize: 18, color: FILE_COLORS[doc.type] }}
                        />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, lineHeight: 1.3, wordBreak: 'break-word' }}
                        >
                          {doc.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                          {doc.folder}
                        </Typography>
                        <Typography variant="caption" color="text.disabled">
                          {doc.updatedAt} · {doc.uploadedBy}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>

                  {/* Detected content chips */}
                  <TableCell>
                    {doc.detections.length > 0 ? (
                      <Stack direction="row" flexWrap="wrap" gap={0.5}>
                        {/* Deduplicate by label */}
                        {[...new Map(doc.detections.map(d => [d.label, d])).values()].map(det => (
                          <Chip
                            key={det.label}
                            label={det.label}
                            size="small"
                            color={SENSITIVITY_COLOR[det.type]}
                            variant="outlined"
                            sx={{ height: 20, fontSize: 11 }}
                          />
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.disabled">—</Typography>
                    )}
                  </TableCell>

                  {/* Confidence */}
                  <TableCell>
                    {doc.status === 'flagged' ? (
                      <Chip
                        label={CONFIDENCE_LABEL[doc.confidence]}
                        size="small"
                        color={CONFIDENCE_COLOR[doc.confidence]}
                        sx={{ height: 20, fontSize: 11 }}
                      />
                    ) : (
                      <Typography variant="caption" color="text.disabled">—</Typography>
                    )}
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    {doc.status === 'flagged'  && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#B34814', fontSize: 12 }} />
                        <Typography variant="caption" color="warning.dark" sx={{ fontWeight: 500 }}>
                          Needs review
                        </Typography>
                      </Stack>
                    )}
                    {doc.status === 'cleared'  && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <FontAwesomeIcon icon={faCircleCheckSolid} style={{ color: '#3d5725', fontSize: 12 }} />
                        <Typography variant="caption" color="success.dark" sx={{ fontWeight: 500 }}>
                          Cleared
                        </Typography>
                      </Stack>
                    )}
                    {doc.status === 'redacted' && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <FontAwesomeIcon icon={faScissors} style={{ color: '#6A6A69', fontSize: 12 }} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                          In redaction
                        </Typography>
                      </Stack>
                    )}
                    {doc.status === 'clean'    && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#A3A2A0', fontSize: 12 }} />
                        <Typography variant="caption" color="text.disabled">
                          No flags
                        </Typography>
                      </Stack>
                    )}
                  </TableCell>

                  {/* Actions */}
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center">
                      {doc.status === 'flagged' && (
                        <Button
                          size="small"
                          variant="outlined"
                          color="warning"
                          endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 11 }} />}
                          onClick={() => setReviewDoc(doc)}
                          sx={{ fontSize: 12, py: 0.25, whiteSpace: 'nowrap' }}
                        >
                          Review
                        </Button>
                      )}
                      {(doc.status === 'cleared' || doc.status === 'redacted') && (
                        <Button
                          size="small"
                          variant="text"
                          color="inherit"
                          sx={{ fontSize: 12, py: 0.25, color: 'text.secondary' }}
                          onClick={() => setReviewDoc(doc)}
                        >
                          View
                        </Button>
                      )}
                      <Tooltip title="More options">
                        <IconButton size="small">
                          <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}

              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} sx={{ py: 6, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      No documents match this filter.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      </Box>

      {/* ── Review drawer ───────────────────────────────────────────────────── */}
      <Drawer
        anchor="right"
        open={!!reviewDoc}
        onClose={() => setReviewDoc(null)}
        PaperProps={{ sx: { width: 480, display: 'flex', flexDirection: 'column' } }}
      >
        {reviewDoc && (
          <>
            {/* Drawer header */}
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}
            >
              <FontAwesomeIcon
                icon={FILE_ICONS[reviewDoc.type]}
                style={{ fontSize: 20, color: FILE_COLORS[reviewDoc.type], flexShrink: 0 }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                  {reviewDoc.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {reviewDoc.folder}
                </Typography>
              </Box>
              <IconButton size="small" onClick={() => setReviewDoc(null)}>
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
              </IconButton>
            </Stack>

            {/* AI summary */}
            {reviewDoc.detections.length > 0 && (
              <Box sx={{ px: 3, py: 2, bgcolor: 'background.defaultAlt', borderBottom: '1px solid', borderColor: 'divider' }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <FontAwesomeIcon icon={faSparkles} style={{ color: '#ED6F1B', fontSize: 13 }} />
                  <Typography variant="body2" color="text.secondary">
                    Lana identified{' '}
                    <strong>{reviewDoc.detections.length} potential redaction target{reviewDoc.detections.length !== 1 ? 's' : ''}</strong>.
                    Review each and confirm or dismiss.
                  </Typography>
                </Stack>
              </Box>
            )}

            {/* Detection list */}
            <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
              {reviewDoc.detections.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                  No detections for this document.
                </Typography>
              ) : (
                <Stack spacing={1.5}>
                  {reviewDoc.detections.map((det, i) => (
                    <Paper
                      key={det.id}
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderColor: det.state === 'accepted' ? 'warning.main'
                                   : det.state === 'rejected' ? 'divider'
                                   : 'divider',
                        opacity: det.state === 'rejected' ? 0.5 : 1,
                        transition: 'opacity 0.15s ease',
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ mb: 1 }}>
                        <Chip
                          label={det.label}
                          size="small"
                          color={SENSITIVITY_COLOR[det.type]}
                          variant="outlined"
                          sx={{ height: 20, fontSize: 11, flexShrink: 0 }}
                        />
                        <Typography variant="caption" color="text.disabled" sx={{ pt: 0.25 }}>
                          Page {det.page}
                        </Typography>
                        {det.state === 'accepted' && (
                          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ ml: 'auto !important' }}>
                            <FontAwesomeIcon icon={faScissors} style={{ fontSize: 10, color: '#B34814' }} />
                            <Typography variant="caption" color="warning.dark" sx={{ fontWeight: 500 }}>
                              Marked for redaction
                            </Typography>
                          </Stack>
                        )}
                        {det.state === 'rejected' && (
                          <Typography variant="caption" color="text.disabled" sx={{ ml: 'auto !important' }}>
                            False positive
                          </Typography>
                        )}
                      </Stack>

                      <Box
                        sx={{
                          bgcolor: 'background.defaultAlt',
                          borderRadius: 1,
                          px: 1.5,
                          py: 1,
                          mb: det.state === 'pending' ? 1.5 : 0,
                          fontFamily: 'monospace',
                        }}
                      >
                        <Typography variant="caption" sx={{ fontFamily: 'inherit', color: 'text.secondary' }}>
                          "{det.excerpt}"
                        </Typography>
                      </Box>

                      {det.state === 'pending' && (
                        <Stack direction="row" spacing={1}>
                          <Button
                            size="small"
                            variant="contained"
                            color="warning"
                            startIcon={<FontAwesomeIcon icon={faScissors} style={{ fontSize: 11 }} />}
                            onClick={() => setDetectionState(reviewDoc.id, det.id, 'accepted')}
                            sx={{ fontSize: 12 }}
                          >
                            Send to redaction
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="inherit"
                            startIcon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />}
                            onClick={() => setDetectionState(reviewDoc.id, det.id, 'rejected')}
                            sx={{ fontSize: 12, color: 'text.secondary', borderColor: 'divider' }}
                          >
                            False positive
                          </Button>
                        </Stack>
                      )}
                    </Paper>
                  ))}
                </Stack>
              )}
            </Box>

            {/* Drawer footer */}
            <Divider />
            <Stack spacing={1} sx={{ px: 3, py: 2 }}>
              {pendingCount > 0 && (
                <Button
                  fullWidth
                  variant="outlined"
                  color="warning"
                  startIcon={<FontAwesomeIcon icon={faScissors} style={{ fontSize: 12 }} />}
                  onClick={() => acceptAll(reviewDoc.id)}
                  sx={{ fontSize: 13 }}
                >
                  Send all {pendingCount} to redaction
                </Button>
              )}
              <Button
                fullWidth
                variant="contained"
                color={reviewDoc.detections.some(d => d.state === 'accepted') ? 'warning' : 'success'}
                endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 12 }} />}
                onClick={() => submitReview(reviewDoc.id)}
                sx={{ fontSize: 13 }}
              >
                {reviewDoc.detections.some(d => d.state === 'accepted')
                  ? 'Submit for redaction'
                  : 'Mark as cleared'}
              </Button>
            </Stack>
          </>
        )}
      </Drawer>
    </DatasitePrototypeShell>
  );
}
