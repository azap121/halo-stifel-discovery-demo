import {
  faAngleLeft,
  faAngleRight,
  faAnglesLeft,
  faAnglesRight,
  faBars,
  faBolt,
  faArrowDownToLine,
  faArrowRight,
  faBarsStaggered,
  faChartColumn,
  faChevronDown,
  faCircleCheck,
  faCircleDot,
  faCircleQuestion,
  faMessageQuestion,
  faClockRotateLeft,
  faComment,
  faFile,
  faFileExcel,
  faFileLines,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFileZipper,
  faTriangleExclamation,
  faFolder,
  faFolderOpen,
  faGripHorizontal,
  faList,
  faMagnifyingGlass,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faPaperclip,
  faPen,
  faCheck,
  faImage,
  faSitemap,
  faSliders,
  faSortAmountDown,
  faSidebar,
  faExpandWide,
  faCompressWide,
  faLanguage,
  faCopy,
  faStar,
  faSparkles,
  faTrash,
  faXmark,
  faArrowTurnDownLeft,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AiAssistantSvg from '~/assets/ai-assistant-icon.svg';
import BlueflameSvg from '~/assets/blueflame-icon.svg';
import DatasiteLogoCircleSvg from '~/assets/datasite-logo-circle.svg';
import SubmitButtonSvg from '~/assets/submit-button.svg';
import DiligenceBlockSvg from '~/assets/diligence-block.svg';
import {
  Box,
  Breadcrumbs,
  Card,
  CardActionArea,
  Collapse,
  Dialog,
  DialogContent,
  GlobalStyles,
  InputAdornment,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Paper,
  Popover,
  Popper,
  Select,
  SelectChangeEvent,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DatasiteAppSwitcher, DatasitePrototypeShell } from '~/shared';
import LandingPage from './LandingPage';
import SceneToggle from './SceneToggle';
import SellerTogglePage from './SellerTogglePage';
import type { SceneKey } from './SceneToggle';
import { SidecarBulkQa, SidecarProjectBrief, SidecarUpsellInline, UpsellModal } from './SidecarScenes';
import {
  HaloButton,
  HaloChip,
  HaloDivider,
  HaloIconButton,
  HaloLink,
  HaloMenu,
  HaloProgress,
  HaloTooltip,
} from '~/theme/halo/components';
import { accessibleColors, amber, amethyst, citrine, emerald, moondust, ruby, tanzanite } from '~/theme/halo/theme';

// ── Brand constants ───────────────────────────────────────────────────────────
// #3B1F8C is the Blueflame AI brand color — not in the Halo gemstone ramp.
const BLUEFLAME_PURPLE = '#3B1F8C';
// #5046e5 is the prompt-library accent — Blueflame-family, not in the Halo ramp.
const AI_BADGE_ACCENT  = '#5046e5';

// ── Types ─────────────────────────────────────────────────────────────────────

type FileType = 'excel' | 'pdf' | 'powerpoint' | 'word' | 'zip' | 'other';
type ViewMode  = 'list' | 'grid' | 'tree';
type Page      = 'dashboard' | 'documents' | 'qa';
// SceneKey is imported from ./SceneToggle — re-export not needed here.

interface ViewerDoc {
  id: string;
  name: string;
  fileType: FileType;
  pages: number;
  size: string;
}

interface AnnotationThreadEntry {
  role: 'reviewer' | 'dealteam';
  author: string;
  date: string;
  text: string;
}

interface Annotation {
  id: string;
  type: 'question';
  selectedText: string;
  note: string;
  page: number;
  docId: string;
  docName: string;
  // question-only fields
  category?: string;
  highPriority?: boolean;
  answered?: boolean;
  answerUnread?: boolean;
  answer?: string;
  imageUrl?: string;
  thread?: AnnotationThreadEntry[];
}

// ── Dashboard data ────────────────────────────────────────────────────────────

interface DashDoc {
  id: string;
  name: string;
  category: string;
  subCategory: string;
  fileType: FileType;
  addedAt: string;
  isNew: boolean;
  pages: number;
  sizeMb: number;
}

// ── Small Deal (12 docs) ──────────────────────────────────────────────────────
const SMALL_DEAL_DOCS: DashDoc[] = [
  { id: 'd1',  name: 'Q1 2026 Financial Model — Final.xlsx',          category: 'Finance',               subCategory: 'Financial Reports',                       fileType: 'excel',      addedAt: '2 hours ago', isNew: true,  pages: 24, sizeMb: 4.2  },
  { id: 'd2',  name: 'Management Presentation v2.pptx',               category: 'General Information',   subCategory: 'Correspondence',                          fileType: 'powerpoint', addedAt: 'Yesterday',   isNew: true,  pages: 42, sizeMb: 12.1 },
  { id: 'd3',  name: 'Revenue Recognition Policy.pdf',                category: 'Accounting',            subCategory: 'Accounting Reports',                      fileType: 'pdf',        addedAt: 'Yesterday',   isNew: true,  pages: 8,  sizeMb: 1.8  },
  { id: 'd4',  name: 'IT Security Assessment Summary.docx',           category: 'Operational Information', subCategory: 'Operational Data Summary',              fileType: 'word',       addedAt: '2 days ago',  isNew: true,  pages: 15, sizeMb: 2.3  },
  { id: 'd5',  name: 'Employment Agreement Template.docx',            category: 'Human Resources',       subCategory: 'Employment Contract',                     fileType: 'word',       addedAt: '2 days ago',  isNew: true,  pages: 6,  sizeMb: 0.4  },
  { id: 'd6',  name: 'EBITDA Bridge 2023–2025.xlsx',                  category: 'Finance',               subCategory: 'Financial Reports',                       fileType: 'excel',      addedAt: 'Apr 23',      isNew: false, pages: 18, sizeMb: 5.7  },
  { id: 'd7',  name: 'Customer Contract — Acme Corp.pdf',             category: 'Operational Information', subCategory: 'Sales Contract',                        fileType: 'pdf',        addedAt: 'Apr 22',      isNew: false, pages: 32, sizeMb: 2.0  },
  { id: 'd8',  name: 'Market Share Analysis.pdf',                     category: 'General Information',   subCategory: 'Correspondence',                          fileType: 'pdf',        addedAt: 'Apr 21',      isNew: false, pages: 14, sizeMb: 1.5  },
  { id: 'd9',  name: 'HR Org Chart v3.pdf',                           category: 'General Information',   subCategory: 'Organization Chart',                      fileType: 'pdf',        addedAt: 'Apr 20',      isNew: false, pages: 4,  sizeMb: 0.9  },
  { id: 'd10', name: 'Tax Structuring Analysis — Draft.pdf',          category: 'Tax',                   subCategory: 'Tax Planning Documents',                  fileType: 'pdf',        addedAt: 'Apr 19',      isNew: false, pages: 22, sizeMb: 3.1  },
  { id: 'd11', name: 'Board Presentation Q4 2025.pptx',               category: 'General Information',   subCategory: 'Meeting Minutes',                         fileType: 'powerpoint', addedAt: 'Apr 18',      isNew: false, pages: 38, sizeMb: 8.4  },
  { id: 'd12', name: 'Software License Inventory.xlsx',               category: 'Operational Information', subCategory: 'Operational Data Summary',              fileType: 'excel',      addedAt: 'Apr 17',      isNew: false, pages: 10, sizeMb: 1.2  },
];

// ── Big Deal (144 docs — Financial 32, Commercial 28, Legal 30, HR 18, Tech 22, Tax 14)
const BIG_DEAL_DOCS: DashDoc[] = [
  // Financial (bd1–bd32)
  { id:'bd1',  name:'Q1 2026 Financial Model — Final.xlsx',    category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'2 hours ago', isNew:true,  pages:24, sizeMb:4.2  },
  { id:'bd2',  name:'FY2025 Audited Financial Statements.pdf', category:'Accounting', subCategory:'Audited Financial Reports', fileType:'pdf',       addedAt:'Yesterday',   isNew:true,  pages:58, sizeMb:8.4  },
  { id:'bd3',  name:'FY2024 Audited Financial Statements.pdf', category:'Accounting', subCategory:'Audited Financial Reports', fileType:'pdf',       addedAt:'2 days ago',  isNew:true,  pages:56, sizeMb:8.1  },
  { id:'bd4',  name:'EBITDA Bridge 2023–2025.xlsx',            category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'3 days ago',  isNew:true,  pages:18, sizeMb:5.7  },
  { id:'bd5',  name:'Q4 2025 Management Accounts.xlsx',        category:'Accounting', subCategory:'Accounting Reports',      fileType:'excel',      addedAt:'Apr 29',      isNew:true,  pages:22, sizeMb:3.8  },
  { id:'bd6',  name:'5-Year Financial Forecast.xlsx',          category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Apr 28',      isNew:true,  pages:34, sizeMb:6.2  },
  { id:'bd7',  name:'FY2023 Audited Financial Statements.pdf', category:'Accounting', subCategory:'Audited Financial Reports', fileType:'pdf',       addedAt:'Apr 27',      isNew:true,  pages:52, sizeMb:7.9  },
  { id:'bd8',  name:'Working Capital Analysis.xlsx',           category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Apr 25',      isNew:true,  pages:16, sizeMb:2.8  },
  { id:'bd9',  name:'Q3 2025 Management Accounts.xlsx',        category:'Accounting', subCategory:'Accounting Reports',      fileType:'excel',      addedAt:'Apr 23',      isNew:false, pages:22, sizeMb:3.6  },
  { id:'bd10', name:'Q2 2025 Management Accounts.xlsx',        category:'Accounting', subCategory:'Accounting Reports',      fileType:'excel',      addedAt:'Apr 20',      isNew:false, pages:22, sizeMb:3.4  },
  { id:'bd11', name:'Q1 2025 Management Accounts.xlsx',        category:'Accounting', subCategory:'Accounting Reports',      fileType:'excel',      addedAt:'Apr 18',      isNew:false, pages:20, sizeMb:3.2  },
  { id:'bd12', name:'Cash Flow Bridge FY2024–2025.xlsx',       category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Apr 15',      isNew:false, pages:14, sizeMb:2.1  },
  { id:'bd13', name:'Capex Schedule 2023–2026.xlsx',           category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Apr 12',      isNew:false, pages:10, sizeMb:1.9  },
  { id:'bd14', name:'Debt Schedule — Current.xlsx',            category:'Finance',    subCategory:'Credit or Loan Agreement', fileType:'excel',     addedAt:'Apr 8',       isNew:false, pages:8,  sizeMb:1.4  },
  { id:'bd15', name:'Net Revenue Retention Analysis.xlsx',     category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Apr 3',       isNew:false, pages:12, sizeMb:2.3  },
  { id:'bd16', name:'ARR Waterfall 2024.xlsx',                 category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Mar 28',      isNew:false, pages:10, sizeMb:1.8  },
  { id:'bd17', name:'Gross Margin by Product Line.xlsx',       category:'Accounting', subCategory:'Accounting Reports',      fileType:'excel',      addedAt:'Mar 21',      isNew:false, pages:16, sizeMb:2.9  },
  { id:'bd18', name:'Customer Cohort Analysis.xlsx',           category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Mar 15',      isNew:false, pages:20, sizeMb:3.1  },
  { id:'bd19', name:'Budget vs. Actuals FY2025.xlsx',          category:'Accounting', subCategory:'Accounting Reports',      fileType:'excel',      addedAt:'Mar 8',       isNew:false, pages:18, sizeMb:2.7  },
  { id:'bd20', name:'KPI Dashboard Q4 2025.xlsx',              category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Mar 1',       isNew:false, pages:12, sizeMb:1.6  },
  { id:'bd21', name:'Bank Statements — Q4 2025.pdf',           category:'Finance',    subCategory:'Bank Statement',          fileType:'pdf',        addedAt:'Feb 22',      isNew:false, pages:48, sizeMb:7.2  },
  { id:'bd22', name:'Accounts Receivable Aging Report.xlsx',   category:'Accounting', subCategory:'Accounting Reports',      fileType:'excel',      addedAt:'Feb 15',      isNew:false, pages:14, sizeMb:1.8  },
  { id:'bd23', name:'Deferred Revenue Schedule.xlsx',          category:'Accounting', subCategory:'Accounting Reports',      fileType:'excel',      addedAt:'Feb 8',       isNew:false, pages:10, sizeMb:1.3  },
  { id:'bd24', name:'Sensitivity Analysis — Base Case.xlsx',   category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Feb 1',       isNew:false, pages:22, sizeMb:3.4  },
  { id:'bd25', name:'Revenue by Geography FY2025.xlsx',        category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Jan 25',      isNew:false, pages:14, sizeMb:1.9  },
  { id:'bd26', name:'Unit Economics Analysis.xlsx',            category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Jan 18',      isNew:false, pages:18, sizeMb:2.4  },
  { id:'bd27', name:'Rule of 40 Scorecard.xlsx',               category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Jan 11',      isNew:false, pages:8,  sizeMb:1.1  },
  { id:'bd28', name:'Free Cash Flow Bridge FY2025.xlsx',       category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Jan 4',       isNew:false, pages:12, sizeMb:1.7  },
  { id:'bd29', name:'SaaS Metrics Dashboard Q1 2026.xlsx',     category:'Finance',    subCategory:'Financial Reports',       fileType:'excel',      addedAt:'Dec 28',      isNew:false, pages:16, sizeMb:2.2  },
  { id:'bd30', name:'Financial Close Memo — Q4 2025.pdf',      category:'Accounting', subCategory:'Accounting Reports',      fileType:'pdf',        addedAt:'Dec 21',      isNew:false, pages:10, sizeMb:1.4  },
  { id:'bd31', name:'Monthly Management Report — March 2026.xlsx',category:'Accounting',subCategory:'Accounting Reports',   fileType:'excel',      addedAt:'Dec 15',      isNew:false, pages:22, sizeMb:2.8  },
  { id:'bd32', name:'Investor Summary — Financial Highlights.pdf',category:'Finance', subCategory:'Financial Statements',   fileType:'pdf',        addedAt:'Dec 8',       isNew:false, pages:18, sizeMb:2.6  },
  // Commercial (bd33–bd60)
  { id:'bd33', name:'Management Presentation v2.pptx',         category:'General Information',    subCategory:'Correspondence',                         fileType:'powerpoint', addedAt:'2 hours ago', isNew:true,  pages:42, sizeMb:12.1 },
  { id:'bd34', name:'Sales Pipeline — Current.xlsx',           category:'Marketing and Sales',    subCategory:'Sales Quote',                            fileType:'excel',      addedAt:'Yesterday',   isNew:true,  pages:28, sizeMb:3.4  },
  { id:'bd35', name:'Top 20 Customer Profiles.pdf',            category:'Marketing and Sales',    subCategory:'Order Form',                             fileType:'pdf',        addedAt:'2 days ago',  isNew:true,  pages:36, sizeMb:5.2  },
  { id:'bd36', name:'Board Presentation Q4 2025.pptx',         category:'General Information',    subCategory:'Meeting Minutes',                        fileType:'powerpoint', addedAt:'3 days ago',  isNew:true,  pages:38, sizeMb:8.4  },
  { id:'bd37', name:'Go-to-Market Strategy 2026.pptx',         category:'Marketing and Sales',    subCategory:'Marketing & Brand Partnership Agreements', fileType:'powerpoint', addedAt:'Apr 29',    isNew:true,  pages:32, sizeMb:7.8  },
  { id:'bd38', name:'Market Share Analysis.pdf',               category:'General Information',    subCategory:'Correspondence',                         fileType:'pdf',        addedAt:'Apr 28',      isNew:true,  pages:14, sizeMb:1.5  },
  { id:'bd39', name:'Annual Recurring Revenue by Segment.xlsx',category:'Finance',                subCategory:'Financial Reports',                      fileType:'excel',      addedAt:'Apr 27',      isNew:true,  pages:18, sizeMb:2.4  },
  { id:'bd40', name:'Product Roadmap FY2026.pptx',             category:'Operational Information',subCategory:'Operational Data Summary',               fileType:'powerpoint', addedAt:'Apr 25',      isNew:true,  pages:24, sizeMb:6.1  },
  { id:'bd41', name:'Pricing Strategy Document.pdf',           category:'Marketing and Sales',    subCategory:'Sales Quote',                            fileType:'pdf',        addedAt:'Apr 23',      isNew:false, pages:20, sizeMb:2.8  },
  { id:'bd42', name:'Net Promoter Score Report Q4 2025.pdf',   category:'Operational Information',subCategory:'Operational Data Summary',               fileType:'pdf',        addedAt:'Apr 20',      isNew:false, pages:16, sizeMb:1.9  },
  { id:'bd43', name:'Customer Churn Analysis 2025.xlsx',       category:'Operational Information',subCategory:'Operational Data Summary',               fileType:'excel',      addedAt:'Apr 18',      isNew:false, pages:14, sizeMb:2.1  },
  { id:'bd44', name:'Channel Strategy Overview.pdf',           category:'Marketing and Sales',    subCategory:'Marketing & Brand Partnership Agreements', fileType:'pdf',      addedAt:'Apr 15',      isNew:false, pages:12, sizeMb:1.4  },
  { id:'bd45', name:'Sales Compensation Plan FY2026.pdf',      category:'Human Resources',        subCategory:'Employee Bonus Plan',                    fileType:'pdf',        addedAt:'Apr 12',      isNew:false, pages:18, sizeMb:2.3  },
  { id:'bd46', name:'CRM Data Export — Enterprise Accounts.xlsx',category:'Operational Information',subCategory:'Operational Data Summary',             fileType:'excel',      addedAt:'Apr 8',       isNew:false, pages:44, sizeMb:5.8  },
  { id:'bd47', name:'Win/Loss Analysis H2 2025.pdf',           category:'Marketing and Sales',    subCategory:'Sales Quote',                            fileType:'pdf',        addedAt:'Apr 3',       isNew:false, pages:22, sizeMb:2.9  },
  { id:'bd48', name:'Analyst Report — Industry Overview.pdf',  category:'General Information',    subCategory:'Correspondence',                         fileType:'pdf',        addedAt:'Mar 28',      isNew:false, pages:28, sizeMb:4.1  },
  { id:'bd49', name:'Investor Deck v4.pptx',                   category:'General Information',    subCategory:'Correspondence',                         fileType:'powerpoint', addedAt:'Mar 21',      isNew:false, pages:34, sizeMb:9.2  },
  { id:'bd50', name:'Partner Agreement — TechPartner Inc.pdf', category:'Operational Information',subCategory:'Partnership Agreement',                  fileType:'pdf',        addedAt:'Mar 15',      isNew:false, pages:14, sizeMb:1.8  },
  { id:'bd51', name:'Press Coverage Compilation.pdf',          category:'Marketing and Sales',    subCategory:'Marketing & Brand Partnership Agreements', fileType:'pdf',      addedAt:'Mar 8',       isNew:false, pages:32, sizeMb:3.6  },
  { id:'bd52', name:'Case Study — Top Client.pdf',             category:'Marketing and Sales',    subCategory:'Marketing & Brand Partnership Agreements', fileType:'pdf',      addedAt:'Mar 1',       isNew:false, pages:8,  sizeMb:1.1  },
  { id:'bd53', name:'Product Demo Script v3.docx',             category:'Marketing and Sales',    subCategory:'Sales Quote',                            fileType:'word',       addedAt:'Feb 22',      isNew:false, pages:12, sizeMb:0.8  },
  { id:'bd54', name:'Marketing Attribution Report 2025.xlsx',  category:'Marketing and Sales',    subCategory:'Marketing & Brand Partnership Agreements', fileType:'excel',    addedAt:'Feb 15',      isNew:false, pages:16, sizeMb:2.2  },
  { id:'bd55', name:'Reseller Agreement — EMEA.pdf',           category:'Operational Information',subCategory:'Reseller Agreement',                     fileType:'pdf',        addedAt:'Feb 8',       isNew:false, pages:22, sizeMb:1.9  },
  { id:'bd56', name:'Competitive Landscape Overview.pdf',      category:'General Information',    subCategory:'Correspondence',                         fileType:'pdf',        addedAt:'Feb 1',       isNew:false, pages:24, sizeMb:3.2  },
  { id:'bd57', name:'Renewal Rate Analysis 2025.xlsx',         category:'Operational Information',subCategory:'Operational Data Summary',               fileType:'excel',      addedAt:'Jan 25',      isNew:false, pages:10, sizeMb:1.4  },
  { id:'bd58', name:'Sales Territory Map FY2026.pdf',          category:'Marketing and Sales',    subCategory:'Order Form',                             fileType:'pdf',        addedAt:'Jan 18',      isNew:false, pages:6,  sizeMb:0.9  },
  { id:'bd59', name:'Customer Success Playbook.pdf',           category:'Operational Information',subCategory:'Operational Data Summary',               fileType:'pdf',        addedAt:'Jan 11',      isNew:false, pages:18, sizeMb:2.1  },
  { id:'bd60', name:'Channel Partner Performance Report.xlsx', category:'Operational Information',subCategory:'Operational Data Summary',               fileType:'excel',      addedAt:'Jan 4',       isNew:false, pages:14, sizeMb:1.7  },
  // Legal (bd61–bd90)
  { id:'bd61', name:'Revenue Recognition Policy.pdf',          category:'Accounting',                            subCategory:'Accounting Reports',              fileType:'pdf',  addedAt:'2 hours ago', isNew:true,  pages:8,  sizeMb:1.8  },
  { id:'bd62', name:'Certificate of Incorporation.pdf',        category:'Environmental, Social, and Governance', subCategory:'Articles of Incorporation',        fileType:'pdf',  addedAt:'Yesterday',   isNew:true,  pages:6,  sizeMb:0.8  },
  { id:'bd63', name:'Amended & Restated Bylaws.pdf',           category:'Environmental, Social, and Governance', subCategory:'Corporate Governance Documents',   fileType:'pdf',  addedAt:'2 days ago',  isNew:true,  pages:24, sizeMb:2.2  },
  { id:'bd64', name:'Shareholder Agreement.pdf',               category:'Legal',                                 subCategory:'Shareholders Rights Agreements',   fileType:'pdf',  addedAt:'3 days ago',  isNew:true,  pages:48, sizeMb:5.4  },
  { id:'bd65', name:'IP Assignment Agreements.pdf',            category:'Legal',                                 subCategory:'Assignment Agreement',             fileType:'pdf',  addedAt:'Apr 29',      isNew:true,  pages:18, sizeMb:1.9  },
  { id:'bd66', name:'Patent Portfolio Summary.pdf',            category:'Legal',                                 subCategory:'Certificate Documents',            fileType:'pdf',  addedAt:'Apr 28',      isNew:true,  pages:32, sizeMb:4.1  },
  { id:'bd67', name:'SOC 2 Type II Report.pdf',                category:'Environmental, Social, and Governance', subCategory:'Risk Management Materials',        fileType:'pdf',  addedAt:'Apr 27',      isNew:true,  pages:64, sizeMb:9.8  },
  { id:'bd68', name:'Data Processing Agreement Template.pdf',  category:'Legal',                                 subCategory:'License Agreement',               fileType:'pdf',  addedAt:'Apr 25',      isNew:true,  pages:22, sizeMb:2.4  },
  { id:'bd69', name:'Customer Contract — Acme Corp.pdf',       category:'Operational Information',               subCategory:'Sales Contract',                  fileType:'pdf',  addedAt:'Apr 23',      isNew:false, pages:32, sizeMb:2.0  },
  { id:'bd70', name:'Customer Contract — GlobalBank Corp.pdf', category:'Operational Information',               subCategory:'Sales Contract',                  fileType:'pdf',  addedAt:'Apr 20',      isNew:false, pages:38, sizeMb:2.8  },
  { id:'bd71', name:'Customer Contract — MedTech Partners.pdf',category:'Operational Information',               subCategory:'Sales Contract',                  fileType:'pdf',  addedAt:'Apr 18',      isNew:false, pages:28, sizeMb:2.1  },
  { id:'bd72', name:'GDPR Compliance Attestation.pdf',         category:'Legal',                                 subCategory:'Certificate Documents',            fileType:'pdf',  addedAt:'Apr 15',      isNew:false, pages:16, sizeMb:1.4  },
  { id:'bd73', name:'Board Resolutions — FY2025.pdf',          category:'Environmental, Social, and Governance', subCategory:'Corporate Governance Documents',   fileType:'pdf',  addedAt:'Apr 12',      isNew:false, pages:12, sizeMb:1.1  },
  { id:'bd74', name:'Trademark Registrations.pdf',             category:'Legal',                                 subCategory:'Certificate Documents',            fileType:'pdf',  addedAt:'Apr 8',       isNew:false, pages:14, sizeMb:1.3  },
  { id:'bd75', name:'Software License Agreement — Enterprise.pdf',category:'Legal',                              subCategory:'License Agreement',               fileType:'pdf',  addedAt:'Apr 3',       isNew:false, pages:28, sizeMb:2.6  },
  { id:'bd76', name:'Vendor Agreement — AWS.pdf',              category:'Operational Information',               subCategory:'Service Agreement',               fileType:'pdf',  addedAt:'Mar 28',      isNew:false, pages:18, sizeMb:1.7  },
  { id:'bd77', name:'Vendor Agreement — Salesforce.pdf',       category:'Operational Information',               subCategory:'Service Agreement',               fileType:'pdf',  addedAt:'Mar 21',      isNew:false, pages:16, sizeMb:1.5  },
  { id:'bd78', name:'Non-Disclosure Agreement Template.docx',  category:'Legal',                                 subCategory:'Non-Disclosure Agreement (NDA)',   fileType:'word', addedAt:'Mar 15',      isNew:false, pages:8,  sizeMb:0.4  },
  { id:'bd79', name:'Employment Litigation Summary.pdf',       category:'Legal',                                 subCategory:'Settlement Agreements',           fileType:'pdf',  addedAt:'Mar 8',       isNew:false, pages:24, sizeMb:2.8  },
  { id:'bd80', name:'Regulatory Correspondence — SEC.pdf',     category:'General Information',                   subCategory:'Correspondence',                  fileType:'pdf',  addedAt:'Mar 1',       isNew:false, pages:18, sizeMb:1.9  },
  { id:'bd81', name:'Terms of Service v3.pdf',                 category:'Legal',                                 subCategory:'License Agreement',               fileType:'pdf',  addedAt:'Feb 22',      isNew:false, pages:14, sizeMb:1.2  },
  { id:'bd82', name:'Privacy Policy v2.pdf',                   category:'Legal',                                 subCategory:'Certificate Documents',            fileType:'pdf',  addedAt:'Feb 15',      isNew:false, pages:10, sizeMb:0.9  },
  { id:'bd83', name:'Insurance Policy Summary.pdf',            category:'Legal',                                 subCategory:'Insurance Policy Documents',       fileType:'pdf',  addedAt:'Feb 8',       isNew:false, pages:22, sizeMb:2.1  },
  { id:'bd84', name:'Escrow Agreement — Draft.pdf',            category:'Legal',                                 subCategory:'Escrow Agreement',                fileType:'pdf',  addedAt:'Feb 1',       isNew:false, pages:32, sizeMb:2.9  },
  { id:'bd85', name:'Master Services Agreement Template.docx', category:'Operational Information',               subCategory:'Service Agreement',               fileType:'word', addedAt:'Jan 25',      isNew:false, pages:18, sizeMb:1.3  },
  { id:'bd86', name:'IP License Agreement — Inbound.pdf',      category:'Legal',                                 subCategory:'License Agreement',               fileType:'pdf',  addedAt:'Jan 18',      isNew:false, pages:24, sizeMb:2.4  },
  { id:'bd87', name:'Environmental Compliance Summary.pdf',    category:'Environmental, Social, and Governance', subCategory:'Environmental Report',             fileType:'pdf',  addedAt:'Jan 11',      isNew:false, pages:12, sizeMb:1.1  },
  { id:'bd88', name:'Regulatory Filing — FY2025.pdf',          category:'Tax',                                   subCategory:'Tax Reporting Statements',         fileType:'pdf',  addedAt:'Jan 4',       isNew:false, pages:28, sizeMb:2.8  },
  { id:'bd89', name:'Litigation Register.pdf',                 category:'Legal',                                 subCategory:'Settlement Agreements',           fileType:'pdf',  addedAt:'Dec 28',      isNew:false, pages:16, sizeMb:1.6  },
  { id:'bd90', name:'Material Contracts Summary.pdf',          category:'Other',                                 subCategory:'None of the above',               fileType:'pdf',  addedAt:'Dec 21',      isNew:false, pages:20, sizeMb:1.9  },
  // HR (bd91–bd108)
  { id:'bd91', name:'Employment Agreement Template.docx',      category:'Human Resources',      subCategory:'Employment Contract',       fileType:'word',  addedAt:'2 hours ago', isNew:true,  pages:6,  sizeMb:0.4  },
  { id:'bd92', name:'Headcount Report — March 2026.xlsx',      category:'General Information',  subCategory:'Organization Chart',        fileType:'excel', addedAt:'Yesterday',   isNew:true,  pages:18, sizeMb:2.1  },
  { id:'bd93', name:'Key Employee Retention Agreements.pdf',   category:'Human Resources',      subCategory:'Retention Agreement',       fileType:'pdf',   addedAt:'2 days ago',  isNew:true,  pages:24, sizeMb:2.8  },
  { id:'bd94', name:'Equity Plan — 2022 Stock Option Plan.pdf',category:'Human Resources',      subCategory:'Equity Compensation Plan',  fileType:'pdf',   addedAt:'3 days ago',  isNew:true,  pages:38, sizeMb:4.2  },
  { id:'bd95', name:'Executive Compensation Summary.pdf',      category:'Human Resources',      subCategory:'Deferred Compensation Plan',fileType:'pdf',   addedAt:'Apr 29',      isNew:true,  pages:22, sizeMb:2.6  },
  { id:'bd96', name:'HR Org Chart v3.pdf',                     category:'General Information',  subCategory:'Organization Chart',        fileType:'pdf',   addedAt:'Apr 23',      isNew:false, pages:4,  sizeMb:0.9  },
  { id:'bd97', name:'Employee Benefits Summary FY2026.pdf',    category:'Human Resources',      subCategory:'Employee Benefit Plan',     fileType:'pdf',   addedAt:'Apr 20',      isNew:false, pages:28, sizeMb:3.1  },
  { id:'bd98', name:'401(k) Plan Documents.pdf',               category:'Human Resources',      subCategory:'Deferred Compensation Plan',fileType:'pdf',   addedAt:'Apr 18',      isNew:false, pages:44, sizeMb:5.2  },
  { id:'bd99', name:'Health Insurance Plan Overview.pdf',      category:'Human Resources',      subCategory:'Employee Benefit Plan',     fileType:'pdf',   addedAt:'Apr 15',      isNew:false, pages:18, sizeMb:1.9  },
  { id:'bd100',name:'Performance Review Framework.docx',       category:'Human Resources',      subCategory:'Employee Handbook',         fileType:'word',  addedAt:'Apr 12',      isNew:false, pages:16, sizeMb:1.4  },
  { id:'bd101',name:'Employee Handbook v4.pdf',                category:'Human Resources',      subCategory:'Employee Handbook',         fileType:'pdf',   addedAt:'Apr 8',       isNew:false, pages:48, sizeMb:5.8  },
  { id:'bd102',name:'PTO and Leave Policy.pdf',                category:'Human Resources',      subCategory:'Employee Handbook',         fileType:'pdf',   addedAt:'Apr 3',       isNew:false, pages:12, sizeMb:1.1  },
  { id:'bd103',name:'Training & Development Budget.xlsx',      category:'Human Resources',      subCategory:'Employee Benefit Plan',     fileType:'excel', addedAt:'Mar 28',      isNew:false, pages:8,  sizeMb:0.9  },
  { id:'bd104',name:'Turnover Analysis FY2025.xlsx',           category:'General Information',  subCategory:'Correspondence',            fileType:'excel', addedAt:'Mar 21',      isNew:false, pages:14, sizeMb:1.6  },
  { id:'bd105',name:'Organizational Design Memo.docx',         category:'General Information',  subCategory:'Correspondence',            fileType:'word',  addedAt:'Mar 15',      isNew:false, pages:6,  sizeMb:0.5  },
  { id:'bd106',name:'Contractor Roster — Q1 2026.xlsx',        category:'Human Resources',      subCategory:'Employment Contract',       fileType:'excel', addedAt:'Mar 8',       isNew:false, pages:16, sizeMb:1.8  },
  { id:'bd107',name:'EEO Reporting Summary 2025.pdf',          category:'Human Resources',      subCategory:'Employee Benefit Plan',     fileType:'pdf',   addedAt:'Mar 1',       isNew:false, pages:12, sizeMb:1.2  },
  { id:'bd108',name:'Workforce Planning Model FY2026.xlsx',    category:'Human Resources',      subCategory:'Employee Benefit Plan',     fileType:'excel', addedAt:'Feb 22',      isNew:false, pages:18, sizeMb:2.3  },
  // Technology (bd109–bd130)
  { id:'bd109',name:'IT Security Assessment Summary.docx',     category:'Operational Information',subCategory:'Operational Data Summary', fileType:'word',       addedAt:'2 hours ago', isNew:true,  pages:15, sizeMb:2.3  },
  { id:'bd110',name:'System Architecture Diagram v2.pdf',      category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Yesterday',   isNew:true,  pages:24, sizeMb:6.8  },
  { id:'bd111',name:'Cloud Infrastructure Cost Report.xlsx',   category:'Finance',                subCategory:'Financial Reports',       fileType:'excel',      addedAt:'2 days ago',  isNew:true,  pages:18, sizeMb:2.4  },
  { id:'bd112',name:'Penetration Test Report 2025.pdf',        category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'3 days ago',  isNew:true,  pages:48, sizeMb:7.2  },
  { id:'bd113',name:'Vulnerability Assessment Summary.pdf',    category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Apr 29',      isNew:true,  pages:28, sizeMb:3.6  },
  { id:'bd114',name:'IT Roadmap FY2026.pptx',                  category:'Operational Information',subCategory:'Operational Data Summary', fileType:'powerpoint', addedAt:'Apr 28',      isNew:true,  pages:32, sizeMb:8.1  },
  { id:'bd115',name:'Software License Inventory.xlsx',         category:'Operational Information',subCategory:'Operational Data Summary', fileType:'excel',      addedAt:'Apr 23',      isNew:false, pages:10, sizeMb:1.2  },
  { id:'bd116',name:'Data Center Overview.pdf',                category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Apr 20',      isNew:false, pages:22, sizeMb:3.1  },
  { id:'bd117',name:'Disaster Recovery Plan.pdf',              category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Apr 18',      isNew:false, pages:28, sizeMb:3.4  },
  { id:'bd118',name:'Business Continuity Plan.pdf',            category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Apr 15',      isNew:false, pages:24, sizeMb:2.9  },
  { id:'bd119',name:'Network Security Policy.pdf',             category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Apr 12',      isNew:false, pages:18, sizeMb:2.1  },
  { id:'bd120',name:'Technical Debt Assessment.docx',          category:'Operational Information',subCategory:'Operational Data Summary', fileType:'word',       addedAt:'Apr 8',       isNew:false, pages:20, sizeMb:1.8  },
  { id:'bd121',name:'Third-Party Integration Map.pdf',         category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Apr 3',       isNew:false, pages:16, sizeMb:2.4  },
  { id:'bd122',name:'Data Retention Policy.pdf',               category:'Legal',                  subCategory:'Certificate Documents',   fileType:'pdf',        addedAt:'Mar 28',      isNew:false, pages:10, sizeMb:1.1  },
  { id:'bd123',name:'Backup and Recovery Procedures.docx',     category:'Operational Information',subCategory:'Operational Data Summary', fileType:'word',       addedAt:'Mar 21',      isNew:false, pages:14, sizeMb:1.3  },
  { id:'bd124',name:'SLA Agreements — Key Vendors.pdf',        category:'Operational Information',subCategory:'Support Agreement',       fileType:'pdf',        addedAt:'Mar 15',      isNew:false, pages:22, sizeMb:2.2  },
  { id:'bd125',name:'Incident Response Plan.pdf',              category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Mar 8',       isNew:false, pages:18, sizeMb:1.9  },
  { id:'bd126',name:'Access Control Policy.pdf',               category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Mar 1',       isNew:false, pages:12, sizeMb:1.2  },
  { id:'bd127',name:'DevOps Pipeline Overview.pdf',            category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Feb 22',      isNew:false, pages:16, sizeMb:2.1  },
  { id:'bd128',name:'Database Architecture Summary.pdf',       category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Feb 15',      isNew:false, pages:22, sizeMb:2.8  },
  { id:'bd129',name:'SDLC Documentation.pdf',                  category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Feb 8',       isNew:false, pages:36, sizeMb:4.4  },
  { id:'bd130',name:'API Documentation Overview.pdf',          category:'Operational Information',subCategory:'Operational Data Summary', fileType:'pdf',        addedAt:'Feb 1',       isNew:false, pages:44, sizeMb:5.6  },
  // Tax (bd131–bd144)
  { id:'bd131',name:'FY2025 Federal Tax Return.pdf',           category:'Tax', subCategory:'Tax Return',               fileType:'pdf',   addedAt:'2 hours ago', isNew:true,  pages:62, sizeMb:8.4  },
  { id:'bd132',name:'FY2024 Federal Tax Return.pdf',           category:'Tax', subCategory:'Tax Return',               fileType:'pdf',   addedAt:'Yesterday',   isNew:true,  pages:58, sizeMb:7.9  },
  { id:'bd133',name:'FY2023 Federal Tax Return.pdf',           category:'Tax', subCategory:'Tax Return',               fileType:'pdf',   addedAt:'2 days ago',  isNew:true,  pages:54, sizeMb:7.4  },
  { id:'bd134',name:'Transfer Pricing Study 2025.pdf',         category:'Tax', subCategory:'Tax Planning Documents',   fileType:'pdf',   addedAt:'3 days ago',  isNew:true,  pages:48, sizeMb:6.2  },
  { id:'bd135',name:'Tax Structuring Analysis — Draft.pdf',    category:'Tax', subCategory:'Tax Planning Documents',   fileType:'pdf',   addedAt:'Apr 23',      isNew:false, pages:22, sizeMb:3.1  },
  { id:'bd136',name:'R&D Tax Credit Analysis.pdf',             category:'Tax', subCategory:'Tax Planning Documents',   fileType:'pdf',   addedAt:'Apr 20',      isNew:false, pages:28, sizeMb:3.8  },
  { id:'bd137',name:'State Tax Returns — All Jurisdictions 2025.pdf',category:'Tax',subCategory:'Tax Return',          fileType:'pdf',   addedAt:'Apr 18',      isNew:false, pages:84, sizeMb:11.2 },
  { id:'bd138',name:'Tax Provision Workpapers FY2025.xlsx',    category:'Tax', subCategory:'Tax Reporting Statements', fileType:'excel', addedAt:'Apr 15',      isNew:false, pages:36, sizeMb:4.8  },
  { id:'bd139',name:'NOL Carryforward Schedule.xlsx',          category:'Tax', subCategory:'Tax Reporting Statements', fileType:'excel', addedAt:'Apr 12',      isNew:false, pages:12, sizeMb:1.6  },
  { id:'bd140',name:'International Tax Summary.pdf',           category:'Tax', subCategory:'Tax Planning Documents',   fileType:'pdf',   addedAt:'Apr 8',       isNew:false, pages:24, sizeMb:3.2  },
  { id:'bd141',name:'Sales Tax Compliance Report.xlsx',        category:'Tax', subCategory:'Tax Reporting Statements', fileType:'excel', addedAt:'Apr 3',       isNew:false, pages:18, sizeMb:2.1  },
  { id:'bd142',name:'Qualified Small Business Stock Analysis.pdf',category:'Tax',subCategory:'Tax Planning Documents', fileType:'pdf',   addedAt:'Mar 28',      isNew:false, pages:14, sizeMb:1.8  },
  { id:'bd143',name:'Tax Risk Summary Memo.pdf',               category:'Tax', subCategory:'Tax Planning Documents',   fileType:'pdf',   addedAt:'Mar 21',      isNew:false, pages:18, sizeMb:2.2  },
  { id:'bd144',name:'Tax Due Diligence Request List.docx',     category:'Other',subCategory:'None of the above',       fileType:'word',  addedAt:'Mar 15',      isNew:false, pages:8,  sizeMb:0.6  },
  // Other (bd145–bd158)
  { id:'bd145',name:'Signing Checklist & Closing Deliverables.pdf', category:'Other', subCategory:'None of the above', fileType:'pdf',  addedAt:'2 hours ago', isNew:true,  pages:4,  sizeMb:0.6  },
  { id:'bd146',name:'Document Request Log — Tracker.xlsx',     category:'Other',      subCategory:'None of the above', fileType:'excel', addedAt:'Yesterday',   isNew:true,  pages:2,  sizeMb:0.3  },
  { id:'bd147',name:'Project Lighthouse — Deal Timeline.pdf',  category:'Other',      subCategory:'None of the above', fileType:'pdf',  addedAt:'2 days ago',  isNew:true,  pages:6,  sizeMb:0.8  },
  { id:'bd148',name:'Advisor Engagement Letters.pdf',          category:'Other',      subCategory:'None of the above', fileType:'pdf',  addedAt:'3 days ago',  isNew:true,  pages:12, sizeMb:1.4  },
  { id:'bd149',name:'NDA — Project Lighthouse.pdf',            category:'Other',      subCategory:'None of the above', fileType:'pdf',  addedAt:'Apr 29',      isNew:true,  pages:8,  sizeMb:0.7  },
  { id:'bd150',name:'Letter of Intent — Executed.pdf',         category:'Other',      subCategory:'None of the above', fileType:'pdf',  addedAt:'Apr 28',      isNew:true,  pages:14, sizeMb:1.2  },
  { id:'bd151',name:'Management Q&A Log v3.xlsx',              category:'Other',      subCategory:'None of the above', fileType:'excel', addedAt:'Apr 23',      isNew:false, pages:18, sizeMb:1.9  },
  { id:'bd152',name:'Due Diligence Scope & Work Plan.pdf',     category:'Other',      subCategory:'None of the above', fileType:'pdf',  addedAt:'Apr 20',      isNew:false, pages:10, sizeMb:1.1  },
  { id:'bd153',name:'Representations & Warranties Matrix.xlsx',category:'Other',      subCategory:'None of the above', fileType:'excel', addedAt:'Apr 18',      isNew:false, pages:24, sizeMb:2.6  },
  { id:'bd154',name:'Transaction Fees Summary.xlsx',           category:'Other',      subCategory:'None of the above', fileType:'excel', addedAt:'Apr 15',      isNew:false, pages:6,  sizeMb:0.7  },
  { id:'bd155',name:'Press Release — Draft.docx',              category:'Other',      subCategory:'None of the above', fileType:'word',  addedAt:'Apr 12',      isNew:false, pages:4,  sizeMb:0.4  },
  { id:'bd156',name:'Shareholder Notification Template.docx',  category:'Other',      subCategory:'None of the above', fileType:'word',  addedAt:'Apr 8',       isNew:false, pages:6,  sizeMb:0.5  },
  { id:'bd157',name:'Integration Planning Overview.pptx',      category:'Other',      subCategory:'None of the above', fileType:'powerpoint', addedAt:'Apr 3',  isNew:false, pages:28, sizeMb:5.4  },
  { id:'bd158',name:'Closing Conditions Checklist.pdf',        category:'Other',      subCategory:'None of the above', fileType:'pdf',  addedAt:'Mar 28',      isNew:false, pages:8,  sizeMb:0.9  },
];

// Big Deal "58% reviewed" seed — 82/144 docs (56.9%): all Financial old + selected others
const BIG_DEAL_ACTIVE_IDS = new Set([
  // Financial old: bd9–bd32 (24 docs)
  'bd9','bd10','bd11','bd12','bd13','bd14','bd15','bd16','bd17','bd18','bd19','bd20',
  'bd21','bd22','bd23','bd24','bd25','bd26','bd27','bd28','bd29','bd30','bd31','bd32',
  // Commercial old: bd41–bd52 (12 of 20)
  'bd41','bd42','bd43','bd44','bd45','bd46','bd47','bd48','bd49','bd50','bd51','bd52',
  // Legal old: bd69–bd82 (14 of 22)
  'bd69','bd70','bd71','bd72','bd73','bd74','bd75','bd76','bd77','bd78','bd79','bd80','bd81','bd82',
  // HR old: bd96–bd105 (10 of 13)
  'bd96','bd97','bd98','bd99','bd100','bd101','bd102','bd103','bd104','bd105',
  // Technology old: bd115–bd126 (12 of 16)
  'bd115','bd116','bd117','bd118','bd119','bd120','bd121','bd122','bd123','bd124','bd125','bd126',
  // Tax old: all 10 (bd135–bd144)
  'bd135','bd136','bd137','bd138','bd139','bd140','bd141','bd142','bd143','bd144',
  // Other old: bd151–bd158 (8 of 14)
  'bd151','bd152','bd153','bd154','bd155','bd156','bd157','bd158',
]);

// Big Deal folder tree — Financial 4×8, Commercial 3×(10,9,9), Legal 3×10, HR 2×9, Tech 3×(8,8,6), Tax 2×7
const BIG_DEAL_TREE: DashFolderNode[] = [
  { kind:'folder', id:'bf-01', index:'1', label:'Financial', category:'Finance', children:[
    { kind:'folder', id:'bf-01-01', index:'1.1', label:'Historical Financials', children:[
      { kind:'doc', docId:'bd1',  index:'1.1.1' }, { kind:'doc', docId:'bd2',  index:'1.1.2' },
      { kind:'doc', docId:'bd3',  index:'1.1.3' }, { kind:'doc', docId:'bd4',  index:'1.1.4' },
      { kind:'doc', docId:'bd5',  index:'1.1.5' }, { kind:'doc', docId:'bd6',  index:'1.1.6' },
      { kind:'doc', docId:'bd7',  index:'1.1.7' }, { kind:'doc', docId:'bd8',  index:'1.1.8' },
    ]},
    { kind:'folder', id:'bf-01-02', index:'1.2', label:'Management Reporting', children:[
      { kind:'doc', docId:'bd9',  index:'1.2.1' }, { kind:'doc', docId:'bd10', index:'1.2.2' },
      { kind:'doc', docId:'bd11', index:'1.2.3' }, { kind:'doc', docId:'bd12', index:'1.2.4' },
      { kind:'doc', docId:'bd13', index:'1.2.5' }, { kind:'doc', docId:'bd14', index:'1.2.6' },
      { kind:'doc', docId:'bd15', index:'1.2.7' }, { kind:'doc', docId:'bd16', index:'1.2.8' },
    ]},
    { kind:'folder', id:'bf-01-03', index:'1.3', label:'Analysis & Models', children:[
      { kind:'doc', docId:'bd17', index:'1.3.1' }, { kind:'doc', docId:'bd18', index:'1.3.2' },
      { kind:'doc', docId:'bd19', index:'1.3.3' }, { kind:'doc', docId:'bd20', index:'1.3.4' },
      { kind:'doc', docId:'bd21', index:'1.3.5' }, { kind:'doc', docId:'bd22', index:'1.3.6' },
      { kind:'doc', docId:'bd23', index:'1.3.7' }, { kind:'doc', docId:'bd24', index:'1.3.8' },
    ]},
    { kind:'folder', id:'bf-01-04', index:'1.4', label:'KPIs & Metrics', children:[
      { kind:'doc', docId:'bd25', index:'1.4.1' }, { kind:'doc', docId:'bd26', index:'1.4.2' },
      { kind:'doc', docId:'bd27', index:'1.4.3' }, { kind:'doc', docId:'bd28', index:'1.4.4' },
      { kind:'doc', docId:'bd29', index:'1.4.5' }, { kind:'doc', docId:'bd30', index:'1.4.6' },
      { kind:'doc', docId:'bd31', index:'1.4.7' }, { kind:'doc', docId:'bd32', index:'1.4.8' },
    ]},
  ]},
  { kind:'folder', id:'bf-02', index:'2', label:'Commercial', category:'Marketing and Sales', children:[
    { kind:'folder', id:'bf-02-01', index:'2.1', label:'Presentations & Investor Materials', children:[
      { kind:'doc', docId:'bd33', index:'2.1.1' }, { kind:'doc', docId:'bd34', index:'2.1.2' },
      { kind:'doc', docId:'bd35', index:'2.1.3' }, { kind:'doc', docId:'bd36', index:'2.1.4' },
      { kind:'doc', docId:'bd37', index:'2.1.5' }, { kind:'doc', docId:'bd38', index:'2.1.6' },
      { kind:'doc', docId:'bd39', index:'2.1.7' }, { kind:'doc', docId:'bd40', index:'2.1.8' },
      { kind:'doc', docId:'bd41', index:'2.1.9' }, { kind:'doc', docId:'bd42', index:'2.1.10' },
    ]},
    { kind:'folder', id:'bf-02-02', index:'2.2', label:'Sales & Pipeline', children:[
      { kind:'doc', docId:'bd43', index:'2.2.1' }, { kind:'doc', docId:'bd44', index:'2.2.2' },
      { kind:'doc', docId:'bd45', index:'2.2.3' }, { kind:'doc', docId:'bd46', index:'2.2.4' },
      { kind:'doc', docId:'bd47', index:'2.2.5' }, { kind:'doc', docId:'bd48', index:'2.2.6' },
      { kind:'doc', docId:'bd49', index:'2.2.7' }, { kind:'doc', docId:'bd50', index:'2.2.8' },
      { kind:'doc', docId:'bd51', index:'2.2.9' },
    ]},
    { kind:'folder', id:'bf-02-03', index:'2.3', label:'Market & Competitive', children:[
      { kind:'doc', docId:'bd52', index:'2.3.1' }, { kind:'doc', docId:'bd53', index:'2.3.2' },
      { kind:'doc', docId:'bd54', index:'2.3.3' }, { kind:'doc', docId:'bd55', index:'2.3.4' },
      { kind:'doc', docId:'bd56', index:'2.3.5' }, { kind:'doc', docId:'bd57', index:'2.3.6' },
      { kind:'doc', docId:'bd58', index:'2.3.7' }, { kind:'doc', docId:'bd59', index:'2.3.8' },
      { kind:'doc', docId:'bd60', index:'2.3.9' },
    ]},
  ]},
  { kind:'folder', id:'bf-03', index:'3', label:'Legal', category:'Legal', children:[
    { kind:'folder', id:'bf-03-01', index:'3.1', label:'Corporate Documents', children:[
      { kind:'doc', docId:'bd61', index:'3.1.1' }, { kind:'doc', docId:'bd62', index:'3.1.2' },
      { kind:'doc', docId:'bd63', index:'3.1.3' }, { kind:'doc', docId:'bd64', index:'3.1.4' },
      { kind:'doc', docId:'bd65', index:'3.1.5' }, { kind:'doc', docId:'bd66', index:'3.1.6' },
      { kind:'doc', docId:'bd67', index:'3.1.7' }, { kind:'doc', docId:'bd68', index:'3.1.8' },
      { kind:'doc', docId:'bd69', index:'3.1.9' }, { kind:'doc', docId:'bd70', index:'3.1.10' },
    ]},
    { kind:'folder', id:'bf-03-02', index:'3.2', label:'Contracts', children:[
      { kind:'doc', docId:'bd71', index:'3.2.1' }, { kind:'doc', docId:'bd72', index:'3.2.2' },
      { kind:'doc', docId:'bd73', index:'3.2.3' }, { kind:'doc', docId:'bd74', index:'3.2.4' },
      { kind:'doc', docId:'bd75', index:'3.2.5' }, { kind:'doc', docId:'bd76', index:'3.2.6' },
      { kind:'doc', docId:'bd77', index:'3.2.7' }, { kind:'doc', docId:'bd78', index:'3.2.8' },
      { kind:'doc', docId:'bd79', index:'3.2.9' }, { kind:'doc', docId:'bd80', index:'3.2.10' },
    ]},
    { kind:'folder', id:'bf-03-03', index:'3.3', label:'Compliance & Regulatory', children:[
      { kind:'doc', docId:'bd81', index:'3.3.1' }, { kind:'doc', docId:'bd82', index:'3.3.2' },
      { kind:'doc', docId:'bd83', index:'3.3.3' }, { kind:'doc', docId:'bd84', index:'3.3.4' },
      { kind:'doc', docId:'bd85', index:'3.3.5' }, { kind:'doc', docId:'bd86', index:'3.3.6' },
      { kind:'doc', docId:'bd87', index:'3.3.7' }, { kind:'doc', docId:'bd88', index:'3.3.8' },
      { kind:'doc', docId:'bd89', index:'3.3.9' }, { kind:'doc', docId:'bd90', index:'3.3.10' },
    ]},
  ]},
  { kind:'folder', id:'bf-04', index:'4', label:'Human Resources', category:'Human Resources', children:[
    { kind:'folder', id:'bf-04-01', index:'4.1', label:'Organization & Compensation', children:[
      { kind:'doc', docId:'bd91', index:'4.1.1' }, { kind:'doc', docId:'bd92', index:'4.1.2' },
      { kind:'doc', docId:'bd93', index:'4.1.3' }, { kind:'doc', docId:'bd94', index:'4.1.4' },
      { kind:'doc', docId:'bd95', index:'4.1.5' }, { kind:'doc', docId:'bd96', index:'4.1.6' },
      { kind:'doc', docId:'bd97', index:'4.1.7' }, { kind:'doc', docId:'bd98', index:'4.1.8' },
      { kind:'doc', docId:'bd99', index:'4.1.9' },
    ]},
    { kind:'folder', id:'bf-04-02', index:'4.2', label:'Benefits & Policies', children:[
      { kind:'doc', docId:'bd100',index:'4.2.1' }, { kind:'doc', docId:'bd101',index:'4.2.2' },
      { kind:'doc', docId:'bd102',index:'4.2.3' }, { kind:'doc', docId:'bd103',index:'4.2.4' },
      { kind:'doc', docId:'bd104',index:'4.2.5' }, { kind:'doc', docId:'bd105',index:'4.2.6' },
      { kind:'doc', docId:'bd106',index:'4.2.7' }, { kind:'doc', docId:'bd107',index:'4.2.8' },
      { kind:'doc', docId:'bd108',index:'4.2.9' },
    ]},
    { kind:'folder', id:'bf-04-03', index:'4.3', label:'Labor Relations', children:[] },
  ]},
  { kind:'folder', id:'bf-05', index:'5', label:'Technology', category:'Operational Information', children:[
    { kind:'folder', id:'bf-05-01', index:'5.1', label:'Security & Assessment', children:[
      { kind:'doc', docId:'bd109',index:'5.1.1' }, { kind:'doc', docId:'bd110',index:'5.1.2' },
      { kind:'doc', docId:'bd111',index:'5.1.3' }, { kind:'doc', docId:'bd112',index:'5.1.4' },
      { kind:'doc', docId:'bd113',index:'5.1.5' }, { kind:'doc', docId:'bd114',index:'5.1.6' },
      { kind:'doc', docId:'bd115',index:'5.1.7' }, { kind:'doc', docId:'bd116',index:'5.1.8' },
    ]},
    { kind:'folder', id:'bf-05-02', index:'5.2', label:'Infrastructure & Architecture', children:[
      { kind:'doc', docId:'bd117',index:'5.2.1' }, { kind:'doc', docId:'bd118',index:'5.2.2' },
      { kind:'doc', docId:'bd119',index:'5.2.3' }, { kind:'doc', docId:'bd120',index:'5.2.4' },
      { kind:'doc', docId:'bd121',index:'5.2.5' }, { kind:'doc', docId:'bd122',index:'5.2.6' },
      { kind:'doc', docId:'bd123',index:'5.2.7' }, { kind:'doc', docId:'bd124',index:'5.2.8' },
    ]},
    { kind:'folder', id:'bf-05-03', index:'5.3', label:'Documentation & Process', children:[
      { kind:'doc', docId:'bd125',index:'5.3.1' }, { kind:'doc', docId:'bd126',index:'5.3.2' },
      { kind:'doc', docId:'bd127',index:'5.3.3' }, { kind:'doc', docId:'bd128',index:'5.3.4' },
      { kind:'doc', docId:'bd129',index:'5.3.5' }, { kind:'doc', docId:'bd130',index:'5.3.6' },
    ]},
    { kind:'folder', id:'bf-05-04', index:'5.4', label:'Development & Engineering', children:[] },
  ]},
  { kind:'folder', id:'bf-06', index:'6', label:'Tax', category:'Tax', children:[
    { kind:'folder', id:'bf-06-01', index:'6.1', label:'Tax Returns & Filings', children:[
      { kind:'doc', docId:'bd131',index:'6.1.1' }, { kind:'doc', docId:'bd132',index:'6.1.2' },
      { kind:'doc', docId:'bd133',index:'6.1.3' }, { kind:'doc', docId:'bd134',index:'6.1.4' },
      { kind:'doc', docId:'bd135',index:'6.1.5' }, { kind:'doc', docId:'bd136',index:'6.1.6' },
      { kind:'doc', docId:'bd137',index:'6.1.7' },
    ]},
    { kind:'folder', id:'bf-06-02', index:'6.2', label:'Analysis & Compliance', children:[
      { kind:'doc', docId:'bd138',index:'6.2.1' }, { kind:'doc', docId:'bd139',index:'6.2.2' },
      { kind:'doc', docId:'bd140',index:'6.2.3' }, { kind:'doc', docId:'bd141',index:'6.2.4' },
      { kind:'doc', docId:'bd142',index:'6.2.5' }, { kind:'doc', docId:'bd143',index:'6.2.6' },
      { kind:'doc', docId:'bd144',index:'6.2.7' },
    ]},
    { kind:'folder', id:'bf-06-03', index:'6.3', label:'Transfer Pricing', children:[] },
  ]},
  { kind:'folder', id:'bf-07', index:'7', label:'Other', category:'Other', children:[
    { kind:'folder', id:'bf-07-01', index:'7.1', label:'None of the above', children:[
      { kind:'doc', docId:'bd145',index:'7.1.1'  }, { kind:'doc', docId:'bd146',index:'7.1.2'  },
      { kind:'doc', docId:'bd147',index:'7.1.3'  }, { kind:'doc', docId:'bd148',index:'7.1.4'  },
      { kind:'doc', docId:'bd149',index:'7.1.5'  }, { kind:'doc', docId:'bd150',index:'7.1.6'  },
      { kind:'doc', docId:'bd151',index:'7.1.7'  }, { kind:'doc', docId:'bd152',index:'7.1.8'  },
      { kind:'doc', docId:'bd153',index:'7.1.9'  }, { kind:'doc', docId:'bd154',index:'7.1.10' },
      { kind:'doc', docId:'bd155',index:'7.1.11' }, { kind:'doc', docId:'bd156',index:'7.1.12' },
      { kind:'doc', docId:'bd157',index:'7.1.13' }, { kind:'doc', docId:'bd158',index:'7.1.14' },
    ]},
  ]},
  { kind:'folder', id:'bf-08', index:'8', label:'Environmental & Social', category:'Environmental, Social, and Governance', children:[
    { kind:'folder', id:'bf-08-01', index:'8.1', label:'ESG Reporting', children:[] },
    { kind:'folder', id:'bf-08-02', index:'8.2', label:'Climate & Sustainability', children:[] },
  ]},
];

const categoryMeta: Record<string, { color: string; count: number }> = {
  'Accounting':                            { color: accessibleColors.darkTeal,    count: 0 },
  'Closing Documents':                     { color: accessibleColors.darkPurple,  count: 0 },
  'Environmental, Social, and Governance': { color: accessibleColors.darkGreen,   count: 0 },
  'Finance':                               { color: accessibleColors.darkGreen,   count: 0 },
  'General Information':                   { color: accessibleColors.darkIndigo,  count: 0 },
  'Human Resources':                       { color: accessibleColors.darkIndigo,  count: 0 },
  'Legal':                                 { color: accessibleColors.darkPurple,  count: 0 },
  'Marketing and Sales':                   { color: accessibleColors.darkOrange,  count: 0 },
  'Operational Information':               { color: accessibleColors.darkBlue,    count: 0 },
  'Property and Other Assets':             { color: accessibleColors.darkPink,    count: 0 },
  'Tax':                                   { color: accessibleColors.darkOrange,  count: 0 },
  'Other':                                 { color: accessibleColors.darkGray,    count: 0 },
};

// newDocs is derived per-render inside DashboardView from the passed docs prop

// ── Dashboard folder tree ─────────────────────────────────────────────────────

type DashTreeNode = DashFolderNode | DashDocLeaf;
interface DashFolderNode { kind: 'folder'; id: string; index: string; label: string; category?: string; children: DashTreeNode[]; }
interface DashDocLeaf   { kind: 'doc';    docId: string; index: string; }

/** All doc IDs that live anywhere inside a tree node */
function getDashDocIds(node: DashTreeNode): string[] {
  if (node.kind === 'doc') return [node.docId];
  return node.children.flatMap(getDashDocIds);
}

const DASH_TREE: DashFolderNode[] = [
  // Financial — 4 levels of folders to show deep nesting
  { kind:'folder', id:'f-01', index:'1', label:'Financial', category:'Finance', children:[
    { kind:'folder', id:'f-01-01', index:'1.1', label:'Historical Financials', children:[
      { kind:'folder', id:'f-01-01-01', index:'1.1.1', label:'Audited Reports', children:[
        { kind:'folder', id:'f-01-01-01-01', index:'1.1.1.1', label:'FY2023 Annual', children:[
          { kind:'doc', docId:'d6', index:'1.1.1.1.1' },
          { kind:'doc', docId:'d1', index:'1.1.1.1.2' },
        ]},
      ]},
    ]},
  ]},
  { kind:'folder', id:'f-02', index:'2', label:'Commercial', category:'Marketing and Sales', children:[
    { kind:'folder', id:'f-02-01', index:'2.1', label:'Management', children:[
      { kind:'doc', docId:'d2',  index:'2.1.1' },
      { kind:'doc', docId:'d11', index:'2.1.2' },
    ]},
    { kind:'folder', id:'f-02-02', index:'2.2', label:'Market Research', children:[
      { kind:'doc', docId:'d8', index:'2.2.1' },
    ]},
  ]},
  { kind:'folder', id:'f-03', index:'3', label:'Legal', category:'Legal', children:[
    { kind:'folder', id:'f-03-01', index:'3.1', label:'Policies', children:[
      { kind:'doc', docId:'d3', index:'3.1.1' },
    ]},
    { kind:'folder', id:'f-03-02', index:'3.2', label:'Contracts', children:[
      { kind:'doc', docId:'d7', index:'3.2.1' },
    ]},
    { kind:'folder', id:'f-03-03', index:'3.3', label:'Litigation', children:[] },
  ]},
  { kind:'folder', id:'f-04', index:'4', label:'Human Resources', category:'Human Resources', children:[
    { kind:'folder', id:'f-04-01', index:'4.1', label:'Org Charts', children:[
      { kind:'doc', docId:'d9', index:'4.1.1' },
    ]},
    { kind:'folder', id:'f-04-02', index:'4.2', label:'Employment', children:[
      { kind:'doc', docId:'d5', index:'4.2.1' },
    ]},
    { kind:'folder', id:'f-04-03', index:'4.3', label:'Benefits & Compensation', children:[] },
  ]},
  { kind:'folder', id:'f-05', index:'5', label:'Technology', category:'Operational Information', children:[
    { kind:'folder', id:'f-05-01', index:'5.1', label:'Security', children:[
      { kind:'doc', docId:'d4', index:'5.1.1' },
    ]},
    { kind:'folder', id:'f-05-02', index:'5.2', label:'Infrastructure', children:[
      { kind:'doc', docId:'d12', index:'5.2.1' },
    ]},
    { kind:'folder', id:'f-05-03', index:'5.3', label:'Disaster Recovery', children:[] },
  ]},
  { kind:'folder', id:'f-06', index:'6', label:'Tax', category:'Tax', children:[
    { kind:'doc', docId:'d10', index:'6.1' },
  ]},
  { kind:'folder', id:'f-07', index:'7', label:'Other', category:'Other', children:[] },
  { kind:'folder', id:'f-08', index:'8', label:'Environmental & Social', category:'Environmental, Social, and Governance', children:[] },
];

// Docs pre-completed in the "58% reviewed" scenario
// d6–d12 = 7 of 12 total small-deal docs → Math.round(7/12*100) = 58 ✓
const ACTIVE_READ_DOC_IDS = new Set(['d6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12']);

const FILE_ICON_MAP: Record<FileType, typeof faFileExcel> = {
  excel: faFileExcel, pdf: faFilePdf, powerpoint: faFilePowerpoint,
  word: faFileWord, zip: faFileZipper, other: faFile,
};
const FILE_COLOR_MAP: Record<FileType, string> = {
  excel: emerald[600], pdf: ruby[600], powerpoint: amber[700],
  word: tanzanite[600], zip: moondust[600], other: moondust[600],
};


// ── Documents page data ───────────────────────────────────────────────────────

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
  pages: number;
}

interface FolderNode {
  id: string;
  name: string;
  count: number;
  children?: FolderNode[];
}

const DOCS: DocFile[] = [
  { id: 'f1',  name: 'Q1 2026 Financial Model — Final.xlsx',  type: 'excel',      section: '01. Financial',  folder: '01.01 Financial Models',  size: '4.2 MB',  updatedAt: 'Apr 29, 2026', updatedBy: 'A. Johnson', index: '1.1.1', pages: 24 },
  { id: 'f2',  name: 'EBITDA Bridge 2023–2025.xlsx',          type: 'excel',      section: '01. Financial',  folder: '01.01 Financial Models',  size: '5.7 MB',  updatedAt: 'Apr 23, 2026', updatedBy: 'A. Johnson', index: '1.1.2', pages: 18 },
  { id: 'f3',  name: 'Audited Financials FY2023.xlsx',        type: 'excel',      section: '01. Financial',  folder: '01.02 Audited Financials', size: '2.3 MB',  updatedAt: 'Apr 15, 2026', updatedBy: 'A. Chen',    index: '1.2.1', pages: 32 },
  { id: 'f4',  name: 'Management Presentation v2.pptx',       type: 'powerpoint', section: '02. Commercial', folder: '02.01 Management',        size: '12.1 MB', updatedAt: 'Apr 28, 2026', updatedBy: 'R. Torres',  index: '2.1.1', pages: 42 },
  { id: 'f5',  name: 'Board Presentation Q4 2025.pptx',       type: 'powerpoint', section: '02. Commercial', folder: '02.01 Management',        size: '8.4 MB',  updatedAt: 'Apr 18, 2026', updatedBy: 'R. Torres',  index: '2.1.2', pages: 38 },
  { id: 'f6',  name: 'Market Share Analysis.pdf',             type: 'pdf',        section: '02. Commercial', folder: '02.02 Market Research',   size: '1.5 MB',  updatedAt: 'Apr 21, 2026', updatedBy: 'R. Torres',  index: '2.2.1', pages: 14 },
  { id: 'f7',  name: 'Revenue Recognition Policy.pdf',        type: 'pdf',        section: '03. Legal',      folder: '03.01 Policies',          size: '1.8 MB',  updatedAt: 'Apr 27, 2026', updatedBy: 'S. Kim',     index: '3.1.1', pages: 8  },
  { id: 'f8',  name: 'Customer Contract — Acme Corp.pdf',     type: 'pdf',        section: '03. Legal',      folder: '03.02 Contracts',         size: '2.0 MB',  updatedAt: 'Apr 22, 2026', updatedBy: 'S. Kim',     index: '3.2.1', pages: 32 },
  { id: 'f9',  name: 'HR Org Chart v3.pdf',                   type: 'pdf',        section: '04. HR',         folder: '04.01 Org Charts',        size: '0.9 MB',  updatedAt: 'Apr 20, 2026', updatedBy: 'M. Lawson',  index: '4.1.1', pages: 4  },
  { id: 'f10', name: 'Employment Agreement Template.docx',    type: 'word',       section: '04. HR',         folder: '04.02 Employment',        size: '0.4 MB',  updatedAt: 'Apr 25, 2026', updatedBy: 'M. Lawson',  index: '4.2.1', pages: 6  },
  { id: 'f11', name: 'IT Security Assessment Summary.docx',   type: 'word',       section: '05. Technology', folder: '05.01 Security',          size: '2.3 MB',  updatedAt: 'Apr 26, 2026', updatedBy: 'A. Chen',    index: '5.1.1', pages: 15 },
  { id: 'f12', name: 'Software License Inventory.xlsx',       type: 'excel',      section: '05. Technology', folder: '05.02 Infrastructure',    size: '1.2 MB',  updatedAt: 'Apr 17, 2026', updatedBy: 'A. Chen',    index: '5.2.1', pages: 10 },
  { id: 'f13', name: 'Tax Structuring Analysis — Draft.pdf',  type: 'pdf',        section: '06. Tax',        folder: '06.01 Tax Analysis',      size: '3.1 MB',  updatedAt: 'Apr 19, 2026', updatedBy: 'S. Kim',     index: '6.1.1', pages: 22 },
];

const FOLDER_TREE: FolderNode[] = [
  { id: 'f1', name: '01. Financial',  count: 3, children: [{ id: 'f1a', name: '01.01 Financial Models',  count: 2 }, { id: 'f1b', name: '01.02 Audited Financials', count: 1 }] },
  { id: 'f2', name: '02. Commercial', count: 3, children: [{ id: 'f2a', name: '02.01 Management',        count: 2 }, { id: 'f2b', name: '02.02 Market Research',    count: 1 }] },
  { id: 'f3', name: '03. Legal',      count: 2, children: [{ id: 'f3a', name: '03.01 Policies',          count: 1 }, { id: 'f3b', name: '03.02 Contracts',          count: 1 }] },
  { id: 'f4', name: '04. HR',         count: 2, children: [{ id: 'f4a', name: '04.01 Org Charts',        count: 1 }, { id: 'f4b', name: '04.02 Employment',         count: 1 }] },
  { id: 'f5', name: '05. Technology', count: 2, children: [{ id: 'f5a', name: '05.01 Security',          count: 1 }, { id: 'f5b', name: '05.02 Infrastructure',     count: 1 }] },
  { id: 'f6', name: '06. Tax',        count: 1, children: [{ id: 'f6a', name: '06.01 Tax Analysis',      count: 1 }] },
];

const TYPE_COLORS: Record<FileType, string> = {
  pdf: ruby[600], excel: emerald[600], word: tanzanite[600],
  powerpoint: amber[700], zip: moondust[600], other: moondust[600],
};

// ── Rich text page content ────────────────────────────────────────────────────

const RICH_TEXT_CONTENT: Record<string, string[][]> = {
  'Revenue Recognition Policy': [
    [
      'This Revenue Recognition Policy ("Policy") establishes the framework and principles governing the recognition of revenue across all business units of the Company, in accordance with ASC 606 — Revenue from Contracts with Customers and IFRS 15.',
      'Revenue is recognized when control of the promised goods or services is transferred to the customer, in an amount that reflects the consideration to which the Company expects to be entitled in exchange for those goods or services. The core five-step model is applied consistently: (1) identify the contract with a customer, (2) identify the performance obligations in the contract, (3) determine the transaction price, (4) allocate the transaction price to the performance obligations, and (5) recognize revenue when or as performance obligations are satisfied.',
      'For arrangements containing multiple performance obligations, the Company allocates the transaction price based on the relative standalone selling prices of each distinct good or service. Standalone selling prices are determined using observable evidence when available, and estimated using the adjusted market assessment approach or expected cost-plus-margin approach where observable prices are not directly available.',
      'Variable consideration, including volume discounts, rebates, penalties, and contingent milestones, is included in the transaction price only to the extent that it is probable that a significant reversal of revenue will not occur when the uncertainty associated with the variable consideration is subsequently resolved. Management applies judgment to assess the likelihood and magnitude of potential reversals on a portfolio basis where appropriate.',
      'Revenue from SaaS subscriptions and term-based software licenses is recognized ratably over the contract term as customers simultaneously receive and consume the benefit of the service. Professional services engagements are recognized either over time using an input method based on hours incurred, or at a point in time upon customer acceptance, depending on whether the criteria for over-time recognition are met.',
    ],
    [
      'Contract modifications are accounted for prospectively when they add distinct goods or services at their standalone selling price, or as a cumulative catch-up adjustment to revenue when they do not add distinct goods or services. Management exercises judgment in determining whether a modification constitutes a separate contract or a modification of the existing arrangement.',
      'The Company capitalizes incremental costs of obtaining a contract — primarily sales commissions — when those costs are expected to be recovered through contract performance. Capitalized contract acquisition costs are amortized over the expected period of benefit, which the Company has determined to be the expected customer life, generally three to five years. Practical expedients are applied for contracts with an expected duration of one year or less.',
      'Contract assets represent the Company\'s right to consideration in exchange for goods or services transferred to the customer. Contract liabilities, including deferred revenue and customer deposits, represent the Company\'s obligation to transfer goods or services for which consideration has been received. Both are presented on the balance sheet and disclosed in the notes to the financial statements.',
      'Revenue is presented net of any taxes assessed by a governmental authority that are imposed on revenue-producing transactions. Shipping and handling fees billed to customers are recorded as revenue, while related costs are recorded as cost of revenue in the period incurred.',
      'This Policy is reviewed annually by the Chief Accounting Officer and Corporate Controller. Significant judgments and estimates applied in revenue recognition are disclosed in the critical accounting estimates section of the annual report and are subject to internal audit review on a periodic basis.',
    ],
    [
      'The Company maintains a robust contract review process to identify all performance obligations at contract inception. Commercial and legal teams work jointly with finance to evaluate multi-element arrangements, ensuring that all embedded licenses, maintenance, and professional services components are identified and accounted for in accordance with this Policy.',
      'Contracts with financing components — where the timing of payments provides either the customer or the Company with a significant benefit of financing — are adjusted to reflect the time value of money. The Company assesses whether a significant financing component exists on a contract-by-contract basis, considering the difference between the amount of promised consideration and the cash selling price, and the combined effect of the expected length of time between payment and transfer of control.',
      'For contracts with non-cash consideration, the Company measures the fair value of the non-cash consideration at contract inception. If the Company cannot reasonably estimate the fair value of the non-cash consideration, it measures the consideration indirectly by reference to the standalone selling price of the goods or services promised in exchange.',
      'Principal versus agent determinations are made for each distinct performance obligation when a third party is involved in providing goods or services to the customer. The Company is the principal when it controls the specified good or service before it is transferred to the customer and recognizes revenue on a gross basis. The Company is an agent when it arranges for the other party to provide the good or service and recognizes revenue on a net basis equal to the fee earned.',
    ],
  ],
  'Employment Agreement Template': [
    [
      'This Employment Agreement ("Agreement") is entered into as of the Effective Date set forth in Schedule A, by and between the Company and the individual identified as Employee in Schedule A. This Agreement supersedes and replaces any prior employment agreements, offer letters, or understandings between the parties with respect to the subject matter hereof.',
      'Employee shall serve in the position described in Schedule A, reporting to the supervisor or executive team identified therein. Employee\'s primary responsibilities shall include those duties customarily associated with such position, together with such other duties as may be assigned from time to time by Employee\'s supervisor or the Board of Directors. The Company reserves the right to modify Employee\'s title, duties, reporting structure, and work location in its reasonable discretion, consistent with Employee\'s role level.',
      'Employee\'s initial base salary shall be as set forth in Schedule A, payable in accordance with the Company\'s standard payroll practices. The Company shall review Employee\'s compensation annually, provided that no such review obligates the Company to increase Employee\'s compensation. Employee shall be eligible to participate in the Company\'s annual incentive compensation plan, subject to the terms and conditions of such plan as established and modified by the Company from time to time.',
      'Employee shall be entitled to participate in employee benefit plans and programs maintained by the Company for employees of similar level, subject to the eligibility requirements and other terms and conditions of such plans. Benefits may be modified or terminated by the Company at any time, and nothing herein shall be construed as creating any obligation to maintain any particular benefit. The Company shall reimburse Employee for reasonable and necessary business expenses incurred in the performance of Employee\'s duties, subject to the Company\'s expense reimbursement policies.',
      'Employee acknowledges and agrees that all intellectual property created, developed, or conceived by Employee, alone or with others, during the term of employment and for a period of twelve (12) months thereafter, that relates to the Company\'s business or results from work performed for the Company, shall be the sole and exclusive property of the Company. Employee hereby assigns to the Company all right, title, and interest in and to such intellectual property, including all patents, copyrights, trademarks, and trade secrets.',
    ],
    [
      'Employee agrees that during the term of employment and for a period of thirty (30) days of receipt of any written notice from the Company of termination, Employee shall not directly or indirectly engage in, own, manage, operate, control, be employed by, provide services to, participate in, or be connected with any business or enterprise that competes with the Company in any market where the Company conducts business.',
      'Employee acknowledges receipt and review of the Company\'s Code of Business Conduct and Ethics, Insider Trading Policy, and all other Company policies applicable to Employee\'s role. Employee agrees to abide by all such policies, as they may be amended from time to time, and understands that violations may result in disciplinary action up to and including termination of employment.',
      'This Agreement may be terminated by either party at any time, with or without Cause, subject to the notice and severance provisions set forth in Schedule B. "Cause" shall mean (i) Employee\'s material breach of this Agreement or any Company policy, (ii) Employee\'s conviction of, or plea of guilty or no contest to, a felony or any crime involving moral turpitude, (iii) Employee\'s commission of fraud, embezzlement, misappropriation, or breach of fiduciary duty, or (iv) Employee\'s willful misconduct or gross negligence in the performance of duties.',
      'Upon termination of employment for any reason, Employee shall promptly return all Company property, including equipment, documents, records, and any other materials belonging to the Company. Employee\'s obligations with respect to confidential information, intellectual property, non-solicitation, and non-disparagement shall survive the termination of this Agreement for the periods specified therein.',
    ],
  ],
  'IT Security Assessment Summary': [
    [
      'This IT Security Assessment Summary ("Report") presents the findings and recommendations arising from the comprehensive security evaluation conducted by the Technology Workstream of the M&A Due Diligence team during the period specified in the engagement scope. The assessment was conducted in accordance with the NIST Cybersecurity Framework and ISO/IEC 27001:2022 standards.',
      'The assessment encompassed a review of the target company\'s information security governance structure, technical infrastructure, access control policies, incident response capabilities, data protection practices, and third-party risk management program. The evaluation included documentation review, stakeholder interviews, and limited technical testing of publicly accessible systems.',
      'The target\'s information security program is overseen by the Chief Information Security Officer, who reports directly to the Chief Technology Officer. The security team consists of eight full-time security professionals supported by a managed security service provider for 24/7 monitoring. An Information Security Policy Framework covering twenty-three policy domains has been established and reviewed annually.',
      'Identity and access management controls are generally mature. The organization has deployed a centralized identity provider with multi-factor authentication enforced for all remote access and privileged accounts. Privileged access management tooling is in place for administrative accounts, with session recording enabled for critical systems. Role-based access control is implemented across core enterprise systems, with quarterly access certification campaigns conducted for sensitive applications.',
      'The vulnerability management program operates on a defined cadence, with critical and high severity findings tracked to remediation within defined SLA windows. The most recent external penetration test, conducted seven months prior to this assessment, identified three high-severity findings, two of which have been remediated. One high-severity finding related to legacy VPN infrastructure remains open pending infrastructure modernization scheduled for Q3.',
    ],
    [
      'Data classification and handling controls are partially implemented. A formal data classification policy exists with four classification tiers; however, enforcement tooling for data loss prevention is limited to email and does not extend to cloud storage or endpoint devices. Sensitive customer and financial data reside in production systems that are appropriately access-controlled, but a data inventory mapping to classification tiers has not been fully completed.',
      'Cloud security posture management tooling has been deployed across the organization\'s primary AWS and Azure environments. The most recent cloud configuration scan identified eighteen medium-severity misconfigurations, primarily related to overly permissive S3 bucket policies and absence of encryption at rest for non-production databases. Remediation plans are documented and tracked in the security team\'s ticketing system.',
      'The incident response program includes a documented IR plan that was last updated fourteen months ago and has been exercised through a tabletop exercise. The organization has not experienced a material cybersecurity incident in the past three years. Relationships with external incident response retainers and legal counsel are established. Notification procedures for regulatory and contractual reporting obligations are documented.',
      'Third-party and vendor risk management is an area requiring improvement. A vendor risk assessment questionnaire process exists for new critical vendors; however, periodic reassessment of existing vendors is not systematically performed. Approximately forty percent of vendors classified as critical have not undergone reassessment in more than two years. Cloud service providers and SaaS vendors are subject to SOC 2 report review as part of the procurement process.',
      'Key findings and recommendations are prioritized using a risk-based framework. Post-close integration planning should address the open high-severity vulnerability, completion of the data classification inventory, expansion of DLP controls to endpoint and cloud storage, and formalization of the third-party periodic reassessment cadence. Estimated remediation effort and investment requirements are detailed in the accompanying technical appendix.',
    ],
  ],
  'Customer Contract': [
    [
      'This Master Service Agreement ("Agreement") is entered into as of the Effective Date by and between the Company ("Service Provider") and Acme Corporation, a Delaware corporation ("Customer"). This Agreement governs the provision of services described in one or more Order Forms executed by the parties, each of which is incorporated herein by reference.',
      'Service Provider shall perform the services ("Services") described in each Order Form in a professional and workmanlike manner, consistent with industry standards. Service Provider shall provide the Services using qualified personnel and shall ensure that all personnel assigned to Customer\'s account possess the skills and experience necessary to perform the Services. Service Provider may subcontract any portion of the Services without Customer\'s prior written consent, provided that Service Provider remains responsible for all acts and omissions of its subcontractors.',
      'Customer shall pay Service Provider the fees set forth in each Order Form within thirty (30) days of receipt of a valid invoice. Invoices not disputed in good faith within thirty (30) days of receipt shall be deemed accepted. Late payments shall accrue interest at the rate of one and one-half percent (1.5%) per month or the maximum rate permitted by applicable law, whichever is less. Service Provider reserves the right to suspend Services for Customer\'s failure to pay undisputed amounts following ten (10) days\' written notice.',
      'Each party shall maintain the confidentiality of the other party\'s Confidential Information using at least the same degree of care used to protect its own confidential information of similar nature, but in no event less than reasonable care. "Confidential Information" means any information designated as confidential or that a reasonable person would understand to be confidential given the nature of the information and circumstances of disclosure.',
      'Service Provider represents and warrants that: (i) the Services will be performed in a professional manner consistent with applicable industry standards; (ii) Service Provider has the right to grant the licenses set forth herein; and (iii) the Services will not infringe or misappropriate any third-party intellectual property rights. EXCEPT AS EXPRESSLY SET FORTH HEREIN, THE SERVICES ARE PROVIDED "AS IS" WITHOUT WARRANTY OF ANY KIND.',
    ],
  ],
  'Market Share Analysis': [
    [
      'This Market Share Analysis presents a comprehensive assessment of the target company\'s competitive positioning within the North American enterprise software market, with particular focus on the financial services and healthcare verticals. The analysis draws on data from IDC, Gartner, third-party market intelligence platforms, and management-provided information.',
      'The addressable market for the target\'s core product suite is estimated at $8.4 billion in 2025, growing at a compound annual growth rate of 14.2% through 2028, driven by digital transformation mandates, regulatory compliance requirements, and increasing demand for integrated workflow automation. The target holds an estimated 3.1% share of the total addressable market, representing approximately $260 million in annual recurring revenue attributable to the in-scope product lines.',
      'Competitive intensity in the target\'s primary market is high, with five well-capitalized incumbents and approximately thirty emerging challengers. The top three competitors — including one publicly traded enterprise software company and two private-equity-backed consolidators — collectively hold approximately 58% of the market. The target has successfully differentiated on depth of vertical functionality and native compliance tooling, which has supported above-market net revenue retention of 118%.',
      'Win/loss analysis conducted through interviews with the target\'s sales leadership and review of CRM data indicates that the Company wins approximately 34% of competitive evaluations in which it participates. Primary loss factors include brand recognition gap relative to larger incumbents, product gaps in AI-assisted analytics capabilities, and pricing sensitivity in mid-market segments. The target\'s win rate has improved by 6 percentage points over the past eighteen months, driven by product enhancements and an expanded partner channel.',
      'The target\'s customer concentration is moderate, with the top ten customers representing 24% of ARR. Churn analysis indicates a trailing twelve-month gross revenue churn rate of 4.8%, below the SaaS industry median of 6-8% for comparable businesses. Net promoter scores and customer satisfaction ratings are above industry benchmarks, and three of the top five customers have been clients for more than five years.',
    ],
  ],
  'Tax Structuring Analysis': [
    [
      'This Tax Structuring Analysis — Draft ("Analysis") has been prepared by the Tax Workstream in connection with the proposed acquisition of the target company. The Analysis addresses key federal, state, and international tax considerations arising from the proposed transaction structure and identifies planning opportunities and risk areas requiring further diligence.',
      'The proposed acquisition structure contemplates a merger of the target into a newly formed acquisition subsidiary, qualifying as a reorganization under Section 368(a) of the Internal Revenue Code. The parties have not yet elected among available structural alternatives, including a stock acquisition treated as an asset acquisition pursuant to a Section 338(h)(10) election, a direct asset purchase, or alternative partnership-based structures that may offer additional flexibility for post-close integration.',
      'A Section 338(h)(10) election, if available and elected jointly by Buyer and Seller, would allow Buyer to treat the acquisition as a deemed asset purchase for tax purposes, generating a step-up in the basis of the target\'s assets to fair market value. This stepped-up basis would be amortizable over applicable recovery periods, generating additional tax deductions estimated to have a present value benefit of approximately $38 million based on preliminary purchase price assumptions and a 21% federal corporate tax rate.',
      'The target has net operating loss carryforwards of approximately $124 million as of the most recent tax return. Utilization of these NOLs following a change of ownership would be subject to annual limitation under Section 382 of the Internal Revenue Code. Based on preliminary calculations using the applicable federal rate and the estimated equity value, the annual Section 382 limitation is estimated at approximately $9.4 million, which would significantly restrict the near-term utilization of these NOLs.',
      'The target operates subsidiaries in three international jurisdictions — Ireland, Singapore, and Canada — which together represent approximately 18% of consolidated revenues. The international structure warrants review for transfer pricing compliance, permanent establishment risk, and the availability of participation exemptions or reduced withholding rates on anticipated post-close intercompany payments. Pillar Two global minimum tax considerations should be evaluated given the target\'s aggregate international revenues.',
    ],
  ],
  'HR Org Chart': [
    [
      'This Human Resources Organizational Chart presents the current workforce structure of the Company as of the reference date. The chart reflects the formal reporting hierarchy across all business units and functions, and is intended to support due diligence review of the Company\'s human capital organization.',
      'The Company employs approximately 1,240 full-time equivalent employees globally, with the majority of headcount concentrated in the United States (74%), followed by Ireland (12%), Canada (8%), and Singapore (6%). The workforce has grown at a compound annual rate of approximately 18% over the past three fiscal years, driven primarily by growth in product engineering and go-to-market functions.',
      'The executive leadership team consists of the Chief Executive Officer, Chief Financial Officer, Chief Technology Officer, Chief Revenue Officer, Chief People Officer, and General Counsel. Three of the six executive roles have been in place for more than three years; two roles have been filled within the past eighteen months, and one position is currently held on an interim basis pending completion of an external search.',
      'Engineering and product represent the largest functional area at 34% of total headcount, followed by sales and customer success at 28%, general and administrative functions at 19%, and marketing at 11%. The Company has maintained a relatively flat organizational structure with an average management span of control of approximately 7.2 direct reports per manager across individual contributor roles.',
      'Total compensation and benefits expense for the trailing twelve-month period is $187 million, representing approximately 72% of total operating expenses. The Company\'s compensation philosophy targets the 65th percentile of relevant market benchmarks for base salary and the 50th percentile for total direct compensation inclusive of equity. Annual attrition for the trailing twelve months is 14.2%, in line with industry norms for technology companies of comparable stage and profile.',
    ],
  ],
};

// Fallback page content templates for pages without specific content
const FALLBACK_PARAGRAPHS: string[][] = [
  [
    'This section provides a comprehensive analysis of the matters identified in the course of due diligence review. All findings have been prepared on the basis of information provided by management and publicly available sources as of the date of this document, and are subject to the assumptions and limitations set forth in the engagement scope.',
    'The information contained herein is confidential and intended solely for the use of authorized recipients. Reproduction, distribution, or use of this document for any other purpose without the express written consent of the issuing party is strictly prohibited. Recipients are reminded of their obligations under applicable confidentiality agreements.',
    'Management representations have been reviewed and cross-referenced against supporting documentation where available. Certain matters remain subject to ongoing diligence and may be updated in subsequent versions of this document. Readers are advised to consider this document in conjunction with all other materials provided in the data room.',
    'The workstream team has coordinated with external counsel and financial advisers to the extent necessary to evaluate the matters described herein. Areas requiring further input from specialist advisers are identified throughout this document, and a summary of open items is included in the Appendix.',
    'This document should be read in conjunction with the master due diligence tracker, which reflects the current status of all open items and priority areas requiring management attention prior to the anticipated closing date. Updates to this document will be distributed through the secure data room in accordance with established distribution protocols.',
  ],
  [
    'Continued review of the matters set forth in the preceding section has not identified any additional material concerns beyond those previously disclosed. Management has been responsive to information requests and has provided supplemental documentation in a timely manner.',
    'The following additional observations are noted for completeness. These items, while not considered material in isolation, are presented to ensure full transparency and to facilitate informed decision-making by the transaction parties. Integration planning teams are encouraged to review these observations in connection with their respective workstream planning activities.',
    'Historical performance data has been validated against audited financial statements and management accounts. Where discrepancies were identified, management has provided explanations that have been reviewed and found to be consistent with the underlying facts and circumstances. No unexplained variances remain open as of the date of this document.',
    'Regulatory and compliance matters have been reviewed in coordination with the Legal and Tax workstreams. No material regulatory violations or pending enforcement actions have been identified. The Company maintains appropriate licenses and registrations in all jurisdictions in which it conducts material business operations.',
    'The parties are advised to establish appropriate representations, warranties, and indemnification provisions in the transaction documentation to address the residual risks identified in this and related workstream reports. Specific indemnification recommendations are set forth in the Legal workstream summary memorandum.',
  ],
  [
    'For the purposes of this analysis, all financial figures are presented in United States dollars unless otherwise indicated. Year references correspond to the Company\'s fiscal year ending December 31. Comparisons to prior periods and to industry benchmarks are based on the most recently available public information and management-provided data.',
    'Projections and forward-looking statements contained herein are based on assumptions developed by management and reviewed by the diligence team. These projections are inherently subject to significant uncertainty and actual results may differ materially from those projected. Recipients are cautioned not to place undue reliance on forward-looking information.',
    'The diligence team has applied materiality thresholds consistent with those customarily applied in transactions of similar size and nature. Items falling below applicable materiality thresholds have generally not been described in detail in this report, but may be reflected in aggregate in certain summary exhibits and schedules.',
    'Defined terms used in this document without further definition have the meanings ascribed to them in the applicable transaction agreement or, where no transaction agreement is in place, as customarily understood in the context of M&A transactions in the relevant industry. Headings are for convenience only and shall not affect the interpretation of any provision.',
  ],
];

function getRichTextParagraphs(docName: string, pageNum: number): string[] {
  // Find matching content key
  const matchKey = Object.keys(RICH_TEXT_CONTENT).find(k =>
    docName.toLowerCase().includes(k.toLowerCase())
  );

  if (matchKey) {
    const pages = RICH_TEXT_CONTENT[matchKey];
    const idx = (pageNum - 1) % pages.length;
    return pages[idx];
  }

  // Fallback: rotate through generic paragraphs
  const idx = (pageNum - 1) % FALLBACK_PARAGRAPHS.length;
  return FALLBACK_PARAGRAPHS[idx];
}

/** Find which 1-based page of a doc contains the given text string. Returns 1 if not found. */
/** Renders a paragraph with one substring highlighted in yellow. */
function HighlightedText({ text, highlight }: { text: string; highlight?: string | null }) {
  if (!highlight) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(highlight.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span
        data-highlight="true"
        style={{
          backgroundColor: citrine[200],
          borderRadius: 3,
          padding: '1px 3px',
          outline: `2px solid ${amber[300]}`,
          outlineOffset: 1,
          boxDecorationBreak: 'clone',
        }}
      >
        {text.slice(idx, idx + highlight.length)}
      </span>
      {text.slice(idx + highlight.length)}
    </>
  );
}

function RichTextPage({ docName, pageNum, highlightText }: { docName: string; pageNum: number; highlightText?: string | null }) {
  const allParagraphs = getRichTextParagraphs(docName, pageNum);

  // When a highlight is active, find which paragraph contains it and center
  // the visible slice on that paragraph so it's always within the page bounds.
  // Without a highlight, show the first 3 paragraphs as normal.
  let paragraphs = allParagraphs.slice(0, 3);
  if (highlightText) {
    const lower = highlightText.toLowerCase();
    const matchIdx = allParagraphs.findIndex(p => p.toLowerCase().includes(lower));
    if (matchIdx !== -1) {
      const start = Math.max(0, matchIdx - 1);
      paragraphs = allParagraphs.slice(start, start + 3);
    }
  }

  return (
    <Box>
      {pageNum === 1 && (
        <Box sx={{ mb: 2.5, pb: 1.5, borderBottom: '2px solid rgba(0,0,0,0.1)' }}>
          <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5, color: 'rgba(0,0,0,0.87)' }}>
            {docName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ').trim()}
          </Typography>
          <Typography variant="caption" component="p" sx={{ color: 'rgba(0,0,0,0.45)' }}>
            Project Lighthouse · Confidential Due Diligence Material
          </Typography>
        </Box>
      )}
      <Stack spacing={2}>
        {paragraphs.map((para, i) => (
          <Typography key={i} variant="caption" component="p" sx={{ color: 'rgba(0,0,0,0.82)', textAlign: 'justify' }}>
            <HighlightedText text={para} highlight={highlightText} />
          </Typography>
        ))}
      </Stack>
    </Box>
  );
}

// ── Document viewer ───────────────────────────────────────────────────────────

function DocPreviewContent({ doc, page, highlightText }: { doc: ViewerDoc; page: number; highlightText?: string | null }) {
  const title = doc.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ').replace(/\s+v\d+\s*/gi, ' ').trim();

  if (doc.fileType === 'excel') {
    const rows = ['Revenue', 'COGS', 'Gross Profit', 'EBITDA', 'Net Income', 'Cash Flow'];
    const cols = ['FY2023', 'FY2024', 'FY2025E'];
    const vals = [['$124M', '$138M', '$155M'], ['$48M', '$52M', '$57M'], ['$76M', '$86M', '$98M'], ['$31M', '$37M', '$44M'], ['$18M', '$22M', '$28M'], ['$24M', '$29M', '$35M']];
    return (
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 700, mb: 2, color: 'rgba(0,0,0,0.87)' }}>{title}</Typography>
        <Box sx={{ border: '1px solid rgba(0,0,0,0.12)', borderRadius: 0.5, overflow: 'hidden' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '140px repeat(3, 1fr)' }}>
            <Box sx={{ p: 0.75, bgcolor: 'rgba(0,0,0,0.05)', borderRight: '1px solid rgba(0,0,0,0.09)', borderBottom: '1px solid rgba(0,0,0,0.09)' }} />
            {cols.map(c => (
              <Box key={c} sx={{ p: 0.75, bgcolor: 'rgba(0,0,0,0.05)', borderRight: '1px solid rgba(0,0,0,0.09)', borderBottom: '1px solid rgba(0,0,0,0.09)', textAlign: 'right' }}>
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'rgba(0,0,0,0.55)' }}>{c}</Typography>
              </Box>
            ))}
            {rows.map((row, i) => (
              <>
                <Box key={`${row}-label`} sx={{ p: 0.75, borderRight: '1px solid rgba(0,0,0,0.09)', borderBottom: '1px solid rgba(0,0,0,0.09)', bgcolor: i % 2 ? 'rgba(0,0,0,0.025)' : 'transparent' }}>
                  <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.82)' }}>{row}</Typography>
                </Box>
                {vals[i].map((v, j) => (
                  <Box key={`${row}-${j}`} sx={{ p: 0.75, borderRight: '1px solid rgba(0,0,0,0.09)', borderBottom: '1px solid rgba(0,0,0,0.09)', bgcolor: i % 2 ? 'rgba(0,0,0,0.025)' : 'transparent', textAlign: 'right' }}>
                    <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.75)' }}>{v}</Typography>
                  </Box>
                ))}
              </>
            ))}
          </Box>
        </Box>
      </Box>
    );
  }

  if (doc.fileType === 'powerpoint') {
    const lineWidths = [100, 100, 100, 72, 100, 100, 85, 100, 100, 60, 100, 100, 88, 100, 74, 100, 100, 55];
    return (
      <Box>
        <Box sx={{ bgcolor: '#1a237e', borderRadius: 1, p: 3, mb: 3, minHeight: 110, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'white', mb: 0.75 }}>{title}</Typography>
          <Typography variant="caption" component="p" sx={{ color: 'rgba(255,255,255,0.65)' }}>Project Lighthouse · Confidential</Typography>
        </Box>
        <Stack spacing={1.5}>
          {['Overview & objectives', 'Financial performance', 'Market position', 'Strategic initiatives'].map((point, i) => (
            <Stack key={i} direction="row" spacing={1.25} alignItems="flex-start">
              <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: '#1a237e', mt: 0.8, flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" component="p" sx={{ fontWeight: 600, mb: 0.5, color: 'rgba(0,0,0,0.87)' }}>{point}</Typography>
                <Box sx={{ height: 7, bgcolor: 'rgba(0,0,0,0.08)', borderRadius: 0.5, width: `${lineWidths[(i * 3) % lineWidths.length]}%` }} />
              </Box>
            </Stack>
          ))}
        </Stack>
        <Typography variant="caption" component="p" sx={{ color: 'rgba(0,0,0,0.35)', mt: 3 }}>Slide {page} of {doc.pages}</Typography>
      </Box>
    );
  }

  // PDF, Word, and other — use rich text
  return <RichTextPage docName={doc.name} pageNum={page} highlightText={highlightText} />;
}

function DocumentViewer({ doc, onClose, width, annotations, setAnnotations, pendingHighlight, onHighlightDone, pendingPage, onPageDone, onQuickSummary, onNavigateToQuestion, onPageChange, hideAskQuestion }: {
  doc: ViewerDoc;
  onClose: () => void;
  width?: number;
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  pendingHighlight?: string | null;
  onHighlightDone?: () => void;
  pendingPage?: number | null;
  onPageDone?: () => void;
  onQuickSummary?: (docName: string, summaryText: string, fileType: FileType) => void;
  onNavigateToQuestion?: (questionId: string) => void;
  onPageChange?: (page: number) => void;
  hideAskQuestion?: boolean;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  useEffect(() => {
    onPageChange?.(currentPage);
  }, [currentPage]); // eslint-disable-line react-hooks/exhaustive-deps
  const [zoom, setZoom] = useState(100); // 100 = fit-to-width; +/– adjusts relative to fit
  const [canvasWidth, setCanvasWidth] = useState(520);
  const [activeHighlight, setActiveHighlight] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [showAskPanel, setShowAskPanel] = useState(false);
  const [askText, setAskText] = useState('');
  const [askCategory, setAskCategory] = useState('');
  const [askHighPriority, setAskHighPriority] = useState(false);
  const [askSubmitted, setAskSubmitted] = useState(false);
  const askInputRef = useRef<HTMLInputElement | null>(null);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const docQuestionCount = annotations.filter(a => a.type === 'question' && a.docId === doc.id).length;
  const thumbnailStripRef = useRef<HTMLDivElement | null>(null);

  const DOC_SUMMARIES: Record<string, string> = {
    'Q1 2026 Financial Model — Final.xlsx': 'Revenue grew 18% YoY to $42.3M with EBITDA margins expanding to 24%, driven by strong SaaS renewals. The model assumes continued ARR growth of 22% through FY2027 with no material capex requirements.',
    'Management Presentation v2.pptx': 'Covers the company\'s go-to-market strategy, competitive positioning, and 5-year growth roadmap. Key highlights include 94% gross retention, $180M TAM, and two pipeline enterprise deals expected to close in Q2.',
    'Revenue Recognition Policy.pdf': 'Outlines ASC 606 compliance for multi-element SaaS arrangements, with SSP determined using the adjusted market assessment approach. Management applies a 30-day grace period for contract modifications that may warrant reassessment.',
    'IT Security Assessment Summary.docx': 'Third-party assessment identified two medium-severity findings around endpoint management and MFA enforcement gaps, both with remediation plans in progress. No critical vulnerabilities were flagged; SOC 2 Type II audit is scheduled for Q3.',
    'Employment Agreement Template.docx': 'Standard executive agreement with 12-month non-compete, 6-month severance, and double-trigger acceleration on equity. IP assignment clause is broad and covers work done outside normal hours.',
    'EBITDA Bridge 2023–2025.xlsx': 'EBITDA improved from $4.1M to $10.8M over the period, with gross margin expansion (+6pts) and headcount efficiency as the primary drivers. The bridge highlights $2.2M in one-time restructuring costs that should be excluded from run-rate analysis.',
    'Customer Contract — Acme Corp.pdf': 'Three-year MSA with a $1.2M TCV, including a $400K implementation fee and $800K in annual SaaS fees. The agreement includes a 30-day payment clause and a unilateral termination-for-convenience right for the customer after year one.',
    'Market Share Analysis.pdf': 'Company holds an estimated 8% share of its core vertical with room to expand into two adjacent segments currently underserved by incumbents. Analyst consensus places the addressable opportunity at $180–220M over the next three years.',
    'HR Org Chart v3.pdf': 'Current headcount of 214 FTEs across 6 functions; Engineering and Sales account for 61% of total. Three VP-level roles are open, and the CTO position has been vacant for 4 months following a planned departure.',
    'Tax Structuring Analysis — Draft.pdf': 'Preliminary analysis identifies $3.4M in NOL carryforwards set to expire in 2026 and a potential Section 382 limitation triggered by the proposed transaction. Draft status — management is finalizing with outside counsel before sharing.',
    'Board Presentation Q4 2025.pptx': 'Summarizes Q4 performance against plan, approves the 2026 operating budget, and introduces the M&A readiness initiative. Board approved $5M in additional R&D investment and requested a revised cap table analysis ahead of the next meeting.',
    'Software License Inventory.xlsx': 'Catalogs 47 active software licenses with a combined annual spend of $1.1M. Eleven licenses are under-utilized (< 40% seat usage) representing $290K in potential savings, and two agreements lack auto-renewal notification clauses.',
  };

  const handleQuickSummary = () => {
    if (showSummary) { setShowSummary(false); return; }
    setSummaryLoading(true);
    setShowSummary(true);
    setTimeout(() => setSummaryLoading(false), 900);
    const summaryText = DOC_SUMMARIES[doc.name] ?? 'This document covers key deal-related information. Open it for the full context.';
    onQuickSummary?.(doc.name, summaryText, doc.fileType);
  };
  const totalPages = doc.pages || 1;
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Track current page from scroll position
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onScroll = () => {
      let closest = 0;
      let minDist = Infinity;
      pageRefs.current.forEach((el, i) => {
        if (!el) return;
        const dist = Math.abs(el.getBoundingClientRect().top - canvas.getBoundingClientRect().top);
        if (dist < minDist) { minDist = dist; closest = i; }
      });
      setCurrentPage(closest + 1);
    };
    canvas.addEventListener('scroll', onScroll, { passive: true });
    return () => canvas.removeEventListener('scroll', onScroll);
  }, []);

  // Keep the active thumbnail visible when the page changes
  useEffect(() => {
    const strip = thumbnailStripRef.current;
    if (!strip || !showThumbnails) return;
    const BASE_W = 520;
    const THUMB_H = Math.round(Math.round(BASE_W * 297 / 210) * (80 / BASE_W));
    const GAP = 8; // gap between thumbnails (1 spacing unit = 8px)
    const LABEL_H = 14;
    const ITEM_H = THUMB_H + LABEL_H + GAP;
    const scrollEl = strip.firstElementChild as HTMLElement | null;
    if (!scrollEl) return;
    const targetTop = (currentPage - 1) * ITEM_H;
    const visibleTop = scrollEl.scrollTop;
    const visibleBot = visibleTop + scrollEl.clientHeight;
    if (targetTop < visibleTop + 8 || targetTop + ITEM_H > visibleBot - 8) {
      scrollEl.scrollTo({ top: targetTop - scrollEl.clientHeight / 2 + ITEM_H / 2, behavior: 'smooth' });
    }
  }, [currentPage, showThumbnails]);

  // Track canvas width so the page scales to fill the viewer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(entries => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w > 0) setCanvasWidth(w);
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  // Step 1 — copy incoming highlight into local state and clear the parent's pending flag.
  //           This triggers a re-render that commits the <span data-highlight> to the DOM.
  useEffect(() => {
    if (!pendingHighlight) return;
    setActiveHighlight(pendingHighlight);
    onHighlightDone?.();
  }, [pendingHighlight, onHighlightDone]);

  // Step 2 — runs AFTER the re-render that added the highlight span.
  //           At this point querySelector is guaranteed to find the element.
  useEffect(() => {
    if (!activeHighlight) return;
    const timer = setTimeout(() => {
      const mark = canvasRef.current?.querySelector('[data-highlight="true"]') as HTMLElement | null;
      mark?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
    return () => clearTimeout(timer);
  }, [activeHighlight]);

  const scrollToPage = (page: number) => {
    pageRefs.current[page - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Jump to a specific page when opened from a Lana doc ref
  useEffect(() => {
    if (!pendingPage) return;
    const timer = setTimeout(() => {
      scrollToPage(pendingPage);
      onPageDone?.();
    }, 80);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPage]);


  return (
    <Box sx={{
      ...(width ? { width, flexShrink: 0 } : { flex: 1, minWidth: 0 }),
      borderColor: 'divider',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      bgcolor: 'background.paper',
    }}>
      {/* Quick summary banner */}
      <Collapse in={showSummary} sx={{ flexShrink: 0 }}>
        <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'primary.light', bgcolor: 'primary.50', display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
          <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 11, color: BLUEFLAME_PURPLE, marginTop: 2, flexShrink: 0 }} />
          {summaryLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <HaloProgress variant="circular" size="small" sx={{ color: 'primary.main' }} />
              <Typography variant="caption" component="span" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>Summarizing…</Typography>
            </Box>
          ) : (
            <Typography variant="caption" component="p" sx={{ color: 'text.primary', flex: 1 }}>
              {DOC_SUMMARIES[doc.name] ?? 'This document covers key deal-related information. Open it for the full context.'}
            </Typography>
          )}
          <HaloIconButton size="small" onClick={() => setShowSummary(false)} sx={{ flexShrink: 0, mt: '-2px' }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
          </HaloIconButton>
        </Box>
      </Collapse>

      {/* Inline ask-a-question panel */}
      {!hideAskQuestion && <Collapse in={showAskPanel} sx={{ flexShrink: 0 }}>

        <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          {askSubmitted ? (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box sx={{ color: 'success.main', fontSize: 13, display: 'flex' }}>
                <FontAwesomeIcon icon={faCheck} />
              </Box>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary', flex: 1 }}>
                Question submitted for <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>{doc.name}</Box>. The deal team will respond in Q&amp;A.
              </Typography>
              <HaloIconButton size="small" onClick={() => setShowAskPanel(false)} sx={{ flexShrink: 0 }}>
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
              </HaloIconButton>
            </Stack>
          ) : (
            <Stack spacing={1}>
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 11, color: BLUEFLAME_PURPLE, flexShrink: 0 }} />
                <Typography variant="caption" component="p" sx={{ fontWeight: 600, color: 'text.primary', flex: 1 }}>
                  Ask a question about <Box component="span" sx={{ color: 'primary.main' }}>{doc.name}</Box>
                </Typography>
                <HaloIconButton size="small" onClick={() => setShowAskPanel(false)} sx={{ flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
                </HaloIconButton>
              </Stack>
              <TextField
                inputRef={askInputRef}
                fullWidth
                multiline
                minRows={2}
                size="small"
                placeholder="Type your question here…"
                value={askText}
                onChange={e => setAskText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey && askText.trim()) {
                    e.preventDefault();
                    setAnnotations(prev => [{
                      id: `ann-${Date.now()}`, type: 'question' as const,
                      selectedText: '', note: askText.trim(),
                      page: currentPage, docId: doc.id, docName: doc.name,
                      category: askCategory || undefined,
                      highPriority: askHighPriority, answered: false,
                    }, ...prev]);
                    setAskSubmitted(true);
                    setAskText('');
                  }
                }}
                sx={{ mb: 1.5 }}
              />
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Select
                  size="small"
                  displayEmpty
                  value={askCategory}
                  onChange={(e: SelectChangeEvent) => setAskCategory(e.target.value)}
                  sx={{ minWidth: 160, fontSize: 12 }}
                >
                  <MenuItem value="" sx={{ fontSize: 12, color: 'text.disabled' }}>Category (optional)…</MenuItem>
                  {Object.keys(categoryMeta).map(cat => (
                    <MenuItem key={cat} value={cat} sx={{ fontSize: 12 }}>{cat}</MenuItem>
                  ))}
                </Select>
                <HaloChip
                  label="High priority"
                  size="small"
                  color={askHighPriority ? 'warning' : 'default'}
                  onClick={() => setAskHighPriority(v => !v)}
                  sx={{ cursor: 'pointer' }}
                />
                <Box sx={{ flex: 1 }} />
                <HaloButton
                  size="small"
                  variant="contained"
                  disabled={!askText.trim()}
                  onClick={() => {
                    setAnnotations(prev => [{
                      id: `ann-${Date.now()}`, type: 'question' as const,
                      selectedText: '', note: askText.trim(),
                      page: currentPage, docId: doc.id, docName: doc.name,
                      category: askCategory || undefined,
                      highPriority: askHighPriority, answered: false,
                    }, ...prev]);
                    setAskSubmitted(true);
                    setAskText('');
                  }}
                >
                  Submit
                </HaloButton>
              </Stack>
            </Stack>
          )}
        </Box>
      </Collapse>}

      {/* Toolbar */}
      <Stack direction="row" alignItems="center" spacing={0.25} sx={{ px: 0.75, py: 0.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <HaloTooltip title={showThumbnails ? 'Hide page thumbnails' : 'Show page thumbnails'}>
          <HaloIconButton
            size="small"
            onClick={() => setShowThumbnails(v => !v)}
          >
            <FontAwesomeIcon icon={faSidebar} style={{ fontSize: 12 }} />
          </HaloIconButton>
        </HaloTooltip>

        <HaloDivider orientation="vertical" flexItem sx={{ mx: 0.25 }} />

        <HaloButton
          size="small"
          startIcon={<FontAwesomeIcon icon={faSparkles} style={{ fontSize: 9 }} />}
          onClick={handleQuickSummary}
          sx={{ flexShrink: 0 }}
        >
          Quick summary
        </HaloButton>

        {!hideAskQuestion && (
          <>
            <HaloDivider orientation="vertical" flexItem sx={{ mx: 0.25 }} />

            <HaloButton
              size="small"
              startIcon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 9 }} />}
              onClick={() => {
                setShowAskPanel(v => !v);
                setAskSubmitted(false);
                setAskText('');
                setAskCategory('');
                setAskHighPriority(false);
                setTimeout(() => askInputRef.current?.focus(), 120);
              }}
              sx={{ flexShrink: 0 }}
            >
              Ask a question
            </HaloButton>

            {docQuestionCount > 0 && (() => {
              const firstDocQuestion = annotations.find(a => a.type === 'question' && a.docId === doc.id);
              return (
                <>
                  <HaloDivider orientation="vertical" flexItem sx={{ mx: 0.25 }} />
                  <HaloTooltip title={`${docQuestionCount} question${docQuestionCount !== 1 ? 's' : ''} — view in Q&A`} placement="bottom">
                    <Box
                      onClick={() => firstDocQuestion && onNavigateToQuestion?.(firstDocQuestion.id)}
                      sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 1, cursor: 'pointer', color: 'primary.main', '&:hover': { bgcolor: 'primary.50' }, flexShrink: 0 }}
                    >
                      <FontAwesomeIcon icon={faComment} style={{ fontSize: 13 }} />
                      <Box sx={{ position: 'absolute', top: 2, right: 2, fontSize: 9, fontWeight: 700, lineHeight: 1, px: 0.5, py: 0.125, borderRadius: 999, bgcolor: 'primary.main', color: 'common.white', minWidth: 14, textAlign: 'center', pointerEvents: 'none' }}>
                        {docQuestionCount}
                      </Box>
                    </Box>
                  </HaloTooltip>
                </>
              );
            })()}
          </>
        )}

        <Box sx={{ flex: 1 }} />

        <HaloButton
          size="small"
          variant="outlined"
          endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 8 }} />}
        >
          Translation
        </HaloButton>

        <HaloDivider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <HaloTooltip title="Previous page">
          <span>
            <HaloIconButton size="small" disabled={currentPage <= 1} onClick={() => scrollToPage(currentPage - 1)}>
              <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 12 }} />
            </HaloIconButton>
          </span>
        </HaloTooltip>
        <Typography variant="caption" sx={{ minWidth: 52, textAlign: 'center', color: 'text.secondary' }}>
          {currentPage} / {totalPages}
        </Typography>
        <HaloTooltip title="Next page">
          <span>
            <HaloIconButton size="small" disabled={currentPage >= totalPages} onClick={() => scrollToPage(currentPage + 1)}>
              <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 12 }} />
            </HaloIconButton>
          </span>
        </HaloTooltip>

        <HaloDivider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <HaloTooltip title="Zoom out">
          <HaloIconButton size="small" onClick={() => setZoom(z => Math.max(25, z - 10))}>
            <FontAwesomeIcon icon={faMagnifyingGlassMinus} style={{ fontSize: 12 }} />
          </HaloIconButton>
        </HaloTooltip>
        <HaloTooltip title="Reset to fit width" placement="top">
          <Typography
            variant="caption"
            onClick={() => setZoom(100)}
            sx={{ minWidth: 34, textAlign: 'center', color: 'text.secondary', cursor: 'pointer', userSelect: 'none', '&:hover': { color: 'text.primary' } }}
          >
            {zoom}%
          </Typography>
        </HaloTooltip>
        <HaloTooltip title="Zoom in">
          <HaloIconButton size="small" onClick={() => setZoom(z => Math.min(200, z + 10))}>
            <FontAwesomeIcon icon={faMagnifyingGlassPlus} style={{ fontSize: 12 }} />
          </HaloIconButton>
        </HaloTooltip>


      </Stack>

      {/* Canvas row — thumbnail strip + main canvas */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'row', overflow: 'hidden' }}>

      {/* Thumbnail strip */}
      <Box
        ref={thumbnailStripRef}
        sx={{
          width: showThumbnails ? 112 : 0,
          flexShrink: 0,
          overflow: 'hidden',
          transition: 'width 200ms cubic-bezier(0.4,0,0.2,1)',
          borderRight: showThumbnails ? '1px solid' : 'none',
          borderColor: 'divider',
          bgcolor: 'background.default',
        }}
      >
        <Box sx={{ width: 112, height: '100%', overflow: 'auto', py: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          {Array.from({ length: totalPages }, (_, i) => {
            const BASE_W = 520;
            const BASE_H = Math.round(BASE_W * 297 / 210);
            const THUMB_W = 80;
            const thumbScale = THUMB_W / BASE_W;
            const thumbH = Math.round(BASE_H * thumbScale);
            const isActive = currentPage === i + 1;
            return (
              <Box
                key={i}
                onClick={() => scrollToPage(i + 1)}
                sx={{ flexShrink: 0, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.375 }}
              >
                {/* Page frame */}
                <Box sx={{
                  width: THUMB_W, height: thumbH,
                  position: 'relative', overflow: 'hidden', flexShrink: 0,
                  borderRadius: '2px',
                  border: '1.5px solid',
                  borderColor: isActive ? 'primary.main' : 'rgba(0,0,0,0.12)',
                  boxShadow: isActive ? '0 0 0 2px' : 'none',
                  outline: isActive ? '2px solid' : 'none',
                  outlineColor: 'primary.main',
                  outlineOffset: '1px',
                  transition: 'border-color 150ms',
                  '&:hover': { borderColor: isActive ? 'primary.main' : 'primary.light' },
                }}>
                  <Box sx={{
                    position: 'absolute', top: 0, left: 0,
                    width: BASE_W, height: BASE_H,
                    transform: `scale(${thumbScale})`,
                    transformOrigin: 'top left',
                    bgcolor: 'white',
                    pointerEvents: 'none',
                    userSelect: 'none',
                  }}>
                    <Box sx={{ p: 4, height: '100%', overflow: 'hidden' }}>
                      <DocPreviewContent doc={doc} page={i + 1} highlightText={null} />
                    </Box>
                  </Box>
                </Box>
                {/* Page number */}
                <Typography variant="caption" component="p" sx={{ color: isActive ? 'primary.main' : 'text.disabled', fontWeight: isActive ? 600 : 400 }}>
                  {i + 1}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Scrollable canvas — all pages stacked */}
      <Box
        ref={canvasRef}
        sx={{ flex: 1, overflow: 'auto', bgcolor: 'background.default', py: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, userSelect: 'none' }}
      >
        {Array.from({ length: totalPages }, (_, i) => {
          const BASE_W  = 520;
          const BASE_H  = Math.round(BASE_W * 297 / 210); // A4 proportions
          const PAGE_MX = 24; // px each side inside the canvas (gap between page edge and canvas edge)
          const fitScale = Math.max(0.15, (canvasWidth - PAGE_MX * 2) / BASE_W);
          const scale    = fitScale * (zoom / 100);
          return (
            // Outer placeholder — provides the correctly-scaled layout footprint for scrolling
            <Box
              key={i}
              ref={(el) => { pageRefs.current[i] = el as HTMLDivElement | null; }}
              sx={{ width: Math.round(BASE_W * scale), height: Math.round(BASE_H * scale), flexShrink: 0, position: 'relative' }}
            >
              {/* Inner page — fixed intrinsic size, visually scaled via CSS transform */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: BASE_W,
                  height: BASE_H,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                  bgcolor: 'white',
                  boxShadow: theme => theme.palette.mode === 'dark' ? '0 2px 20px rgba(0,0,0,0.55)' : '0 2px 12px rgba(0,0,0,0.18)',
                  borderRadius: 0,
                  p: 4,
                  overflow: 'hidden',
                }}
              >
                {/* Watermark */}
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', overflow: 'hidden' }}>
                  <Box sx={{ transform: 'rotate(-30deg)', opacity: 0.055, textAlign: 'center' }}>
                    <Typography variant="h3" sx={{ fontWeight: 900, color: '#000' }}>CONFIDENTIAL</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#000' }}>Datasite</Typography>
                  </Box>
                </Box>

                <DocPreviewContent doc={doc} page={i + 1} highlightText={activeHighlight} />

                <Typography variant="caption" component="p" sx={{ position: 'absolute', bottom: 10, right: 14, color: 'rgba(0,0,0,0.3)' }}>
                  Page {i + 1} · For authorized recipients only
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>

      </Box>{/* end canvas row */}

    </Box>
  );
}

// ── Dashboard view ────────────────────────────────────────────────────────────

// DashDocRow is kept for reference; the tree view uses DashTreeDocRow instead
// @ts-ignore TS6133 — kept for reference
function DashDocRow({ doc, selected, onSelect, hasQuestions, isRead, forceNew, isComplete, onToggleComplete, rowRef }: { doc: DashDoc; selected: boolean; onSelect: (v: ViewerDoc) => void; hasQuestions: boolean; isRead: boolean; forceNew?: boolean; isComplete: boolean; onToggleComplete: () => void; rowRef?: (el: HTMLElement | null) => void }) {
  const showNew = (forceNew || doc.isNew) && !isRead;
  return (
    <TableRow
      ref={rowRef}
      onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` })}
      sx={(theme) => ({
        cursor: 'pointer',
        bgcolor: selected ? (theme.palette.primary as any)[50] ?? 'action.selected' : 'transparent',
        '& .MuiTableCell-root:first-of-type': {
          boxShadow: selected ? `inset 3px 0 0 ${theme.palette.primary.main}` : 'none',
        },
        '&:hover': { bgcolor: selected ? (theme.palette.primary as any)[100] ?? 'action.focus' : 'action.hover' },
        '& .MuiTableCell-root': { py: 1.25, fontSize: 13 },
      })}
    >
      {/* Completion toggle */}
      <TableCell sx={{ pl: 1.5, pr: 0.5, width: 28 }} onClick={e => { e.stopPropagation(); onToggleComplete(); }}>
        <HaloTooltip title={isComplete ? 'Mark incomplete' : 'Mark complete'} placement="right">
          <Box sx={{ cursor: 'pointer', fontSize: 15, color: isComplete ? 'success.main' : 'action.disabled', display: 'flex', alignItems: 'center', transition: 'color 150ms', '&:hover': { color: isComplete ? 'error.main' : 'success.main' } }}>
            <FontAwesomeIcon icon={faCircleCheck} />
          </Box>
        </HaloTooltip>
      </TableCell>
      <TableCell sx={{ pl: 1, pr: 1, width: 32 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: isRead ? 'transparent' : 'primary.main', transition: 'background-color 200ms' }} />
          <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 16 }}>
            <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
          </Box>
        </Stack>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="body2" sx={{ fontWeight: isRead ? 400 : 600 }}>{doc.name}</Typography>
          {showNew && <HaloChip label="New" size="small" color="primary" />}
          {hasQuestions && (
            <HaloTooltip title="Has questions">
              <Box sx={{ color: 'text.secondary', fontSize: 14, lineHeight: 1, display: 'flex', alignItems: 'center', opacity: 0.65 }}>
                <FontAwesomeIcon icon={faCircleQuestion} />
              </Box>
            </HaloTooltip>
          )}
        </Stack>
        <Typography variant="caption" color="text.disabled">{doc.pages} pages · {doc.sizeMb} MB</Typography>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Box sx={{ color: 'text.disabled', fontSize: 11 }}><FontAwesomeIcon icon={faClockRotateLeft} /></Box>
          <Typography variant="caption" color="text.secondary">{doc.addedAt}</Typography>
        </Stack>
      </TableCell>
      <TableCell align="right" sx={{ pr: 2 }}>
        <HaloTooltip title="Download">
          <Box component="span" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', color: 'text.secondary', cursor: 'pointer', fontSize: 13, '&:hover': { color: 'text.primary' } }}>
            <FontAwesomeIcon icon={faArrowDownToLine} />
          </Box>
        </HaloTooltip>
      </TableCell>
    </TableRow>
  );
}

function DashTreeDocRow({ doc, docIndex, indent, selected, onSelect, isRead, isFavorite, rowRef, onContextMenu }: {
  doc: DashDoc; docIndex: string; indent: number; selected: boolean; onSelect: (v: ViewerDoc) => void;
  isRead: boolean;
  isFavorite?: boolean;
  rowRef?: (el: HTMLDivElement | null) => void;
  onContextMenu?: (e: React.MouseEvent, doc: DashDoc, docIndex: string) => void;
}) {
  const isUnread = !isRead && doc.isNew;
  return (
    <Box
      ref={rowRef}
      onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` })}
      onContextMenu={onContextMenu ? (e) => { e.preventDefault(); onContextMenu(e, doc, docIndex); } : undefined}
      sx={(theme) => ({
        display: 'flex', alignItems: 'center', gap: 0.75,
        pl: 1.5 + indent * 1.5, pr: 1.25, py: 0.75,
        cursor: 'pointer',
        bgcolor: selected ? (theme.palette.primary as any)[50] ?? 'action.selected' : 'transparent',
        borderLeft: selected ? `2px solid ${theme.palette.primary.main}` : '2px solid transparent',
        '&:hover': { bgcolor: selected ? (theme.palette.primary as any)[50] ?? 'action.selected' : 'action.hover' },
        transition: 'background-color 120ms',
      })}
    >
      {/* Unread dot / favorite star — mutually exclusive, share the same slot */}
      <Box sx={{ width: 10, height: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {isFavorite ? (
          <Box sx={{ fontSize: 9, color: 'warning.main', display: 'flex', lineHeight: 1 }}>
            <FontAwesomeIcon icon={faStar} />
          </Box>
        ) : (
          <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: isUnread ? 'primary.main' : 'transparent', transition: 'background-color 200ms' }} />
        )}
      </Box>

      {/* File icon */}
      <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 12, display: 'flex', alignItems: 'center', flexShrink: 0 }}>
        <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
      </Box>

      {/* Name */}
      <Typography variant="caption" component="p" sx={{
        flex: 1, minWidth: 0,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        fontWeight: isRead ? 400 : 500,
        color: selected ? 'primary.main' : isRead ? 'text.secondary' : 'text.primary',
      }}>
        {doc.name}
      </Typography>
    </Box>
  );
}

function DashTreeFolder({ node, depth, docs, selectedDocId, onSelect, readDocIds, favoriteDocIds, docRowRefs, filteredDocIds, onDocContextMenu, onFolderContextMenu }: {
  node: DashFolderNode; depth: number; docs: DashDoc[]; selectedDocId: string | null;
  onSelect: (v: ViewerDoc) => void;
  readDocIds: Set<string>;
  favoriteDocIds?: Set<string>;
  docRowRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
  filteredDocIds?: Set<string> | null;
  onDocContextMenu?: (e: React.MouseEvent, doc: DashDoc, docIndex: string) => void;
  onFolderContextMenu?: (e: React.MouseEvent, label: string, docCount: number) => void;
}) {
  const allDocIds = getDashDocIds(node);
  const isEmpty = allDocIds.length === 0;

  // When a filter is active, auto-expand folders that have matches; otherwise remember user toggle
  const hasMatch = filteredDocIds ? allDocIds.some(id => filteredDocIds.has(id)) : true;
  const [open, setOpen] = useState(true);
  const isOpen = filteredDocIds ? hasMatch : open;

  // If filtering and this folder has no matching docs, hide it only if it also has content (empty folders always show)
  if (filteredDocIds && !hasMatch && !isEmpty) return null;

  const accentColor = node.category ? (categoryMeta[node.category]?.color ?? 'text.secondary') : 'text.secondary';

  const childProps = { docs, selectedDocId, onSelect, readDocIds, favoriteDocIds, docRowRefs, filteredDocIds, onDocContextMenu, onFolderContextMenu };

  return (
    <Box sx={{ opacity: isEmpty ? 0.45 : 1 }}>
      {/* Folder header row */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.625}
        onClick={() => { if (!filteredDocIds && !isEmpty) setOpen(o => !o); }}
        onContextMenu={onFolderContextMenu && !isEmpty ? (e) => { e.preventDefault(); onFolderContextMenu(e, node.label, allDocIds.length); } : undefined}
        sx={{
          pl: 1.25 + depth * 1.5, pr: 1.25,
          py: depth === 0 ? 0.75 : 0.5,
          mt: depth === 0 ? 0.5 : 0,
          cursor: isEmpty ? 'default' : (filteredDocIds ? 'default' : 'pointer'),
          '&:hover': { bgcolor: isEmpty || filteredDocIds ? 'transparent' : 'action.hover' },
          transition: 'background-color 120ms',
          borderRadius: 0.5,
        }}
      >
        {/* Chevron */}
        <Box sx={{
          fontSize: 9, color: 'text.disabled', display: 'flex', alignItems: 'center', flexShrink: 0,
          transition: 'transform 150ms',
          transform: (isOpen && !isEmpty) ? 'rotate(0deg)' : 'rotate(-90deg)',
          opacity: isEmpty ? 0 : 1,
        }}>
          <FontAwesomeIcon icon={faChevronDown} />
        </Box>
        {/* Label */}
        <Typography variant="caption" component="p" sx={{
          fontWeight: depth === 0 ? 600 : 500,
          flex: 1, minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          color: depth === 0 ? 'text.primary' : 'text.secondary',
        }}>
          {node.label}
        </Typography>
        {/* Doc count */}
        {!isEmpty && (
          <Typography variant="caption" component="span" sx={{ color: 'text.disabled', flexShrink: 0 }}>
            {allDocIds.length}
          </Typography>
        )}
      </Stack>

      {/* Children */}
      <Collapse in={isOpen}>
        {node.children.map(child =>
          child.kind === 'folder' ? (
            <DashTreeFolder key={child.id} node={child} depth={depth + 1} {...childProps} />
          ) : (
            // Hide doc rows that don't match the active filter
            filteredDocIds && !filteredDocIds.has(child.docId) ? null : (
              <DashTreeDocRow
                key={child.docId}
                doc={docs.find(d => d.id === child.docId)!}
                docIndex={child.index}
                indent={depth + 1}
                selected={selectedDocId === child.docId}
                onSelect={onSelect}
                isRead={readDocIds.has(child.docId)}
                isFavorite={favoriteDocIds?.has(child.docId)}
                rowRef={el => { docRowRefs.current[child.docId] = el; }}
                onContextMenu={onDocContextMenu}
              />
            )
          )
        )}
      </Collapse>
    </Box>
  );
}

type SortBy = 'index' | 'dateNewest' | 'dateOldest' | 'fileType' | 'unread' | 'name';

function addedAtToSortKey(addedAt: string): number {
  if (/hour/i.test(addedAt)) return 0;
  if (addedAt === 'Yesterday') return 1;
  const daysMatch = addedAt.match(/^(\d+)\s+days?\s+ago$/i);
  if (daysMatch) return parseInt(daysMatch[1]);
  const MONTHS: Record<string, number> = {
    Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
    Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
  };
  const parts = addedAt.split(' ');
  if (parts.length === 2 && MONTHS[parts[0]]) {
    const month = MONTHS[parts[0]];
    const day   = parseInt(parts[1]);
    const now   = new Date();
    const year  = month > now.getMonth() + 1 ? now.getFullYear() - 1 : now.getFullYear();
    const docDate = new Date(year, month - 1, day);
    return Math.round((now.getTime() - docDate.getTime()) / 86_400_000);
  }
  return 99999;
}

function getDocIndexMap(tree: DashFolderNode[]): Map<string, string> {
  const map = new Map<string, string>();
  function walk(node: DashTreeNode) {
    if (node.kind === 'doc') { map.set(node.docId, node.index); return; }
    node.children.forEach(walk);
  }
  tree.forEach(walk);
  return map;
}

function DashboardView({ selectedDocId, onSelect, annotations, readDocIds, favoriteDocIds, onToggleFavorite, scenario: _scenario, docs, tree, page, selectedQAId, onSelectQAId, newQAForm, setNewQAForm, leftRailOpen, onToggleLeftRail, onAskQuestion, onAskAI }: {
  selectedDocId: string | null;
  onSelect: (doc: ViewerDoc) => void;
  annotations: Annotation[];
  readDocIds: Set<string>;
  favoriteDocIds: Set<string>;
  onToggleFavorite: (id: string) => void;
  scenario: Scenario;
  docs: DashDoc[];
  tree: DashFolderNode[];
  page: 'dashboard' | 'documents' | 'qa';
  selectedQAId?: string | null;
  onSelectQAId?: (id: string) => void;
  newQAForm?: { noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null;
  setNewQAForm?: React.Dispatch<React.SetStateAction<{ noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null>>;
  leftRailOpen: boolean;
  onToggleLeftRail: () => void;
  onAskQuestion?: (docId: string, docName: string) => void;
  onAskAI?: (query: string) => void;
}) {
  const docRowRefs = useRef<Record<string, HTMLElement | null>>({});
  const questionDocIds = new Set(annotations.filter(a => a.type === 'question').map(a => a.docId));

  // Context menu state — covers both doc rows and folder rows
  type ContextMenu =
    | { kind: 'doc'; mouseX: number; mouseY: number; doc: DashDoc; docIndex: string }
    | { kind: 'folder'; mouseX: number; mouseY: number; label: string; docCount: number }
    | null;
  const [contextMenu, setContextMenu] = useState<ContextMenu>(null);
  const handleDocContextMenu = (e: React.MouseEvent, doc: DashDoc, docIndex: string) => {
    setContextMenu({ kind: 'doc', mouseX: e.clientX, mouseY: e.clientY, doc, docIndex });
  };
  const handleFolderContextMenu = (e: React.MouseEvent, label: string, docCount: number) => {
    setContextMenu({ kind: 'folder', mouseX: e.clientX, mouseY: e.clientY, label, docCount });
  };
  const closeContextMenu = () => setContextMenu(null);

  // Sort state
  const [sortBy, setSortBy] = useState<SortBy>('index');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [qaSort, setQaSort] = useState<'newest' | 'priority' | 'status'>('newest');

  // Q&A rail search (only active when page === 'qa')
  const [qaSearch, setQaSearch] = useState('');

  // Index category / sub-category filter state
  const [filterCat, setFilterCat]       = useState<string | null>(null);
  const [filterSubCat, setFilterSubCat] = useState<string | null>(null);
  const [showAllCats, setShowAllCats]   = useState(false);

  // Index view: tree (folders + hierarchy) or flat (index numbers, no hierarchy)
  const [indexView, setIndexView] = useState<'tree' | 'flat'>('flat');

  // Stable doc-index map from tree structure (never changes with sort)
  const docIndexMap = useMemo(() => getDocIndexMap(tree), [tree]);

  // Derive categories present in docs (preserving categoryMeta order)
  const presentCats = Object.keys(categoryMeta).filter(cat => docs.some(d => d.category === cat));

  // Sub-cats available under the selected category
  const presentSubCats = filterCat
    ? [...new Set(docs.filter(d => d.category === filterCat).map(d => d.subCategory))].sort()
    : [];

  // Set of doc IDs that pass the current filter (used to prune the tree)
  const filteredDocIds: Set<string> | null = (filterCat || filterSubCat || showOnlyFavorites)
    ? new Set(docs.filter(d =>
        (!filterCat         || d.category    === filterCat) &&
        (!filterSubCat      || d.subCategory === filterSubCat) &&
        (!showOnlyFavorites || favoriteDocIds.has(d.id))
      ).map(d => d.id))
    : null; // null = show all

  // Flat sorted doc list (used when sort != 'index')
  const flatSortedDocs = useMemo(() => {
    let base = showOnlyFavorites ? docs.filter(d => favoriteDocIds.has(d.id)) : docs;
    if (filterCat)    base = base.filter(d => d.category    === filterCat);
    if (filterSubCat) base = base.filter(d => d.subCategory === filterSubCat);
    switch (sortBy) {
      case 'dateNewest': return [...base].sort((a, b) => addedAtToSortKey(a.addedAt) - addedAtToSortKey(b.addedAt));
      case 'dateOldest': return [...base].sort((a, b) => addedAtToSortKey(b.addedAt) - addedAtToSortKey(a.addedAt));
      case 'fileType':   return [...base].sort((a, b) => a.fileType.localeCompare(b.fileType) || a.name.localeCompare(b.name));
      case 'unread': {
        const unread = base.filter(d => !readDocIds.has(d.id));
        const read   = base.filter(d =>  readDocIds.has(d.id));
        return [...unread, ...read];
      }
      case 'name':  return [...base].sort((a, b) => a.name.localeCompare(b.name));
      default:      return base; // 'index' — each view handles index sorting itself
    }
  }, [docs, sortBy, readDocIds, favoriteDocIds, showOnlyFavorites, filterCat, filterSubCat]);

  // Progress stats — driven by read/unread
  const totalDocs  = docs.length;
  const readCount  = readDocIds.size;
  const pct        = totalDocs > 0 ? Math.round((readCount / totalDocs) * 100) : 0;

  // ── Card data ──────────────────────────────────────────────────────────────

  // Card 1 — Diligence Coverage: per-category read segments for the donut
  const coverageSegments = useMemo(() => presentCats.map(cat => {
    const catDocs = docs.filter(d => d.category === cat);
    return {
      label: cat,
      color: categoryMeta[cat]?.color ?? '#999',
      total: catDocs.length,
      done:  catDocs.filter(d => readDocIds.has(d.id)).length,
    };
  }), [docs, readDocIds, presentCats]);

  // Workstream section rows for the diligence card
  const diligenceSections = coverageSegments.map(seg => ({
    label: seg.label,
    total: seg.total,
    reviewed: seg.done,
  }));

  const projectHeader = (
    <Box sx={{ px: 2, pt: 2.5, pb: 2, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0, display: 'flex', alignItems: 'flex-start' }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Project Lighthouse</Typography>
        <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 0.375 }}>
          Apex Capital Partners
        </Typography>
      </Box>
      <HaloTooltip title="Hide panel" placement="right" arrow>
        <HaloIconButton size="small" onClick={onToggleLeftRail} sx={{ mt: -0.25, mr: -0.5, flexShrink: 0 }}>
          <FontAwesomeIcon icon={faAnglesLeft} style={{ fontSize: 11 }} />
        </HaloIconButton>
      </HaloTooltip>
    </Box>
  );

  // Collapsed strip — thin rail with just the expand toggle
  if (!leftRailOpen) {
    return (
      <Box sx={{ width: 36, flexShrink: 0, borderRight: '1px solid', borderColor: 'divider', bgcolor: 'background.default', display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 1.75 }}>
        <HaloTooltip title="Show panel" placement="right" arrow>
          <HaloIconButton size="small" onClick={onToggleLeftRail}>
            <FontAwesomeIcon icon={faAnglesRight} style={{ fontSize: 11 }} />
          </HaloIconButton>
        </HaloTooltip>
      </Box>
    );
  }

  if (page === 'qa') {
    const questions = annotations
      .filter(a => a.type === 'question')
      .filter(q => {
        if (!qaSearch) return true;
        const s = qaSearch.toLowerCase();
        return q.note.toLowerCase().includes(s) ||
          q.docName.toLowerCase().includes(s) ||
          (q.category ?? '').toLowerCase().includes(s);
      })
      .sort((a, b) => {
        if (qaSort === 'priority') {
          if (a.highPriority !== b.highPriority) return a.highPriority ? -1 : 1;
          if (a.answered !== b.answered) return a.answered ? 1 : -1;
          return 0;
        }
        if (qaSort === 'status') {
          if (a.answered !== b.answered) return a.answered ? 1 : -1;
          return 0;
        }
        // 'newest' — preserve insertion order (newest prepended = first in array)
        return 0;
      });

    return (
      <Box sx={{
        width: 280, flexShrink: 0, height: '100%',
        borderRight: '1px solid', borderColor: 'divider',
        bgcolor: 'background.default',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {projectHeader}

        {/* Search + new question */}
        <Box sx={{ px: 1.5, pt: 1, pb: 0.875, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Search questions…"
            value={qaSearch}
            onChange={e => setQaSearch(e.target.value)}
            slotProps={{ input: { sx: { fontSize: 12 } } }}
            sx={{ mb: 0.875 }}
          />
          <HaloButton
            size="small"
            variant="contained"
            fullWidth
            startIcon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 10 }} />}
            onClick={() => setNewQAForm?.(f => f ? null : { noteText: '', category: '', highPriority: false, docId: '', docName: '' })}
          >
            New question
          </HaloButton>
        </Box>

        {/* Sort controls */}
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ px: 1.5, py: 0.625, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
          <Box sx={{ fontSize: 10, color: 'text.disabled', display: 'flex' }}>
            <FontAwesomeIcon icon={faSortAmountDown} />
          </Box>
          {(['newest', 'priority', 'status'] as const).map(opt => (
            <Box
              key={opt}
              onClick={() => setQaSort(opt)}
              sx={{
                fontSize: 10.5, fontWeight: qaSort === opt ? 600 : 400,
                color: qaSort === opt ? 'primary.main' : 'text.secondary',
                cursor: 'pointer', px: 0.75, py: 0.25, borderRadius: 0.75,
                bgcolor: qaSort === opt ? 'primary.50' : 'transparent',
                textTransform: 'capitalize',
                '&:hover': { bgcolor: 'action.hover' },
                transition: 'all 120ms',
              }}
            >
              {opt === 'newest' ? 'Newest' : opt === 'priority' ? 'Priority' : 'Status'}
            </Box>
          ))}
        </Stack>

        {/* Question list */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {questions.length === 0 ? (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 80 }}>
              <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>
                {qaSearch ? 'No matches.' : 'No questions yet.'}
              </Typography>
            </Box>
          ) : (
            questions.map(q => {
              const isSelected = selectedQAId === q.id;
              const catColor = q.category ? (categoryMeta[q.category]?.color ?? '#6A6A69') : '#6A6A69';
              return (
                <Box
                  key={q.id}
                  onClick={() => {
                    onSelectQAId?.(q.id);
                    if (newQAForm) setNewQAForm?.(null);
                  }}
                  sx={{
                    px: 1.5, py: 1, cursor: 'pointer',
                    borderLeft: '3px solid',
                    borderLeftColor: isSelected ? 'primary.main' : 'transparent',
                    bgcolor: isSelected ? 'action.selected' : 'transparent',
                    '&:hover': { bgcolor: isSelected ? 'action.selected' : 'action.hover' },
                    borderBottom: '1px solid', borderColor: 'divider',
                  }}
                >
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    {/* Question text */}
                    <Typography variant="caption" component="p" sx={{
                      fontWeight: q.answerUnread ? 600 : 500,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      color: 'text.primary',
                    }}>
                      {q.note}
                    </Typography>

                    {/* Status row */}
                    <Stack direction="row" alignItems="center" spacing={0.625} sx={{ mt: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                      {/* Answered/unanswered chip */}
                      <Box component="span" sx={{
                        display: 'inline-flex', alignItems: 'center', gap: 0.375,
                        fontSize: 10, fontWeight: 600, px: 0.625, py: 0.125, borderRadius: 0.75,
                        bgcolor: q.answered ? 'success.50' : 'warning.50',
                        color: q.answered ? 'success.700' : 'warning.700',
                      }}>
                        <FontAwesomeIcon icon={q.answered ? faCircleCheck : faCircleDot} style={{ fontSize: 8 }} />
                        {q.answered ? 'Answered' : 'Awaiting'}
                      </Box>

                      {/* New answer badge */}
                      {q.answerUnread && (
                        <Box component="span" sx={{
                          display: 'inline-flex', alignItems: 'center', gap: 0.375,
                          fontSize: 10, fontWeight: 700, px: 0.625, py: 0.125, borderRadius: 0.75,
                          bgcolor: 'primary.50', color: 'primary.main',
                        }}>
                          New answer
                        </Box>
                      )}

                      {/* Category chip */}
                      {q.category && (
                        <Box component="span" sx={{
                          display: 'inline-block',
                          bgcolor: `${catColor}12`, px: 0.625, py: 0.125, borderRadius: 0.75,
                          fontSize: 10, color: catColor, fontWeight: 600,
                        }}>
                          {q.category}
                        </Box>
                      )}
                    </Stack>
                  </Box>
                </Box>
              );
            })
          )}
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{
      width: 280, flexShrink: 0, height: '100%', overflow: 'auto',
      borderRight: '1px solid', borderColor: 'divider',
      bgcolor: 'background.default',
      display: 'flex', flexDirection: 'column',
    }}>

      {/* Project header */}
      {projectHeader}

      {/* Compact progress widget */}
      <Box sx={{ px: 2, py: 2, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {/* Small donut */}
          <Box sx={{ width: 56, height: 56, position: 'relative', flexShrink: 0 }}>
            {(() => {
              const R = 42, circ = 2 * Math.PI * R;
              const arcLen = (pct / 100) * circ;
              return (
                <>
                  <Box component="svg" viewBox="0 0 100 100"
                    sx={{ width: '100%', height: '100%', display: 'block', color: 'primary.main' }}>
                    <circle cx={50} cy={50} r={R} fill="none" stroke="#E0E0E0" strokeWidth={8} />
                    <circle cx={50} cy={50} r={R} fill="none" stroke="currentColor" strokeWidth={8}
                      strokeLinecap="round"
                      strokeDasharray={`${arcLen} ${circ - arcLen}`}
                      transform="rotate(-90, 50, 50)" />
                  </Box>
                  <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{pct}%</Typography>
                  </Box>
                </>
              );
            })()}
          </Box>
          {/* Text */}
          <Box>
            <Typography variant="caption" component="p" sx={{ fontWeight: 500 }}>
              {diligenceSections.filter(s => s.reviewed === s.total && s.total > 0).length} of {diligenceSections.length} workstreams read
            </Typography>
          </Box>
        </Stack>
      </Box>

      {/* Index: chips + tree */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>

        {/* INDEX label + view toggle + category chips */}
        <Box sx={{ px: 2, pt: 2, pb: 1.5, flexShrink: 0 }}>
          <Typography variant="overline" sx={{ fontWeight: 600, color: 'text.disabled' }}>
            Index
          </Typography>
          <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.75, mb: 1 }}>
              {/* Sort select */}
              <Select
                size="small"
                value={sortBy}
                onChange={(e) => {
                  const next = e.target.value as SortBy;
                  setSortBy(next);
                  if (next !== 'index') setIndexView('flat');
                }}
                startAdornment={
                  <InputAdornment position="start">
                    <Box sx={{ display: 'flex', color: 'text.disabled', fontSize: 12 }}>
                      <FontAwesomeIcon icon={faSortAmountDown} />
                    </Box>
                  </InputAdornment>
                }
                sx={{
                  minWidth: 0,
                  color: sortBy !== 'index' ? 'primary.main' : 'text.secondary',
                  bgcolor: sortBy !== 'index' ? 'primary.50' : 'transparent',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: sortBy !== 'index' ? 'primary.200' : undefined },
                }}
              >
                <MenuItem value="index">Index order</MenuItem>
                <MenuItem value="dateNewest">Newest first</MenuItem>
                <MenuItem value="dateOldest">Oldest first</MenuItem>
                <MenuItem value="fileType">File type</MenuItem>
                <MenuItem value="unread">Unread first</MenuItem>
                <MenuItem value="name">Name A–Z</MenuItem>
              </Select>
              {/* Tree / flat toggle */}
              <ToggleButtonGroup
                value={indexView}
                exclusive
                size="small"
                onChange={(_, v) => { if (v) { setIndexView(v); if (v === 'tree') setSortBy('index'); } }}
              >
                {([
                  ['tree', faSitemap, 'Folder tree — browse by workstream structure'],
                  ['flat', faList,    'Flat list — all docs sorted by index number'],
                ] as const).map(([v, icon, tip]) => (
                  <ToggleButton key={v} value={v}>
                    <HaloTooltip title={tip} placement="bottom" arrow enterDelay={600} enterNextDelay={600}>
                      <Box sx={{ display: 'flex', fontSize: 12, px: 0.25 }}>
                        <FontAwesomeIcon icon={icon} />
                      </Box>
                    </HaloTooltip>
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
          </Stack>
          <Box sx={{ display: 'flex', gap: 0.625, flexWrap: 'wrap' }}>
            {favoriteDocIds.size > 0 && (
              <Box
                onClick={() => setShowOnlyFavorites(v => !v)}
                sx={{
                  display: 'inline-flex', alignItems: 'center', gap: 0.375,
                  px: 1, py: 0.25, borderRadius: 5, border: '1px solid',
                  borderColor: showOnlyFavorites ? 'warning.main' : 'warning.300',
                  bgcolor: showOnlyFavorites ? 'warning.main' : 'warning.50',
                  cursor: 'pointer', transition: 'all 140ms', maxWidth: 120,
                  '&:hover': { borderColor: 'warning.main', bgcolor: showOnlyFavorites ? 'warning.main' : 'warning.100' },
                }}
              >
                {showOnlyFavorites && <Box sx={{ fontSize: 8, color: 'white', display: 'flex', flexShrink: 0 }}><FontAwesomeIcon icon={faCheck} /></Box>}
                <Box sx={{ fontSize: 9, color: showOnlyFavorites ? 'white' : 'warning.dark', display: 'flex', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faStar} />
                </Box>
                <Typography variant="caption" component="span" sx={{ fontWeight: showOnlyFavorites ? 700 : 500, color: showOnlyFavorites ? 'white' : 'warning.dark', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Favorites
                </Typography>
                <Typography variant="caption" component="span" sx={{ color: showOnlyFavorites ? 'rgba(255,255,255,0.75)' : 'warning.dark', opacity: showOnlyFavorites ? 1 : 0.65, flexShrink: 0 }}>
                  {favoriteDocIds.size}
                </Typography>
              </Box>
            )}
            {(showAllCats ? presentCats : presentCats.slice(0, 4)).map(cat => {
              const meta = categoryMeta[cat];
              const active = filterCat === cat;
              const dimmed = filterCat !== null && !active;
              return (
                <Box key={cat}
                  onClick={() => { if (active) { setFilterCat(null); setFilterSubCat(null); } else { setFilterCat(cat); setFilterSubCat(null); } }}
                  sx={{
                    display: 'inline-flex', alignItems: 'center', gap: 0.375,
                    px: 1, py: 0.25, borderRadius: 5, border: '1px solid', maxWidth: 140,
                    borderColor: active ? meta.color : dimmed ? 'transparent' : `${meta.color}38`,
                    bgcolor: active ? meta.color : dimmed ? `${meta.color}08` : `${meta.color}10`,
                    opacity: dimmed ? 0.45 : 1, cursor: 'pointer', transition: 'all 140ms',
                    '&:hover': { opacity: 1, borderColor: meta.color, bgcolor: active ? meta.color : `${meta.color}20` },
                  }}
                >
                  {active && <Box sx={{ fontSize: 8, color: 'white', display: 'flex', flexShrink: 0 }}><FontAwesomeIcon icon={faCheck} /></Box>}
                  <Typography variant="caption" component="span" sx={{ fontWeight: active ? 700 : 500, color: active ? 'white' : meta.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {cat}
                  </Typography>
                  <Typography variant="caption" component="span" sx={{ color: active ? 'rgba(255,255,255,0.75)' : meta.color, opacity: active ? 1 : 0.65, flexShrink: 0 }}>
                    {docs.filter(d => d.category === cat).length}
                  </Typography>
                </Box>
              );
            })}
            {presentCats.length > 4 && (
              <Typography
                variant="caption"
                component="span"
                onClick={() => setShowAllCats(v => !v)}
                sx={{ color: 'text.secondary', cursor: 'pointer', alignSelf: 'center', '&:hover': { color: 'text.primary' } }}
              >
                {showAllCats ? 'Show less' : `+${presentCats.length - 4} more`}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Sub-category chips */}
        {filterCat && presentSubCats.length > 0 && (
          <Box sx={{ px: 2, pb: 1, flexShrink: 0 }}>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {presentSubCats.map(sub => {
                const meta = categoryMeta[filterCat!];
                const active = filterSubCat === sub;
                const dimmed = filterSubCat !== null && !active;
                return (
                  <Box key={sub} onClick={() => setFilterSubCat(active ? null : sub)}
                    sx={{
                      display: 'inline-flex', alignItems: 'center', gap: 0.5,
                      px: 1, py: 0.25, borderRadius: 5, border: '1px solid',
                      borderColor: active ? meta.color : dimmed ? 'transparent' : `${meta.color}30`,
                      bgcolor: active ? meta.color : dimmed ? 'transparent' : `${meta.color}0C`,
                      opacity: dimmed ? 0.4 : 1, cursor: 'pointer', transition: 'all 140ms',
                      '&:hover': { opacity: 1, borderColor: meta.color, bgcolor: active ? meta.color : `${meta.color}1C` },
                    }}
                  >
                    {active && <Box sx={{ fontSize: 8, color: 'white', display: 'flex' }}><FontAwesomeIcon icon={faCheck} /></Box>}
                    <Typography variant="caption" component="span" sx={{ fontWeight: active ? 700 : 400, color: active ? 'white' : 'text.secondary' }}>{sub}</Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}

        {/* Clear filter */}
        {(filterCat || showOnlyFavorites) && (
          <Box sx={{ px: 2, pb: 0.75, flexShrink: 0 }}>
            <Box onClick={() => { setFilterCat(null); setFilterSubCat(null); setShowOnlyFavorites(false); }}
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, cursor: 'pointer', '&:hover': { color: 'text.primary' } }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
              <Typography variant="caption" component="span" sx={{ color: 'text.secondary' }}>Clear filter</Typography>
            </Box>
          </Box>
        )}

        {/* Scrollable tree / flat list */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {indexView === 'flat' ? (() => {
            // When a non-index sort is active, defer to flatSortedDocs
            if (sortBy !== 'index' || showOnlyFavorites) {
              if (flatSortedDocs.length === 0) {
                return (
                  <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                    <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>No documents to show.</Typography>
                  </Box>
                );
              }
              return flatSortedDocs.map(doc => (
                <DashTreeDocRow key={doc.id} doc={doc} docIndex={docIndexMap.get(doc.id) ?? '—'} indent={0}
                  selected={selectedDocId === doc.id} onSelect={onSelect}
                  isRead={readDocIds.has(doc.id)}
                  isFavorite={favoriteDocIds.has(doc.id)}
                  rowRef={el => { docRowRefs.current[doc.id] = el; }}
                  onContextMenu={handleDocContextMenu} />
              ));
            }
            // Default index sort
            const base = filteredDocIds
              ? docs.filter(d => filteredDocIds.has(d.id))
              : docs;
            const filtered = showOnlyFavorites ? base.filter(d => favoriteDocIds.has(d.id)) : base;
            const sorted = [...filtered].sort((a, b) => {
              const ai = docIndexMap.get(a.id) ?? '';
              const bi = docIndexMap.get(b.id) ?? '';
              // Numeric version sort: "1.2.3" → [1,2,3]
              const ap = ai.split('.').map(Number);
              const bp = bi.split('.').map(Number);
              for (let i = 0; i < Math.max(ap.length, bp.length); i++) {
                const diff = (ap[i] ?? 0) - (bp[i] ?? 0);
                if (diff !== 0) return diff;
              }
              return 0;
            });
            if (sorted.length === 0) {
              return (
                <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                  <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>No documents match this filter.</Typography>
                </Box>
              );
            }
            return sorted.map(doc => (
              <DashTreeDocRow key={doc.id} doc={doc} docIndex={docIndexMap.get(doc.id) ?? '—'} indent={0}
                selected={selectedDocId === doc.id} onSelect={onSelect}
                isRead={readDocIds.has(doc.id)}
                isFavorite={favoriteDocIds.has(doc.id)}
                rowRef={el => { docRowRefs.current[doc.id] = el; }}
                onContextMenu={handleDocContextMenu} />
            ));
          })() : (sortBy !== 'index' || showOnlyFavorites) ? (
            flatSortedDocs.length === 0 ? (
              <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>No documents to show.</Typography>
              </Box>
            ) : (
              flatSortedDocs.map((doc) => (
                <DashTreeDocRow key={doc.id} doc={doc} docIndex={docIndexMap.get(doc.id) ?? '—'} indent={0}
                  selected={selectedDocId === doc.id} onSelect={onSelect}
                  isRead={readDocIds.has(doc.id)}
                  isFavorite={favoriteDocIds.has(doc.id)}
                  rowRef={el => { docRowRefs.current[doc.id] = el; }}
                  onContextMenu={handleDocContextMenu} />
              ))
            )
          ) : (
            filteredDocIds !== null && filteredDocIds.size === 0 ? (
              <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>No documents match this filter.</Typography>
              </Box>
            ) : (
              tree.map(node => (
                <DashTreeFolder key={node.id} node={node} depth={0} docs={docs}
                  selectedDocId={selectedDocId} onSelect={onSelect}
                  readDocIds={readDocIds} favoriteDocIds={favoriteDocIds}
                  docRowRefs={docRowRefs} filteredDocIds={filteredDocIds}
                  onDocContextMenu={handleDocContextMenu}
                  onFolderContextMenu={handleFolderContextMenu} />
              ))
            )
          )}
        </Box>

      </Box>

      {/* ── Right-click context menu ── */}
      <HaloMenu
        open={Boolean(contextMenu)}
        onClose={closeContextMenu}
        anchorReference="anchorPosition"
        anchorPosition={contextMenu ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined}
      >
        {/* Doc name header */}
        <Box sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" component="p" sx={{ fontWeight: 600, color: 'text.primary', maxWidth: 320 }}>
            {contextMenu?.kind === 'doc' ? contextMenu.doc.name : contextMenu?.label}
          </Typography>
          {contextMenu?.kind === 'doc' && (
            <Typography variant="caption" component="p" sx={{ color: 'text.disabled', mt: 0.25 }}>
              Index {contextMenu.docIndex}
            </Typography>
          )}
          {contextMenu?.kind === 'folder' && (
            <Typography variant="caption" component="p" sx={{ color: 'text.disabled', mt: 0.25 }}>
              {contextMenu.docCount} document{contextMenu.docCount !== 1 ? 's' : ''}
            </Typography>
          )}
        </Box>

        {/* Ask a question — doc only */}
        {contextMenu?.kind === 'doc' && (
          <MenuItem
            onClick={() => {
              if (contextMenu?.kind === 'doc') onAskQuestion?.(contextMenu.doc.id, contextMenu.doc.name);
              closeContextMenu();
            }}
            sx={{ py: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 32, color: 'text.secondary' }}>
              <FontAwesomeIcon icon={faMessageQuestion} style={{ fontSize: 13 }} />
            </ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontSize: 13 }}>Ask a question</ListItemText>
          </MenuItem>
        )}

        {/* Ask AI — doc or folder */}
        <MenuItem
          onClick={() => {
            if (contextMenu?.kind === 'doc') {
              onAskAI?.(`Tell me about "${contextMenu.doc.name}"`);
            } else if (contextMenu?.kind === 'folder') {
              onAskAI?.(`Summarize the "${contextMenu.label}" section of Project Lighthouse`);
            }
            closeContextMenu();
          }}
          sx={{ py: 1 }}
        >
          <ListItemIcon sx={{ minWidth: 32, color: BLUEFLAME_PURPLE, opacity: 0.8 }}>
            <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 13 }} />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13 }}>
            {contextMenu?.kind === 'doc' ? 'Ask AI' : 'Ask AI about this section'}
          </ListItemText>
        </MenuItem>

        {/* Doc-only actions */}
        {contextMenu?.kind === 'doc' && (
          <>
            <HaloDivider />
            <MenuItem
              onClick={() => {
                if (contextMenu?.kind === 'doc') onToggleFavorite(contextMenu.doc.id);
                closeContextMenu();
              }}
              sx={{ py: 1 }}
            >
              <ListItemIcon sx={{ minWidth: 32, color: contextMenu && contextMenu.kind === 'doc' && favoriteDocIds.has(contextMenu.doc.id) ? 'warning.main' : 'text.secondary' }}>
                <FontAwesomeIcon icon={faStar} style={{ fontSize: 13 }} />
              </ListItemIcon>
              <ListItemText primaryTypographyProps={{ fontSize: 13 }}>
                {contextMenu?.kind === 'doc' && favoriteDocIds.has(contextMenu.doc.id) ? 'Remove from favorites' : 'Mark as favorite'}
              </ListItemText>
            </MenuItem>
            <MenuItem onClick={closeContextMenu} sx={{ py: 1 }}>
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FontAwesomeIcon icon={faLanguage} style={{ fontSize: 13 }} />
              </ListItemIcon>
              <ListItemText primaryTypographyProps={{ fontSize: 13 }}>Translate</ListItemText>
            </MenuItem>
            <MenuItem
              onClick={() => {
                if (contextMenu?.kind === 'doc') {
                  navigator.clipboard.writeText(`${contextMenu.docIndex} — ${contextMenu.doc.name}`);
                }
                closeContextMenu();
              }}
              sx={{ py: 1 }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FontAwesomeIcon icon={faCopy} style={{ fontSize: 13 }} />
              </ListItemIcon>
              <ListItemText primaryTypographyProps={{ fontSize: 13 }}>Copy name and index</ListItemText>
            </MenuItem>
          </>
        )}
      </HaloMenu>

    </Box>
  );
}

// ── Documents page ────────────────────────────────────────────────────────────

function ListView({ docs, selectedDocId, onSelect }: { docs: DocFile[]; selectedDocId: string | null; onSelect: (v: ViewerDoc) => void }) {
  return (
    <Table size="small" sx={{ minWidth: 600 }}>
      <TableHead>
        <TableRow sx={{ '& th': { fontWeight: 600, color: 'text.secondary', fontSize: 12, py: 1.25, bgcolor: 'background.defaultAlt' } }}>
          <TableCell sx={{ width: 36 }} />
          <TableCell>Name</TableCell>
          <TableCell>Section</TableCell>
          <TableCell>Size</TableCell>
          <TableCell>Updated</TableCell>
          <TableCell>By</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {docs.map((doc) => (
          <TableRow
            key={doc.id}
            onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.type, pages: doc.pages, size: doc.size })}
            sx={{ cursor: 'pointer', bgcolor: selectedDocId === doc.id ? 'action.selected' : 'transparent', '&:hover': { bgcolor: selectedDocId === doc.id ? 'action.focus' : 'action.hover' }, '& td': { py: 1.25, fontSize: 13 } }}
          >
            <TableCell sx={{ pr: 0, pl: 2 }}>
              <FontAwesomeIcon icon={FILE_ICON_MAP[doc.type]} style={{ color: TYPE_COLORS[doc.type], fontSize: 18 }} />
            </TableCell>
            <TableCell>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>{doc.name}</Typography>
              <Typography variant="caption" color="text.secondary">{doc.index}</Typography>
            </TableCell>
            <TableCell><Typography variant="body2" color="text.secondary">{doc.section}</Typography></TableCell>
            <TableCell><Typography variant="body2" color="text.secondary">{doc.size}</Typography></TableCell>
            <TableCell><Typography variant="body2" color="text.secondary">{doc.updatedAt}</Typography></TableCell>
            <TableCell><Typography variant="body2" color="text.secondary">{doc.updatedBy}</Typography></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function GridView({ docs, selectedDocId, onSelect }: { docs: DocFile[]; selectedDocId: string | null; onSelect: (v: ViewerDoc) => void }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 2 }}>
      {docs.map((doc) => (
        <Card
          key={doc.id}
          variant="outlined"
          onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.type, pages: doc.pages, size: doc.size })}
          sx={{ borderRadius: 1, borderColor: selectedDocId === doc.id ? 'primary.main' : 'divider', borderWidth: selectedDocId === doc.id ? 2 : 1 }}
        >
          <CardActionArea sx={{ p: 2 }}>
            <Box sx={{ mb: 1.5 }}>
              <FontAwesomeIcon icon={FILE_ICON_MAP[doc.type]} style={{ color: TYPE_COLORS[doc.type], fontSize: 28 }} />
            </Box>
            <Typography variant="caption" component="p" sx={{ fontWeight: 500, mb: 0.5, wordBreak: 'break-word' }}>{doc.name}</Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>{doc.folder}</Typography>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="caption" color="text.disabled">{doc.size}</Typography>
              <Typography variant="caption" color="text.disabled">{doc.pages}p</Typography>
            </Stack>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  );
}

function TreeNode({ node, level = 0, selectedDocId, onSelect }: { node: FolderNode; level?: number; selectedDocId: string | null; onSelect: (v: ViewerDoc) => void }) {
  const [open, setOpen] = useState(level === 0);
  const hasChildren = !!node.children?.length;
  const folderDocs = DOCS.filter(d => d.folder === node.name);

  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1} onClick={() => hasChildren && setOpen(o => !o)}
        sx={{ px: 2, py: 1, pl: 2 + level * 3, cursor: hasChildren ? 'pointer' : 'default', borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}>
        <FontAwesomeIcon icon={open && hasChildren ? faFolderOpen : faFolder} style={{ color: amber[500], fontSize: 15, flexShrink: 0 }} />
        <Typography variant="body2" sx={{ fontWeight: level === 0 ? 600 : 400, flex: 1 }}>{node.name}</Typography>
        <HaloChip label={node.count} size="small" />
      </Stack>
      {open && node.children?.map(child => <TreeNode key={child.id} node={child} level={level + 1} selectedDocId={selectedDocId} onSelect={onSelect} />)}
      {open && !hasChildren && folderDocs.map(doc => (
        <Stack key={doc.id} direction="row" alignItems="center" gap={1.5}
          onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.type, pages: doc.pages, size: doc.size })}
          sx={{ px: 2, py: 0.75, pl: 2 + (level + 1) * 3, borderRadius: 1, cursor: 'pointer', bgcolor: selectedDocId === doc.id ? 'action.selected' : 'transparent', '&:hover': { bgcolor: selectedDocId === doc.id ? 'action.focus' : 'action.hover' } }}
        >
          <FontAwesomeIcon icon={FILE_ICON_MAP[doc.type]} style={{ color: TYPE_COLORS[doc.type], fontSize: 13, flexShrink: 0 }} />
          <Typography variant="body2" sx={{ flex: 1 }}>{doc.name}</Typography>
          <Typography variant="caption" color="text.disabled">{doc.size}</Typography>
        </Stack>
      ))}
    </Box>
  );
}

function DocumentsView({ selectedDocId, onSelect }: { selectedDocId: string | null; onSelect: (doc: ViewerDoc) => void }) {
  const [view, setView]     = useState<ViewMode>('list');
  const [search, setSearch] = useState('');

  const filtered = DOCS.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.section.toLowerCase().includes(search.toLowerCase()) ||
    d.folder.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Box>
      <Box sx={{ px: 3, pt: 2, pb: 0.5 }}>
        <Breadcrumbs sx={{ fontSize: 12 }}>
          <HaloLink underline="hover" color="text.secondary" href="#" sx={{ fontSize: 12 }}>Project Lighthouse</HaloLink>
          <Typography variant="caption" color="text.primary">Documents</Typography>
        </Breadcrumbs>
      </Box>

      <HaloDivider sx={{ mx: 3, mt: 1.5 }} />

      <Stack direction="row" alignItems="center" gap={1.5} sx={{ px: 3, py: 1.5, flexWrap: 'wrap' }}>
        <TextField
          size="small" placeholder="Search documents…" value={search}
          onChange={(e) => setSearch(e.target.value)} sx={{ width: 240 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, color: moondust[500] }} /></InputAdornment> } }}
        />
        <Box sx={{ flex: 1 }} />
        <HaloTooltip title="Sort"><HaloIconButton size="small"><FontAwesomeIcon icon={faSortAmountDown} style={{ fontSize: 15 }} /></HaloIconButton></HaloTooltip>
        <HaloTooltip title="Filter"><HaloIconButton size="small"><FontAwesomeIcon icon={faSliders} style={{ fontSize: 15 }} /></HaloIconButton></HaloTooltip>
        <HaloDivider orientation="vertical" flexItem />
        <ToggleButtonGroup value={view} exclusive size="small" onChange={(_, v) => v && setView(v)} sx={{ '& .MuiToggleButton-root': { px: 1.25, py: 0.5, border: '1px solid', borderColor: 'divider' } }}>
          <ToggleButton value="list"><HaloTooltip title="List"><FontAwesomeIcon icon={faList} style={{ fontSize: 13 }} /></HaloTooltip></ToggleButton>
          <ToggleButton value="grid"><HaloTooltip title="Grid"><FontAwesomeIcon icon={faGripHorizontal} style={{ fontSize: 13 }} /></HaloTooltip></ToggleButton>
          <ToggleButton value="tree"><HaloTooltip title="Folder tree"><FontAwesomeIcon icon={faSitemap} style={{ fontSize: 13 }} /></HaloTooltip></ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <HaloDivider sx={{ mx: 3 }} />

      <Box sx={{ px: 3, py: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {view === 'tree' ? `${FOLDER_TREE.length} sections` : `${filtered.length} document${filtered.length !== 1 ? 's' : ''}`}
        </Typography>
      </Box>

      <Box sx={{ px: 3, pb: 4, overflowX: view === 'list' ? 'auto' : 'visible' }}>
        {view === 'list' && <ListView docs={filtered} selectedDocId={selectedDocId} onSelect={onSelect} />}
        {view === 'grid' && <GridView docs={filtered} selectedDocId={selectedDocId} onSelect={onSelect} />}
        {view === 'tree' && FOLDER_TREE.map(node => <TreeNode key={node.id} node={node} selectedDocId={selectedDocId} onSelect={onSelect} />)}
      </Box>
    </Box>
  );
}

// ── Q&A view ──────────────────────────────────────────────────────────────────

function QAView({
  annotations,
  setAnnotations,
  onOpenDoc,
  selectedId,
  onSelectId,
  newForm,
  setNewForm,
  docs,
  docIndexMap,
}: {
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  onOpenDoc: (docId: string, docName: string, selectedText: string) => void;
  selectedId: string | null;
  onSelectId?: (id: string) => void;
  newForm: { noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null;
  setNewForm: React.Dispatch<React.SetStateAction<{ noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null>>;
  docs?: DashDoc[];
  docIndexMap?: Map<string, string>;
}) {
  const handleSaveNew = () => {
    if (!newForm || !newForm.noteText.trim()) return;
    const newId = `ann-${Date.now()}`;
    const newAnnotation: Annotation = {
      id: newId,
      type: 'question',
      selectedText: '',
      note: newForm.noteText,
      page: 1,
      docId: newForm.docId,
      docName: newForm.docName,
      category: newForm.category || undefined,
      highPriority: newForm.highPriority,
      answered: false,
    };
    setAnnotations(prev => [newAnnotation, ...prev]);
    setNewForm(null);
    onSelectId?.(newId);
  };

  const [followUpText, setFollowUpText] = useState('');
  const [showFollowUp, setShowFollowUp] = useState(false);
  const followUpRef = useRef<HTMLInputElement | null>(null);

  // Reset follow-up panel when switching questions
  useEffect(() => {
    setShowFollowUp(false);
    setFollowUpText('');
  }, [selectedId]);

  const handleSubmitFollowUp = () => {
    const text = followUpText.trim();
    if (!text || !selectedId) return;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    setAnnotations(prev => prev.map(a =>
      a.id === selectedId
        ? { ...a, answered: false, thread: [...(a.thread ?? []), { role: 'reviewer' as const, author: 'Irwin Fletcher', date: today, text }] }
        : a
    ));
    setFollowUpText('');
    setShowFollowUp(false);
  };

  const q = selectedId ? annotations.find(a => a.id === selectedId) ?? null : null;
  const catColor = q?.category ? (categoryMeta[q.category]?.color ?? '#6A6A69') : '#6A6A69';

  return (
    <Box sx={{ bgcolor: 'background.default', display: 'flex', flexDirection: 'column' }}>

      {/* New question form (shown above detail when open) */}
      <Collapse in={newForm !== null}>
        {newForm && (
          <Box sx={{ px: 3, py: 2, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
            <Stack direction="row" alignItems="center" sx={{ mb: 1.25 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>New question</Typography>
              <Box sx={{ flex: 1 }} />
              <HaloIconButton size="small" onClick={() => setNewForm(null)}>
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
              </HaloIconButton>
            </Stack>
            <TextField
              fullWidth
              multiline
              minRows={2}
              autoFocus
              size="small"
              placeholder="Ask the deal team a question about this transaction…"
              value={newForm.noteText}
              onChange={e => setNewForm(f => f ? { ...f, noteText: e.target.value } : f)}
              sx={{ mb: 1.5 }}
            />
            {/* Controls row: doc link + category + priority + actions */}
            <Stack direction="row" alignItems="center" spacing={1} sx={{ flexWrap: 'nowrap' }}>
              <Select
                size="small"
                displayEmpty
                value={newForm.docId}
                onChange={(e: SelectChangeEvent) => {
                  const found = (docs ?? []).find(d => d.id === e.target.value);
                  setNewForm(f => f ? { ...f, docId: e.target.value, docName: found?.name ?? '' } : f);
                }}
                sx={{ width: 180, fontSize: 12 }}
              >
                <MenuItem value="" sx={{ fontSize: 12, color: 'text.disabled' }}>Link a document…</MenuItem>
                {(docs ?? []).map(d => (
                  <MenuItem key={d.id} value={d.id} sx={{ fontSize: 12 }}>{d.name}</MenuItem>
                ))}
              </Select>
              <Select
                size="small"
                displayEmpty
                value={newForm.category}
                onChange={(e: SelectChangeEvent) => setNewForm(f => f ? { ...f, category: e.target.value } : f)}
                sx={{ minWidth: 140, fontSize: 12 }}
              >
                <MenuItem value="" sx={{ fontSize: 12, color: 'text.disabled' }}>Category…</MenuItem>
                {Object.keys(categoryMeta).map(cat => (
                  <MenuItem key={cat} value={cat} sx={{ fontSize: 12 }}>{cat}</MenuItem>
                ))}
              </Select>
              <HaloChip
                label="High priority"
                size="small"
                color={newForm.highPriority ? 'warning' : 'default'}
                onClick={() => setNewForm(f => f ? { ...f, highPriority: !f.highPriority } : f)}
                sx={{ cursor: 'pointer', flexShrink: 0 }}
              />
              <Box sx={{ flex: 1 }} />
              <HaloButton size="small" onClick={() => setNewForm(null)}>Cancel</HaloButton>
              <HaloButton
                size="small"
                variant="contained"
                disabled={!newForm.noteText.trim()}
                onClick={handleSaveNew}
              >
                Submit
              </HaloButton>
            </Stack>
          </Box>
        )}
      </Collapse>

      {/* Detail area */}
      <Box sx={{ p: 3 }}>
        {!q ? null : (
          <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 3 }}>

            {/* Status + chips row */}
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <HaloChip
                label={q.answered ? 'Answered' : 'Awaiting response'}
                size="small"
                color={q.answered ? 'success' : 'warning'}
              />
              {q.category && (
                <HaloChip
                  label={q.category}
                  size="small"
                />
              )}
              {q.highPriority && (
                <HaloChip
                  label="High priority"
                  size="small"
                  color="warning"
                />
              )}
            </Stack>

            {/* Full question text — hidden when thread contains it */}
            {!(q.thread && q.thread.length > 0) && (
              <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 2 }}>
                {q.note}
              </Typography>
            )}

            {/* Doc link */}
            {q.docName && (
              <HaloTooltip title="Opens document" placement="top" arrow>
                <Stack
                  direction="row" alignItems="center" spacing={0.75}
                  onClick={() => onOpenDoc(q.docId, q.docName, '')}
                  sx={{ mb: 2, width: 'fit-content', cursor: 'pointer' }}
                >
                  <FontAwesomeIcon icon={faFile} style={{ fontSize: 11, color: moondust[500] }} />
                  {docIndexMap?.get(q.docId) && (
                    <Typography variant="caption" component="span" sx={{ color: 'text.disabled', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                      {docIndexMap.get(q.docId)}
                    </Typography>
                  )}
                  <Typography variant="caption" component="span" sx={{ color: 'primary.main', '&:hover': { textDecoration: 'underline' } }}>
                    {q.docName}
                  </Typography>
                </Stack>
              </HaloTooltip>
            )}

            <HaloDivider sx={{ my: 2 }} />

            {/* Threaded conversation or single answer */}
            {q.thread && q.thread.length > 0 ? (
              <Stack spacing={2.5}>
                {q.thread.map((entry, i) => {
                  const isReviewer = entry.role === 'reviewer';
                  return (
                    <Box key={i}>
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
                        <Box sx={{
                          width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          bgcolor: isReviewer ? 'primary.50' : 'success.50',
                          border: '1px solid', borderColor: isReviewer ? 'primary.200' : 'success.200',
                        }}>
                          <Typography variant="caption" component="span" sx={{ fontWeight: 700, color: isReviewer ? 'primary.main' : 'success.dark' }}>
                            {entry.author.split(' ').map(w => w[0]).join('').slice(0, 2)}
                          </Typography>
                        </Box>
                        <Typography variant="caption" component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>{entry.author}</Typography>
                        <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>·</Typography>
                        <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>{entry.date}</Typography>
                        <Box sx={{
                          fontSize: 10, fontWeight: 600, px: 0.75, py: 0.125, borderRadius: 0.5,
                          bgcolor: isReviewer ? 'primary.50' : 'success.50',
                          color: isReviewer ? 'primary.main' : 'success.dark',
                          ml: 'auto !important',
                        }}>
                          {isReviewer ? 'Reviewer' : 'Deal Team'}
                        </Box>
                      </Stack>
                      <Typography variant="body2" sx={{ color: 'text.primary', pl: 4 }}>
                        {entry.text}
                      </Typography>
                      {i < q.thread!.length - 1 && <HaloDivider sx={{ mt: 2.5 }} />}
                    </Box>
                  );
                })}
              </Stack>
            ) : q.answered ? (
              <>
                <Typography variant="overline" component="p" sx={{ fontWeight: 700, color: 'text.disabled', mb: 0.75 }}>
                  Deal Team Response
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                  {q.answer ?? 'Response provided. Review the referenced document for full context.'}
                </Typography>
              </>
            ) : (
              <Typography variant="body2" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
                Awaiting response from deal team…
              </Typography>
            )}

            {/* Follow-up section */}
            <HaloDivider sx={{ mt: 2.5, mb: 2 }} />
            <Collapse in={showFollowUp}>
              <Stack spacing={1} sx={{ mb: 1.5 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'primary.50', border: '1px solid', borderColor: 'primary.200' }}>
                    <Typography variant="caption" component="span" sx={{ fontWeight: 700, color: 'primary.main' }}>IF</Typography>
                  </Box>
                  <Typography variant="caption" component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>Irwin Fletcher</Typography>
                  <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>· Follow-up</Typography>
                </Stack>
                <TextField
                  inputRef={followUpRef}
                  fullWidth
                  multiline
                  minRows={2}
                  size="small"
                  placeholder="Ask a follow-up question…"
                  value={followUpText}
                  onChange={e => setFollowUpText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && followUpText.trim()) { e.preventDefault(); handleSubmitFollowUp(); } }}
                  sx={{ ml: 4 }}
                />
                <Stack direction="row" justifyContent="flex-end" spacing={1}>
                  <HaloButton size="small" onClick={() => { setShowFollowUp(false); setFollowUpText(''); }}>Cancel</HaloButton>
                  <HaloButton size="small" variant="contained" disabled={!followUpText.trim()} onClick={handleSubmitFollowUp}>Submit</HaloButton>
                </Stack>
              </Stack>
            </Collapse>
            {!showFollowUp && (
              <HaloButton
                size="small"
                startIcon={<FontAwesomeIcon icon={faComment} style={{ fontSize: 10 }} />}
                onClick={() => { setShowFollowUp(true); setTimeout(() => followUpRef.current?.focus(), 80); }}
              >
                Add follow-up
              </HaloButton>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}

// ── Search dialog ─────────────────────────────────────────────────────────────

const SUGGESTED_PROMPTS = [
  'What is the net revenue retention?',
  'What are the Section 382 NOL limitations?',
  'What is the ARR as of Q1 2026?',
  'Who leads the executive team?',
  'What are the closing conditions?',
  'What is the employee attrition rate?',
];

const PEOPLE = [
  { id: 'p1', name: 'Alex Greenwood',  role: 'Deal Lead · Apex Capital',          initials: 'AG' },
  { id: 'p2', name: 'Sarah Chen',      role: 'Associate · Apex Capital',           initials: 'SC' },
  { id: 'p3', name: 'Irwin Fletcher',  role: 'Reviewer · Apex Capital',            initials: 'IF' },
  { id: 'p4', name: 'Marcus Webb',     role: 'Legal Advisor · Webb & Partners',    initials: 'MW' },
  { id: 'p5', name: 'Priya Kapoor',    role: 'Tax Counsel · Apex Capital',         initials: 'PK' },
];

function aiAnswerFor(q: string): string {
  const l = q.toLowerCase();
  if (l.includes('nol') || l.includes('section 382') || (l.includes('tax') && l.includes('carryforward')))
    return 'The target has net operating loss carryforwards of approximately $124 million. Annual Section 382 limitation is estimated at $9.4 million, which significantly restricts near-term utilization. See Tax Structuring Analysis for details.';
  if (l.includes('revenue') && (l.includes('retention') || l.includes('nrr')))
    return 'Net revenue retention is 118%, above industry benchmarks. Enterprise segment drives the majority of expansion revenue. See Market Share Analysis and ARR Waterfall for cohort detail.';
  if (l.includes('arr') || l.includes('recurring revenue'))
    return 'Q1 2026 ARR is approximately $155M based on the Financial Model. The SaaS Metrics Dashboard shows Rule of 40 score consistently above 50 for the trailing four quarters.';
  if (l.includes('attrition') || l.includes('churn') && l.includes('employee'))
    return 'Annual employee attrition for the trailing twelve months is 14.2%, in line with industry norms for technology companies of comparable stage. Engineering and product is the largest function at 34% of ~1,240 FTEs. See HR Org Chart.';
  if (l.includes('closing') || l.includes('close'))
    return 'The Signing Checklist & Closing Deliverables summarises required conditions. The infrastructure modernisation note in the IT Security Assessment may need to be addressed as an SPA condition prior to close.';
  return 'Based on Project Lighthouse documents: the data room covers Finance, Legal, HR, Tax, and Operational workstreams. See related documents below for full context.';
}

function SearchDialog({
  open,
  onClose,
  docs,
  annotations,
  onSelectDoc,
  onSelectQuestion,
  searchHistory,
  onAddToHistory,
}: {
  open: boolean;
  onClose: () => void;
  docs: DashDoc[];
  annotations: Annotation[];
  onSelectDoc: (doc: ViewerDoc) => void;
  onSelectQuestion: (ann: Annotation) => void;
  searchHistory: string[];
  onAddToHistory: (q: string) => void;
}) {
  const [query, setQuery]           = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [aiAnswer, setAiAnswer]     = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset + focus on open
  useEffect(() => {
    if (open) {
      setQuery('');
      setAiAnswer(null);
      setAiThinking(false);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  // Mock AI answer — fires when query looks like a question
  useEffect(() => {
    const q = query.trim();
    if (!q) { setAiAnswer(null); setAiThinking(false); return; }
    const isQuestion = /\?$|^(what|how|why|when|who|is|are|does|do|can|will|has|have)\b/i.test(q);
    if (!isQuestion) { setAiAnswer(null); setAiThinking(false); return; }
    setAiThinking(true);
    setAiAnswer(null);
    const t = setTimeout(() => {
      setAiThinking(false);
      setAiAnswer(aiAnswerFor(q));
    }, 1100);
    return () => clearTimeout(t);
  }, [query]);

  const q = query.toLowerCase().trim();

  // Predictive completions — built from doc names + AI prompt templates
  const completions = useMemo(() => {
    if (!q) return [];
    const seen = new Set<string>();
    const out: Array<{ text: string; kind: 'doc' | 'prompt' }> = [];
    // Doc names (prefer starts-with, then contains)
    const docMatches = docs.filter(d => d.name.toLowerCase().includes(q));
    docMatches.sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return aStarts - bStarts;
    });
    for (const d of docMatches) {
      if (out.length >= 4) break;
      if (!seen.has(d.name)) { seen.add(d.name); out.push({ text: d.name, kind: 'doc' }); }
    }
    // AI suggested prompts that contain the query
    for (const p of SUGGESTED_PROMPTS) {
      if (out.length >= 4) break;
      if (p.toLowerCase().includes(q) && !seen.has(p)) { seen.add(p); out.push({ text: p, kind: 'prompt' }); }
    }
    return out;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, docs]);

  const docResults = !q ? [] : docs.filter(d =>
    d.name.toLowerCase().includes(q) ||
    d.category.toLowerCase().includes(q) ||
    d.subCategory.toLowerCase().includes(q)
  ).slice(0, 5);

  const qaResults = !q ? [] : annotations.filter(a =>
    a.type === 'question' && (
      a.note.toLowerCase().includes(q) ||
      a.selectedText.toLowerCase().includes(q) ||
      a.docName.toLowerCase().includes(q) ||
      (a.category ?? '').toLowerCase().includes(q)
    )
  ).slice(0, 3);

  const peopleResults = !q ? [] : PEOPLE.filter(
    p => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
  );

  const totalResults = docResults.length + qaResults.length + peopleResults.length;
  const hasAi = aiThinking || !!aiAnswer;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      PaperProps={{
        sx: {
          width: 620, maxWidth: '90vw', maxHeight: '72vh',
          borderRadius: 2, overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          m: 0, position: 'fixed', top: '14vh',
        },
      }}
      sx={{
        '& .MuiDialog-container': { alignItems: 'flex-start', pt: 0 },
        '& .MuiBackdrop-root': { backdropFilter: 'blur(2px)', bgcolor: 'rgba(0,0,0,0.2)' },
      }}
    >
      {/* ── Input row ──────────────────────────────────────────────────────── */}
      <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box sx={{ color: 'text.secondary', fontSize: 15 }}>
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </Box>
          <Box
            component="input"
            ref={inputRef}
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && query.trim()) onAddToHistory(query.trim());
            }}
            placeholder="Search documents, Q&A, people…"
            sx={{
              flex: 1, border: 'none', outline: 'none',
              bgcolor: 'transparent', fontSize: 15,
              color: 'text.primary', fontFamily: 'inherit',
              '&::placeholder': { color: 'text.disabled' },
            }}
          />
          <Box sx={{
            fontSize: 10, fontWeight: 500, color: 'text.disabled',
            bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider',
            px: 0.75, py: 0.25, borderRadius: 0.5, lineHeight: 1.6,
          }}>
            Esc
          </Box>
        </Stack>
      </Box>

      {/* ── Results body ───────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflowY: 'auto' }}>

        {/* Empty state — recent + AI suggested prompts */}
        {!q && (
          <Box sx={{ pb: 1.5 }}>
            {/* Recent searches */}
            {searchHistory.length > 0 && (
              <Box sx={{ pt: 1.5, pb: 0.5 }}>
                <Typography variant="overline" component="p" sx={{ px: 2.5, pb: 0.5, fontWeight: 700, color: 'text.disabled', display: 'block' }}>
                  Recent
                </Typography>
                {searchHistory.slice(0, 5).map((term, i) => (
                  <Stack
                    key={i}
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    onClick={() => setQuery(term)}
                    sx={{ px: 2.5, py: 0.75, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                  >
                    <Box sx={{ color: 'text.disabled', fontSize: 12, width: 18, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                      <FontAwesomeIcon icon={faClockRotateLeft} />
                    </Box>
                    <Typography variant="body2" sx={{ color: 'text.primary', flex: 1 }}>{term}</Typography>
                  </Stack>
                ))}
              </Box>
            )}

            {/* AI suggested prompts */}
            <Box sx={{ pt: searchHistory.length > 0 ? 0.5 : 1.5, pb: 0.5, borderTop: searchHistory.length > 0 ? '1px solid' : 'none', borderColor: 'divider' }}>
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ px: 2.5, pb: 0.5 }}>
                <Box sx={{ fontSize: 11, color: BLUEFLAME_PURPLE }}><FontAwesomeIcon icon={faSparkles} /></Box>
                <Typography variant="overline" sx={{ fontWeight: 700, color: BLUEFLAME_PURPLE, display: 'block' }}>
                  Try asking
                </Typography>
              </Stack>
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <Stack
                  key={i}
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  onClick={() => setQuery(prompt)}
                  sx={{ px: 2.5, py: 0.75, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <Box sx={{ color: BLUEFLAME_PURPLE, fontSize: 12, width: 18, display: 'flex', justifyContent: 'center', flexShrink: 0, opacity: 0.5 }}>
                    <FontAwesomeIcon icon={faSparkles} />
                  </Box>
                  <Typography variant="body2" sx={{ color: 'text.primary', flex: 1 }}>{prompt}</Typography>
                </Stack>
              ))}
            </Box>
          </Box>
        )}

        {/* Predictive completions — shown while typing, before results load */}
        {q && completions.length > 0 && (
          <Box sx={{ pt: 1, pb: 0.5, borderBottom: (hasAi || totalResults > 0) ? '1px solid' : 'none', borderColor: 'divider' }}>
            {completions.map((c, i) => (
              <Stack
                key={i}
                direction="row"
                alignItems="center"
                spacing={1.5}
                onClick={() => setQuery(c.text)}
                sx={{ px: 2.5, py: 0.75, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Box sx={{ color: c.kind === 'prompt' ? BLUEFLAME_PURPLE : 'text.disabled', opacity: c.kind === 'prompt' ? 0.7 : 1, fontSize: 12, width: 18, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={c.kind === 'prompt' ? faSparkles : faMagnifyingGlass} />
                </Box>
                <Typography variant="body2" sx={{ flex: 1, color: 'text.primary' }}>
                  {/* Bold the matched portion */}
                  {c.text.toLowerCase().startsWith(q)
                    ? <><strong>{c.text.slice(0, query.length)}</strong>{c.text.slice(query.length)}</>
                    : c.text
                  }
                </Typography>
                <Box sx={{ color: 'text.disabled', fontSize: 11, flexShrink: 0, opacity: 0.5 }}>
                  <FontAwesomeIcon icon={faArrowTurnDownLeft} />
                </Box>
              </Stack>
            ))}
          </Box>
        )}

        {/* No results */}
        {q && totalResults === 0 && !hasAi && completions.length === 0 && (
          <Box sx={{ px: 3, py: 3, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              No results for <strong>"{query}"</strong>
            </Typography>
          </Box>
        )}

        {/* AI answer */}
        {hasAi && (
          <Box sx={{ mx: 2, mt: 2, mb: 0.5, px: 2, py: 1.5, bgcolor: 'rgba(59,31,140,0.05)', border: '1px solid rgba(59,31,140,0.12)', borderRadius: 1.5 }}>
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
              <Box sx={{ fontSize: 11, color: BLUEFLAME_PURPLE }}><FontAwesomeIcon icon={faSparkles} /></Box>
              <Typography variant="overline" sx={{ fontWeight: 700, color: BLUEFLAME_PURPLE }}>
                Blueflame AI
              </Typography>
            </Stack>
            {aiThinking ? (
              <Stack direction="row" alignItems="center" spacing={1}>
                <HaloProgress variant="circular" size="small" sx={{ color: BLUEFLAME_PURPLE }} />
                <Typography variant="caption" component="span" sx={{ color: 'text.secondary' }}>Searching Project Lighthouse…</Typography>
              </Stack>
            ) : (
              <Typography variant="caption" component="p" sx={{ color: 'text.primary' }}>{aiAnswer}</Typography>
            )}
          </Box>
        )}

        {/* Documents */}
        {docResults.length > 0 && (
          <Box sx={{ pt: hasAi ? 1.5 : 1.5, pb: 1 }}>
            <Typography variant="overline" component="p" sx={{ px: 2.5, pb: 0.5, fontWeight: 700, color: 'text.disabled', display: 'block' }}>
              Documents · {docResults.length}
            </Typography>
            {docResults.map(doc => (
              <Stack
                key={doc.id}
                direction="row"
                alignItems="center"
                spacing={1.5}
                onClick={() => {
                  if (query.trim()) onAddToHistory(query.trim());
                  onSelectDoc({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` });
                  onClose();
                }}
                sx={{ px: 2.5, py: 0.875, cursor: 'pointer', transition: 'background-color 100ms', '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 14, width: 18, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {doc.name}
                  </Typography>
                  <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                    {doc.category} · {doc.subCategory}
                  </Typography>
                </Box>
                <Box sx={{ fontSize: 10, color: 'text.disabled', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faAngleRight} />
                </Box>
              </Stack>
            ))}
          </Box>
        )}

        {/* Q&A */}
        {qaResults.length > 0 && (
          <Box sx={{ pt: 1, pb: 1, borderTop: (docResults.length > 0 || hasAi) ? '1px solid' : 'none', borderColor: 'divider' }}>
            <Typography variant="overline" component="p" sx={{ px: 2.5, pb: 0.5, fontWeight: 700, color: 'text.disabled', display: 'block' }}>
              Q&amp;A · {qaResults.length}
            </Typography>
            {qaResults.map(ann => (
              <Stack
                key={ann.id}
                direction="row"
                alignItems="flex-start"
                spacing={1.5}
                onClick={() => { if (query.trim()) onAddToHistory(query.trim()); onSelectQuestion(ann); onClose(); }}
                sx={{ px: 2.5, py: 0.875, cursor: 'pointer', transition: 'background-color 100ms', '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Box sx={{ color: 'info.main', fontSize: 13, width: 18, display: 'flex', justifyContent: 'center', flexShrink: 0, mt: 0.25 }}>
                  <FontAwesomeIcon icon={faCircleQuestion} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {ann.note}
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.25 }}>
                    <Typography variant="caption" component="span" sx={{ color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ann.docName || 'No document'}
                    </Typography>
                    <HaloChip
                      size="small"
                      label={ann.answered ? 'Answered' : 'Awaiting'}
                      color={ann.answered ? 'success' : 'default'}
                      sx={{ flexShrink: 0 }}
                    />
                  </Stack>
                </Box>
                <Box sx={{ fontSize: 10, color: 'text.disabled', flexShrink: 0, mt: 0.25 }}>
                  <FontAwesomeIcon icon={faAngleRight} />
                </Box>
              </Stack>
            ))}
          </Box>
        )}

        {/* People */}
        {peopleResults.length > 0 && (
          <Box sx={{ pt: 1, pb: 1, borderTop: (docResults.length > 0 || qaResults.length > 0 || hasAi) ? '1px solid' : 'none', borderColor: 'divider' }}>
            <Typography variant="overline" component="p" sx={{ px: 2.5, pb: 0.5, fontWeight: 700, color: 'text.disabled', display: 'block' }}>
              People · {peopleResults.length}
            </Typography>
            {peopleResults.map(p => (
              <Stack
                key={p.id}
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{ px: 2.5, py: 0.875, '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Box sx={{
                  width: 28, height: 28, borderRadius: '50%',
                  bgcolor: 'primary.main', color: 'primary.contrastText',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontWeight: 700, flexShrink: 0,
                }}>
                  {p.initials}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{p.name}</Typography>
                  <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{p.role}</Typography>
                </Box>
              </Stack>
            ))}
          </Box>
        )}

        {q && (totalResults > 0 || hasAi) && <Box sx={{ height: 8 }} />}
      </Box>

      {/* ── Footer hint bar ─────────────────────────────────────────────────── */}
      <Box sx={{ px: 2.5, py: 1, borderTop: '1px solid', borderColor: 'divider', flexShrink: 0, bgcolor: 'background.defaultAlt' }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>
            {!q ? 'Type to search' : totalResults > 0 ? `${totalResults} result${totalResults !== 1 ? 's' : ''}` : 'No results'}
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Box sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', px: 0.75, py: 0.25, borderRadius: 0.5 }}>↵</Box>
            <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>open</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Box sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', px: 0.75, py: 0.25, borderRadius: 0.5 }}>Esc</Box>
            <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>close</Typography>
          </Stack>
        </Stack>
      </Box>
    </Dialog>
  );
}

// ── Sidecar AI panel ─────────────────────────────────────────────────────────

interface SidecarDocRef { name: string; page: number; }

interface SidecarMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
  docRefs?: SidecarDocRef[];
  thinking?: boolean;
  quickSummaryDoc?: { name: string; fileType: FileType };
}

const CANNED_AI_RESPONSES: Array<{ text: string; docRefs?: SidecarDocRef[] }> = [
  { text: "That's a good question. Based on the documents in this data room, the financial statements reflect consistent growth with some nuances worth digging into. Let me know if you'd like me to go deeper on any specific document." },
  { text: "Based on my review of Project Lighthouse's data room, this appears to be an area with solid documentation. The relevant workstream files cover this in detail — want me to summarise a specific document?" },
  { text: "Interesting question. Across the deal documents, there are a few points worth flagging here. The legal and financial workstreams both touch on this. Shall I walk through the key findings?" },
  { text: "From what I can see in the data room, this area looks generally clean, though there are one or two items worth a closer look. Would you like me to surface the most relevant documents?" },
];

let cannedResponseIdx = 0;

function getNextCannedResponse(): { text: string; docRefs?: SidecarDocRef[] } {
  const response = CANNED_AI_RESPONSES[cannedResponseIdx % CANNED_AI_RESPONSES.length];
  cannedResponseIdx += 1;
  return response;
}

function Sidecar({
  open, onToggle, expanded, onToggleExpand, currentDoc: _currentDoc, currentPage: _currentPage, scenario, docs: _docs, openDocs, onOpenDocAtPage, pendingQuery, onQueryConsumed, pendingQuickSummary, onQuickSummaryConsumed, sceneKey, onSceneChange,
}: {
  open: boolean;
  onToggle: () => void;
  expanded: boolean;
  onToggleExpand: () => void;
  currentDoc: ViewerDoc | null;
  currentPage: 'dashboard' | 'documents' | 'qa';
  scenario: Scenario;
  docs: DashDoc[];
  openDocs: ViewerDoc[];
  onOpenDocAtPage: (docName: string, page: number) => void;
  pendingQuery?: string | null;
  onQueryConsumed?: () => void;
  pendingQuickSummary?: { docName: string; summaryText: string; fileType: FileType } | null;
  onQuickSummaryConsumed?: () => void;
  sceneKey: SceneKey;
  onSceneChange: (key: SceneKey) => void;
}) {
  const freshSeed: SidecarMessage[] = [
    {
      id: 'seed-ai-1',
      role: 'ai',
      text: "Hi — I'm your deal assistant for Project Lighthouse. I can summarize any document, answer questions across the whole data room, or flag anything worth a closer look. What would you like to know?",
    },
  ];

  const activeSeed: SidecarMessage[] = [
    {
      id: 'seed-ai-1',
      role: 'ai',
      text: "Hi — I'm your deal assistant for Project Lighthouse. I can summarize any document, answer questions across the whole data room, or flag anything worth a closer look. What would you like to know?",
    },
    {
      id: 'seed-user-1',
      role: 'user',
      text: "What's the revenue trend over the last three years?",
    },
    {
      id: 'seed-ai-2',
      role: 'ai',
      text: "Revenue has grown consistently — FY2023 to FY2025 shows a 34% CAGR driven primarily by enterprise subscription expansion. The EBITDA bridge highlights margin compression in FY2024 due to headcount investment, which has since recovered. ARR as of Q1 2026 stands at approximately $42M with net revenue retention above 115%.",
      docRefs: [{ name: 'EBITDA Bridge 2023–2025.xlsx', page: 5 }, { name: 'Q1 2026 Financial Model — Final.xlsx', page: 2 }],
    },
    {
      id: 'seed-user-2',
      role: 'user',
      text: "Is there anything concerning in the legal docs?",
    },
    {
      id: 'seed-ai-3',
      role: 'ai',
      text: "One item worth flagging: the Shareholder Agreement includes a right of first refusal clause that could complicate a clean acquisition. The IP Assignment Agreements appear complete for core technology but two contractor agreements from 2022 are missing countersignatures. Worth raising in Q&A.",
      docRefs: [{ name: 'Shareholder Agreement.pdf', page: 12 }, { name: 'IP Assignment Agreements.pdf', page: 5 }],
    },
  ];

  const [messages, setMessages] = useState<SidecarMessage[]>(
    scenario === 'fresh' ? freshSeed : activeSeed,
  );
  const [tokenUsed, setTokenUsed] = useState(scenario === 'fresh' ? 0 : 480);
  const tokenTotal = 500;
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  type UpgradeState = 'free' | 'limit-hit' | 'upgraded' | 'colleague-upgraded';
  const [upgradeState, setUpgradeState] = useState<UpgradeState>('free');
  const [checkingTeam, setCheckingTeam] = useState(false);

  // Reset when scenario changes
  useEffect(() => {
    if (scenario === 'fresh') {
      setMessages(freshSeed);
      setTokenUsed(0);
    } else {
      setMessages(activeSeed);
      setTokenUsed(480);
    }
    setUpgradeState('free');
    setCheckingTeam(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const suggestedPrompts = scenario === 'fresh'
    ? ['Summarize key financial highlights', 'Highlight change of control clause', 'Find PII data and suggest redactions']
    : ['Summarize the HR situation', "What's the customer concentration risk?"];

  const lastMessage = messages[messages.length - 1];
  const showSuggestedPrompts = lastMessage?.role === 'ai' && !lastMessage.thinking;

  const submitMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || upgradeState === 'limit-hit') return;
    // Auto-enter full-screen mode when a search/question is submitted
    if (!expanded) onToggleExpand();
    const userMsgId = `msg-${Date.now()}`;
    const thinkingId = `thinking-${Date.now() + 1}`;

    setMessages(prev => [
      ...prev,
      { id: userMsgId, role: 'user', text: trimmed },
      { id: thinkingId, role: 'ai', text: '…', thinking: true },
    ]);
    setInputText('');

    setTimeout(() => {
      const canned = getNextCannedResponse();
      // Attach source citations from whichever docs are currently in context
      const sources: SidecarDocRef[] = canned.docRefs ?? (activeContextDocs.length > 0
        ? activeContextDocs
            .slice(0, 2)
            .map(d => ({ name: d.name, page: Math.max(1, Math.floor(Math.random() * Math.min(d.pages ?? 10, 10))) }))
        : []);
      setMessages(prev =>
        prev.map(m =>
          m.id === thinkingId
            ? { id: thinkingId, role: 'ai', text: canned.text, docRefs: sources }
            : m,
        ),
      );
      setTokenUsed(prev => {
        const next = Math.min(tokenTotal, prev + 1);
        if (next >= tokenTotal) setUpgradeState('limit-hit');
        return next;
      });
    }, 900);
  };

  const handleUpgrade = () => {
    setUpgradeState('upgraded');
    setMessages(prev => [...prev, {
      id: `sys-upgraded-${Date.now()}`,
      role: 'ai' as const,
      text: "You're all set — full access unlocked for Project Lighthouse. Everyone in the Apex Capital buyer group now has access too.",
    }]);
  };

  const handleCheckTeam = () => {
    setCheckingTeam(true);
    setTimeout(() => {
      setCheckingTeam(false);
      setUpgradeState('colleague-upgraded');
      setMessages(prev => [...prev, {
        id: `sys-colleague-${Date.now()}`,
        role: 'ai' as const,
        text: "Good news — Alex Greenwood at Apex Capital has already upgraded access for Project Lighthouse. You have full access as part of the Apex Capital group.",
      }]);
    }, 1800);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage(inputText);
    }
  };

  // Auto-submit a query injected from the top bar AI Search
  useEffect(() => {
    if (!pendingQuery) return;
    submitMessage(pendingQuery);
    onQueryConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuery]);

  // Submit a user message and inject a specific AI reply (used for Quick Summary)
  const submitMessageWithKnownReply = (
    text: string,
    reply: string,
    quickSummaryDoc?: { name: string; fileType: FileType },
  ) => {
    if (upgradeState === 'limit-hit') return;
    const userMsgId = `msg-${Date.now()}`;
    const thinkingId = `thinking-${Date.now() + 1}`;
    const replyId = `reply-${Date.now() + 2}`;
    setMessages(prev => [
      ...prev,
      { id: userMsgId, role: 'user' as const, text, quickSummaryDoc },
      { id: thinkingId, role: 'ai' as const, text: '…', thinking: true },
    ]);
    setTimeout(() => {
      setMessages(prev =>
        prev.map(m => m.id === thinkingId ? { id: replyId, role: 'ai' as const, text: reply } : m),
      );
      setTokenUsed(prev => {
        const next = Math.min(tokenTotal, prev + 1);
        if (next >= tokenTotal) setUpgradeState('limit-hit');
        return next;
      });
    }, 900);
  };

  // Auto-submit a Quick Summary query with the known summary text
  useEffect(() => {
    if (!pendingQuickSummary) return;
    submitMessageWithKnownReply(
      `Quick summary of "${pendingQuickSummary.docName}"`,
      pendingQuickSummary.summaryText,
      { name: pendingQuickSummary.docName, fileType: pendingQuickSummary.fileType },
    );
    onQuickSummaryConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuickSummary]);

  const tokenPct = Math.round((tokenUsed / tokenTotal) * 100);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [promptLibraryOpen, setPromptLibraryOpen] = useState(false);
  const [excludedDocIds, setExcludedDocIds] = useState<Set<string>>(new Set());
  const activeContextDocs = openDocs.filter(d => !excludedDocIds.has(d.id));
  const toggleDocContext = (id: string) =>
    setExcludedDocIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const isFresh = messages.length <= 1 && messages[0]?.role === 'ai' && scenario === 'fresh';

  type PromptBadge = 'Assist' | 'Blueflame';
  const PROMPT_LIBRARY: Array<{ category: string; prompts: Array<{ title: string; description: string; badge: PromptBadge }> }> = [
    {
      category: 'Financial',
      prompts: [
        { title: 'Summarize key financial highlights', badge: 'Assist', description: 'Summarize the key financial highlights across all workstreams in this data room.' },
        { title: 'Revenue drivers & growth assumptions', badge: 'Assist', description: 'What are the main revenue drivers and growth assumptions underpinning the model?' },
        { title: 'Identify EBITDA red flags', badge: 'Blueflame', description: 'Identify any red flags in the EBITDA bridge or margin trends worth flagging to the deal team.' },
        { title: 'Net revenue retention benchmark', badge: 'Assist', description: 'What is the net revenue retention rate, and how does it compare to industry benchmarks?' },
        { title: 'Normalized EBITDA adjustments', badge: 'Blueflame', description: 'Are there any one-time items or adjustments that affect normalized EBITDA?' },
      ],
    },
    {
      category: 'Legal & Compliance',
      prompts: [
        { title: 'Key customer contract terms', badge: 'Assist', description: 'Summarize the key terms in the customer contracts, including renewal and termination clauses.' },
        { title: 'Change-of-control provisions', badge: 'Blueflame', description: 'Are there any change-of-control provisions I should be aware of across legal documents?' },
        { title: 'IP assignment clauses', badge: 'Assist', description: 'What IP assignment clauses are present in the employment and contractor agreements?' },
        { title: 'Termination-for-convenience rights', badge: 'Blueflame', description: 'Flag any termination-for-convenience rights held by customers that could affect deal value.' },
        { title: 'Non-compete & non-solicitation terms', badge: 'Assist', description: 'Summarize the non-compete and non-solicitation terms across employment agreements.' },
      ],
    },
    {
      category: 'Tax',
      prompts: [
        { title: 'NOL carryforwards & Section 382', badge: 'Blueflame', description: 'What are the NOL carryforwards and any Section 382 limitations that apply post-close?' },
        { title: 'Tax exposures in structuring analysis', badge: 'Blueflame', description: 'Are there any tax exposures identified in the structuring analysis worth flagging?' },
        { title: 'Tax structuring key findings', badge: 'Assist', description: 'Summarize the key findings from the tax structuring analysis across all jurisdictions.' },
      ],
    },
    {
      category: 'People & HR',
      prompts: [
        { title: 'Headcount & attrition rate', badge: 'Assist', description: 'What is the current headcount and trailing twelve-month attrition rate?' },
        { title: 'Executive gaps & key-person risk', badge: 'Blueflame', description: 'Are there any open executive positions or key-person dependencies that create deal risk?' },
        { title: 'Equity & compensation structure', badge: 'Assist', description: 'Summarize the equity and compensation structure for senior leadership and key employees.' },
        { title: 'Org chart headcount split', badge: 'Assist', description: 'What does the org chart reveal about the engineering vs. sales and G&A headcount split?' },
      ],
    },
    {
      category: 'IT & Security',
      prompts: [
        { title: 'IT security assessment summary', badge: 'Assist', description: 'Summarize the findings from the IT security assessment across all workstreams.' },
        { title: 'Critical & high-severity vulnerabilities', badge: 'Blueflame', description: 'Are there any critical or high-severity vulnerabilities flagged that remain open?' },
        { title: 'SOC 2 audit & remediation status', badge: 'Assist', description: 'What is the status of the SOC 2 audit and any open remediation plans?' },
      ],
    },
    {
      category: 'Artifacts',
      prompts: [
        { title: 'Draft IC memo executive summary', badge: 'Blueflame', description: 'Draft an executive summary of this data room suitable for an investment committee memo.' },
        { title: 'Follow-up questions for deal team', badge: 'Blueflame', description: 'Create a list of follow-up questions for the deal team based on gaps identified in the data room.' },
        { title: 'Generate risk register', badge: 'Blueflame', description: 'Generate a risk register with the top 5 issues across all workstreams, ranked by severity.' },
        { title: 'One-page diligence summary', badge: 'Assist', description: 'Write a concise one-page diligence summary suitable for sharing with a managing director.' },
      ],
    },
  ];
  const [selectedPromptTab, setSelectedPromptTab] = useState(PROMPT_LIBRARY[0].category);
  const promptTabsRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  // visuallyExpanded stays true during the exit animation so the shell keeps
  // position:absolute until the slide-out finishes, then snaps back to flex flow.
  const [visuallyExpanded, setVisuallyExpanded] = useState(expanded);
  const prevExpanded = useRef(expanded);

  // True when a scene replaces the normal chat body
  const isSceneMode =
    sceneKey === 'upsell-inline' ||
    sceneKey === 'upsell-modal'  ||
    sceneKey === 'project-brief' ||
    sceneKey === 'bulk-qa';

  // Runs after React commits the visuallyExpanded=false layout (position:relative,
  // width:468px). Only then is it safe to clear the inline transform that was
  // bridging the gap — the element is now off-screen at 468px so no visible snap.
  useEffect(() => {
    if (!visuallyExpanded && shellRef.current) {
      shellRef.current.style.transform = '';
    }
  }, [visuallyExpanded]);

  useEffect(() => {
    const wasExpanded = prevExpanded.current;
    prevExpanded.current = expanded;

    if (!shellRef.current) return;

    if (expanded && !wasExpanded) {
      // Expanding: switch layout first, then slide in from the right.
      setVisuallyExpanded(true);
      shellRef.current.animate(
        [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }],
        { duration: 240, easing: 'cubic-bezier(0.4,0,0.2,1)', fill: 'none' }
      );
    } else if (!expanded && wasExpanded) {
      // Collapsing: slide out to the right, then release the absolute layout.
      const el = shellRef.current;
      const anim = el.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }],
        { duration: 220, easing: 'cubic-bezier(0.4,0,0.2,1)', fill: 'forwards' }
      );
      anim.onfinish = () => {
        // Hold element off-screen with inline style, then cancel the fill.
        // setVisuallyExpanded triggers a React commit; the sibling useEffect
        // clears the inline transform only after that commit — no flash.
        el.style.transform = 'translateX(100%)';
        anim.cancel();
        setVisuallyExpanded(false);
      };
    }
  }, [expanded]);

  return (
    <Box
      ref={shellRef}
      sx={{
        ...(open && visuallyExpanded
          ? { position: 'absolute', inset: 0, zIndex: 10 }
          : { ...(open ? { width: 468, flexShrink: 0 } : { width: 0, flexShrink: 0 }), transition: 'width 220ms ease-in-out' }
        ),
        overflow: 'hidden',
        borderTop: '1px solid',
        borderLeft: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: open && visuallyExpanded ? 'absolute' : 'relative',
      }}
    >
      {/* Inner content — stretches when expanded, fixed 468px otherwise */}
      <Box sx={{ width: expanded ? '100%' : 468, display: 'flex', flexDirection: 'column', height: '100%' }}>

        {/* ── AI menu slide-over ── */}
        <Box sx={{
          position: 'absolute', inset: 0, zIndex: 20,
          bgcolor: 'background.paper',
          transform: menuOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 220ms cubic-bezier(0.4,0,0.2,1)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Close */}
          <Box sx={{ px: 2, pt: 1.75, pb: 0.5, flexShrink: 0 }}>
            <Box
              onClick={() => setMenuOpen(false)}
              sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: '6px', cursor: 'pointer', color: 'text.secondary', '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}
            >
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
            </Box>
          </Box>

          {/* New Chat */}
          <Stack direction="row" alignItems="center" spacing={1}
            sx={{ px: 2, py: 1.25, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
            onClick={() => setMenuOpen(false)}
          >
            <Box sx={{ fontSize: 13, color: 'text.primary', width: 16, display: 'flex', justifyContent: 'center' }}>+</Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>New Chat</Typography>
          </Stack>

          <HaloDivider sx={{ mx: 2, my: 0.5 }} />

          {/* Agents */}
          <Box sx={{ px: 2, pt: 1.25, pb: 0.5 }}>
            <Stack direction="row" alignItems="center" spacing={0.875} sx={{ mb: 0.75 }}>
              <Box sx={{ fontSize: 12, color: 'text.secondary', width: 16, display: 'flex', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faCircleDot} />
              </Box>
              <Typography variant="caption" component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>Agents</Typography>
            </Stack>
            {['Propane (VDR interrogator)', 'Dataroom Admin (OBO)', 'Blueflame Research'].map(name => (
              <Typography key={name} variant="body2" onClick={() => setMenuOpen(false)} sx={{ color: 'text.primary', py: 0.75, pl: '24px', cursor: 'pointer', borderRadius: 1, '&:hover': { bgcolor: 'action.hover' }, mx: -1, px: '32px' }}>
                {name}
              </Typography>
            ))}
            <Typography variant="caption" component="p" sx={{ color: 'text.disabled', pl: '24px', pt: 0.5, pb: 0.25, cursor: 'pointer', '&:hover': { color: 'text.secondary' } }}>
              View all
            </Typography>
          </Box>

          <HaloDivider sx={{ mx: 2, my: 0.5 }} />

          {/* History */}
          <Box sx={{ px: 2, pt: 1.25, pb: 0.5 }}>
            <Stack direction="row" alignItems="center" spacing={0.875} sx={{ mb: 0.75 }}>
              <Box sx={{ fontSize: 12, color: 'text.secondary', width: 16, display: 'flex', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faClockRotateLeft} />
              </Box>
              <Typography variant="caption" component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>History</Typography>
            </Stack>
            {['Chat thread 1', 'Chat thread 2', 'Chat thread 3'].map(name => (
              <Typography key={name} variant="body2" onClick={() => setMenuOpen(false)} sx={{ color: 'text.primary', py: 0.75, pl: '24px', cursor: 'pointer', borderRadius: 1, '&:hover': { bgcolor: 'action.hover' }, mx: -1, px: '32px' }}>
                {name}
              </Typography>
            ))}
            <Typography variant="caption" component="p" sx={{ color: 'text.disabled', pl: '24px', pt: 0.5, pb: 0.25, cursor: 'pointer', '&:hover': { color: 'text.secondary' } }}>
              View all
            </Typography>
          </Box>
        </Box>

        {/* Header */}
        <Stack direction="row" alignItems="center" spacing={1}
          sx={{ px: 2, py: 1.125, flexShrink: 0, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
        >
          <Box
            onClick={() => setMenuOpen(true)}
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '4px', cursor: 'pointer', color: 'text.secondary', flexShrink: 0, '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}
          >
            <FontAwesomeIcon icon={faBars} style={{ fontSize: 13 }} />
          </Box>
          <Box component="img" src={AiAssistantSvg} sx={{ width: 22, height: 22, display: 'block', flexShrink: 0 }} />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>Datasite AI</Typography>
          {openDocs.length > 0 && (
            <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>
              · {activeContextDocs.length}/{openDocs.length} doc{openDocs.length !== 1 ? 's' : ''} in context
            </Typography>
          )}
          <Box sx={{ flex: 1 }} />
          {(upgradeState === 'upgraded' || upgradeState === 'colleague-upgraded') && (
            <Box sx={{ fontSize: 9, fontWeight: 700, color: 'success.main', bgcolor: 'success.50', border: '1px solid', borderColor: 'success.light', px: 0.75, py: 0.25, borderRadius: 0.5, letterSpacing: '0.05em', flexShrink: 0 }}>
              UNLOCKED
            </Box>
          )}
          {/* Prompt library icon */}
          <HaloTooltip title="Prompt library" placement="bottom" arrow>
            <Box
              onClick={() => setPromptLibraryOpen(true)}
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '4px', cursor: 'pointer', color: 'text.secondary', flexShrink: 0, '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}
            >
              <FontAwesomeIcon icon={faBolt} style={{ fontSize: 13 }} />
            </Box>
          </HaloTooltip>
          {/* Expand / collapse */}
          <HaloTooltip title={expanded ? 'Collapse AI assistant' : 'Expand AI assistant'} placement="bottom" arrow>
            <Box
              onClick={onToggleExpand}
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '4px', cursor: 'pointer', color: expanded ? 'primary.main' : 'text.secondary', flexShrink: 0, '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}
            >
              <FontAwesomeIcon icon={expanded ? faCompressWide : faExpandWide} style={{ fontSize: 13 }} />
            </Box>
          </HaloTooltip>
        </Stack>

        {/* Full-screen notice — doc viewer hidden */}
        {expanded && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{
              px: 2, py: 0.875, flexShrink: 0,
              bgcolor: theme => theme.palette.mode === 'dark' ? 'rgba(99,91,255,0.1)' : 'rgba(99,91,255,0.06)',
              borderBottom: '1px solid',
              borderColor: theme => theme.palette.mode === 'dark' ? 'rgba(99,91,255,0.2)' : 'rgba(99,91,255,0.15)',
            }}
          >
            <Box sx={{ fontSize: 11, color: 'primary.main', display: 'flex', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faCompressWide} />
            </Box>
            <Typography variant="caption" component="p" sx={{ color: 'text.secondary', flex: 1 }}>
              Document viewer is hidden in full screen mode.
            </Typography>
            <Box
              onClick={onToggleExpand}
              sx={{ fontSize: 11.5, color: 'primary.main', fontWeight: 600, cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap', '&:hover': { textDecoration: 'underline' } }}
            >
              Exit full screen
            </Box>
          </Stack>
        )}

        {/* Prompt Library — slide-over */}
        {true && (
          <Box sx={{
            position: 'absolute', inset: 0, zIndex: 20,
            bgcolor: 'background.paper',
            transform: promptLibraryOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform 220ms cubic-bezier(0.4,0,0.2,1)',
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden',
          }}>

            {/* Title row */}
            <Stack direction="row" alignItems="center" sx={{ px: 2, pt: 2, pb: 1.5, flexShrink: 0 }}>
              <Typography variant="h6" sx={{ flex: 1 }}>Prompt library</Typography>
              <Box onClick={() => setPromptLibraryOpen(false)} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: '6px', cursor: 'pointer', color: 'text.secondary', '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}>
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
              </Box>
            </Stack>

            {/* Tab strip */}
            <Stack direction="row" alignItems="center" sx={{ flexShrink: 0, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Box onClick={() => { const el = promptTabsRef.current; if (el) el.scrollLeft -= 120; }} sx={{ px: 0.5, display: 'flex', alignItems: 'center', color: 'text.disabled', cursor: 'pointer', '&:hover': { color: 'text.primary' }, flexShrink: 0 }}>
                <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 12 }} />
              </Box>
              <Box ref={promptTabsRef} sx={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
                {PROMPT_LIBRARY.map(({ category }) => (
                  <Box
                    key={category}
                    onClick={() => setSelectedPromptTab(category)}
                    sx={{
                      px: 1.5, py: 1.25, cursor: 'pointer', flexShrink: 0,
                      borderBottom: '2px solid',
                      borderColor: selectedPromptTab === category ? 'text.primary' : 'transparent',
                      transition: 'border-color 150ms',
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: selectedPromptTab === category ? 600 : 400, color: selectedPromptTab === category ? 'text.primary' : 'text.secondary', whiteSpace: 'nowrap' }}>
                      {category}
                    </Typography>
                  </Box>
                ))}
              </Box>
              <Box onClick={() => { const el = promptTabsRef.current; if (el) el.scrollLeft += 120; }} sx={{ px: 0.5, display: 'flex', alignItems: 'center', color: 'text.disabled', cursor: 'pointer', '&:hover': { color: 'text.primary' }, flexShrink: 0 }}>
                <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 12 }} />
              </Box>
            </Stack>

            {/* Prompts for selected tab */}
            <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 2.5 }}>
              {PROMPT_LIBRARY.filter(g => g.category === selectedPromptTab).map(({ category, prompts }) => (
                <Box key={category}>
                  <Typography variant="body1" sx={{ fontWeight: 600, mb: 2.5 }}>{category}</Typography>
                  <Stack spacing={3}>
                    {prompts.map(({ title, description, badge }) => (
                      <Box key={title} onClick={() => { submitMessage(title); setPromptLibraryOpen(false); }} sx={{ cursor: 'pointer', '&:hover .prompt-title': { color: 'primary.main' } }}>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5, flexWrap: 'wrap', gap: 0.75 }}>
                          <Typography className="prompt-title" variant="body2" sx={{ fontWeight: 600, transition: 'color 120ms' }}>
                            {title}
                          </Typography>
                          <Box sx={{
                            px: 0.875, py: 0.25, borderRadius: 0.75, flexShrink: 0,
                            bgcolor: badge === 'Blueflame' ? `${BLUEFLAME_PURPLE}1A` : `${AI_BADGE_ACCENT}1A`,
                            color: badge === 'Blueflame' ? BLUEFLAME_PURPLE : AI_BADGE_ACCENT,
                          }}>
                            <Typography variant="caption" component="span" sx={{ fontWeight: 500 }}>{badge}</Typography>
                          </Box>
                        </Stack>
                        <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                          {description}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* ── Scene-specific body (replaces messages + input + footer) ── */}
        {isSceneMode && (
          <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {(sceneKey === 'upsell-inline' || sceneKey === 'upsell-modal') && (
              <SidecarUpsellInline onGetAI={() => onSceneChange('upsell-modal')} />
            )}
            {sceneKey === 'project-brief' && <SidecarProjectBrief />}
            {sceneKey === 'bulk-qa'        && <SidecarBulkQa />}
          </Box>
        )}

        {/* Messages area */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            display: isSceneMode ? 'none' : 'flex',
            flexDirection: 'column',
            justifyContent: isFresh ? 'center' : 'flex-start',
          }}
        >
          <Stack
            spacing={3}
            sx={{
              width: '100%',
              maxWidth: expanded ? 760 : '100%',
              mx: 'auto',
              px: expanded ? 5 : 2,
              pt: isFresh ? 0 : (expanded ? 5 : 2.5),
              pb: isFresh ? 0 : 2.5,
            }}
          >
          {isFresh ? (
            /* ── Empty / fresh state ── */
            <Stack alignItems="center" spacing={3} sx={{ px: 1.5, pb: 4 }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 500, color: 'text.primary', textAlign: 'center' }}>
                  Hello, Irwin
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.disabled', textAlign: 'center', mt: 0.5 }}>
                  Ask me anything!
                </Typography>
              </Box>
              <Stack spacing={1} sx={{ width: '100%' }}>
                {suggestedPrompts.map((prompt) => (
                  <Box
                    key={prompt}
                    onClick={() => submitMessage(prompt)}
                    sx={{
                      border: '1px solid', borderColor: 'divider', borderRadius: 5,
                      px: 1.5, py: 0.875, cursor: 'pointer', textAlign: 'center',
                      transition: 'background-color 120ms',
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                  >
                    <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                      {prompt}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Stack>
          ) : (
            /* ── Active chat messages ── */
            <>
              {messages.map((msg) => (
                <Box key={msg.id}>
                  {msg.role === 'ai' ? (
                    <Stack direction="row" spacing={expanded ? 1.5 : 1} alignItems="flex-start">
                      <Box component="img" src={DatasiteLogoCircleSvg} sx={{ width: expanded ? 26 : 20, height: expanded ? 26 : 20, display: 'block', flexShrink: 0, mt: 0.25 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ color: 'text.primary', fontStyle: msg.thinking ? 'italic' : 'normal', opacity: msg.thinking ? 0.45 : 1 }}>
                          {msg.text}
                        </Typography>
                        {msg.docRefs && msg.docRefs.length > 0 && (
                          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.5, mt: 0.75 }}>
                            {msg.docRefs.map((ref) => (
                              <HaloTooltip key={ref.name} title={expanded ? `Open doc · exits full screen` : `Open · page ${ref.page}`} arrow placement="top">
                                <Box
                                  onClick={() => { onOpenDocAtPage(ref.name, ref.page); if (expanded) onToggleExpand(); }}
                                  sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, bgcolor: 'action.hover', borderRadius: 0.75, px: 0.75, py: 0.25, cursor: 'pointer', border: '1px solid transparent', '&:hover': { bgcolor: 'action.selected', borderColor: 'divider' }, transition: 'all 120ms' }}
                                >
                                  <FontAwesomeIcon icon={faFile} style={{ fontSize: 8 }} />
                                  <Typography variant="caption" component="span" sx={{ color: 'text.secondary' }}>{ref.name}</Typography>
                                  <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>p.{ref.page}</Typography>
                                </Box>
                              </HaloTooltip>
                            ))}
                          </Stack>
                        )}
                      </Box>
                    </Stack>
                  ) : (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      {msg.quickSummaryDoc ? (
                        /* Quick Summary bubble — label + file row */
                        <Box sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', borderRadius: 2, px: 1.25, pt: 0.75, pb: 0.875, maxWidth: '85%' }}>
                          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.625 }}>
                            <Box sx={{ fontSize: 9, color: 'primary.main', display: 'flex' }}>
                              <FontAwesomeIcon icon={faSparkles} />
                            </Box>
                            <Typography variant="caption" component="span" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                              Quick Summary
                            </Typography>
                          </Stack>
                          <Stack direction="row" alignItems="center" spacing={0.625}>
                            <Box sx={{ color: FILE_COLOR_MAP[msg.quickSummaryDoc.fileType], fontSize: 11, display: 'flex', flexShrink: 0 }}>
                              <FontAwesomeIcon icon={FILE_ICON_MAP[msg.quickSummaryDoc.fileType]} />
                            </Box>
                            <Typography variant="caption" component="p" sx={{ color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {msg.quickSummaryDoc.name}
                            </Typography>
                          </Stack>
                        </Box>
                      ) : (
                        <Box sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', borderRadius: 2, px: 1.5, py: 0.875, maxWidth: '85%' }}>
                          <Typography variant="body2" sx={{ color: 'text.primary' }}>{msg.text}</Typography>
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>
              ))}

              {/* Inline suggested prompts after last AI turn — horizontal pills */}
              {showSuggestedPrompts && (
                <Stack direction="row" flexWrap="wrap" gap={0.625} sx={{ pl: 2.875 }}>
                  {suggestedPrompts.map((prompt) => (
                    <Box key={prompt} onClick={() => submitMessage(prompt)}
                      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 10, px: 1, py: 0.25, cursor: 'pointer', transition: 'background-color 120ms', '&:hover': { bgcolor: 'action.hover' } }}>
                      <Typography variant="caption" component="span" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>{prompt}</Typography>
                    </Box>
                  ))}
                </Stack>
              )}

              {/* Upgrade card */}
              {upgradeState === 'limit-hit' && (
                <Box sx={{ border: '1px solid', borderColor: 'warning.light', borderRadius: 1.5, p: 1.5, bgcolor: 'warning.50', flexShrink: 0 }}>
                  <Stack spacing={1.25}>
                    <Typography variant="caption" component="p" sx={{ fontWeight: 600 }}>
                      You've used all 500 free questions for Project Lighthouse
                    </Typography>
                    <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                      Unlock unlimited AI access for this deal. One purchase covers your entire buyer group at Apex Capital.
                    </Typography>
                    <Stack direction="row" alignItems="baseline" spacing={0.75}>
                      <Typography variant="body1" sx={{ fontWeight: 700, color: 'text.primary' }}>$49</Typography>
                      <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>for this deal · fixed price</Typography>
                    </Stack>
                    <HaloButton variant="contained" size="small" fullWidth onClick={handleUpgrade}>
                      Unlock this deal
                    </HaloButton>
                    {checkingTeam ? (
                      <Typography variant="caption" component="p" sx={{ color: 'text.disabled', textAlign: 'center', fontStyle: 'italic' }}>Checking Apex Capital…</Typography>
                    ) : (
                      <Box onClick={handleCheckTeam} sx={{ textAlign: 'center', cursor: 'pointer' }}>
                        <Typography variant="caption" component="span" sx={{ color: BLUEFLAME_PURPLE, textDecoration: 'underline', textDecorationStyle: 'dotted' }}>
                          Check if my team has already upgraded
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </Box>
              )}
            </>
          )}

          <div ref={messagesEndRef} />
          </Stack>
        </Box>

        {/* Open docs context strip */}
        {openDocs.length > 0 && (
          <Box
            sx={{
              flexShrink: 0,
              borderTop: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              pt: 0.875,
              pb: 1,
            }}
          >
            {/* Multi-doc comparison suggestions — bg stretches full width, content centered */}
            {openDocs.length > 1 && (
              <Box sx={(theme) => ({
                pb: 0.875, borderBottom: '1px solid', borderColor: 'divider',
                mt: -0.875, pt: 0.875, mb: 1,
                bgcolor: theme.palette.mode === 'dark'
                  ? 'rgba(59,31,140,0.18)'
                  : 'rgba(59,31,140,0.06)',
              })}>
                <Box sx={{ maxWidth: expanded ? 760 : '100%', mx: 'auto', px: expanded ? 5 : 1.25 }}>
                  <Typography variant="caption" component="p" sx={{ color: 'primary.main', fontWeight: 600, mb: 0.625 }}>
                    Compare across these documents
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={0.5}>
                    {[
                      'Compare key financial figures',
                      'Identify conflicting numbers',
                      'Summarize each document',
                      'Find common entities & parties',
                    ].map(prompt => (
                      <Box
                        key={prompt}
                        onClick={() => submitMessage(prompt)}
                        sx={{
                          px: 0.875, py: 0.375, borderRadius: 1, cursor: 'pointer',
                          bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
                          '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                          transition: 'all 120ms',
                        }}
                      >
                        <Typography variant="caption" component="span" sx={{ color: 'text.secondary' }}>{prompt}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              </Box>
            )}

            {/* Centering wrapper for docs list */}
            <Box sx={{ maxWidth: expanded ? 760 : '100%', mx: 'auto', px: expanded ? 5 : 1.25 }}>

              {/* Project Lighthouse badge + open docs */}
              <Box sx={{ mb: 0.25 }}>
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <Box component="img" src={DiligenceBlockSvg} sx={{ width: 16, height: 16, display: 'block', flexShrink: 0 }} />
                  <Typography variant="caption" component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>Project Lighthouse</Typography>
                  <Box sx={{ fontSize: 9, color: 'text.disabled', display: 'flex', alignItems: 'center' }}>
                    <FontAwesomeIcon icon={faChevronDown} />
                  </Box>
                </Stack>
                <Stack spacing={0.25} sx={{ mt: 0.625, pl: '22px' }}>
                  {openDocs.map(d => {
                    const included = !excludedDocIds.has(d.id);
                    return (
                      <HaloTooltip key={d.id} title={included ? 'Remove from context' : 'Add to context'} placement="left" arrow>
                        <Stack
                          direction="row" alignItems="center" spacing={0.625}
                          onClick={() => toggleDocContext(d.id)}
                          sx={{ cursor: 'pointer', borderRadius: 0.75, px: 0.5, py: 0.25, mx: -0.5, transition: 'opacity 150ms', '&:hover': { bgcolor: 'action.hover', opacity: 1 } }}
                        >
                          <Box sx={{ color: FILE_COLOR_MAP[d.fileType], fontSize: 10, display: 'flex', flexShrink: 0, opacity: included ? 1 : 0.4, transition: 'opacity 150ms' }}>
                            <FontAwesomeIcon icon={FILE_ICON_MAP[d.fileType]} />
                          </Box>
                          <Typography variant="caption" component="span" sx={{ color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: included ? 1 : 0.4, fontStyle: included ? 'normal' : 'italic', transition: 'opacity 150ms, font-style 150ms' }}>
                            {d.name}
                          </Typography>
                        </Stack>
                      </HaloTooltip>
                    );
                  })}
                </Stack>
              </Box>

            </Box>
          </Box>
        )}

        {/* Quick-action buttons — shown when a doc is open and no conversation yet */}
        {openDocs.length > 0 && messages.length <= 1 && upgradeState !== 'limit-hit' && (
          <Box sx={{ px: expanded ? 0 : 1.5, pb: 0.75, flexShrink: 0 }}>
          <Box sx={{ maxWidth: expanded ? 760 : '100%', mx: 'auto', px: expanded ? 5 : 0 }}>
            <Stack direction="row" gap={0.75} flexWrap="wrap">
              {[
                { label: 'Summarize this doc', icon: faFileLines },
                { label: 'What should I flag?', icon: faTriangleExclamation },
              ].map(({ label, icon }) => (
                <Box
                  key={label}
                  onClick={() => submitMessage(label)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 0.625,
                    border: '1px solid', borderColor: 'divider', borderRadius: 1.5,
                    px: 1, py: 0.5, cursor: 'pointer',
                    transition: 'all 120ms',
                    '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                  }}
                >
                  <Box sx={{ color: 'primary.main', fontSize: 11, display: 'flex', flexShrink: 0 }}>
                    <FontAwesomeIcon icon={icon} />
                  </Box>
                  <Typography variant="caption" component="span" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>{label}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
          </Box>
        )}

        {/* Input area */}
        <Box sx={{ px: expanded ? 0 : 1.5, pb: 1, pt: 1, flexShrink: 0, display: isSceneMode ? 'none' : undefined }}>
        <Box sx={{ maxWidth: expanded ? 760 : '100%', mx: 'auto', px: expanded ? 5 : 0 }}>
          <TextField
            multiline
            maxRows={3}
            size="small"
            fullWidth
            disabled={upgradeState === 'limit-hit'}
            placeholder={upgradeState === 'limit-hit' ? 'Upgrade to continue asking questions' : 'Ask anything…'}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start" sx={{ mr: 0.5 }}>
                    <FontAwesomeIcon icon={faPaperclip} style={{ fontSize: 12, color: moondust[500] }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Box
                      onClick={() => submitMessage(inputText)}
                      sx={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: inputText.trim() && upgradeState !== 'limit-hit' ? 'pointer' : 'default',
                        opacity: inputText.trim() && upgradeState !== 'limit-hit' ? 1 : 0.4,
                        transition: 'opacity 150ms',
                        flexShrink: 0,
                        '&:hover': inputText.trim() && upgradeState !== 'limit-hit' ? { opacity: 0.75 } : {},
                      }}
                    >
                      <Box component="img" src={SubmitButtonSvg} sx={{ width: 28, height: 28, display: 'block' }} />
                    </Box>
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              '& .MuiInputBase-input': { fontSize: expanded ? 14 : 12, lineHeight: 1.5 },
              '& .MuiInputBase-inputMultiline': { resize: 'none' },
            }}
          />
        </Box>
        </Box>

        {/* Footer */}
        <Box sx={{ pb: 1.25, flexShrink: 0, textAlign: 'center', display: isSceneMode ? 'none' : undefined }}>
          <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>
            Powered by Blueflame AI. Always review for accuracy.
          </Typography>
        </Box>

      </Box>

      {/* Slide-in drawer */}
      {drawerOpen && (
        <Box
          sx={{
            position: 'absolute', inset: 0, zIndex: 10,
            bgcolor: 'background.paper',
            borderLeft: '1px solid', borderColor: 'divider',
            display: 'flex', flexDirection: 'column',
            animation: 'slideInDrawer 180ms ease-out',
            '@keyframes slideInDrawer': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
          }}
        >
          {/* Drawer header */}
          <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ px: 1.25, py: 1, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
            <HaloIconButton size="small" onClick={() => setDrawerOpen(false)}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 13 }} />
            </HaloIconButton>
          </Stack>

          <Box sx={{ flex: 1, overflow: 'auto', px: 1.5, py: 1.25 }}>

            {/* New Chat */}
            <Stack direction="row" alignItems="center" spacing={1} sx={{ py: 0.875, cursor: 'pointer', '&:hover': { color: 'text.primary' } }} onClick={() => setDrawerOpen(false)}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11, transform: 'rotate(45deg)', color: moondust[500] }} />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>New Chat</Typography>
            </Stack>

            <HaloDivider sx={{ my: 1.25 }} />

            {/* Agents section */}
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
              <FontAwesomeIcon icon={faSitemap} style={{ fontSize: 11, color: moondust[500] }} />
              <Typography variant="caption" component="span" sx={{ fontWeight: 600, color: 'text.secondary' }}>Agents</Typography>
            </Stack>
            {['Propane (VDR interrogator)', 'Dataroom Admin (OBO)', 'Blueflame Research'].map(agent => (
              <Typography key={agent} variant="caption" component="p" sx={{ color: 'text.primary', py: 0.625, pl: 2, cursor: 'pointer', borderRadius: 0.75, '&:hover': { bgcolor: 'action.hover' } }}>
                {agent}
              </Typography>
            ))}
            <Typography variant="caption" component="p" sx={{ color: 'text.disabled', pl: 2, pt: 0.25, cursor: 'pointer', '&:hover': { color: 'text.secondary' } }}>
              View all
            </Typography>

            <HaloDivider sx={{ my: 1.25 }} />

            {/* History section */}
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
              <FontAwesomeIcon icon={faClockRotateLeft} style={{ fontSize: 11, color: moondust[500] }} />
              <Typography variant="caption" component="span" sx={{ fontWeight: 600, color: 'text.secondary' }}>History</Typography>
            </Stack>
            {['Revenue & EBITDA discussion', 'Legal docs review', 'HR org chart questions'].map(thread => (
              <Typography key={thread} variant="caption" component="p" sx={{ color: 'text.primary', py: 0.625, pl: 2, cursor: 'pointer', borderRadius: 0.75, '&:hover': { bgcolor: 'action.hover' } }}>
                {thread}
              </Typography>
            ))}
            <Typography variant="caption" component="p" sx={{ color: 'text.disabled', pl: 2, pt: 0.25, cursor: 'pointer', '&:hover': { color: 'text.secondary' } }}>
              View all
            </Typography>

          </Box>
        </Box>
      )}
    </Box>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

// Seed annotations — lifted to top-level state initial value
const BIG_DEAL_SEED_ANNOTATIONS: Annotation[] = [
  // Financial — 8 questions
  { id:'bq-1',  type:'question', selectedText:'revenue grew 18% year-over-year', note:'Can you split the 18% growth between organic expansion and upsell of existing customers vs. new logo acquisition? Specifically want to understand how much is at risk if the top-10 cohort churns post-close.', page:3, docId:'bd1', docName:'Q1 2026 Financial Model — Final.xlsx', category:'Finance', highPriority:true },
  { id:'bq-2',  type:'question', selectedText:'EBITDA margin of 24%', note:'The 24% EBITDA margin appears to exclude $4.1M in stock-based compensation. Can you provide a reconciliation that walks from GAAP operating income to the adjusted EBITDA figure used in the model?', page:1, docId:'bd4', docName:'EBITDA Bridge 2023–2025.xlsx', category:'Finance', highPriority:true },
  { id:'bq-3',  type:'question', selectedText:'net revenue retention of 118%', note:'NRR of 118% is strong, but please provide a cohort breakdown by vintage year and segment (enterprise vs. mid-market). Is expansion driven primarily by upsell or by price escalators in the contracts?', page:2, docId:'bd15', docName:'Net Revenue Retention Analysis.xlsx', category:'Finance', highPriority:false, answered:true, answerUnread:true, answer:'NRR is 124% for enterprise and 108% for mid-market. Approximately 70% of expansion is attributable to upsell of additional modules. Cohort data by vintage year is available in the ARR Waterfall workbook.' },
  { id:'bq-4',  type:'question', selectedText:'accounts receivable days outstanding of 52', note:'DSO of 52 days is above the 38-day industry median. What portion of AR is over 90 days and has a reserve been established? Please provide an aging schedule by customer.', page:1, docId:'bd22', docName:'Accounts Receivable Aging Report.xlsx', category:'Finance', highPriority:false },
  { id:'bq-5',  type:'question', selectedText:'total debt of $47.2 million', note:'Please confirm the full debt waterfall including any PIK instruments, revolver draws, and off-balance-sheet commitments not reflected in the schedule. Are there any change-of-control provisions that accelerate this debt?', page:1, docId:'bd14', docName:'Debt Schedule — Current.xlsx', category:'Finance', highPriority:true },
  { id:'bq-6',  type:'question', selectedText:'gross margin of 71%', note:'Gross margin has compressed 3 points from FY2023 to FY2025. Can you walk through the drivers? Specifically whether this is a mix shift toward lower-margin products or structural cost increases in COGS.', page:2, docId:'bd17', docName:'Gross Margin by Product Line.xlsx', category:'Finance', highPriority:false, answered:true, answerUnread:true, answer:'Gross margin compression is attributable to a mix shift toward lower-margin professional services (up from 8% to 14% of revenue). Core SaaS gross margin remains stable at 78%. No structural COGS increases identified.' },
  { id:'bq-7',  type:'question', selectedText:'LTM free cash flow conversion of 68%', note:'Flag for model: FCF conversion is meaningfully below EBITDA margin — likely due to high capex and working capital build. Need to normalise for deal model.', page:4, docId:'bd28', docName:'Free Cash Flow Bridge FY2025.xlsx', category:'Finance', highPriority:false },
  { id:'bq-8',  type:'question', selectedText:'customer lifetime value to CAC ratio of 4.2x', note:'LTV/CAC of 4.2x looks healthy, but the payback period footnote references an 18-month assumption. Can you provide sensitivity on this ratio at 12 and 24-month payback horizons?', page:3, docId:'bd26', docName:'Unit Economics Analysis.xlsx', category:'Finance', highPriority:false },
  // Commercial — 7 questions
  { id:'bq-9',  type:'question', selectedText:'top 3 customers represent 31% of ARR', note:'Customer concentration is a concern — can you confirm whether any of the top 3 have renewal dates within 12 months of the anticipated close? Have any indicated intent not to renew?', page:1, docId:'bd35', docName:'Top 20 Customer Profiles.pdf', category:'Marketing and Sales', highPriority:true },
  { id:'bq-10', type:'question', selectedText:'annual gross churn of 8.3%', note:'Gross churn of 8.3% is above the 6% SaaS benchmark for this segment. Is the churn concentrated in a particular product line, vertical, or contract vintage? Has there been any acceleration in the last two quarters?', page:2, docId:'bd43', docName:'Customer Churn Analysis 2025.xlsx', category:'Marketing and Sales', highPriority:true },
  { id:'bq-11', type:'question', selectedText:'pipeline coverage of 3.1x', note:'3.1x pipeline coverage — can you break this down by stage? Specifically want to understand what portion is in late-stage (stage 3+) versus early funnel. Also, what is the average sales cycle length by segment?', page:1, docId:'bd34', docName:'Sales Pipeline — Current.xlsx', category:'Marketing and Sales', highPriority:false, answered:true, answerUnread:true, answer:'Stage 3+ opportunities represent 1.8x coverage. Enterprise average sales cycle is 94 days; mid-market is 42 days. Full stage breakdown is available in the CRM export.' },
  { id:'bq-12', type:'question', selectedText:'holds approximately 58% of the market', note:'The 58% market share figure references a third-party report from 2023. Has this been updated? The competitive landscape section references two new entrants not included in the prior analysis.', page:4, docId:'bd38', docName:'Market Share Analysis.pdf', category:'General Information', highPriority:false },
  { id:'bq-13', type:'question', selectedText:'win rate of 41% against primary competitor', note:'Win rate is decent but lower than management claimed in the CIM. Worth probing in management interview — ask whether they track displacement deals separately from greenfield.', page:3, docId:'bd47', docName:'Win/Loss Analysis H2 2025.pdf', category:'Marketing and Sales', highPriority:false },
  { id:'bq-14', type:'question', selectedText:'channel partners contribute 22% of new bookings', note:'For the 22% partner-sourced bookings, do we have the underlying reseller agreements? Specifically need to confirm there are no exclusivity clauses that would restrict our go-to-market post-acquisition.', page:2, docId:'bd55', docName:'Reseller Agreement — EMEA.pdf', category:'Operational Information', highPriority:false },
  { id:'bq-15', type:'question', selectedText:'average contract value increased 14% year-over-year', note:'ACV growth of 14% — how much of this is price vs. volume? Have there been any commitments to customers capping price increases post-close that we should be aware of?', page:1, docId:'bd39', docName:'Annual Recurring Revenue by Segment.xlsx', category:'Finance', highPriority:false },
  // Legal — 5 questions
  { id:'bq-16', type:'question', selectedText:'drag-along rights trigger at 60% shareholder vote', note:'The drag-along threshold of 60% — can you confirm who currently holds blocking positions? We need to model the scenarios under which a minority shareholder could obstruct the transaction.', page:12, docId:'bd64', docName:'Shareholder Agreement.pdf', category:'Legal', highPriority:true },
  { id:'bq-17', type:'question', selectedText:'one pending employment-related claim', note:'Please provide the full details on the pending employment claim referenced here — claimant, alleged basis, amount in dispute, and current status. Has outside counsel provided a reserve estimate?', page:3, docId:'bd79', docName:'Employment Litigation Summary.pdf', category:'Legal', highPriority:true },
  { id:'bq-18', type:'question', selectedText:'source code escrow arrangement', note:'The escrow arrangement — who is the escrow agent and under what conditions does it release? If this is a customer-facing obligation, does it survive the acquisition and does it bind us as successor?', page:8, docId:'bd84', docName:'Escrow Agreement — Draft.pdf', category:'Legal', highPriority:false, answered:true, answerUnread:true, answer:'Iron Mountain is the escrow agent. Release conditions are limited to insolvency or material breach. The obligation survives the acquisition and binds the successor entity. Counsel has confirmed no consent is required from the escrow beneficiaries.' },
  { id:'bq-19', type:'question', selectedText:'regulatory correspondence dated March 2025', note:'The March 2025 SEC correspondence — was this routine or did it raise substantive concerns? Has it been fully resolved? Any unresolved regulatory matters will need to be disclosed in the purchase agreement rep.', page:1, docId:'bd80', docName:'Regulatory Correspondence — SEC.pdf', category:'Legal', highPriority:false },
  { id:'bq-20', type:'question', selectedText:'perpetual license grant to customer', note:'This perpetual license grant survives termination of the master agreement. Can you confirm whether we have a complete inventory of all such grants? They may represent a material post-close obligation.', page:6, docId:'bd75', docName:'Software License Agreement — Enterprise.pdf', category:'Legal', highPriority:false },
  // Technology — 2 questions
  { id:'bq-21', type:'question', selectedText:'critical finding: unpatched CVEs in production environment', note:'Three unpatched critical CVEs are called out in this report. What is the current remediation timeline? If these remain open at close, we would expect an escrow holdback or price adjustment mechanism.', page:14, docId:'bd112', docName:'Penetration Test Report 2025.pdf', category:'Operational Information', highPriority:true },
  { id:'bq-22', type:'question', selectedText:'RTO of 4 hours and RPO of 1 hour', note:'The DR plan targets RTO of 4 hours and RPO of 1 hour. Has this been tested end-to-end within the past 12 months? Please provide the most recent test results and any gaps identified.', page:5, docId:'bd117', docName:'Disaster Recovery Plan.pdf', category:'Operational Information', highPriority:false },
  // Tax — 1 question
  { id:'bq-23', type:'question', selectedText:'transfer pricing methodology: comparable uncontrolled price', note:'The CUP methodology is applied to intercompany transactions with the Irish subsidiary. Has this been formally documented per local country requirements? Have there been any transfer pricing audits or inquiries in the past 5 years?', page:9, docId:'bd134', docName:'Transfer Pricing Study 2025.pdf', category:'Tax', highPriority:true, answered:true, answerUnread:true, answer:'CUP methodology is fully documented in the master file maintained per OECD guidelines. There have been no transfer pricing audits or inquiries in Ireland or Singapore in the past five years. Documentation is available for review upon request.' },
  // Threaded example — 3 full rounds
  {
    id: 'bq-24',
    type: 'question',
    selectedText: '22% ARR growth assumption through FY2027',
    note: 'The 22% ARR growth assumption in the base case feels aggressive relative to the current macro environment and recent NRR trends. Can you walk us through the build — specifically what percentage is assumed to come from new logo acquisition vs. expansion within the existing base? And how does the pipeline coverage support this?',
    page: 4,
    docId: 'bd1',
    docName: 'Q1 2026 Financial Model — Final.xlsx',
    category: 'Finance',
    highPriority: true,
    answered: true,
    thread: [
      {
        role: 'reviewer',
        author: 'Irwin Fletcher',
        date: 'May 6',
        text: 'The 22% ARR growth assumption in the base case feels aggressive relative to the current macro environment and recent NRR trends. Can you walk us through the build — specifically what percentage is assumed to come from new logo acquisition vs. expansion within the existing base? And how does the pipeline coverage support this?',
      },
      {
        role: 'dealteam',
        author: 'Sarah Chen',
        date: 'May 7',
        text: 'Thanks for the question. The 22% is built bottom-up: approximately 60% of projected ARR growth comes from expansion within the existing customer base (driven by seat growth and module upsell), with the remaining 40% from new logo acquisition. Current pipeline coverage for new logos is 3.1x at stage 3+, which management considers sufficient to support the plan. NRR has held at 118% for the trailing three quarters, and the enterprise cohort has been running above 124%. We\'re happy to share the cohort waterfall if that would be helpful.',
      },
      {
        role: 'reviewer',
        author: 'Irwin Fletcher',
        date: 'May 8',
        text: 'That\'s helpful context. A couple of follow-ups: (1) The 40% new logo contribution assumes the sales team hits quota — but the HR org chart shows three open VP-level roles, including VP of Sales EMEA. How has the model accounted for ramp time on those hires? (2) Is the 3.1x pipeline coverage gross or net of deals that have been in the pipeline for more than 180 days?',
      },
      {
        role: 'dealteam',
        author: 'Sarah Chen',
        date: 'May 9',
        text: 'Good catch on both. (1) The model does include a headcount ramp assumption — new AE hires are modelled at 50% productivity for the first two quarters. The VP of Sales EMEA role has a planned hire date of Q3 2026, and that region\'s contribution has been haircut accordingly. (2) The 3.1x coverage figure is gross. When aged deals (>180 days) are excluded, coverage drops to approximately 2.4x, which management still considers above their internal threshold of 2.0x. We\'ll add a schedule showing the aging breakdown to the data room by end of week.',
      },
      {
        role: 'reviewer',
        author: 'Irwin Fletcher',
        date: 'May 12',
        text: 'Understood — the 2.4x net coverage is more relevant for our model. One final point: the base case assumes EMEA reaches 18% of total ARR by FY2027. Given the open VP role and the ramp haircut you\'ve described, what\'s the sensitivity if EMEA underperforms by 30%? Does the company still hit the 20% EBITDA target in FY2027, or does it require the upsell expansion assumption to hold fully in North America to compensate?',
      },
      {
        role: 'dealteam',
        author: 'Sarah Chen',
        date: 'May 13',
        text: 'We\'ve run the sensitivity. A 30% EMEA shortfall reduces FY2027 ARR by approximately $8.4M and compresses EBITDA margin by ~180bps — landing at roughly 18.3% vs. the 20% base case target. The business can partially compensate through North American upsell if NRR holds above 115%, but it does not fully close the gap. Management\'s view is that the EMEA hire risk is time-bounded and the role is actively being recruited with two finalists. We\'re adding a sensitivity tab to the financial model that shows EMEA at -20%, -30%, and -50% to the data room this week.',
      },
    ],
  },
];

const SEED_ANNOTATIONS: Annotation[] = [
  {
    id: 'seed-1',
    type: 'question',
    selectedText: 'thirty (30) days of receipt',
    note: 'Confirm this matches our standard 45-day payment terms',
    page: 1,
    docId: 'd7',
    docName: 'Customer Contract — Acme Corp.pdf',
    category: 'Legal',
    highPriority: false,
  },
  {
    id: 'seed-2',
    type: 'question',
    selectedText: 'standalone selling prices',
    note: 'Can you clarify how SSP is determined for bundled offerings? Is there observable market evidence or is management using the adjusted market assessment approach?',
    page: 2,
    docId: 'd3',
    docName: 'Revenue Recognition Policy.pdf',
    category: 'Finance',
    highPriority: false,
  },
  {
    id: 'seed-3',
    type: 'question',
    selectedText: 'net operating loss carryforwards of approximately $124 million',
    note: 'What is the earliest expiration date for these NOLs? Have any been subject to prior Section 382 limitations from earlier ownership changes?',
    page: 1,
    docId: 'd10',
    docName: 'Tax Structuring Analysis — Draft.pdf',
    category: 'Tax',
    highPriority: true,
  },
  {
    id: 'seed-4',
    type: 'question',
    selectedText: 'one high-severity finding related to legacy VPN infrastructure remains open',
    note: 'When is the infrastructure modernisation to Q3 scheduled to complete? Will this be remediated prior to close or does it need to be a condition in the SPA?',
    page: 1,
    docId: 'd4',
    docName: 'IT Security Assessment Summary.docx',
    category: 'Operational Information',
    highPriority: true,
  },
  {
    id: 'seed-5',
    type: 'question',
    selectedText: 'annual attrition for the trailing twelve months is 14.2%',
    note: 'Is the 14.2% attrition rate concentrated in any particular function or seniority level? Specifically concerned about engineering and product retention given the acquisition.',
    page: 1,
    docId: 'd9',
    docName: 'HR Org Chart v3.pdf',
    category: 'Human Resources',
    highPriority: false,
    answered: true,
    answerUnread: true,
    answer: 'Attrition is spread evenly across functions with no single area of concern. Engineering attrition is slightly below the company average at 12.8%. Retention bonuses are in place for VP+ levels through 24 months post-close.',
  },
  {
    id: 'seed-6',
    type: 'question',
    selectedText: 'net revenue retention of 118%',
    note: 'Can you provide a cohort breakdown of NRR by customer vintage and segment (enterprise vs. mid-market)? We want to understand whether expansion is driven by upsell or price increases.',
    page: 1,
    docId: 'd8',
    docName: 'Market Share Analysis.pdf',
    category: 'General Information',
    highPriority: false,
    answered: true,
    answerUnread: true,
    answer: 'NRR is 124% for enterprise and 108% for mid-market. Approximately 70% of expansion is attributable to upsell of additional modules rather than price escalators. Cohort data by vintage year is available in the ARR Waterfall workbook.',
  },
];

type Scenario = 'fresh' | 'active';
type DealSize = 'small' | 'big';

// Inject Lora serif font at module load so hot-reload always picks it up
(() => {
  document.getElementById('caveat-font')?.remove();
  if (!document.getElementById('lora-font')) {
    const link = Object.assign(document.createElement('link'), {
      id: 'lora-font', rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Lora:ital,wght@1,400;1,500&display=swap',
    });
    document.head.appendChild(link);
  }
})();

const TWAIN_QUOTES = [
  { text: "The secret of getting ahead is getting started.", attr: "Mark Twain" },
  { text: "It ain't what you don't know that gets you into trouble. It's what you know for sure that just ain't so.", attr: "Mark Twain" },
  { text: "Twenty years from now you will be more disappointed by the things that you didn't do than by the ones you did do.", attr: "Mark Twain" },
  { text: "Courage is resistance to fear, mastery of fear — not absence of fear.", attr: "Mark Twain" },
  { text: "If you tell the truth, you don't have to remember anything.", attr: "Mark Twain" },
  { text: "Whenever you find yourself on the side of the majority, it is time to pause and reflect.", attr: "Mark Twain" },
  { text: "The man who does not read has no advantage over the man who cannot read.", attr: "Mark Twain" },
  { text: "Give every day the chance to become the most beautiful day of your life.", attr: "Mark Twain" },
  { text: "The best way to cheer yourself is to try to cheer someone else up.", attr: "Mark Twain" },
  { text: "Do the right thing. It will gratify some people and astonish the rest.", attr: "Mark Twain" },
  { text: "Continuous improvement is better than delayed perfection.", attr: "Mark Twain" },
  { text: "The difference between the almost right word and the right word is really a large matter.", attr: "Mark Twain" },
  { text: "A clear conscience is the sure sign of a bad memory.", attr: "Mark Twain" },
  { text: "Good decisions come from experience. Experience comes from making bad decisions.", attr: "Mark Twain" },
  { text: "Age is an issue of mind over matter. If you don't mind, it doesn't matter.", attr: "Mark Twain" },
];

// ── Top-bar search with inline dropdown ───────────────────────────────────────

function TopBarSearch({
  query,
  onChange,
  onSubmit,
  onOpenDoc,
  docs,
  searchHistory,
  onAddToHistory,
  recentDocs,
}: {
  query: string;
  onChange: (v: string) => void;
  onSubmit: (q: string) => void;
  onOpenDoc: (doc: DashDoc) => void;
  docs: DashDoc[];
  searchHistory: string[];
  onAddToHistory: (term: string) => void;
  recentDocs: DashDoc[];
}) {
  const [open, setOpen] = useState(false);
  const containerRef    = useRef<HTMLDivElement>(null);
  const inputRef        = useRef<HTMLInputElement>(null);

  const q = query.toLowerCase().trim();

  // Completions while typing
  const completions = useMemo(() => {
    if (!q) return [];
    const seen = new Set<string>();
    const out: Array<{ text: string; kind: 'doc' | 'prompt' }> = [];
    const docMatches = [...docs].filter(d => d.name.toLowerCase().includes(q));
    docMatches.sort((a, b) => (a.name.toLowerCase().startsWith(q) ? 0 : 1) - (b.name.toLowerCase().startsWith(q) ? 0 : 1));
    for (const d of docMatches) {
      if (out.length >= 4) break;
      if (!seen.has(d.name)) { seen.add(d.name); out.push({ text: d.name, kind: 'doc' }); }
    }
    for (const p of SUGGESTED_PROMPTS) {
      if (out.length >= 4) break;
      if (p.toLowerCase().includes(q) && !seen.has(p)) { seen.add(p); out.push({ text: p, kind: 'prompt' }); }
    }
    return out;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, docs]);

  const showHistory    = !q && searchHistory.length > 0;
  const showRecentDocs = !q && recentDocs.length > 0;
  const showSuggested  = !q;
  const showDropdown   = open && (showHistory || showRecentDocs || showSuggested || completions.length > 0);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectItem = (text: string) => {
    onChange(text);
    inputRef.current?.focus();
  };

  const submitQuery = (text: string) => {
    if (!text.trim()) return;
    onAddToHistory(text.trim());
    onSubmit(text.trim());
    onChange('');
    setOpen(false);
  };

  return (
    <Box ref={containerRef} sx={{ position: 'relative', flex: 1 }}>
      {/* Input field */}
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          height: 32, border: '1px solid', borderColor: open ? 'primary.dark' : 'divider',
          borderRadius: '8px', bgcolor: 'background.paper',
          transition: 'border-color 150ms',
        }}
      >
        <Box sx={{ pl: '10px', pr: '6px', display: 'flex', alignItems: 'center', flexShrink: 0, color: 'text.disabled', fontSize: 13 }}>
          <FontAwesomeIcon icon={faMagnifyingGlass} />
        </Box>
        <Box
          component="input"
          ref={inputRef}
          value={query}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Escape') { setOpen(false); onChange(''); }
            if (e.key === 'Enter' && query.trim()) submitQuery(query.trim());
          }}
          placeholder="Ask or search anything..."
          sx={{
            flex: 1, border: 'none', outline: 'none', bgcolor: 'transparent',
            fontSize: 14, color: 'text.primary', fontFamily: 'inherit',
            '&::placeholder': { color: 'text.secondary' },
          }}
        />
        {query && (
          <Box
            onClick={() => { onChange(''); inputRef.current?.focus(); }}
            sx={{ pr: 1, color: 'text.disabled', fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', '&:hover': { color: 'text.secondary' } }}
          >
            <FontAwesomeIcon icon={faXmark} />
          </Box>
        )}
      </Stack>

      {/* Dropdown — rendered via Popper (portals to body) to escape top-bar stacking context */}
      <Popper
        open={showDropdown}
        anchorEl={containerRef.current}
        placement="bottom-start"
        style={{ zIndex: 1600, width: containerRef.current?.offsetWidth ?? 360 }}
        modifiers={[{ name: 'offset', options: { offset: [0, 6] } }]}
      >
        <Paper
          elevation={8}
          onMouseDown={(e) => e.preventDefault()} // keep input focused when clicking items
          sx={{ borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}
        >
          {/* Completions while typing */}
          {completions.length > 0 && (
            <Box sx={{ py: 0.75 }}>
              {completions.map((c, i) => (
                <Stack
                  key={i}
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  onClick={() => selectItem(c.text)}
                  sx={{ px: 2, py: 0.75, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <Box sx={{ color: c.kind === 'prompt' ? BLUEFLAME_PURPLE : 'text.disabled', opacity: c.kind === 'prompt' ? 0.7 : 1, fontSize: 12, width: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                    <FontAwesomeIcon icon={c.kind === 'prompt' ? faSparkles : faMagnifyingGlass} />
                  </Box>
                  <Typography variant="body2" sx={{ flex: 1, color: 'text.primary' }}>
                    {c.text.toLowerCase().startsWith(q)
                      ? <><strong>{c.text.slice(0, query.length)}</strong>{c.text.slice(query.length)}</>
                      : c.text
                    }
                  </Typography>
                  <Box sx={{ color: 'text.disabled', fontSize: 11, flexShrink: 0, opacity: 0.4 }}>
                    <FontAwesomeIcon icon={faArrowTurnDownLeft} />
                  </Box>
                </Stack>
              ))}
            </Box>
          )}

          {/* Empty — recent searches */}
          {showHistory && (
            <Box sx={{ py: 0.75, borderBottom: showSuggested ? '1px solid' : 'none', borderColor: 'divider' }}>
              <Typography variant="overline" component="p" sx={{ px: 2, pb: 0.25, fontWeight: 700, color: 'text.disabled', display: 'block' }}>
                Recent
              </Typography>
              {searchHistory.slice(0, 5).map((term, i) => (
                <Stack
                  key={i}
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  onClick={() => submitQuery(term)}
                  sx={{ px: 2, py: 0.75, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <Box sx={{ color: 'text.disabled', fontSize: 12, width: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                    <FontAwesomeIcon icon={faClockRotateLeft} />
                  </Box>
                  <Typography variant="body2" sx={{ flex: 1, color: 'text.primary' }}>{term}</Typography>
                </Stack>
              ))}
            </Box>
          )}

          {/* Empty — recent files */}
          {showRecentDocs && (
            <Box sx={{ py: 0.75, borderBottom: showSuggested ? '1px solid' : 'none', borderColor: 'divider' }}>
              <Typography variant="overline" component="p" sx={{ px: 2, pb: 0.25, fontWeight: 700, color: 'text.disabled', display: 'block' }}>
                Recent files
              </Typography>
              {recentDocs.slice(0, 5).map((doc) => (
                <Stack
                  key={doc.id}
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  onClick={() => { onOpenDoc(doc); setOpen(false); }}
                  sx={{ px: 2, py: 0.75, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 12, width: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                    <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.name}</Typography>
                    <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>{doc.category}</Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
          )}

          {/* Empty — AI suggested prompts */}
          {showSuggested && (
            <Box sx={{ py: 0.75 }}>
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ px: 2, pb: 0.25 }}>
                <Box sx={{ fontSize: 11, color: BLUEFLAME_PURPLE }}><FontAwesomeIcon icon={faSparkles} /></Box>
                <Typography variant="overline" sx={{ fontWeight: 700, color: BLUEFLAME_PURPLE, display: 'block' }}>
                  Try asking
                </Typography>
              </Stack>
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <Stack
                  key={i}
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  onClick={() => submitQuery(prompt)}
                  sx={{ px: 2, py: 0.75, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <Box sx={{ color: BLUEFLAME_PURPLE, fontSize: 12, width: 16, display: 'flex', justifyContent: 'center', flexShrink: 0, opacity: 0.5 }}>
                    <FontAwesomeIcon icon={faSparkles} />
                  </Box>
                  <Typography variant="body2" sx={{ flex: 1, color: 'text.primary' }}>{prompt}</Typography>
                </Stack>
              ))}
            </Box>
          )}
        </Paper>
      </Popper>
    </Box>
  );
}

// ── AI Avatar animation (Datasite AI Avatar spec, all 6 states) ───────────────

const AI_ORANGE = amber[600]; // #EF601A — Halo Amber 600, AI brand color

const AI_SPARKLE_D =
  'M31.3088 17.6175C22.6688 17.5613 18.4275 13.3313 18.3713 4.68V4.48874H17.6175V4.68C17.5613 13.32 13.32 17.5613 4.68002 17.6175H4.48877V18.3712H4.68002C13.32 18.4275 17.5613 22.6687 17.6175 31.3087V31.5H18.3713V31.3087C18.4275 22.6687 22.6688 18.4275 31.3088 18.3712H31.5V17.6175H31.3088Z';

const AI_KEYFRAMES = `
  .ai-sparkle     { transform-box: fill-box; transform-origin: center; }
  .ai-hover-group { transform-box: fill-box; transform-origin: center; }

  /* State 2 — Page load breathe */
  @keyframes ai-cw {
    0%   { transform: scale(1)    rotate(0deg); }
    12%  { transform: scale(.82)  rotate(0deg); }
    32%  { transform: scale(1.12) rotate(30deg); }
    52%  { transform: scale(.96)  rotate(-12deg); }
    68%  { transform: scale(1.04) rotate(5deg); }
    82%  { transform: scale(.99)  rotate(-2deg); }
    100% { transform: scale(1)    rotate(0deg); }
  }
  @keyframes ai-wash-fade {
    0%   { opacity: 0; }
    12%  { opacity: 1; }
    80%  { opacity: 0.85; }
    100% { opacity: 0; }
  }
  /* State 3 — Sunrise (sidecar open) */
  @keyframes ai-sunrise-1 {
    0%   { stop-color: #EF601A; }
    30%  { stop-color: #F5A623; }
    65%  { stop-color: #F8C84E; }
    100% { stop-color: #EF601A; }
  }
  @keyframes ai-sunrise-2 {
    0%   { stop-color: #F38F5E; }
    30%  { stop-color: #F5B94A; }
    65%  { stop-color: #F6D06B; }
    100% { stop-color: #F38F5E; }
  }
  @keyframes ai-sparkle-grow {
    0%   { transform: scale(1); }
    30%  { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
  /* State 4 — Ember (sidecar close) */
  @keyframes ai-ember-1 {
    0%   { stop-color: #EF601A; }
    50%  { stop-color: #C44A12; }
    100% { stop-color: #EF601A; }
  }
  @keyframes ai-ember-2 {
    0%   { stop-color: #EF601A; }
    50%  { stop-color: #A03D10; }
    100% { stop-color: #EF601A; }
  }
  @keyframes ai-sparkle-shrink {
    0%   { transform: scale(1); }
    30%  { transform: scale(0.92); }
    100% { transform: scale(1); }
  }
  /* State 5 — Hover */
  @keyframes ai-hover-spin {
    0%   { transform: rotate(0deg)   scale(1); }
    25%  { transform: rotate(90deg)  scale(.8); }
    50%  { transform: rotate(180deg) scale(1); }
    75%  { transform: rotate(270deg) scale(.8); }
    100% { transform: rotate(360deg) scale(1); }
  }
  @keyframes ai-hover-rot {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes ai-hover-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes ai-su1 {
    0%, 100% { stop-color: #EF601A; }
    33%      { stop-color: #E94160; }
    66%      { stop-color: #2F3F7F; }
  }
  @keyframes ai-su2 {
    0%, 100% { stop-color: #E94160; }
    33%      { stop-color: #2F3F7F; }
    66%      { stop-color: #EF601A; }
  }
  @media (prefers-reduced-motion: reduce) {
    .ai-sparkle, .ai-hover-group {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
    }
  }
`;

const AI_XFADE = 240; // ms crossfade between states

function AiAvatarButton({
  sidecarOpen, pageLoadTrigger, onToggle,
}: {
  sidecarOpen: boolean;
  pageLoadTrigger: number;
  onToggle: () => void;
}) {
  const svgRef           = useRef<SVGSVGElement>(null);
  const prevOpen         = useRef(sidecarOpen);
  const prevPageLoadTrig = useRef(pageLoadTrigger);
  const pendingTimer     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTimer       = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHovering       = useRef(false);
  const isFirstMount     = useRef(true); // skip auto page-load on mount — only fires on explicit trigger

  const ids = useRef({
    sunrise: `ai-sr-${Math.random().toString(36).slice(2)}`,
    ember:   `ai-em-${Math.random().toString(36).slice(2)}`,
    hover:   `ai-hv-${Math.random().toString(36).slice(2)}`,
  });

  const getEls = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return null;
    return {
      svg,
      sp:  svg.querySelector('.ai-sparkle')     as SVGElement,
      sov: svg.querySelector('.ai-sunrise-ov')  as SVGElement,
      eov: svg.querySelector('.ai-ember-ov')    as SVGElement,
      hov: svg.querySelector('.ai-hover-ov')    as SVGElement,
      gg:  svg.querySelector('.ai-hover-group') as SVGElement,
      ws1: svg.querySelector('.ai-ws1')         as SVGElement,
      ws2: svg.querySelector('.ai-ws2')         as SVGElement,
      es1: svg.querySelector('.ai-es1')         as SVGElement,
      es2: svg.querySelector('.ai-es2')         as SVGElement,
      s1:  svg.querySelector('.ai-s1')          as SVGElement,
      s2:  svg.querySelector('.ai-s2')          as SVGElement,
    };
  }, []);

  const crossFade = useCallback((startNew: () => void) => {
    if (pendingTimer.current) { clearTimeout(pendingTimer.current); pendingTimer.current = null; }
    const e = getEls();
    if (!e) { startNew(); return; }

    [e.ws1, e.ws2, e.es1, e.es2, e.s1, e.s2].forEach(el => { el.style.animation = 'none'; });
    e.svg.style.animation = '';

    const spT = getComputedStyle(e.sp).transform;
    e.sp.style.animation  = 'none';
    e.sp.style.transform  = (spT && spT !== 'none') ? spT : '';
    void e.sp.getBoundingClientRect();
    e.sp.style.transition = `transform ${AI_XFADE}ms cubic-bezier(0.4,0,0.2,1)`;
    e.sp.style.transform  = 'scale(1)';

    const ggT = getComputedStyle(e.gg).transform;
    e.gg.style.animation  = 'none';
    e.gg.style.transform  = (ggT && ggT !== 'none') ? ggT : '';
    void e.gg.getBoundingClientRect();
    e.gg.style.transition = `transform ${AI_XFADE}ms ease-out`;
    e.gg.style.transform  = 'rotate(0deg)';

    [e.sov, e.eov, e.hov].forEach(el => {
      const co = parseFloat(getComputedStyle(el).opacity ?? '0');
      el.style.animation = 'none';
      if (co > 0.01) {
        el.style.opacity    = String(co);
        void el.getBoundingClientRect();
        el.style.transition = `opacity ${AI_XFADE}ms ease-out`;
        el.style.opacity    = '0';
      } else {
        el.style.opacity = '0';
      }
    });

    pendingTimer.current = setTimeout(() => {
      pendingTimer.current = null;
      const e2 = getEls();
      if (!e2) return;
      [e2.sp, e2.sov, e2.eov, e2.hov, e2.gg].forEach(el => {
        el.style.transition = '';
        el.style.animation  = '';
        el.style.transform  = '';
        el.style.opacity    = '';
      });
      startNew();
    }, AI_XFADE + 16);
  }, [getEls]);

  const playPageLoad = useCallback(() => {
    const e = getEls();
    if (!e) return;
    e.sp.style.animation = 'ai-cw 2.8s cubic-bezier(0.45,0.05,0.55,0.95) 1 forwards';
  }, [getEls]);

  const playSunrise = useCallback(() => {
    const e = getEls();
    if (!e) return;
    e.sov.style.animation = 'ai-wash-fade 3s ease-in-out 1 forwards';
    e.ws1.style.animation = 'ai-sunrise-1 3s ease-in-out 1 forwards';
    e.ws2.style.animation = 'ai-sunrise-2 3s ease-in-out 1 forwards';
    e.sp.style.animation  = 'ai-sparkle-grow 3s ease-in-out 1 forwards';
  }, [getEls]);

  const playEmber = useCallback(() => {
    const e = getEls();
    if (!e) return;
    e.eov.style.animation = 'ai-wash-fade 3s ease-in-out 1 forwards';
    e.es1.style.animation = 'ai-ember-1 3s ease-in-out 1 forwards';
    e.es2.style.animation = 'ai-ember-2 3s ease-in-out 1 forwards';
    e.sp.style.animation  = 'ai-sparkle-shrink 3s ease-in-out 1 forwards';
  }, [getEls]);

  const startHover = useCallback(() => {
    if (!isHovering.current) return;
    const e = getEls();
    if (!e) return;
    e.sp.style.animation  = 'ai-hover-spin 3.6s linear infinite';
    e.hov.style.animation = 'ai-hover-in 0.8s ease-out forwards';
    e.gg.style.animation  = 'ai-hover-rot 8s linear infinite';
    e.s1.style.animation  = 'ai-su1 10s ease-in-out infinite';
    e.s2.style.animation  = 'ai-su2 10s ease-in-out infinite';
  }, [getEls]);

  // State 2 — page load: only fires when pageLoadTrigger increments (not on mount)
  useEffect(() => {
    if (isFirstMount.current) { isFirstMount.current = false; return; }
    const t = setTimeout(() => crossFade(playPageLoad), 600);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageLoadTrigger]);

  // States 3 & 4 — sidecar open (sunrise) / close (ember)
  useEffect(() => {
    if (prevOpen.current === sidecarOpen) return;
    const replayFired = pageLoadTrigger !== prevPageLoadTrig.current;
    if (sidecarOpen) {
      crossFade(playSunrise);
    } else if (!replayFired) {
      crossFade(playEmber);
    }
    prevOpen.current         = sidecarOpen;
    prevPageLoadTrig.current = pageLoadTrigger;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sidecarOpen, pageLoadTrigger]);

  // Cleanup
  useEffect(() => () => {
    if (pendingTimer.current) clearTimeout(pendingTimer.current);
    if (hoverTimer.current)   clearTimeout(hoverTimer.current);
  }, []);

  // State 5 — hover: crossfade in, smooth exit
  const handleMouseEnter = useCallback(() => {
    if (hoverTimer.current) { clearTimeout(hoverTimer.current); hoverTimer.current = null; }
    isHovering.current = true;
    crossFade(startHover);
  }, [crossFade, startHover]);

  const handleMouseLeave = useCallback(() => {
    isHovering.current = false;
    if (pendingTimer.current) { clearTimeout(pendingTimer.current); pendingTimer.current = null; }
    if (hoverTimer.current)   { clearTimeout(hoverTimer.current);   hoverTimer.current   = null; }
    const e = getEls();
    if (!e) return;
    const spT = getComputedStyle(e.sp).transform;
    const ovO = getComputedStyle(e.hov).opacity;
    const ggT = getComputedStyle(e.gg).transform;
    [e.sp, e.hov, e.gg, e.s1, e.s2].forEach(el => { el.style.animation = 'none'; });
    e.sp.style.transform  = (spT && spT !== 'none') ? spT : '';
    e.hov.style.opacity   = ovO;
    e.gg.style.transform  = (ggT && ggT !== 'none') ? ggT : '';
    void e.sp.getBoundingClientRect();
    e.sp.style.transition  = 'transform 0.5s cubic-bezier(0.22,1,0.36,1)';
    e.sp.style.transform   = 'scale(1)';
    e.hov.style.transition = 'opacity 0.5s ease-out';
    e.hov.style.opacity    = '0';
    e.gg.style.transition  = 'transform 0.5s ease-out';
    e.gg.style.transform   = 'rotate(0deg)';
    hoverTimer.current = setTimeout(() => {
      [e.sp, e.hov, e.gg, e.s1, e.s2].forEach(el => { el.style.cssText = ''; });
      hoverTimer.current = null;
    }, 550);
  }, [getEls]);

  const { sunrise, ember, hover } = ids.current;

  return (
    <Box
      component="button"
      onClick={onToggle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={sidecarOpen ? 'Close AI assistant' : 'Open AI assistant'}
      sx={{
        width: 36, height: 36, border: 'none', background: 'transparent',
        cursor: 'pointer', padding: 0, borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        '&:focus-visible': { outline: `2px solid ${AI_ORANGE}`, outlineOffset: 2 },
      }}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 36 36"
        width={36}
        height={36}
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block' }}
      >
        <defs>
          <radialGradient id={sunrise} cx="35%" cy="35%" r="70%">
            <stop className="ai-ws1" offset="0%"   stopColor="#F38F5E" />
            <stop className="ai-ws2" offset="100%" stopColor="#F5B94A" />
          </radialGradient>
          <radialGradient id={ember} cx="35%" cy="35%" r="70%">
            <stop className="ai-es1" offset="0%"   stopColor="#EF601A" />
            <stop className="ai-es2" offset="100%" stopColor="#EF601A" />
          </radialGradient>
          <radialGradient id={hover} cx="30%" cy="30%" r="75%">
            <stop className="ai-s1" offset="0%"   stopColor="#EF601A" />
            <stop className="ai-s2" offset="100%" stopColor="#E94160" />
          </radialGradient>
        </defs>
        <circle cx="18" cy="18" r="18" fill={AI_ORANGE} />
        <circle className="ai-sunrise-ov" cx="18" cy="18" r="18" fill={`url(#${sunrise})`} opacity="0" />
        <circle className="ai-ember-ov"   cx="18" cy="18" r="18" fill={`url(#${ember})`}   opacity="0" />
        <g className="ai-hover-group">
          <circle className="ai-hover-ov" cx="18" cy="18" r="18" fill={`url(#${hover})`} opacity="0" />
        </g>
        <path className="ai-sparkle" d={AI_SPARKLE_D} fill="white" />
      </svg>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function ReviewerSidecar() {
  const [dealSize, setDealSize]           = useState<DealSize>('big');
  const [scenario, setScenario]           = useState<Scenario>('active');
  const [page, setPage]                   = useState<Page>('dashboard');
  const [openDocs, setOpenDocs]           = useState<ViewerDoc[]>([]);
  const [activeDocId, setActiveDocId]     = useState<string | null>(null);
  const [viewerWidth, setViewerWidth]     = useState(() => Math.round(window.innerWidth * 0.5));
  const [annotations, setAnnotations]     = useState<Annotation[]>(BIG_DEAL_SEED_ANNOTATIONS);
  const [pendingHighlight, setPendingHighlight] = useState<string | null>(null);
  const [pendingPage, setPendingPage]           = useState<number | null>(null);
  const [docPageMap, setDocPageMap] = useState<Record<string, number>>({});
  const dashboardSnapshot = useRef<{ openDocs: ViewerDoc[]; activeDocId: string | null; docPageMap: Record<string, number> } | null>(null);
  const qaSnapshot        = useRef<{ openDocs: ViewerDoc[]; activeDocId: string | null; docPageMap: Record<string, number> } | null>(null);
  const [readDocIds, setReadDocIds] = useState<Set<string>>(new Set(BIG_DEAL_ACTIVE_IDS));
  const [favoriteDocIds, setFavoriteDocIds]   = useState<Set<string>>(new Set<string>());
  const [searchOpen, setSearchOpen]           = useState(false);
  const [searchHistory, setSearchHistory]     = useState<string[]>([]);
  const [recentDocIds, setRecentDocIds]       = useState<string[]>([]);
  const [pendingQAId, setPendingQAId]         = useState<string | null>(null);
  const [selectedQAId, setSelectedQAId]       = useState<string | null>(null);
  const [newQAForm, setNewQAForm]             = useState<{ noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null>(null);
  const [sceneKey, setSceneKey]               = useState<SceneKey>('landing');
  const [blueflameOn, setBlueflameOn]         = useState(false);
  const [blueflameDialog, setBlueflameDialog] = useState(false);
  const [leftRailOpen, setLeftRailOpen]       = useState(true);
  const [sidecarOpen, setSidecarOpen]         = useState(true);
  const [sidecarExpanded, setSidecarExpanded] = useState(false);
  const [pageLoadTrigger, setPageLoadTrigger] = useState(0); // increments fire the AI page-load anim
  const [qaSplitPct, setQaSplitPct]           = useState(50);
  const qaSplitContainerRef = useRef<HTMLDivElement>(null);
  const qaSplitDragging = useRef(false);

  // Random Twain quotes — stable for the session, different for each empty state
  const twainQuote   = useMemo(() => TWAIN_QUOTES[Math.floor(Math.random() * TWAIN_QUOTES.length)], []);
  const qaEmptyQuote = useMemo(() => TWAIN_QUOTES[Math.floor(Math.random() * TWAIN_QUOTES.length)], []);

  const [topBarQuery, setTopBarQuery]         = useState('');
  const [pendingSidecarQuery, setPendingSidecarQuery] = useState<string | null>(null);
  const [pendingQuickSummary, setPendingQuickSummary] = useState<{ docName: string; summaryText: string; fileType: FileType } | null>(null);
  const resizeStartX = useRef(0);
  const resizeStartW = useRef(0);

  // ── Tab overflow pill ──────────────────────────────────────────────────────
  const tabStripRef = useRef<HTMLDivElement>(null);
  const [hiddenTabCount, setHiddenTabCount] = useState(0);
  const [overflowAnchor, setOverflowAnchor] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const strip = tabStripRef.current;
    if (!strip) return;
    const measure = () => {
      const available = strip.clientWidth; // pr:48px already reserves pill space
      let hidden = 0;
      (Array.from(strip.children) as HTMLElement[]).forEach(el => {
        if (el.offsetLeft + el.offsetWidth > available) hidden++;
      });
      setHiddenTabCount(hidden);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(strip);
    return () => ro.disconnect();
  }, [openDocs]);

  // Upsell Banner scene: start with sidecar closed + fire AI page-load anim for awareness
  useEffect(() => {
    if (sceneKey !== 'upsell-inline') return;
    setSidecarOpen(false);
    setSidecarExpanded(false);
    const t = setTimeout(() => setPageLoadTrigger(p => p + 1), 400);
    return () => clearTimeout(t);
  }, [sceneKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ⌘K opens the search dialog
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // When a jump-to-question is triggered (e.g. from search dialog), select that question
  useEffect(() => {
    if (!pendingQAId) return;
    setSelectedQAId(pendingQAId);
    setPendingQAId(null);
  }, [pendingQAId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Close the contextual doc viewer when a different question is selected
  useEffect(() => {
    setOpenDocs([]);
    setActiveDocId(null);
  }, [selectedQAId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Active doc set + tree for the current deal size
  const activeDocs = dealSize === 'big' ? BIG_DEAL_DOCS : SMALL_DEAL_DOCS;
  const activeTree = dealSize === 'big' ? BIG_DEAL_TREE : DASH_TREE;
  const activeDocIndexMap = useMemo(() => getDocIndexMap(activeTree), [activeTree]);

  const seedAnnotations = (size: DealSize) =>
    size === 'big' ? BIG_DEAL_SEED_ANNOTATIONS : SEED_ANNOTATIONS;

  const handleToggleFavorite = (id: string) => {
    setFavoriteDocIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const activeDoc = openDocs.find(d => d.id === activeDocId) ?? null;

  const switchDealSize = (next: DealSize) => {
    setDealSize(next);
    setScenario('active');
    setPage('dashboard');
    setOpenDocs([]);
    setActiveDocId(null);
    setPendingHighlight(null);
    setAnnotations(seedAnnotations(next));
    const activeIds = next === 'big' ? BIG_DEAL_ACTIVE_IDS : ACTIVE_READ_DOC_IDS;
    setReadDocIds(new Set(activeIds));
    setFavoriteDocIds(new Set());
  };

  const switchScenario = (next: Scenario) => {
    setScenario(next);
    setPage('dashboard');
    setOpenDocs([]);
    setActiveDocId(null);
    setPendingHighlight(null);
    setAnnotations(next === 'active' ? seedAnnotations(dealSize) : []);
    const activeIds = dealSize === 'big' ? BIG_DEAL_ACTIVE_IDS : ACTIVE_READ_DOC_IDS;
    setReadDocIds(next === 'active' ? new Set(activeIds) : new Set());
    setFavoriteDocIds(new Set());
  };

  const handleSelectDoc = (doc: ViewerDoc) => {
    setOpenDocs(prev => prev.some(d => d.id === doc.id) ? prev : [...prev, doc]);
    setActiveDocId(doc.id);
    setReadDocIds(prev => new Set([...prev, doc.id]));
    setRecentDocIds(prev => [doc.id, ...prev.filter(id => id !== doc.id)].slice(0, 8));
  };

  const handleCloseDoc = (id: string) => {
    const remaining = openDocs.filter(d => d.id !== id);
    setOpenDocs(remaining);
    if (activeDocId === id) {
      setActiveDocId(remaining.length > 0 ? remaining[remaining.length - 1].id : null);
    }
  };

  const handleOpenDoc = (docId: string, _docName: string, selectedText: string) => {
    const dashDoc = activeDocs.find(d => d.id === docId);
    if (dashDoc) {
      handleSelectDoc({ id: dashDoc.id, name: dashDoc.name, fileType: dashDoc.fileType, pages: dashDoc.pages, size: `${dashDoc.sizeMb} MB` });
      setPendingHighlight(selectedText);
    }
  };

  const handleOpenDocAtPage = (docName: string, page: number) => {
    // Try exact name match first, fall back to first available doc
    const dashDoc = activeDocs.find(d => d.name === docName) ?? activeDocs[0];
    if (dashDoc) {
      handleSelectDoc({ id: dashDoc.id, name: dashDoc.name, fileType: dashDoc.fileType, pages: dashDoc.pages, size: `${dashDoc.sizeMb} MB` });
      setPendingPage(page);
    }
  };

  const navItems = [
    { label: 'Dashboard', icon: <FontAwesomeIcon icon={faChartColumn} size="sm" />, active: page === 'dashboard', onClick: () => {
      // Save Q&A doc state so we can restore it when the user comes back
      if (page === 'qa') qaSnapshot.current = { openDocs, activeDocId, docPageMap };
      // Restore the dashboard doc state
      if (dashboardSnapshot.current) {
        setOpenDocs(dashboardSnapshot.current.openDocs);
        setActiveDocId(dashboardSnapshot.current.activeDocId);
        if (dashboardSnapshot.current.activeDocId && dashboardSnapshot.current.docPageMap[dashboardSnapshot.current.activeDocId]) {
          setPendingPage(dashboardSnapshot.current.docPageMap[dashboardSnapshot.current.activeDocId]);
        }
      }
      setPage('dashboard');
    } },
    { label: 'Q&A',       icon: <FontAwesomeIcon icon={faComment} size="sm" />, active: page === 'qa',        onClick: () => {
      // Save dashboard doc state
      dashboardSnapshot.current = { openDocs, activeDocId, docPageMap };
      // Restore Q&A doc state if the user had a doc open there before
      if (qaSnapshot.current) {
        setOpenDocs(qaSnapshot.current.openDocs);
        setActiveDocId(qaSnapshot.current.activeDocId);
        if (qaSnapshot.current.activeDocId && qaSnapshot.current.docPageMap[qaSnapshot.current.activeDocId]) {
          setPendingPage(qaSnapshot.current.docPageMap[qaSnapshot.current.activeDocId]);
        }
      } else {
        setOpenDocs([]);
      }
      setPage('qa');
    } },
  ];

  return (
    <>
    <GlobalStyles styles={AI_KEYFRAMES} />
    {sceneKey === 'landing' ? (
      <Box sx={{ height: '100vh', overflow: 'auto' }}>
        <LandingPage />
      </Box>
    ) : sceneKey === 'seller-permissioning' ? (
      <SellerTogglePage />
    ) : (
    <DatasitePrototypeShell
      navItems={navItems}
      productName="Diligence"
      user={{ name: 'Irwin Fletcher', initials: 'IF' }}
      projectName="Project Lighthouse"
      onSearch={() => setSearchOpen(true)}
      search={(
        <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%', maxWidth: 860 }}>
          <TopBarSearch
            query={topBarQuery}
            onChange={setTopBarQuery}
            onSubmit={(q) => { setPendingSidecarQuery(q); setSidecarOpen(true); setSidecarExpanded(false); }}
            onOpenDoc={(doc) => { handleSelectDoc(doc); setPage('documents'); }}
            docs={activeDocs}
            searchHistory={searchHistory}
            onAddToHistory={(term) => setSearchHistory(prev => [term, ...prev.filter(t => t !== term)].slice(0, 8))}
            recentDocs={recentDocIds.map(id => activeDocs.find(d => d.id === id)).filter(Boolean) as DashDoc[]}
          />
          {/* AI Search pill */}
          <Box
            onClick={() => {
              if (!topBarQuery.trim()) return;
              setSearchHistory(prev => [topBarQuery.trim(), ...prev.filter(t => t !== topBarQuery.trim())].slice(0, 8));
              setPendingSidecarQuery(topBarQuery.trim());
              setSidecarOpen(true);
              setSidecarExpanded(false);
              setTopBarQuery('');
            }}
            sx={{
              display: 'inline-flex', alignItems: 'center', gap: 0.75,
              px: 1.5, py: 0.625,
              border: '1.5px solid', borderColor: amber[500],
              borderRadius: 99, flexShrink: 0,
              cursor: 'pointer',
              transition: 'background-color 150ms',
              '&:hover': { bgcolor: 'rgba(255,136,24,0.08)' },
            }}
          >
            <Box component="img" src={AiAssistantSvg} sx={{ width: 15, height: 15, display: 'block', flexShrink: 0 }} />
            <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary', userSelect: 'none' }}>
              AI Search
            </Typography>
          </Box>
        </Stack>
      )}
      topBarActions={(
        <Stack direction="row" alignItems="center" spacing={1}>
          {/* AI Assistant toggle — animated avatar (Datasite AI Avatar spec) */}
          <AiAvatarButton
            sidecarOpen={sidecarOpen}
            pageLoadTrigger={pageLoadTrigger}
            onToggle={() => { setSidecarOpen(o => !o); if (sidecarOpen) setSidecarExpanded(false); }}
          />
          <DatasiteAppSwitcher />
        </Stack>
      )}
      profileMenu={(
        <Paper elevation={3} sx={{ width: 240, borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
          {/* User row */}
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Typography variant="caption" component="span" sx={{ fontWeight: 700, color: 'white' }}>IF</Typography>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Irwin Fletcher</Typography>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>Apex Capital Partners</Typography>
            </Box>
          </Stack>

          <Stack spacing={0} sx={{ px: 1.5, py: 1.25 }}>
            {/* Deal size */}
            <Box sx={{ mb: 1.25 }}>
              <Typography variant="overline" component="p" sx={{ fontWeight: 600, color: 'text.disabled', mb: 0.75 }}>
                Deal size
              </Typography>
              <Stack direction="row" alignItems="center" spacing={0.5}
                sx={{ bgcolor: 'action.hover', borderRadius: 1, p: '3px', alignSelf: 'flex-start', display: 'inline-flex' }}>
                {(['small', 'big'] as DealSize[]).map((d) => (
                  <HaloButton key={d} size="small" onClick={() => switchDealSize(d)}
                    variant={dealSize === d ? 'contained' : 'text'}
                    sx={{ fontSize: 11, whiteSpace: 'nowrap', minWidth: 0, px: 1 }}
                  >
                    {d === 'small' ? 'SmallDeal' : 'BigDeal'}
                  </HaloButton>
                ))}
              </Stack>
            </Box>

            {/* Scenario */}
            <Box sx={{ mb: 1.25 }}>
              <Typography variant="overline" component="p" sx={{ fontWeight: 600, color: 'text.disabled', mb: 0.75 }}>
                Scenario
              </Typography>
              <Stack direction="row" alignItems="center" spacing={0.5}
                sx={{ bgcolor: 'action.hover', borderRadius: 1, p: '3px', display: 'inline-flex' }}>
                {(['fresh', 'active'] as Scenario[]).map((s) => (
                  <HaloButton key={s} size="small" onClick={() => switchScenario(s)}
                    variant={scenario === s ? 'contained' : 'text'}
                    sx={{ fontSize: 11, whiteSpace: 'nowrap', minWidth: 0, px: 1 }}
                  >
                    {s === 'fresh' ? 'NewReviewer' : '58% Reviewed'}
                  </HaloButton>
                ))}
              </Stack>
            </Box>

            {/* Blueflame */}
            <Box sx={{ pt: 0.5, borderTop: '1px solid', borderColor: 'divider' }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ pt: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box component="img" src={AiAssistantSvg} sx={{ width: 16, height: 16, display: 'block', flexShrink: 0, opacity: blueflameOn ? 1 : 0.4 }} />
                  <Box>
                    <Typography variant="caption" component="p" sx={{ fontWeight: 600, color: blueflameOn ? BLUEFLAME_PURPLE : 'text.primary' }}>Blueflame</Typography>
                    <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>AI subscription</Typography>
                  </Box>
                </Stack>
                <Box
                  onClick={() => { if (!blueflameOn) setBlueflameDialog(true); else setBlueflameOn(false); }}
                  sx={{ width: 28, height: 16, borderRadius: 8, flexShrink: 0, bgcolor: blueflameOn ? BLUEFLAME_PURPLE : 'action.selected', position: 'relative', cursor: 'pointer', transition: 'background-color 200ms' }}
                >
                  <Box sx={{ position: 'absolute', top: 2, left: blueflameOn ? 12 : 2, width: 12, height: 12, borderRadius: '50%', bgcolor: 'white', transition: 'left 180ms', boxShadow: '0 1px 2px rgba(0,0,0,0.3)' }} />
                </Box>
              </Stack>
            </Box>
          </Stack>
        </Paper>
      )}
    >
      {/* Blueflame coming-soon dialog */}
      <Dialog open={blueflameDialog} onClose={() => { setBlueflameDialog(false); setBlueflameOn(false); }} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 2, overflow: 'hidden' } }}>
        <Box sx={{ background: 'linear-gradient(135deg, #1A0A3D 0%, #3B1F8C 60%, #5B2FA0 100%)', px: 3, pt: 3, pb: 2.5 }}>
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 15, color: 'rgba(255,255,255,0.9)' }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#fff' }}>Blueflame</Typography>
            <Box sx={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.55)', bgcolor: 'rgba(255,255,255,0.1)', px: 0.75, py: 0.25, borderRadius: 0.5, letterSpacing: '0.06em', ml: 'auto !important', flexShrink: 0 }}>
              COMING SOON
            </Box>
          </Stack>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Your AI-powered deal assistant — ask questions across every document, get instant summaries, and surface risks before they surface you.
          </Typography>
        </Box>
        <DialogContent sx={{ px: 3, pt: 2.5, pb: 1 }}>
          <Stack spacing={1.5}>
            {[
              { label: 'Instant document Q&A', desc: 'Ask anything across all data room documents simultaneously.' },
              { label: 'Risk flagging',         desc: 'AI highlights anomalies, missing clauses, and deal risks.' },
              { label: 'Auto-generated summaries', desc: 'One-click workstream summaries ready to drop into your report.' },
            ].map(({ label, desc }) => (
              <Stack key={label} direction="row" spacing={1.25} alignItems="flex-start">
                <Box sx={{ mt: 0.25, width: 16, height: 16, borderRadius: '50%', bgcolor: 'rgba(59,31,140,0.1)', border: '1px solid rgba(59,31,140,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 7, color: BLUEFLAME_PURPLE }} />
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
                  <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{desc}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </DialogContent>
        <Stack direction="row" justifyContent="flex-end" sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <HaloButton size="small" variant="contained" onClick={() => { setBlueflameDialog(false); setBlueflameOn(false); }}>
            Okay
          </HaloButton>
        </Stack>
      </Dialog>
      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        docs={activeDocs}
        annotations={annotations}
        onSelectDoc={(doc) => { handleSelectDoc(doc); setPage('documents'); }}
        onSelectQuestion={(ann) => { setPage('qa'); setPendingQAId(ann.id); }}
        searchHistory={searchHistory}
        onAddToHistory={(term) => setSearchHistory(prev => [term, ...prev.filter(t => t !== term)].slice(0, 8))}
      />
      <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

        {/* Left sidebar — always visible */}
        <DashboardView
          selectedDocId={activeDocId}
          onSelect={sidecarOpen && sidecarExpanded
            ? (doc) => { setOpenDocs(prev => prev.some(d => d.id === doc.id) ? prev : [...prev, doc]); setActiveDocId(doc.id); setReadDocIds(prev => new Set([...prev, doc.id])); }
            : handleSelectDoc}
          annotations={annotations}
          readDocIds={readDocIds}
          favoriteDocIds={favoriteDocIds}
          onToggleFavorite={handleToggleFavorite}
          scenario={scenario}
          docs={activeDocs}
          tree={activeTree}
          page={page}
          selectedQAId={selectedQAId}
          onSelectQAId={setSelectedQAId}
          newQAForm={newQAForm}
          setNewQAForm={setNewQAForm}
          leftRailOpen={leftRailOpen}
          onToggleLeftRail={() => setLeftRailOpen(v => !v)}
          onAskQuestion={(docId, docName) => {
            setNewQAForm({ noteText: '', category: '', highPriority: false, docId, docName });
            setPage('qa');
            setSidecarExpanded(false);
          }}
          onAskAI={(query) => { setPendingSidecarQuery(query); setSidecarOpen(true); setSidecarExpanded(false); }}
        />

        {/* Inner wrapper — sidecar's absolute overlay anchors here, left rail stays visible */}
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', position: 'relative', overflow: 'hidden' }}>

        {/* Center — doc viewer or page views; hidden when sidecar is expanded */}
        <Box sx={{ flex: 1, overflow: 'hidden', minWidth: 0, display: sidecarOpen && sidecarExpanded ? 'none' : 'flex', flexDirection: 'column' }}>
          {page === 'qa' && !selectedQAId && !newQAForm && openDocs.length === 0 ? (
            /* ── Q&A empty state: full-height centered quote ── */
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', px: 6, gap: 3 }}>
              <Box sx={{ maxWidth: 480, textAlign: 'center' }}>
                <Typography variant="h5" sx={{ fontFamily: "'Lora', serif", fontWeight: 400, fontStyle: 'italic', color: 'text.primary', mb: 1.25 }}>
                  "{qaEmptyQuote.text}"
                </Typography>
                <Typography variant="subtitle1" sx={{ fontFamily: "'Lora', serif", fontStyle: 'italic', color: 'text.secondary' }}>
                  — {qaEmptyQuote.attr}
                </Typography>
              </Box>
              <HaloButton
                size="small"
                variant="outlined"
                startIcon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 10 }} />}
                onClick={() => setNewQAForm({ noteText: '', category: '', highPriority: false, docId: '', docName: '' })}
              >
                New question
              </HaloButton>
            </Box>
          ) : page === 'qa' ? (
            /* ── Q&A: single scroll when no doc; 50/50 draggable split when doc is open ── */
            <Box ref={qaSplitContainerRef} sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', bgcolor: 'background.defaultAlt' }}>
              {/* Q&A thread */}
              <Box sx={{ height: openDocs.length > 0 && activeDoc ? `${qaSplitPct}%` : '100%', overflow: 'auto', flexShrink: 0 }}>
                <QAView
                  annotations={annotations}
                  setAnnotations={setAnnotations}
                  onOpenDoc={handleOpenDoc}
                  selectedId={selectedQAId}
                  onSelectId={setSelectedQAId}
                  newForm={newQAForm}
                  setNewForm={setNewQAForm}
                  docs={activeDocs}
                  docIndexMap={activeDocIndexMap}
                />
              </Box>

              {/* Draggable divider + doc viewer — only when a doc is open */}
              {openDocs.length > 0 && activeDoc && (<>
                {/* Drag handle */}
                <Box
                  onMouseDown={(e) => {
                    e.preventDefault();
                    qaSplitDragging.current = true;
                    const container = qaSplitContainerRef.current;
                    if (!container) return;
                    const onMove = (ev: MouseEvent) => {
                      if (!qaSplitDragging.current) return;
                      const rect = container.getBoundingClientRect();
                      const pct = Math.min(80, Math.max(20, ((ev.clientY - rect.top) / rect.height) * 100));
                      setQaSplitPct(pct);
                    };
                    const onUp = () => {
                      qaSplitDragging.current = false;
                      window.removeEventListener('mousemove', onMove);
                      window.removeEventListener('mouseup', onUp);
                    };
                    window.addEventListener('mousemove', onMove);
                    window.addEventListener('mouseup', onUp);
                  }}
                  sx={{
                    flexShrink: 0, height: 5, cursor: 'row-resize',
                    bgcolor: 'divider',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    '&:hover, &:active': { bgcolor: 'primary.main' },
                    transition: 'background-color 120ms',
                    '&::after': { content: '""', display: 'block', width: 32, height: 2, borderRadius: 1, bgcolor: 'inherit', opacity: 0.5 },
                  }}
                />

                {/* Doc viewer panel */}
                <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <Stack direction="row" alignItems="center" spacing={0.75}
                    sx={{ px: 1.5, flexShrink: 0, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default', pt: '6px', pb: 0.875 }}>
                    <Box sx={{ color: FILE_COLOR_MAP[activeDoc.fileType], fontSize: 12, display: 'flex', flexShrink: 0 }}>
                      <FontAwesomeIcon icon={FILE_ICON_MAP[activeDoc.fileType]} />
                    </Box>
                    <Typography variant="caption" component="p" sx={{ fontWeight: 600, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {activeDoc.name}
                    </Typography>
                    <Box onClick={() => { setOpenDocs([]); setActiveDocId(null); }}
                      sx={{ flexShrink: 0, fontSize: 10, color: 'text.disabled', display: 'flex', cursor: 'pointer', borderRadius: '50%', p: '2px', '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>
                      <FontAwesomeIcon icon={faXmark} />
                    </Box>
                  </Stack>
                  <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <DocumentViewer
                      key={activeDocId ?? ''}
                      doc={activeDoc}
                      onClose={() => { setOpenDocs([]); setActiveDocId(null); }}
                      annotations={annotations}
                      setAnnotations={setAnnotations}
                      pendingHighlight={pendingHighlight}
                      onHighlightDone={() => setPendingHighlight(null)}
                      pendingPage={pendingPage}
                      onPageDone={() => setPendingPage(null)}
                      onPageChange={(p) => setDocPageMap(prev => ({ ...prev, [activeDoc.id]: p }))}
                      onQuickSummary={(docName, summaryText, fileType) => {
                        setPendingQuickSummary({ docName, summaryText, fileType });
                        setSidecarOpen(true);
                      }}
                      onNavigateToQuestion={(questionId) => {
                        setOpenDocs([]);
                        setActiveDocId(null);
                        setPage('qa');
                        setSelectedQAId(questionId);
                      }}
                      hideAskQuestion
                    />
                  </Box>
                </Box>
              </>)}
            </Box>
          ) : openDocs.length > 0 && activeDoc ? (
            /* ── Doc viewer (full center) ── */
            <>
              {/* Tab bar — outer clips, pill is absolute inside it */}
              <Box sx={{ flexShrink: 0, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default', position: 'relative', overflow: 'hidden', display: 'flex' }}>
                {/* Tab strip — ref here so children are individual tabs; pr reserves pill space */}
                <Stack ref={tabStripRef} direction="row" sx={{ overflow: 'hidden', flexShrink: 0, width: hiddenTabCount > 0 ? 'calc(100% - 48px)' : '100%' }}>
                  {openDocs.map(d => {
                    const isActive = d.id === activeDocId;
                    return (
                      <Stack key={d.id} direction="row" alignItems="center" spacing={0.75}
                        onClick={() => setActiveDocId(d.id)}
                        sx={{ px: 1.25, minHeight: 43, maxWidth: 180, flexShrink: 0, borderRight: '1px solid', borderColor: 'divider', cursor: 'pointer', bgcolor: isActive ? 'background.paper' : 'transparent', borderTop: '2px solid', borderTopColor: isActive ? 'primary.main' : 'transparent', '&:hover': { bgcolor: isActive ? 'background.paper' : 'action.hover' } }}
                      >
                        <Box sx={{ color: FILE_COLOR_MAP[d.fileType], fontSize: 12, flexShrink: 0, display: 'flex' }}>
                          <FontAwesomeIcon icon={FILE_ICON_MAP[d.fileType]} />
                        </Box>
                        <Typography variant="caption" component="p" sx={{ fontWeight: isActive ? 600 : 400, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {d.name}
                        </Typography>
                        <Box onClick={e => { e.stopPropagation(); handleCloseDoc(d.id); }}
                          sx={{ flexShrink: 0, fontSize: 10, color: 'text.disabled', display: 'flex', cursor: 'pointer', borderRadius: '50%', p: '2px', '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>
                          <FontAwesomeIcon icon={faXmark} />
                        </Box>
                      </Stack>
                    );
                  })}
                </Stack>

                {/* Overflow pill — absolutely pinned to right so it always covers the clipped tabs */}
                {hiddenTabCount > 0 && (
                  <>
                    <Stack
                      data-overflow-pill="1"
                      direction="row" alignItems="center" spacing={0.5}
                      onClick={e => setOverflowAnchor(e.currentTarget)}
                      sx={{
                        position: 'absolute', right: 0, top: 0, bottom: 0, zIndex: 1,
                        px: 1.25, flexShrink: 0,
                        borderLeft: '1px solid', borderColor: 'divider',
                        bgcolor: 'background.default',
                        cursor: 'pointer',
                        '&:hover': { bgcolor: 'action.hover' },
                      }}
                    >
                      <Typography variant="caption" component="span" sx={{ fontWeight: 600, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                        +{hiddenTabCount}
                      </Typography>
                      <Box sx={{ fontSize: 9, color: 'text.disabled', display: 'flex' }}>
                        <FontAwesomeIcon icon={faChevronDown} />
                      </Box>
                    </Stack>

                    <Popover
                      open={Boolean(overflowAnchor)}
                      anchorEl={overflowAnchor}
                      onClose={() => setOverflowAnchor(null)}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                      slotProps={{ paper: { sx: { mt: 0.5, minWidth: 240, maxWidth: 320 } } }}
                    >
                      {openDocs.slice(openDocs.length - hiddenTabCount).map(d => (
                        <Stack key={d.id} direction="row" alignItems="center" spacing={1}
                          onClick={() => { setActiveDocId(d.id); setOverflowAnchor(null); }}
                          sx={{ px: 1.5, py: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                        >
                          <Box sx={{ color: FILE_COLOR_MAP[d.fileType], fontSize: 12, flexShrink: 0, display: 'flex' }}>
                            <FontAwesomeIcon icon={FILE_ICON_MAP[d.fileType]} />
                          </Box>
                          <Typography variant="caption" component="p" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: d.id === activeDocId ? 600 : 400 }}>
                            {d.name}
                          </Typography>
                          <Box onClick={e => { e.stopPropagation(); handleCloseDoc(d.id); setOverflowAnchor(null); }}
                            sx={{ flexShrink: 0, fontSize: 11, color: 'text.disabled', display: 'flex', cursor: 'pointer', borderRadius: '50%', p: '2px', '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>
                            <FontAwesomeIcon icon={faXmark} />
                          </Box>
                        </Stack>
                      ))}
                    </Popover>
                  </>
                )}
              </Box>
              <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <DocumentViewer
                  key={activeDocId ?? ''}
                  doc={activeDoc}
                  onClose={() => handleCloseDoc(activeDoc.id)}
                  annotations={annotations}
                  setAnnotations={setAnnotations}
                  pendingHighlight={pendingHighlight}
                  onHighlightDone={() => setPendingHighlight(null)}
                  pendingPage={pendingPage}
                  onPageDone={() => setPendingPage(null)}
                  onPageChange={(p) => setDocPageMap(prev => ({ ...prev, [activeDoc.id]: p }))}
                  onQuickSummary={(docName, summaryText, fileType) => {
                    setPendingQuickSummary({ docName, summaryText, fileType });
                    setSidecarOpen(true);
                  }}
                  onNavigateToQuestion={(questionId) => {
                    setOpenDocs([]);
                    setActiveDocId(null);
                    setPage('qa');
                    setSelectedQAId(questionId);
                  }}
                />
              </Box>
            </>
          ) : page === 'documents' ? (
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              <DocumentsView selectedDocId={activeDocId} onSelect={handleSelectDoc} />
            </Box>
          ) : (
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', px: 6, gap: 4 }}>
              {/* Handwritten quote */}
              <Box sx={{ maxWidth: 560, textAlign: 'center' }}>
                <Typography variant="h5" sx={{
                  fontFamily: "'Lora', serif",
                  fontWeight: 400,
                  fontStyle: 'italic',
                  color: 'text.primary',
                  mb: 1.5,
                }}>
                  "{twainQuote.text}"
                </Typography>
                <Typography variant="subtitle1" sx={{
                  fontFamily: "'Lora', serif",
                  fontStyle: 'italic',
                  color: 'text.secondary',
                }}>
                  — {twainQuote.attr}
                </Typography>
              </Box>

              {/* CTAs */}
              <Stack direction="row" spacing={1.5} flexWrap="wrap" justifyContent="center">
                <HaloButton
                  variant="outlined"
                  size="small"
                  startIcon={<FontAwesomeIcon icon={faComment} style={{ fontSize: 11 }} />}
                  onClick={() => { setPage('qa'); setOpenDocs([]); }}
                >
                  Review Q&amp;A
                </HaloButton>
              </Stack>
            </Box>
          )}
        </Box>

        <Sidecar
          open={sidecarOpen}
          onToggle={() => { setSidecarOpen(o => !o); if (sidecarOpen) setSidecarExpanded(false); }}
          expanded={sidecarExpanded}
          onToggleExpand={() => setSidecarExpanded(v => !v)}
          currentDoc={activeDoc}
          currentPage={page}
          scenario={scenario}
          docs={activeDocs}
          openDocs={openDocs}
          onOpenDocAtPage={handleOpenDocAtPage}
          pendingQuery={pendingSidecarQuery}
          onQueryConsumed={() => setPendingSidecarQuery(null)}
          pendingQuickSummary={pendingQuickSummary}
          onQuickSummaryConsumed={() => setPendingQuickSummary(null)}
          sceneKey={sceneKey}
          onSceneChange={setSceneKey}
        />
        </Box>{/* end inner wrapper */}
      </Box>

    </DatasitePrototypeShell>
    )}
    {/* Upsell modal overlays the full dashboard */}
    {sceneKey === 'upsell-modal' && (
      <UpsellModal
        onClose={() => setSceneKey('upsell-inline')}
        onConfirm={() => setSceneKey('bulk-qa')}
      />
    )}
    {/* Persistent prototype state toggle — fixed bottom-center */}
    <SceneToggle sceneKey={sceneKey} onChange={setSceneKey} />
    </>
  );
}
