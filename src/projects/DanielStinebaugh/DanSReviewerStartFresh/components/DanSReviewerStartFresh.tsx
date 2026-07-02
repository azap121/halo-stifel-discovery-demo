import {
  faArrowUpRightFromSquare,

  faCheckCircle,
  faStar,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faCircleQuestion,
  faClock,
  faFile,
  faFileExcel,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFileZipper,
  faFolder,
  faFolderOpen,
  faHouse,
  faMagnifyingGlass,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faMessage,
  faNoteSticky,
  faCircleExclamation,
  faCircleInfo,
  faFileArrowUp,
  faFileLines,
  faFlag,
  faListCheck,
  faPen,
  faPlus,
  faSliders,
  faSparkles,
  faSquareList,
  faTriangleExclamation,
  faUserGroup,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { faCircle, faFlag as faFlagSolid, faStar as faStarSolid } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  LinearProgress,
  Menu,
  MenuItem,
  Select,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { ChangeEvent, useRef, useState } from 'react';
import { DatasitePrototypeShell } from '~/shared';

type TabId = 'overview' | 'diligence' | 'documents' | 'qa' | 'team';

const DEAL_NAME = 'Project Meridian';

export default function DanSReviewerStartFresh() {
  const [tab, setTab] = useState<TabId>('overview');

  return (
    <DatasitePrototypeShell
      productName="Reviewer"
      navItems={[]}
      hideNotifications
      user={{ name: 'Lord Timothy Dexter', initials: 'LTD' }}
    >
      {/* ── Project title ── */}
      <Box sx={{ px: 3, pt: 3, pb: 1.5, bgcolor: 'background.default' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={3}>
          <Typography variant="h4" fontWeight={600}>
            {DEAL_NAME}
          </Typography>

          {/* Upsell */}
          <Card
            variant="outlined"
            sx={{
              px: 2,
              py: 1.5,
              flexShrink: 0,
              maxWidth: 340,
              borderColor: 'primary.main',
              bgcolor: 'action.hover',
            }}
          >
            <Stack spacing={1}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                <Typography variant="body2" color="text.secondary">
                  You have <strong>Basic Review</strong>
                </Typography>
                <Button size="small" variant="contained" sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
                  Learn more
                </Button>
              </Stack>
              <Stack spacing={0.5}>
                {[
                  'Deep content interrogation',
                  'Information request and question suggestions',
                  'Analysis and presentation preparation tools',
                ].map((feature) => (
                  <Stack key={feature} direction="row" alignItems="center" spacing={1}>
                    <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'primary.main', flexShrink: 0 }} />
                    <Typography variant="caption" color="text.secondary">
                      {feature}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Card>
        </Stack>
      </Box>

      {/* ── Sticky sub-nav ── */}
      <Box
        sx={{
          px: 3,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.default',
          position: 'sticky',
          top: 60,
          zIndex: 9,
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            sx={{ minHeight: 48 }}
          >
            <Tab
              label="Overview"
              value="overview"
              icon={<FontAwesomeIcon icon={faHouse} />}
              iconPosition="start"
              sx={{ minHeight: 48, gap: '6px' }}
            />
            <Tab
              label="Diligence List"
              value="diligence"
              icon={<FontAwesomeIcon icon={faSquareList} />}
              iconPosition="start"
              sx={{ minHeight: 48, gap: '6px' }}
            />
            <Tab
              label="Documents"
              value="documents"
              icon={<FontAwesomeIcon icon={faFolder} />}
              iconPosition="start"
              sx={{ minHeight: 48, gap: '6px' }}
            />
            <Tab
              label="Q&A"
              value="qa"
              icon={<FontAwesomeIcon icon={faMessage} />}
              iconPosition="start"
              sx={{ minHeight: 48, gap: '6px' }}
            />
            <Tab
              label="Team"
              value="team"
              icon={<FontAwesomeIcon icon={faUserGroup} />}
              iconPosition="start"
              sx={{ minHeight: 48, gap: '6px' }}
            />
          </Tabs>

          <Chip label="Diligence" size="small" variant="outlined" />
        </Stack>
      </Box>

      {/* ── Tab content ── */}
      <Box sx={{ p: 4 }}>
        {tab === 'overview' && <OverviewTab />}
        {tab === 'diligence' && <TasksTab />}
        {tab === 'documents' && <DocumentsTab />}
        {tab === 'qa' && <QATab />}
        {tab === 'team' && <TeamTab />}
      </Box>
    </DatasitePrototypeShell>
  );
}

// ── Shared data ───────────────────────────────────────────────────────────────

const DOC_FOLDERS = [
  { name: 'Contracts', count: 27, reviewed: 4 },
  { name: 'Human Resources', count: 15, reviewed: 7 },
  { name: 'Intellectual Property', count: 18, reviewed: 2 },
  { name: 'Material Assets', count: 6, reviewed: 6 },
  { name: 'Sample Files', count: 2, reviewed: 0 },
];

// ── Overview ──────────────────────────────────────────────────────────────────

type DocType = 'pdf' | 'xlsx' | 'docx' | 'pptx' | 'zip';
interface MockDoc { name: string; type: DocType; size: string; path: string; }

const MOCK_DOCS: Record<string, MockDoc[]> = {
  'Contracts': [
    { name: 'Construction Contract Template', type: 'docx', size: '39 KB', path: '/vdr/Contracts/Distribution agreements 2022/Construction Contract Template.docx' },
    { name: 'Distribution Agreement', type: 'docx', size: '47 KB', path: '/vdr/Contracts/Distribution agreements 2022/Distribution_Agreement.docx' },
    { name: 'Cross Corporate Guaranty', type: 'docx', size: '43 KB', path: '/vdr/Contracts/Guaranties, loans and credit agreement/CROSS_CORPORATE_GUARANTY.doc' },
    { name: 'NV Credit System — Credit Purchase Agreement', type: 'docx', size: '42 KB', path: '/vdr/Contracts/Guaranties, loans and credit agreement/NV Credit System - Credit Purchase Agreement.docx' },
    { name: 'V Marchese Inc Credit Agreement', type: 'pdf', size: '1.9 MB', path: '/vdr/Contracts/Guaranties, loans and credit agreement/V Marchese Inc Credit Agreement.pdf' },
    { name: 'Account Receivables', type: 'xlsx', size: '90 KB', path: '/vdr/Contracts/Schedule of accounts receivable and payable/Account Receivables.dotx' },
    { name: 'Invoice Tracker', type: 'xlsx', size: '18 KB', path: '/vdr/Contracts/Schedule of accounts receivable and payable/Invoice Tracker.xltx' },
    { name: 'Statement of Account', type: 'xlsx', size: '24 KB', path: '/vdr/Contracts/Schedule of accounts receivable and payable/Statement of Account.xltx' },
    { name: 'Hilton Hotels Agreement', type: 'pdf', size: '44 KB', path: '/vdr/Contracts/Significant Vendor Contracts/3.3.17_Hilton Hotels Agreement.pdf' },
    { name: 'IBM Agreement', type: 'pdf', size: '44 KB', path: '/vdr/Contracts/Significant Vendor Contracts/3.3.19_IBM Agreement.pdf' },
    { name: 'Caterpillar Agreement', type: 'pdf', size: '44 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/3.3.4_Caterpillar Agreement.pdf' },
    { name: 'DirecTV Agreement', type: 'pdf', size: '67 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/3.3.7_DirecTV Agreement.pdf' },
    { name: 'Acme Inc. Agreement', type: 'pdf', size: '42 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Acme Inc. Agreement.pdf' },
    { name: 'Artemis Corporation Agreement', type: 'pdf', size: '35 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Artemis Corporation Agreement.pdf' },
    { name: 'Bowie-Reed Agreement', type: 'pdf', size: '23 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Bowie-Reed Agreement.pdf' },
    { name: 'Coldwell Bankers Agreement', type: 'pdf', size: '44 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Coldwell Bankers Agreement.pdf' },
    { name: 'Delphi Distribution Agreement', type: 'pdf', size: '42 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Delphi Distribution Agreement.pdf' },
    { name: 'East West Petroleum Agreement', type: 'pdf', size: '44 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/East West Petroleum Agreement.pdf' },
    { name: 'Fairmont Resources Agreement', type: 'pdf', size: '67 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Fairmont Resources, Inc.  Agreement.pdf' },
    { name: 'Flexcom Inc. Agreement', type: 'pdf', size: '44 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Flexcom Inc. Agreement.pdf' },
    { name: 'Galane Gold Ltd. Agreement', type: 'pdf', size: '23 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Galane Gold Ltd. Agreement.pdf' },
    { name: 'Gambit Energy Inc. Agreement', type: 'pdf', size: '67 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Gambit Energy Inc. Agreement.pdf' },
    { name: 'Global Clean Energy Corp. Agreement', type: 'pdf', size: '67 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Global Clean Energy Corp. Agreement.pdf' },
    { name: 'Grand Plaza Hotel Corporation Agreement', type: 'pdf', size: '44 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Grand Plaza Hotel...poration  Agreement.pdf' },
    { name: 'Harvest International Agreement', type: 'pdf', size: '67 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Harvest International Agreement.pdf' },
    { name: 'Hotpoint Limited Agreement', type: 'pdf', size: '67 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/Hotpoint Limited Agreement.pdf' },
    { name: 'eSTAR Alternative Energy Agreement', type: 'pdf', size: '44 KB', path: '/vdr/Contracts/Vendor Contracts/Vendor Agreements/eSTAR Alternative Energy Agreement.pdf' },
  ],
  'Human Resources': [
    { name: '401k Plan Filed Oct 28, 2106', type: 'pdf', size: '290 KB', path: '/vdr/Human Resources/401k Plan/401k-Plan Filed Oct 28, 2106.pdf' },
    { name: '401k Plan Document', type: 'docx', size: '44 KB', path: '/vdr/Human Resources/401k Plan/99a9f0f2-48a7-487a-9c47-99277e883587.docx' },
    { name: 'Computer Use Policy', type: 'pdf', size: '25 KB', path: '/vdr/Human Resources/401k Plan/Computer Use Policy.pdf' },
    { name: 'Confidential Form 2-23-05', type: 'pdf', size: '24 KB', path: '/vdr/Human Resources/401k Plan/Confidential Form 2-23-05.pdf' },
    { name: 'Henry v. Outback Steakhouse — Age Discrimination', type: 'pdf', size: '4.8 MB', path: '/vdr/Human Resources/Claims, Litigation/Henry-v-OUTBACK-STEAKHOUSE-OF-FLORIDA - Age Discrimination.pdf' },
    { name: 'Jones v. Gulf Coast Health Care — FMLA', type: 'pdf', size: '237 KB', path: '/vdr/Human Resources/Claims, Litigation/Jones v. GULF COAST HEALTH CARE - FMLA.pdf' },
    { name: 'Rizo v. Yovino — Equal Pay Act', type: 'pdf', size: '499 KB', path: '/vdr/Human Resources/Claims, Litigation/Rizo v. Yovino - Equal Pay Act.pdf' },
    { name: 'Saleem v Corporate Transportation Group — FLSA', type: 'pdf', size: '416 KB', path: '/vdr/Human Resources/Claims, Litigation/Saleem v Corporate Transportation Group, 2nd Cir - Fair Labor Standards Act.pdf' },
    { name: 'Jones — Employee Non-Disclosure Agreement', type: 'docx', size: '61 KB', path: '/vdr/Human Resources/Employee NDA/Jones - Employee Non-Disclosure Agreement.doc' },
    { name: 'Pryor — Employee Non-Disclosure Agreement', type: 'docx', size: '60 KB', path: '/vdr/Human Resources/Employee NDA/Pryor Employee Non-Disclosure Agreement.doc' },
    { name: 'Executive Employment Agreement — CEO', type: 'docx', size: '27 KB', path: '/vdr/Human Resources/Employment Contracts/Executive_Employment_Agreement_CEO_Anonymized.docx' },
    { name: 'Executive Employment Agreement — CFO', type: 'docx', size: '25 KB', path: '/vdr/Human Resources/Employment Contracts/Executive_Employment_Agreement_CFO_Anonymized.docx' },
    { name: 'Executive Employment Agreement — COO', type: 'docx', size: '24 KB', path: '/vdr/Human Resources/Employment Contracts/Executive_Employment_Agreement_COO_Anonymized.docx' },
    { name: 'Executive Employment Agreement — CTO', type: 'docx', size: '25 KB', path: '/vdr/Human Resources/Employment Contracts/Executive_Employment_Agreement_CTO_Anonymized.docx' },
    { name: 'Executive Employment Agreement — General Counsel', type: 'docx', size: '24 KB', path: '/vdr/Human Resources/Employment Contracts/Executive_Employment_Agreement_General_Counsel_Anonymized.docx' },
  ],
  'Intellectual Property': [
    { name: 'BATS Data Agreement', type: 'pdf', size: '65 KB', path: '/vdr/Intellectual Property/BATS Data Agreement.pdf' },
    { name: 'Bumble Bee Corp Copyright Security Agreement', type: 'pdf', size: '76 KB', path: '/vdr/Intellectual Property/Copyrights/Bumble Bee Corp Copyright Security Agreement_Filed_21-05-2011.pdf' },
    { name: 'Disaster Recovery', type: 'docx', size: '425 KB', path: '/vdr/Intellectual Property/Copyrights/Disaster Recovery.docx' },
    { name: 'J Crew Group Inc Copyright Security Agreement', type: 'pdf', size: '206 KB', path: '/vdr/Intellectual Property/Copyrights/J Crew Group Inc Copyright Security Agreement_Filed_17-05-2006.pdf' },
    { name: 'Aduro Biotech — Amendment to Research and License Agreements', type: 'pdf', size: '113 KB', path: '/vdr/Intellectual Property/Licenses and Licensing Agreements/Aduro Biotech Inc Amendment to Research and License Agreements.pdf' },
    { name: 'Hasbro Inc — Amendment to License Agreements', type: 'pdf', size: '125 KB', path: '/vdr/Intellectual Property/Licenses and Licensing Agreements/Hasbro Inc Amendment to License Agreements.pdf' },
    { name: 'Immunogen Inc — Amendment to License Agreements', type: 'pdf', size: '86 KB', path: '/vdr/Intellectual Property/Licenses and Licensing Agreements/Immunogen Inc Amendment to License Agreements.pdf' },
    { name: 'Compugen — FDA Approval Phase I Trial', type: 'pdf', size: '4.1 MB', path: '/vdr/Intellectual Property/Patents/Compugen receives FDA approval for Phase I trial of solid tumour treatment.pdf' },
    { name: 'Marathon Patent Group — Patent Rights Agreement', type: 'pdf', size: '103 KB', path: '/vdr/Intellectual Property/Patents/Marathon Patent Group Inc - Patent Rights Agreement.pdf' },
    { name: 'Unilens Vision Inc — Patent Security Agreement', type: 'pdf', size: '98 KB', path: '/vdr/Intellectual Property/Patents/Unilens Vision Inc Patent Security Agreement.pdf' },
    { name: 'Akoloutheo LLC v. ThoughtSpot — Patent Infringement Complaint', type: 'pdf', size: '2.6 MB', path: '/vdr/Intellectual Property/Settlements/AKOLOUTHEO LLC V. THOUGHTSPOT, INC - COMPLAINT FOR PATENT INFRINGEMENT.pdf' },
    { name: 'Cisco v. Chrimar Systems — IPR2018-01511', type: 'pdf', size: '237 KB', path: '/vdr/Intellectual Property/Settlements/Cisco Systems, Inc. v. Chrimar Systems, Inc., IPR2018-01511 DDI (Paper 11).pdf' },
    { name: 'GE v. United Technologies Corp — IPR2017-00491', type: 'pdf', size: '133 KB', path: '/vdr/Intellectual Property/Settlements/GE v. United Tech. Corp. IPR2017-00491.pdf' },
    { name: 'GoPro v. 360Heros — IPR2018-01754 POP Decision', type: 'pdf', size: '270 KB', path: '/vdr/Intellectual Property/Settlements/GoPro, Inc. v. 360Heros, Inc., Case IPR2018-01754 POP decision.pdf' },
    { name: 'Prism Technologies v. Sprint Spectrum LP', type: 'pdf', size: '177 KB', path: '/vdr/Intellectual Property/Settlements/Prism Technologies v. Sprint Spectrum LP dba Sprint PCS.pdf' },
    { name: 'Diedrich Coffee — Supplemental Security Agreement Trademarks', type: 'pdf', size: '88 KB', path: '/vdr/Intellectual Property/Trademarks/Diedrich Coffee Inc Form of supplemental security agreement trademarks.pdf' },
    { name: 'Frischs Restaurants — Agreement Regarding Use of Trademarks', type: 'pdf', size: '75 KB', path: '/vdr/Intellectual Property/Trademarks/Frischs Restaurants Inc Agreement regarding use of trademarks_Filed.pdf' },
    { name: 'Inter Parfums — Co-existence of Trademarks', type: 'pdf', size: '100 KB', path: '/vdr/Intellectual Property/Trademarks/Inter Parfums Inc Contract related to the co-existence of trademarks.pdf' },
  ],
  'Material Assets': [
    { name: 'Biomimetic Therapeutics — First Amendment to Lease Agreements', type: 'pdf', size: '91 KB', path: '/vdr/Material Assets/Real Estate/Biomimetic Therapeutics Inc First amendment to lease agreements.pdf' },
    { name: 'Ellomay Capital — Solar-Photovoltaic Plant, Rodriguez-I-Murcia-Spain', type: 'pdf', size: '61 KB', path: '/vdr/Material Assets/Real Estate/Ellomay Capital Ltd Solar-Photovoltaic Plant, Rodriguez-I-Murcia-Spain.pdf' },
    { name: 'Nova Measuring Instruments — Summary of Lease Agreements', type: 'pdf', size: '60 KB', path: '/vdr/Material Assets/Real Estate/Nova Measuring Instruments Ltd Summary of lease agreements.pdf' },
    { name: 'Opnext Inc — Research and Development Agreement', type: 'pdf', size: '232 KB', path: '/vdr/Material Assets/Research - Development/Opnext Inc Research and development agreement.pdf' },
    { name: 'RnD Systems Quality Latex Statement 2017', type: 'pdf', size: '131 KB', path: '/vdr/Material Assets/Research - Development/rnd-systems-quality-latex-statement-2017.pdf' },
    { name: 'RnD Systems Quality TSE/BSE/Ebola Statement 2017', type: 'pdf', size: '240 KB', path: '/vdr/Material Assets/Research - Development/rnd-systems-quality-tse-bse-ebola-statement-2017.pdf' },
  ],
  'Sample Files': [
    { name: 'Commercial Lease Sample', type: 'docx', size: '39 KB', path: '/vdr/Sample Files/Commercial Lease_Sample.docx' },
    { name: 'Sample Contract', type: 'pdf', size: '47 KB', path: '/vdr/Sample Files/Sample_Contract.pdf' },
  ],
};

const EXPECTED_ABSENT = ['Financial Statements', 'Tax Records', 'Corporate Governance'];

const NEW_FILES_KEY = '__new__';
const FAVORITES_KEY = '__favorites__';

const NEW_FILES: MockDoc[] = [
  { name: 'Rizo v. Yovino — Equal Pay Act', type: 'pdf', size: '499 KB', path: '/vdr/Human Resources/Claims, Litigation/Rizo v. Yovino - Equal Pay Act.pdf' },
  { name: 'GE v. United Technologies Corp — IPR2017-00491', type: 'pdf', size: '133 KB', path: '/vdr/Intellectual Property/Settlements/GE v. United Tech. Corp. IPR2017-00491.pdf' },
  { name: 'Executive Employment Agreement — General Counsel', type: 'docx', size: '24 KB', path: '/vdr/Human Resources/Employment Contracts/Executive_Employment_Agreement_General_Counsel_Anonymized.docx' },
  { name: 'Hasbro Inc — Amendment to License Agreements', type: 'pdf', size: '125 KB', path: '/vdr/Intellectual Property/Licenses and Licensing Agreements/Hasbro Inc Amendment to License Agreements.pdf' },
  { name: 'Nova Measuring Instruments — Summary of Lease Agreements', type: 'pdf', size: '60 KB', path: '/vdr/Material Assets/Real Estate/Nova Measuring Instruments Ltd Summary of lease agreements.pdf' },
];

// Files the user has already read before this session
const INITIALLY_READ = new Set([
  '/vdr/Contracts/Distribution agreements 2022/Construction Contract Template.docx',
  '/vdr/Contracts/Distribution agreements 2022/Distribution_Agreement.docx',
  '/vdr/Contracts/Significant Vendor Contracts/3.3.17_Hilton Hotels Agreement.pdf',
  '/vdr/Human Resources/Claims, Litigation/Henry-v-OUTBACK-STEAKHOUSE-OF-FLORIDA - Age Discrimination.pdf',
  '/vdr/Human Resources/Claims, Litigation/Jones v. GULF COAST HEALTH CARE - FMLA.pdf',
  '/vdr/Human Resources/Employee NDA/Jones - Employee Non-Disclosure Agreement.doc',
  '/vdr/Human Resources/Employee NDA/Pryor Employee Non-Disclosure Agreement.doc',
  '/vdr/Intellectual Property/BATS Data Agreement.pdf',
  '/vdr/Material Assets/Real Estate/Biomimetic Therapeutics Inc First amendment to lease agreements.pdf',
  '/vdr/Contracts/Guaranties, loans and credit agreement/CROSS_CORPORATE_GUARANTY.doc',
  '/vdr/Contracts/Guaranties, loans and credit agreement/NV Credit System - Credit Purchase Agreement.docx',
]);

// Notes and Q&A associations per file
const DOC_ACTIVITY: Record<string, { notes?: number; qa?: number }> = {
  '/vdr/Contracts/Guaranties, loans and credit agreement/V Marchese Inc Credit Agreement.pdf': { notes: 2, qa: 1 },
  '/vdr/Contracts/Significant Vendor Contracts/3.3.17_Hilton Hotels Agreement.pdf': { notes: 1 },
  '/vdr/Human Resources/Claims, Litigation/Henry-v-OUTBACK-STEAKHOUSE-OF-FLORIDA - Age Discrimination.pdf': { notes: 1 },
  '/vdr/Human Resources/Employment Contracts/Executive_Employment_Agreement_CEO_Anonymized.docx': { notes: 3, qa: 2 },
  '/vdr/Human Resources/Employment Contracts/Executive_Employment_Agreement_CFO_Anonymized.docx': { qa: 1 },
  '/vdr/Intellectual Property/Licenses and Licensing Agreements/Aduro Biotech Inc Amendment to Research and License Agreements.pdf': { qa: 1 },
  '/vdr/Intellectual Property/Licenses and Licensing Agreements/Hasbro Inc Amendment to License Agreements.pdf': { notes: 1 },
  '/vdr/Intellectual Property/Settlements/GE v. United Tech. Corp. IPR2017-00491.pdf': { notes: 2 },
  '/vdr/Material Assets/Real Estate/Biomimetic Therapeutics Inc First amendment to lease agreements.pdf': { notes: 1, qa: 1 },
  '/vdr/Material Assets/Real Estate/Nova Measuring Instruments Ltd Summary of lease agreements.pdf': { qa: 1 },
};

const DOC_TYPE_ICON: Record<DocType, typeof faFile> = {
  pdf: faFilePdf,
  xlsx: faFileExcel,
  docx: faFileWord,
  pptx: faFilePowerpoint,
  zip: faFileZipper,
};

const DOC_TYPE_COLOR: Record<DocType, string> = {
  pdf: 'error.main',
  xlsx: 'success.main',
  docx: 'info.main',
  pptx: 'warning.main',
  zip: 'text.secondary',
};

// ── VDR tree (static) ─────────────────────────────────────────────────────────

interface VDRFileNode { kind: 'file'; name: string; doc: MockDoc; }
interface VDRFolderNode { kind: 'folder'; name: string; children: (VDRFolderNode | VDRFileNode)[]; }

const VDR_TREE: VDRFolderNode[] = [
  {
    kind: 'folder', name: 'Contracts', children: [
      { kind: 'folder', name: 'Distribution agreements 2022', children: [
        { kind: 'file', name: 'Construction Contract Template', doc: MOCK_DOCS['Contracts'][0] },
        { kind: 'file', name: 'Distribution Agreement', doc: MOCK_DOCS['Contracts'][1] },
      ]},
      { kind: 'folder', name: 'Guaranties, loans and credit agreement', children: [
        { kind: 'file', name: 'Cross Corporate Guaranty', doc: MOCK_DOCS['Contracts'][2] },
        { kind: 'file', name: 'NV Credit System — Credit Purchase Agreement', doc: MOCK_DOCS['Contracts'][3] },
        { kind: 'file', name: 'V Marchese Inc Credit Agreement', doc: MOCK_DOCS['Contracts'][4] },
      ]},
      { kind: 'folder', name: 'Schedule of accounts receivable and payable', children: [
        { kind: 'file', name: 'Account Receivables', doc: MOCK_DOCS['Contracts'][5] },
        { kind: 'file', name: 'Invoice Tracker', doc: MOCK_DOCS['Contracts'][6] },
        { kind: 'file', name: 'Statement of Account', doc: MOCK_DOCS['Contracts'][7] },
      ]},
      { kind: 'folder', name: 'Significant Vendor Contracts', children: [
        { kind: 'file', name: 'Hilton Hotels Agreement', doc: MOCK_DOCS['Contracts'][8] },
        { kind: 'file', name: 'IBM Agreement', doc: MOCK_DOCS['Contracts'][9] },
      ]},
      { kind: 'folder', name: 'Vendor Contracts', children: [
        { kind: 'folder', name: 'Vendor Agreements', children: MOCK_DOCS['Contracts'].slice(10).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
      ]},
    ],
  },
  {
    kind: 'folder', name: 'Human Resources', children: [
      { kind: 'folder', name: '401k Plan', children: MOCK_DOCS['Human Resources'].slice(0, 4).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
      { kind: 'folder', name: 'Claims, Litigation', children: MOCK_DOCS['Human Resources'].slice(4, 8).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
      { kind: 'folder', name: 'Employee NDA', children: MOCK_DOCS['Human Resources'].slice(8, 10).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
      { kind: 'folder', name: 'Employment Contracts', children: MOCK_DOCS['Human Resources'].slice(10).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
    ],
  },
  {
    kind: 'folder', name: 'Intellectual Property', children: [
      { kind: 'file', name: 'BATS Data Agreement', doc: MOCK_DOCS['Intellectual Property'][0] },
      { kind: 'folder', name: 'Copyrights', children: MOCK_DOCS['Intellectual Property'].slice(1, 4).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
      { kind: 'folder', name: 'Licenses and Licensing Agreements', children: MOCK_DOCS['Intellectual Property'].slice(4, 7).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
      { kind: 'folder', name: 'Patents', children: MOCK_DOCS['Intellectual Property'].slice(7, 10).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
      { kind: 'folder', name: 'Settlements', children: MOCK_DOCS['Intellectual Property'].slice(10, 15).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
      { kind: 'folder', name: 'Trademarks', children: MOCK_DOCS['Intellectual Property'].slice(15).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
    ],
  },
  {
    kind: 'folder', name: 'Material Assets', children: [
      { kind: 'folder', name: 'Real Estate', children: MOCK_DOCS['Material Assets'].slice(0, 3).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
      { kind: 'folder', name: 'Research - Development', children: MOCK_DOCS['Material Assets'].slice(3).map((doc) => ({ kind: 'file' as const, name: doc.name, doc })) },
    ],
  },
  {
    kind: 'folder', name: 'Sample Files', children: MOCK_DOCS['Sample Files'].map((doc) => ({ kind: 'file' as const, name: doc.name, doc })),
  },
];

function countFiles(node: VDRFolderNode | VDRFileNode): number {
  if (node.kind === 'file') return 1;
  return node.children.reduce((s, c) => s + countFiles(c), 0);
}

interface FlatFolderRow { kind: 'folder'; id: string; name: string; indexStr: string; depth: number; fileCount: number; }
interface FlatFileRow { kind: 'file'; id: string; name: string; depth: number; doc: MockDoc; isNew: boolean; }
type FlatRow = FlatFolderRow | FlatFileRow;

const NEW_FILE_PATHS_SET = new Set(NEW_FILES.map((f) => f.path));

function flattenVDR(
  nodes: (VDRFolderNode | VDRFileNode)[],
  expanded: Set<string>,
  depth: number,
  parentIdx: string,
  search: string,
): FlatRow[] {
  const rows: FlatRow[] = [];
  let folderN = 0;
  for (const node of nodes) {
    if (node.kind === 'folder') {
      folderN++;
      const idxStr = parentIdx ? `${parentIdx}.${folderN}` : `${folderN}`;
      const id = `folder-${idxStr}`;
      if (!search) {
        rows.push({ kind: 'folder', id, name: node.name, indexStr: idxStr, depth, fileCount: countFiles(node) });
        if (expanded.has(id)) {
          rows.push(...flattenVDR(node.children, expanded, depth + 1, idxStr, search));
        }
      } else {
        rows.push(...flattenVDR(node.children, expanded, depth + 1, idxStr, search));
      }
    } else {
      if (!search || node.name.toLowerCase().includes(search.toLowerCase())) {
        rows.push({ kind: 'file', id: `file-${node.doc.path}`, name: node.name, depth, doc: node.doc, isNew: NEW_FILE_PATHS_SET.has(node.doc.path) });
      }
    }
  }
  return rows;
}

// ── Overview ──────────────────────────────────────────────────────────────────

function OverviewTab() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(NEW_FILES_KEY);
  const [selectedDoc, setSelectedDoc] = useState<MockDoc | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [readDocs, setReadDocs] = useState<Set<string>>(() => new Set(INITIALLY_READ));

  const openDoc = (doc: MockDoc) => {
    setSelectedDoc(doc);
    setReadDocs((prev) => { const n = new Set(prev); n.add(doc.path); return n; });
  };

  const toggleFavorite = (path: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFavorites((prev) => {
      const next = new Set(prev);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });
  };

  const allDocs = Object.values(MOCK_DOCS).flat();
  const favoriteDocs = allDocs.filter((d) => favorites.has(d.path));
  const [viewerPxWidth, setViewerPxWidth] = useState<number | null>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = viewerRef.current?.offsetWidth ?? 500;
    const onMove = (ev: MouseEvent) => {
      setViewerPxWidth(Math.max(320, startWidth + (ev.clientX - startX)));
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  const closeDoc = () => { setSelectedDoc(null); setViewerPxWidth(null); };

  const totalFiles = DOC_FOLDERS.reduce((s, f) => s + f.count, 0);
  const largestCount = Math.max(...DOC_FOLDERS.map((f) => f.count));
  const docs = selectedCategory === NEW_FILES_KEY
    ? NEW_FILES
    : selectedCategory === FAVORITES_KEY
    ? favoriteDocs
    : selectedCategory ? (MOCK_DOCS[selectedCategory] ?? []) : [];

  const handleCategoryClick = (name: string) => {
    if (selectedCategory === name) {
      setSelectedCategory(null);
      setSelectedDoc(null);
    } else {
      setSelectedCategory(name);
      setSelectedDoc(null);
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
      {/* ── Right: overview card + file list ── */}
      <Stack spacing={3} sx={{ width: 330, flex: 'none', flexShrink: 0, minWidth: 0, order: 2 }}>

        {/* Orientation card */}
        <Card variant="outlined" sx={{ p: 2.5 }}>
          <Stack spacing={2}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between">
              <Typography variant="subtitle2" fontWeight={600}>
                Data room overview
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {totalFiles} files · {DOC_FOLDERS.length} categories
              </Typography>
            </Stack>

            {/* New files row */}
            {(() => {
              const isActive = selectedCategory === NEW_FILES_KEY;
              return (
                <Stack
                  component="button"
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  onClick={() => {
                    if (isActive) { setSelectedCategory(null); setSelectedDoc(null); }
                    else { setSelectedCategory(NEW_FILES_KEY); setSelectedDoc(null); }
                  }}
                  sx={{
                    py: '5px',
                    px: '6px',
                    mx: '-6px',
                    border: 'none',
                    borderRadius: '6px',
                    bgcolor: isActive ? 'action.selected' : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    WebkitAppearance: 'none',
                    transition: 'background-color 150ms ease-out',
                    '&:hover': { bgcolor: isActive ? 'action.focus' : 'action.hover' },
                  }}
                >
                  <Box
                    sx={{
                      width: 3,
                      height: 14,
                      borderRadius: 1,
                      bgcolor: 'primary.main',
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{ flex: 1, fontWeight: isActive ? 600 : 400 }}
                  >
                    New since your last login
                  </Typography>
                  <Chip
                    label={NEW_FILES.length}
                    size="small"
                    color="primary"
                    sx={{ height: 18, fontSize: 11, '& .MuiChip-label': { px: '6px' } }}
                  />
                </Stack>
              );
            })()}

            {/* Favorites row */}
            {(() => {
              const isActive = selectedCategory === FAVORITES_KEY;
              return (
                <Stack
                  component="button"
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  onClick={() => {
                    if (isActive) { setSelectedCategory(null); setSelectedDoc(null); }
                    else { setSelectedCategory(FAVORITES_KEY); setSelectedDoc(null); }
                  }}
                  sx={{
                    py: '5px',
                    px: '6px',
                    mx: '-6px',
                    border: 'none',
                    borderRadius: '6px',
                    bgcolor: isActive ? 'action.selected' : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    WebkitAppearance: 'none',
                    transition: 'background-color 150ms ease-out',
                    '&:hover': { bgcolor: isActive ? 'action.focus' : 'action.hover' },
                  }}
                >
                  <Box sx={{ width: 3, height: 14, borderRadius: 1, bgcolor: 'warning.main', flexShrink: 0 }} />
                  <Typography variant="body2" sx={{ flex: 1, fontWeight: isActive ? 600 : 400 }}>
                    Favorites
                  </Typography>
                  {favoriteDocs.length > 0 && (
                    <Chip
                      label={favoriteDocs.length}
                      size="small"
                      color="warning"
                      sx={{ height: 18, fontSize: 11, '& .MuiChip-label': { px: '6px' } }}
                    />
                  )}
                </Stack>
              );
            })()}

            <Divider />

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 24px' }}>
              {DOC_FOLDERS.map((f) => {
                const isThin = f.count <= 5;
                const isActive = selectedCategory === f.name;
                return (
                  <Stack
                    key={f.name}
                    component="button"
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    onClick={() => handleCategoryClick(f.name)}
                    sx={{
                      py: '5px',
                      px: '6px',
                      mx: '-6px',
                      border: 'none',
                      borderRadius: '6px',
                      bgcolor: isActive ? 'action.selected' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      WebkitAppearance: 'none',
                      transition: 'background-color 150ms ease-out',
                      '&:hover': { bgcolor: isActive ? 'action.focus' : 'action.hover' },
                    }}
                  >
                    <Box
                      sx={{
                        width: 3,
                        height: 14,
                        borderRadius: 1,
                        bgcolor: isThin ? 'warning.main' : 'primary.main',
                        opacity: 0.5 + (f.count / largestCount) * 0.5,
                        flexShrink: 0,
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ flex: 1, color: isThin ? 'text.secondary' : 'text.primary', fontWeight: isActive ? 600 : 400 }}
                    >
                      {f.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {f.count}
                    </Typography>
                  </Stack>
                );
              })}
            </Box>

            <Stack spacing={0.5}>
              <Typography variant="caption" color="text.disabled" sx={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Not yet found
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {EXPECTED_ABSENT.map((label) => (
                  <Chip
                    key={label}
                    label={label}
                    size="small"
                    variant="outlined"
                    icon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 11 }} />}
                    sx={{ color: 'text.disabled', borderColor: 'divider', fontSize: 11, height: 22 }}
                  />
                ))}
              </Stack>
            </Stack>
          </Stack>
        </Card>

        {/* Document list */}
        {selectedCategory && (
          <Stack spacing={1.5}>
            <Typography variant="subtitle2" color="text.secondary">
              {selectedCategory === NEW_FILES_KEY
                ? 'New since your last login'
                : selectedCategory === FAVORITES_KEY
                ? 'Favorites'
                : selectedCategory}
              <Typography component="span" variant="caption" color="text.disabled" sx={{ ml: 1 }}>
                {docs.length} files
              </Typography>
            </Typography>
            <Card variant="outlined" sx={{ overflow: 'hidden' }}>
              {docs.map((doc, i) => {
                const isSelected = selectedDoc?.name === doc.name;
                const isRead = readDocs.has(doc.path);
                const activity = DOC_ACTIVITY[doc.path];
                return (
                  <Stack
                    key={doc.name}
                    component="button"
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    onClick={() => openDoc(doc)}
                    sx={{
                      width: '100%',
                      px: 2,
                      py: 1,
                      border: 'none',
                      borderBottom: i < docs.length - 1 ? '1px solid' : 'none',
                      borderColor: 'divider',
                      bgcolor: isSelected ? 'action.selected' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      WebkitAppearance: 'none',
                      transition: 'background-color 150ms ease-out',
                      '&:hover': { bgcolor: isSelected ? 'action.focus' : 'action.hover' },
                    }}
                  >
                    {/* Checkmark */}
                    <Box sx={{ width: 16, textAlign: 'center', color: isSelected ? 'primary.main' : 'transparent', fontSize: 13, flexShrink: 0 }}>
                      <FontAwesomeIcon icon={faCheckCircle} />
                    </Box>
                    {/* Unread dot / index */}
                    <Box sx={{ width: 24, textAlign: 'right', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                      {!isRead && (
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main', flexShrink: 0 }} />
                      )}
                      <Typography variant="caption" color="text.disabled" sx={{ fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                        {i + 1}
                      </Typography>
                    </Box>
                    {/* File type icon */}
                    <Box sx={{ color: DOC_TYPE_COLOR[doc.type], fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>
                      <FontAwesomeIcon icon={DOC_TYPE_ICON[doc.type]} />
                    </Box>
                    {/* File name */}
                    <Typography variant="body2" sx={{ flex: 1, fontWeight: (!isRead || isSelected) ? 500 : 400 }}>
                      {doc.name}
                    </Typography>
                    {/* Activity badges */}
                    {activity?.notes && (
                      <Stack direction="row" alignItems="center" spacing={0.4} sx={{ color: 'text.disabled', flexShrink: 0 }}>
                        <FontAwesomeIcon icon={faNoteSticky} style={{ fontSize: 11 }} />
                        <Typography variant="caption" sx={{ fontSize: 10, lineHeight: 1 }}>{activity.notes}</Typography>
                      </Stack>
                    )}
                    {activity?.qa && (
                      <Stack direction="row" alignItems="center" spacing={0.4} sx={{ color: 'text.disabled', flexShrink: 0 }}>
                        <FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 11 }} />
                        <Typography variant="caption" sx={{ fontSize: 10, lineHeight: 1 }}>{activity.qa}</Typography>
                      </Stack>
                    )}
                    {/* Favorite */}
                    <IconButton
                      size="small"
                      onClick={(e) => toggleFavorite(doc.path, e)}
                      aria-label={favorites.has(doc.path) ? 'Remove from favorites' : 'Add to favorites'}
                      sx={{
                        color: favorites.has(doc.path) ? 'warning.main' : 'transparent',
                        '&:hover': { color: 'warning.main' },
                        flexShrink: 0,
                        transition: 'color 150ms ease-out',
                        '.MuiStack-root:hover &': { color: favorites.has(doc.path) ? 'warning.main' : 'action.disabled' },
                      }}
                    >
                      <FontAwesomeIcon
                        icon={favorites.has(doc.path) ? faStarSolid : faStar}
                        style={{ fontSize: 13 }}
                      />
                    </IconButton>
                  </Stack>
                );
              })}
            </Card>
          </Stack>
        )}
      </Stack>

      {/* ── Left: document viewer (always visible) ── */}
      <Box
        ref={viewerRef}
        sx={{
          width: viewerPxWidth ?? undefined,
          flex: viewerPxWidth ? 'none' : '1 1 0',
          flexShrink: 0,
          order: 1,
          position: 'sticky',
          top: 108,
          height: 'calc(100vh - 140px)',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '8px',
          overflow: 'hidden',
          bgcolor: 'background.paper',
        }}
      >
        {/* Drag-resize handle (right edge) */}
        <Box
          onMouseDown={handleResizeStart}
          sx={{
            position: 'absolute',
            right: 0, top: 0, bottom: 0, width: 5,
            cursor: 'col-resize', zIndex: 10,
            '&:hover': { bgcolor: 'primary.main', opacity: 0.25 },
            transition: 'background-color 150ms',
          }}
        />

        {selectedDoc ? (
          <>
            {/* ── Header row ── */}
            <Stack direction="row" alignItems="center" sx={{ pl: 1, pr: 1.5, py: 0.75, borderBottom: '1px solid', borderColor: 'divider', gap: 1, flexShrink: 0 }}>
              <IconButton size="small" onClick={closeDoc} aria-label="Close viewer">
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 13 }} />
              </IconButton>
              <Box sx={{ color: DOC_TYPE_COLOR[selectedDoc.type], fontSize: 14, flexShrink: 0 }}>
                <FontAwesomeIcon icon={DOC_TYPE_ICON[selectedDoc.type]} />
              </Box>
              <Tooltip title={selectedDoc.name} placement="top">
                <Typography variant="body2" fontWeight={500} sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedDoc.name}
                </Typography>
              </Tooltip>
              <IconButton
                size="small"
                onClick={(e) => toggleFavorite(selectedDoc.path, e)}
                sx={{ color: favorites.has(selectedDoc.path) ? 'warning.main' : 'action.disabled', flexShrink: 0, transition: 'color 150ms ease-out' }}
              >
                <FontAwesomeIcon icon={favorites.has(selectedDoc.path) ? faStarSolid : faStar} style={{ fontSize: 14 }} />
              </IconButton>
              <Button
                component="a" href={encodeURI(selectedDoc.path)} target="_blank" rel="noopener noreferrer"
                size="small" variant="outlined"
                endIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 10 }} />}
                sx={{ flexShrink: 0, minWidth: 0 }}
              >
                Open
              </Button>
            </Stack>

            {/* ── Sub-toolbar ── */}
            <Stack direction="row" alignItems="center" sx={{ px: 1, py: 0.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0, gap: 0.5 }}>
              <IconButton size="small" aria-label="Search in document">
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13 }} />
              </IconButton>
              <Box sx={{ flex: 1 }} />
              <Stack direction="row" alignItems="center" sx={{ gap: 0.25 }}>
                <IconButton size="small" aria-label="Previous page"><FontAwesomeIcon icon={faChevronLeft} style={{ fontSize: 11 }} /></IconButton>
                <Typography variant="caption" sx={{ minWidth: 36, textAlign: 'center', color: 'text.secondary' }}>1 / 42</Typography>
                <IconButton size="small" aria-label="Next page"><FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 11 }} /></IconButton>
              </Stack>
              <Box sx={{ flex: 1 }} />
              <Stack direction="row" alignItems="center" sx={{ gap: 0.25 }}>
                <IconButton size="small" aria-label="Zoom out"><FontAwesomeIcon icon={faMagnifyingGlassMinus} style={{ fontSize: 13 }} /></IconButton>
                <Typography variant="caption" sx={{ minWidth: 32, textAlign: 'center', color: 'text.secondary' }}>95%</Typography>
                <IconButton size="small" aria-label="Zoom in"><FontAwesomeIcon icon={faMagnifyingGlassPlus} style={{ fontSize: 13 }} /></IconButton>
              </Stack>
            </Stack>

            {/* ── Content area ── */}
            {selectedDoc.type === 'pdf' ? (
              <Box component="iframe" src={encodeURI(selectedDoc.path)} title={selectedDoc.name} sx={{ flex: 1, border: 'none', display: 'block' }} />
            ) : (
              <Stack alignItems="center" justifyContent="center" sx={{ flex: 1, bgcolor: 'grey.200', p: 3, overflow: 'auto' }}>
                <Box sx={{ width: '100%', maxWidth: 420, aspectRatio: '8.5 / 11', bgcolor: 'background.paper', borderRadius: '4px', boxShadow: '0 2px 10px rgba(0,0,0,0.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, p: 4 }}>
                  <Box sx={{ color: DOC_TYPE_COLOR[selectedDoc.type], fontSize: 44 }}>
                    <FontAwesomeIcon icon={DOC_TYPE_ICON[selectedDoc.type]} />
                  </Box>
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                    Preview not available for {selectedDoc.type.toUpperCase()} files
                  </Typography>
                  <Button component="a" href={encodeURI(selectedDoc.path)} download variant="outlined" size="small">
                    Download
                  </Button>
                </Box>
              </Stack>
            )}
          </>
        ) : (
          /* ── Empty state + diligence progress ── */
          (() => {
            const myTasks = MOCK_DILIGENCE_ITEMS.filter((i) => i.owner === 'Lord Timothy Dexter');
            const myDone = myTasks.filter((i) => i.status === 'Complete').length;
            const myPct = myTasks.length > 0 ? Math.round((myDone / myTasks.length) * 100) : 0;

            const categories = [...new Set(MOCK_DILIGENCE_ITEMS.map((i) => i.category))];
            const catProgress = categories.map((cat) => {
              const items = MOCK_DILIGENCE_ITEMS.filter((i) => i.category === cat);
              const done = items.filter((i) => i.status === 'Complete').length;
              return { name: cat, total: items.length, done };
            });
            const teamTotal = MOCK_DILIGENCE_ITEMS.length;
            const teamDone = MOCK_DILIGENCE_ITEMS.filter((i) => i.status === 'Complete').length;
            const teamPct = Math.round((teamDone / teamTotal) * 100);

            return (
              <Stack sx={{ flex: 1, overflow: 'auto', p: 3 }} spacing={3}>
                {/* Empty state prompt */}
                <Stack alignItems="center" spacing={1.5} sx={{ pt: 3 }}>
                  <Box sx={{ color: 'text.disabled', fontSize: 36 }}>
                    <FontAwesomeIcon icon={faFile} />
                  </Box>
                  <Typography variant="subtitle1" fontWeight={600} textAlign="center">
                    Select a document to read
                  </Typography>
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                    Choose any file from the list to open it here
                  </Typography>
                </Stack>

                <Divider />

                {/* Your progress */}
                <Stack spacing={2}>
                  <Typography variant="subtitle2" fontWeight={600}>
                    Your progress
                  </Typography>
                  <Stack spacing={1}>
                    <LinearProgress variant="determinate" value={myPct} sx={{ height: 8, borderRadius: 4 }} />
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="caption" color="text.secondary">
                        {myDone} of {myTasks.length} tasks complete
                      </Typography>
                      <Typography variant="caption" color="text.secondary" fontWeight={500}>
                        {myPct}%
                      </Typography>
                    </Stack>
                  </Stack>
                </Stack>

                <Divider />

                {/* Team progress by category */}
                <Stack spacing={2}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="subtitle2" fontWeight={600}>
                      Team progress
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {teamDone}/{teamTotal} · {teamPct}%
                    </Typography>
                  </Stack>
                  <Stack spacing={1.5}>
                    {catProgress.map((c) => (
                      <Stack key={c.name} spacing={0.5}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                          <Stack direction="row" alignItems="center" spacing={0.75}>
                            {c.done === c.total && (
                              <Box sx={{ color: 'success.main', fontSize: 11 }}>
                                <FontAwesomeIcon icon={faCheckCircle} />
                              </Box>
                            )}
                            <Typography variant="caption" color="text.secondary">{c.name}</Typography>
                          </Stack>
                          <Typography variant="caption" color="text.disabled">{c.done}/{c.total}</Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={c.total > 0 ? (c.done / c.total) * 100 : 0}
                          sx={{ height: 4, borderRadius: 2 }}
                        />
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              </Stack>
            );
          })()
        )}
      </Box>
    </Box>
  );
}


// ── Documents ─────────────────────────────────────────────────────────────────

function DocumentsTab() {
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(['folder-1', 'folder-2', 'folder-3', 'folder-4', 'folder-5']),
  );
  const [selectedDoc, setSelectedDoc] = useState<MockDoc | null>(null);
  const [viewerPxWidth, setViewerPxWidth] = useState<number | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const viewerRef = useRef<HTMLDivElement>(null);

  const toggleFavorite = (path: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFavorites((prev) => { const n = new Set(prev); n.has(path) ? n.delete(path) : n.add(path); return n; });
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = viewerRef.current?.offsetWidth ?? 500;
    const onMove = (ev: MouseEvent) => setViewerPxWidth(Math.max(280, startWidth + (startX - ev.clientX)));
    const onUp = () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  const closeDoc = () => { setSelectedDoc(null); setViewerPxWidth(null); };

  const toggleFolder = (id: string) =>
    setExpanded((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const rows = flattenVDR(VDR_TREE, expanded, 0, '', search);

  return (
    <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
      {/* ── Tree panel ── */}
      <Stack
        spacing={0}
        sx={{ flex: selectedDoc ? 'none' : 1, width: selectedDoc ? 440 : undefined, minWidth: 0, flexShrink: selectedDoc ? 0 : 1 }}
      >
        {/* Toolbar */}
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
          <Box sx={{ flex: 1, position: 'relative' }}>
            <Box sx={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'text.secondary', fontSize: 13, pointerEvents: 'none', zIndex: 1 }}>
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </Box>
            <Box
              component="input"
              type="text"
              placeholder="Search documents…"
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              sx={{
                display: 'block', width: '100%', boxSizing: 'border-box',
                pl: '34px', pr: 1.5, py: '8px',
                border: '1px solid', borderColor: 'divider', borderRadius: '6px',
                bgcolor: 'background.paper', color: 'text.primary',
                fontSize: 14, fontFamily: 'inherit', outline: 'none',
                '&:focus': { borderColor: 'primary.main' },
              }}
            />
          </Box>
          <Button variant="outlined" size="small" startIcon={<FontAwesomeIcon icon={faSliders} style={{ fontSize: 11 }} />}>
            Filter
          </Button>
        </Stack>

        {/* Column header */}
        {!search && (
          <Stack direction="row" alignItems="center" sx={{ px: 1, py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ width: 24, flexShrink: 0 }} />
            <Typography variant="caption" color="text.disabled" sx={{ width: 60, flexShrink: 0, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>
              Index
            </Typography>
            <Typography variant="caption" color="text.disabled" sx={{ flex: 1, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>
              Name
            </Typography>
            <Typography variant="caption" color="text.disabled" sx={{ width: 52, flexShrink: 0, textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>
              Size
            </Typography>
            <Box sx={{ width: 32, flexShrink: 0 }} />
          </Stack>
        )}

        {/* Tree rows */}
        <Card variant="outlined" sx={{ overflow: 'hidden' }}>
          {rows.length === 0 && (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">No documents match "{search}"</Typography>
            </Box>
          )}
          {rows.map((row, i) => {
            const isLast = i === rows.length - 1;
            const borderSx = { borderBottom: !isLast ? '1px solid' : 'none', borderColor: 'divider' };
            const indentPx = row.depth * 20;

            if (row.kind === 'folder') {
              const isOpen = expanded.has(row.id);
              return (
                <Stack
                  key={row.id}
                  direction="row"
                  alignItems="center"
                  onClick={() => toggleFolder(row.id)}
                  sx={{
                    px: 1, pl: `${8 + indentPx}px`, py: 0.875,
                    cursor: 'pointer', ...borderSx,
                    bgcolor: row.depth === 0 ? 'action.hover' : 'transparent',
                    '&:hover': { bgcolor: 'action.selected' },
                    transition: 'background-color 100ms ease-out',
                  }}
                >
                  <Box sx={{ width: 24, textAlign: 'center', color: 'text.secondary', fontSize: 10, flexShrink: 0 }}>
                    <FontAwesomeIcon icon={isOpen ? faChevronDown : faChevronRight} />
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ width: 60, flexShrink: 0, fontFamily: 'monospace', fontSize: 11, userSelect: 'none' }}>
                    {row.indexStr}
                  </Typography>
                  <Box sx={{ color: 'warning.main', fontSize: 14, mr: 1, flexShrink: 0 }}>
                    <FontAwesomeIcon icon={isOpen ? faFolderOpen : faFolder} />
                  </Box>
                  <Typography variant="body2" sx={{ flex: 1, fontWeight: row.depth === 0 ? 600 : 500 }}>
                    {row.name}
                  </Typography>
                  <Typography variant="caption" color="text.disabled" sx={{ flexShrink: 0, mr: 5, fontSize: 11 }}>
                    {row.fileCount} {row.fileCount === 1 ? 'file' : 'files'}
                  </Typography>
                </Stack>
              );
            } else {
              const isSelected = selectedDoc?.path === row.doc.path;
              return (
                <Stack
                  key={row.id}
                  component="button"
                  direction="row"
                  alignItems="center"
                  onClick={() => setSelectedDoc(isSelected ? null : row.doc)}
                  sx={{
                    width: '100%', px: 1, pl: `${8 + indentPx + 24}px`, py: 0.75,
                    border: 'none', ...borderSx,
                    bgcolor: isSelected ? 'action.selected' : 'transparent',
                    cursor: 'pointer', textAlign: 'left', WebkitAppearance: 'none',
                    transition: 'background-color 150ms ease-out',
                    '&:hover': { bgcolor: isSelected ? 'action.focus' : 'action.hover' },
                  }}
                >
                  {/* Checkmark + index column space */}
                  <Box sx={{ width: 60, display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                    <Box sx={{ color: isSelected ? 'primary.main' : 'transparent', fontSize: 12 }}>
                      <FontAwesomeIcon icon={faCheckCircle} />
                    </Box>
                  </Box>
                  {/* File type icon */}
                  <Box sx={{ color: DOC_TYPE_COLOR[row.doc.type], fontSize: 13, mr: 1, flexShrink: 0 }}>
                    <FontAwesomeIcon icon={DOC_TYPE_ICON[row.doc.type]} />
                  </Box>
                  {/* Name + new badge */}
                  <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: isSelected ? 500 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {row.name}
                    </Typography>
                    {row.isNew && (
                      <Chip label="New" size="small" color="primary" sx={{ height: 16, fontSize: 10, flexShrink: 0, '& .MuiChip-label': { px: '5px' } }} />
                    )}
                  </Stack>
                  {/* Size */}
                  <Typography variant="caption" color="text.secondary" sx={{ width: 52, textAlign: 'right', flexShrink: 0 }}>
                    {row.doc.size}
                  </Typography>
                  {/* Favorite */}
                  <IconButton
                    size="small"
                    onClick={(e) => toggleFavorite(row.doc.path, e)}
                    sx={{
                      width: 32, color: favorites.has(row.doc.path) ? 'warning.main' : 'transparent',
                      '&:hover': { color: 'warning.main' }, flexShrink: 0,
                      '.MuiStack-root:hover &': { color: favorites.has(row.doc.path) ? 'warning.main' : 'action.disabled' },
                    }}
                  >
                    <FontAwesomeIcon icon={favorites.has(row.doc.path) ? faStarSolid : faStar} style={{ fontSize: 12 }} />
                  </IconButton>
                </Stack>
              );
            }
          })}
        </Card>
      </Stack>

      {/* ── Viewer panel ── */}
      {selectedDoc && (
        <Box
          ref={viewerRef}
          sx={{
            width: viewerPxWidth ?? undefined,
            flex: viewerPxWidth ? 'none' : '1 1 0',
            flexShrink: 0,
            position: 'sticky', top: 108,
            height: 'calc(100vh - 140px)',
            display: 'flex', flexDirection: 'column',
            border: '1px solid', borderColor: 'divider',
            borderRadius: '8px', overflow: 'hidden',
            bgcolor: 'background.paper',
          }}
        >
          {/* Drag-resize handle */}
          <Box
            onMouseDown={handleResizeStart}
            sx={{
              position: 'absolute', left: 0, top: 0, bottom: 0, width: 5,
              cursor: 'col-resize', zIndex: 10,
              '&:hover': { bgcolor: 'primary.main', opacity: 0.25 },
              transition: 'background-color 150ms',
            }}
          />

          {/* Header */}
          <Stack direction="row" alignItems="center" sx={{ pl: 1, pr: 1.5, py: 0.75, borderBottom: '1px solid', borderColor: 'divider', gap: 1, flexShrink: 0 }}>
            <IconButton size="small" onClick={closeDoc} aria-label="Close viewer">
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 13 }} />
            </IconButton>
            <Box sx={{ color: DOC_TYPE_COLOR[selectedDoc.type], fontSize: 14, flexShrink: 0 }}>
              <FontAwesomeIcon icon={DOC_TYPE_ICON[selectedDoc.type]} />
            </Box>
            <Tooltip title={selectedDoc.name} placement="top">
              <Typography variant="body2" fontWeight={500} sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selectedDoc.name}
              </Typography>
            </Tooltip>
            <IconButton
              size="small"
              onClick={(e) => toggleFavorite(selectedDoc.path, e)}
              sx={{ color: favorites.has(selectedDoc.path) ? 'warning.main' : 'action.disabled', flexShrink: 0, transition: 'color 150ms ease-out' }}
            >
              <FontAwesomeIcon icon={favorites.has(selectedDoc.path) ? faStarSolid : faStar} style={{ fontSize: 14 }} />
            </IconButton>
            <Button
              component="a" href={encodeURI(selectedDoc.path)} target="_blank" rel="noopener noreferrer"
              size="small" variant="outlined"
              endIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 10 }} />}
              sx={{ flexShrink: 0, minWidth: 0 }}
            >
              Open
            </Button>
          </Stack>

          {/* Sub-toolbar */}
          <Stack direction="row" alignItems="center" sx={{ px: 1, py: 0.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0, gap: 0.5 }}>
            <IconButton size="small" aria-label="Search in document">
              <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13 }} />
            </IconButton>
            <Box sx={{ flex: 1 }} />
            <Stack direction="row" alignItems="center" sx={{ gap: 0.25 }}>
              <IconButton size="small" aria-label="Previous page"><FontAwesomeIcon icon={faChevronLeft} style={{ fontSize: 11 }} /></IconButton>
              <Typography variant="caption" sx={{ minWidth: 36, textAlign: 'center', color: 'text.secondary' }}>1 / 42</Typography>
              <IconButton size="small" aria-label="Next page"><FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 11 }} /></IconButton>
            </Stack>
            <Box sx={{ flex: 1 }} />
            <Stack direction="row" alignItems="center" sx={{ gap: 0.25 }}>
              <IconButton size="small" aria-label="Zoom out"><FontAwesomeIcon icon={faMagnifyingGlassMinus} style={{ fontSize: 13 }} /></IconButton>
              <Typography variant="caption" sx={{ minWidth: 32, textAlign: 'center', color: 'text.secondary' }}>95%</Typography>
              <IconButton size="small" aria-label="Zoom in"><FontAwesomeIcon icon={faMagnifyingGlassPlus} style={{ fontSize: 13 }} /></IconButton>
            </Stack>
          </Stack>

          {/* Content */}
          {selectedDoc.type === 'pdf' ? (
            <Box component="iframe" src={encodeURI(selectedDoc.path)} title={selectedDoc.name} sx={{ flex: 1, border: 'none', display: 'block' }} />
          ) : (
            <Stack alignItems="center" justifyContent="center" sx={{ flex: 1, bgcolor: 'grey.200', p: 3, overflow: 'auto' }}>
              <Box sx={{
                width: '100%', maxWidth: 420, aspectRatio: '8.5 / 11',
                bgcolor: 'background.paper', borderRadius: '4px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.14)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                gap: 2, p: 4,
              }}>
                <Box sx={{ color: DOC_TYPE_COLOR[selectedDoc.type], fontSize: 44 }}>
                  <FontAwesomeIcon icon={DOC_TYPE_ICON[selectedDoc.type]} />
                </Box>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Preview not available for {selectedDoc.type.toUpperCase()} files
                </Typography>
                <Button component="a" href={encodeURI(selectedDoc.path)} download variant="outlined" size="small">
                  Download
                </Button>
              </Box>
            </Stack>
          )}
        </Box>
      )}
    </Box>
  );
}

// ── Q&A ───────────────────────────────────────────────────────────────────────

const QA_ITEMS = [
  { id: 'Q-001', subject: 'Clarification on EBITDA adjustments in FY2024', status: 'open', age: '2d', mine: true },
  { id: 'Q-002', subject: 'Status of the data center lease renewal', status: 'answered', age: '5d', mine: false },
  { id: 'Q-003', subject: 'Are there any pending regulatory approvals?', status: 'open', age: '1d', mine: true },
  { id: 'Q-004', subject: 'Breakdown of deferred revenue by segment', status: 'pending', age: '3d', mine: false },
  { id: 'Q-005', subject: 'IP ownership transfer confirmation', status: 'answered', age: '8d', mine: false },
];

const STATUS_COLOR: Record<string, 'warning' | 'success' | 'default'> = {
  open: 'warning',
  answered: 'success',
  pending: 'default',
};

function QATab() {
  return (
    <Stack spacing={3}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="h6" fontWeight={600}>
          Q&A Threads
        </Typography>
        <Button variant="contained" size="small" startIcon={<FontAwesomeIcon icon={faMessage} />}>
          New question
        </Button>
      </Stack>

      <Stack spacing={1.5}>
        {QA_ITEMS.map((q) => (
          <Card
            key={q.id}
            variant="outlined"
            sx={{ px: 2.5, py: 2, cursor: 'pointer', '&:hover': { borderColor: 'primary.main' }, transition: 'border-color 150ms ease-out' }}
          >
            <Stack direction="row" alignItems="flex-start" spacing={2}>
              <Box sx={{ color: 'text.disabled', fontSize: 12, pt: '3px', flexShrink: 0 }}>
                <FontAwesomeIcon icon={faCircle} />
              </Box>
              <Stack flex={1} spacing={0.5}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                    {q.id}
                  </Typography>
                  {q.mine && <Chip label="Mine" size="small" sx={{ height: 16, fontSize: 10, '& .MuiChip-label': { px: '5px' } }} />}
                </Stack>
                <Typography variant="body2" fontWeight={500}>
                  {q.subject}
                </Typography>
              </Stack>
              <Stack alignItems="flex-end" spacing={0.5} flexShrink={0}>
                <Chip
                  label={q.status}
                  size="small"
                  color={STATUS_COLOR[q.status]}
                  variant="outlined"
                />
                <Typography variant="caption" color="text.secondary">
                  {q.age} ago
                </Typography>
              </Stack>
            </Stack>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}

// ── Tasks ─────────────────────────────────────────────────────────────────────

interface DiligenceItem {
  id: number;
  category: string;
  item: string;
  status: 'Not started' | 'In progress' | 'Complete' | 'Blocked';
  dueDate: string;
  owner: string;
}

interface Headline {
  id: number;
  severity: 'critical' | 'caution' | 'positive' | 'neutral';
  category: string;
  text: string;
  author: string;
  date: string;
}

interface FindingsReport {
  id: number;
  title: string;
  category: string;
  author: string;
  date: string;
  status: 'Draft' | 'Final';
}

const DILIGENCE_CATEGORY_COLOR: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  Financial: 'success',
  Legal: 'primary',
  Tax: 'warning',
  HR: 'error',
  IT: 'info',
  Commercial: 'secondary',
};

const DILIGENCE_STATUS_COLOR: Record<string, 'default' | 'primary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Not started': 'default',
  'In progress': 'info',
  Complete: 'success',
  Blocked: 'error',
};

const HEADLINE_CONFIG: Record<Headline['severity'], { chipColor: 'error' | 'warning' | 'success' | 'info'; borderColor: string; icon: typeof faTriangleExclamation; label: string }> = {
  critical: { chipColor: 'error', borderColor: 'error.main', icon: faTriangleExclamation, label: 'Critical' },
  caution: { chipColor: 'warning', borderColor: 'warning.main', icon: faCircleExclamation, label: 'Caution' },
  positive: { chipColor: 'success', borderColor: 'success.main', icon: faCheckCircle, label: 'Positive' },
  neutral: { chipColor: 'info', borderColor: 'info.main', icon: faCircleInfo, label: 'Neutral' },
};

const TEAM_MEMBERS = [
  'Lord Timothy Dexter',
  'Sarah Chen',
  'Marcus Webb',
  'Priya Sharma',
  'James Whitfield',
  'Diana Park',
  'Robert Okafor',
  'Anika Brennan',
];

const MOCK_DILIGENCE_ITEMS: DiligenceItem[] = [
  { id: 1, category: 'Financial', item: 'Review FY2022–FY2024 audited financial statements', status: 'In progress', dueDate: 'May 14', owner: 'Lord Timothy Dexter' },
  { id: 2, category: 'Financial', item: 'Validate revenue recognition policies and practices', status: 'Not started', dueDate: 'May 16', owner: 'Sarah Chen' },
  { id: 3, category: 'Financial', item: 'Review working capital adjustments and methodology', status: 'Not started', dueDate: 'May 18', owner: 'Lord Timothy Dexter' },
  { id: 4, category: 'Financial', item: 'Analyze debt schedule and outstanding obligations', status: 'Complete', dueDate: 'May 10', owner: 'Marcus Webb' },
  { id: 5, category: 'Financial', item: 'Confirm normalized EBITDA bridge and adjustments', status: 'Not started', dueDate: 'May 20', owner: 'Sarah Chen' },
  { id: 6, category: 'Legal', item: 'Review corporate structure and subsidiary entities', status: 'In progress', dueDate: 'May 12', owner: 'James Whitfield' },
  { id: 7, category: 'Legal', item: 'Review material contracts and change-of-control provisions', status: 'Not started', dueDate: 'May 15', owner: 'Diana Park' },
  { id: 8, category: 'Legal', item: 'Confirm IP ownership and assignment schedules', status: 'Not started', dueDate: 'May 14', owner: 'Lord Timothy Dexter' },
  { id: 9, category: 'Legal', item: 'Review outstanding litigation and contingent liabilities', status: 'Complete', dueDate: 'May 9', owner: 'James Whitfield' },
  { id: 10, category: 'Legal', item: 'Validate regulatory approvals and operating licenses', status: 'Not started', dueDate: 'May 19', owner: 'Diana Park' },
  { id: 11, category: 'Tax', item: 'Review federal and state tax returns (3 years)', status: 'Not started', dueDate: 'May 17', owner: 'Lord Timothy Dexter' },
  { id: 12, category: 'Tax', item: 'Assess transfer pricing documentation and policies', status: 'Not started', dueDate: 'May 20', owner: 'Priya Sharma' },
  { id: 13, category: 'Tax', item: 'Review tax sharing agreements with affiliates', status: 'Not started', dueDate: 'May 21', owner: 'Priya Sharma' },
  { id: 14, category: 'HR', item: 'Cross-check HR headcount with current org chart', status: 'In progress', dueDate: 'May 16', owner: 'Lord Timothy Dexter' },
  { id: 15, category: 'HR', item: 'Review key employee retention and incentive agreements', status: 'Not started', dueDate: 'May 18', owner: 'Sarah Chen' },
  { id: 16, category: 'HR', item: 'Validate benefits obligations and pension liabilities', status: 'Not started', dueDate: 'May 20', owner: 'Marcus Webb' },
  { id: 17, category: 'IT', item: 'Assess cybersecurity posture and recent incident history', status: 'Not started', dueDate: 'May 19', owner: 'Marcus Webb' },
  { id: 18, category: 'IT', item: 'Review software licensing agreements and open-source usage', status: 'Not started', dueDate: 'May 21', owner: 'Lord Timothy Dexter' },
  { id: 19, category: 'IT', item: 'Evaluate ERP and core infrastructure service contracts', status: 'Not started', dueDate: 'May 22', owner: 'Priya Sharma' },
  { id: 20, category: 'Commercial', item: 'Review top 10 customer contracts for renewal risk', status: 'Complete', dueDate: 'May 8', owner: 'Sarah Chen' },
  { id: 21, category: 'Commercial', item: 'Assess competitive positioning and market share trends', status: 'Not started', dueDate: 'May 19', owner: 'Lord Timothy Dexter' },
  { id: 22, category: 'Commercial', item: 'Review supplier concentration and key dependencies', status: 'Not started', dueDate: 'May 21', owner: 'Marcus Webb' },
];

const MOCK_HEADLINES: Headline[] = [
  { id: 1, severity: 'critical', category: 'Financial', text: 'Revenue concentration risk: top 3 customers account for 72% of ARR, with contracts expiring within 18 months.', author: 'Sarah Chen', date: 'May 7' },
  { id: 2, severity: 'caution', category: 'Legal', text: 'Two open IP assignment gaps identified — former contractor contributions not formally assigned to the company.', author: 'James Whitfield', date: 'May 8' },
  { id: 3, severity: 'positive', category: 'Financial', text: 'Gross margin expanded 8 points YoY to 74%, driven by successful cloud migration of legacy on-prem infrastructure.', author: 'Lord Timothy Dexter', date: 'May 6' },
  { id: 4, severity: 'caution', category: 'HR', text: 'Three of five VP-level leaders have no retention agreements in place. Succession risk if deal closes before agreements are secured.', author: 'Sarah Chen', date: 'May 8' },
  { id: 5, severity: 'neutral', category: 'Commercial', text: 'Pipeline coverage ratio is 3.4x, in line with SaaS benchmarks. No material channel conflicts identified in the sales motion.', author: 'Lord Timothy Dexter', date: 'May 7' },
  { id: 6, severity: 'positive', category: 'IT', text: 'SOC 2 Type II certification is current with no significant findings in the last two consecutive audit cycles.', author: 'Marcus Webb', date: 'May 6' },
];

const MOCK_FINDINGS_REPORTS: FindingsReport[] = [
  { id: 1, title: 'Financial Diligence Summary — Project Meridian', category: 'Financial', author: 'Sarah Chen', date: 'May 7', status: 'Draft' },
  { id: 2, title: 'Legal Risk Assessment and IP Review', category: 'Legal', author: 'James Whitfield', date: 'May 8', status: 'Draft' },
  { id: 3, title: 'Commercial Market Position Analysis', category: 'Commercial', author: 'Lord Timothy Dexter', date: 'May 6', status: 'Final' },
  { id: 4, title: 'IT Infrastructure and Security Assessment', category: 'IT', author: 'Marcus Webb', date: 'May 7', status: 'Draft' },
];

function DiligenceTable({
  items,
  showOwner,
  flaggedItems,
  onToggleFlag,
  onReassign,
}: {
  items: DiligenceItem[];
  showOwner: boolean;
  flaggedItems: Set<number>;
  onToggleFlag: (id: number) => void;
  onReassign?: (id: number, anchor: HTMLElement) => void;
}) {
  return (
    <TableContainer component={Card} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'action.hover' }}>
            <TableCell sx={{ width: 36, color: 'text.secondary', fontWeight: 500, fontSize: 12 }}>#</TableCell>
            <TableCell sx={{ width: 110, fontWeight: 500, fontSize: 12 }}>Category</TableCell>
            <TableCell sx={{ fontWeight: 500, fontSize: 12 }}>Task</TableCell>
            {showOwner && <TableCell sx={{ width: 160, fontWeight: 500, fontSize: 12 }}>Owner</TableCell>}
            <TableCell sx={{ width: 80, fontWeight: 500, fontSize: 12 }}>Due</TableCell>
            <TableCell sx={{ width: 120, fontWeight: 500, fontSize: 12 }}>Status</TableCell>
            <TableCell sx={{ width: 40 }} />
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((row, idx) => {
            const isComplete = row.status === 'Complete';
            const isFlagged = flaggedItems.has(row.id);
            return (
              <TableRow
                key={row.id}
                sx={{
                  opacity: isComplete ? 0.55 : 1,
                  bgcolor: isFlagged ? 'warning.50' : 'inherit',
                  '&:hover': { bgcolor: isFlagged ? 'warning.50' : 'action.hover' },
                  cursor: 'pointer',
                }}
              >
                <TableCell sx={{ color: 'text.disabled', fontSize: 11 }}>
                  {String(idx + 1).padStart(2, '0')}
                </TableCell>
                <TableCell>
                  <Chip label={row.category} size="small" color={DILIGENCE_CATEGORY_COLOR[row.category] ?? 'default'} variant="outlined" sx={{ fontSize: 11 }} />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ textDecoration: isComplete ? 'line-through' : 'none', color: isComplete ? 'text.disabled' : 'text.primary' }}>
                    {row.item}
                  </Typography>
                </TableCell>
                {showOwner && (
                  <TableCell>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={0.5}
                      sx={{ cursor: onReassign ? 'pointer' : 'default', width: 'fit-content' }}
                      onClick={(e) => onReassign?.(row.id, e.currentTarget as HTMLElement)}
                    >
                      <Typography variant="body2" sx={{ color: row.owner === 'Lord Timothy Dexter' ? 'primary.main' : 'text.secondary' }}>
                        {row.owner === 'Lord Timothy Dexter' ? 'You' : row.owner}
                      </Typography>
                      {onReassign && (
                        <Box sx={{ color: 'text.disabled', fontSize: 10, opacity: 0, '.MuiTableRow-root:hover &': { opacity: 1 } }}>
                          <FontAwesomeIcon icon={faPen} />
                        </Box>
                      )}
                    </Stack>
                  </TableCell>
                )}
                <TableCell>
                  <Typography variant="caption" color="text.secondary">{row.dueDate}</Typography>
                </TableCell>
                <TableCell>
                  <Chip label={row.status} size="small" color={DILIGENCE_STATUS_COLOR[row.status]} variant="filled" sx={{ fontSize: 11 }} />
                </TableCell>
                <TableCell sx={{ p: 0.5 }}>
                  <Tooltip title={isFlagged ? 'Remove flag' : 'Flag for attention'}>
                    <IconButton size="small" onClick={() => onToggleFlag(row.id)} sx={{ color: isFlagged ? 'warning.main' : 'text.disabled', '&:hover': { color: 'warning.main' } }}>
                      <FontAwesomeIcon icon={isFlagged ? faFlagSolid : faFlag} style={{ fontSize: 12 }} />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function AddTaskDialog({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (task: Omit<DiligenceItem, 'id'>) => void }) {
  const [category, setCategory] = useState('Financial');
  const [itemText, setItemText] = useState('');
  const [owner, setOwner] = useState('Lord Timothy Dexter');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<DiligenceItem['status']>('Not started');

  const handleAdd = () => {
    if (!itemText.trim()) return;
    onAdd({ category, item: itemText.trim(), owner, dueDate, status });
    setItemText('');
    setDueDate('');
    setStatus('Not started');
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add task</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <FormControl size="small" fullWidth>
            <InputLabel>Category</InputLabel>
            <Select value={category} label="Category" onChange={(e) => setCategory(e.target.value)}>
              {Object.keys(DILIGENCE_CATEGORY_COLOR).map((cat) => (
                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField size="small" fullWidth label="Task description" value={itemText} onChange={(e) => setItemText(e.target.value)} multiline rows={2} autoFocus />
          <FormControl size="small" fullWidth>
            <InputLabel>Owner</InputLabel>
            <Select value={owner} label="Owner" onChange={(e) => setOwner(e.target.value)}>
              {TEAM_MEMBERS.map((m) => (
                <MenuItem key={m} value={m}>{m === 'Lord Timothy Dexter' ? 'You (Lord Timothy Dexter)' : m}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Stack direction="row" spacing={2}>
            <TextField size="small" fullWidth label="Due date" placeholder="e.g. May 30" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            <FormControl size="small" fullWidth>
              <InputLabel>Status</InputLabel>
              <Select value={status} label="Status" onChange={(e) => setStatus(e.target.value as DiligenceItem['status'])}>
                {(['Not started', 'In progress', 'Complete', 'Blocked'] as const).map((s) => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleAdd} disabled={!itemText.trim()}>Add task</Button>
      </DialogActions>
    </Dialog>
  );
}

function TasksTab() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importState, setImportState] = useState<'empty' | 'processing' | 'imported'>('empty');
  const [fileName, setFileName] = useState('');
  const [items, setItems] = useState<DiligenceItem[]>(MOCK_DILIGENCE_ITEMS);
  const [flaggedItems, setFlaggedItems] = useState<Set<number>>(new Set());
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [reassignAnchor, setReassignAnchor] = useState<HTMLElement | null>(null);
  const [reassignItemId, setReassignItemId] = useState<number | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    e.target.value = '';
    setImportState('processing');
    setTimeout(() => setImportState('imported'), 1600);
  };

  const toggleFlag = (id: number) => {
    setFlaggedItems((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleReassign = (id: number, anchor: HTMLElement) => {
    setReassignItemId(id);
    setReassignAnchor(anchor);
  };

  const applyReassign = (newOwner: string) => {
    if (reassignItemId !== null) {
      setItems((prev) => prev.map((i) => (i.id === reassignItemId ? { ...i, owner: newOwner } : i)));
    }
    setReassignAnchor(null);
    setReassignItemId(null);
  };

  const addTask = (task: Omit<DiligenceItem, 'id'>) => {
    const newId = Math.max(...items.map((i) => i.id)) + 1;
    setItems((prev) => [...prev, { ...task, id: newId }]);
    setAddTaskOpen(false);
  };

  const myItems = items.filter((i) => i.owner === 'Lord Timothy Dexter');
  const flaggedCount = flaggedItems.size;

  return (
    <>
      <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: 'none' }} onChange={handleFileChange} />

      <AddTaskDialog open={addTaskOpen} onClose={() => setAddTaskOpen(false)} onAdd={addTask} />

      <Menu anchorEl={reassignAnchor} open={Boolean(reassignAnchor)} onClose={() => { setReassignAnchor(null); setReassignItemId(null); }}>
        {TEAM_MEMBERS.map((m) => (
          <MenuItem key={m} onClick={() => applyReassign(m)} selected={reassignItemId !== null && items.find((i) => i.id === reassignItemId)?.owner === m}>
            {m === 'Lord Timothy Dexter' ? 'You (Lord Timothy Dexter)' : m}
          </MenuItem>
        ))}
      </Menu>

      {/* ── Empty state ── */}
      {importState === 'empty' && (
        <Stack spacing={4} alignItems="center" sx={{ pt: 6, pb: 8, maxWidth: 780, mx: 'auto' }}>
          <Stack spacing={1} alignItems="center" textAlign="center">
            <Box sx={{ fontSize: 36, color: 'text.disabled', mb: 0.5 }}>
              <FontAwesomeIcon icon={faListCheck} />
            </Box>
            <Typography variant="h6" fontWeight={600}>Set up your diligence list</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 440 }}>
              Track everything your team needs to review. Choose how you'd like to get started.
            </Typography>
          </Stack>
          <Stack direction="row" spacing={2.5} sx={{ width: '100%' }}>
            <Card variant="outlined" sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column', gap: 2, cursor: 'pointer', transition: 'border-color 150ms ease-out', '&:hover': { borderColor: 'primary.main' } }}>
              <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: 'text.secondary' }}>
                <FontAwesomeIcon icon={faFileArrowUp} />
              </Box>
              <Stack spacing={0.5} flex={1}>
                <Typography variant="body1" fontWeight={600}>Import from Excel</Typography>
                <Typography variant="body2" color="text.secondary">Upload your existing diligence checklist. We'll map columns to categories, owners, and due dates.</Typography>
              </Stack>
              <Button variant="outlined" size="small" sx={{ alignSelf: 'flex-start' }} onClick={() => fileInputRef.current?.click()}>Upload file</Button>
            </Card>
            <Card variant="outlined" sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column', gap: 2, cursor: 'pointer', transition: 'border-color 150ms ease-out', '&:hover': { borderColor: 'primary.main' } }}>
              <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: 'text.secondary' }}>
                <FontAwesomeIcon icon={faSquareList} />
              </Box>
              <Stack spacing={0.5} flex={1}>
                <Typography variant="body1" fontWeight={600}>Start from a template</Typography>
                <Typography variant="body2" color="text.secondary">Pick a standard M&A diligence template — legal, financial, operational, or IT — and customize from there.</Typography>
              </Stack>
              <Button variant="outlined" size="small" sx={{ alignSelf: 'flex-start' }}>Browse templates</Button>
            </Card>
            <Card variant="outlined" sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column', gap: 2, position: 'relative', borderColor: 'primary.main', overflow: 'visible' }}>
              <Box sx={{ position: 'absolute', top: -12, right: 16, bgcolor: 'primary.main', color: 'primary.contrastText', px: 1.25, py: 0.25, borderRadius: 1, fontSize: 11, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>Upgrade</Box>
              <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: 'primary.contrastText' }}>
                <FontAwesomeIcon icon={faSparkles} />
              </Box>
              <Stack spacing={0.5} flex={1}>
                <Typography variant="body1" fontWeight={600}>Build with Datasite AI</Typography>
                <Typography variant="body2" color="text.secondary">Datasite analyzes the documents in this room and the deal profile to generate a tailored diligence list automatically.</Typography>
              </Stack>
              <Button variant="contained" size="small" sx={{ alignSelf: 'flex-start' }}>Unlock AI build</Button>
            </Card>
          </Stack>
          <Typography variant="caption" color="text.disabled" textAlign="center">
            You can always add, reorder, or import items after your list is set up.
          </Typography>
        </Stack>
      )}

      {/* ── Processing ── */}
      {importState === 'processing' && (
        <Stack spacing={2} alignItems="center" sx={{ pt: 10 }}>
          <CircularProgress size={32} />
          <Typography variant="body2" color="text.secondary">Importing <strong>{fileName}</strong>…</Typography>
        </Stack>
      )}

      {/* ── Imported view ── */}
      {importState === 'imported' && (
        <Stack spacing={4}>
          {/* Source + flagged summary bar */}
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box sx={{ color: '#217346', fontSize: 16 }}>
                <FontAwesomeIcon icon={faFileExcel} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                Imported from <strong>{fileName}</strong>
              </Typography>
              {flaggedCount > 0 && (
                <Chip
                  icon={<FontAwesomeIcon icon={faFlagSolid} style={{ fontSize: 11 }} />}
                  label={`${flaggedCount} flagged`}
                  size="small"
                  color="warning"
                  variant="outlined"
                />
              )}
            </Stack>
            <Button size="small" variant="text" onClick={() => setImportState('empty')}>Replace import</Button>
          </Stack>

          {/* Your tasks */}
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Typography variant="subtitle1" fontWeight={600}>Your tasks</Typography>
                <Chip label={myItems.length} size="small" />
              </Stack>
              <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faPlus} />} onClick={() => setAddTaskOpen(true)}>
                Add task
              </Button>
            </Stack>
            <DiligenceTable items={myItems} showOwner={false} flaggedItems={flaggedItems} onToggleFlag={toggleFlag} onReassign={handleReassign} />
          </Stack>

          {/* Full diligence list */}
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Typography variant="subtitle1" fontWeight={600}>Full diligence list</Typography>
                <Chip label={items.length} size="small" />
              </Stack>
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faPlus} />} onClick={() => setAddTaskOpen(true)}>
                  Add task
                </Button>
                <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faFileArrowUp} />}>
                  Export
                </Button>
              </Stack>
            </Stack>
            <DiligenceTable items={items} showOwner={true} flaggedItems={flaggedItems} onToggleFlag={toggleFlag} onReassign={handleReassign} />
          </Stack>

          {/* Headlines */}
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Typography variant="subtitle1" fontWeight={600}>Headlines</Typography>
                <Chip label={MOCK_HEADLINES.length} size="small" />
              </Stack>
              <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faPlus} />}>
                Add headline
              </Button>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              {MOCK_HEADLINES.map((h) => {
                const cfg = HEADLINE_CONFIG[h.severity];
                const isFlagged = flaggedItems.has(1000 + h.id);
                return (
                  <Card
                    key={h.id}
                    variant="outlined"
                    sx={{ p: 2, borderLeft: '3px solid', borderLeftColor: cfg.borderColor }}
                  >
                    <Stack spacing={1}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Chip label={cfg.label} size="small" color={cfg.chipColor} variant="filled" sx={{ fontSize: 11 }} />
                          <Chip label={h.category} size="small" color={DILIGENCE_CATEGORY_COLOR[h.category] ?? 'default'} variant="outlined" sx={{ fontSize: 11 }} />
                        </Stack>
                        <Tooltip title={isFlagged ? 'Remove flag' : 'Flag for attention'}>
                          <IconButton size="small" onClick={() => toggleFlag(1000 + h.id)} sx={{ color: isFlagged ? 'warning.main' : 'text.disabled', '&:hover': { color: 'warning.main' } }}>
                            <FontAwesomeIcon icon={isFlagged ? faFlagSolid : faFlag} style={{ fontSize: 12 }} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                      <Typography variant="body2">{h.text}</Typography>
                      <Typography variant="caption" color="text.disabled">{h.author} · {h.date}</Typography>
                    </Stack>
                  </Card>
                );
              })}
            </Box>
          </Stack>

          {/* Findings Reports */}
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Typography variant="subtitle1" fontWeight={600}>Findings reports</Typography>
                <Chip label={MOCK_FINDINGS_REPORTS.length} size="small" />
              </Stack>
              <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faFileArrowUp} />}>
                Upload report
              </Button>
            </Stack>
            <TableContainer component={Card} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell sx={{ fontWeight: 500, fontSize: 12 }}>Report</TableCell>
                    <TableCell sx={{ width: 120, fontWeight: 500, fontSize: 12 }}>Category</TableCell>
                    <TableCell sx={{ width: 160, fontWeight: 500, fontSize: 12 }}>Author</TableCell>
                    <TableCell sx={{ width: 80, fontWeight: 500, fontSize: 12 }}>Date</TableCell>
                    <TableCell sx={{ width: 80, fontWeight: 500, fontSize: 12 }}>Status</TableCell>
                    <TableCell sx={{ width: 40 }} />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {MOCK_FINDINGS_REPORTS.map((r) => {
                    const isFlagged = flaggedItems.has(2000 + r.id);
                    return (
                      <TableRow key={r.id} sx={{ '&:hover': { bgcolor: 'action.hover' }, cursor: 'pointer' }}>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Box sx={{ color: 'text.disabled', fontSize: 14 }}>
                              <FontAwesomeIcon icon={faFileLines} />
                            </Box>
                            <Typography variant="body2">{r.title}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip label={r.category} size="small" color={DILIGENCE_CATEGORY_COLOR[r.category] ?? 'default'} variant="outlined" sx={{ fontSize: 11 }} />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: r.author === 'Lord Timothy Dexter' ? 'primary.main' : 'text.secondary' }}>
                            {r.author === 'Lord Timothy Dexter' ? 'You' : r.author}
                          </Typography>
                        </TableCell>
                        <TableCell><Typography variant="caption" color="text.secondary">{r.date}</Typography></TableCell>
                        <TableCell>
                          <Chip label={r.status} size="small" color={r.status === 'Final' ? 'success' : 'default'} variant="outlined" sx={{ fontSize: 11 }} />
                        </TableCell>
                        <TableCell sx={{ p: 0.5 }}>
                          <Tooltip title={isFlagged ? 'Remove flag' : 'Flag for attention'}>
                            <IconButton size="small" onClick={() => toggleFlag(2000 + r.id)} sx={{ color: isFlagged ? 'warning.main' : 'text.disabled', '&:hover': { color: 'warning.main' } }}>
                              <FontAwesomeIcon icon={isFlagged ? faFlagSolid : faFlag} style={{ fontSize: 12 }} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </Stack>
      )}
    </>
  );
}

// ── Team ──────────────────────────────────────────────────────────────────────

interface TeamMember {
  name: string;
  role: string;
  lastLogin: string;
  completed: number;
  outstanding: number;
}

interface TeamGroup {
  label: string;
  members: TeamMember[];
}

const TEAM_GROUPS: TeamGroup[] = [
  {
    label: 'Your Firm',
    members: [
      { name: 'Lord Timothy Dexter', role: 'Analyst', lastLogin: 'Active now', completed: 12, outstanding: 6 },
      { name: 'Sarah Chen', role: 'VP, Corporate Development', lastLogin: '2 hours ago', completed: 18, outstanding: 3 },
      { name: 'Marcus Webb', role: 'Senior Analyst', lastLogin: '1 day ago', completed: 9, outstanding: 8 },
      { name: 'Priya Sharma', role: 'Associate', lastLogin: '3 hours ago', completed: 21, outstanding: 1 },
    ],
  },
  {
    label: 'Legal Counsel',
    members: [
      { name: 'James Whitfield', role: 'Partner, Morrison & Foerster', lastLogin: '4 days ago', completed: 5, outstanding: 2 },
      { name: 'Diana Park', role: 'Associate, Morrison & Foerster', lastLogin: '2 days ago', completed: 4, outstanding: 5 },
    ],
  },
  {
    label: 'Financial Advisors',
    members: [
      { name: 'Robert Okafor', role: 'Managing Director, Goldman Sachs', lastLogin: '1 week ago', completed: 3, outstanding: 0 },
      { name: 'Anika Brennan', role: 'Vice President, Goldman Sachs', lastLogin: '3 days ago', completed: 7, outstanding: 2 },
    ],
  },
];

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

function TeamTab() {
  return (
    <Stack spacing={4}>
      {TEAM_GROUPS.map((group) => (
        <Stack key={group.label} spacing={1.5}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Typography variant="subtitle2" fontWeight={600}>
              {group.label}
            </Typography>
            <Typography variant="caption" color="text.disabled">
              {group.members.length} {group.members.length === 1 ? 'member' : 'members'}
            </Typography>
          </Stack>

          <Card variant="outlined" sx={{ overflow: 'hidden' }}>
            {/* Column header */}
            <Stack
              direction="row"
              alignItems="center"
              sx={{ px: 2, py: 0.75, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'action.hover' }}
            >
              <Box sx={{ flex: 1 }} />
              <Typography variant="caption" color="text.disabled" sx={{ width: 120, textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>
                Last login
              </Typography>
              <Typography variant="caption" color="text.disabled" sx={{ width: 80, textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>
                Completed
              </Typography>
              <Typography variant="caption" color="text.disabled" sx={{ width: 90, textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>
                Outstanding
              </Typography>
            </Stack>

            {group.members.map((member, i) => {
              const isLast = i === group.members.length - 1;
              const isMe = member.name === 'Lord Timothy Dexter';
              return (
                <Stack
                  key={member.name}
                  direction="row"
                  alignItems="center"
                  sx={{
                    px: 2, py: 1.25,
                    borderBottom: !isLast ? '1px solid' : 'none',
                    borderColor: 'divider',
                    bgcolor: isMe ? 'action.hover' : 'transparent',
                  }}
                >
                  {/* Avatar */}
                  <Box
                    sx={{
                      width: 32, height: 32, borderRadius: '50%',
                      bgcolor: isMe ? 'primary.main' : 'action.selected',
                      color: isMe ? 'primary.contrastText' : 'text.secondary',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 600, flexShrink: 0, mr: 1.5,
                    }}
                  >
                    {getInitials(member.name)}
                  </Box>

                  {/* Name + role */}
                  <Stack sx={{ flex: 1, minWidth: 0 }} spacing={0}>
                    <Stack direction="row" alignItems="center" spacing={0.75}>
                      <Typography variant="body2" fontWeight={isMe ? 600 : 500} sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {member.name}
                      </Typography>
                      {isMe && (
                        <Chip label="You" size="small" color="primary" sx={{ height: 16, fontSize: 10, '& .MuiChip-label': { px: '5px' } }} />
                      )}
                    </Stack>
                    <Typography variant="caption" color="text.secondary" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {member.role}
                    </Typography>
                  </Stack>

                  {/* Last login */}
                  <Typography
                    variant="caption"
                    sx={{
                      width: 120, textAlign: 'right', flexShrink: 0,
                      color: member.lastLogin === 'Active now' ? 'success.main' : 'text.secondary',
                      fontWeight: member.lastLogin === 'Active now' ? 500 : 400,
                    }}
                  >
                    {member.lastLogin}
                  </Typography>

                  {/* Completed */}
                  <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={0.5} sx={{ width: 80, flexShrink: 0 }}>
                    <Box sx={{ color: 'success.main', fontSize: 11 }}>
                      <FontAwesomeIcon icon={faCheckCircle} />
                    </Box>
                    <Typography variant="caption" color="text.secondary">{member.completed}</Typography>
                  </Stack>

                  {/* Outstanding */}
                  <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={0.5} sx={{ width: 90, flexShrink: 0 }}>
                    <Box sx={{ color: member.outstanding > 0 ? 'warning.main' : 'text.disabled', fontSize: 11 }}>
                      <FontAwesomeIcon icon={faClock} />
                    </Box>
                    <Typography variant="caption" color={member.outstanding > 0 ? 'text.secondary' : 'text.disabled'}>
                      {member.outstanding}
                    </Typography>
                  </Stack>
                </Stack>
              );
            })}
          </Card>
        </Stack>
      ))}
    </Stack>
  );
}
