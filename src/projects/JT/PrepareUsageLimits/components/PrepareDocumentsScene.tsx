import {
  faArrowDownToLine,
  faArrowTrendUp,
  faArrowUpRightFromSquare,
  faArrowsRotate,
  faChevronLeft,
  faChevronRight,
  faCloud,
  faCloudArrowUp,
  faEllipsis,
  faExpand,
  faFileLines,
  faFilePdf,
  faFolder,
  faFolderPlus,
  faGlobe,
  faInbox,
  faLanguage,
  faSparkles,
  faStar,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { faCirclePlus } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Checkbox,
  Divider,
  IconButton,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { HaloButton, HaloChip, HaloDialog } from '~/theme/halo/components';
import { amber, moondust, ruby, tanzanite } from '~/theme/halo/theme';
import type { Doc, UpgradeContext } from './PrepareUsageLimits';

// ── Language options ───────────────────────────────────────────────────────────

const LANGUAGES = ['French', 'German', 'Spanish', 'Japanese', 'Portuguese', 'Dutch', 'Italian'];

// ── Mock folder/doc data ──────────────────────────────────────────────────────

interface TableRow {
  id: number;
  index: number;
  name: string;
  type: 'folder' | 'docx' | 'pdf';
  status: 'Published' | 'Processing';
  date: string;
  pages?: number;
  translationLang?: string | null;
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface PrepareDocumentsSceneProps {
  docs: Doc[];
  credits: number;
  totalCredits: number;
  spendCredits: (amount: number) => boolean;
  markTranslated: (docId: number, lang: string) => void;
  onOpenUpgrade: (ctx: UpgradeContext) => void;
}

// ── Translation modal ─────────────────────────────────────────────────────────

function TranslateModal({
  doc,
  credits,
  onClose,
  onConfirm,
  onUpgrade,
}: {
  doc: Doc;
  credits: number;
  onClose: () => void;
  onConfirm: (pages: number, lang: string) => void;
  onUpgrade: () => void;
}) {
  const [selectedLang, setSelectedLang] = useState('French');
  const cost = doc.pages;
  const canFull = credits >= cost;
  const canPartial = credits > 0 && credits < cost;
  const partialPages = Math.floor(credits);
  const isExhausted = credits === 0;

  const title = isExhausted
    ? 'No credits remaining'
    : canPartial
      ? 'Partial translation'
      : 'Translate document';

  return (
    <HaloDialog
      open
      onClose={onClose}
      title={title}
      size="sm"
      actions={
        <Stack direction="row" alignItems="center" justifyContent="space-between" width="100%">
          <HaloButton
            variant="outlined"
            size="small"
            startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faArrowTrendUp} /></Box>}
            onClick={() => { onClose(); onUpgrade(); }}
          >
            Upgrade to Diligence
          </HaloButton>
          <Stack direction="row" gap={1}>
            <HaloButton variant="text" size="small" onClick={onClose}>Cancel</HaloButton>
            {!isExhausted && (
              <HaloButton
                variant="contained"
                size="small"
                onClick={() => onConfirm(canFull ? doc.pages : partialPages, selectedLang)}
              >
                {canFull ? `Translate ${doc.pages} pages` : `Translate ${partialPages} pages`}
              </HaloButton>
            )}
          </Stack>
        </Stack>
      }
    >
      <Stack gap={2}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{doc.name}</Typography>

        {isExhausted && (
          <Box
            sx={{
              p: 1.5, borderRadius: 1.5, border: '1px solid',
              borderColor: `${ruby[500]}44`, bgcolor: `${ruby[900]}22`,
              display: 'flex', gap: 1.5,
            }}
          >
            <Box sx={{ fontSize: 14, color: ruby[500], display: 'flex', mt: 0.25 }}>
              <FontAwesomeIcon icon={faSparkles} />
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
              This project has used all of its Prepare credits. Upgrade to Diligence for
              unlimited translation and full deal management.
            </Typography>
          </Box>
        )}

        {canPartial && (
          <>
            <Box
              sx={{
                p: 1.5, borderRadius: 1.5, border: '1px solid',
                borderColor: `${amber[600]}55`, bgcolor: `${amber[900]}22`,
              }}
            >
              <Stack direction="row" justifyContent="space-between" mb={0.75}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>Credits available</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: amber[400] }}>
                  {credits} of {doc.pages} needed
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={(credits / doc.pages) * 100}
                sx={{
                  height: 4, borderRadius: 2,
                  bgcolor: `${amber[800]}44`,
                  '& .MuiLinearProgress-bar': { bgcolor: amber[500], borderRadius: 2 },
                }}
              />
              <Typography variant="body2" sx={{ color: 'text.secondary', display: 'block', mt: 1, lineHeight: 1.5 }}>
                You have{' '}
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>{credits} credits</Box>{' '}
                — enough to translate pages 1–{partialPages} of {doc.pages}. This uses all remaining credits.
              </Typography>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              {[
                { label: 'Pages translateable', value: String(partialPages), color: tanzanite[400] },
                { label: 'Pages skipped', value: String(doc.pages - partialPages), color: moondust[500] },
              ].map(stat => (
                <Box
                  key={stat.label}
                  sx={{ p: 1.25, borderRadius: 1.5, border: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}
                >
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.04em', fontSize: 10 }}>
                    {stat.label}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: stat.color, mt: 0.25 }}>
                    {stat.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </>
        )}

        {canFull && (
          <Box sx={{ p: 1.5, borderRadius: 1.5, border: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>Cost</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{cost} credits</Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between" mt={0.5}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>After translation</Typography>
              <Typography variant="body2" sx={{ color: moondust[500] }}>{credits - cost} remaining</Typography>
            </Stack>
          </Box>
        )}

        {!isExhausted && (
          <Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.75 }}>
              Translate to
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={0.75} mb={1}>
              {LANGUAGES.map(lang => (
                <HaloChip
                  key={lang}
                  label={lang}
                  size="small"
                  onClick={() => setSelectedLang(lang)}
                  color={selectedLang === lang ? 'primary' : 'default'}
                  variant={selectedLang === lang ? 'filled' : 'outlined'}
                />
              ))}
            </Stack>
            <Box
              sx={{
                p: 1.25, borderRadius: 1, bgcolor: 'action.hover',
                border: '1px solid', borderColor: 'divider',
              }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                Prepare includes {LANGUAGES.length} languages.{' '}
                <Box
                  component="span"
                  sx={{ color: tanzanite[400], cursor: 'pointer', fontWeight: 500 }}
                  onClick={() => { onClose(); onUpgrade(); }}
                >
                  Upgrade to Diligence
                </Box>
                {' '}for access to all 40+ languages.
              </Typography>
            </Box>
          </Box>
        )}
      </Stack>
    </HaloDialog>
  );
}

// ── Translating overlay ───────────────────────────────────────────────────────

function TranslatingOverlay({ pages, lang, onDone }: { pages: number; lang: string; onDone: () => void }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setTimeout(onDone, 1800); return () => clearTimeout(t); }, []);

  return (
    <HaloDialog open onClose={onDone} title="Translating…" size="sm">
      <Stack alignItems="center" gap={2} py={2}>
        <Box
          sx={{
            width: 48, height: 48, borderRadius: '50%',
            bgcolor: `${tanzanite[700]}33`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              fontSize: 20, color: tanzanite[400], display: 'flex',
              animation: 'spin 1.2s linear infinite',
              '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
            }}
          >
            <FontAwesomeIcon icon={faLanguage} />
          </Box>
        </Box>
        <Box textAlign="center">
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Translating…</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {pages} page{pages !== 1 ? 's' : ''} → {lang} · deducting {pages} credits
          </Typography>
        </Box>
        <LinearProgress
          sx={{
            width: '100%', borderRadius: 2, height: 4,
            '& .MuiLinearProgress-bar': { bgcolor: tanzanite[400] },
          }}
        />
      </Stack>
    </HaloDialog>
  );
}

// ── Left panel folder row ─────────────────────────────────────────────────────

function FolderRow({
  label,
  indent = false,
  active = false,
}: {
  label: string;
  indent?: boolean;
  active?: boolean;
}) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.75}
      sx={{
        pl: indent ? 3 : 1,
        pr: 1,
        py: 0.5,
        borderRadius: 1,
        cursor: 'pointer',
        bgcolor: active ? 'action.selected' : 'transparent',
        '&:hover': { bgcolor: active ? 'action.selected' : 'action.hover' },
        transition: 'background-color 150ms',
      }}
    >
      <Box sx={{ fontSize: 12, color: moondust[400], display: 'flex', flexShrink: 0 }}>
        <FontAwesomeIcon icon={faFolder} />
      </Box>
      <Typography variant="caption" sx={{ color: 'text.primary', fontSize: 12, flex: 1 }} noWrap>
        {label}
      </Typography>
    </Stack>
  );
}

// ── Shortcut row ──────────────────────────────────────────────────────────────

function ShortcutRow({ icon, label }: { icon: typeof faCirclePlus; label: string }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1.5}
      sx={{
        px: 1, py: 0.75,
        borderRadius: 1,
        cursor: 'pointer',
        '&:hover': { bgcolor: 'action.hover' },
        transition: 'background-color 150ms',
      }}
    >
      <Box sx={{ fontSize: 13, color: moondust[400], display: 'flex', width: 16, justifyContent: 'center', flexShrink: 0 }}>
        <FontAwesomeIcon icon={icon} />
      </Box>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 12 }}>
        {label}
      </Typography>
    </Stack>
  );
}

// ── Prepare Documents Scene ───────────────────────────────────────────────────

export function PrepareDocumentsScene({
  docs,
  credits,
  totalCredits,
  spendCredits,
  markTranslated,
  onOpenUpgrade,
}: PrepareDocumentsSceneProps) {
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [translateDocId, setTranslateDocId] = useState<number | null>(null);
  const [translatingDoc, setTranslatingDoc] = useState<{ doc: Doc; pages: number; lang: string } | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // Build table rows merging mock folders with real docs
  const tableRows: TableRow[] = [
    { id: 101, index: 1, name: '01 Corporate Information', type: 'folder', status: 'Published', date: '28/04/2026' },
    { id: 102, index: 2, name: '02 Employment', type: 'folder', status: 'Published', date: '28/04/2026' },
    { id: 103, index: 3, name: '03 Financials', type: 'folder', status: 'Published', date: '27/04/2026' },
    { id: 104, index: 4, name: '06 Board Minutes', type: 'folder', status: 'Published', date: '26/04/2026' },
    ...docs.map((d, i) => ({
      id: d.id,
      index: 5 + i,
      name: d.name,
      type: d.type,
      status: d.status,
      date: d.date,
      pages: d.pages,
      translationLang: d.translationLang,
    })),
  ];

  const translateDoc = docs.find(d => d.id === translateDocId) ?? null;

  const handleConfirmTranslation = (pages: number, lang: string) => {
    if (!translateDoc) return;
    setTranslateDocId(null);
    setTranslatingDoc({ doc: translateDoc, pages, lang });
  };

  const handleTranslationDone = () => {
    if (!translatingDoc) return;
    spendCredits(translatingDoc.pages);
    markTranslated(translatingDoc.doc.id, translatingDoc.lang);
    setTranslatingDoc(null);
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const allChecked = tableRows.length > 0 && selectedIds.size === tableRows.length;

  const totalPages = docs.reduce((sum, d) => sum + d.pages, 0);

  const creditState = credits === 0 ? 'empty' : credits / totalCredits < 0.2 ? 'warn' : 'ok';

  return (
    <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

      {/* ── Left panel ── */}
      <Box
        sx={{
          width: leftPanelOpen ? 280 : 0,
          flexShrink: 0,
          overflow: 'hidden',
          borderRight: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'background.paper',
          transition: 'width 220ms cubic-bezier(0.4,0,0.2,1)',
          position: 'relative',
        }}
      >
        <Box sx={{ width: 280, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          {/* Tabs row */}
          <Stack direction="row" alignItems="center" sx={{ px: 1, pt: 1, pb: 0.5, flexShrink: 0, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" gap={0.25} flex={1}>
              {['Insights', 'Folders & Shortcuts'].map(tab => (
                <Box
                  key={tab}
                  component="button"
                  sx={{
                    border: 'none',
                    bgcolor: 'transparent',
                    px: 1, py: 0.5,
                    borderRadius: 1,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontSize: 12,
                    color: tab === 'Folders & Shortcuts' ? tanzanite[400] : 'text.secondary',
                    fontWeight: tab === 'Folders & Shortcuts' ? 600 : 400,
                    borderBottom: tab === 'Folders & Shortcuts' ? `2px solid ${tanzanite[400]}` : '2px solid transparent',
                    borderBottomLeftRadius: 0,
                    borderBottomRightRadius: 0,
                    transition: 'color 150ms',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tab}
                </Box>
              ))}
            </Stack>
          </Stack>

          {/* Scrollable body */}
          <Box sx={{ flex: 1, overflowY: 'auto', py: 1 }}>
            {/* Project Visualizer */}
            <Box sx={{ px: 1, mb: 1 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.5}>
                <Typography variant="overline" sx={{ color: 'text.secondary', fontSize: 9, letterSpacing: '0.09em' }}>
                  Project Visualizer
                </Typography>
                <Box sx={{ fontSize: 11, color: moondust[400], display: 'flex', cursor: 'pointer' }}>
                  <FontAwesomeIcon icon={faExpand} />
                </Box>
              </Stack>
              <Typography variant="caption" sx={{ color: 'text.disabled', fontStyle: 'italic', fontSize: 11 }}>
                Please select a fileroom
              </Typography>
            </Box>

            <Divider sx={{ mx: 1, mb: 1 }} />

            {/* Shortcuts */}
            <Box sx={{ px: 0, mb: 1 }}>
              <Typography variant="overline" sx={{ color: 'text.secondary', fontSize: 9, letterSpacing: '0.09em', px: 1, display: 'block', mb: 0.25 }}>
                Shortcuts
              </Typography>
              <ShortcutRow icon={faCirclePlus} label="New" />
              <ShortcutRow icon={faInbox} label="Inbox" />
              <ShortcutRow icon={faStar} label="Favourites" />
              <ShortcutRow icon={faArrowsRotate} label="Processing" />
              <ShortcutRow icon={faTriangleExclamation} label="Action Required" />
              <ShortcutRow icon={faArrowDownToLine} label="Downloads" />
            </Box>

            <Divider sx={{ mx: 1, mb: 1 }} />

            {/* Sandbox */}
            <Box sx={{ px: 0, mb: 1 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" px={1} mb={0.25}>
                <Typography variant="overline" sx={{ color: 'text.secondary', fontSize: 9, letterSpacing: '0.09em' }}>
                  Sandbox
                </Typography>
                <Box sx={{ fontSize: 12, color: moondust[400], display: 'flex', cursor: 'pointer' }}>
                  <FontAwesomeIcon icon={faEllipsis} />
                </Box>
              </Stack>
              <FolderRow label="Staging Folder" active />
              <FolderRow label="(1) 05 Strategy" indent />
              <FolderRow label="(2) 02 Employment" indent />
              <FolderRow label="(3) 03 Financials" indent />
              <FolderRow label="(4) 06 Board Minutes" indent />
              <FolderRow label="(5) 01 Corporate Information" indent />
              <FolderRow label="(6) 04 Operational Information" indent />
              <FolderRow label="(8) 05 Strategy" indent />
            </Box>
          </Box>

          {/* Connect SharePoint button */}
          <Box sx={{ p: 1.5, flexShrink: 0, borderTop: '1px solid', borderColor: 'divider' }}>
            <HaloButton
              variant="outlined"
              size="small"
              fullWidth
              startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faCloud} /></Box>}
            >
              Connect SharePoint
            </HaloButton>
          </Box>
        </Box>
      </Box>

      {/* Panel toggle button */}
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-start',
          flexShrink: 0,
        }}
      >
        <Tooltip title={leftPanelOpen ? 'Collapse panel' : 'Expand panel'} placement="right" arrow>
          <IconButton
            size="small"
            onClick={() => setLeftPanelOpen(o => !o)}
            sx={{
              width: 20,
              height: 48,
              borderRadius: '0 4px 4px 0',
              border: '1px solid',
              borderLeft: 'none',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              color: 'text.secondary',
              fontSize: 10,
              '&:hover': { bgcolor: 'action.hover' },
              flexShrink: 0,
              mt: '8px',
            }}
          >
            <FontAwesomeIcon icon={leftPanelOpen ? faChevronLeft : faChevronRight} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* ── Main document area ── */}
      <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Folder header */}
        <Box sx={{ px: 2, pt: 1.5, pb: 0.5, flexShrink: 0 }}>
          <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary' }}>
            Staging Folder
          </Typography>
        </Box>

        {/* Toolbar */}
        <Box
          sx={{
            px: 2, py: 1,
            borderBottom: '1px solid', borderColor: 'divider',
            display: 'flex', alignItems: 'center', gap: 1,
            bgcolor: 'background.paper', flexShrink: 0, flexWrap: 'wrap',
          }}
        >
          <HaloButton
            variant="contained"
            size="small"
            startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faCloudArrowUp} /></Box>}
          >
            Upload
          </HaloButton>
          {selectedIds.size > 0 && (
            <HaloButton
              variant="outlined"
              size="small"
              startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faLanguage} /></Box>}
              onClick={() => {
                if (credits === 0) { onOpenUpgrade('translation'); return; }
                const firstUntranslated = docs.find(d => !d.translationLang);
                if (firstUntranslated) setTranslateDocId(firstUntranslated.id);
              }}
            >
              Translate
            </HaloButton>
          )}
          <HaloButton
            variant="outlined"
            size="small"
            startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faArrowUpRightFromSquare} /></Box>}
          >
            Export
          </HaloButton>
          <HaloButton
            variant="outlined"
            size="small"
            startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faFileLines} /></Box>}
          >
            Bulk Changes
          </HaloButton>
          <HaloButton
            variant="outlined"
            size="small"
            startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faFolderPlus} /></Box>}
          >
            Add Folder
          </HaloButton>
          <HaloButton
            variant="text"
            size="small"
            endIcon={<Box sx={{ fontSize: 9 }}>▾</Box>}
          >
            More Actions
          </HaloButton>

        </Box>

        {/* Credit state banner */}
        {creditState === 'empty' && (
          <Box
            sx={{
              display: 'flex', alignItems: 'center', gap: 1,
              px: 2, py: 0.75,
              bgcolor: `${ruby[900]}22`,
              borderBottom: '1px solid', borderColor: `${ruby[500]}44`,
              flexShrink: 0,
            }}
          >
            <Box sx={{ fontSize: 11, color: ruby[500], display: 'flex' }}>
              <FontAwesomeIcon icon={faSparkles} />
            </Box>
            <Typography variant="caption" sx={{ color: ruby[400], flex: 1 }}>
              Credits exhausted — upgrade to Diligence to continue.
            </Typography>
            <HaloButton
              variant="text"
              size="small"
              onClick={() => onOpenUpgrade('translation')}
              sx={{ fontSize: 11, px: 0.75, py: 0, minHeight: 0, color: tanzanite[400] }}
            >
              Upgrade
            </HaloButton>
          </Box>
        )}

        {creditState === 'warn' && (
          <Box
            sx={{
              display: 'flex', alignItems: 'center', gap: 1,
              px: 2, py: 0.75,
              bgcolor: `${amber[900]}22`,
              borderBottom: '1px solid', borderColor: `${amber[600]}44`,
              flexShrink: 0,
            }}
          >
            <Box sx={{ fontSize: 11, color: amber[500], display: 'flex' }}>
              <FontAwesomeIcon icon={faSparkles} />
            </Box>
            <Typography variant="caption" sx={{ color: amber[400] }}>
              Low credits — {credits} remaining
            </Typography>
          </Box>
        )}

        {/* Document table */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox" sx={{ width: 40 }}>
                  <Checkbox
                    size="small"
                    checked={allChecked}
                    indeterminate={selectedIds.size > 0 && !allChecked}
                    onChange={() => {
                      if (allChecked) setSelectedIds(new Set());
                      else setSelectedIds(new Set(tableRows.map(r => r.id)));
                    }}
                  />
                </TableCell>
                <TableCell sx={{ width: 32, p: 0.5 }} />
                <TableCell sx={{ width: 32, p: 0.5 }} />
                <TableCell sx={{ width: 60, color: 'text.secondary', fontSize: 11 }}>Index</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontSize: 11 }}>Name</TableCell>
                <TableCell sx={{ width: 80, color: 'text.secondary', fontSize: 11 }}>Type</TableCell>
                <TableCell sx={{ width: 100, color: 'text.secondary', fontSize: 11 }}>Status</TableCell>
                <TableCell sx={{ width: 160, color: 'text.secondary', fontSize: 11 }}>Translations</TableCell>
                <TableCell sx={{ width: 140, color: 'text.secondary', fontSize: 11 }}>Date Available</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tableRows.map(row => {
                const isFolder = row.type === 'folder';
                const doc = !isFolder ? docs.find(d => d.id === row.id) ?? null : null;
                const cost = doc?.pages ?? 0;
                const affordable = credits >= cost;
                const partialOnly = credits > 0 && !affordable;
                const exhausted = credits === 0;
                const isSelected = selectedIds.has(row.id);

                return (
                  <TableRow
                    key={row.id}
                    hover
                    selected={isSelected}
                    sx={{ cursor: 'default' }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        checked={isSelected}
                        onChange={() => toggleSelect(row.id)}
                        onClick={e => e.stopPropagation()}
                      />
                    </TableCell>
                    <TableCell sx={{ p: 0.5 }}>
                      <Box sx={{ fontSize: 12, color: moondust[400], display: 'flex', justifyContent: 'center' }}>
                        <FontAwesomeIcon icon={faStar} />
                      </Box>
                    </TableCell>
                    <TableCell sx={{ p: 0.5 }} />
                    <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>{row.index}</TableCell>
                    <TableCell>
                      <Stack direction="row" alignItems="center" gap={1}>
                        <Box
                          sx={{
                            fontSize: 13,
                            color: isFolder ? moondust[500] : row.type === 'pdf' ? ruby[500] : tanzanite[400],
                            display: 'flex',
                          }}
                        >
                          <FontAwesomeIcon icon={isFolder ? faFolder : row.type === 'pdf' ? faFilePdf : faFileLines} />
                        </Box>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 260 }}>
                          {row.name}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {isFolder ? 'folder' : row.type}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <HaloChip
                        label={row.status}
                        size="small"
                        color={row.status === 'Published' ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell onClick={e => e.stopPropagation()}>
                      {isFolder ? (
                        <Typography variant="caption" sx={{ color: 'text.disabled' }}>—</Typography>
                      ) : row.translationLang ? (
                        <HaloChip
                          icon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faGlobe} /></Box>}
                          label={row.translationLang}
                          size="small"
                          color="info"
                        />
                      ) : exhausted ? (
                        <HaloButton
                          variant="text"
                          size="small"
                          onClick={() => onOpenUpgrade('translation')}
                          sx={{
                            fontSize: 11, px: 1, py: 0.25, color: ruby[500],
                            '&:hover': { bgcolor: `${ruby[900]}22` },
                          }}
                          startIcon={<Box sx={{ fontSize: 10, display: 'flex' }}><FontAwesomeIcon icon={faSparkles} /></Box>}
                        >
                          No credits
                        </HaloButton>
                      ) : doc ? (
                        <HaloButton
                          variant="text"
                          size="small"
                          onClick={() => setTranslateDocId(doc.id)}
                          sx={{
                            fontSize: 11, px: 1, py: 0.25,
                            color: partialOnly ? amber[400] : tanzanite[400],
                            '&:hover': { bgcolor: partialOnly ? `${amber[900]}22` : `${tanzanite[900]}22` },
                          }}
                          startIcon={<Box sx={{ fontSize: 10, display: 'flex' }}><FontAwesomeIcon icon={faLanguage} /></Box>}
                        >
                          {partialOnly ? `Partial (${credits}/${cost})` : 'Translate'}
                        </HaloButton>
                      ) : (
                        <Typography variant="caption" sx={{ color: 'text.disabled' }}>—</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {row.date}
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Box>

        {/* Bottom status bar */}
        <Box
          sx={{
            px: 2, py: 0.75,
            borderTop: '1px solid', borderColor: 'divider',
            display: 'flex', alignItems: 'center', gap: 2,
            bgcolor: 'background.paper', flexShrink: 0,
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
            {tableRows.length} items
          </Typography>
          <Divider orientation="vertical" flexItem />
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
            Pages: {totalPages}
          </Typography>
          <Divider orientation="vertical" flexItem />
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
            28/04/2026
          </Typography>
        </Box>
      </Box>

      {/* Modals */}
      {translateDoc && !translatingDoc && (
        <TranslateModal
          doc={translateDoc}
          credits={credits}
          onClose={() => setTranslateDocId(null)}
          onConfirm={handleConfirmTranslation}
          onUpgrade={() => onOpenUpgrade('translation')}
        />
      )}
      {translatingDoc && (
        <TranslatingOverlay
          pages={translatingDoc.pages}
          lang={translatingDoc.lang}
          onDone={handleTranslationDone}
        />
      )}
    </Box>
  );
}
