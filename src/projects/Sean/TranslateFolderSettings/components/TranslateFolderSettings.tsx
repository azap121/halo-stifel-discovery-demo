import {
  faChevronDown,
  faChevronRight,
  faChevronUp,
  faEllipsisVertical,
  faFileExcel,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFolder,
  faFolderOpen,
  faGlobe,
  faLanguage,
  faPlus,
  faStar,
  faUpload,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  FormGroup,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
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

// ── Constants ─────────────────────────────────────────────────────────────────

type FileType = 'pdf' | 'xlsx' | 'docx' | 'pptx';
type TranslationStatus = 'none' | 'in-progress' | 'complete';

const BROWSER_LANGUAGE = 'English';   // simulated navigator.language
const PROJECT_LANGUAGE = 'German';    // project-level configured language

const AVAILABLE_LANGUAGES = [
  'Arabic', 'Chinese (Simplified)', 'Chinese (Traditional)', 'Dutch',
  'French', 'German', 'Italian', 'Japanese', 'Korean',
  'Portuguese', 'Russian', 'Spanish', 'Swedish',
];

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

// ── Types ─────────────────────────────────────────────────────────────────────

interface DocItem {
  id: string;
  index: number;
  name: string;
  type: FileType;
  status: 'Published' | 'Not Published';
  translationStatus: TranslationStatus;
  translatedTo: string[];
  translatedFrom: string | null; // source language of last translation
  date: string;
}

interface FolderData {
  id: string;
  index: number;
  name: string;
  autoTranslate: boolean;
  autoTranslateLanguages: string[];
  items: DocItem[];
}

// ── Initial data ──────────────────────────────────────────────────────────────

const INITIAL_FOLDERS: FolderData[] = [
  {
    id: 'room1',
    index: 1,
    name: 'Room 1',
    autoTranslate: true,
    autoTranslateLanguages: ['French', 'German'],
    items: [
      {
        id: 'r1f1', index: 2, name: 'CIM 2024 Final.pdf', type: 'pdf',
        status: 'Published', translationStatus: 'complete',
        translatedTo: ['French', 'German'], translatedFrom: 'English',
        date: '5/3/2026 09:12',
      },
      {
        id: 'r1f2', index: 3, name: 'Management Accounts Q1.xlsx', type: 'xlsx',
        status: 'Published', translationStatus: 'in-progress',
        translatedTo: ['French'], translatedFrom: 'English',
        date: '4/28/2026 14:30',
      },
      {
        id: 'r1f3', index: 4, name: 'NDA – Executed.pdf', type: 'pdf',
        status: 'Not Published', translationStatus: 'none',
        translatedTo: [], translatedFrom: null,
        date: '5/4/2026 11:22',
      },
    ],
  },
  {
    id: 'room2',
    index: 5,
    name: 'Room 2',
    autoTranslate: false,
    autoTranslateLanguages: [],
    items: [
      {
        id: 'r2f1', index: 6, name: 'Share Purchase Agreement v3.pdf', type: 'pdf',
        status: 'Not Published', translationStatus: 'none',
        translatedTo: [], translatedFrom: null,
        date: '2/20/2026 11:20',
      },
      {
        id: 'r2f2', index: 7, name: 'Board Deck April 2026.pptx', type: 'pptx',
        status: 'Not Published', translationStatus: 'none',
        translatedTo: [], translatedFrom: null,
        date: '2/20/2026 11:22',
      },
    ],
  },
  {
    id: 'legal',
    index: 8,
    name: 'Legal Documents',
    autoTranslate: false,
    autoTranslateLanguages: [],
    items: [
      {
        id: 'r3f1', index: 9, name: 'IP Assignment Agreement.docx', type: 'docx',
        status: 'Not Published', translationStatus: 'none',
        translatedTo: [], translatedFrom: null,
        date: '3/31/2026 10:58',
      },
    ],
  },
];

// ── Suggestion logic ──────────────────────────────────────────────────────────

interface Suggestion {
  lang: string;
  label: string;
}

function getSuggestions(translatedFrom: string | null, sessionLang: string | null): Suggestion[] {
  const seen = new Set<string>();
  const result: Suggestion[] = [];

  const add = (lang: string | null, label: string) => {
    if (lang && !seen.has(lang)) {
      seen.add(lang);
      result.push({ lang, label });
    }
  };

  // Previously translated from (doc-level) takes highest priority
  add(translatedFrom ?? sessionLang, 'Previously used');
  add(BROWSER_LANGUAGE, 'Your browser language');
  add(PROJECT_LANGUAGE, 'Project language');

  return result;
}

// ── Translate document dialog ─────────────────────────────────────────────────

interface TranslateDialogProps {
  doc: DocItem;
  folder: FolderData;
  sessionLang: string | null;
  onClose: () => void;
  onTranslate: (docId: string, lang: string, enableAutoTranslate: boolean) => void;
}

function TranslateDocumentDialog({ doc, folder, sessionLang, onClose, onTranslate }: TranslateDialogProps) {
  const suggestions = getSuggestions(doc.translatedFrom, sessionLang);
  const [selected, setSelected] = useState<string | null>(suggestions[0]?.lang ?? null);
  const [showMore, setShowMore] = useState(false);
  const [autoTranslate, setAutoTranslate] = useState(folder.autoTranslate);

  const handleTranslate = () => {
    if (!selected) return;
    onTranslate(doc.id, selected, autoTranslate);
    onClose();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h6" fontWeight={600} lineHeight={1.2}>
              Translate document
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              sx={{ mt: 0.25, maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {doc.name}
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose} sx={{ mt: -0.5 }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2, pb: 1 }}>
        <Stack spacing={2.5}>

          {/* Info banner */}
          <Alert
            severity="info"
            icon={false}
            sx={{
              bgcolor: tanzanite[50],
              color: tanzanite[800],
              border: `1px solid ${tanzanite[200]}`,
              '& .MuiAlert-message': { p: 0 },
              py: 1,
              px: 1.5,
            }}
          >
            <Typography variant="caption" lineHeight={1.5}>
              <strong>The index will not change.</strong> Only you can see the translation.
            </Typography>
          </Alert>

          {/* Suggested languages */}
          <Box>
            {doc.translatedFrom && (
              <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>
                  Translated
                </Typography>
                <Chip
                  label={doc.translatedFrom}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: 12,
                    bgcolor: moondust[100],
                    color: moondust[700],
                    border: `1px solid ${moondust[300]}`,
                  }}
                />
              </Stack>
            )}

            <RadioGroup
              value={selected ?? ''}
              onChange={e => setSelected(e.target.value)}
            >
              {suggestions.map(s => (
                <FormControlLabel
                  key={s.lang}
                  value={s.lang}
                  control={<Radio size="small" />}
                  label={
                    <Box>
                      <Typography variant="body2">{s.lang}</Typography>
                      <Typography variant="caption" color="text.secondary">{s.label}</Typography>
                    </Box>
                  }
                  sx={{
                    mx: 0,
                    px: 0.5,
                    py: 0.5,
                    borderRadius: 1,
                    '&:hover': { bgcolor: moondust[50] },
                  }}
                />
              ))}
            </RadioGroup>

            {/* More languages */}
            <Box
              onClick={() => setShowMore(v => !v)}
              sx={{
                mt: 0.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                py: 1,
                cursor: 'pointer',
                borderBottom: `1px solid ${moondust[200]}`,
                color: showMore ? tanzanite[700] : 'text.secondary',
                '&:hover': { color: tanzanite[700] },
              }}
            >
              <Typography variant="body2">More languages</Typography>
              <FontAwesomeIcon icon={showMore ? faChevronUp : faChevronDown} style={{ fontSize: 11 }} />
            </Box>

            <Collapse in={showMore}>
              <RadioGroup value={selected ?? ''} onChange={e => { setSelected(e.target.value); setShowMore(false); }}>
                <Box sx={{ maxHeight: 180, overflowY: 'auto' }}>
                  {AVAILABLE_LANGUAGES.filter(l => !suggestions.find(s => s.lang === l)).map(lang => (
                    <FormControlLabel
                      key={lang}
                      value={lang}
                      control={<Radio size="small" />}
                      label={<Typography variant="body2">{lang}</Typography>}
                      sx={{
                        display: 'flex',
                        mx: 0,
                        px: 0.5,
                        py: 0.25,
                        borderRadius: 1,
                        '&:hover': { bgcolor: moondust[50] },
                      }}
                    />
                  ))}
                </Box>
              </RadioGroup>
            </Collapse>
          </Box>

          <Divider />

          {/* Auto-translate toggle */}
          <Box
            sx={{
              px: 1.5,
              py: 1.25,
              borderRadius: 1,
              border: `1px solid ${autoTranslate ? tanzanite[200] : moondust[200]}`,
              bgcolor: autoTranslate ? tanzanite[50] : moondust[50],
              transition: 'all 0.2s ease',
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box pr={1}>
                <Stack direction="row" alignItems="center" spacing={0.75} mb={0.25}>
                  <FontAwesomeIcon
                    icon={faGlobe}
                    style={{ fontSize: 12, color: autoTranslate ? tanzanite[600] : moondust[500] }}
                  />
                  <Typography variant="body2" fontWeight={600}>
                    Auto-translate new documents in {folder.name}
                  </Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary" display="block">
                  Any document added to this folder will be translated automatically.
                </Typography>
              </Box>
              <Switch
                checked={autoTranslate}
                onChange={(_, v) => setAutoTranslate(v)}
                sx={{ flexShrink: 0 }}
              />
            </Stack>
          </Box>

          {/* Disclaimer */}
          <Typography variant="caption" color="text.secondary" display="block">
            Translations are for information only and do not replace professional advice.
            Accuracy isn't guaranteed; refer to the original for questions.
          </Typography>
        </Stack>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 2.5, py: 1.75 }}>
        <Button variant="outlined" color="inherit" size="small" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          size="small"
          disabled={!selected}
          onClick={handleTranslate}
        >
          Translate
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Folder translate dialog ────────────────────────────────────────────────────

interface FolderSettingsDialogProps {
  folder: FolderData | null;
  onClose: () => void;
  onSave: (folderId: string, enabled: boolean, languages: string[]) => void;
}

function FolderSettingsDialog({ folder, onClose, onSave }: FolderSettingsDialogProps) {
  if (!folder) return null;

  const suggestions = folder.autoTranslateLanguages.length > 0
    ? folder.autoTranslateLanguages.map(lang => ({ lang, label: '' }))
    : [
        { lang: BROWSER_LANGUAGE, label: '' },
        ...(PROJECT_LANGUAGE !== BROWSER_LANGUAGE ? [{ lang: PROJECT_LANGUAGE, label: '' }] : []),
      ];
  const browseLangs = AVAILABLE_LANGUAGES.filter(l => !suggestions.find(s => s.lang === l));

  const defaultSelected = folder.autoTranslateLanguages.length
    ? new Set(folder.autoTranslateLanguages)
    : new Set(suggestions.map(s => s.lang));

  const [autoTranslate, setAutoTranslate] = useState(folder.autoTranslate);
  const [selected, setSelected] = useState<Set<string>>(defaultSelected);

  const toggle = (lang: string) =>
    setSelected(prev => {
      const next = new Set(prev);
      next.has(lang) ? next.delete(lang) : next.add(lang);
      // Auto-flip toggle off when last language is removed
      if (next.size === 0) setAutoTranslate(false);
      return next;
    });

  const originalLangs = new Set(folder.autoTranslateLanguages);
  const langsChanged =
    selected.size !== originalLangs.size ||
    [...selected].some(l => !originalLangs.has(l));

  const ctaLabel = (() => {
    if (!folder.autoTranslate) {
      return autoTranslate ? 'Turn on auto-translate' : 'Translate';
    }
    // folder had auto-translate on
    if (autoTranslate && langsChanged && selected.size > 0) return 'Update auto-translate';
    return 'Turn off auto-translate';
  })();

  // Disabled only when: returning to auto-on folder with zero changes
  const isDisabled = folder.autoTranslate
    ? (autoTranslate && !langsChanged)
    : selected.size === 0;

  const handleAction = () => {
    onSave(folder.id, autoTranslate, [...selected]);
    onClose();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h6" fontWeight={600} lineHeight={1.2}>
              Translate folder: {folder.name}
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose} sx={{ mt: -0.5 }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2, pb: 1 }}>
        <Stack spacing={2}>

          {/* Auto-translate toggle — at top */}
          <Box
            sx={{
              px: 1.5,
              py: 1.25,
              borderRadius: 1,
              border: `1px solid ${autoTranslate ? tanzanite[200] : moondust[200]}`,
              bgcolor: autoTranslate ? tanzanite[50] : moondust[50],
              transition: 'all 0.2s ease',
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box pr={1}>
                <Stack direction="row" alignItems="center" spacing={0.75} mb={0.25}>
                  <FontAwesomeIcon icon={faGlobe} style={{ fontSize: 12, color: autoTranslate ? tanzanite[600] : moondust[500] }} />
                  <Typography variant="body2" fontWeight={600}>
                    Auto-translate new documents
                  </Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary" display="block">
                  Any document added to <strong>{folder.name}</strong> will be translated automatically.
                </Typography>
              </Box>
              <Switch
                checked={autoTranslate}
                onChange={(_, v) => setAutoTranslate(v)}
                sx={{ flexShrink: 0 }}
              />
            </Stack>
          </Box>

          <Divider sx={{ mx: -3 }} />

          {/* Suggested languages */}
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={600}
              sx={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}
              display="block"
              mb={0.5}
            >
              Suggested
            </Typography>
            <FormGroup>
              {suggestions.map(s => (
                <FormControlLabel
                  key={s.lang}
                  control={
                    <Checkbox
                      size="small"
                      checked={selected.has(s.lang)}
                      onChange={() => toggle(s.lang)}
                    />
                  }
                  label={<Typography variant="body2">{s.lang}</Typography>}
                  sx={{ mx: 0, px: 0.5, py: 0.25, borderRadius: 1, '&:hover': { bgcolor: moondust[50] } }}
                />
              ))}
            </FormGroup>
          </Box>

          <Divider sx={{ mx: -3 }} />

          {/* Browse all other languages */}
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={600}
              sx={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}
              display="block"
              mb={0.5}
            >
              More languages
            </Typography>
            <FormGroup>
              <Box sx={{ maxHeight: 180, overflowY: 'auto', mx: -0.5 }}>
                {browseLangs.map(lang => (
                  <FormControlLabel
                    key={lang}
                    control={
                      <Checkbox
                        size="small"
                        checked={selected.has(lang)}
                        onChange={() => toggle(lang)}
                      />
                    }
                    label={<Typography variant="body2">{lang}</Typography>}
                    sx={{ display: 'flex', mx: 0, px: 0.5, py: 0.25, borderRadius: 1, '&:hover': { bgcolor: moondust[50] } }}
                  />
                ))}
              </Box>
            </FormGroup>
          </Box>

          {/* Disclaimer */}
          <Typography variant="caption" color="text.secondary" display="block">
            Translations are for information only and do not replace professional advice.
            Accuracy isn't guaranteed; refer to the original for questions.
          </Typography>
        </Stack>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 2.5, py: 1.75 }}>
        <Button variant="outlined" color="inherit" size="small" onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          size="small"
          disabled={isDisabled || selected.size === 0}
          onClick={handleAction}
        >
          {ctaLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Translation status cell ───────────────────────────────────────────────────

function TranslationCell({
  doc,
  onTranslateClick,
}: {
  doc: DocItem;
  onTranslateClick: (doc: DocItem) => void;
}) {
  if (doc.translationStatus === 'none') {
    return (
      <Box
        onClick={e => { e.stopPropagation(); onTranslateClick(doc); }}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          color: tanzanite[600],
          cursor: 'pointer',
          fontSize: 12,
          fontWeight: 500,
          '&:hover': { textDecoration: 'underline' },
        }}
      >
        <FontAwesomeIcon icon={faLanguage} style={{ fontSize: 12 }} />
        Translate
      </Box>
    );
  }

  return (
    <Stack
      direction="row"
      spacing={0.5}
      flexWrap="wrap"
      useFlexGap
      onClick={e => { e.stopPropagation(); onTranslateClick(doc); }}
      sx={{ cursor: 'pointer' }}
    >
      {doc.translatedTo.map(lang => (
        <Chip
          key={lang}
          label={lang}
          size="small"
          sx={{ height: 18, fontSize: 11, bgcolor: jade[50], color: jade[700], border: `1px solid ${jade[200]}` }}
        />
      ))}
      {doc.translationStatus === 'in-progress' && (
        <Chip
          label="Translating…"
          size="small"
          sx={{ height: 18, fontSize: 11, bgcolor: amber[50], color: amber[700], border: `1px solid ${amber[200]}` }}
        />
      )}
    </Stack>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function TranslateFolderSettings() {
  const [folders, setFolders] = useState<FolderData[]>(INITIAL_FOLDERS);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['room1']));
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuFolderId, setMenuFolderId] = useState<string | null>(null);
  const [settingsFolder, setSettingsFolder] = useState<FolderData | null>(null);
  const [translateDoc, setTranslateDoc] = useState<{ doc: DocItem; folder: FolderData } | null>(null);
  const [sessionLang, setSessionLang] = useState<string | null>(null); // last language used this session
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

  const openMenu = (e: React.MouseEvent<HTMLElement>, folderId: string) => {
    e.stopPropagation();
    setMenuAnchor(e.currentTarget);
    setMenuFolderId(folderId);
  };

  const handleTranslateClick = (doc: DocItem, folder: FolderData) => {
    setTranslateDoc({ doc, folder });
  };

  const handleTranslate = (docId: string, lang: string, enableAutoTranslate: boolean) => {
    setSessionLang(lang);
    setFolders(prev =>
      prev.map(f => ({
        ...f,
        autoTranslate: f.id === translateDoc?.folder.id ? enableAutoTranslate : f.autoTranslate,
        autoTranslateLanguages:
          f.id === translateDoc?.folder.id && enableAutoTranslate
            ? [...new Set([...f.autoTranslateLanguages, lang])]
            : f.id === translateDoc?.folder.id && !enableAutoTranslate
            ? f.autoTranslateLanguages
            : f.autoTranslateLanguages,
        items: f.items.map(d =>
          d.id === docId
            ? {
                ...d,
                translationStatus: 'in-progress' as TranslationStatus,
                translatedTo: [...new Set([...d.translatedTo, lang])],
                translatedFrom: d.translatedFrom ?? BROWSER_LANGUAGE,
              }
            : d,
        ),
      })),
    );
  };

  const saveFolderSettings = (folderId: string, enabled: boolean, languages: string[]) => {
    setFolders(prev =>
      prev.map(f =>
        f.id === folderId ? { ...f, autoTranslate: enabled, autoTranslateLanguages: languages } : f,
      ),
    );
  };

  return (
    <DatasitePrototypeShell productMode="diligence" navItems={navItems}>
      <DatasitePageHeader title="Documents" description="Project Phoenix — Index" />

      <Box sx={{ px: 3, pb: 4 }}>
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{ mb: 2, borderBottom: `1px solid ${moondust[200]}` }}
        >
          <Tab label="Insights" />
          <Tab label="Folders & Shortcuts" />
        </Tabs>

        <Stack direction="row" spacing={1} mb={2}>
          <Button variant="contained" size="small" startIcon={<FontAwesomeIcon icon={faUpload} />}>Upload</Button>
          <Button variant="outlined" size="small" color="inherit">Export</Button>
          <Button variant="outlined" size="small" color="inherit">Bulk Changes</Button>
          <Button variant="outlined" size="small" color="inherit" startIcon={<FontAwesomeIcon icon={faPlus} />}>Add Folder</Button>
        </Stack>

        <Box sx={{ border: `1px solid ${moondust[200]}`, borderRadius: '4px 4px 0 0', overflow: 'hidden' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: moondust[50] }}>
                <TableCell padding="checkbox" width={40}><Checkbox size="small" /></TableCell>
                <TableCell width={32} padding="none" />
                <TableCell width={48} sx={{ fontWeight: 600, fontSize: 12 }}>Index</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Name</TableCell>
                <TableCell width={90} sx={{ fontWeight: 600, fontSize: 12 }}>Type</TableCell>
                <TableCell width={110} sx={{ fontWeight: 600, fontSize: 12 }}>Status</TableCell>
                <TableCell width={220} sx={{ fontWeight: 600, fontSize: 12 }}>Translations</TableCell>
                <TableCell width={140} sx={{ fontWeight: 600, fontSize: 12 }}>Date Available</TableCell>
                <TableCell width={40} padding="none" />
              </TableRow>
            </TableHead>

            <TableBody>
              {folders.map(folder => {
                const isOpen = expanded.has(folder.id);
                return (
                  <Fragment key={folder.id}>
                    {/* Folder row */}
                    <TableRow hover onClick={() => toggleFolder(folder.id)} sx={{ cursor: 'pointer', bgcolor: moondust[50] }}>
                      <TableCell padding="checkbox" onClick={e => e.stopPropagation()}>
                        <Checkbox size="small" />
                      </TableCell>
                      <TableCell padding="none" align="center">
                        <Tooltip title="Favorite">
                          <IconButton size="small" sx={{ color: moondust[400] }} onClick={e => e.stopPropagation()}>
                            <FontAwesomeIcon icon={faStar} style={{ fontSize: 12 }} />
                          </IconButton>
                        </Tooltip>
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
                      <TableCell />
                      <TableCell>
                        {(() => {
                          const translatedCount = folder.items.filter(d => d.translationStatus !== 'none').length;
                          if (folder.autoTranslate) {
                            return (
                              <Tooltip title="Click to manage translation settings">
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  spacing={0.75}
                                  onClick={e => { e.stopPropagation(); setSettingsFolder(folder); }}
                                  sx={{ cursor: 'pointer', width: 'fit-content', '&:hover .auto-chip': { borderColor: tanzanite[400] } }}
                                >
                                  <FontAwesomeIcon icon={faGlobe} style={{ color: tanzanite[600], fontSize: 12 }} />
                                  <Chip
                                    className="auto-chip"
                                    label={`Auto · ${folder.autoTranslateLanguages.join(', ')}`}
                                    size="small"
                                    sx={{ height: 18, fontSize: 11, bgcolor: tanzanite[50], color: tanzanite[700], border: `1px solid ${tanzanite[200]}`, transition: 'border-color 0.15s' }}
                                  />
                                </Stack>
                              </Tooltip>
                            );
                          }
                          if (translatedCount > 0) {
                            return (
                              <Typography variant="body2" color="text.secondary" fontSize={12}>
                                {translatedCount} of {folder.items.length} translated
                              </Typography>
                            );
                          }
                          return (
                            <Box
                              onClick={e => { e.stopPropagation(); setSettingsFolder(folder); }}
                              sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 0.5,
                                color: tanzanite[600],
                                cursor: 'pointer',
                                fontSize: 12,
                                fontWeight: 500,
                                '&:hover': { textDecoration: 'underline' },
                              }}
                            >
                              <FontAwesomeIcon icon={faLanguage} style={{ fontSize: 12 }} />
                              Translate
                            </Box>
                          );
                        })()}
                      </TableCell>
                      <TableCell />
                      <TableCell padding="none" align="center" onClick={e => e.stopPropagation()}>
                        <IconButton size="small" sx={{ color: moondust[500] }} onClick={e => openMenu(e, folder.id)}>
                          <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
                        </IconButton>
                      </TableCell>
                    </TableRow>

                    {/* File rows */}
                    {isOpen && folder.items.map(doc => (
                      <TableRow key={doc.id} hover sx={{ cursor: 'pointer' }}>
                        <TableCell padding="checkbox"><Checkbox size="small" /></TableCell>
                        <TableCell padding="none" align="center">
                          <Tooltip title="Favorite">
                            <IconButton size="small" sx={{ color: moondust[400] }}>
                              <FontAwesomeIcon icon={faStar} style={{ fontSize: 12 }} />
                            </IconButton>
                          </Tooltip>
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
                              height: 18, fontSize: 11,
                              bgcolor: doc.status === 'Published' ? jade[50] : moondust[100],
                              color: doc.status === 'Published' ? jade[700] : moondust[600],
                              border: `1px solid ${doc.status === 'Published' ? jade[200] : moondust[300]}`,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <TranslationCell doc={doc} onTranslateClick={d => handleTranslateClick(d, folder)} />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary" fontSize={12}>{doc.date}</Typography>
                        </TableCell>
                        <TableCell padding="none" />
                      </TableRow>
                    ))}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </Box>

        <Box
          sx={{
            px: 2, py: 1,
            bgcolor: moondust[50],
            border: `1px solid ${moondust[200]}`,
            borderTop: 0,
            borderRadius: '0 0 4px 4px',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Please select at least one item from the grid to see details.
          </Typography>
        </Box>
      </Box>

      {/* Folder ⋯ context menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => { setMenuAnchor(null); setMenuFolderId(null); }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ sx: { minWidth: 200 } }}
      >
        <MenuItem dense><ListItemText primary="Add folder" primaryTypographyProps={{ variant: 'body2' }} /></MenuItem>
        <MenuItem dense><ListItemText primary="Rename" primaryTypographyProps={{ variant: 'body2' }} /></MenuItem>
        <MenuItem dense><ListItemText primary="Move" primaryTypographyProps={{ variant: 'body2' }} /></MenuItem>
        <Divider />
        <MenuItem dense onClick={() => {
          const f = folders.find(f => f.id === menuFolderId) ?? null;
          setSettingsFolder(f);
          setMenuAnchor(null);
          setMenuFolderId(null);
        }}>
          <ListItemIcon sx={{ minWidth: 32 }}>
            <FontAwesomeIcon icon={faLanguage} style={{ fontSize: 13, color: tanzanite[600] }} />
          </ListItemIcon>
          <ListItemText primary="Translation settings" primaryTypographyProps={{ variant: 'body2', color: tanzanite[700] }} />
        </MenuItem>
        <Divider />
        <MenuItem dense><ListItemText primary="Delete" primaryTypographyProps={{ variant: 'body2', color: 'error.main' }} /></MenuItem>
      </Menu>

      {/* Per-document translate dialog */}
      {translateDoc && (
        <TranslateDocumentDialog
          doc={translateDoc.doc}
          folder={translateDoc.folder}
          sessionLang={sessionLang}
          onClose={() => setTranslateDoc(null)}
          onTranslate={handleTranslate}
        />
      )}

      {/* Folder translation settings dialog */}
      {settingsFolder && (
        <FolderSettingsDialog
          folder={settingsFolder}
          onClose={() => setSettingsFolder(null)}
          onSave={saveFolderSettings}
        />
      )}
    </DatasitePrototypeShell>
  );
}
