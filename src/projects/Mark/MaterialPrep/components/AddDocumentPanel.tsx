/**
 * AddDocumentPanel — side panel for adding a brand-new material.
 *
 * Replaces the prior modal-based UploadDialog. Only used to add new
 * documents (or variants); uploading a new version of an existing doc is
 * done from the per-row drawer footer instead.
 *
 * Layout follows the Task Manager prototype's "Add a new task" panel:
 *  • right-anchored Drawer, 480 wide
 *  • header with live title (defaults to "Add document")
 *  • FieldRow stack for inputs
 *  • Cancel + Save footer
 *
 * Q&A-style behaviour: clicking the file card after one is selected
 * expands the panel to the left (to 960px) and shows a mocked file
 * viewer on the new left half.
 */
import {
  faArrowLeft,
  faCircleCheck,
  faCircleInfo,
  faCloudArrowUp,
  faFile,
  faFilePdf,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { DocumentViewer } from './DocDetailDrawer';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import {
  ALL_BUYERS,
  type BuyerTag,
  type Document,
  type DocType,
} from '../data';

const PANEL_NORMAL = 480;
const PANEL_EXPANDED = 960;

export interface NewDocumentPayload {
  name: string;
  filename: string;
  type: DocType;          // user must positively choose a type
  tag: BuyerTag;
  tagDetail?: string;
  scopedBuyerIds?: string[];
}

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: NewDocumentPayload) => void;
}

const DOC_TYPES: DocType[] = ['Teaser', 'CIM', 'Process Letter', 'NDA', 'Mgmt. presentation docs'];

export default function AddDocumentPanel({ open, onClose, onCreate }: Props) {
  // Form state — type starts unset so the user has to positively choose.
  const [filename, setFilename] = useState<string | null>(null);
  const [docName, setDocName] = useState('');
  const [type, setType] = useState<DocType | ''>('');
  const [tag, setTag] = useState<BuyerTag>('Generic');
  const [buyerType, setBuyerType] = useState<'Financial' | 'Strategic'>('Financial');
  const [buyers, setBuyers] = useState<typeof ALL_BUYERS>([]);

  // Viewer mode (expand to left for file preview)
  const [viewerOpen, setViewerOpen] = useState(false);
  const [zoom, setZoom] = useState(100);

  // Reset whenever the panel opens.
  useEffect(() => {
    if (open) {
      setFilename(null);
      setDocName('');
      setType('');
      setTag('Generic');
      setBuyerType('Financial');
      setBuyers([]);
      setViewerOpen(false);
      setZoom(100);
    }
  }, [open]);

  function pickMockFile() {
    const next = `Project_Atlas_New_Material_v1.pdf`;
    setFilename(next);
    if (!docName.trim()) {
      setDocName('Project Atlas New Material');
    }
  }

  const headerTitle = docName.trim().length > 0 ? docName : 'Add document';

  const canSave = !!filename
    && docName.trim().length > 0
    && type !== ''
    && (
      tag === 'Generic' ||
      tag === 'Type-specific' ||
      (tag === 'Buyer-specific' && buyers.length > 0)
    );

  function save() {
    if (!filename || type === '') return;
    let tagDetail: string | undefined;
    let scopedBuyerIds: string[] | undefined;
    if (tag === 'Type-specific') {
      tagDetail = `${buyerType} buyers`;
      scopedBuyerIds = ALL_BUYERS.filter((b) => b.type === buyerType).map((b) => b.id);
    } else if (tag === 'Buyer-specific') {
      tagDetail = buyers.length === 1 ? buyers[0].name : `${buyers.length} buyers`;
      scopedBuyerIds = buyers.map((b) => b.id);
    }
    onCreate({
      name: docName.trim(),
      filename,
      type,
      tag,
      tagDetail,
      scopedBuyerIds,
    });
  }

  const width = viewerOpen ? PANEL_EXPANDED : PANEL_NORMAL;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width,
          bgcolor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 220ms ease-out',
        },
      }}
    >
      {/* HEADER */}
      <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
        <Typography
          variant="h6"
          sx={{
            flex: 1,
            minWidth: 0,
            fontWeight: 500,
            fontSize: 16,
            lineHeight: 1.4,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: 'text.primary',
          }}
        >
          {headerTitle}
        </Typography>
        <IconButton size="small" onClick={onClose}>
          <FontAwesomeIcon icon={faXmark} fontSize={16} />
        </IconButton>
      </Box>

      {/* BODY */}
      <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', minHeight: 0 }}>
        {/* Viewer half — only when expanded. Mirrors the Q&A thread doc
            viewer (toolbar + mock page). */}
        {viewerOpen && filename && (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, borderRight: 1, borderColor: 'divider' }}>
            <DocumentViewer
              filename={filename}
              zoom={zoom}
              onZoomChange={setZoom}
              title={docName.trim() || 'New document'}
              subtitle="Preview — file content is mocked in this prototype"
            />
          </Box>
        )}

        {/* Form half */}
        <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2.5, minWidth: 0 }}>
          <Stack spacing={2.5}>
            {/* File picker */}
            <FieldRow label="File">
              {filename ? (
                <Box
                  onClick={() => setViewerOpen(true)}
                  sx={{
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                    p: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    cursor: 'pointer',
                    transition: 'background-color 150ms ease-out',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 22 }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {filename}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Click to preview · 3.4 MB
                    </Typography>
                  </Box>
                  <FontAwesomeIcon icon={faCircleCheck} style={{ color: 'var(--mui-palette-success-main, currentColor)', fontSize: 16 }} />
                </Box>
              ) : (
                <Box
                  onClick={pickMockFile}
                  sx={{
                    border: 2,
                    borderStyle: 'dashed',
                    borderColor: 'divider',
                    borderRadius: 1,
                    p: 3,
                    textAlign: 'center',
                    bgcolor: 'background.defaultAlt',
                    cursor: 'pointer',
                    transition: 'all 150ms ease-out',
                    '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                  }}
                >
                  <Box sx={{ color: 'text.secondary', mb: 1 }}>
                    <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 28 }} />
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>Drag a file here</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    or click to browse
                  </Typography>
                </Box>
              )}
            </FieldRow>

            <FieldRow label="Document name">
              <TextField
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                placeholder={filename ? 'Defaults to filename' : 'Pick a file first'}
                size="small"
                fullWidth
              />
            </FieldRow>

            <FieldRow label="Type">
              <Select
                value={type}
                onChange={(e) => setType(e.target.value as DocType)}
                size="small"
                fullWidth
                displayEmpty
                renderValue={(v) =>
                  v === '' ? (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>Select a type</Typography>
                  ) : (
                    <Typography variant="body2">{v}</Typography>
                  )
                }
              >
                {DOC_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </Select>
            </FieldRow>

            <FieldRow label="Scope">
              <Stack spacing={1.5}>
                <Select
                  value={tag}
                  onChange={(e) => setTag(e.target.value as BuyerTag)}
                  size="small"
                  fullWidth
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
                  >
                    <MenuItem value="Financial">Financial buyers</MenuItem>
                    <MenuItem value="Strategic">Strategic buyers</MenuItem>
                  </Select>
                )}

                {tag === 'Buyer-specific' && (
                  <Autocomplete
                    multiple
                    options={ALL_BUYERS}
                    value={buyers}
                    onChange={(_, v) => setBuyers(v)}
                    getOptionLabel={(o) => o.name}
                    size="small"
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder={buyers.length === 0 ? 'Select one or more buyers' : ''}
                      />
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
            </FieldRow>
          </Stack>
        </Box>
      </Box>

      {/* Info panel — anchored at the bottom of the form, above the footer */}
      <Box sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider', flexShrink: 0, bgcolor: 'background.alertInfo' }}>
        <Stack direction="row" spacing={1.25} alignItems="flex-start">
          <Box sx={{ color: 'info.main', mt: '2px', display: 'flex', flexShrink: 0 }}>
            <FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 14 }} />
          </Box>
          <Box>
            <Typography variant="caption" sx={{ display: 'block', fontWeight: 600, color: 'text.primary', mb: 0.75 }}>
              How documents reach buyers
            </Typography>
            <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', mb: 0.75 }}>
              A buyer sees a document once they reach the stage where that document type becomes available.
            </Typography>
            <Stack spacing={0.4} sx={{ mb: 0.75 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                • <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>All buyers</Box> — every buyer
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                • <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>Type-specific</Box> — only Financial or only Strategic buyers
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                • <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>Buyer-specific</Box> — only the named buyer
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
              Most-specific scope wins. If a buyer has a buyer-specific version, they see that; everyone else falls through to the generic.
            </Typography>
          </Box>
        </Stack>
      </Box>

      {/* FOOTER */}
      <Box sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider', flexShrink: 0 }}>
        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button variant="text" color="inherit" onClick={onClose} sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={save} disabled={!canSave} sx={{ textTransform: 'none' }}>
            Add document
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
}

// ── FieldRow — clones Joe's TaskManager FieldRow ───────────────────────
function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="body2" sx={{ display: 'block', mb: 0.75, color: 'text.secondary', fontWeight: 400 }}>
        {label}
      </Typography>
      {children}
    </Box>
  );
}
