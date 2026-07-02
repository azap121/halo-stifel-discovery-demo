import { useState } from 'react';
import {
  Box,
  Button,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faCheck,
  faChevronRight,
  faFile,
  faFolder,
  faRotateLeft,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { amethyst, moondust, ruby } from '~/theme/halo/theme';
import { AccessBadge } from '../shared/AccessBadge';
import { FOLDER_TREE, PARTIES } from '../mockData';
import type { AccessLevel, FolderNode } from '../mockData';

interface DraftViewProps {
  onBack: () => void;
}

interface DiffEntry {
  folderId: string;
  partyId: string;
  from: AccessLevel;
  to: AccessLevel;
  note: string;
}

const DRAFT_AUTHOR = 'Alex Torres';
const DRAFT_DATE = 'May 20';

const V2_DIFFS: DiffEntry[] = [
  {
    folderId: 'legal',
    partyId: 'bidder-b',
    from: 'view',
    to: 'download',
    note: 'Bidder B completed NDA — upgrade legal access to Download',
  },
  {
    folderId: 'commercial',
    partyId: 'bidder-b',
    from: 'view',
    to: 'download',
    note: 'Bidder B stage 2 unlock — upgrade commercial access to Download',
  },
  {
    folderId: 'comp-bands',
    partyId: 'bidder-a',
    from: 'view',
    to: 'hidden',
    note: 'Resolve HR exception — hide compensation bands from all external parties',
  },
  {
    folderId: 'ip-tech',
    partyId: 'legal-counsel',
    from: 'hidden',
    to: 'view',
    note: 'Legal counsel needs IP & Technology access for diligence review',
  },
];

// ─── Per-party row ────────────────────────────────────────────────────────────

interface CompareRowProps {
  node: FolderNode;
  partyId: string;
  depth: number;
  diffsById: Record<string, DiffEntry>;
}

function CompareRow({ node, partyId, depth, diffsById }: CompareRowProps) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = (node.children?.length ?? 0) > 0;
  const isDoc = node.type === 'document';

  const currentLevel = (node.accessByParty[partyId] ?? 'hidden') as AccessLevel;
  const diff = diffsById[node.id];
  const draftLevel: AccessLevel = diff ? diff.to : currentLevel;
  const isChanged = !!diff;
  const bothHidden = currentLevel === 'hidden' && draftLevel === 'hidden';

  const rowBg = isChanged ? amethyst[50] : isDoc ? 'background.default' : 'transparent';
  const stickyBg = isChanged ? amethyst[50] : isDoc ? 'background.default' : 'background.paper';

  return (
    <>
      <TableRow sx={{ opacity: bothHidden ? 0.35 : 1 }}>
        {/* Folder/file name — sticky */}
        <TableCell
          sx={{
            py: 0.75,
            pl: depth > 0 ? `${8 + depth * 18}px` : 2,
            pr: 1,
            width: '50%',
            minWidth: 200,
            position: 'sticky',
            left: 0,
            bgcolor: stickyBg,
            zIndex: 1,
            borderRight: '1px solid',
            borderColor: 'divider',
            borderLeft: isChanged ? `3px solid ${amethyst[400]}` : '3px solid transparent',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.5}>
            {/* Chevron / spacer */}
            {node.type === 'folder' ? (
              <Box
                onClick={() => hasChildren && setExpanded((v) => !v)}
                sx={{
                  width: 18,
                  height: 18,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  cursor: hasChildren ? 'pointer' : 'default',
                  color: 'text.disabled',
                  fontSize: 10,
                  transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                  transition: 'transform 150ms ease-out',
                  visibility: hasChildren ? 'visible' : 'hidden',
                }}
              >
                <FontAwesomeIcon icon={faChevronRight} />
              </Box>
            ) : (
              <Box sx={{ width: 18, flexShrink: 0 }} />
            )}

            {/* Icon */}
            <Box
              sx={{
                width: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {node.hasException ? (
                <FontAwesomeIcon
                  icon={faTriangleExclamation}
                  style={{ fontSize: 12, color: ruby[700] }}
                />
              ) : isDoc ? (
                <FontAwesomeIcon icon={faFile} style={{ fontSize: 12, color: moondust[400] }} />
              ) : (
                <FontAwesomeIcon icon={faFolder} style={{ fontSize: 12, color: moondust[500] }} />
              )}
            </Box>

            <Typography
              sx={{
                fontSize: isDoc ? 12 : 13,
                color: isDoc ? 'text.secondary' : 'text.primary',
                flex: 1,
                minWidth: 0,
              }}
              noWrap
            >
              {node.label}
            </Typography>
          </Stack>
        </TableCell>

        {/* Current access */}
        <TableCell
          align="center"
          sx={{ py: 0.75, px: 1.5, bgcolor: rowBg, opacity: isChanged ? 0.55 : 1 }}
        >
          <AccessBadge level={currentLevel} />
        </TableCell>

        {/* Draft access */}
        <TableCell
          align="center"
          sx={{
            py: 0.75,
            px: 1.5,
            bgcolor: isChanged ? amethyst[50] : 'transparent',
          }}
        >
          <AccessBadge level={draftLevel} />
        </TableCell>
      </TableRow>

      {/* Children */}
      {expanded &&
        node.children?.map((child) => (
          <CompareRow
            key={child.id}
            node={child}
            partyId={partyId}
            depth={depth + 1}
            diffsById={diffsById}
          />
        ))}
    </>
  );
}

// ─── Main view ────────────────────────────────────────────────────────────────

export function DraftView({ onBack }: DraftViewProps) {
  const externalParties = PARTIES.filter((p) => p.side === 'external');
  const [selectedPartyId, setSelectedPartyId] = useState(externalParties[0].id);

  const selectedParty = externalParties.find((p) => p.id === selectedPartyId)!;
  const selectedIndex = externalParties.findIndex((p) => p.id === selectedPartyId);

  const partyDiffs = V2_DIFFS.filter((d) => d.partyId === selectedPartyId);
  const diffsById: Record<string, DiffEntry> = Object.fromEntries(
    partyDiffs.map((d) => [d.folderId, d])
  );

  const canPrev = selectedIndex > 0;
  const canNext = selectedIndex < externalParties.length - 1;

  const handlePrev = () => { if (canPrev) setSelectedPartyId(externalParties[selectedIndex - 1].id); };
  const handleNext = () => { if (canNext) setSelectedPartyId(externalParties[selectedIndex + 1].id); };

  const totalChanges = V2_DIFFS.length;
  const partiesWithChanges = externalParties.filter((p) =>
    V2_DIFFS.some((d) => d.partyId === p.id)
  ).length;

  return (
    <Box>
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 2.5 }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            size="small"
            variant="text"
            startIcon={<FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: 12 }} />}
            onClick={onBack}
            sx={{ textTransform: 'none', fontSize: 13, color: 'text.secondary', pl: 0 }}
          >
            Access
          </Button>
          <Typography sx={{ fontSize: 13, color: 'text.disabled' }}>/</Typography>
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary' }}>
            Draft
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            size="small"
            variant="outlined"
            startIcon={<FontAwesomeIcon icon={faRotateLeft} style={{ fontSize: 11 }} />}
            onClick={() => {}}
            sx={{
              textTransform: 'none',
              fontSize: 12,
              color: 'text.secondary',
              borderColor: 'divider',
            }}
          >
            Request revision
          </Button>
          <Button
            size="small"
            variant="contained"
            startIcon={<FontAwesomeIcon icon={faCheck} style={{ fontSize: 11 }} />}
            onClick={() => {}}
            sx={{ textTransform: 'none', fontSize: 12 }}
          >
            Accept all {totalChanges} changes
          </Button>
        </Stack>
      </Stack>

      {/* Attribution + summary */}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2.5 }}>
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Submitted by</Typography>
        <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.primary' }}>
          {DRAFT_AUTHOR}
        </Typography>
        <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>·</Typography>
        <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>{DRAFT_DATE}</Typography>
        <Box sx={{ flex: 1 }} />
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
          {totalChanges} changes across {partiesWithChanges}{' '}
          {partiesWithChanges === 1 ? 'party' : 'parties'}
        </Typography>
      </Stack>

      {/* Party navigator */}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2.5 }}>
        {/* Prev */}
        <Box
          component="button"
          onClick={handlePrev}
          disabled={!canPrev}
          sx={{
            width: 28,
            height: 28,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            background: 'none',
            cursor: canPrev ? 'pointer' : 'default',
            opacity: canPrev ? 1 : 0.3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            color: 'text.secondary',
            flexShrink: 0,
            '&:hover': { bgcolor: canPrev ? 'action.hover' : 'transparent' },
          }}
        >
          <FontAwesomeIcon icon={faChevronRight} style={{ transform: 'rotate(180deg)' }} />
        </Box>

        {/* Party cards — equal width */}
        {externalParties.map((party) => {
          const count = V2_DIFFS.filter((d) => d.partyId === party.id).length;
          const isSelected = party.id === selectedPartyId;
          return (
            <Box
              key={party.id}
              onClick={() => setSelectedPartyId(party.id)}
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.5,
                py: 0.75,
                border: '1px solid',
                borderRadius: 1.5,
                cursor: 'pointer',
                borderColor: isSelected ? amethyst[400] : 'divider',
                bgcolor: isSelected ? amethyst[50] : 'background.paper',
                transition: 'border-color 150ms ease-out, background-color 150ms ease-out',
                '&:hover': {
                  borderColor: isSelected ? amethyst[400] : moondust[300],
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: 12,
                  fontWeight: isSelected ? 500 : 400,
                  color: isSelected ? 'text.primary' : 'text.secondary',
                }}
              >
                {party.label}
              </Typography>
              {count > 0 && (
                <Box
                  sx={{
                    px: 0.75,
                    py: 0.125,
                    borderRadius: '20px',
                    bgcolor: isSelected ? amethyst[200] : amethyst[100],
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: amethyst[700],
                      lineHeight: '14px',
                    }}
                  >
                    {count}
                  </Typography>
                </Box>
              )}
            </Box>
          );
        })}

        {/* Next */}
        <Box
          component="button"
          onClick={handleNext}
          disabled={!canNext}
          sx={{
            width: 28,
            height: 28,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            background: 'none',
            cursor: canNext ? 'pointer' : 'default',
            opacity: canNext ? 1 : 0.3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            color: 'text.secondary',
            flexShrink: 0,
            '&:hover': { bgcolor: canNext ? 'action.hover' : 'transparent' },
          }}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </Box>

      </Stack>

      {/* Side-by-side comparison table */}
      <TableContainer
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          overflow: 'auto',
          maxHeight: 520,
        }}
      >
        <Table stickyHeader size="small" sx={{ minWidth: 460 }}>
          <TableHead>
            <TableRow>
              {/* Folder column */}
              <TableCell
                sx={{
                  position: 'sticky',
                  left: 0,
                  zIndex: 3,
                  borderRight: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.default',
                  py: 1,
                  width: '50%',
                  minWidth: 200,
                  borderLeft: '3px solid transparent',
                }}
              >
                <Box>
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: 'text.primary',
                        lineHeight: '16px',
                      }}
                    >
                      {selectedParty.label}
                    </Typography>
                    {partyDiffs.length > 0 ? (
                      <Typography
                        sx={{ fontSize: 10, color: amethyst[600], lineHeight: '14px' }}
                      >
                        {partyDiffs.length} change
                        {partyDiffs.length !== 1 ? 's' : ''} in this draft
                      </Typography>
                    ) : (
                      <Typography
                        sx={{ fontSize: 10, color: 'text.disabled', lineHeight: '14px' }}
                      >
                        No changes
                      </Typography>
                    )}
                  </Box>
              </TableCell>

              {/* Current header */}
              <TableCell
                align="center"
                sx={{ bgcolor: 'background.default', py: 1, minWidth: 160, width: '25%' }}
              >
                <Typography
                  sx={{ fontSize: 11, fontWeight: 500, color: 'text.secondary', lineHeight: '14px' }}
                >
                  Current
                </Typography>
              </TableCell>

              {/* Draft header */}
              <TableCell
                align="center"
                sx={{ bgcolor: amethyst[50], py: 1, minWidth: 160, width: '25%' }}
              >
                <Stack spacing={0.25} alignItems="center">
                  <Typography
                    sx={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: amethyst[700],
                      lineHeight: '14px',
                    }}
                  >
                    Draft
                  </Typography>
                  <Typography
                    sx={{ fontSize: 10, color: amethyst[500], lineHeight: '12px' }}
                  >
                    {DRAFT_AUTHOR} · {DRAFT_DATE}
                  </Typography>
                </Stack>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {FOLDER_TREE.map((folder) => (
              <CompareRow
                key={folder.id}
                node={folder}
                partyId={selectedPartyId}
                depth={0}
                diffsById={diffsById}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Per-party change notes */}
      {partyDiffs.length > 0 && (
        <Box
          sx={{
            mt: 2,
            px: 2,
            py: 1.5,
            border: '1px solid',
            borderColor: amethyst[200],
            borderRadius: 1.5,
            bgcolor: amethyst[50],
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: amethyst[700], mb: 1 }}>
            Notes from {DRAFT_AUTHOR}
          </Typography>
          <Stack spacing={0.75}>
            {partyDiffs.map((d, i) => (
              <Stack key={i} direction="row" spacing={1} alignItems="flex-start">
                <Box
                  sx={{
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    bgcolor: amethyst[400],
                    mt: '6px',
                    flexShrink: 0,
                  }}
                />
                <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: '18px' }}>
                  {d.note}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
}
