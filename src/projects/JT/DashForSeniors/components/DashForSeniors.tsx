import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartBar,
  faFolderOpen,
  faComments,
  faFileLines,
  faUsers,
  faGrid2Plus,
  faBolt,
  faChevronUp,
  faArrowRight,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import {
  DatasitePrototypeShell,
  DatasiteAiButton,
  DatasiteAppSwitcher,
} from '~/shared/DatasitePrototypeShell';
import {
  moondust,
  amber,
  ruby,
  jade,
  citrine,
  tanzanite,
  turquoise,
  peridot,
  amethyst,
} from '~/theme/halo/theme';

// ─── Data (faithfully copied from source HTML) ────────────────────────────────

const projects = [
  {
    id: 1,
    name: 'Project Falcon',
    stage: 'Final Bids',
    daysActive: 47,
    health: 38,
    healthDelta: -8,
    engagement: 82,
    engDelta: 5,
    bidders: [
      { name: 'Krypton Capital',  score: 82, delta: 5,   views: 1240, logins: 34, questions: 18 },
      { name: 'Helium Partners',  score: 61, delta: -3,  views: 780,  logins: 21, questions: 9  },
      { name: 'Radon Group',      score: 29, delta: -14, views: 210,  logins: 4,  questions: 1  },
    ],
    qa:    { answered: 162, unanswered: 29, rejected: 10, overdue: 14 },
    docs:  763,
    ndas:  12,
    lois:  3,
    value: '$2.4B',
  },
  {
    id: 2,
    name: 'Project Halo',
    stage: 'Due Diligence',
    daysActive: 23,
    health: 67,
    healthDelta: 3,
    engagement: 74,
    engDelta: 12,
    bidders: [
      { name: 'Chlorine Ventures', score: 74, delta: 12, views: 890, logins: 28, questions: 22 },
      { name: 'Bromine Capital',   score: 68, delta: 2,  views: 640, logins: 19, questions: 11 },
    ],
    qa:    { answered: 88, unanswered: 12, rejected: 3, overdue: 4 },
    docs:  412,
    ndas:  8,
    lois:  2,
    value: '$890M',
  },
  {
    id: 3,
    name: 'Project Atlas',
    stage: 'Initial Bids',
    daysActive: 11,
    health: 85,
    healthDelta: 7,
    engagement: 91,
    engDelta: 9,
    bidders: [
      { name: 'Argon Holdings', score: 91, delta: 9,  views: 540, logins: 18, questions: 7 },
      { name: 'Neon Capital',   score: 88, delta: 4,  views: 490, logins: 15, questions: 5 },
      { name: 'Xenon Partners', score: 83, delta: -1, views: 380, logins: 12, questions: 3 },
    ],
    qa:    { answered: 34, unanswered: 3, rejected: 0, overdue: 0 },
    docs:  189,
    ndas:  6,
    lois:  0,
    value: '$1.1B',
  },
  {
    id: 4,
    name: 'Project Nova',
    stage: 'Preparation',
    daysActive: 4,
    health: 91,
    healthDelta: 11,
    engagement: 88,
    engDelta: 8,
    bidders: [
      { name: 'Cobalt Partners',  score: 88, delta: 8, views: 210, logins: 9, questions: 3 },
      { name: 'Lithium Capital',  score: 79, delta: 5, views: 140, logins: 6, questions: 1 },
    ],
    qa:    { answered: 12, unanswered: 1, rejected: 0, overdue: 0 },
    docs:  94,
    ndas:  4,
    lois:  0,
    value: '$560M',
  },
  {
    id: 5,
    name: 'Project Orion',
    stage: 'NDA / Outreach',
    daysActive: 2,
    health: 72,
    healthDelta: 0,
    engagement: 55,
    engDelta: 2,
    bidders: [
      { name: 'Titanium Group', score: 55, delta: 2, views: 60, logins: 3, questions: 0 },
    ],
    qa:    { answered: 2, unanswered: 2, rejected: 0, overdue: 0 },
    docs:  31,
    ndas:  2,
    lois:  0,
    value: '$340M',
  },
];

const analysts = [
  { name: 'Jaime Sommers', initials: 'JS', projects: ['Project Falcon', 'Project Halo'],  verified: 67, tasks: 31, lastActive: '1h ago',  status: 'active',   rank: 1 },
  { name: 'Steve Austin',  initials: 'SA', projects: ['Project Atlas'],                   verified: 42, tasks: 18, lastActive: '2h ago',  status: 'active',   rank: 2 },
  { name: 'Oscar Goldman', initials: 'OG', projects: ['Project Atlas', 'Project Halo'],   verified: 28, tasks: 15, lastActive: '3h ago',  status: 'active',   rank: 3 },
  { name: 'Rudy Wells',    initials: 'RW', projects: ['Project Falcon'],                  verified: 31, tasks: 24, lastActive: '4d ago',  status: 'inactive', rank: 4 },
];

const plgBanners = [
  {
    id: 'blueflame',
    name: 'BlueFlame AI',
    tagline: 'Agentic AI for dealmakers.',
    value: 'Resolve Q&A 3× faster with AI-drafted answers grounded in your documents.',
    cta: 'Add to Datasite AI',
    color: tanzanite[600],
    softBg: tanzanite[50],
    stat: '3×',
    statLabel: 'faster Q&A resolution',
  },
  {
    id: 'grata',
    name: 'Grata',
    tagline: 'Private market intelligence.',
    value: 'Your bidder pool is thin. Find qualified buyers before the process stalls.',
    cta: 'Explore companies',
    color: turquoise[600],
    softBg: turquoise[50],
    stat: '50k+',
    statLabel: 'private companies indexed',
  },
  {
    id: 'redact',
    name: 'Redact',
    tagline: 'Protect sensitive data.',
    value: '763 documents uploaded. Auto-redact PII and confidential terms before sharing.',
    cta: 'Try free',
    color: peridot[700],
    softBg: peridot[50],
    stat: '99%',
    statLabel: 'accuracy rate',
  },
  {
    id: 'sherpany',
    name: 'Sherpany',
    tagline: 'Board-ready meeting management.',
    value: 'Running 5 concurrent deals? Align your board faster with structured workflows.',
    cta: 'Try free',
    color: amethyst[600],
    softBg: amethyst[50],
    stat: '40%',
    statLabel: 'less meeting prep time',
  },
];

// ─── Colour helpers (score-based) ─────────────────────────────────────────────

function scoreColor(s: number) {
  if (s <= 50) return ruby[700];
  if (s <= 80) return citrine[600];
  return jade[700];
}
function scoreBg(s: number) {
  if (s <= 50) return ruby[50];
  if (s <= 80) return citrine[50];
  return jade[50];
}
function scoreBorder(s: number) {
  if (s <= 50) return ruby[200];
  if (s <= 80) return citrine[300];
  return jade[200];
}
function scoreLabel(s: number) {
  if (s <= 50) return 'Critical';
  if (s <= 80) return 'Needs attention';
  return 'On track';
}

// ─── SVG helpers ──────────────────────────────────────────────────────────────

interface DonutProps {
  value: number;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}

function Donut({ value, size = 120, stroke = 5, children }: DonutProps) {
  const r    = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const off  = circ - (value / 100) * circ;
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg
        width={size}
        height={size}
        style={{ transform: 'rotate(-90deg)', position: 'absolute', inset: 0 }}
      >
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={moondust[200]} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={scoreColor(value)}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={off}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <Box
        sx={{
          position:       'absolute',
          inset:          0,
          display:        'flex',
          flexDirection:  'column',
          alignItems:     'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

interface SparklineProps {
  data: number[];
  color: string;
}

function Sparkline({ data, color }: SparklineProps) {
  const w = 80, h = 24;
  const mn = Math.min(...data), mx = Math.max(...data), range = mx - mn || 1;
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - mn) / range) * h}`)
    .join(' ');
  return (
    <svg width={w} height={h}>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Reusable small pieces ────────────────────────────────────────────────────

interface ScoreChipProps {
  score: number;
  label?: string;
}

function ScoreChip({ score, label }: ScoreChipProps) {
  return (
    <Chip
      label={label ?? scoreLabel(score)}
      size="small"
      sx={{
        bgcolor:      scoreBg(score),
        color:        scoreColor(score),
        border:       `1px solid ${scoreBorder(score)}`,
        fontWeight:   600,
        fontSize:     10.5,
        height:       22,
        borderRadius: '100px',
        '& .MuiChip-label': { px: '8px' },
      }}
    />
  );
}

// ─── AI Credits chip ─────────────────────────────────────────────────────────

function AiCreditsChip() {
  return (
    <Box
      sx={{
        display:      'flex',
        alignItems:   'center',
        gap:          '4px',
        bgcolor:      citrine[50],
        border:       `1px solid ${citrine[300]}`,
        borderRadius: '100px',
        px:           '10px',
        py:           '3px',
        fontSize:     11,
        color:        citrine[700],
        fontWeight:   600,
        whiteSpace:   'nowrap',
      }}
    >
      <FontAwesomeIcon icon={faBolt} style={{ fontSize: 10, color: citrine[700] }} />
      <span>340 AI credits</span>
    </Box>
  );
}

// ─── Nav items ────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { label: 'Dashboard',    icon: <FontAwesomeIcon icon={faChartBar}   style={{ fontSize: 16 }} />, active: true  },
  { label: 'Projects',     icon: <FontAwesomeIcon icon={faFolderOpen} style={{ fontSize: 16 }} />                },
  { label: 'Q&A',          icon: <FontAwesomeIcon icon={faComments}   style={{ fontSize: 16 }} />                },
  { label: 'Documents',    icon: <FontAwesomeIcon icon={faFileLines}  style={{ fontSize: 16 }} />                },
  { label: 'Team',         icon: <FontAwesomeIcon icon={faUsers}      style={{ fontSize: 16 }} />                },
  { label: 'Marketplace',  icon: <FontAwesomeIcon icon={faGrid2Plus}  style={{ fontSize: 16 }} />                },
];

// ─── Project card ─────────────────────────────────────────────────────────────

interface ProjectCardProps {
  proj: typeof projects[number];
  selected: boolean;
  onSelect: (id: number) => void;
  onMessage: (target: MessageTarget) => void;
}

function ProjectCard({ proj, selected, onSelect, onMessage }: ProjectCardProps) {
  const [flipped, setFlipped] = useState(false);

  const col = scoreColor(proj.health);
  const bg  = scoreBg(proj.health);
  const bdr = scoreBorder(proj.health);

  const qaTotal = proj.qa.answered + proj.qa.unanswered + proj.qa.rejected;
  const qaRate  = Math.round((proj.qa.answered / qaTotal) * 100);

  function handleClick(e: React.MouseEvent) {
    e.stopPropagation();
    setFlipped(f => !f);
    if (!flipped) onSelect(proj.id);
  }

  return (
    <Box
      sx={{
        flexShrink:    0,
        width:         190,
        height:        440,
        scrollSnapAlign: 'start',
        perspective:   '1000px',
        cursor:        'pointer',
      }}
      onClick={handleClick}
    >
      <Box
        sx={{
          position:       'relative',
          width:          '100%',
          height:         '100%',
          transformStyle: 'preserve-3d',
          transition:     'transform 0.55s cubic-bezier(0.4,0.2,0.2,1)',
          transform:      flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front */}
        <Box
          sx={{
            position:             'absolute',
            inset:                0,
            borderRadius:         2,
            p:                    '18px 16px 14px',
            backfaceVisibility:   'hidden',
            WebkitBackfaceVisibility: 'hidden',
            display:              'flex',
            flexDirection:        'column',
            alignItems:           'center',
            textAlign:            'center',
            border:               `1px solid ${selected && !flipped ? amber[200] : moondust[200]}`,
            bgcolor:              selected && !flipped ? moondust[50] : 'background.paper',
            overflow:             'hidden',
            gap:                  '14px',
          }}
        >
          <ScoreChip score={proj.health} />
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>{proj.name}</Typography>
            <Typography sx={{ color: moondust[400], fontSize: 11, mt: '3px' }}>{proj.stage}</Typography>
            <Typography sx={{ color: moondust[400], fontSize: 11, mt: '1px' }}>{proj.daysActive}d active · {proj.docs} docs</Typography>
          </Box>
          <Box sx={{ width: '100%', height: '1px', bgcolor: moondust[200] }} />
          <Box>
            <Typography sx={{ fontSize: 10, color: moondust[400], textTransform: 'uppercase', letterSpacing: '0.07em', mb: '4px' }}>Deal Health</Typography>
            <Donut value={proj.health} size={80} stroke={5}>
              <Typography sx={{ fontSize: 22, fontWeight: 800, color: col, lineHeight: 1, fontFamily: 'Georgia, serif' }}>{proj.health}</Typography>
            </Donut>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px', mt: '4px' }}>
              <Typography sx={{ fontSize: 13, color: col }}>{proj.healthDelta >= 0 ? '↑' : '↓'}</Typography>
              <Typography sx={{ fontSize: 12, color: col, fontWeight: 600, fontFamily: 'Georgia, serif' }}>{Math.abs(proj.healthDelta)}pts</Typography>
            </Box>
          </Box>
          <Box>
            <Typography sx={{ fontSize: 10, color: moondust[400], textTransform: 'uppercase', letterSpacing: '0.07em', mb: '4px' }}>Top Bidder</Typography>
            <Typography sx={{ fontSize: 11, color: moondust[500], mb: '4px', fontWeight: 500 }}>{proj.bidders[0].name}</Typography>
            <Typography sx={{ fontSize: 30, fontWeight: 800, color: scoreColor(proj.engagement), lineHeight: 1, fontFamily: 'Georgia, serif' }}>{proj.engagement}%</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px', mt: '4px' }}>
              <Typography sx={{ fontSize: 13, color: scoreColor(proj.engagement) }}>{proj.engDelta >= 0 ? '↑' : '↓'}</Typography>
              <Typography sx={{ fontSize: 12, color: scoreColor(proj.engagement), fontWeight: 600, fontFamily: 'Georgia, serif' }}>{Math.abs(proj.engDelta)}pts</Typography>
            </Box>
          </Box>
          <Box sx={{ flex: 1 }} />
          <Button
            variant="outlined"
            size="small"
            fullWidth
            onClick={e => { e.stopPropagation(); onMessage({ type: 'broadcast', project: proj.name }); }}
            sx={{ mt: '10px', color: moondust[500], borderColor: moondust[200] }}
          >
            Schedule meeting
          </Button>
        </Box>

        {/* Back */}
        <Box
          sx={{
            position:             'absolute',
            inset:                0,
            borderRadius:         2,
            p:                    '18px 16px 14px',
            backfaceVisibility:   'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform:            'rotateY(180deg)',
            bgcolor:              bg,
            border:               `1px solid ${bdr}`,
            display:              'flex',
            flexDirection:        'column',
            alignItems:           'flex-start',
            textAlign:            'left',
            overflow:             'hidden',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%', mb: '12px' }}>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{proj.name}</Typography>
              <Typography sx={{ fontSize: 11, color: moondust[500], mt: '2px' }}>{proj.stage}</Typography>
            </Box>
            <Chip
              label={proj.value}
              size="small"
              sx={{ bgcolor: 'background.paper', border: `1px solid ${bdr}`, color: col, fontWeight: 700, fontSize: 11, borderRadius: '100px', '& .MuiChip-label': { px: '8px' } }}
            />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', width: '100%', mb: '10px' }}>
            {[
              { label: 'Documents',  val: proj.docs,          unit: ''  },
              { label: 'NDAs Signed',val: proj.ndas,          unit: ''  },
              { label: 'LOIs',       val: proj.lois,          unit: ''  },
              { label: 'Bidders',    val: proj.bidders.length, unit: '' },
              { label: 'Q&A Rate',   val: qaRate,             unit: '%' },
              { label: 'Days Active',val: proj.daysActive,    unit: 'd' },
            ].map((s, i) => (
              <Box key={i} sx={{ bgcolor: 'rgba(255,255,255,0.6)', borderRadius: 1, p: '8px 10px', border: `1px solid ${bdr}` }}>
                <Typography sx={{ fontSize: 10, color: moondust[500], mb: '2px' }}>{s.label}</Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 800, color: col, lineHeight: 1, fontFamily: 'Georgia, serif' }}>{s.val}{s.unit}</Typography>
              </Box>
            ))}
          </Box>
          <Typography sx={{ fontSize: 10, color: moondust[500], fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', mb: '6px' }}>Bidders</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px', width: '100%' }}>
            {proj.bidders.map((b, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: 'rgba(255,255,255,0.6)', borderRadius: '7px', p: '5px 9px', border: `1px solid ${bdr}` }}>
                <Typography sx={{ fontSize: 11, fontWeight: 500 }}>{b.name}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: scoreColor(b.score), fontFamily: 'Georgia, serif' }}>{b.score}%</Typography>
                  <Typography sx={{ fontSize: 11, color: scoreColor(b.score) }}>{b.delta >= 0 ? '↑' : '↓'}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
          <Box sx={{ mt: 'auto', pt: '10px', width: '100%', fontSize: 10, color: moondust[500], textAlign: 'center' }}>
            <Typography sx={{ fontSize: 10, color: moondust[400] }}>Tap to flip back</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// ─── Message dialog state type ────────────────────────────────────────────────

interface MessageTarget {
  type: 'broadcast' | '1:1';
  project?: string;
  name?: string;
  kudos?: boolean;
  meeting?: boolean;
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function DashForSeniors() {
  const [selectedProject,   setSelectedProject]   = useState(1);
  const [briefingOpen,      setBriefingOpen]      = useState(true);
  const [dismissedBanners,  setDismissedBanners]  = useState<string[]>([]);
  const [messageTarget,     setMessageTarget]     = useState<MessageTarget | null>(null);
  const [messageText,       setMessageText]       = useState('');
  const [messageSent,       setMessageSent]       = useState(false);
  const [trialModal,        setTrialModal]        = useState<typeof plgBanners[number] | null>(null);

  const p = projects.find(x => x.id === selectedProject) ?? projects[0];
  const visibleBanners = plgBanners.filter(b => !dismissedBanners.includes(b.id)).slice(0, 2);

  const urgentItems = [
    { label: `Project Falcon — Deal Health critical at ${projects[0].health}`, color: ruby[700],    project: 1 },
    { label: `Q&A — ${projects[0].qa.overdue} responses overdue >48hrs on Project Falcon`,          color: citrine[600], project: 1 },
    { label: `Radon Group engagement down 14pts — churn risk`,                                       color: ruby[700],    project: 1 },
    { label: `Rudy Wells inactive for 4 days on Project Falcon`,                                     color: citrine[600], project: 1 },
  ];

  const avatarColors = [turquoise[600], tanzanite[600], peridot[700], amethyst[600]];

  function sendMessage() {
    setMessageSent(true);
    setTimeout(() => {
      setMessageTarget(null);
      setMessageSent(false);
      setMessageText('');
    }, 1800);
  }

  const qaUnansweredSamples = [
    { q: 'Can you provide an overview of the target\'s revenue recognition policy?',   age: '52h', urgent: true  },
    { q: 'What are the key terms of the material contracts listed in Schedule B?',      age: '49h', urgent: true  },
    { q: 'Please confirm the total headcount as of the most recent quarter end.',       age: '31h', urgent: false },
    { q: 'Are there any pending or threatened litigation matters not disclosed?',        age: '18h', urgent: false },
  ];

  return (
    <DatasitePrototypeShell
      user={{ name: 'Desmond Clarke', initials: 'DC' }}
      projectName="Portfolio"
      navItems={NAV_ITEMS}
      topBarActions={
        <>
          <AiCreditsChip />
          <DatasiteAiButton />
          <DatasiteAppSwitcher />
        </>
      }
    >
      {/* ── Scrollable content ── */}
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>

        {/* 1. Greeting header */}
        <Box>
          <Typography variant="overline" sx={{ color: moondust[400], fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', mb: '4px' }}>
            Wednesday, 4 March 2026
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: '6px' }}>
            Good morning, Desmond.
          </Typography>
          <Typography variant="body2" sx={{ color: moondust[500] }}>
            {'It\'s a pleasant day in Sydney — partly sunny and '}
            <span style={{ fontFamily: 'Georgia, serif' }}>26°C</span>
            {'. A good morning to close some deals.'}
          </Typography>
        </Box>

        {/* 2. Priority Briefing */}
        <Paper
          variant="outlined"
          sx={{ p: 2.5, borderColor: moondust[200] }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="overline"
                sx={{ fontSize: 10.5, color: moondust[400], textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', mb: '2px' }}
              >
                Priority Briefing
              </Typography>
              <Typography variant="body2" sx={{ color: moondust[500] }}>
                You have{' '}
                <Box component="span" sx={{ color: ruby[700], fontWeight: 700 }}>4 items</Box>
                {' '}that need your attention across 5 active projects.
              </Typography>
            </Box>
            <Stack direction="row" alignItems="center" spacing={1} flexShrink={0}>
              <Chip
                label="4 items"
                size="small"
                sx={{ bgcolor: ruby[50], color: ruby[700], border: `1px solid ${ruby[200]}`, fontWeight: 700, fontSize: 10.5, borderRadius: '100px', '& .MuiChip-label': { px: '8px' } }}
              />
              <Chip
                label="Action required"
                size="small"
                sx={{ bgcolor: ruby[50], color: ruby[700], border: `1px solid ${ruby[200]}`, fontWeight: 600, fontSize: 10.5, borderRadius: '100px', '& .MuiChip-label': { px: '8px' } }}
              />
              <Tooltip title={briefingOpen ? 'Collapse' : 'Expand'}>
                <IconButton
                  size="small"
                  onClick={() => setBriefingOpen(o => !o)}
                  sx={{
                    transform:  briefingOpen ? 'rotate(0deg)' : 'rotate(180deg)',
                    transition: 'transform 0.2s ease',
                  }}
                >
                  <FontAwesomeIcon icon={faChevronUp} style={{ fontSize: 13 }} />
                </IconButton>
              </Tooltip>
            </Stack>
          </Box>
          <Collapse in={briefingOpen}>
            <Stack spacing={1} sx={{ mt: 2 }}>
              {urgentItems.map((item, i) => (
                <Box
                  key={i}
                  onClick={() => setSelectedProject(item.project)}
                  sx={{
                    display:     'flex',
                    alignItems:  'center',
                    gap:         '10px',
                    p:           '9px 12px',
                    bgcolor:     moondust[50],
                    borderRadius: 1,
                    cursor:      'pointer',
                    border:      `1px solid ${moondust[200]}`,
                    '&:hover':   { bgcolor: moondust[100] },
                  }}
                >
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: item.color, flexShrink: 0 }} />
                  <Typography variant="body2" sx={{ flex: 1 }}>{item.label}</Typography>
                  <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 11, color: moondust[400] }} />
                </Box>
              ))}
            </Stack>
          </Collapse>
        </Paper>

        {/* 3. Portfolio Overview */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Typography variant="overline" sx={{ fontSize: 10.5, color: moondust[400], textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Portfolio Overview
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<FontAwesomeIcon icon={faBolt} style={{ fontSize: 11 }} />}
              sx={{ fontSize: 11, color: amber[600], borderColor: amber[200], bgcolor: amber[50], '&:hover': { bgcolor: amber[100], borderColor: amber[300] } }}
            >
              Ask AI
            </Button>
          </Box>
          <Box
            sx={{
              display:         'flex',
              gap:             '12px',
              overflowX:       'auto',
              pb:              1,
              scrollSnapType:  'x mandatory',
              '&::-webkit-scrollbar': { height: 4 },
              '&::-webkit-scrollbar-thumb': { bgcolor: moondust[200], borderRadius: '4px' },
            }}
          >
            {projects.map(proj => (
              <ProjectCard
                key={proj.id}
                proj={proj}
                selected={selectedProject === proj.id}
                onSelect={setSelectedProject}
                onMessage={setMessageTarget}
              />
            ))}
          </Box>
        </Box>

        {/* 4. Two-column: Bidder Engagement + Deal Health */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          {/* Bidder Engagement */}
          <Paper variant="outlined" sx={{ p: 2.5, borderColor: moondust[200] }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box>
                <Typography variant="overline" sx={{ fontSize: 10.5, color: moondust[400], textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' }}>Bidder Engagement</Typography>
                <Typography variant="caption" sx={{ color: moondust[400] }}>{p.name}</Typography>
              </Box>
              <Typography variant="caption" sx={{ color: moondust[400] }}>Updated 8 min ago</Typography>
            </Box>
            {p.bidders.map((b, i) => {
              const spark = [b.score - b.delta * 4, b.score - b.delta * 3, b.score - b.delta * 2, b.score - b.delta, b.score]
                .map(v => Math.max(0, Math.min(100, v)));
              return (
                <Box
                  key={i}
                  sx={{
                    display:     'flex',
                    alignItems:  'center',
                    gap:         '10px',
                    py:          '12px',
                    borderTop:   i > 0 ? `1px solid ${moondust[200]}` : 'none',
                  }}
                >
                  <Donut value={b.score} size={115} stroke={4}>
                    <Typography sx={{ fontSize: 22, fontWeight: 800, color: scoreColor(b.score), lineHeight: 1, fontFamily: 'Georgia, serif' }}>{b.score}</Typography>
                    <Typography sx={{ fontSize: 9, color: moondust[400] }}>%</Typography>
                  </Donut>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 600, fontSize: 12.5 }}>{b.name}</Typography>
                    <Typography sx={{ color: moondust[400], fontSize: 10.5, mt: '1px' }}>{b.views} views · {b.logins} logins · {b.questions} Q&As</Typography>
                    {b.score <= 50 && (
                      <Typography sx={{ color: ruby[700], fontSize: 10.5, mt: '3px', fontWeight: 500 }}>
                        ⚠ Churn risk — recommend intervention
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography sx={{ fontSize: 11, color: scoreColor(b.score), fontWeight: 600, fontFamily: 'Georgia, serif' }}>
                      {b.delta > 0 ? '↑' : '↓'} {Math.abs(b.delta)}pts
                    </Typography>
                    <Sparkline data={spark} color={scoreColor(b.score)} />
                  </Box>
                </Box>
              );
            })}
          </Paper>

          {/* Deal Health */}
          <Paper variant="outlined" sx={{ p: 2.5, borderColor: moondust[200] }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box>
                <Typography variant="overline" sx={{ fontSize: 10.5, color: moondust[400], textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' }}>Deal Health</Typography>
                <Typography variant="caption" sx={{ color: moondust[400] }}>{p.name}</Typography>
              </Box>
              <Typography variant="caption" sx={{ color: moondust[400] }}>Updated 8 min ago</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mb: 2.5 }}>
              <Donut value={p.health} size={176} stroke={5}>
                <Typography sx={{ fontSize: 42, fontWeight: 800, color: scoreColor(p.health), lineHeight: 1, fontFamily: 'Georgia, serif' }}>{p.health}</Typography>
                <Typography sx={{ fontSize: 11, color: moondust[400] }}>/ 100</Typography>
              </Donut>
              <Box>
                <ScoreChip score={p.health} />
                <Typography sx={{ color: scoreColor(p.health), fontSize: 11.5, fontWeight: 600, mt: 1, fontFamily: 'Georgia, serif' }}>
                  {p.healthDelta > 0 ? '↑' : '↓'} {Math.abs(p.healthDelta)}pts vs last week
                </Typography>
                <Typography sx={{ color: moondust[400], fontSize: 11, mt: '4px' }}>{p.stage} · Day {p.daysActive}</Typography>
              </Box>
            </Box>
            {[
              { label: 'Bidder participation',  val: p.health <= 50 ? 32 : p.health <= 80 ? 61 : 88 },
              { label: 'Diligence completion',  val: p.health <= 50 ? 44 : p.health <= 80 ? 73 : 91 },
              { label: 'Q&A resolution rate',   val: p.health <= 50 ? 28 : p.health <= 80 ? 66 : 85 },
            ].map((row, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: '7px' }}>
                <Typography sx={{ fontSize: 11, color: moondust[500], width: 140 }}>{row.label}</Typography>
                <Box sx={{ flex: 1, height: 3, bgcolor: moondust[200], borderRadius: '3px', overflow: 'hidden' }}>
                  <Box sx={{ width: `${row.val}%`, height: '100%', bgcolor: scoreColor(row.val), borderRadius: '3px', transition: 'width 1s ease' }} />
                </Box>
                <Typography sx={{ fontSize: 11, color: scoreColor(row.val), fontWeight: 600, width: 28, textAlign: 'right', fontFamily: 'Georgia, serif' }}>{row.val}</Typography>
              </Box>
            ))}
            <Button
              variant="outlined"
              fullWidth
              size="small"
              sx={{ mt: 1.5, color: amber[600], borderColor: amber[200], bgcolor: amber[50], '&:hover': { bgcolor: amber[100], borderColor: amber[300] } }}
            >
              See recommended actions →
            </Button>
          </Paper>
        </Box>

        {/* 5. Q&A Activity */}
        <Paper variant="outlined" sx={{ p: 2.5, borderColor: moondust[200] }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="overline" sx={{ fontSize: 10.5, color: moondust[400], textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' }}>Q&A Activity</Typography>
              <Typography variant="caption" sx={{ color: moondust[400] }}>{p.name}</Typography>
            </Box>
            <Stack direction="row" alignItems="center" spacing={1}>
              {p.qa.overdue > 0 && (
                <Chip
                  label={`⚠ ${p.qa.overdue} overdue`}
                  size="small"
                  sx={{ bgcolor: ruby[50], color: ruby[700], border: `1px solid ${ruby[200]}`, fontWeight: 600, fontSize: 10.5, borderRadius: '100px', '& .MuiChip-label': { px: '8px' } }}
                />
              )}
            </Stack>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
            {/* Left: donut + legend */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Donut value={Math.round((p.qa.answered / (p.qa.answered + p.qa.unanswered + p.qa.rejected)) * 100)} size={160} stroke={4}>
                <Typography sx={{ fontSize: 34, fontWeight: 800, color: 'text.primary', lineHeight: 1, fontFamily: 'Georgia, serif' }}>
                  {Math.round((p.qa.answered / (p.qa.answered + p.qa.unanswered + p.qa.rejected)) * 100)}
                </Typography>
                <Typography sx={{ fontSize: 10, color: moondust[400] }}>% resolved</Typography>
              </Donut>
              <Stack spacing={1} alignItems="flex-start">
                {[
                  { label: 'Answered',   val: p.qa.answered,   color: jade[700]    },
                  { label: 'Unanswered', val: p.qa.unanswered, color: citrine[600] },
                  { label: 'Rejected',   val: p.qa.rejected,   color: ruby[700]    },
                ].map((s, i) => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: s.color, flexShrink: 0 }} />
                    <Typography sx={{ fontSize: 20, fontWeight: 800, color: s.color, lineHeight: 1, minWidth: 32, fontFamily: 'Georgia, serif' }}>{s.val}</Typography>
                    <Typography sx={{ fontSize: 11, color: moondust[400] }}>{s.label}</Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
            {/* Right: unanswered list */}
            <Box sx={{ borderLeft: `1px solid ${moondust[200]}`, pl: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography sx={{ fontSize: 11, color: moondust[400], fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', mb: '2px' }}>
                Unanswered Questions
              </Typography>
              {p.qa.unanswered === 0 ? (
                <Typography sx={{ color: jade[700], fontSize: 12, fontWeight: 500, mt: '4px' }}>✓ No unanswered questions</Typography>
              ) : (
                <>
                  {qaUnansweredSamples.slice(0, Math.min(p.qa.unanswered, 4)).map((item, i) => (
                    <Box
                      key={i}
                      sx={{
                        display:     'flex',
                        alignItems:  'flex-start',
                        justifyContent: 'space-between',
                        gap:         '10px',
                        p:           '9px 10px',
                        bgcolor:     item.urgent ? ruby[50] : moondust[50],
                        border:      `1px solid ${item.urgent ? ruby[200] : moondust[200]}`,
                        borderRadius: 1,
                      }}
                    >
                      <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontSize: 11.5, lineHeight: 1.45 }}>{item.q}</Typography>
                        <Typography sx={{ fontSize: 10, color: item.urgent ? ruby[700] : moondust[400], mt: '4px', fontWeight: item.urgent ? 600 : 400 }}>
                          {item.urgent ? '⚠ ' : ''}{item.age} ago
                        </Typography>
                      </Box>
                      <Button
                        size="small"
                        variant="contained"
                        sx={{ flexShrink: 0, bgcolor: amber[600], color: 'white', fontSize: 10.5, fontWeight: 700, px: '10px', py: '4px', '&:hover': { bgcolor: amber[700] }, whiteSpace: 'nowrap' }}
                      >
                        Draft answer
                      </Button>
                    </Box>
                  ))}
                  {p.qa.unanswered > 4 && (
                    <Typography sx={{ fontSize: 11.5, color: amber[600], fontWeight: 600, cursor: 'pointer', mt: '2px' }}>
                      + {p.qa.unanswered - 4} more unanswered →
                    </Typography>
                  )}
                </>
              )}
            </Box>
          </Box>
        </Paper>

        {/* 6. Team Activity */}
        <Paper variant="outlined" sx={{ p: 2.5, borderColor: moondust[200] }}>
          <Typography variant="overline" sx={{ fontSize: 10.5, color: moondust[400], textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', mb: 2 }}>
            Team Activity
          </Typography>
          <Stack spacing={1}>
            {analysts.map((a, i) => {
              const isTop      = a.rank === 1;
              const isInactive = a.status === 'inactive';
              const avatarBg   = avatarColors[i];
              return (
                <Box
                  key={i}
                  sx={{
                    display:    'flex',
                    alignItems: 'center',
                    gap:        '12px',
                    p:          '11px 13px',
                    bgcolor:    moondust[50],
                    border:     `1px solid ${isInactive ? citrine[300] : moondust[200]}`,
                    borderRadius: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width:          34,
                      height:         34,
                      borderRadius:   '50%',
                      bgcolor:        avatarBg,
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      fontSize:       12,
                      fontWeight:     700,
                      color:          'white',
                      flexShrink:     0,
                    }}
                  >
                    {a.initials}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontWeight: 600, fontSize: 12.5 }}>{a.name}</Typography>
                      {isTop && (
                        <Chip label="Top performer" size="small" sx={{ bgcolor: jade[50], color: jade[700], border: `1px solid ${jade[200]}`, fontWeight: 600, fontSize: 10, borderRadius: '100px', height: 20, '& .MuiChip-label': { px: '8px' } }} />
                      )}
                      {isInactive && (
                        <Chip label="Inactive 4d" size="small" sx={{ bgcolor: citrine[50], color: citrine[700], border: `1px solid ${citrine[300]}`, fontWeight: 600, fontSize: 10, borderRadius: '100px', height: 20, '& .MuiChip-label': { px: '8px' } }} />
                      )}
                    </Box>
                    <Typography sx={{ color: moondust[400], fontSize: 11, mt: '2px' }}>{a.projects.join(', ')}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                    <Box sx={{ textAlign: 'center', minWidth: 44 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 16, fontFamily: 'Georgia, serif' }}>{a.verified}</Typography>
                      <Typography sx={{ fontSize: 10, color: moondust[400] }}>Verified</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'center', minWidth: 44 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 16, fontFamily: 'Georgia, serif' }}>{a.tasks}</Typography>
                      <Typography sx={{ fontSize: 10, color: moondust[400] }}>Tasks</Typography>
                    </Box>
                  </Box>
                  <Typography sx={{ fontSize: 11, color: isInactive ? citrine[600] : jade[700], minWidth: 56, textAlign: 'right' }}>{a.lastActive}</Typography>
                  {isTop && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setMessageTarget({ type: '1:1', name: a.name, kudos: true })}
                      sx={{ bgcolor: jade[50], color: jade[700], borderColor: jade[200], '&:hover': { bgcolor: jade[100], borderColor: jade[200] }, whiteSpace: 'nowrap' }}
                    >
                      Send Kudos
                    </Button>
                  )}
                  {isInactive && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setMessageTarget({ type: '1:1', name: a.name, meeting: true })}
                      sx={{ bgcolor: citrine[50], color: citrine[700], borderColor: citrine[300], '&:hover': { bgcolor: citrine[100], borderColor: citrine[300] }, whiteSpace: 'nowrap' }}
                    >
                      Schedule Meeting
                    </Button>
                  )}
                  {!isTop && !isInactive && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setMessageTarget({ type: '1:1', name: a.name })}
                      sx={{ color: moondust[500], borderColor: moondust[200], whiteSpace: 'nowrap' }}
                    >
                      Message
                    </Button>
                  )}
                </Box>
              );
            })}
          </Stack>
        </Paper>

        {/* 7. PLG Banners */}
        {visibleBanners.length > 0 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            {visibleBanners.map(b => (
              <Paper
                key={b.id}
                variant="outlined"
                sx={{
                  borderColor: `${b.color}44`,
                  position:    'relative',
                  background:  `linear-gradient(135deg, ${b.softBg} 0%, #FFFFFF 60%)`,
                  minHeight:   160,
                  p:           2.5,
                }}
              >
                <IconButton
                  size="small"
                  onClick={() => setDismissedBanners(d => [...d, b.id])}
                  sx={{ position: 'absolute', top: 10, right: 10, color: moondust[400] }}
                >
                  <FontAwesomeIcon icon={faXmark} style={{ fontSize: 13 }} />
                </IconButton>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1.5 }}>
                  <Box
                    sx={{
                      width:          48,
                      height:         48,
                      borderRadius:   '12px',
                      bgcolor:        b.color,
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      flexShrink:     0,
                    }}
                  >
                    <FontAwesomeIcon icon={faBolt} style={{ fontSize: 18, color: 'white' }} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: b.color }}>{b.name}</Typography>
                    <Typography sx={{ fontSize: 11, color: moondust[400] }}>{b.tagline}</Typography>
                  </Box>
                </Box>
                <Box
                  sx={{
                    display:      'flex',
                    alignItems:   'center',
                    gap:          '10px',
                    mb:           1.5,
                    p:            '8px 12px',
                    bgcolor:      `${b.color}14`,
                    borderRadius: 1,
                    border:       `1px solid ${b.color}33`,
                  }}
                >
                  <Typography sx={{ fontSize: 24, fontWeight: 800, color: b.color, lineHeight: 1, fontFamily: 'Georgia, serif' }}>{b.stat}</Typography>
                  <Typography sx={{ fontSize: 11, color: moondust[500], lineHeight: 1.3 }}>{b.statLabel}</Typography>
                </Box>
                <Typography sx={{ fontSize: 12, color: moondust[500], mb: 2, lineHeight: 1.55 }}>{b.value}</Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => setTrialModal(b)}
                    sx={{ bgcolor: b.color, '&:hover': { bgcolor: b.color, opacity: 0.9 }, color: 'white', fontSize: 11.5, fontWeight: 700 }}
                  >
                    {b.cta}
                  </Button>
                  <Button
                    size="small"
                    variant="text"
                    sx={{ color: moondust[400], fontSize: 11.5 }}
                  >
                    Learn more
                  </Button>
                </Stack>
              </Paper>
            ))}
          </Box>
        )}
      </Box>

      {/* ── Message / Kudos / Broadcast dialog ── */}
      <Dialog
        open={!!messageTarget}
        onClose={() => { setMessageTarget(null); setMessageText(''); setMessageSent(false); }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {messageTarget?.kudos    ? 'Send Kudos'
           : messageTarget?.meeting ? 'Schedule Meeting'
           : messageTarget?.type === '1:1' ? `Message ${messageTarget?.name}`
           : `Broadcast — ${messageTarget?.project}`}
        </DialogTitle>
        <DialogContent>
          {messageSent ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <Typography sx={{ fontSize: 28, mb: 1 }}>✓</Typography>
              <Typography sx={{ color: jade[700], fontWeight: 600 }}>
                {messageTarget?.kudos ? 'Kudos sent!' : messageTarget?.meeting ? 'Meeting requested!' : 'Message sent'}
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5} sx={{ pt: 1 }}>
              {messageTarget?.type === 'broadcast' && (
                <Box sx={{ bgcolor: citrine[50], border: `1px solid ${citrine[300]}`, borderRadius: 1, p: '8px 12px' }}>
                  <Typography variant="caption" sx={{ color: citrine[700] }}>This message will be sent to all analysts on {messageTarget.project}</Typography>
                </Box>
              )}
              {messageTarget?.kudos && (
                <Box sx={{ bgcolor: jade[50], border: `1px solid ${jade[200]}`, borderRadius: 1, p: '8px 12px' }}>
                  <Typography variant="caption" sx={{ color: jade[700] }}>Recognise {messageTarget.name}'s outstanding performance this week.</Typography>
                </Box>
              )}
              {messageTarget?.meeting && (
                <Box sx={{ bgcolor: citrine[50], border: `1px solid ${citrine[300]}`, borderRadius: 1, p: '8px 12px' }}>
                  <Typography variant="caption" sx={{ color: citrine[700] }}>{messageTarget.name} has been inactive for 4 days. Schedule a check-in.</Typography>
                </Box>
              )}
              <TextField
                multiline
                rows={3}
                fullWidth
                value={messageText}
                onChange={e => setMessageText(e.target.value)}
                placeholder={
                  messageTarget?.kudos   ? 'Write a personal note…'
                  : messageTarget?.meeting ? 'Suggest a time or agenda…'
                  : 'Type your message…'
                }
                variant="outlined"
                size="small"
              />
            </Stack>
          )}
        </DialogContent>
        {!messageSent && (
          <DialogActions>
            <Button
              variant="outlined"
              size="small"
              onClick={() => { setMessageTarget(null); setMessageText(''); }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={sendMessage}
              sx={{
                bgcolor: messageTarget?.kudos   ? jade[700]
                         : messageTarget?.meeting ? citrine[600]
                         : amber[600],
                '&:hover': {
                  bgcolor: messageTarget?.kudos   ? jade[800]
                           : messageTarget?.meeting ? citrine[700]
                           : amber[700],
                },
              }}
            >
              {messageTarget?.kudos ? 'Send Kudos' : messageTarget?.meeting ? 'Send request' : 'Send message'}
            </Button>
          </DialogActions>
        )}
      </Dialog>

      {/* ── Trial activation dialog ── */}
      <Dialog
        open={!!trialModal}
        onClose={() => setTrialModal(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Activate {trialModal?.name}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: moondust[500], mb: 2, lineHeight: 1.6 }}>
            You&apos;re about to activate <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>{trialModal?.name}</Box> within your existing Datasite session. No new account required.
          </Typography>
          <Box sx={{ bgcolor: moondust[50], border: `1px solid ${moondust[200]}`, borderRadius: 1, p: '12px', fontSize: 12, color: moondust[500] }}>
            <Typography variant="caption">✓ Activates instantly &nbsp;·&nbsp; ✓ No credit card required &nbsp;·&nbsp; ✓ 14-day free trial</Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" size="small" onClick={() => setTrialModal(null)}>Cancel</Button>
          <Button
            variant="contained"
            size="small"
            onClick={() => setTrialModal(null)}
            sx={{ bgcolor: trialModal?.color, '&:hover': { bgcolor: trialModal?.color, opacity: 0.9 } }}
          >
            Activate trial
          </Button>
        </DialogActions>
      </Dialog>
    </DatasitePrototypeShell>
  );
}
