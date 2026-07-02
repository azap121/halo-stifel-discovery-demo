import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleRight,
  faChartBar,
  faCheck,
  faCircleCheck,
  faCircleInfo,
  faCloudArrowUp,
  faPlus,
  faSliders,
  faCompass,
  faFile,
  faFileExcel,
  faFileLines,
  faFolderOpen,
  faLink,
  faList,
  faLightbulb,
  faMagnifyingGlass,
  faMicrochip,
  faRobot,
  faShieldHalved,
  faSparkles,
  faStar,
  faTriangleExclamation,
  faDisplay,
  faRectangleHistory,
} from '@fortawesome/pro-light-svg-icons';
import { alpha } from '@mui/material/styles';
import { emerald, moondust } from '~/theme/halo/theme';

// ── Design tokens ──────────────────────────────────────────────────────────────

const BG_ALT = moondust[100];        // warm off-white for screen backgrounds
const BG_SECONDARY = moondust[50];   // slightly lighter
const ACCENT = moondust[800];        // near-black primary accent
const ACCENT_SOFT = alpha(moondust[800], 0.07);
const GREEN = emerald[600];          // success / complete
const GREEN_SOFT = alpha(emerald[600], 0.08);
const BORDER = alpha(moondust[900], 0.08);
const BORDER_MED = alpha(moondust[900], 0.14);
const TEXT_MUTED = moondust[400];

// ── Types ──────────────────────────────────────────────────────────────────────

type Screen = 'drop' | 'briefing' | 'tiers' | 'launch' | 'complete';
type Tier = 'quick' | 'standard' | 'deep';
type SysStatus = 'queued' | 'starting' | 'active' | 'complete';

interface SystemCard {
  id: string;
  name: string;
  description: string;
  status: SysStatus;
  stats?: string;
  progress?: number;
  action?: string;
}

interface DiscoveryItem {
  id: number;
  type: string;
  iconKey: string;
  title: string;
  body: string;
  capability?: string;
  actions: string[];
}

interface SetupTask {
  id: string;
  title: string;
  subtitle: string;
  est: string;
  aiPrefill?: { label: string; content: string };
  primaryAction: string;
  triggerAt: number;
  isDynamic?: boolean;
}

// ── Static data ────────────────────────────────────────────────────────────────

const TIERS: {
  id: Tier;
  name: string;
  time: string;
  tagline: string;
  badge: 'recommended' | 'premium' | null;
  includes: string;
  features: string[];
  bestFor: string;
}[] = [
  {
    id: 'quick',
    name: 'Quick Share',
    time: 'Minutes',
    tagline: 'Make files available now. AI activates overnight.',
    badge: null,
    includes: 'Included:',
    features: [
      'Files viewable immediately',
      'Security scan',
      'Permissions & watermarking',
      'AI features activate overnight',
    ],
    bestFor:
      'Tight timelines when counterparties need access today, or sharing reference materials alongside a primary data room.',
  },
  {
    id: 'standard',
    name: 'Standard Preparation',
    time: '1–4 hours',
    tagline: "Full AI processing now. Open when you're ready.",
    badge: 'recommended',
    includes: 'Everything in Quick Share, plus:',
    features: [
      'AI document classification',
      'Entity extraction',
      'Full vectorisation & search',
      'Auto-redaction suggestions',
      'AI Assistant with context',
      'One-click translation',
    ],
    bestFor:
      'Teams setting up the room over the coming days. Standard M&A, capital markets, or restructuring deals where you want AI tools ready before buyers arrive.',
  },
  {
    id: 'deep',
    name: 'Deep Intelligence',
    time: '16–24 hours',
    tagline: 'Maximum AI analysis with cross-document insights.',
    badge: 'premium',
    includes: 'Everything in Standard, plus:',
    features: [
      'Cross-document relationship mapping',
      'Contract clause comparison',
      'AI-generated project brief',
      'Gap analysis & taxonomy review',
      'Entity network analysis',
      'Amendment chain detection',
    ],
    bestFor:
      'Complex transactions with 500+ documents, cross-border deals requiring multi-jurisdictional analysis, or when finding hidden connections and inconsistencies is critical.',
  },
];

const SETUP_TASKS: SetupTask[] = [
  {
    id: 'task-index',
    title: 'Review folder index',
    subtitle: 'AI has organised your documents into 14 categories',
    est: '3 min',
    aiPrefill: {
      label: 'AI Pre-filled',
      content:
        'Financial (312) · Legal (287) · Tax (189) · Commercial (152) · Corporate (94) · HR (68) · IP (47) · Regulatory (38) · Insurance (24) · IT (18) · Real Estate (12) · Environmental (6)',
    },
    primaryAction: 'Approve Index',
    triggerAt: 5,
  },
  {
    id: 'task-permissions',
    title: 'Set up permission groups',
    subtitle: 'Define buyer groups and access levels',
    est: '5 min',
    aiPrefill: {
      label: 'AI Suggested Groups',
      content:
        'Strategic Buyers — All categories except HR & IT · Watermarked PDF\nFinancial Sponsors — Financial, Legal, Tax, Commercial · Watermarked PDF\nManagement Presentation — CIM and presentation folders only · View only',
    },
    primaryAction: 'Approve Groups',
    triggerAt: 20,
  },
  {
    id: 'task-watermark',
    title: 'Set watermark & download rules',
    subtitle: 'Apply dynamic watermarks and control downloads',
    est: '2 min',
    primaryAction: 'Use Defaults',
    triggerAt: 45,
  },
  {
    id: 'task-qa',
    title: 'Configure Q&A workflow',
    subtitle: 'Route buyer questions to the right team members',
    est: '4 min',
    aiPrefill: {
      label: 'AI Suggested Routing',
      content:
        'Financial → CFO team\nLegal → Legal counsel\nTax → Tax advisors\nCommercial → Business development\nGeneral → Deal lead',
    },
    primaryAction: 'Approve Routing',
    triggerAt: 80,
  },
  {
    id: 'task-phases',
    title: 'Stage content by phase',
    subtitle: 'Mark Phase 1 (post-NDA) vs Phase 2 (post-LOI) content',
    est: '5 min',
    aiPrefill: {
      label: 'AI Suggested Phasing',
      content:
        'Phase 1: CIM, management presentations, high-level financials\nPhase 2: Detailed contracts, HR details, IP docs, customer data\nPhase 3: Unredacted materials, source code, sensitive legal',
    },
    primaryAction: 'Approve Phasing',
    triggerAt: 130,
  },
  {
    id: 'task-assistant',
    title: 'Configure AI Assistant briefing',
    subtitle: "Review the AI's understanding of your project",
    est: '3 min',
    aiPrefill: {
      label: 'AI-Generated Project Brief',
      content:
        'Project Type: M&A — Sell-side advisory\nTarget: Acme Holdings Ltd\nSector: Industrial manufacturing\nJurisdictions: UK, Germany, Japan, Brazil\nKey entities: 42 companies, 318 individuals\nConfidence: 87%',
    },
    primaryAction: 'Approve Brief',
    triggerAt: 195,
  },
  {
    id: 'task-dyn-redaction',
    title: 'Review auto-redaction suggestions',
    subtitle: '847 potential PII instances across 23 documents',
    est: '8 min',
    primaryAction: 'Start Review',
    triggerAt: 65,
    isDynamic: true,
  },
  {
    id: 'task-dyn-dupes',
    title: 'Resolve 6 potential duplicate files',
    subtitle: 'AI detected files that appear to be versions of the same document',
    est: '3 min',
    primaryAction: 'Start Review',
    triggerAt: 148,
    isDynamic: true,
  },
  {
    id: 'task-dyn-translation',
    title: 'Enable translation for international buyers',
    subtitle: 'Documents reference entities in 4 jurisdictions',
    est: '1 min',
    primaryAction: 'Start Review',
    triggerAt: 232,
    isDynamic: true,
  },
];

const DISCOVERY_FEED_DATA: Omit<DiscoveryItem, 'id'>[] = [
  { type: 'STRUCTURE', iconKey: 'folder', title: '14 document categories detected', body: 'AI has organised your files into Financial, Legal, Tax, Commercial, and 10 more categories based on content analysis.', capability: 'AI Index can auto-sort new uploads', actions: ['Preview Index'] },
  { type: 'SCALE', iconKey: 'chart', title: '10,000 pages scanned', body: 'Processing at 47 documents/min. Estimated total: 18,400 pages across 1,247 documents.', actions: [] },
  { type: 'SECURITY', iconKey: 'shield', title: '847 potential PII instances found', body: '23 documents contain sensitive information — names, addresses, account numbers across Legal and HR folders.', capability: 'Auto-Redaction can flag all instances for review', actions: ['Review PII', 'Set Redaction Rules'] },
  { type: 'MILESTONE', iconKey: 'search', title: 'Semantic Search is now live', body: 'AI Search can now answer meaning-based queries across your Financial and Legal sections (599 documents indexed).', capability: 'Try asking: "What are the revenue projections?"', actions: ['Try Search'] },
  { type: 'RELATIONSHIP', iconKey: 'link', title: 'Cross-reference detected', body: 'Financial model references revenue assumptions that appear in 4 documents across Legal and Commercial folders.', capability: 'AI Assistant can trace assumptions to source documents', actions: ['See Connections', 'Try AI Assistant'] },
  { type: 'STRUCTURE', iconKey: 'alert', title: 'Potential duplicates found', body: '6 file pairs appear to be different versions of the same document. Recommend keeping only the latest version visible.', actions: ['Review Duplicates'] },
  { type: 'RELATIONSHIP', iconKey: 'list', title: 'Amendment chains mapped', body: '4 amendment chains detected across 16 contracts. Longest: Master_Agreement → Amendment_1 → Amendment_2 → Amendment_3.', capability: 'Contract Analysis can compare clause changes across versions', actions: ['View Chains'] },
  { type: 'MILESTONE', iconKey: 'cpu', title: 'AI Assistant is operational', body: 'With 87% confidence, the assistant can now answer questions about your deal structure, key entities, and document contents.', capability: 'Confidence will improve as remaining files are processed', actions: ['Try AI Assistant'] },
  { type: 'RELATIONSHIP', iconKey: 'globe', title: 'Multi-jurisdictional entities detected', body: 'Entities in 4 jurisdictions (UK, Germany, Japan, Brazil) found across 47 documents.', capability: 'One-Click Translation supports 20+ languages', actions: ['Configure Languages'] },
  { type: 'STRUCTURE', iconKey: 'lightbulb', title: 'Missing category: Environmental', body: 'Your project covers 14 of 15 standard M&A categories. Environmental documents appear to be missing.', actions: ['Add Folder', 'Mark N/A'] },
  { type: 'MILESTONE', iconKey: 'check', title: '156 cross-document relationships mapped', body: 'Your project intelligence is now fully mapped. Highest density: Financial ↔ Legal (47 relationships).', actions: [] },
];

const DISCOVERY_TRIGGER_TIMES = [15, 35, 58, 82, 112, 138, 168, 195, 222, 252, 275];

// ── Icon helper ────────────────────────────────────────────────────────────────

function getDiscoveryIcon(key: string) {
  const map: Record<string, typeof faFolderOpen> = {
    folder: faFolderOpen,
    chart: faChartBar,
    shield: faShieldHalved,
    search: faMagnifyingGlass,
    link: faLink,
    alert: faTriangleExclamation,
    list: faList,
    cpu: faMicrochip,
    globe: faCompass,
    lightbulb: faLightbulb,
    check: faCircleCheck,
  };
  return map[key] ?? faCircleInfo;
}

// ── Simulation helper ──────────────────────────────────────────────────────────

function computeSystems(p: number): SystemCard[] {
  return [
    {
      id: 'intake',
      name: 'Document Intake',
      description: 'Receiving and validating 1,247 files',
      status: p >= 20 ? 'complete' : 'active',
      stats:
        p >= 20
          ? '1,247 files received · 3.2 GB · No issues'
          : `${Math.round((Math.min(p, 20) / 20) * 1247)} of 1,247 files transferred`,
      progress: p >= 20 ? 100 : Math.round((p / 20) * 100),
    },
    {
      id: 'security',
      name: 'Security Scan',
      description: 'Scanning for malware and corrupted files',
      status:
        p < 5 ? 'queued' : p >= 25 ? 'complete' : 'active',
      stats:
        p >= 25
          ? '1,247 files cleared · 0 threats · 0 corrupted'
          : p >= 5
          ? `${Math.round(((p - 5) / 20) * 1247)} files cleared · 0 issues`
          : undefined,
      progress:
        p >= 25 ? 100 : p >= 5 ? Math.round(((p - 5) / 20) * 100) : undefined,
    },
    {
      id: 'classification',
      name: 'Document Classification',
      description: 'Categorising into deal index using AI trained on 3M+ documents',
      status:
        p < 15 ? 'queued' : p < 18 ? 'starting' : p >= 45 ? 'complete' : 'active',
      stats:
        p >= 45
          ? '14 categories assigned · 98.3% confidence'
          : p >= 18
          ? `${Math.round(((p - 18) / 27) * 1247)} documents classified · 14 categories`
          : undefined,
      progress:
        p >= 45 ? 100 : p >= 18 ? Math.round(((p - 18) / 27) * 100) : undefined,
      action: 'Preview Index →',
    },
    {
      id: 'entity',
      name: 'Entity Extraction',
      description: 'Will identify parties, dates, clauses, and values',
      status:
        p < 25 ? 'queued' : p < 28 ? 'starting' : p >= 60 ? 'complete' : 'active',
      stats:
        p >= 60
          ? '3,412 entities found · Companies (42) · People (318) · Dates (1,204)'
          : p >= 28
          ? `${Math.round(((p - 28) / 32) * 3412)} entities found across ${Math.round(((p - 28) / 32) * 1102)} files`
          : undefined,
      progress:
        p >= 60 ? 100 : p >= 28 ? Math.round(((p - 28) / 32) * 100) : undefined,
      action: 'View Entities →',
    },
    {
      id: 'vector',
      name: 'Vectorisation',
      description: 'Will make every document searchable by meaning',
      status:
        p < 30 ? 'queued' : p < 33 ? 'starting' : p >= 75 ? 'complete' : 'active',
      stats:
        p >= 75
          ? '1,247 documents indexed · 18,400 pages searchable'
          : p >= 33
          ? `${Math.round(((p - 33) / 42) * 1247)} of 1,247 documents indexed`
          : undefined,
      progress:
        p >= 75 ? 100 : p >= 33 ? Math.round(((p - 33) / 42) * 100) : undefined,
      action: 'Try Semantic Search →',
    },
    {
      id: 'relationships',
      name: 'Relationship Mapping',
      description: 'Will discover connections across documents',
      status:
        p < 50 ? 'queued' : p < 53 ? 'starting' : p >= 90 ? 'complete' : 'active',
      stats:
        p >= 90
          ? '156 cross-references · 4 amendment chains detected'
          : p >= 53
          ? `${Math.round(((p - 53) / 37) * 156)} cross-references mapped`
          : undefined,
      progress:
        p >= 90 ? 100 : p >= 53 ? Math.round(((p - 53) / 37) * 100) : undefined,
    },
    {
      id: 'assistant',
      name: 'AI Assistant',
      description: 'Will build full project understanding',
      status:
        p < 60 ? 'queued' : p < 63 ? 'starting' : p >= 95 ? 'complete' : 'active',
      stats:
        p >= 95
          ? 'Full project context · 97% confidence'
          : p >= 63
          ? `Building project context · ${Math.round(60 + ((p - 63) / 32) * 37)}% confidence`
          : undefined,
      progress:
        p >= 95 ? 100 : p >= 63 ? Math.round(((p - 63) / 32) * 100) : undefined,
      action: 'Try AI Assistant →',
    },
  ];
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function StatusDot({ status }: { status: SysStatus }) {
  if (status === 'complete') {
    return (
      <Box
        sx={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          bgcolor: GREEN,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <FontAwesomeIcon icon={faCheck} style={{ fontSize: 10, color: '#fff' }} />
      </Box>
    );
  }
  if (status === 'active') {
    return (
      <Box
        sx={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          bgcolor: ACCENT,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          '&::after': {
            content: '""',
            width: 6,
            height: 6,
            borderRadius: '50%',
            bgcolor: '#fff',
          },
        }}
      />
    );
  }
  if (status === 'starting') {
    return (
      <Box
        sx={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          border: `2px solid ${ACCENT}`,
          flexShrink: 0,
          animation: 'pulseRing 1.5s ease-in-out infinite',
          '@keyframes pulseRing': {
            '0%, 100%': { boxShadow: `0 0 0 0 ${alpha(ACCENT, 0.2)}` },
            '50%': { boxShadow: `0 0 0 4px transparent` },
          },
        }}
      />
    );
  }
  return (
    <Box
      sx={{
        width: 20,
        height: 20,
        borderRadius: '50%',
        border: `2px solid ${TEXT_MUTED}`,
        flexShrink: 0,
      }}
    />
  );
}

function SystemProgressBar({ progress, status }: { progress?: number; status: SysStatus }) {
  if (progress === undefined) return null;
  return (
    <Box
      sx={{
        height: 3,
        bgcolor: alpha(moondust[900], 0.06),
        borderRadius: 1,
        ml: '32px',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <Box
        sx={{
          height: '100%',
          borderRadius: 1,
          width: `${progress}%`,
          bgcolor: status === 'complete' ? GREEN : ACCENT,
          transition: 'width 0.6s ease',
          ...(status !== 'complete' && {
            '&::after': {
              content: '""',
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)',
              animation: 'shimmer 2s ease-in-out infinite',
            },
            '@keyframes shimmer': {
              '0%': { transform: 'translateX(-100%)' },
              '100%': { transform: 'translateX(100%)' },
            },
          }),
        }}
      />
    </Box>
  );
}

function TaskCard({
  task,
  onComplete,
}: {
  task: SetupTask;
  onComplete: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [completed, setCompleted] = useState(false);

  function handleComplete() {
    setCompleted(true);
    setExpanded(false);
    onComplete(task.id);
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        mb: 1,
        overflow: 'hidden',
        borderColor: completed ? alpha(GREEN, 0.2) : BORDER,
        transition: 'border-color 0.15s ease',
        '&:hover': { borderColor: completed ? alpha(GREEN, 0.2) : BORDER_MED },
        ...(task.isDynamic && !completed && {
          borderLeft: `2px solid ${ACCENT}`,
        }),
      }}
    >
      <Box
        onClick={() => !completed && setExpanded((e) => !e)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: '12px 14px',
          cursor: completed ? 'default' : 'pointer',
          gap: 1.25,
        }}
      >
        <Box
          sx={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            border: completed ? 'none' : `2px solid ${TEXT_MUTED}`,
            bgcolor: completed ? GREEN : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {completed && (
            <FontAwesomeIcon icon={faCheck} style={{ fontSize: 10, color: '#fff' }} />
          )}
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 500,
              fontSize: 13,
              color: completed ? TEXT_MUTED : 'text.primary',
              textDecoration: completed ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </Typography>
          <Typography variant="caption" sx={{ color: TEXT_MUTED, lineHeight: 1.3 }}>
            {task.subtitle}
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: TEXT_MUTED, whiteSpace: 'nowrap', mr: 0.5 }}>
          {task.est}
        </Typography>
        {!completed && (
          <FontAwesomeIcon
            icon={faAngleRight}
            style={{
              color: TEXT_MUTED,
              fontSize: 14,
              transform: expanded ? 'rotate(90deg)' : 'none',
              transition: 'transform 0.15s ease',
            }}
          />
        )}
      </Box>

      <Collapse in={expanded && !completed}>
        <Box sx={{ px: '14px', pb: '14px', pl: '44px', borderTop: `1px solid ${BORDER}` }}>
          {task.aiPrefill && (
            <Box
              sx={{
                bgcolor: BG_ALT,
                border: `1px solid ${BORDER}`,
                borderRadius: 0.5,
                p: '14px 16px',
                my: 1.75,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: TEXT_MUTED,
                  mb: 1,
                }}
              >
                {task.aiPrefill.label}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                {task.aiPrefill.content}
              </Typography>
            </Box>
          )}
          {!task.aiPrefill && (
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, mt: 1.75, mb: 1.75 }}>
              Based on AI analysis of your uploaded documents.
            </Typography>
          )}
          <Stack direction="row" spacing={1} mt={1.5}>
            <Button
              size="small"
              variant="contained"
              onClick={(e) => { e.stopPropagation(); handleComplete(); }}
              sx={{ fontSize: 12, px: 2 }}
            >
              {task.primaryAction}
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={(e) => e.stopPropagation()}
              sx={{ fontSize: 12, px: 2 }}
            >
              {task.isDynamic ? 'Skip for now' : 'Customise'}
            </Button>
          </Stack>
        </Box>
      </Collapse>
    </Paper>
  );
}

// ── Screen: Drop Zone (Files tab empty state) ─────────────────────────────────

const FILES_TABS = ['Files', 'Index', 'Permissions', 'Settings'];

function DropZoneScreen({
  projectName,
  onProjectNameChange,
  onNext,
}: {
  projectName: string;
  onProjectNameChange: (v: string) => void;
  onNext: () => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Hidden native file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => { if (e.target.files?.length) onNext(); }}
      />

      {/* Page header */}
      <Box sx={{ px: 3, pt: 3, pb: 0 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" mb={0.5}>
          <Box>
            <TextField
              value={projectName}
              onChange={(e) => onProjectNameChange(e.target.value)}
              variant="standard"
              inputProps={{ style: { fontSize: 22, fontWeight: 700, padding: 0, lineHeight: 1.2 } }}
              sx={{
                '& .MuiInput-underline:before': { borderBottom: 'none' },
                '& .MuiInput-underline:hover:before': { borderBottom: `1px solid ${BORDER_MED}` },
                '& .MuiInput-underline:after': { borderBottomColor: ACCENT },
                mb: 0.25,
              }}
            />
            <Typography variant="caption" sx={{ color: TEXT_MUTED }}>
              Prepare · No files uploaded yet
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ pt: 0.5 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<FontAwesomeIcon icon={faSliders} style={{ fontSize: 12 }} />}
              sx={{ fontSize: 13 }}
            >
              Options
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}
              onClick={openFilePicker}
              sx={{ fontSize: 13 }}
            >
              Upload files
            </Button>
          </Stack>
        </Stack>

        {/* Tab strip */}
        <Tabs
          value={0}
          sx={{
            mt: 1.5,
            '& .MuiTabs-indicator': { bgcolor: ACCENT },
            '& .MuiTab-root': { textTransform: 'none', minHeight: 40, fontSize: 14, px: 0, mr: 3, minWidth: 0 },
            '& .MuiTab-root.Mui-selected': { color: ACCENT, fontWeight: 600 },
          }}
        >
          {FILES_TABS.map((label) => (
            <Tab key={label} label={label} disableRipple />
          ))}
        </Tabs>
      </Box>

      <Divider />

      {/* Files tab — empty state with drop zone */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 5,
          bgcolor: BG_ALT,
        }}
      >
        <Box sx={{ maxWidth: 560, width: '100%', textAlign: 'center' }}>
          <Paper
            variant="outlined"
            onClick={openFilePicker}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); onNext(); }}
            sx={{
              p: '72px 60px',
              cursor: 'pointer',
              borderStyle: 'dashed',
              borderWidth: 1.5,
              borderColor: dragOver ? ACCENT : BORDER_MED,
              bgcolor: dragOver ? BG_SECONDARY : 'background.paper',
              transform: dragOver ? 'scale(1.01)' : 'none',
              transition: 'all 0.3s ease',
              '&:hover': { borderColor: alpha(moondust[900], 0.35), boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 2,
                bgcolor: BG_ALT,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
              }}
            >
              <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 28, color: moondust[500] }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              Drop your project files
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5, mb: 3 }}>
              Drag folders or files here, or click to browse.
              <br />
              All formats supported — PDFs, spreadsheets, presentations, videos.
            </Typography>
            <Button
              variant="contained"
              size="medium"
              onClick={(e) => { e.stopPropagation(); openFilePicker(); }}
              sx={{ px: 3 }}
            >
              Browse files
            </Button>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}

// ── Screen: Pre-Launch Briefing ────────────────────────────────────────────────

const FILE_TYPES = [
  { icon: faFileLines, count: '834', label: 'PDFs' },
  { icon: faFileExcel, count: '215', label: 'Spreadsheets' },
  { icon: faDisplay, count: '98', label: 'Presentations' },
  { icon: faRectangleHistory, count: '24', label: 'Videos' },
  { icon: faFile, count: '76', label: 'Documents' },
];

const CAPABILITIES = [
  'AI-Powered Document Index',
  'Semantic Search',
  'Auto-Redaction (100+ PII types)',
  'AI Assistant',
  'One-Click Translation',
  'Cross-Document Analysis',
];

function BriefingScreen({
  projectName,
  onNext,
}: {
  projectName: string;
  onNext: () => void;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 120px)',
        p: 5,
        bgcolor: BG_ALT,
      }}
    >
      <Box sx={{ maxWidth: 640, width: '100%' }}>
        <Box sx={{ textAlign: 'center', mb: 5 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: ACCENT,
              display: 'block',
              mb: 1.5,
            }}
          >
            Pre-Launch Briefing
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {projectName}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            1,247 documents ready for preparation
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap" mb={4}>
          {FILE_TYPES.map((ft) => (
            <Paper
              key={ft.label}
              variant="outlined"
              sx={{
                p: '16px 20px',
                textAlign: 'center',
                minWidth: 90,
                borderColor: BORDER,
                transition: 'transform 0.15s ease',
                '&:hover': { transform: 'translateY(-2px)' },
              }}
            >
              <FontAwesomeIcon icon={ft.icon} style={{ fontSize: 20, color: TEXT_MUTED, marginBottom: 8, display: 'block' }} />
              <Typography sx={{ fontSize: 20, fontWeight: 700, lineHeight: 1 }}>{ft.count}</Typography>
              <Typography variant="caption" sx={{ color: TEXT_MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {ft.label}
              </Typography>
            </Paper>
          ))}
        </Stack>

        <Stack
          direction="row"
          justifyContent="center"
          spacing={4}
          sx={{ borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}`, py: 2, mb: 4.5 }}
        >
          {[
            { value: '3.2 GB', label: 'Total Size' },
            { value: '~18,400', label: 'Est. Pages' },
            { value: '35–50 min', label: 'Preparation Time' },
          ].map((s) => (
            <Box key={s.label} sx={{ textAlign: 'center' }}>
              <Typography sx={{ fontSize: 18, fontWeight: 600 }}>{s.value}</Typography>
              <Typography variant="caption" sx={{ color: TEXT_MUTED }}>
                {s.label}
              </Typography>
            </Box>
          ))}
        </Stack>

        <Box mb={5}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: TEXT_MUTED,
              display: 'block',
              textAlign: 'center',
              mb: 2,
            }}
          >
            This upload will activate
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
            {CAPABILITIES.map((cap) => (
              <Paper
                key={cap}
                variant="outlined"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  p: '10px 14px',
                  borderColor: BORDER,
                  fontSize: 13,
                  color: 'text.secondary',
                  transition: 'all 0.15s ease',
                  '&:hover': { borderColor: ACCENT, color: 'text.primary', bgcolor: BG_SECONDARY },
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    transform: 'rotate(45deg)',
                    border: `1.5px solid ${TEXT_MUTED}`,
                    flexShrink: 0,
                  }}
                />
                <Typography sx={{ fontSize: 13 }}>{cap}</Typography>
              </Paper>
            ))}
          </Box>
        </Box>

        <Box sx={{ textAlign: 'center' }}>
          <Button
            variant="contained"
            size="large"
            onClick={onNext}
            sx={{ px: 5, py: 1.75, borderRadius: '10px', fontSize: 15 }}
          >
            Begin Preparation
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

// ── Screen: Tier Selection ─────────────────────────────────────────────────────

function TierSelectionScreen({
  projectName,
  onNext,
}: {
  projectName: string;
  onNext: (tier: Tier) => void;
}) {
  const [selected, setSelected] = useState<Tier | null>(null);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 120px)',
        p: 5,
        bgcolor: BG_ALT,
      }}
    >
      <Box sx={{ maxWidth: 1100, width: '100%' }}>
        <Box sx={{ textAlign: 'center', mb: 4.5 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            How would you like to prepare{' '}
            <Box component="span" sx={{ color: ACCENT }}>
              {projectName}
            </Box>
            ?
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Choose based on your timeline for opening this room
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 2,
            alignItems: 'start',
          }}
        >
          {TIERS.map((tier) => (
            <Paper
              key={tier.id}
              variant="outlined"
              onClick={() => setSelected(tier.id)}
              sx={{
                p: 3,
                cursor: 'pointer',
                borderColor: selected === tier.id ? ACCENT : BORDER,
                boxShadow:
                  selected === tier.id
                    ? `0 0 0 1px ${ACCENT}`
                    : 'none',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: selected === tier.id ? ACCENT : BORDER_MED,
                  boxShadow:
                    selected === tier.id
                      ? `0 0 0 1px ${ACCENT}`
                      : '0 1px 3px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.5}>
                <Typography sx={{ fontSize: 17, fontWeight: 600 }}>
                  <Box
                    component="span"
                    sx={{
                      display: 'inline-flex',
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      border: selected === tier.id ? 'none' : `2px solid ${TEXT_MUTED}`,
                      bgcolor: selected === tier.id ? ACCENT : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mr: 1.25,
                      verticalAlign: 'middle',
                      flexShrink: 0,
                    }}
                  >
                    {selected === tier.id && (
                      <Box
                        sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#fff' }}
                      />
                    )}
                  </Box>
                  {tier.name}
                </Typography>
                <Typography variant="caption" sx={{ color: TEXT_MUTED, fontWeight: 500 }}>
                  {tier.time}
                </Typography>
              </Stack>

              {tier.badge === 'recommended' && (
                <Chip
                  label="Recommended"
                  size="small"
                  sx={{
                    mt: 1,
                    mb: 1.5,
                    height: 22,
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    bgcolor: ACCENT_SOFT,
                    color: ACCENT,
                    border: 'none',
                  }}
                />
              )}
              {tier.badge === 'premium' && (
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    mt: 1,
                    mb: 1.5,
                    px: 1.25,
                    py: 0.5,
                    borderRadius: 0.5,
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #3a3a3a 100%)',
                    color: '#e8dcc8',
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  <FontAwesomeIcon icon={faStar} style={{ fontSize: 11 }} />
                  Premium Upgrade · $2,999
                </Box>
              )}
              {!tier.badge && <Box sx={{ height: 22, mt: 1, mb: 1.5 }} />}

              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', fontStyle: 'italic', mb: 1.75, fontSize: 14 }}
              >
                {tier.tagline}
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: TEXT_MUTED,
                  mb: 1,
                  pt: 1.5,
                  borderTop: `1px solid ${BORDER}`,
                }}
              >
                {tier.includes}
              </Typography>

              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mb: 2 }}>
                {tier.features.map((f) => (
                  <Box
                    key={f}
                    component="li"
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      fontSize: 13,
                      color: 'text.secondary',
                      mb: 0.75,
                      '&::before': {
                        content: '""',
                        width: 4,
                        height: 4,
                        borderRadius: '50%',
                        bgcolor: TEXT_MUTED,
                        flexShrink: 0,
                      },
                    }}
                  >
                    {f}
                  </Box>
                ))}
              </Box>

              <Divider sx={{ mb: 1.75 }} />
              <Typography variant="caption" sx={{ color: TEXT_MUTED, lineHeight: 1.5 }}>
                <Box component="strong" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  Best for:{' '}
                </Box>
                {tier.bestFor}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button
            variant="contained"
            size="large"
            disabled={!selected}
            onClick={() => selected && onNext(selected)}
            sx={{ px: 5, py: 1.75, borderRadius: '10px', fontSize: 15 }}
          >
            {selected
              ? `Confirm ${TIERS.find((t) => t.id === selected)!.name}`
              : 'Confirm & Begin Preparation'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

// ── Screen: Launch Workspace ───────────────────────────────────────────────────

const TIER_LABELS: Record<Tier, string> = {
  quick: 'Quick Share',
  standard: 'Standard Preparation',
  deep: 'Deep Intelligence',
};

function LaunchWorkspace({
  projectName,
  tier,
  onComplete,
}: {
  projectName: string;
  tier: Tier;
  onComplete: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [timeLabel, setTimeLabel] = useState('Est. 38 min remaining');
  const [systems, setSystems] = useState<SystemCard[]>(computeSystems(0));
  const [visibleTaskIds, setVisibleTaskIds] = useState<string[]>([]);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [discoveries, setDiscoveries] = useState<DiscoveryItem[]>([]);
  const [aiPct, setAiPct] = useState(0);
  const [roomPct, setRoomPct] = useState(0);

  const simStartRef = useRef<number>(Date.now());
  const revealTaskIdxRef = useRef(0);
  const revealDiscoveryIdxRef = useRef(0);
  const completedRef = useRef(false);
  const completedTasksRef = useRef<Set<string>>(new Set());

  // Build sorted task schedule (static first, then dynamic by triggerAt)
  const staticTasks = SETUP_TASKS.filter((t) => !t.isDynamic);
  const dynamicTasks = SETUP_TASKS.filter((t) => t.isDynamic);
  const allTasksOrdered = [...staticTasks, ...dynamicTasks].sort(
    (a, b) => a.triggerAt - b.triggerAt,
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = (Date.now() - simStartRef.current) / 1000;
      const p = Math.min(100, (elapsed / 300) * 100);

      setProgress(p);
      setAiPct(p);
      setSystems(computeSystems(p));

      // Time estimate
      const remaining = Math.max(0, 300 - elapsed);
      if (remaining > 90) {
        setTimeLabel(`Est. ${Math.ceil(remaining / 60)} min remaining`);
      } else if (remaining > 10) {
        const mins = Math.floor(remaining / 60);
        const secs = Math.ceil(remaining % 60);
        setTimeLabel(mins > 0 ? `Est. ${mins}m ${secs}s remaining` : `Est. ${secs}s remaining`);
      } else if (remaining > 0) {
        setTimeLabel('Finalising...');
      } else {
        setTimeLabel('Complete');
      }

      // Reveal tasks
      while (
        revealTaskIdxRef.current < allTasksOrdered.length &&
        elapsed >= allTasksOrdered[revealTaskIdxRef.current].triggerAt
      ) {
        const taskId = allTasksOrdered[revealTaskIdxRef.current].id;
        setVisibleTaskIds((prev) => (prev.includes(taskId) ? prev : [...prev, taskId]));
        revealTaskIdxRef.current++;
      }

      // Reveal discoveries
      while (
        revealDiscoveryIdxRef.current < DISCOVERY_TRIGGER_TIMES.length &&
        elapsed >= DISCOVERY_TRIGGER_TIMES[revealDiscoveryIdxRef.current]
      ) {
        const idx = revealDiscoveryIdxRef.current;
        const item = DISCOVERY_FEED_DATA[idx];
        setDiscoveries((prev) => [{ ...item, id: idx }, ...prev]);
        revealDiscoveryIdxRef.current++;
      }

      // Room readiness
      const totalTasks = allTasksOrdered.length;
      const done = completedTasksRef.current.size;
      setRoomPct(Math.round((done / totalTasks) * 100));

      // Completion
      if (p >= 100 && !completedRef.current) {
        completedRef.current = true;
        clearInterval(interval);
        setTimeout(onComplete, 5000);
      }
    }, 500);

    return () => clearInterval(interval);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleTaskComplete(id: string) {
    completedTasksRef.current = new Set([...completedTasksRef.current, id]);
    setCompletedTasks(new Set(completedTasksRef.current));
    const totalTasks = allTasksOrdered.length;
    setRoomPct(Math.round((completedTasksRef.current.size / totalTasks) * 100));
  }

  const completeCount = systems.filter((s) => s.status === 'complete').length;
  const visibleStaticTasks = visibleTaskIds.filter((id) => staticTasks.some((t) => t.id === id));
  const visibleDynamicTasks = visibleTaskIds.filter((id) => dynamicTasks.some((t) => t.id === id));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 56px)', bgcolor: BG_SECONDARY }}>
      {/* Top bar */}
      <Box
        sx={{
          px: 3.5,
          py: 2,
          bgcolor: BG_SECONDARY,
          borderBottom: `1px solid ${BORDER}`,
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          flexShrink: 0,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: progress >= 100 ? GREEN : ACCENT,
              animation: progress < 100 ? 'pulseDot 2.5s ease-in-out infinite' : 'none',
              '@keyframes pulseDot': {
                '0%, 100%': { opacity: 1 },
                '50%': { opacity: 0.4 },
              },
            }}
          />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {projectName}
          </Typography>
          <Box
            sx={{
              fontSize: 11,
              fontWeight: 500,
              color: TEXT_MUTED,
              px: 1.25,
              py: 0.375,
              bgcolor: BG_ALT,
              borderRadius: 0.5,
            }}
          >
            {TIER_LABELS[tier]}
          </Box>
        </Stack>

        <Box sx={{ flex: 1, maxWidth: 400 }}>
          <Stack direction="row" justifyContent="space-between" mb={0.5}>
            <Typography variant="caption" sx={{ color: TEXT_MUTED }}>
              AI Processing
            </Typography>
            <Typography variant="caption" sx={{ color: TEXT_MUTED }}>
              {Math.round(progress)}%
            </Typography>
          </Stack>
          <Box sx={{ height: 3, bgcolor: alpha(moondust[900], 0.08), borderRadius: 1, overflow: 'hidden' }}>
            <Box
              sx={{
                height: '100%',
                width: `${progress}%`,
                bgcolor: ACCENT,
                borderRadius: 1,
                transition: 'width 0.8s ease',
                position: 'relative',
                overflow: 'hidden',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)',
                  animation: 'shimmer 2s ease-in-out infinite',
                },
                '@keyframes shimmer': {
                  '0%': { transform: 'translateX(-100%)' },
                  '100%': { transform: 'translateX(100%)' },
                },
              }}
            />
          </Box>
        </Box>

        <Typography variant="caption" sx={{ color: TEXT_MUTED, flexShrink: 0 }}>
          {timeLabel}
        </Typography>
      </Box>

      {/* 3-column workspace */}
      <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: '0.3fr 0.4fr 0.3fr', minHeight: 0 }}>
        {/* Column 1: Systems */}
        <Box sx={{ display: 'flex', flexDirection: 'column', borderRight: `1px solid ${BORDER}` }}>
          <Box sx={{ px: 2.5, py: 2, borderBottom: `1px solid ${BORDER}`, bgcolor: BG_SECONDARY, flexShrink: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <FontAwesomeIcon icon={faMicrochip} style={{ fontSize: 14, color: TEXT_MUTED }} />
              <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: TEXT_MUTED }}>
                Systems
              </Typography>
              <Typography variant="caption" sx={{ ml: 'auto', fontWeight: 500, color: ACCENT }}>
                {completeCount} / 7
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: TEXT_MUTED, mt: 0.5, display: 'block' }}>
              AI processing pipeline
            </Typography>
          </Box>
          <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
            {systems.map((sys) => (
              <Paper
                key={sys.id}
                variant="outlined"
                sx={{
                  p: '14px 16px',
                  mb: 1,
                  borderColor:
                    sys.status === 'complete'
                      ? alpha(GREEN, 0.15)
                      : sys.status === 'active' || sys.status === 'starting'
                      ? BORDER_MED
                      : BORDER,
                  transition: 'all 0.3s ease',
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1.5} mb={0.75}>
                  <StatusDot status={sys.status} />
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 13, flex: 1 }}>
                    {sys.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color:
                        sys.status === 'complete'
                          ? GREEN
                          : sys.status === 'queued'
                          ? TEXT_MUTED
                          : ACCENT,
                    }}
                  >
                    {sys.status === 'queued'
                      ? 'Queued'
                      : sys.status === 'starting'
                      ? 'Starting'
                      : sys.status === 'active'
                      ? 'Active'
                      : 'Complete'}
                  </Typography>
                </Stack>
                {sys.status === 'queued' && (
                  <Typography variant="caption" sx={{ color: TEXT_MUTED, pl: '32px', display: 'block' }}>
                    {sys.description}
                  </Typography>
                )}
                {sys.stats && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', pl: '32px', display: 'block', mb: 0.75 }}>
                    {sys.stats}
                  </Typography>
                )}
                <SystemProgressBar progress={sys.progress} status={sys.status} />
                {sys.status === 'complete' && sys.action && (
                  <Typography
                    component="a"
                    variant="caption"
                    sx={{
                      display: 'block',
                      ml: '32px',
                      mt: 1,
                      fontWeight: 500,
                      color: ACCENT,
                      cursor: 'pointer',
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    {sys.action}
                  </Typography>
                )}
              </Paper>
            ))}
          </Box>
        </Box>

        {/* Column 2: Upload Setup */}
        <Box sx={{ display: 'flex', flexDirection: 'column', borderRight: `1px solid ${BORDER}` }}>
          <Box sx={{ px: 2.5, py: 2, borderBottom: `1px solid ${BORDER}`, bgcolor: BG_SECONDARY, flexShrink: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <FontAwesomeIcon icon={faRobot} style={{ fontSize: 14, color: TEXT_MUTED }} />
              <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: TEXT_MUTED }}>
                Upload Setup
              </Typography>
              <Typography variant="caption" sx={{ ml: 'auto', color: TEXT_MUTED }}>
                {completedTasks.size} / {visibleTaskIds.length} tasks
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: TEXT_MUTED, mt: 0.5, display: 'block' }}>
              Configure while AI processes
            </Typography>
          </Box>
          <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
            {/* Progress bars */}
            <Box sx={{ mb: 2.5 }}>
              {[
                { label: 'AI Processing', pct: Math.round(aiPct), barColor: ACCENT, animated: true },
                { label: 'File Configuration', pct: roomPct, barColor: GREEN, animated: false },
              ].map((bar) => (
                <Box key={bar.label} sx={{ mb: 1.5 }}>
                  <Stack direction="row" justifyContent="space-between" mb={0.75}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{bar.label}</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{bar.pct}%</Typography>
                  </Stack>
                  <Box sx={{ height: 4, bgcolor: alpha(moondust[900], 0.06), borderRadius: 0.5, overflow: 'hidden' }}>
                    <Box
                      sx={{
                        height: '100%',
                        width: `${bar.pct}%`,
                        bgcolor: bar.barColor,
                        borderRadius: 0.5,
                        transition: 'width 0.8s ease',
                        position: 'relative',
                        overflow: 'hidden',
                        ...(bar.animated && {
                          '&::after': {
                            content: '""',
                            position: 'absolute',
                            inset: 0,
                            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)',
                            animation: 'shimmer 2s ease-in-out infinite',
                          },
                        }),
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>

            {/* Setup tasks */}
            {visibleStaticTasks.length > 0 && (
              <Box mb={2.5}>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, display: 'block', mb: 1.5 }}
                >
                  Setup Tasks
                </Typography>
                {visibleStaticTasks.map((id) => {
                  const task = SETUP_TASKS.find((t) => t.id === id)!;
                  return <TaskCard key={id} task={task} onComplete={handleTaskComplete} />;
                })}
              </Box>
            )}

            {/* AI-generated suggestions */}
            {visibleDynamicTasks.length > 0 && (
              <Box>
                <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED }}
                  >
                    AI-Generated Suggestions
                  </Typography>
                  <Box
                    sx={{
                      fontSize: 9,
                      fontWeight: 600,
                      px: 0.75,
                      py: 0.25,
                      borderRadius: 0.375,
                      bgcolor: ACCENT_SOFT,
                      color: 'text.secondary',
                    }}
                  >
                    Based on analysis
                  </Box>
                </Stack>
                {visibleDynamicTasks.map((id) => {
                  const task = SETUP_TASKS.find((t) => t.id === id)!;
                  return <TaskCard key={id} task={task} onComplete={handleTaskComplete} />;
                })}
              </Box>
            )}

            {visibleTaskIds.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 28, color: TEXT_MUTED, opacity: 0.5, marginBottom: 12, display: 'block', margin: '0 auto 12px' }} />
                <Typography variant="body2" sx={{ fontWeight: 500, color: TEXT_MUTED, mb: 0.5 }}>
                  Preparing tasks...
                </Typography>
                <Typography variant="caption" sx={{ color: TEXT_MUTED, opacity: 0.7 }}>
                  Configuration steps will appear as AI processes your files
                </Typography>
              </Box>
            )}
          </Box>
        </Box>

        {/* Column 3: Discoveries */}
        <Box sx={{ display: 'flex', flexDirection: 'column', bgcolor: BG_SECONDARY }}>
          <Box sx={{ px: 2.5, py: 2, borderBottom: `1px solid ${BORDER}`, bgcolor: BG_SECONDARY, flexShrink: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <FontAwesomeIcon icon={faLightbulb} style={{ fontSize: 14, color: TEXT_MUTED }} />
              <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: TEXT_MUTED }}>
                Discoveries
              </Typography>
              {discoveries.length > 0 && (
                <Box
                  sx={{
                    ml: 'auto',
                    bgcolor: ACCENT,
                    color: '#fff',
                    fontSize: 10,
                    fontWeight: 600,
                    px: 0.875,
                    py: 0.25,
                    borderRadius: 10,
                    minWidth: 20,
                    textAlign: 'center',
                  }}
                >
                  {discoveries.length}
                </Box>
              )}
            </Stack>
            <Typography variant="caption" sx={{ color: TEXT_MUTED, mt: 0.5, display: 'block' }}>
              AI insights as they're found
            </Typography>
          </Box>
          <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
            {discoveries.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 32, color: TEXT_MUTED, opacity: 0.5, display: 'block', margin: '0 auto 12px' }} />
                <Typography variant="body2" sx={{ fontWeight: 500, color: TEXT_MUTED, mb: 0.5 }}>
                  Scanning documents...
                </Typography>
                <Typography variant="caption" sx={{ color: TEXT_MUTED, opacity: 0.7 }}>
                  Insights will appear here as AI analyses your files
                </Typography>
              </Box>
            ) : (
              discoveries.map((item) => (
                <Paper
                  key={item.id}
                  variant="outlined"
                  sx={{
                    p: '14px 16px',
                    mb: 1,
                    borderColor: BORDER,
                    animation: 'slideInFeed 0.4s ease',
                    '@keyframes slideInFeed': {
                      from: { opacity: 0, transform: 'translateY(-10px)' },
                      to: { opacity: 1, transform: 'translateY(0)' },
                    },
                    '&:hover': { borderColor: BORDER_MED },
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                    <FontAwesomeIcon
                      icon={getDiscoveryIcon(item.iconKey)}
                      style={{ fontSize: 16, color: TEXT_MUTED }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: ACCENT }}
                    >
                      {item.type}
                    </Typography>
                    <Typography variant="caption" sx={{ color: TEXT_MUTED, ml: 'auto' }}>
                      Just now
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 0.5 }}>{item.title}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.5, display: 'block', mb: 1 }}>
                    {item.body}
                  </Typography>
                  {item.capability && (
                    <Stack direction="row" alignItems="flex-start" spacing={0.75} mb={1}>
                      <FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 14, color: TEXT_MUTED, marginTop: 1 }} />
                      <Typography variant="caption" sx={{ color: TEXT_MUTED, lineHeight: 1.4 }}>
                        {item.capability}
                      </Typography>
                    </Stack>
                  )}
                  {item.actions.length > 0 && (
                    <Stack direction="row" spacing={1} mt={0.5}>
                      {item.actions.map((action) => (
                        <Button
                          key={action}
                          size="small"
                          variant="outlined"
                          sx={{
                            fontSize: 11,
                            px: 1.25,
                            py: 0.5,
                            minHeight: 'unset',
                            color: 'text.secondary',
                            borderColor: BORDER_MED,
                            '&:hover': { bgcolor: ACCENT_SOFT, borderColor: alpha(moondust[900], 0.22), color: 'text.primary' },
                          }}
                        >
                          {action}
                        </Button>
                      ))}
                    </Stack>
                  )}
                </Paper>
              ))
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// ── Screen: Complete ───────────────────────────────────────────────────────────

function CompleteScreen({ projectName }: { projectName: string }) {
  const stats = [
    { value: '1,247', label: 'Documents' },
    { value: '18,400', label: 'Pages Indexed' },
    { value: '3,412', label: 'Entities Extracted' },
    { value: '156', label: 'Cross-References' },
    { value: '14', label: 'Categories' },
    { value: '4', label: 'Jurisdictions' },
  ];

  const capabilities = [
    'Semantic Search',
    'AI Assistant',
    'Auto-Redaction',
    'Translation',
    'Contract Analysis',
    'Relationship Map',
  ];

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 120px)',
        p: 5,
        bgcolor: BG_ALT,
        textAlign: 'center',
      }}
    >
      <Box sx={{ maxWidth: 580, width: '100%' }}>
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            bgcolor: GREEN_SOFT,
            border: `1.5px solid ${alpha(GREEN, 0.2)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 3,
            animation: 'completeAppear 0.8s ease',
            '@keyframes completeAppear': {
              '0%': { transform: 'scale(0)', opacity: 0 },
              '50%': { transform: 'scale(1.1)' },
              '100%': { transform: 'scale(1)', opacity: 1 },
            },
          }}
        >
          <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 32, color: GREEN }} />
        </Box>

        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          {projectName} is Ready
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4.5 }}>
          Your data room is fully prepared and AI-powered
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 1.5,
            mb: 3.5,
          }}
        >
          {stats.map((s) => (
            <Paper key={s.label} variant="outlined" sx={{ p: '18px 14px', borderColor: BORDER }}>
              <Typography sx={{ fontSize: 24, fontWeight: 700 }}>{s.value}</Typography>
              <Typography variant="caption" sx={{ color: TEXT_MUTED, mt: 0.25, display: 'block' }}>
                {s.label}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Stack direction="row" flexWrap="wrap" justifyContent="center" gap={1} mb={4.5}>
          {capabilities.map((cap) => (
            <Paper
              key={cap}
              variant="outlined"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.75,
                py: 0.75,
                borderRadius: 20,
                borderColor: BORDER,
                fontSize: 12,
                color: 'text.secondary',
              }}
            >
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: GREEN, flexShrink: 0 }} />
              {cap}
            </Paper>
          ))}
        </Stack>

        <Stack direction="row" spacing={1.5} justifyContent="center">
          <Button variant="contained" size="large" sx={{ px: 4, py: 1.75, borderRadius: '10px', fontSize: 15 }}>
            Open Data Room
          </Button>
          <Button variant="outlined" size="large" sx={{ px: 4, py: 1.75, borderRadius: '10px', fontSize: 15 }}>
            Invite Buyers
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function DealLauncher() {
  const [screen, setScreen] = useState<Screen>('drop');
  const [projectName, setProjectName] = useState('Project Falcon');
  const [selectedTier, setSelectedTier] = useState<Tier>('standard');

  return (
    <>
      {screen === 'drop' && (
        <DropZoneScreen
          projectName={projectName}
          onProjectNameChange={setProjectName}
          onNext={() => setScreen('briefing')}
        />
      )}
      {screen === 'briefing' && (
        <BriefingScreen projectName={projectName} onNext={() => setScreen('tiers')} />
      )}
      {screen === 'tiers' && (
        <TierSelectionScreen
          projectName={projectName}
          onNext={(tier) => { setSelectedTier(tier); setScreen('launch'); }}
        />
      )}
      {screen === 'launch' && (
        <LaunchWorkspace
          projectName={projectName}
          tier={selectedTier}
          onComplete={() => setScreen('complete')}
        />
      )}
      {screen === 'complete' && <CompleteScreen projectName={projectName} />}
    </>
  );
}
