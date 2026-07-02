import {
  faFile,
  faFileExcel,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFileZipper,
  faFolder,
  faFolderOpen,
  faGripHorizontal,
  faList,
  faMagnifyingGlass,
  faSitemap,
  faSliders,
  faSortAmountDown,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Breadcrumbs,
  Card,
  CardActionArea,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { DatasitePageHeader, DatasitePrototypeShell } from '~/shared';
import { diligenceNavItems } from '~/shared/productNavItems';

// ── Types ─────────────────────────────────────────────────────────────────────

type FileType = 'pdf' | 'excel' | 'word' | 'powerpoint' | 'zip' | 'other';
type ViewMode = 'list' | 'grid' | 'tree';

interface DocFile {
  id: string;
  name: string;
  type: FileType;
  section: string;
  folder: string;
  size: string;
  updatedAt: string;
  updatedBy: string;
  index: string;
}

interface FolderNode {
  id: string;
  name: string;
  count: number;
  children?: FolderNode[];
}

// ── Sample data ───────────────────────────────────────────────────────────────

const DOCS: DocFile[] = [
  { id: '1',  name: 'Project Everest – CIM.pdf',              type: 'pdf',        section: '01. Overview',         folder: '01.01 CIM & Teasers',    size: '4.2 MB', updatedAt: 'Apr 28, 2026', updatedBy: 'M. Lawson',  index: '1.1.1' },
  { id: '2',  name: 'Executive Summary.pdf',                  type: 'pdf',        section: '01. Overview',         folder: '01.01 CIM & Teasers',    size: '1.1 MB', updatedAt: 'Apr 28, 2026', updatedBy: 'M. Lawson',  index: '1.1.2' },
  { id: '3',  name: 'Management Presentation.pptx',           type: 'powerpoint', section: '01. Overview',         folder: '01.02 Management',       size: '8.7 MB', updatedAt: 'Apr 25, 2026', updatedBy: 'R. Torres',  index: '1.2.1' },
  { id: '4',  name: 'Audited Financials FY2023.xlsx',         type: 'excel',      section: '02. Financials',       folder: '02.01 Audited',          size: '2.3 MB', updatedAt: 'Apr 22, 2026', updatedBy: 'A. Chen',    index: '2.1.1' },
  { id: '5',  name: 'Audited Financials FY2022.xlsx',         type: 'excel',      section: '02. Financials',       folder: '02.01 Audited',          size: '2.1 MB', updatedAt: 'Apr 22, 2026', updatedBy: 'A. Chen',    index: '2.1.2' },
  { id: '6',  name: 'Financial Model v3.xlsx',                type: 'excel',      section: '02. Financials',       folder: '02.02 Projections',      size: '5.6 MB', updatedAt: 'Apr 27, 2026', updatedBy: 'A. Chen',    index: '2.2.1' },
  { id: '7',  name: 'Budget vs Actuals 2025.xlsx',            type: 'excel',      section: '02. Financials',       folder: '02.02 Projections',      size: '1.8 MB', updatedAt: 'Apr 20, 2026', updatedBy: 'A. Chen',    index: '2.2.2' },
  { id: '8',  name: 'Organization Chart.pdf',                 type: 'pdf',        section: '03. Organization',     folder: '03.01 Structure',        size: '0.4 MB', updatedAt: 'Apr 18, 2026', updatedBy: 'R. Torres',  index: '3.1.1' },
  { id: '9',  name: 'Key Employee Agreements.docx',           type: 'word',       section: '03. Organization',     folder: '03.02 Employment',       size: '1.2 MB', updatedAt: 'Apr 15, 2026', updatedBy: 'S. Kim',     index: '3.2.1' },
  { id: '10', name: 'IP & Patent Register.xlsx',              type: 'excel',      section: '04. Legal',            folder: '04.01 IP',               size: '0.9 MB', updatedAt: 'Apr 12, 2026', updatedBy: 'S. Kim',     index: '4.1.1' },
  { id: '11', name: 'Material Contracts Summary.docx',        type: 'word',       section: '04. Legal',            folder: '04.02 Contracts',        size: '2.4 MB', updatedAt: 'Apr 10, 2026', updatedBy: 'S. Kim',     index: '4.2.1' },
  { id: '12', name: 'Environmental Compliance Report.pdf',    type: 'pdf',        section: '05. Compliance',       folder: '05.01 Environmental',    size: '3.1 MB', updatedAt: 'Apr 8, 2026',  updatedBy: 'M. Lawson',  index: '5.1.1' },
  { id: '13', name: 'Data Room Index – April 2026.zip',       type: 'zip',        section: '06. Admin',            folder: '06.01 Index',            size: '0.2 MB', updatedAt: 'Apr 29, 2026', updatedBy: 'M. Lawson',  index: '6.1.1' },
];

const FOLDER_TREE: FolderNode[] = [
  {
    id: 'f1', name: '01. Overview', count: 3, children: [
      { id: 'f1a', name: '01.01 CIM & Teasers', count: 2 },
      { id: 'f1b', name: '01.02 Management', count: 1 },
    ],
  },
  {
    id: 'f2', name: '02. Financials', count: 4, children: [
      { id: 'f2a', name: '02.01 Audited', count: 2 },
      { id: 'f2b', name: '02.02 Projections', count: 2 },
    ],
  },
  {
    id: 'f3', name: '03. Organization', count: 2, children: [
      { id: 'f3a', name: '03.01 Structure', count: 1 },
      { id: 'f3b', name: '03.02 Employment', count: 1 },
    ],
  },
  {
    id: 'f4', name: '04. Legal', count: 2, children: [
      { id: 'f4a', name: '04.01 IP', count: 1 },
      { id: 'f4b', name: '04.02 Contracts', count: 1 },
    ],
  },
  {
    id: 'f5', name: '05. Compliance', count: 1, children: [
      { id: 'f5a', name: '05.01 Environmental', count: 1 },
    ],
  },
  {
    id: 'f6', name: '06. Admin', count: 1, children: [
      { id: 'f6a', name: '06.01 Index', count: 1 },
    ],
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function fileIcon(type: FileType) {
  const icons: Record<FileType, typeof faFilePdf> = {
    pdf: faFilePdf,
    excel: faFileExcel,
    word: faFileWord,
    powerpoint: faFilePowerpoint,
    zip: faFileZipper,
    other: faFile,
  };
  return icons[type];
}

const TYPE_COLORS: Record<FileType, string> = {
  pdf:        '#E94160', // ruby-600
  excel:      '#2E7D32', // MUI green
  word:       '#1565C0', // MUI blue
  powerpoint: '#E65100', // MUI deep orange
  zip:        '#6A6A69', // moondust-600
  other:      '#6A6A69',
};

// ── Sub-components ────────────────────────────────────────────────────────────

function ListView({ docs }: { docs: DocFile[] }) {
  return (
    <Table size="small" sx={{ minWidth: 700 }}>
      <TableHead>
        <TableRow sx={{ '& th': { fontWeight: 600, color: 'text.secondary', fontSize: 12, py: 1 } }}>
          <TableCell sx={{ width: 36 }} />
          <TableCell>Name</TableCell>
          <TableCell>Section</TableCell>
          <TableCell>Folder</TableCell>
          <TableCell>Size</TableCell>
          <TableCell>Updated</TableCell>
          <TableCell>By</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {docs.map((doc) => (
          <TableRow
            key={doc.id}
            hover
            sx={{ cursor: 'pointer', '& td': { py: 1.25, fontSize: 13 } }}
          >
            <TableCell sx={{ pr: 0 }}>
              <FontAwesomeIcon
                icon={fileIcon(doc.type)}
                style={{ color: TYPE_COLORS[doc.type], fontSize: 18 }}
              />
            </TableCell>
            <TableCell>
              <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.3 }}>
                {doc.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">{doc.index}</Typography>
            </TableCell>
            <TableCell>
              <Typography variant="body2" color="text.secondary">{doc.section}</Typography>
            </TableCell>
            <TableCell>
              <Typography variant="body2" color="text.secondary">{doc.folder}</Typography>
            </TableCell>
            <TableCell>
              <Typography variant="body2" color="text.secondary">{doc.size}</Typography>
            </TableCell>
            <TableCell>
              <Typography variant="body2" color="text.secondary">{doc.updatedAt}</Typography>
            </TableCell>
            <TableCell>
              <Typography variant="body2" color="text.secondary">{doc.updatedBy}</Typography>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function GridView({ docs }: { docs: DocFile[] }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: 2,
      }}
    >
      {docs.map((doc) => (
        <Card key={doc.id} variant="outlined" sx={{ borderRadius: 1 }}>
          <CardActionArea sx={{ p: 2 }}>
            <Box sx={{ mb: 1.5 }}>
              <FontAwesomeIcon
                icon={fileIcon(doc.type)}
                style={{ color: TYPE_COLORS[doc.type], fontSize: 32 }}
              />
            </Box>
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, lineHeight: 1.4, mb: 0.5, wordBreak: 'break-word' }}
            >
              {doc.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
              {doc.folder}
            </Typography>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="caption" color="text.disabled">{doc.size}</Typography>
              <Typography variant="caption" color="text.disabled">{doc.updatedAt}</Typography>
            </Stack>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  );
}

function TreeNode({ node, level = 0 }: { node: FolderNode; level?: number }) {
  const [open, setOpen] = useState(level === 0);
  const hasChildren = !!node.children?.length;

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        onClick={() => hasChildren && setOpen((o) => !o)}
        sx={{
          px: 2,
          py: 1,
          pl: 2 + level * 3,
          cursor: hasChildren ? 'pointer' : 'default',
          borderRadius: 1,
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <FontAwesomeIcon
          icon={open && hasChildren ? faFolderOpen : faFolder}
          style={{ color: '#FF8818', fontSize: 16, flexShrink: 0 }}
        />
        <Typography variant="body2" sx={{ fontWeight: level === 0 ? 600 : 400, flex: 1 }}>
          {node.name}
        </Typography>
        <Chip
          label={node.count}
          size="small"
          sx={{ height: 18, fontSize: 11, '& .MuiChip-label': { px: 0.75 } }}
        />
      </Stack>
      {open && node.children?.map((child) => (
        <TreeNode key={child.id} node={child} level={level + 1} />
      ))}
      {open && !hasChildren && (
        <Box sx={{ pl: 2 + (level + 1) * 3, py: 0.5 }}>
          {DOCS.filter((d) => d.folder === node.name).map((doc) => (
            <Stack
              key={doc.id}
              direction="row"
              alignItems="center"
              gap={1.5}
              sx={{
                px: 2, py: 0.75, borderRadius: 1,
                cursor: 'pointer',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <FontAwesomeIcon
                icon={fileIcon(doc.type)}
                style={{ color: TYPE_COLORS[doc.type], fontSize: 14, flexShrink: 0 }}
              />
              <Typography variant="body2" sx={{ flex: 1 }}>{doc.name}</Typography>
              <Typography variant="caption" color="text.disabled">{doc.size}</Typography>
            </Stack>
          ))}
        </Box>
      )}
    </Box>
  );
}

function TreeView() {
  return (
    <Box>
      {FOLDER_TREE.map((node) => (
        <TreeNode key={node.id} node={node} />
      ))}
    </Box>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

const docsActiveNav = diligenceNavItems.map((item) => ({
  ...item,
  active: item.label === 'Documents',
}));

export default function DocsTab() {
  const [view, setView] = useState<ViewMode>('list');
  const [search, setSearch] = useState('');

  const filtered = DOCS.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.section.toLowerCase().includes(search.toLowerCase()) ||
      d.folder.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <DatasitePrototypeShell productMode="diligence" navItems={docsActiveNav}>
      <DatasitePageHeader
        title="Project Everest"
        description="Diligence · 13 documents · 6 sections"
      />

      {/* Breadcrumb */}
      <Box sx={{ px: 3, pt: 1.5, pb: 0.5 }}>
        <Breadcrumbs sx={{ fontSize: 12 }}>
          <Link underline="hover" color="text.secondary" href="#" sx={{ fontSize: 12 }}>Projects</Link>
          <Link underline="hover" color="text.secondary" href="#" sx={{ fontSize: 12 }}>Project Everest</Link>
          <Typography color="text.primary" sx={{ fontSize: 12 }}>Documents</Typography>
        </Breadcrumbs>
      </Box>

      <Divider sx={{ mx: 3, mt: 1.5 }} />

      {/* Toolbar */}
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        sx={{ px: 3, py: 1.5, flexWrap: 'wrap' }}
      >
        <TextField
          size="small"
          placeholder="Search documents…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: 260 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 14, color: '#868684' }} />
                </InputAdornment>
              ),
            },
          }}
        />

        <Box sx={{ flex: 1 }} />

        <Tooltip title="Sort">
          <IconButton size="small">
            <FontAwesomeIcon icon={faSortAmountDown} style={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Filter">
          <IconButton size="small">
            <FontAwesomeIcon icon={faSliders} style={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        <ToggleButtonGroup
          value={view}
          exclusive
          size="small"
          onChange={(_, v) => v && setView(v)}
          sx={{ '& .MuiToggleButton-root': { px: 1.25, py: 0.5, border: '1px solid', borderColor: 'divider' } }}
        >
          <ToggleButton value="list" aria-label="List view">
            <Tooltip title="List">
              <FontAwesomeIcon icon={faList} style={{ fontSize: 14 }} />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="grid" aria-label="Grid view">
            <Tooltip title="Grid">
              <FontAwesomeIcon icon={faGripHorizontal} style={{ fontSize: 14 }} />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="tree" aria-label="Folder tree">
            <Tooltip title="Folder tree">
              <FontAwesomeIcon icon={faSitemap} style={{ fontSize: 14 }} />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Divider sx={{ mx: 3 }} />

      {/* Doc count */}
      <Box sx={{ px: 3, py: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {view === 'tree' ? `${FOLDER_TREE.length} sections` : `${filtered.length} document${filtered.length !== 1 ? 's' : ''}`}
        </Typography>
      </Box>

      {/* Content area */}
      <Box sx={{ px: 3, pb: 4, overflowX: view === 'list' ? 'auto' : 'visible' }}>
        {view === 'list' && <ListView docs={filtered} />}
        {view === 'grid' && <GridView docs={filtered} />}
        {view === 'tree' && <TreeView />}
      </Box>
    </DatasitePrototypeShell>
  );
}
