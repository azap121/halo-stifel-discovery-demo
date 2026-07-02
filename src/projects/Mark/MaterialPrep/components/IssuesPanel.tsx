/**
 * IssuesPanel — right-hand drawer listing materials issues that need
 * attention. Up to five issue types may surface:
 *
 *   1. Untyped buyers (when type-specific materials exist)
 *   2. Teasers not applicable for some active buyers
 *   3. CIMs not applicable for some active buyers
 *   4. NDAs not applicable for some active buyers
 *   5. Process letters not applicable for some active buyers
 *
 * Each issue renders as an accordion. Compressed view shows the
 * headline, a single-line description, and the affected-buyer count
 * chip. Expanding reveals the full list of affected buyers.
 */
import {
  faChevronDown,
  faChevronRight,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { ALL_BUYERS, labelForDocType, type Issue } from '../data';

interface Props {
  open: boolean;
  issues: Issue[];
  onClose: () => void;
  /** Open the Add-document side panel pre-filtered for a doc type. */
  onAddDocumentForType?: (docType: string) => void;
}

/** One-liner summary used on the collapsed card. Always starts with a
 *  capital letter, even when the doc-type name (e.g. "teaser") would
 *  otherwise be lowercased. */
function shortLine(issue: Issue): string {
  if (issue.kind === 'untyped-buyers') {
    return 'Buyers without a type fall through type-scoped documents.';
  }
  if (issue.docType) {
    const t = labelForDocType(issue.docType);
    const cap = t.charAt(0).toUpperCase() + t.slice(1);
    return `${cap} documents don't cover every active buyer.`;
  }
  return issue.detail;
}

export default function IssuesPanel({ open, issues, onClose, onAddDocumentForType }: Props) {
  const total = issues.length;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: 460, bgcolor: 'background.paper', display: 'flex', flexDirection: 'column' } }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ p: 2.5, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
      >
        <Box>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box sx={{ color: 'warning.main', display: 'flex' }}>
              <FontAwesomeIcon icon={faTriangleExclamation} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Requires attention
            </Typography>
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
            {total === 0
              ? 'Everything looks aligned.'
              : `${total} issue${total === 1 ? '' : 's'} with how documents are scoped against your buyer universe.`}
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}>
          <FontAwesomeIcon icon={faXmark} />
        </IconButton>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        {issues.length === 0 ? (
          <Box sx={{ textAlign: 'center', color: 'text.secondary', mt: 4, px: 4 }}>
            <Typography variant="body2">
              All active buyers are typed and every document type covers them.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={1.5}>
            {issues.map((issue) => (
              <IssueAccordion
                key={issue.id}
                issue={issue}
                onAddDocumentForType={onAddDocumentForType}
              />
            ))}
          </Stack>
        )}
      </Box>
    </Drawer>
  );
}

function IssueAccordion({
  issue,
  onAddDocumentForType,
}: {
  issue: Issue;
  onAddDocumentForType?: (docType: string) => void;
}) {
  const buyers = issue.buyerIds
    .map((id) => ALL_BUYERS.find((b) => b.id === id))
    .filter(Boolean) as typeof ALL_BUYERS;

  return (
    <Accordion
      disableGutters
      square={false}
      elevation={0}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderLeft: 3,
        borderLeftColor: 'warning.main',
        borderRadius: 1,
        bgcolor: 'background.paper',
        '&:before': { display: 'none' },
        // MUI's default expanded-state rule blanket-resets margins, which
        // collapses the Stack spacing between cards. Don't fight the parent
        // Stack — let its sibling margins flow through.
      }}
    >
      <AccordionSummary
        expandIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 12 }} />}
        sx={{
          px: 1.75,
          py: 1,
          '& .MuiAccordionSummary-content': { my: 0.5 },
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0, pr: 1.5 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.3, minWidth: 0 }}>
              {issue.title}
            </Typography>
            <Chip
              size="small"
              variant="outlined"
              color="warning"
              label={`${buyers.length} buyer${buyers.length === 1 ? '' : 's'}`}
              sx={{ height: 22, fontSize: 12, flexShrink: 0 }}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.35 }}>
            {shortLine(issue)}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 1.75, pt: 0, pb: 1.75 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {issue.detail}
        </Typography>
        <Box
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            bgcolor: 'background.defaultAlt',
            maxHeight: 240,
            overflowY: 'auto',
          }}
        >
          <Stack divider={<Divider />}>
            {buyers.map((b) => (
              <Stack key={b.id} direction="row" alignItems="center" spacing={1} sx={{ px: 1.5, py: 0.75 }}>
                <Typography variant="body2" sx={{ flex: 1, fontWeight: 500 }}>{b.name}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {b.type === 'Unassigned' ? 'No type' : b.type}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
        <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
          {issue.kind === 'untyped-buyers' && (
            <Button
              size="small"
              variant="outlined"
              endIcon={<FontAwesomeIcon icon={faChevronRight} />}
              sx={{ textTransform: 'none' }}
            >
              Assign types in buyer tracker
            </Button>
          )}
          {issue.kind === 'type-coverage-gap' && issue.docType && (
            <Button
              size="small"
              variant="outlined"
              endIcon={<FontAwesomeIcon icon={faChevronRight} />}
              onClick={() => onAddDocumentForType?.(issue.docType!)}
              sx={{ textTransform: 'none' }}
            >
              Add {labelForDocType(issue.docType)} for these buyers
            </Button>
          )}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
