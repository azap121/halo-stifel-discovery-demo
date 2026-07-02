/**
 * DocDetailDrawer — slide-in detail panel for a single material.
 *
 * Modes:
 *  - normal  — single 520px panel, four tabs (Buyers / AI / Versions / Info)
 *  - compare — expands to ~960px, left half is the previous version, right
 *              half is the current version (side-by-side viewer pattern)
 *  - upload  — expands to ~960px, left half is a mock file viewer, right
 *              half hosts the dropzone + commit form
 *
 * The footer is sticky and houses the "Upload new version" CTA and a
 * "Remove document" action. AI review is restricted to Teaser / CIM / NDA
 * document types; everything else shows a null state.
 */
import {
  faAnchor,
  faArrowDownToLine,
  faArrowLeft,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faCloudArrowUp,
  faCopy,
  faFile,
  faFilePdf,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faTrashCan,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { faAiSparkle } from '~/shared/icons/faAiSparkle';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import {
  AI_REVIEW_BY_DOC,
  ALL_BUYERS,
  applicableBuyerIds,
  availableBuyerIds,
  fmtDate,
  fmtRelative,
  seenByBuyerIds,
  userById,
  type AIFinding,
  type AIReviewSet,
  type BuyerTag,
  type Document,
  type DocType,
  type Severity,
} from '../data';
import { scopeChipSx, UploaderAvatar } from './atoms';

type DrawerTab = 'buyers' | 'ai-review' | 'history' | 'info';
type DrawerMode = 'normal' | 'compare' | 'upload';

// ── HaloSelect-equivalent styling for MUI Selects ──────────────────────
// Mirrors the styles used in Task Manager / Q&A / Buyer Tracker prototypes
// so every dropdown in the prototype reads the same.
const HALO_SELECT_SX = (theme: any) => ({
  bgcolor: 'background.paper',
  minHeight: '36px',
  borderRadius: `${theme.shape.borderRadius}px`,
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: 'rgba(25,25,25,0.23)',
    borderRadius: `${theme.shape.borderRadius}px`,
  },
  '&:hover:not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': {
    borderColor: 'text.primary',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: 'rgba(25,25,25,0.5)',
    borderWidth: '2px',
  },
  '& .MuiSelect-select': {
    fontFamily: theme.typography.fontFamily,
    fontSize: '0.875rem',
    fontWeight: 400,
    lineHeight: '24px',
    letterSpacing: '0.15px',
    color: 'text.primary',
    py: '6px',
    pl: '12px',
    pr: '32px !important',
  },
  '& .MuiSelect-icon': {
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    transition: 'transform 200ms ease',
    color: 'text.secondary',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
  },
  '& .MuiSelect-iconOpen': {
    transform: 'translateY(-50%) rotate(180deg)',
  },
});

const HALO_SELECT_MENU_PROPS = {
  PaperProps: {
    elevation: 0,
    sx: (theme: any) => ({
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'rgba(25,25,25,0.12)',
      borderRadius: `${theme.shape.borderRadius}px`,
      mt: '2px',
      maxHeight: 360,
      '& .MuiList-root': { pt: '4px', pb: '8px' },
      '& .MuiMenuItem-root': {
        fontFamily: theme.typography.fontFamily,
        fontSize: '0.875rem',
        fontWeight: 400,
        lineHeight: '24px',
        letterSpacing: '0.17px',
        color: 'text.primary',
        px: '16px',
        py: '8px',
        '&:hover': { bgcolor: 'rgba(25,25,25,0.04)' },
        '&.Mui-selected': {
          bgcolor: 'rgba(25,25,25,0.08)',
          '&:hover': { bgcolor: 'rgba(25,25,25,0.12)' },
        },
      },
    }),
  },
};

function ChevronDownIcon(props: { className?: string }) {
  return (
    <Box component="span" className={props.className} sx={{ pointerEvents: 'none' }}>
      <FontAwesomeIcon icon={faChevronDown} />
    </Box>
  );
}

const PANEL_NORMAL = 520;
const PANEL_EXPANDED = 960;
const PANEL_COMPARE = 1200;

interface Props {
  doc: Document | null;
  open: boolean;
  onClose: () => void;
  onUpdateDoc: (id: string, patch: { type?: DocType; tag?: BuyerTag; tagDetail?: string; scopedBuyerIds?: string[] }) => void;
  onRemoveDoc: (id: string) => void;
  onRemoveVersion: (id: string, version: string) => void;
  onCommitNewVersion: (id: string, info: { filename: string }) => void;
}

export default function DocDetailDrawer({
  doc,
  open,
  onClose,
  onUpdateDoc,
  onRemoveDoc,
  onRemoveVersion,
  onCommitNewVersion,
}: Props) {
  const [tab, setTab] = useState<DrawerTab>('buyers');
  const [mode, setMode] = useState<DrawerMode>('normal');
  // Version under preview — when set in normal mode, the drawer expands
  // with a viewer pane on the left and the regular panel chrome stays on
  // the right (mirrors the Add-material flow).
  const [viewingVersion, setViewingVersion] = useState<string | null>(null);
  const [viewerZoom, setViewerZoom] = useState(100);
  // Whether the upload-new-version pane has its preview expanded.
  const [uploadPreviewOpen, setUploadPreviewOpen] = useState(false);
  const [uploadPreviewZoom, setUploadPreviewZoom] = useState(100);

  // Reset to defaults when a different doc is opened.
  useEffect(() => {
    if (doc) {
      setTab('buyers');
      setMode('normal');
      setViewingVersion(null);
      setViewerZoom(100);
      setUploadPreviewOpen(false);
      setUploadPreviewZoom(100);
    }
  }, [doc?.id]);

  // Reset upload preview state whenever the user leaves upload mode.
  useEffect(() => {
    if (mode !== 'upload') {
      setUploadPreviewOpen(false);
      setUploadPreviewZoom(100);
    }
  }, [mode]);

  const isViewing = mode === 'normal' && viewingVersion !== null;

  const width =
    mode === 'compare' ? '100vw' :
    (isViewing || (mode === 'upload' && uploadPreviewOpen))
      ? `${PANEL_EXPANDED}px`
      : `${PANEL_NORMAL}px`;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width,
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 220ms ease-out',
        },
      }}
    >
      {doc && (
        <Stack direction="row" sx={{ flex: 1, minHeight: 0 }}>
          {/* Optional viewer pane (left half, only when previewing a version) */}
          {isViewing && (
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', borderRight: 1, borderColor: 'divider' }}>
              <DocumentViewer
                filename={`${doc.name.replace(/[^a-zA-Z0-9]+/g, '_')}_${viewingVersion}.pdf`}
                zoom={viewerZoom}
                onZoomChange={setViewerZoom}
                title={doc.name}
                subtitle={`${viewingVersion}${viewingVersion === doc.currentVersion ? ' · current' : ''}`}
              />
            </Box>
          )}

          {/* Right (or only) pane — the regular drawer chrome */}
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {/* HEADER */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="flex-start"
            sx={{ p: 2.5, pb: 1.5, flexShrink: 0 }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.25 }}>
                {doc.name}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1, color: 'text.secondary', flexWrap: 'wrap', rowGap: 0.5 }}>
                <Chip
                  size="small"
                  variant="outlined"
                  label={doc.type}
                  sx={{ height: 22, fontSize: 12 }}
                />
                {(() => {
                  const label = doc.tag === 'Generic' ? 'All buyers' : doc.tagDetail ?? doc.tag;
                  return (
                    <Chip
                      size="small"
                      variant="outlined"
                      label={label}
                      sx={{ height: 22, fontSize: 12, ...scopeChipSx(label, doc.tag) }}
                    />
                  );
                })()}
                <Typography variant="caption">·</Typography>
                <Typography variant="caption">version {doc.currentVersion}</Typography>
              </Stack>
            </Box>
            <IconButton size="small" onClick={onClose}>
              <FontAwesomeIcon icon={faXmark} />
            </IconButton>
          </Stack>

          {mode === 'normal' && (
            <Tabs
              value={tab}
              onChange={(_, v) => {
                setTab(v as DrawerTab);
                // Close any open viewer (e.g. version preview) when the
                // user switches tabs — keeps the drawer focused on the
                // newly selected tab.
                setViewingVersion(null);
                setViewerZoom(100);
              }}
              variant="fullWidth"
              sx={{ borderBottom: 1, borderColor: 'divider', flexShrink: 0, '& .MuiTab-root': { textTransform: 'none', minHeight: 44, fontSize: 13 } }}
            >
              <Tab value="buyers"    label="Scoped buyers" />
              <Tab value="ai-review" label="AI review" />
              <Tab value="history"   label="Version history" />
              <Tab value="info"      label="Document info" />
            </Tabs>
          )}

          {/* BODY */}
          <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', minHeight: 0 }}>
            {mode === 'normal' && (
              <Box sx={{ flex: 1, overflowY: 'auto' }}>
                {tab === 'buyers'    && <BuyersTab doc={doc} />}
                {tab === 'ai-review' && <AIReviewTab doc={doc} />}
                {tab === 'history'   && (
                  <HistoryTab
                    doc={doc}
                    onCompare={() => setMode('compare')}
                    onRemoveVersion={(version) => onRemoveVersion(doc.id, version)}
                    onRemoveMaterial={() => onRemoveDoc(doc.id)}
                    viewingVersion={viewingVersion}
                    onViewVersion={(v) => {
                      setViewerZoom(100);
                      setViewingVersion((cur) => (cur === v ? null : v));
                    }}
                  />
                )}
                {tab === 'info'      && (
                  <InfoTab doc={doc} onUpdateDoc={onUpdateDoc} />
                )}
              </Box>
            )}
            {mode === 'compare' && (
              <CompareView doc={doc} />
            )}
            {mode === 'upload' && (
              <UploadView
                doc={doc}
                previewOpen={uploadPreviewOpen}
                onPreviewOpenChange={setUploadPreviewOpen}
                previewZoom={uploadPreviewZoom}
                onPreviewZoomChange={setUploadPreviewZoom}
                onCancel={() => setMode('normal')}
                onCommit={(info) => {
                  onCommitNewVersion(doc.id, info);
                  setMode('normal');
                  setTab('history');
                }}
              />
            )}
          </Box>

          {/* FOOTER */}
          {mode === 'normal' && (
            <Stack
              direction="row"
              spacing={1}
              justifyContent="space-between"
              alignItems="center"
              sx={{ p: 2, borderTop: 1, borderColor: 'divider', flexShrink: 0, bgcolor: 'background.default' }}
            >
              <RemoveMaterialButton doc={doc} onRemove={() => onRemoveDoc(doc.id)} />
              <Button
                variant="outlined"
                startIcon={<FontAwesomeIcon icon={faCloudArrowUp} />}
                onClick={() => setMode('upload')}
              >
                Upload new version
              </Button>
            </Stack>
          )}
          </Box>
        </Stack>
      )}
    </Drawer>
  );
}

// ── Footer: remove material ────────────────────────────────────────────
function RemoveMaterialButton({ doc, onRemove }: { doc: Document; onRemove: () => void }) {
  const [openConfirm, setOpenConfirm] = useState(false);
  const liveCount = availableBuyerIds(doc).length;
  return (
    <>
      <Button
        size="small"
        startIcon={<FontAwesomeIcon icon={faTrashCan} />}
        color="error"
        onClick={() => setOpenConfirm(true)}
        sx={{ textTransform: 'none' }}
      >
        Remove document
      </Button>
      <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)} maxWidth="xs" fullWidth>
        <DialogTitle>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <FontAwesomeIcon icon={faTriangleExclamation} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Remove this document?
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            {doc.name} will be removed from the documents list.
            {liveCount > 0 && (
              <Box component="span" sx={{ display: 'block', mt: 1 }}>
                It will also disappear from {liveCount} buyer portal{liveCount === 1 ? '' : 's'}.
              </Box>
            )}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpenConfirm(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={onRemove}>
            Remove document
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

// ── Associated buyers tab ──────────────────────────────────────────────
function BuyersTab({ doc }: { doc: Document }) {
  const applicableIds = useMemo(() => applicableBuyerIds(doc), [doc]);
  const liveIds = useMemo(() => new Set(availableBuyerIds(doc)), [doc]);
  const viewedIds = useMemo(() => new Set(seenByBuyerIds(doc)), [doc]);
  const buyersById = useMemo(() => new Map(ALL_BUYERS.map((b) => [b.id, b])), []);

  // List shows applicable buyers only — sorted by (1) status bucket
  // (Viewed → Available → Not yet available), (2) anchor, (3) name.
  const statusBucket = (id: string): number => {
    if (viewedIds.has(id)) return 0;
    if (liveIds.has(id))   return 1;
    return 2;
  };
  const rows = useMemo(() => {
    const applicable = applicableIds
      .map((id) => buyersById.get(id))
      .filter(Boolean) as typeof ALL_BUYERS;
    return [...applicable].sort((a, b) => {
      const ba = statusBucket(a.id);
      const bb = statusBucket(b.id);
      if (ba !== bb) return ba - bb;
      if (a.anchor !== b.anchor) return a.anchor ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicableIds, buyersById, liveIds, viewedIds]);

  // Summary counts — scope vs portal access vs portal views.
  const scopedCount   = rows.length;
  const availableCount = rows.filter((b) => liveIds.has(b.id)).length;
  const viewedCount   = rows.filter((b) => viewedIds.has(b.id)).length;

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{ px: 2.5, py: 1.5, color: 'text.secondary', position: 'sticky', top: 0, bgcolor: 'background.paper', zIndex: 1, borderBottom: 1, borderColor: 'divider', flexWrap: 'wrap', rowGap: 0.5 }}
      >
        <Typography variant="body2">
          Scoped to{' '}
          <Box component="span" sx={{ color: 'text.primary' }}>{scopedCount}</Box>{' '}
          {scopedCount === 1 ? 'buyer' : 'buyers'}
        </Typography>
        <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
        <Typography variant="body2">
          Available to{' '}
          <Box component="span" sx={{ color: 'text.primary' }}>{availableCount}</Box>{' '}
          {availableCount === 1 ? 'buyer' : 'buyers'}
        </Typography>
        <Typography variant="body2" sx={{ color: 'divider' }}>·</Typography>
        <Typography variant="body2">
          Viewed by{' '}
          <Box component="span" sx={{ color: 'text.primary' }}>{viewedCount}</Box>{' '}
          {viewedCount === 1 ? 'buyer' : 'buyers'}
        </Typography>
      </Stack>
      {rows.length === 0 ? (
        <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
          <Typography variant="body2">No active buyers are in scope.</Typography>
        </Box>
      ) : (
        <Stack divider={<Divider />}>
          {rows.map((b) => {
            const hasAccess = liveIds.has(b.id);
            const hasViewed = viewedIds.has(b.id);
            let chipLabel: 'Not yet available' | 'Available' | 'Viewed' = 'Not yet available';
            let chipColor: 'default' | 'success' | 'info' = 'default';
            if (hasViewed) {
              chipLabel = 'Viewed';
              chipColor = 'info';
            } else if (hasAccess) {
              chipLabel = 'Available';
              chipColor = 'success';
            }
            const chip = (
              <Chip
                size="small"
                color={chipColor}
                variant="outlined"
                label={chipLabel}
                sx={{ height: 20, fontSize: 11, flexShrink: 0 }}
              />
            );
            return (
              <Stack
                key={b.id}
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ px: 2.5, py: 1 }}
              >
                <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {b.name}
                  </Typography>
                  {b.anchor && (
                    <Tooltip title="Anchor buyer">
                      <Box component="span" sx={{ display: 'inline-flex', color: 'text.primary', flexShrink: 0 }}>
                        <FontAwesomeIcon icon={faAnchor} style={{ fontSize: 12 }} />
                      </Box>
                    </Tooltip>
                  )}
                </Stack>
                {chipLabel === 'Not yet available' ? (
                  <Tooltip title={`Stage: ${b.stage}`}>{chip}</Tooltip>
                ) : (
                  chip
                )}
              </Stack>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}

// ── AI review tab ──────────────────────────────────────────────────────
type ReviewScope = 'general' | 'typed' | 'buyer-specific';

const SEVERITY_CONFIG: Record<Severity, { color: 'info' | 'warning' | 'error'; icon: typeof faCircleInfo; label: string }> = {
  info: { color: 'info', icon: faCircleInfo, label: 'Info' },
  warning: { color: 'warning', icon: faTriangleExclamation, label: 'Warning' },
  risk: { color: 'error', icon: faCircleExclamation, label: 'Risk' },
};

const AI_REVIEW_ENABLED_TYPES: DocType[] = ['Teaser', 'CIM', 'NDA'];

function AIReviewTab({ doc }: { doc: Document }) {
  const reviewable = AI_REVIEW_ENABLED_TYPES.includes(doc.type);

  const defaultScope: ReviewScope = useMemo(() => {
    if (doc.tag === 'Type-specific')   return 'typed';
    if (doc.tag === 'Buyer-specific')  return 'buyer-specific';
    return 'general';
  }, [doc.tag]);

  const defaultBuyerType: 'Financial' | 'Strategic' = doc.tagDetail?.toLowerCase().includes('strategic') ? 'Strategic' : 'Financial';

  const defaultBuyerId = useMemo(() => {
    if (doc.tag === 'Buyer-specific' && doc.scopedBuyerIds && doc.scopedBuyerIds.length > 0) {
      return doc.scopedBuyerIds[0];
    }
    return 'f-1';
  }, [doc.tag, doc.scopedBuyerIds]);

  const [scope, setScope] = useState<ReviewScope>(defaultScope);
  const [buyerType, setBuyerType] = useState<'Financial' | 'Strategic'>(defaultBuyerType);
  const [buyer, setBuyer] = useState<string>(defaultBuyerId);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<AIReviewSet | null>(null);
  const [introDismissed, setIntroDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  // Re-default when doc changes.
  useEffect(() => {
    setScope(defaultScope);
    setBuyerType(defaultBuyerType);
    setBuyer(defaultBuyerId);
    setResult(null);
  }, [doc.id, defaultScope, defaultBuyerType, defaultBuyerId]);

  if (!reviewable) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
        <Box
          sx={{
            width: 44, height: 44, mx: 'auto', mb: 1.5,
            borderRadius: '50%', bgcolor: 'action.hover',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'text.disabled',
          }}
        >
          <FontAwesomeIcon icon={faAiSparkle as IconProp} style={{ fontSize: 18 }} />
        </Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
          AI review isn't available for {doc.type} documents
        </Typography>
        <Typography variant="body2" sx={{ mt: 0.5, maxWidth: 360, mx: 'auto' }}>
          AI-powered review on the admin side is reserved for Teasers, CIMs, and NDAs.
        </Typography>
      </Box>
    );
  }

  const reviewSet = AI_REVIEW_BY_DOC[doc.id];

  function runReview() {
    setRunning(true);
    setResult(null);
    window.setTimeout(() => {
      let r: AIReviewSet | null = null;
      if (!reviewSet) {
        r = {
          context: 'No prepared review for this document',
          summary: 'This prototype carries a fully sectioned review only for the CIM — Financial buyers document. Open that document to see the analysis differ across scopes.',
          findings: [],
        };
      } else if (scope === 'general') {
        r = reviewSet.generic;
      } else if (scope === 'typed') {
        r = reviewSet.byType[buyerType];
      } else {
        r = reviewSet.byBuyer[buyer] ?? {
          context: `By specific buyer — ${ALL_BUYERS.find((b) => b.id === buyer)?.name ?? buyer}`,
          summary: 'No buyer-tailored analysis is loaded for this buyer. Pick Project Atlas Capital or Crescent Capital Holdings to see a buyer-tailored review.',
          findings: [],
        };
      }
      setResult(r);
      setRunning(false);
    }, 1400);
  }

  // Buyer options restricted to the doc's scope when it's buyer-specific.
  const buyerOptions = useMemo(() => {
    if (doc.tag === 'Buyer-specific' && doc.scopedBuyerIds && doc.scopedBuyerIds.length > 1) {
      return ALL_BUYERS.filter((b) => doc.scopedBuyerIds!.includes(b.id));
    }
    return ALL_BUYERS;
  }, [doc.tag, doc.scopedBuyerIds]);

  return (
    <Box sx={{ p: 2.5 }}>
      {/* Introductory narrative — dismissible. */}
      {!introDismissed && (
        <Box
          sx={{
            mb: 2,
            p: 1.75,
            borderRadius: 1,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.alertInfo',
            position: 'relative',
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="flex-start">
            <Box sx={{ color: 'info.main', mt: '2px', display: 'flex', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faAiSparkle as IconProp} style={{ fontSize: 16 }} />
            </Box>
            <Box sx={{ flex: 1, pr: 2.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                Stress-test this document with AI
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }} color="text.secondary">
                AI reads the document and produces a structured analysis from the perspective
                you choose — general, by buyer type, or by named buyer. The same capability is
                available to buyers in their portal once the document is available to them.
              </Typography>
            </Box>
          </Stack>
          <IconButton
            size="small"
            onClick={() => setIntroDismissed(true)}
            sx={{ position: 'absolute', top: 6, right: 6, color: 'text.secondary' }}
            aria-label="Dismiss"
          >
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
          </IconButton>
        </Box>
      )}

      <Stack spacing={1.5}>
        <FieldLabel label="Review scope">
          <Select
            value={scope}
            onChange={(e) => setScope(e.target.value as ReviewScope)}
            size="small"
            fullWidth
            IconComponent={ChevronDownIcon}
            sx={HALO_SELECT_SX}
            MenuProps={HALO_SELECT_MENU_PROPS}
          >
            <MenuItem value="general">General</MenuItem>
            <MenuItem value="typed">By type</MenuItem>
            <MenuItem value="buyer-specific">By specific buyer</MenuItem>
          </Select>
        </FieldLabel>
        {scope === 'typed' && (
          <FieldLabel label="Buyer type">
            <Select
              value={buyerType}
              onChange={(e) => setBuyerType(e.target.value as 'Financial' | 'Strategic')}
              size="small"
              fullWidth
              IconComponent={ChevronDownIcon}
              sx={HALO_SELECT_SX}
              MenuProps={HALO_SELECT_MENU_PROPS}
            >
              <MenuItem value="Financial">Financial</MenuItem>
              <MenuItem value="Strategic">Strategic</MenuItem>
            </Select>
          </FieldLabel>
        )}
        {scope === 'buyer-specific' && (
          <FieldLabel label="Buyer">
            <Autocomplete
              size="small"
              options={buyerOptions}
              value={buyerOptions.find((b) => b.id === buyer) ?? buyerOptions[0] ?? null}
              onChange={(_, v) => v && setBuyer(v.id)}
              getOptionLabel={(o) => o.name}
              renderInput={(params) => <TextField {...params} placeholder="Select a buyer" />}
            />
          </FieldLabel>
        )}
        <Box>
          <Button
            variant="contained"
            startIcon={<FontAwesomeIcon icon={faAiSparkle as IconProp} />}
            onClick={runReview}
            disabled={running}
            fullWidth
          >
            {running ? 'Reviewing…' : 'Run AI review'}
          </Button>
        </Box>
      </Stack>

      {running && (
        <Box sx={{ pt: 4, textAlign: 'center' }}>
          <CircularProgress size={24} sx={{ mb: 1.5 }} />
          <Typography variant="body2" color="text.secondary">
            AI is reviewing the document…
          </Typography>
        </Box>
      )}

      {!running && result && (
        <Box sx={{ mt: 2.5 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
            <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1, display: 'block' }}>
              {result.context}
            </Typography>
            <Tooltip title={copied ? 'Copied' : 'Copy summary to clipboard'}>
              <IconButton
                size="small"
                onClick={() => {
                  const text = [
                    result.context,
                    '',
                    result.summary,
                    '',
                    ...(result.sections ?? []).flatMap((s) => [s.heading, s.body, '']),
                  ].join('\n');
                  navigator.clipboard.writeText(text).then(() => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1500);
                  });
                }}
                sx={{ color: copied ? 'success.main' : 'text.secondary' }}
              >
                <FontAwesomeIcon icon={copied ? faCircleCheck : faCopy} style={{ fontSize: 14 }} />
              </IconButton>
            </Tooltip>
          </Stack>
          <Typography variant="body2" sx={{ mt: 0.5, mb: 1.5 }}>
            {result.summary}
          </Typography>

          {/* Prefer sectioned analysis when the review set provides it
              (CIM uses the canonical 9-heading rubric). */}
          {result.sections && result.sections.length > 0 ? (
            <Stack spacing={1.25} divider={<Divider />}>
              {result.sections.map((s) => (
                <Box key={s.heading}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {s.heading}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {s.body}
                  </Typography>
                </Box>
              ))}
            </Stack>
          ) : (
            <Stack spacing={1.25}>
              {result.findings.map((f) => (
                <FindingCard key={f.id} finding={f} />
              ))}
              {result.findings.length === 0 && (
                <Typography variant="caption" color="text.secondary">
                  No findings.
                </Typography>
              )}
            </Stack>
          )}

          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
            Suggestions only — apply externally. The AI never edits the document directly.
          </Typography>
        </Box>
      )}
    </Box>
  );
}

/** Reusable label-above-field row to mirror the Add-document panel. */
function FieldLabel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="body2" sx={{ display: 'block', mb: 0.75, color: 'text.secondary', fontWeight: 400 }}>
        {label}
      </Typography>
      {children}
    </Box>
  );
}

function FindingCard({ finding }: { finding: AIFinding }) {
  const cfg = SEVERITY_CONFIG[finding.severity];
  return (
    <Box
      sx={{
        border: 1,
        borderColor: 'divider',
        borderLeft: 3,
        borderLeftColor: `${cfg.color}.main`,
        borderRadius: 1,
        p: 1.5,
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 0.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: 13 }}>{finding.title}</Typography>
        <Chip size="small" variant="outlined" color={cfg.color} label={cfg.label} sx={{ height: 20, fontSize: 11 }} />
      </Stack>
      {finding.quote && (
        <Box sx={{ bgcolor: 'action.hover', px: 1.25, py: 0.5, borderRadius: 0.5, borderLeft: 2, borderLeftColor: 'divider', mb: 1, mt: 0.5 }}>
          <Typography variant="body2" sx={{ fontStyle: 'italic', fontSize: 12.5 }}>{finding.quote}</Typography>
        </Box>
      )}
      <Typography variant="body2" sx={{ fontSize: 12.5 }} color="text.secondary">
        <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>Suggestion: </Box>{finding.suggestion}
      </Typography>
    </Box>
  );
}

// ── Version history tab ────────────────────────────────────────────────
function HistoryTab({
  doc,
  onCompare,
  onRemoveVersion,
  onRemoveMaterial,
  viewingVersion,
  onViewVersion,
}: {
  doc: Document;
  onCompare: () => void;
  onRemoveVersion: (version: string) => void;
  onRemoveMaterial: () => void;
  viewingVersion: string | null;
  onViewVersion: (version: string) => void;
}) {
  const [removeTarget, setRemoveTarget] = useState<string | null>(null);

  const canCompare = doc.versions.length > 1;
  const removing = removeTarget;
  const isLastVersion = doc.versions.length === 1;

  function confirmRemove() {
    if (!removeTarget) return;
    if (isLastVersion) {
      onRemoveMaterial();
    } else {
      onRemoveVersion(removeTarget);
    }
    setRemoveTarget(null);
  }

  return (
    <Box sx={{ p: 2.5 }}>
      {canCompare && (
        <Stack direction="row" justifyContent="flex-end" sx={{ mb: 1.5 }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<FontAwesomeIcon icon={faFile} />}
            onClick={onCompare}
            sx={{ textTransform: 'none' }}
          >
            Compare versions
          </Button>
        </Stack>
      )}

      <Stack spacing={1}>
        {[...doc.versions].reverse().map((v) => {
          const isCurrent = v.version === doc.currentVersion;
          const isViewing = v.version === viewingVersion;
          return (
            <Box
              key={v.version}
              onClick={() => onViewVersion(v.version)}
              sx={{
                border: 1,
                borderColor: isViewing ? 'primary.main' : isCurrent ? 'primary.main' : 'divider',
                bgcolor: isViewing ? 'action.selected' : 'background.paper',
                borderRadius: 1,
                p: 1.5,
                cursor: 'pointer',
                '&:hover': { bgcolor: isViewing ? 'action.selected' : 'action.hover' },
                transition: 'background-color 120ms ease-out',
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 26 }}>
                    {v.version}
                  </Typography>
                  {isCurrent && (
                    <Chip size="small" label="Current" color="primary" variant="outlined" sx={{ height: 20, fontSize: 11 }} />
                  )}
                </Stack>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Typography variant="caption" color="text.secondary">
                    {fmtDate(v.uploadedAt)}
                  </Typography>
                  <UploaderAvatar uploaderId={v.uploaderId} size={20} withName />
                  <Tooltip title="Remove version">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRemoveTarget(v.version);
                      }}
                    >
                      <FontAwesomeIcon icon={faTrashCan} style={{ fontSize: 12 }} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
            </Box>
          );
        })}
      </Stack>

      {/* Remove-version confirmation */}
      <Dialog open={!!removing} onClose={() => setRemoveTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <FontAwesomeIcon icon={faTriangleExclamation} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Remove version {removing}?
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          {isLastVersion ? (
            <Alert severity="warning" variant="outlined">
              {removing} is the only version of this document. Removing it will delete the
              document entirely — it will disappear from any buyer portals where it's live.
            </Alert>
          ) : (
            <Typography variant="body2">
              Version {removing} will be removed from the history. Buyers who currently see this
              version in their portal will be re-pointed at the most recent remaining version.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setRemoveTarget(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={confirmRemove}>
            {isLastVersion ? 'Remove document' : `Remove ${removing}`}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// ── Compare view (expanded panel) ──────────────────────────────────────
const MOCK_PARAGRAPHS_BY_VERSION: Record<string, { heading: string; body: string }[]> = {
  v1: [
    { heading: 'Executive summary', body: 'Project Atlas is a mid-market industrial automation business serving Fortune 500 customers across NA and EMEA.' },
    { heading: 'Financial highlights', body: 'FY24 revenue of $480M, EBITDA of $92M (19.2%). 3-year growth of 14% organic.' },
    { heading: 'Management', body: 'CFO: Daniel Owens (joined 2019). COO: Ana Bremmer (joined 2018).' },
    { heading: 'Customer concentration', body: 'Customer concentration is well-diversified across industrial verticals.' },
    { heading: 'Synergy opportunities', body: 'Limited discussion of integration upside.' },
  ],
  v2: [
    { heading: 'Executive summary', body: 'Project Atlas is a mid-market industrial automation business serving Fortune 500 customers across NA and EMEA. Refined positioning around mission-critical automation.' },
    { heading: 'Financial highlights', body: 'FY24 revenue of $480M, EBITDA of $92M (19.2%). 3-year growth of 14% organic. New normalisation footnote added.' },
    { heading: 'Management', body: 'CFO: Daniel Owens (joined 2019). COO: Ana Bremmer (joined 2018).' },
    { heading: 'Customer concentration', body: 'Customer concentration is well-diversified across industrial verticals — top 10 customers represent 31% of FY24 revenue.' },
    { heading: 'Synergy opportunities', body: 'Limited discussion of integration upside.' },
  ],
  v3: [
    { heading: 'Executive summary', body: 'Project Atlas is a mid-market industrial automation business serving Fortune 500 customers across NA and EMEA. Refined positioning around mission-critical automation. Updated FY25 outlook.' },
    { heading: 'Financial highlights', body: 'FY25 revenue of $548M, EBITDA of $112M (20.4%). 3-year growth of 18% organic. Includes Q4 FY25 prelim numbers.' },
    { heading: 'Management', body: 'CFO: Helena Park (joined March 2026). COO: Ana Bremmer (joined 2018).' },
    { heading: 'Customer concentration', body: 'Customer concentration is well-diversified across industrial verticals — top 10 customers represent 28% of FY25 revenue.' },
    { heading: 'Synergy opportunities', body: 'Meaningful operational and revenue synergies available to a thoughtful operator — cross-sell, footprint rationalisation, and platform consolidation.' },
  ],
};

/** Compute a per-section diff between two versions. Returns the prose
 *  for each side with inserted / deleted spans, plus a flat change list
 *  used by the right-hand panel. */
function computeDiff(leftSet: { heading: string; body: string }[], rightSet: { heading: string; body: string }[]) {
  type Token = { text: string; status: 'same' | 'removed' | 'added' };
  type ChangeCard = { id: string; heading: string; oldText: string; newText: string };

  const changes: ChangeCard[] = [];
  const leftTokensByHeading: Record<string, Token[]> = {};
  const rightTokensByHeading: Record<string, Token[]> = {};

  leftSet.forEach((row, idx) => {
    const otherBody = rightSet[idx]?.body ?? '';
    const { left, right, change } = diffParagraph(row.body, otherBody);
    leftTokensByHeading[row.heading] = left;
    rightTokensByHeading[row.heading] = right;
    if (change) {
      changes.push({
        id: `${row.heading}-${idx}`,
        heading: row.heading,
        oldText: change.removed,
        newText: change.added,
      });
    }
  });
  return { leftTokensByHeading, rightTokensByHeading, changes };
}

/** Greedy paragraph-level diff — finds the longest shared prefix and
 *  suffix; everything in between is removed-on-left and added-on-right.
 *  Good enough for the prototype's mock content. */
function diffParagraph(a: string, b: string): {
  left: { text: string; status: 'same' | 'removed' }[];
  right: { text: string; status: 'same' | 'added' }[];
  change: { removed: string; added: string } | null;
} {
  if (a === b) {
    return {
      left: [{ text: a, status: 'same' }],
      right: [{ text: b, status: 'same' }],
      change: null,
    };
  }
  // Shared prefix
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let prefix = a.slice(0, i);
  // Back up to a word boundary to avoid splitting words mid-character.
  const lastSpace = prefix.lastIndexOf(' ');
  if (lastSpace > 0 && lastSpace < prefix.length - 1) {
    i = lastSpace + 1;
    prefix = a.slice(0, i);
  }
  // Shared suffix
  let j = 0;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  // Snap suffix to a word boundary.
  const suffixCandidate = a.slice(a.length - j);
  const firstSpaceInSuffix = suffixCandidate.search(/\s/);
  if (firstSpaceInSuffix > 0) {
    j = suffixCandidate.length - firstSpaceInSuffix;
  }
  const removed = a.slice(i, a.length - j);
  const added = b.slice(i, b.length - j);
  const suffix = a.slice(a.length - j);
  return {
    left:  [{ text: prefix, status: 'same' }, { text: removed, status: 'removed' }, { text: suffix, status: 'same' }],
    right: [{ text: prefix, status: 'same' }, { text: added,   status: 'added' },   { text: suffix, status: 'same' }],
    change: { removed, added },
  };
}

function CompareView({ doc }: { doc: Document }) {
  const versions = doc.versions.map((v) => v.version);
  const currentIdx = versions.indexOf(doc.currentVersion);
  const previousIdx = Math.max(0, currentIdx - 1);
  const [right, setRight] = useState<string>(versions[currentIdx]);
  const [left, setLeft]   = useState<string>(versions[previousIdx]);
  const [highlight, setHighlight] = useState(true);
  const [zoomLeft, setZoomLeft]   = useState(100);
  const [zoomRight, setZoomRight] = useState(100);

  useEffect(() => {
    const vs = doc.versions.map((v) => v.version);
    const ci = vs.indexOf(doc.currentVersion);
    setRight(vs[ci]);
    setLeft(vs[Math.max(0, ci - 1)]);
  }, [doc.id]);

  const leftVer  = doc.versions.find((v) => v.version === left);
  const rightVer = doc.versions.find((v) => v.version === right);
  const leftSet  = MOCK_PARAGRAPHS_BY_VERSION[left]  ?? MOCK_PARAGRAPHS_BY_VERSION.v1;
  const rightSet = MOCK_PARAGRAPHS_BY_VERSION[right] ?? MOCK_PARAGRAPHS_BY_VERSION.v2;

  const { leftTokensByHeading, rightTokensByHeading, changes } = useMemo(
    () => computeDiff(leftSet, rightSet),
    [leftSet, rightSet],
  );

  const filenameLeft  = `${doc.name.replace(/[^a-zA-Z0-9]+/g, '_')}_${left}.docx`;
  const filenameRight = `${doc.name.replace(/[^a-zA-Z0-9]+/g, '_')}_${right}.docx`;

  return (
    <Stack direction="row" sx={{ flex: 1, minHeight: 0, bgcolor: 'background.defaultAlt' }}>
      {/* Doc 1 */}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', borderRight: 1, borderColor: 'divider' }}>
        <ViewerToolbar
          zoom={zoomLeft}
          onZoom={setZoomLeft}
          filename={filenameLeft}
          version={left}
          versions={versions}
          currentVersion={doc.currentVersion}
          onVersionChange={setLeft}
        />
        <Box sx={{ flex: 1, overflow: 'auto', p: 3, display: 'flex', justifyContent: 'center' }}>
          <MockComparePage
            title={doc.name}
            subtitle={`${left}${left === doc.currentVersion ? ' · current' : ''}${leftVer ? ` · ${fmtDate(leftVer.uploadedAt)}` : ''}`}
            paragraphs={leftSet.map((row) => ({ heading: row.heading, tokens: leftTokensByHeading[row.heading] }))}
            zoom={zoomLeft}
            highlight={highlight}
            side="left"
          />
        </Box>
      </Box>

      {/* Doc 2 */}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', borderRight: 1, borderColor: 'divider' }}>
        <ViewerToolbar
          zoom={zoomRight}
          onZoom={setZoomRight}
          filename={filenameRight}
          version={right}
          versions={versions}
          currentVersion={doc.currentVersion}
          onVersionChange={setRight}
        />
        <Box sx={{ flex: 1, overflow: 'auto', p: 3, display: 'flex', justifyContent: 'center' }}>
          <MockComparePage
            title={doc.name}
            subtitle={`${right}${right === doc.currentVersion ? ' · current' : ''}${rightVer ? ` · ${fmtDate(rightVer.uploadedAt)}` : ''}`}
            paragraphs={rightSet.map((row) => ({ heading: row.heading, tokens: rightTokensByHeading[row.heading] }))}
            zoom={zoomRight}
            highlight={highlight}
            side="right"
          />
        </Box>
      </Box>

      {/* Change list */}
      <Box sx={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
        <Box sx={{ p: 2.5, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Change list ({changes.length})
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1.25 }}>
            <Switch
              size="small"
              checked={highlight}
              onChange={(_, c) => setHighlight(c)}
              color="primary"
            />
            <Typography variant="body2" color="text.secondary">Highlight changes</Typography>
          </Stack>
        </Box>
        <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
          {changes.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
              No changes between {left} and {right}.
            </Typography>
          ) : (
            <Stack spacing={1.5}>
              {changes.map((c) => (
                <ChangeCard key={c.id} card={c} />
              ))}
            </Stack>
          )}
        </Box>
      </Box>
    </Stack>
  );
}

function ViewerToolbar({
  zoom,
  onZoom,
  filename,
  version,
  versions,
  currentVersion,
  onVersionChange,
}: {
  zoom: number;
  onZoom: (z: number) => void;
  filename: string;
  version: string;
  versions: string[];
  currentVersion: string;
  onVersionChange: (v: string) => void;
}) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1}
      sx={{
        flexShrink: 0,
        px: 2,
        py: 1.25,
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <Tooltip title="Zoom out">
        <span>
          <IconButton size="small" disabled={zoom <= 50} onClick={() => onZoom(Math.max(50, zoom - 25))}>
            <FontAwesomeIcon icon={faMagnifyingGlassMinus} fontSize={13} />
          </IconButton>
        </span>
      </Tooltip>
      <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 40, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
        {zoom}%
      </Typography>
      <Tooltip title="Zoom in">
        <span>
          <IconButton size="small" disabled={zoom >= 200} onClick={() => onZoom(Math.min(200, zoom + 25))}>
            <FontAwesomeIcon icon={faMagnifyingGlassPlus} fontSize={13} />
          </IconButton>
        </span>
      </Tooltip>

      <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: 1, minWidth: 0, mx: 1 }}>
        <Box sx={{ color: 'text.secondary', display: 'flex' }}>
          <FontAwesomeIcon icon={faFile} fontSize={14} />
        </Box>
        <Typography
          variant="body2"
          sx={{ fontWeight: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}
        >
          {filename}
        </Typography>
        <Select
          value={version}
          onChange={(e) => onVersionChange(e.target.value)}
          size="small"
          IconComponent={ChevronDownIcon}
          sx={(theme) => ({ ...HALO_SELECT_SX(theme), minHeight: '28px', '& .MuiSelect-select': { py: '4px', pl: '8px', pr: '28px !important', fontSize: '12px' } })}
          MenuProps={HALO_SELECT_MENU_PROPS}
        >
          {versions.map((v) => (
            <MenuItem key={v} value={v}>
              {v}{v === currentVersion ? ' · current' : ''}
            </MenuItem>
          ))}
        </Select>
      </Stack>

      <Tooltip title="Download">
        <IconButton size="small">
          <FontAwesomeIcon icon={faArrowDownToLine} fontSize={13} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

function MockComparePage({
  title,
  subtitle,
  paragraphs,
  zoom,
  highlight,
  side,
}: {
  title: string;
  subtitle: string;
  paragraphs: { heading: string; tokens: { text: string; status: 'same' | 'removed' | 'added' }[] }[];
  zoom: number;
  highlight: boolean;
  side: 'left' | 'right';
}) {
  const scale = zoom / 100;
  const baseWidth = 480;
  return (
    <Box
      sx={{
        width: baseWidth * scale,
        flexShrink: 0,
        bgcolor: 'common.white',
        border: 1,
        borderColor: 'divider',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        p: 5,
        minHeight: 720 * scale,
        transition: 'width 150ms ease-out',
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', textAlign: 'center', mb: 0.5 }}>
        {title}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', textAlign: 'center', mb: 3 }}>
        {subtitle}
      </Typography>
      <Stack spacing={2}>
        {paragraphs.map((p) => (
          <Box key={p.heading}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: 13, mb: 0.5 }}>
              {p.heading}
            </Typography>
            <Typography sx={{ fontSize: 12.5, lineHeight: 1.6, color: 'text.primary' }}>
              {p.tokens.map((t, i) => {
                if (t.status === 'same') return <span key={i}>{t.text}</span>;
                if (!highlight) return <span key={i}>{t.text}</span>;
                const bg = t.status === 'removed' ? '#FCE4E4' : '#DFF5E3';
                const color = t.status === 'removed' ? '#A6261D' : '#1E6B33';
                const decoration = t.status === 'removed' ? 'line-through' : 'none';
                return (
                  <Box
                    key={i}
                    component="span"
                    sx={{
                      bgcolor: bg,
                      color,
                      textDecoration: decoration,
                      px: '2px',
                      borderRadius: '2px',
                    }}
                  >
                    {t.text}
                  </Box>
                );
              })}
            </Typography>
          </Box>
        ))}
      </Stack>
      {/* Visual cue at the bottom indicating which side this is */}
      <Box
        sx={{
          mt: 4,
          py: 1,
          textAlign: 'center',
          color: 'text.disabled',
          fontSize: 11,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        Page 1 of 1 · {side === 'left' ? 'Previous version' : 'Latest version'}
      </Box>
    </Box>
  );
}

function ChangeCard({ card }: { card: { id: string; heading: string; oldText: string; newText: string } }) {
  const removed = card.oldText.split(/\s+/).filter(Boolean).length;
  const added   = card.newText.split(/\s+/).filter(Boolean).length;
  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 1.25, bgcolor: 'background.paper' }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
        {card.heading} — Edit
      </Typography>
      {card.oldText && (
        <Box
          sx={{
            border: 1,
            borderColor: '#E5928D',
            bgcolor: '#FCE4E4',
            color: '#A6261D',
            borderRadius: 0.75,
            p: 1,
            mb: 0.75,
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 0.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: '#A6261D' }}>Old</Typography>
            <Typography variant="caption" sx={{ color: '#A6261D', fontWeight: 600 }}>−{removed}</Typography>
          </Stack>
          <Typography sx={{ fontSize: 12, lineHeight: 1.5 }}>
            {card.oldText.length > 140 ? `${card.oldText.slice(0, 140)}…` : card.oldText}
          </Typography>
        </Box>
      )}
      {card.newText && (
        <Box
          sx={{
            border: 1,
            borderColor: '#A4D8B0',
            bgcolor: '#DFF5E3',
            color: '#1E6B33',
            borderRadius: 0.75,
            p: 1,
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 0.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: '#1E6B33' }}>New</Typography>
            <Typography variant="caption" sx={{ color: '#1E6B33', fontWeight: 600 }}>+{added}</Typography>
          </Stack>
          <Typography sx={{ fontSize: 12, lineHeight: 1.5 }}>
            {card.newText.length > 140 ? `${card.newText.slice(0, 140)}…` : card.newText}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// ── Upload view (expanded panel) ───────────────────────────────────────
function UploadView({
  doc,
  previewOpen,
  onPreviewOpenChange,
  previewZoom,
  onPreviewZoomChange,
  onCancel,
  onCommit,
}: {
  doc: Document;
  previewOpen: boolean;
  onPreviewOpenChange: (open: boolean) => void;
  previewZoom: number;
  onPreviewZoomChange: (z: number) => void;
  onCancel: () => void;
  onCommit: (info: { filename: string }) => void;
}) {
  const [filename, setFilename] = useState<string | null>(null);
  const liveCount = availableBuyerIds(doc).length;
  const [confirmOpen, setConfirmOpen] = useState(false);

  function pickMockFile() {
    setFilename(`${doc.name.replace(/[^a-zA-Z0-9]+/g, '_')}_v${doc.versions.length + 1}.pdf`);
  }

  function commit() {
    if (liveCount > 0) setConfirmOpen(true);
    else onCommit({ filename: filename ?? 'upload.pdf' });
  }

  return (
    <Stack direction="row" sx={{ flex: 1, minHeight: 0 }}>
      {/* Optional viewer pane — appears on the left when user opens
          preview by clicking the picked file card. */}
      {previewOpen && filename && (
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.defaultAlt',
            borderRight: 1,
            borderColor: 'divider',
          }}
        >
          <DocumentViewer
            filename={filename}
            zoom={previewZoom}
            onZoomChange={onPreviewZoomChange}
            title={doc.name}
            subtitle={`New version preview · inherits ${doc.type} · ${doc.tag === 'Generic' ? 'All buyers' : doc.tagDetail ?? doc.tag}`}
          />
        </Box>
      )}

      {/* Dropzone + commit form. */}
      <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
          Upload new version
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          The new version becomes current as soon as you upload. {doc.type} and{' '}
          {doc.tag === 'Generic' ? '"All buyers" scope' : `"${doc.tagDetail ?? doc.tag}" scope`}{' '}
          carry over.
        </Typography>
        <Box
          sx={{
            border: 2,
            borderStyle: 'dashed',
            borderColor: filename ? 'primary.main' : 'divider',
            borderRadius: 1,
            p: 3,
            textAlign: 'center',
            bgcolor: filename ? 'background.alertSuccess' : 'background.defaultAlt',
            cursor: 'pointer',
            transition: 'all 150ms ease-out',
          }}
          onClick={() => {
            if (!filename) {
              pickMockFile();
            } else {
              onPreviewOpenChange(!previewOpen);
            }
          }}
        >
          <Box sx={{ color: filename ? 'success.main' : 'text.secondary', mb: 1 }}>
            <FontAwesomeIcon icon={filename ? faCircleCheck : faCloudArrowUp} style={{ fontSize: 28 }} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {filename ?? 'Drag a file here'}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            {filename ? (previewOpen ? 'Click to close preview.' : 'Click to preview.') : 'or click to browse'}
          </Typography>
        </Box>

        {liveCount > 0 && (
          <Alert severity="warning" variant="outlined" sx={{ mt: 2 }}>
            The current version is live for {liveCount} buyer{liveCount === 1 ? '' : 's'}. We'll
            confirm before replacing.
          </Alert>
        )}

        <Box sx={{ flex: 1 }} />

        <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 2 }}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant="contained" onClick={commit} disabled={!filename}>
            Upload as current
          </Button>
        </Stack>

        <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <FontAwesomeIcon icon={faTriangleExclamation} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Replace for {liveCount} buyer{liveCount === 1 ? '' : 's'}?
              </Typography>
            </Stack>
          </DialogTitle>
          <DialogContent dividers>
            <Typography variant="body2">
              This will replace {doc.currentVersion} with the new version for every buyer who
              currently has access. They'll see the update on next login.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              color="warning"
              onClick={() => {
                onCommit({ filename: filename ?? 'upload.pdf' });
                setConfirmOpen(false);
              }}
            >
              Replace for all
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Stack>
  );
}

// ── Q&A-style document viewer ──────────────────────────────────────────
export function DocumentViewer({
  filename,
  zoom,
  onZoomChange,
  title,
  subtitle,
}: {
  filename: string;
  zoom: number;
  onZoomChange: (z: number) => void;
  title: string;
  subtitle: string;
}) {
  return (
    <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column', bgcolor: 'background.defaultAlt' }}>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{ flexShrink: 0, px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ color: 'text.secondary', display: 'flex' }}>
            <FontAwesomeIcon icon={faFilePdf} fontSize={14} />
          </Box>
          <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {filename}
          </Typography>
        </Stack>
        <Tooltip title="Zoom out"><span><IconButton size="small" disabled={zoom <= 50} onClick={() => onZoomChange(Math.max(50, zoom - 25))}><FontAwesomeIcon icon={faMagnifyingGlassMinus} fontSize={13} /></IconButton></span></Tooltip>
        <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 40, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{zoom}%</Typography>
        <Tooltip title="Zoom in"><span><IconButton size="small" disabled={zoom >= 200} onClick={() => onZoomChange(Math.min(200, zoom + 25))}><FontAwesomeIcon icon={faMagnifyingGlassPlus} fontSize={13} /></IconButton></span></Tooltip>
        <Tooltip title="Download"><IconButton size="small"><FontAwesomeIcon icon={faArrowDownToLine} fontSize={13} /></IconButton></Tooltip>
      </Stack>
      <Box sx={{ flex: 1, overflow: 'auto', p: 4, display: 'flex', justifyContent: 'center' }}>
        <MockProsePage title={title} subtitle={subtitle} zoom={zoom} />
      </Box>
    </Box>
  );
}

function MockProsePage({ title, subtitle, zoom }: { title: string; subtitle: string; zoom: number }) {
  const scale = zoom / 100;
  const baseWidth = 520;
  const paragraphs = [
    'This document forms part of the deal materials for Project Atlas. It is provided to the recipient under the terms of the executed NDA and should be read in conjunction with the wider data-room materials.',
    'All forward-looking statements reflect the views of management at the time of preparation and are subject to change without notice. Recipients should not place undue reliance on these statements.',
    'Financial information is presented in U.S. dollars unless otherwise noted, and has been prepared on a basis consistent with the audited financial statements set out in Appendix A.',
    'A reconciliation between management accounts and audited financials is provided in the supporting schedules. Material adjustments are accompanied by explanatory commentary.',
    'The contents of this document are confidential and may not be reproduced, distributed, or disclosed to any third party without the prior written consent of the seller and its advisers.',
  ];
  return (
    <Box
      sx={{
        width: baseWidth * scale,
        flexShrink: 0,
        bgcolor: 'common.white',
        border: 1,
        borderColor: 'divider',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        p: 6,
        minHeight: 720 * scale,
        transition: 'width 150ms ease-out',
      }}
    >
      <Stack spacing={2}>
        <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.35 }}>{title}</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{subtitle}</Typography>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {paragraphs.map((p, i) => (
            <Typography key={i} sx={{ fontSize: 13, lineHeight: 1.7, color: 'text.primary', fontWeight: 300 }}>{p}</Typography>
          ))}
        </Stack>
      </Stack>
    </Box>
  );
}

// ── Material info tab — inline edit with shared confirm / cancel ──────
function InfoTab({
  doc,
  onUpdateDoc,
}: {
  doc: Document;
  onUpdateDoc: (id: string, patch: { type?: DocType; tag?: BuyerTag; tagDetail?: string; scopedBuyerIds?: string[] }) => void;
}) {
  const initialBuyerType: 'Financial' | 'Strategic' =
    doc.tagDetail?.toLowerCase().includes('strategic') ? 'Strategic' : 'Financial';
  const initialBuyers: typeof ALL_BUYERS =
    (doc.scopedBuyerIds ?? [])
      .map((id) => ALL_BUYERS.find((b) => b.id === id))
      .filter(Boolean) as typeof ALL_BUYERS;

  const [type, setType] = useState<DocType>(doc.type);
  const [tag, setTag] = useState<BuyerTag>(doc.tag);
  const [buyerType, setBuyerType] = useState<'Financial' | 'Strategic'>(initialBuyerType);
  const [buyers, setBuyers] = useState<typeof ALL_BUYERS>(initialBuyers);

  useEffect(() => {
    setType(doc.type);
    setTag(doc.tag);
    setBuyerType(doc.tagDetail?.toLowerCase().includes('strategic') ? 'Strategic' : 'Financial');
    setBuyers(
      (doc.scopedBuyerIds ?? [])
        .map((id) => ALL_BUYERS.find((b) => b.id === id))
        .filter(Boolean) as typeof ALL_BUYERS,
    );
  }, [doc.id, doc.type, doc.tag, doc.tagDetail, doc.scopedBuyerIds]);

  const dirty =
    type !== doc.type ||
    tag !== doc.tag ||
    (tag === 'Type-specific' && !doc.tagDetail?.toLowerCase().includes(buyerType.toLowerCase())) ||
    (tag === 'Buyer-specific' &&
      JSON.stringify(buyers.map((b) => b.id).sort()) !==
        JSON.stringify([...(doc.scopedBuyerIds ?? [])].sort()));

  function save() {
    let patch: { type?: DocType; tag?: BuyerTag; tagDetail?: string; scopedBuyerIds?: string[] } = {};
    if (type !== doc.type) patch.type = type;
    if (tag !== doc.tag || tag !== doc.tag) patch.tag = tag;
    if (tag === 'Generic') {
      patch.tagDetail = undefined;
      patch.scopedBuyerIds = undefined;
    } else if (tag === 'Type-specific') {
      patch.tagDetail = `${buyerType} buyers`;
      patch.scopedBuyerIds = ALL_BUYERS.filter((b) => b.type === buyerType).map((b) => b.id);
    } else {
      patch.tagDetail = buyers.length === 1 ? buyers[0].name : `${buyers.length} buyers`;
      patch.scopedBuyerIds = buyers.map((b) => b.id);
    }
    onUpdateDoc(doc.id, patch);
  }
  function cancel() {
    setType(doc.type);
    setTag(doc.tag);
    setBuyerType(doc.tagDetail?.toLowerCase().includes('strategic') ? 'Strategic' : 'Financial');
    setBuyers(
      (doc.scopedBuyerIds ?? [])
        .map((id) => ALL_BUYERS.find((b) => b.id === id))
        .filter(Boolean) as typeof ALL_BUYERS,
    );
  }

  return (
    <Box sx={{ p: 2.5 }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="body2" sx={{ mb: 0.75, color: 'text.secondary' }}>Type</Typography>
          <Select
            value={type}
            onChange={(e) => setType(e.target.value as DocType)}
            size="small"
            fullWidth
            IconComponent={ChevronDownIcon}
            sx={HALO_SELECT_SX}
            MenuProps={HALO_SELECT_MENU_PROPS}
          >
            {(['Teaser', 'CIM', 'Process Letter', 'NDA', 'Mgmt. presentation docs'] as DocType[]).map((t) => (
              <MenuItem key={t} value={t}>{t}</MenuItem>
            ))}
          </Select>
        </Box>

        <Box>
          <Typography variant="body2" sx={{ mb: 0.75, color: 'text.secondary' }}>Scope</Typography>
          <Stack spacing={1.25}>
            <Select
              value={tag}
              onChange={(e) => setTag(e.target.value as BuyerTag)}
              size="small"
              fullWidth
              IconComponent={ChevronDownIcon}
              sx={HALO_SELECT_SX}
              MenuProps={HALO_SELECT_MENU_PROPS}
            >
              <MenuItem value="Generic">All buyers</MenuItem>
              <MenuItem value="Type-specific">Type-specific</MenuItem>
              <MenuItem value="Buyer-specific">Buyer-specific</MenuItem>
            </Select>

            {tag === 'Type-specific' && (
              <Select
                value={buyerType}
                onChange={(e) => setBuyerType(e.target.value as 'Financial' | 'Strategic')}
                size="small"
                fullWidth
                IconComponent={ChevronDownIcon}
                sx={HALO_SELECT_SX}
                MenuProps={HALO_SELECT_MENU_PROPS}
              >
                <MenuItem value="Financial">Financial buyers</MenuItem>
                <MenuItem value="Strategic">Strategic buyers</MenuItem>
              </Select>
            )}

            {tag === 'Buyer-specific' && (
              <Autocomplete
                multiple
                size="small"
                options={ALL_BUYERS}
                value={buyers}
                onChange={(_, v) => setBuyers(v)}
                getOptionLabel={(o) => o.name}
                renderInput={(params) => (
                  <TextField {...params} placeholder={buyers.length === 0 ? 'Select buyers' : ''} />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={option.id}
                      label={option.name}
                      size="small"
                      variant="outlined"
                      sx={{ height: 22, fontSize: 12 }}
                    />
                  ))
                }
              />
            )}
          </Stack>
        </Box>

        {dirty && (
          <>
            <Alert severity="warning" variant="outlined" sx={{ py: 0.5 }}>
              Changes to a document's type or scope may affect what's visible to buyers in their portal.
            </Alert>
            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <Button size="small" onClick={cancel} sx={{ textTransform: 'none' }}>Cancel</Button>
              <Button size="small" variant="contained" onClick={save} sx={{ textTransform: 'none' }}>
                Save changes
              </Button>
            </Stack>
          </>
        )}
      </Stack>
    </Box>
  );
}
