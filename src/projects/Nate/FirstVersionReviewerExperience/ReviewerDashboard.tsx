import {
  faAngleLeft,
  faAngleRight,
  faArrowDownToLine,
  faArrowRight,
  faArrowUpRightFromSquare,
  faBarsStaggered,

  faChevronDown,
  faCircleCheck,
  faCircleDot,
  faCircleQuestion,
  faClockRotateLeft,
  faComments,
  faFile,
  faFileExcel,
  // faFileLines, // reserved for Documents nav tab

  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFileZipper,
  faFolder,
  faFolderOpen,
  faGripHorizontal,
  faList,
  faMagnifyingGlass,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faNoteSticky,
  faPen,
  faCheck,
  faImage,
  faSitemap,
  faSliders,
  faSortAmountDown,
  faSparkles,
  faTrash,
  faXmark,
  faChartBar,
  faLightbulb,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Badge,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardActionArea,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  LinearProgress,
  Link,
  MenuItem,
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
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { DatasiteAiButton, DatasiteAppSwitcher, DatasitePageHeader, DatasitePrototypeShell } from '~/shared';

// ── Types ─────────────────────────────────────────────────────────────────────

type FileType = 'excel' | 'pdf' | 'powerpoint' | 'word' | 'zip' | 'other';
type ViewMode  = 'list' | 'grid' | 'tree';
type Page      = 'dashboard' | 'documents' | 'qa' | 'report';

interface ViewerDoc {
  id: string;
  name: string;
  fileType: FileType;
  pages: number;
  size: string;
}

interface Annotation {
  id: string;
  type: 'comment' | 'question';
  selectedText: string;
  note: string;
  page: number;
  docId: string;
  docName: string;
  // question-only fields
  category?: string;
  highPriority?: boolean;
  answered?: boolean;
  imageUrl?: string;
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
  { id: 'd13', name: 'Signing Checklist & Closing Deliverables.pdf',  category: 'Closing Documents',     subCategory: 'Purchase Agreement',                      fileType: 'pdf',        addedAt: 'Apr 16',      isNew: false, pages: 4,  sizeMb: 0.6  },
  { id: 'd14', name: 'Document Request Log — Tracker.xlsx',           category: 'Other',                 subCategory: 'None of the above',                       fileType: 'excel',      addedAt: 'Apr 14',      isNew: false, pages: 2,  sizeMb: 0.3  },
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
];

const categoryMeta: Record<string, { color: string; count: number }> = {
  'Accounting':                            { color: '#0D7377', count: 0 },
  'Closing Documents':                     { color: '#6B3FA0', count: 0 },
  'Environmental, Social, and Governance': { color: '#2E7D32', count: 0 },
  'Finance':                               { color: '#286648', count: 0 },
  'General Information':                   { color: '#5C6AA6', count: 0 },
  'Human Resources':                       { color: '#2F3F7F', count: 0 },
  'Legal':                                 { color: '#5E3E79', count: 0 },
  'Marketing and Sales':                   { color: '#ED6F1B', count: 0 },
  'Operational Information':               { color: '#1565C0', count: 0 },
  'Property and Other Assets':             { color: '#795548', count: 0 },
  'Tax':                                   { color: '#B34814', count: 0 },
  'Other':                                 { color: '#6A6A69', count: 0 },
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
  ]},
  { kind:'folder', id:'f-04', index:'4', label:'Human Resources', category:'Human Resources', children:[
    { kind:'folder', id:'f-04-01', index:'4.1', label:'Org Charts', children:[
      { kind:'doc', docId:'d9', index:'4.1.1' },
    ]},
    { kind:'folder', id:'f-04-02', index:'4.2', label:'Employment', children:[
      { kind:'doc', docId:'d5', index:'4.2.1' },
    ]},
  ]},
  { kind:'folder', id:'f-05', index:'5', label:'Technology', category:'Operational Information', children:[
    { kind:'folder', id:'f-05-01', index:'5.1', label:'Security', children:[
      { kind:'doc', docId:'d4', index:'5.1.1' },
    ]},
    { kind:'folder', id:'f-05-02', index:'5.2', label:'Infrastructure', children:[
      { kind:'doc', docId:'d12', index:'5.2.1' },
    ]},
  ]},
  { kind:'folder', id:'f-06', index:'6', label:'Tax', category:'Tax', children:[
    { kind:'doc', docId:'d10', index:'6.1' },
  ]},
  { kind:'folder', id:'f-07', index:'7', label:'Other', category:'Other', children:[
    { kind:'folder', id:'f-07-01', index:'7.1', label:'None of the above', children:[
      { kind:'doc', docId:'d13', index:'7.1.1' },
      { kind:'doc', docId:'d14', index:'7.1.2' },
    ]},
  ]},
];

// Docs that are pre-read in the "active" (58% reviewed) scenario
// Pre-seeded state for the "58% reviewed" scenario
// d6–d12 are the 7 older docs; 7/12 = 58% — matches the scenario label
const ACTIVE_READ_DOC_IDS      = new Set(['d6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12']);
const ACTIVE_COMPLETED_DOC_IDS = new Set(['d6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12']);

const FILE_ICON_MAP: Record<FileType, typeof faFileExcel> = {
  excel: faFileExcel, pdf: faFilePdf, powerpoint: faFilePowerpoint,
  word: faFileWord, zip: faFileZipper, other: faFile,
};
const FILE_COLOR_MAP: Record<FileType, string> = {
  excel: '#286648', pdf: '#E94160', powerpoint: '#B34814',
  word: '#2F3F7F', zip: '#6A6A69', other: '#6A6A69',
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
  pdf: '#E94160', excel: '#286648', word: '#2F3F7F',
  powerpoint: '#B34814', zip: '#6A6A69', other: '#6A6A69',
};

const DAYS_REMAINING = 26;

// ── Diligence progress ────────────────────────────────────────────────────────

type DiligenceSection = { label: string; total: number; reviewed: number };

// Derives live section counts from whichever docs are currently marked complete.
// Called each render so the gamification card always reflects actual state.
function buildSections(completedDocIds: Set<string>, docs: DashDoc[]): DiligenceSection[] {
  return Object.keys(categoryMeta).map(label => {
    const catDocs = docs.filter(d => d.category === label);
    return { label, total: catDocs.length, reviewed: catDocs.filter(d => completedDocIds.has(d.id)).length };
  });
}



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
          backgroundColor: '#FFE082',
          borderRadius: '3px',
          padding: '1px 3px',
          outline: '2px solid #FFB300',
          outlineOffset: '1px',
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
        <Box sx={{ mb: 2.5, pb: 1.5, borderBottom: '2px solid #e0e0e0' }}>
          <Typography sx={{ fontWeight: 700, fontSize: 13, lineHeight: 1.3, mb: 0.5 }}>
            {docName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ').trim()}
          </Typography>
          <Typography sx={{ fontSize: 10, color: '#999' }}>
            Project Lighthouse · Confidential Due Diligence Material
          </Typography>
        </Box>
      )}
      <Stack spacing={2}>
        {paragraphs.map((para, i) => (
          <Typography key={i} sx={{ fontSize: 11.5, lineHeight: 1.7, color: '#222', textAlign: 'justify' }}>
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
        <Typography sx={{ fontWeight: 700, fontSize: 13, mb: 2 }}>{title}</Typography>
        <Box sx={{ border: '1px solid #e0e0e0', borderRadius: 0.5, overflow: 'hidden' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '140px repeat(3, 1fr)' }}>
            <Box sx={{ p: 0.75, bgcolor: '#f5f5f5', borderRight: '1px solid #e0e0e0', borderBottom: '1px solid #e0e0e0' }} />
            {cols.map(c => (
              <Box key={c} sx={{ p: 0.75, bgcolor: '#f5f5f5', borderRight: '1px solid #e0e0e0', borderBottom: '1px solid #e0e0e0', textAlign: 'right' }}>
                <Typography sx={{ fontSize: 10, fontWeight: 600, color: '#555' }}>{c}</Typography>
              </Box>
            ))}
            {rows.map((row, i) => (
              <>
                <Box key={`${row}-label`} sx={{ p: 0.75, borderRight: '1px solid #e0e0e0', borderBottom: '1px solid #e0e0e0', bgcolor: i % 2 ? '#fafafa' : 'white' }}>
                  <Typography sx={{ fontSize: 10 }}>{row}</Typography>
                </Box>
                {vals[i].map((v, j) => (
                  <Box key={`${row}-${j}`} sx={{ p: 0.75, borderRight: '1px solid #e0e0e0', borderBottom: '1px solid #e0e0e0', bgcolor: i % 2 ? '#fafafa' : 'white', textAlign: 'right' }}>
                    <Typography sx={{ fontSize: 10, color: '#333' }}>{v}</Typography>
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
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: 'white', lineHeight: 1.3, mb: 0.75 }}>{title}</Typography>
          <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,0.65)' }}>Project Lighthouse · Confidential</Typography>
        </Box>
        <Stack spacing={1.5}>
          {['Overview & objectives', 'Financial performance', 'Market position', 'Strategic initiatives'].map((point, i) => (
            <Stack key={i} direction="row" spacing={1.25} alignItems="flex-start">
              <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: '#1a237e', mt: 0.8, flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: 11, fontWeight: 600, mb: 0.5 }}>{point}</Typography>
                <Box sx={{ height: 7, bgcolor: '#f0f0f0', borderRadius: 0.5, width: `${lineWidths[(i * 3) % lineWidths.length]}%` }} />
              </Box>
            </Stack>
          ))}
        </Stack>
        <Typography sx={{ fontSize: 9, color: '#aaa', mt: 3 }}>Slide {page} of {doc.pages}</Typography>
      </Box>
    );
  }

  // PDF, Word, and other — use rich text
  return <RichTextPage docName={doc.name} pageNum={page} highlightText={highlightText} />;
}

function DocumentViewer({ doc, onClose, width, annotations, setAnnotations, pendingHighlight, onHighlightDone }: {
  doc: ViewerDoc;
  onClose: () => void;
  width: number;
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  pendingHighlight?: string | null;
  onHighlightDone?: () => void;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100); // 100 = fit-to-width; +/– adjusts relative to fit
  const [canvasWidth, setCanvasWidth] = useState(520);
  const [showAnnotations, setShowAnnotations] = useState(false);
  const [activeHighlight, setActiveHighlight] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);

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
  };
  const [bottomPanelHeight, setBottomPanelHeight] = useState<number | null>(null);
  const bottomPanelRef = useRef<HTMLDivElement | null>(null);
  const bottomResizeStartY = useRef(0);
  const bottomResizeStartH = useRef(0);

  // Selection popover state
  const [selectionPopover, setSelectionPopover] = useState<{
    selectedText: string;
    rect: DOMRect;
    mode: 'toolbar' | 'comment' | 'question';
    noteText: string;
    category: string;
    highPriority: boolean;
    imageUrl?: string;
  } | null>(null);

  // Image attachment refs — one for creation, one for editing
  const createImageRef = useRef<HTMLInputElement>(null);
  const editImageRef   = useRef<HTMLInputElement>(null);
  const [editingImageUrl, setEditingImageUrl] = useState<string | undefined>(undefined);

  const readImageFile = (file: File, onResult: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = e => { const url = e.target?.result as string; if (url) onResult(url); };
    reader.readAsDataURL(file);
  };

  // Only show annotations for the current document in the panel
  const docAnnotations = annotations.filter(a => a.docId === doc.id);

  const totalPages = doc.pages || 1;
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const popoverRef = useRef<HTMLDivElement | null>(null);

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

  // Dismiss popover on outside click
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setSelectionPopover(null);
        window.getSelection()?.removeAllRanges();
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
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

  // Text selection handler
  const handleMouseUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
    const text = sel.toString().trim();
    if (!text) return;
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;
    setSelectionPopover({ selectedText: text, rect, mode: 'toolbar', noteText: '', category: '', highPriority: false });
  };

  const scrollToPage = (page: number) => {
    pageRefs.current[page - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveAnnotation = (type: 'comment' | 'question') => {
    if (!selectionPopover) return;
    const newAnnotation: Annotation = {
      id: `ann-${Date.now()}`,
      type,
      selectedText: selectionPopover.selectedText,
      note: selectionPopover.noteText,
      page: currentPage,
      docId: doc.id,
      docName: doc.name,
      imageUrl: selectionPopover.imageUrl,
      ...(type === 'question' && {
        category: selectionPopover.category || 'General',
        highPriority: selectionPopover.highPriority,
      }),
    };
    setAnnotations(prev => [...prev, newAnnotation]);
    setSelectionPopover(null);
    window.getSelection()?.removeAllRanges();
  };

  const handleDeleteAnnotation = (id: string) => {
    setAnnotations(prev => prev.filter(a => a.id !== id));
  };

  const [editingId, setEditingId]     = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // General (no-selection) annotation form
  const generalImageRef = useRef<HTMLInputElement>(null);
  const [generalForm, setGeneralForm] = useState<{
    mode: 'comment' | 'question';
    noteText: string;
    category: string;
    highPriority: boolean;
    imageUrl?: string;
    selectedText?: string;
  } | null>(null);

  const openGeneralForm = (mode: 'comment' | 'question', selectedText?: string) =>
    setGeneralForm({ mode, noteText: '', category: '', highPriority: false, selectedText });

  const handleSaveGeneral = () => {
    if (!generalForm || !generalForm.noteText.trim()) return;
    const newAnnotation: Annotation = {
      id: `ann-${Date.now()}`,
      type: generalForm.mode,
      selectedText: generalForm.selectedText ?? '',
      note: generalForm.noteText,
      page: currentPage,
      docId: doc.id,
      docName: doc.name,
      imageUrl: generalForm.imageUrl,
      ...(generalForm.mode === 'question' && {
        category: generalForm.category || 'General',
        highPriority: generalForm.highPriority,
      }),
    };
    setAnnotations(prev => [...prev, newAnnotation]);
    setGeneralForm(null);
  };

  const startEdit = (ann: Annotation) => { setEditingId(ann.id); setEditingText(ann.note); setEditingImageUrl(ann.imageUrl); };
  const saveEdit  = () => {
    if (!editingId) return;
    setAnnotations(prev => prev.map(a => a.id === editingId ? { ...a, note: editingText, imageUrl: editingImageUrl } : a));
    setEditingId(null);
  };
  const cancelEdit = () => setEditingId(null);

  const markAnswered = (id: string) => {
    setAnnotations(prev => prev.map(a => a.id === id ? { ...a, answered: true } : a));
  };

  // Compute popover position
  const popoverX = selectionPopover
    ? selectionPopover.rect.left + selectionPopover.rect.width / 2
    : 0;
  const popoverY = selectionPopover
    ? selectionPopover.rect.top - 8
    : 0;

  return (
    <Box sx={{
      width,
      flexShrink: 0,
      borderColor: 'divider',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      bgcolor: 'background.paper',
    }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ pl: 1, pr: 1.5, py: 1, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Tooltip title="Close preview">
          <IconButton size="small" onClick={onClose}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 13 }} />
          </IconButton>
        </Tooltip>
        <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 14, flexShrink: 0 }}>
          <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
        </Box>
        <Typography variant="caption" sx={{ flex: 1, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
          {doc.name}
        </Typography>
        <Button
          size="small"
          startIcon={<FontAwesomeIcon icon={faSparkles} style={{ fontSize: 9 }} />}
          onClick={handleQuickSummary}
          sx={{ fontSize: 11, flexShrink: 0, py: 0.25, px: 1, color: showSummary ? 'primary.main' : 'text.secondary', bgcolor: showSummary ? 'primary.50' : 'transparent', '&:hover': { bgcolor: 'primary.50', color: 'primary.main' } }}
        >
          Quick summary
        </Button>
      </Stack>

      {/* Quick summary banner */}
      <Collapse in={showSummary} sx={{ flexShrink: 0 }}>
        <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'primary.light', bgcolor: 'primary.50', display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
          <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 11, color: '#3B1F8C', marginTop: 2, flexShrink: 0 }} />
          {summaryLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={11} sx={{ color: 'primary.main' }} />
              <Typography sx={{ fontSize: 12, color: 'text.secondary', fontStyle: 'italic' }}>Summarizing…</Typography>
            </Box>
          ) : (
            <Typography sx={{ fontSize: 12, color: 'text.primary', lineHeight: 1.6, flex: 1 }}>
              {DOC_SUMMARIES[doc.name] ?? 'This document covers key deal-related information. Open it for the full context.'}
            </Typography>
          )}
          <IconButton size="small" onClick={() => setShowSummary(false)} sx={{ p: '2px', color: 'text.disabled', flexShrink: 0, mt: '-2px' }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
          </IconButton>
        </Box>
      </Collapse>

      {/* Toolbar */}
      <Stack direction="row" alignItems="center" spacing={0.25} sx={{ px: 0.75, py: 0.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Tooltip title="Search in document">
          <IconButton size="small">
            <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 12 }} />
          </IconButton>
        </Tooltip>

        <Box sx={{ flex: 1 }} />

        <Button
          size="small"
          variant="outlined"
          endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 9 }} />}
          sx={{ fontSize: 10, py: 0.25, px: 0.75, minWidth: 0 }}
        >
          Translation
        </Button>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Tooltip title="Previous page">
          <span>
            <IconButton size="small" disabled={currentPage <= 1} onClick={() => scrollToPage(currentPage - 1)}>
              <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 12 }} />
            </IconButton>
          </span>
        </Tooltip>
        <Typography variant="caption" sx={{ minWidth: 52, textAlign: 'center', color: 'text.secondary', fontSize: 11 }}>
          {currentPage} / {totalPages}
        </Typography>
        <Tooltip title="Next page">
          <span>
            <IconButton size="small" disabled={currentPage >= totalPages} onClick={() => scrollToPage(currentPage + 1)}>
              <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 12 }} />
            </IconButton>
          </span>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Tooltip title="Zoom out">
          <IconButton size="small" onClick={() => setZoom(z => Math.max(25, z - 10))}>
            <FontAwesomeIcon icon={faMagnifyingGlassMinus} style={{ fontSize: 12 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Reset to fit width" placement="top">
          <Typography
            variant="caption"
            onClick={() => setZoom(100)}
            sx={{ minWidth: 34, textAlign: 'center', color: 'text.secondary', fontSize: 11, cursor: 'pointer', userSelect: 'none', '&:hover': { color: 'text.primary' } }}
          >
            {zoom}%
          </Typography>
        </Tooltip>
        <Tooltip title="Zoom in">
          <IconButton size="small" onClick={() => setZoom(z => Math.min(200, z + 10))}>
            <FontAwesomeIcon icon={faMagnifyingGlassPlus} style={{ fontSize: 12 }} />
          </IconButton>
        </Tooltip>

      </Stack>

      {/* Scrollable canvas — all pages stacked */}
      <Box
        ref={canvasRef}
        onMouseUp={handleMouseUp}
        sx={{ flex: 1, overflow: 'auto', bgcolor: '#DEDEDE', py: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}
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
                  boxShadow: '0 2px 12px rgba(0,0,0,0.18)',
                  borderRadius: 0.5,
                  p: 4,
                  overflow: 'hidden',
                }}
              >
                {/* Watermark */}
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', overflow: 'hidden' }}>
                  <Box sx={{ transform: 'rotate(-30deg)', opacity: 0.055, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: 46, fontWeight: 900, color: '#000', letterSpacing: '0.04em', lineHeight: 1.1 }}>CONFIDENTIAL</Typography>
                    <Typography sx={{ fontSize: 34, fontWeight: 700, color: '#000', letterSpacing: '0.08em' }}>Datasite</Typography>
                  </Box>
                </Box>

                <DocPreviewContent doc={doc} page={i + 1} highlightText={activeHighlight} />

                <Typography sx={{ position: 'absolute', bottom: 10, right: 14, fontSize: 9, color: '#bbb' }}>
                  Page {i + 1} · For authorized recipients only
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Vertical resize handle */}
      <Box
        onPointerDown={(e) => {
          bottomResizeStartY.current = e.clientY;
          bottomResizeStartH.current = bottomPanelRef.current?.offsetHeight ?? 120;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          e.preventDefault();
        }}
        onPointerMove={(e) => {
          if (!(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) return;
          const delta = bottomResizeStartY.current - e.clientY;
          setBottomPanelHeight(Math.max(48, Math.min(600, bottomResizeStartH.current + delta)));
        }}
        onPointerUp={(e) => { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); }}
        sx={{
          height: 5, flexShrink: 0, cursor: 'row-resize',
          bgcolor: 'divider',
          transition: 'background-color 150ms',
          '&:hover': { bgcolor: 'primary.main' },
          userSelect: 'none', touchAction: 'none',
        }}
      />

      {/* Bottom panel — height user-resizable */}
      <Box
        ref={bottomPanelRef}
        sx={{
          flexShrink: 0,
          display: 'flex', flexDirection: 'column',
          ...(bottomPanelHeight !== null && { height: bottomPanelHeight, overflow: 'hidden' }),
        }}
      >

      {/* Action bar + toggle — always visible, right below the document canvas */}
      <Box sx={{ flexShrink: 0, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', px: 1.5, py: 0.625, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<FontAwesomeIcon icon={faNoteSticky} style={{ fontSize: 10 }} />}
          onClick={() => { setGeneralForm(null); openGeneralForm('comment'); }}
          sx={{ fontSize: 11, py: 0.375, px: 0.875, minWidth: 0, color: 'text.secondary', borderColor: 'divider', bgcolor: 'background.paper', '&:hover': { bgcolor: 'action.hover', borderColor: 'text.disabled' } }}
        >Make a note</Button>
        <Button
          size="small"
          variant="outlined"
          startIcon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 10 }} />}
          onClick={() => { setGeneralForm(null); openGeneralForm('question'); }}
          sx={{ fontSize: 11, py: 0.375, px: 0.875, minWidth: 0, color: 'text.secondary', borderColor: 'divider', bgcolor: 'background.paper', '&:hover': { bgcolor: 'action.hover', borderColor: 'text.disabled' } }}
        >Ask a question</Button>
        <Box sx={{ flex: 1 }} />
        <Box
          onClick={() => setShowAnnotations(v => !v)}
          sx={{ display: 'flex', alignItems: 'center', gap: 0.75, cursor: 'pointer', px: 0.75, py: 0.375, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' }, transition: 'background-color 150ms' }}
        >
          {docAnnotations.length > 0 && (
            <Badge badgeContent={docAnnotations.length} color="primary" sx={{ '& .MuiBadge-badge': { fontSize: 9, minWidth: 14, height: 14 } }}>
              <FontAwesomeIcon icon={faBarsStaggered} style={{ fontSize: 11, opacity: 0.45 }} />
            </Badge>
          )}
          <Box sx={{ color: 'text.disabled', fontSize: 10, transition: 'transform 150ms', transform: showAnnotations ? 'rotate(180deg)' : 'rotate(0deg)', ml: docAnnotations.length > 0 ? 1 : 0 }}>
            <FontAwesomeIcon icon={faChevronDown} />
          </Box>
        </Box>
      </Box>

      {/* Input form — expands when Note or Ask a question is clicked */}
      <Collapse in={!!generalForm} sx={{ flexShrink: 0 }}>
        {generalForm && (
          <Box sx={{ borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', p: 1.5 }}>
            <input
              ref={generalImageRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) readImageFile(file, url => setGeneralForm(p => p ? { ...p, imageUrl: url } : null));
                e.target.value = '';
              }}
            />
            {/* Quoted reference — shown when triggered from a text highlight */}
            {generalForm.selectedText && (
              <Typography sx={{ fontSize: 10, fontStyle: 'italic', color: 'text.secondary', mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                &ldquo;{generalForm.selectedText.length > 90 ? generalForm.selectedText.slice(0, 87) + '…' : generalForm.selectedText}&rdquo;
              </Typography>
            )}
            <TextField
              multiline
              minRows={2}
              size="small"
              fullWidth
              autoFocus
              placeholder={generalForm.mode === 'comment' ? 'Add a private note about this document…' : 'Ask the deal team a question about this document…'}
              value={generalForm.noteText}
              onChange={e => setGeneralForm(p => p ? { ...p, noteText: e.target.value } : null)}
              sx={{ mb: 1, '& .MuiInputBase-input': { fontSize: 11 }, '& .MuiInputBase-inputMultiline': { resize: 'vertical', minHeight: 40 } }}
            />
            {generalForm.mode === 'question' && (
              <Stack spacing={0.75} sx={{ mb: 1 }}>
                <Select
                  size="small"
                  displayEmpty
                  value={generalForm.category}
                  onChange={(e: SelectChangeEvent) => setGeneralForm(p => p ? { ...p, category: e.target.value } : null)}
                  sx={{ fontSize: 11, '& .MuiSelect-select': { py: 0.75, px: 1 } }}
                >
                  <MenuItem value="" disabled sx={{ fontSize: 11 }}>Category…</MenuItem>
                  {Object.keys(categoryMeta).map(cat => <MenuItem key={cat} value={cat} sx={{ fontSize: 11 }}>{cat}</MenuItem>)}
                </Select>
                <Chip
                  label="High priority"
                  size="small"
                  onClick={() => setGeneralForm(p => p ? { ...p, highPriority: !p.highPriority } : null)}
                  sx={{ alignSelf: 'flex-start', height: 22, fontSize: 10, cursor: 'pointer', bgcolor: generalForm.highPriority ? 'warning.main' : 'transparent', color: generalForm.highPriority ? 'warning.contrastText' : 'text.secondary', border: '1px solid', borderColor: generalForm.highPriority ? 'warning.main' : 'divider', fontWeight: generalForm.highPriority ? 700 : 400 }}
                />
              </Stack>
            )}
            {generalForm.imageUrl ? (
              <Stack spacing={0.5} sx={{ mb: 1 }}>
                <Box component="img" src={generalForm.imageUrl} sx={{ width: '100%', maxHeight: 100, objectFit: 'cover', borderRadius: 1, border: '1px solid', borderColor: 'divider' }} />
                <Stack direction="row" spacing={0.5}>
                  <Button size="small" onClick={() => generalImageRef.current?.click()} sx={{ fontSize: 9, py: 0.2, minWidth: 0 }}>Replace</Button>
                  <Button size="small" color="error" onClick={() => setGeneralForm(p => p ? { ...p, imageUrl: undefined } : null)} sx={{ fontSize: 9, py: 0.2, minWidth: 0 }}>Remove</Button>
                </Stack>
              </Stack>
            ) : (
              <Button
                size="small"
                startIcon={<FontAwesomeIcon icon={faImage} style={{ fontSize: 10 }} />}
                onClick={() => generalImageRef.current?.click()}
                sx={{ fontSize: 10, py: 0.3, px: 0.75, minWidth: 0, border: '1px dashed', borderColor: 'divider', borderRadius: 1, color: 'text.secondary', mb: 1, '&:hover': { borderColor: 'primary.main', color: 'primary.main' } }}
              >Attach image</Button>
            )}
            <Stack direction="row" justifyContent="flex-end" spacing={0.75}>
              <Button size="small" onClick={() => setGeneralForm(null)} sx={{ fontSize: 10, color: 'text.secondary', py: 0.4, px: 1, minWidth: 0 }}>Cancel</Button>
              <Button
                size="small"
                variant="contained"
                disableElevation
                disabled={!generalForm.noteText.trim()}
                onClick={handleSaveGeneral}
                sx={{ fontSize: 10, py: 0.4, px: 1.25, bgcolor: generalForm.mode === 'comment' ? '#F5A623' : '#2979FF', '&:hover': { bgcolor: generalForm.mode === 'comment' ? '#d4911e' : '#1a65e8' } }}
              >
                {generalForm.mode === 'comment' ? 'Save note' : 'Send question'}
              </Button>
            </Stack>
          </Box>
        )}
      </Collapse>

      {/* Annotations list — collapses from the action bar toggle */}
      <Collapse in={showAnnotations} sx={{ flexShrink: 0, ...(bottomPanelHeight !== null && { flex: 1, minHeight: 0 }) }}>
        <Box sx={{ height: '100%', overflow: 'auto', bgcolor: '#fafafa' }}>
          <Stack spacing={0} sx={{ p: 1 }}>
            {docAnnotations.map(ann => (
              <Box
                key={ann.id}
                sx={{ display: 'flex', gap: 0, mb: 1, borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
              >
                <Box sx={{ width: 3, flexShrink: 0, bgcolor: ann.type === 'comment' ? '#F5A623' : '#2979FF' }} />
                <Box sx={{ flex: 1, p: 1 }}>
                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
                    <Box sx={{ fontSize: 10, color: ann.type === 'comment' ? '#F5A623' : '#2979FF' }}>
                      <FontAwesomeIcon icon={ann.type === 'comment' ? faNoteSticky : faCircleQuestion} />
                    </Box>
                    <Chip label={`p.${ann.page}`} size="small" sx={{ height: 14, fontSize: 9, '& .MuiChip-label': { px: 0.5 } }} />
                    <Typography sx={{ fontSize: 9, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {ann.type === 'comment' ? 'Private note' : 'Question'}
                    </Typography>
                    {ann.answered && (
                      <Chip label="Answered" size="small" sx={{ height: 14, fontSize: 9, bgcolor: 'success.light', color: 'success.dark', fontWeight: 600, '& .MuiChip-label': { px: 0.75 } }} />
                    )}
                    <Box sx={{ flex: 1 }} />
                    {editingId === ann.id ? (
                      <>
                        <Tooltip title="Save">
                          <IconButton size="small" onClick={saveEdit} sx={{ color: 'primary.main' }}>
                            <FontAwesomeIcon icon={faCheck} style={{ fontSize: 10 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Cancel">
                          <IconButton size="small" onClick={cancelEdit} sx={{ color: 'text.disabled' }}>
                            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
                          </IconButton>
                        </Tooltip>
                      </>
                    ) : (
                      <>
                        {(ann.type === 'comment' || !ann.answered) && (
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => startEdit(ann)} sx={{ color: 'text.disabled', '&:hover': { color: 'text.primary' } }}>
                              <FontAwesomeIcon icon={faPen} style={{ fontSize: 10 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                        {ann.type === 'question' && !ann.answered && (
                          <Tooltip title="Mark as answered">
                            <IconButton size="small" onClick={() => markAnswered(ann.id)} sx={{ color: 'text.disabled', '&:hover': { color: 'success.main' } }}>
                              <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 10 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="Delete">
                          <IconButton size="small" onClick={() => handleDeleteAnnotation(ann.id)} sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}>
                            <FontAwesomeIcon icon={faTrash} style={{ fontSize: 10 }} />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </Stack>
                  {ann.selectedText ? (
                    <Typography sx={{ fontSize: 10, fontStyle: 'italic', color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', mb: 0.5 }}>
                      &ldquo;{ann.selectedText.length > 60 ? ann.selectedText.slice(0, 57) + '…' : ann.selectedText}&rdquo;
                    </Typography>
                  ) : (
                    <Typography sx={{ fontSize: 9, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.04em', mb: 0.5 }}>
                      General
                    </Typography>
                  )}
                  {editingId === ann.id ? (
                    <Stack spacing={0.75}>
                      <TextField
                        size="small"
                        multiline
                        fullWidth
                        autoFocus
                        value={editingText}
                        onChange={e => setEditingText(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) saveEdit(); if (e.key === 'Escape') cancelEdit(); }}
                        sx={{ '& .MuiInputBase-input': { fontSize: 11, lineHeight: 1.4 } }}
                      />
                      <input
                        ref={editImageRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) readImageFile(file, setEditingImageUrl);
                          e.target.value = '';
                        }}
                      />
                      {editingImageUrl ? (
                        <Stack spacing={0.25}>
                          <Box component="img" src={editingImageUrl} sx={{ width: '100%', maxHeight: 100, objectFit: 'cover', borderRadius: 1, border: '1px solid', borderColor: 'divider' }} />
                          <Stack direction="row" spacing={0.5}>
                            <Button size="small" onClick={() => editImageRef.current?.click()} sx={{ fontSize: 9, py: 0.25, minWidth: 0 }}>Replace</Button>
                            <Button size="small" color="error" onClick={() => setEditingImageUrl(undefined)} sx={{ fontSize: 9, py: 0.25, minWidth: 0 }}>Remove</Button>
                          </Stack>
                        </Stack>
                      ) : (
                        <Button
                          size="small"
                          startIcon={<FontAwesomeIcon icon={faImage} style={{ fontSize: 10 }} />}
                          onClick={() => editImageRef.current?.click()}
                          sx={{ fontSize: 10, py: 0.3, px: 0.75, minWidth: 0, border: '1px dashed', borderColor: 'divider', borderRadius: 1, color: 'text.secondary', alignSelf: 'flex-start', '&:hover': { borderColor: 'primary.main', color: 'primary.main' } }}
                        >
                          Add image
                        </Button>
                      )}
                    </Stack>
                  ) : (
                    <Stack spacing={0.5}>
                      <Typography sx={{ fontSize: 11, color: 'text.primary', lineHeight: 1.4 }}>{ann.note}</Typography>
                      {ann.imageUrl && (
                        <Box component="img" src={ann.imageUrl} sx={{ width: '100%', maxHeight: 120, objectFit: 'cover', borderRadius: 1, border: '1px solid', borderColor: 'divider', mt: 0.5 }} />
                      )}
                    </Stack>
                  )}
                </Box>
              </Box>
            ))}
          </Stack>
        </Box>
      </Collapse>

      </Box>{/* end bottom panel */}

      {/* Selection popover — fixed, floats above selection */}
      {selectionPopover && (
        <Box
          ref={popoverRef}
          sx={{
            position: 'fixed',
            left: popoverX,
            top: popoverY,
            transform: 'translate(-50%, -100%)',
            zIndex: 9999,
            bgcolor: '#1e1e2e',
            borderRadius: 1.5,
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            overflow: 'hidden',
          }}
        >
          {selectionPopover.mode === 'toolbar' && (
            <Stack direction="row" spacing={0} sx={{ p: 0.5 }}>
              <Button
                size="small"
                startIcon={<FontAwesomeIcon icon={faNoteSticky} style={{ fontSize: 11 }} />}
                onClick={() => {
                  const text = selectionPopover?.selectedText;
                  setSelectionPopover(null);
                  window.getSelection()?.removeAllRanges();
                  openGeneralForm('comment', text);
                }}
                sx={{ color: 'rgba(255,255,255,0.88)', fontSize: 12, borderRadius: 1, px: 1.25, py: 0.75, minWidth: 0, '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
              >
                Make a note
              </Button>
              <Box sx={{ width: '1px', bgcolor: 'rgba(255,255,255,0.12)', my: 0.75 }} />
              <Button
                size="small"
                startIcon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 11 }} />}
                onClick={() => {
                  const text = selectionPopover?.selectedText;
                  setSelectionPopover(null);
                  window.getSelection()?.removeAllRanges();
                  openGeneralForm('question', text);
                }}
                sx={{ color: 'rgba(255,255,255,0.88)', fontSize: 12, borderRadius: 1, px: 1.25, py: 0.75, minWidth: 0, '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
              >
                Ask a question
              </Button>
            </Stack>
          )}

          {(selectionPopover.mode === 'comment' || selectionPopover.mode === 'question') && (
            <Box sx={{ width: 300, p: 1.5 }}>
              <Typography sx={{ fontSize: 9.5, fontStyle: 'italic', color: 'rgba(255,255,255,0.55)', mb: 1, lineHeight: 1.4 }}>
                &ldquo;{selectionPopover.selectedText.length > 60
                  ? selectionPopover.selectedText.slice(0, 57) + '…'
                  : selectionPopover.selectedText}&rdquo;
              </Typography>
              <TextField
                multiline
                minRows={2}
                size="small"
                fullWidth
                autoFocus
                placeholder={selectionPopover.mode === 'comment' ? 'Add a private note…' : 'Ask the deal team…'}
                value={selectionPopover.noteText}
                onChange={e => setSelectionPopover(p => p ? { ...p, noteText: e.target.value } : null)}
                sx={{
                  mb: 1,
                  '& .MuiInputBase-root': { bgcolor: 'rgba(255,255,255,0.08)', color: 'white', fontSize: 11, borderRadius: 1 },
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
                  '& .MuiInputBase-input::placeholder': { color: 'rgba(255,255,255,0.35)', opacity: 1 },
                }}
              />
              {/* Image attachment */}
              <Box sx={{ mb: 1 }}>
                <input
                  ref={createImageRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) readImageFile(file, url => setSelectionPopover(p => p ? { ...p, imageUrl: url } : null));
                    e.target.value = '';
                  }}
                />
                {selectionPopover.imageUrl ? (
                  <Stack spacing={0.5}>
                    <Box
                      component="img"
                      src={selectionPopover.imageUrl}
                      sx={{ width: '100%', maxHeight: 120, objectFit: 'cover', borderRadius: 1, border: '1px solid rgba(255,255,255,0.15)' }}
                    />
                    <Button
                      size="small"
                      onClick={() => setSelectionPopover(p => p ? { ...p, imageUrl: undefined } : null)}
                      sx={{ fontSize: 9, color: 'rgba(255,255,255,0.4)', py: 0.25, minWidth: 0, alignSelf: 'flex-end' }}
                    >
                      Remove image
                    </Button>
                  </Stack>
                ) : (
                  <Button
                    size="small"
                    startIcon={<FontAwesomeIcon icon={faImage} style={{ fontSize: 11 }} />}
                    onClick={() => createImageRef.current?.click()}
                    sx={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', py: 0.4, px: 1, minWidth: 0, border: '1px dashed rgba(255,255,255,0.2)', borderRadius: 1, width: '100%', '&:hover': { border: '1px dashed rgba(255,255,255,0.4)', color: 'rgba(255,255,255,0.7)' } }}
                  >
                    Attach image
                  </Button>
                )}
              </Box>

              {selectionPopover.mode === 'question' && (
                <Stack spacing={1} sx={{ mb: 1 }}>
                  <Select
                    size="small"
                    displayEmpty
                    value={selectionPopover.category}
                    onChange={(e: SelectChangeEvent) => setSelectionPopover(p => p ? { ...p, category: e.target.value } : null)}
                    sx={{
                      fontSize: 11,
                      color: selectionPopover.category ? 'white' : 'rgba(255,255,255,0.35)',
                      bgcolor: 'rgba(255,255,255,0.08)',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
                      '& .MuiSvgIcon-root': { color: 'rgba(255,255,255,0.5)' },
                      '& .MuiSelect-select': { py: 0.75, px: 1 },
                    }}
                  >
                    <MenuItem value="" disabled sx={{ fontSize: 11, color: 'text.disabled' }}>Category…</MenuItem>
                    {['Financial', 'Legal', 'Commercial', 'HR', 'Technology', 'Tax'].map(cat => (
                      <MenuItem key={cat} value={cat} sx={{ fontSize: 11 }}>{cat}</MenuItem>
                    ))}
                  </Select>
                  <Box>
                    <Chip
                      label="High priority"
                      size="small"
                      onClick={() => setSelectionPopover(p => p ? { ...p, highPriority: !p.highPriority } : null)}
                      sx={{
                        fontSize: 10,
                        height: 24,
                        cursor: 'pointer',
                        bgcolor: selectionPopover.highPriority ? 'warning.main' : 'rgba(255,255,255,0.1)',
                        color: selectionPopover.highPriority ? 'warning.contrastText' : 'rgba(255,255,255,0.6)',
                        border: '1px solid',
                        borderColor: selectionPopover.highPriority ? 'warning.main' : 'rgba(255,255,255,0.2)',
                        fontWeight: selectionPopover.highPriority ? 700 : 400,
                        '&:hover': { bgcolor: selectionPopover.highPriority ? 'warning.dark' : 'rgba(255,255,255,0.18)' },
                      }}
                    />
                  </Box>
                </Stack>
              )}
              <Stack direction="row" justifyContent="flex-end" spacing={0.75}>
                <Button
                  size="small"
                  onClick={() => { setSelectionPopover(null); window.getSelection()?.removeAllRanges(); }}
                  sx={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', py: 0.4, px: 1, minWidth: 0 }}
                >
                  Cancel
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  disabled={!selectionPopover.noteText.trim()}
                  onClick={() => handleSaveAnnotation(selectionPopover.mode as 'comment' | 'question')}
                  sx={{
                    fontSize: 10,
                    py: 0.4,
                    px: 1.25,
                    bgcolor: selectionPopover.mode === 'comment' ? '#F5A623' : '#2979FF',
                    '&:hover': { bgcolor: selectionPopover.mode === 'comment' ? '#d4911e' : '#1a65e8' },
                  }}
                >
                  {selectionPopover.mode === 'comment' ? 'Save' : 'Send'}
                </Button>
              </Stack>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}

// ── Diligence progress card ───────────────────────────────────────────────────

function DiligenceCard({ onNavigateDocs, sections }: { onNavigateDocs: () => void; sections: DiligenceSection[] }) {
  const complete  = sections.filter(s => s.reviewed === s.total).length;
  const total     = sections.reduce((acc, s) => acc + s.total, 0);
  const reviewed  = sections.reduce((acc, s) => acc + s.reviewed, 0);
  const pct       = total > 0 ? Math.round(reviewed / total * 100) : 0;
  const isNew     = reviewed === 0;
  return (
    <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden', display: 'flex', height: '100%' }}>
      <Box sx={{ width: 4, bgcolor: 'primary.main', flexShrink: 0 }} />
      <Stack direction="row" sx={{ px: 2.5, py: 2, gap: 3, flex: 1, overflow: 'hidden' }} alignItems="center">

        {/* Greeting + CTA */}
        <Box sx={{ minWidth: 180 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.25 }}>Hi, Fletch</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {isNew ? `0 of ${sections.length} workstreams started` : `${complete} of ${sections.length} workstreams complete`} · {DAYS_REMAINING} days left
          </Typography>
          <Button variant="contained" size="small" disableElevation onClick={onNavigateDocs}>
            {isNew ? 'Start review' : 'Continue review'}
          </Button>
        </Box>

        {/* Ring */}
        <Box sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
          <CircularProgress variant="determinate" value={100} size={80} thickness={5} sx={{ color: 'action.selected', position: 'absolute', top: 0, left: 0 }} />
          <CircularProgress variant="determinate" value={pct} size={80} thickness={5} />
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Typography sx={{ fontWeight: 800, fontSize: 16, lineHeight: 1 }}>{pct}%</Typography>
            <Typography sx={{ fontSize: 9, color: 'text.secondary', mt: 0.25 }}>reviewed</Typography>
          </Box>
        </Box>

        {/* Workstream progress list */}
        <Stack spacing={1} sx={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
          {sections.map(s => {
            const pct = Math.round(s.reviewed / s.total * 100);
            const done = pct === 100;
            const started = pct > 0 && !done;
            return (
              <Box key={s.label}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.4 }}>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Box sx={{ fontSize: 11, color: done ? 'success.main' : started ? 'primary.main' : 'text.disabled', flexShrink: 0 }}>
                      <FontAwesomeIcon icon={done ? faCircleCheck : faCircleDot} />
                    </Box>
                    <Typography variant="caption" sx={{ fontWeight: done ? 500 : 400, color: 'text.primary' }}>{s.label}</Typography>
                  </Stack>
                  <Typography variant="caption" sx={{ fontSize: 10, color: done ? 'success.main' : 'text.secondary', fontWeight: done ? 600 : 400, ml: 1 }}>
                    {done ? 'Complete' : `${s.reviewed} / ${s.total}`}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={pct}
                  color={done ? 'success' : 'primary'}
                  sx={{ height: 3, borderRadius: 2 }}
                />
              </Box>
            );
          })}
        </Stack>

      </Stack>
    </Box>
  );
}

// ── Dashboard view ────────────────────────────────────────────────────────────

// DashDocRow is kept for reference; the tree view uses DashTreeDocRow instead
// @ts-ignore TS6133 — kept for reference
function DashDocRow({ doc, selected, onSelect, hasNotes, hasQuestions, isRead, forceNew, isComplete, onToggleComplete, rowRef }: { doc: DashDoc; selected: boolean; onSelect: (v: ViewerDoc) => void; hasNotes: boolean; hasQuestions: boolean; isRead: boolean; forceNew?: boolean; isComplete: boolean; onToggleComplete: () => void; rowRef?: (el: HTMLElement | null) => void }) {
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
        <Tooltip title={isComplete ? 'Mark incomplete' : 'Mark complete'} placement="right">
          <Box sx={{ cursor: 'pointer', fontSize: 15, color: isComplete ? 'success.main' : 'action.disabled', display: 'flex', alignItems: 'center', transition: 'color 150ms', '&:hover': { color: isComplete ? 'error.main' : 'success.main' } }}>
            <FontAwesomeIcon icon={faCircleCheck} />
          </Box>
        </Tooltip>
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
          {showNew && <Chip label="New" size="small" sx={{ height: 16, fontSize: 10, fontWeight: 700, bgcolor: 'primary.main', color: 'primary.contrastText', px: 0.25 }} />}
          {hasNotes && (
            <Tooltip title="Has private notes">
              <Box sx={{ color: 'text.secondary', fontSize: 14, lineHeight: 1, display: 'flex', alignItems: 'center', opacity: 0.65 }}>
                <FontAwesomeIcon icon={faNoteSticky} />
              </Box>
            </Tooltip>
          )}
          {hasQuestions && (
            <Tooltip title="Has questions">
              <Box sx={{ color: 'text.secondary', fontSize: 14, lineHeight: 1, display: 'flex', alignItems: 'center', opacity: 0.65 }}>
                <FontAwesomeIcon icon={faCircleQuestion} />
              </Box>
            </Tooltip>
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
        <Tooltip title="Download">
          <Box component="span" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', color: 'text.secondary', cursor: 'pointer', fontSize: 13, '&:hover': { color: 'text.primary' } }}>
            <FontAwesomeIcon icon={faArrowDownToLine} />
          </Box>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
}

function DashTreeDocRow({ doc, docIndex, indent, selected, onSelect, hasNotes, hasQuestions, isRead, isComplete, onToggleComplete, rowRef }: {
  doc: DashDoc; docIndex: string; indent: number; selected: boolean; onSelect: (v: ViewerDoc) => void;
  hasNotes: boolean; hasQuestions: boolean; isRead: boolean; isComplete: boolean;
  onToggleComplete: () => void; rowRef?: (el: HTMLDivElement | null) => void;
}) {
  const showNew = doc.isNew && !isRead;
  return (
    <Box
      ref={rowRef}
      onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` })}
      sx={(theme) => ({
        display: 'flex', alignItems: 'center', gap: 1,
        pl: 1.5 + indent * 2.5, pr: 2, py: 1,
        cursor: 'pointer',
        bgcolor: selected ? (theme.palette.primary as any)[50] ?? 'action.selected' : 'transparent',
        borderLeft: selected ? `3px solid ${theme.palette.primary.main}` : '3px solid transparent',
        borderBottom: `1px solid ${theme.palette.divider}`,
        '&:hover': { bgcolor: selected ? (theme.palette.primary as any)[100] ?? 'action.focus' : 'action.hover' },
        transition: 'background-color 150ms',
      })}
    >
      {/* Completion toggle */}
      <Tooltip title={isComplete ? 'Mark incomplete' : 'Mark complete'} placement="right">
        <Box
          onClick={e => { e.stopPropagation(); onToggleComplete(); }}
          sx={{ fontSize: 14, color: isComplete ? 'success.main' : 'action.disabled', display: 'flex', alignItems: 'center', cursor: 'pointer', flexShrink: 0, transition: 'color 150ms', '&:hover': { color: isComplete ? 'error.main' : 'success.main' } }}
        >
          <FontAwesomeIcon icon={faCircleCheck} />
        </Box>
      </Tooltip>

      {/* Index number */}
      <Typography sx={{ fontFamily: 'monospace', fontSize: 10, color: 'text.disabled', flexShrink: 0, minWidth: 56, userSelect: 'none' }}>
        {docIndex}
      </Typography>

      {/* Unread dot + file icon */}
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flexShrink: 0 }}>
        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: isRead ? 'transparent' : 'primary.main', transition: 'background-color 200ms', flexShrink: 0 }} />
        <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 15, display: 'flex', alignItems: 'center' }}>
          <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
        </Box>
      </Stack>

      {/* Name + chips */}
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: isRead ? 400 : 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {doc.name}
        </Typography>
        {showNew && <Chip label="New" size="small" sx={{ height: 16, fontSize: 10, fontWeight: 700, bgcolor: 'primary.main', color: 'primary.contrastText', px: 0.25, flexShrink: 0 }} />}
        <Typography sx={{ fontSize: 10, color: 'text.disabled', flexShrink: 0, whiteSpace: 'nowrap' }}>
          {doc.subCategory}
        </Typography>
        {hasNotes && (
          <Tooltip title="Has private notes">
            <Box sx={{ color: 'text.secondary', fontSize: 13, opacity: 0.65, display: 'flex', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faNoteSticky} />
            </Box>
          </Tooltip>
        )}
        {hasQuestions && (
          <Tooltip title="Has questions">
            <Box sx={{ color: 'text.secondary', fontSize: 13, opacity: 0.65, display: 'flex', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faCircleQuestion} />
            </Box>
          </Tooltip>
        )}
      </Stack>

      {/* Added at */}
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
        <Box sx={{ color: 'text.disabled', fontSize: 10 }}><FontAwesomeIcon icon={faClockRotateLeft} /></Box>
        <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap', fontSize: 11 }}>{doc.addedAt}</Typography>
      </Stack>

      {/* Download */}
      <Tooltip title="Download">
        <Box onClick={e => e.stopPropagation()} sx={{ color: 'text.secondary', fontSize: 13, display: 'flex', cursor: 'pointer', flexShrink: 0, '&:hover': { color: 'text.primary' } }}>
          <FontAwesomeIcon icon={faArrowDownToLine} />
        </Box>
      </Tooltip>
    </Box>
  );
}

function DashTreeFolder({ node, depth, docs, selectedDocId, onSelect, noteDocIds, questionDocIds, readDocIds, completedDocIds, onToggleDoc, onToggleDocs, docRowRefs, filteredDocIds }: {
  node: DashFolderNode; depth: number; docs: DashDoc[]; selectedDocId: string | null;
  onSelect: (v: ViewerDoc) => void;
  noteDocIds: Set<string>; questionDocIds: Set<string>;
  readDocIds: Set<string>; completedDocIds: Set<string>;
  onToggleDoc: (id: string) => void;
  onToggleDocs: (ids: string[], markDone: boolean) => void;
  docRowRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
  filteredDocIds?: Set<string> | null;
}) {
  const allDocIds = getDashDocIds(node);

  // When a filter is active, auto-expand folders that have matches; otherwise remember user toggle
  const hasMatch = filteredDocIds ? allDocIds.some(id => filteredDocIds.has(id)) : true;
  const [open, setOpen] = useState(true);
  const isOpen = filteredDocIds ? hasMatch : open;

  // If filtering and this folder has no matching docs, hide it entirely
  if (filteredDocIds && !hasMatch) return null;

  const completedCount = allDocIds.filter(id => completedDocIds.has(id)).length;
  const totalCount = allDocIds.length;
  const allDone = completedCount === totalCount;
  const accentColor = node.category ? (categoryMeta[node.category]?.color ?? 'text.secondary') : 'text.secondary';

  const childProps = { docs, selectedDocId, onSelect, noteDocIds, questionDocIds, readDocIds, completedDocIds, onToggleDoc, onToggleDocs, docRowRefs, filteredDocIds };

  return (
    <Box>
      {/* Folder header row */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        onClick={() => { if (!filteredDocIds) setOpen(o => !o); }}
        sx={{
          pl: 1.5 + depth * 2.5, pr: 1.5, py: depth === 0 ? 1.25 : 1,
          bgcolor: depth === 0 ? 'background.defaultAlt' : 'transparent',
          borderBottom: '1px solid', borderColor: 'divider',
          cursor: filteredDocIds ? 'default' : 'pointer',
          '&:hover': { bgcolor: filteredDocIds ? (depth === 0 ? 'background.defaultAlt' : 'transparent') : 'action.hover' },
          transition: 'background-color 150ms',
        }}
      >
        <Box sx={{ color: accentColor, fontSize: depth === 0 ? 14 : 13, display: 'flex', alignItems: 'center', opacity: depth === 0 ? 1 : 0.8 }}>
          <FontAwesomeIcon icon={isOpen ? faFolderOpen : faFolder} />
        </Box>
        <Typography
          variant="caption"
          sx={{ fontWeight: 700, letterSpacing: '0.04em', color: 'text.disabled', flexShrink: 0, fontSize: 10 }}
        >
          {node.index}
        </Typography>
        <Typography
          variant={depth === 0 ? 'body2' : 'caption'}
          sx={{ fontWeight: depth === 0 ? 600 : 500, flex: 1, color: depth === 0 ? 'text.primary' : 'text.secondary' }}
        >
          {node.label}
        </Typography>
        <Typography variant="caption" color="text.disabled" sx={{ flexShrink: 0, fontSize: 11 }}>
          {completedCount}/{totalCount}
        </Typography>
        <Tooltip title={allDone ? 'Mark all incomplete' : 'Mark all complete'} placement="left">
          <Box
            onClick={e => { e.stopPropagation(); onToggleDocs(allDocIds, !allDone); }}
            sx={{ fontSize: 13, color: allDone ? 'success.main' : 'action.disabled', display: 'flex', alignItems: 'center', cursor: 'pointer', flexShrink: 0, transition: 'color 150ms', '&:hover': { color: allDone ? 'error.main' : 'success.main' } }}
          >
            <FontAwesomeIcon icon={faCircleCheck} />
          </Box>
        </Tooltip>
        {!filteredDocIds && (
          <Box sx={{ color: 'text.disabled', fontSize: 11, display: 'flex', alignItems: 'center', flexShrink: 0, transition: 'transform 150ms', transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
            <FontAwesomeIcon icon={faChevronDown} />
          </Box>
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
                hasNotes={noteDocIds.has(child.docId)}
                hasQuestions={questionDocIds.has(child.docId)}
                isRead={readDocIds.has(child.docId)}
                isComplete={completedDocIds.has(child.docId)}
                onToggleComplete={() => onToggleDoc(child.docId)}
                rowRef={el => { docRowRefs.current[child.docId] = el; }}
              />
            )
          )
        )}
      </Collapse>
    </Box>
  );
}

function DashboardView({ bannerDismissed, onDismissBanner, onNavigateDocs, selectedDocId, onSelect, annotations, sections, readDocIds, scenario: _scenario, completedDocIds, onToggleDoc, onToggleCategory: _onToggleCategory, onToggleDocs, docs, tree }: {
  bannerDismissed: boolean;
  onDismissBanner: () => void;
  onNavigateDocs: () => void;
  selectedDocId: string | null;
  onSelect: (doc: ViewerDoc) => void;
  annotations: Annotation[];
  sections: DiligenceSection[];
  readDocIds: Set<string>;
  scenario: Scenario;
  completedDocIds: Set<string>;
  onToggleDoc: (id: string) => void;
  onToggleCategory: (cat: string, markDone: boolean) => void;
  onToggleDocs: (ids: string[], markDone: boolean) => void;
  docs: DashDoc[];
  tree: DashFolderNode[];
}) {
  const docRowRefs = useRef<Record<string, HTMLElement | null>>({});
  const noteDocIds     = new Set(annotations.filter(a => a.type === 'comment').map(a => a.docId));
  const questionDocIds = new Set(annotations.filter(a => a.type === 'question').map(a => a.docId));

  // Index category / sub-category filter state
  const [filterCat, setFilterCat]       = useState<string | null>(null);
  const [filterSubCat, setFilterSubCat] = useState<string | null>(null);

  // Derive categories present in docs (preserving categoryMeta order)
  const presentCats = Object.keys(categoryMeta).filter(cat => docs.some(d => d.category === cat));

  // Sub-cats available under the selected category
  const presentSubCats = filterCat
    ? [...new Set(docs.filter(d => d.category === filterCat).map(d => d.subCategory))].sort()
    : [];

  // Set of doc IDs that pass the current filter (used to prune the tree)
  const filteredDocIds: Set<string> | null = (filterCat || filterSubCat)
    ? new Set(docs.filter(d =>
        (!filterCat    || d.category    === filterCat) &&
        (!filterSubCat || d.subCategory === filterSubCat)
      ).map(d => d.id))
    : null; // null = show all

  // Only show unread new docs in the banner
  const newDocs = docs.filter(d => d.isNew);
  const unreadNewDocs = newDocs.filter(d => !readDocIds.has(d.id));
  const showBanner = !bannerDismissed && unreadNewDocs.length > 0;

  const handleBannerDocClick = (doc: DashDoc) => {
    onSelect({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` });
    setTimeout(() => {
      docRowRefs.current[doc.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  return (
    <Box sx={{ bgcolor: 'background.defaultAlt', minHeight: '100%', p: 4 }}>
      <Stack spacing={3}>

        {/* Top row — clipped when viewer overlaps; docs grid below keeps shrinking */}
        <Box sx={{ overflow: 'hidden', flexShrink: 0 }}>
        <Stack direction="row" spacing={2} sx={{ height: 232, minWidth: 640 }}>

          {/* Greeting + progress */}
          <Box sx={{ flex: 1, minWidth: 0, height: '100%' }}>
            <DiligenceCard onNavigateDocs={onNavigateDocs} sections={sections} />
          </Box>

          {/* New since last visit */}
          {showBanner && (
            <Box sx={{ flex: 1, minWidth: 0, height: '100%', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Header — compact, dismissible */}
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, pt: 1.5, pb: 1, flexShrink: 0 }}>
                <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', fontSize: 10 }}>
                  New since your last visit
                </Typography>
                <IconButton size="small" onClick={onDismissBanner} sx={{ p: '2px', color: 'text.disabled' }}>
                  <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
                </IconButton>
              </Stack>
              {/* List — capped at 5 items with overflow count */}
              <Box sx={{ flex: 1, overflowY: 'auto', px: 1, pb: 1 }}>
                {unreadNewDocs.slice(0, 5).map(doc => {
                  const meta = categoryMeta[doc.category];
                  return (
                    <Stack
                      key={doc.id}
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      onClick={() => handleBannerDocClick(doc)}
                      sx={{
                        px: 1, py: 0.875, borderRadius: 1, cursor: 'pointer',
                        '&:hover': { bgcolor: 'action.hover' },
                        '&:hover .new-doc-arrow': { opacity: 1 },
                        transition: 'background-color 150ms',
                      }}
                    >
                      <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 13, flexShrink: 0, width: 16, display: 'flex', justifyContent: 'center' }}>
                        <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
                      </Box>
                      <Typography sx={{ fontSize: 12, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {doc.name}
                      </Typography>
                      <Typography sx={{ fontSize: 10, color: meta?.color ?? 'text.secondary', bgcolor: `${meta?.color ?? '#888'}14`, px: 0.75, py: 0.125, borderRadius: 0.5, flexShrink: 0, fontWeight: 500 }}>
                        {doc.subCategory}
                      </Typography>
                      <Box className="new-doc-arrow" sx={{ opacity: 0, fontSize: 10, color: 'text.disabled', flexShrink: 0, transition: 'opacity 120ms' }}>
                        <FontAwesomeIcon icon={faAngleRight} />
                      </Box>
                    </Stack>
                  );
                })}
                {unreadNewDocs.length > 5 && (
                  <Typography sx={{ px: 1, pt: 0.5, pb: 0.25, fontSize: 11, color: 'text.disabled' }}>
                    +{unreadNewDocs.length - 5} more below
                  </Typography>
                )}
              </Box>
            </Box>
          )}

          {/* Blueflame AI panel */}
          <Box sx={{ flex: 1, minWidth: 0, height: '100%', borderRadius: 1.5, overflow: 'hidden', border: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box sx={{ background: 'linear-gradient(135deg, #1A0A3D 0%, #3B1F8C 60%, #5B2FA0 100%)', px: 2, py: 1.5, flexShrink: 0 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.5 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ width: 22, height: 22, borderRadius: 0.75, bgcolor: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 11, color: 'rgba(255,255,255,0.9)' }} />
                  </Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Blueflame</Typography>
                </Stack>
                <Box sx={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.55)', bgcolor: 'rgba(255,255,255,0.1)', px: 0.75, py: 0.2, borderRadius: 0.5, letterSpacing: '0.06em' }}>
                  BETA
                </Box>
              </Stack>
              <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', lineHeight: 1.4 }}>
                Your AI deal assistant — context-aware on Project Lighthouse.
              </Typography>
            </Box>

            {/* Input */}
            <Box sx={{ bgcolor: 'background.paper', px: 1.5, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography sx={{ fontSize: 11.5, color: 'text.disabled', flex: 1 }}>Ask about any document…</Typography>
                <Box sx={{ fontSize: 10, fontWeight: 500, color: 'text.secondary', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', px: 0.75, py: 0.3, borderRadius: 0.75, whiteSpace: 'nowrap' }}>
                  Project Lighthouse
                </Box>
                <Button size="small" variant="contained" disableElevation
                  sx={{ fontSize: 11, py: 0.3, px: 1, minWidth: 0, bgcolor: '#3B1F8C', '&:hover': { bgcolor: '#2e177a' }, borderRadius: 0.75 }}>
                  Ask
                </Button>
              </Stack>
            </Box>

            {/* Suggested prompts — pinned to bottom of card */}
            <Box sx={{ flex: 1, bgcolor: 'background.paper', px: 1.5, pb: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: 'text.disabled', letterSpacing: '0.07em', textTransform: 'uppercase', mb: 1 }}>
                Suggested for you
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {[
                  { icon: faSparkles,       label: 'Summarize Q1 Financial Model' },
                  { icon: faBarsStaggered,  label: 'FY2024 vs FY2025 changes' },
                  { icon: faCircleQuestion, label: 'Flag risks in Revenue Policy' },
                  { icon: faList,           label: 'Compare Mgmt Presentation versions' },
                ].map(({ icon, label }) => (
                  <Box
                    key={label}
                    sx={{
                      display: 'inline-flex', alignItems: 'center', gap: 0.625,
                      px: 1, py: 0.5,
                      border: '1px solid', borderColor: '#D4C8F5',
                      borderRadius: 5,
                      bgcolor: '#F5F1FE',
                      cursor: 'pointer',
                      transition: 'border-color 120ms, background-color 120ms',
                      '&:hover': { bgcolor: '#EDE8FA', borderColor: '#9B7DE8' },
                    }}
                  >
                    <FontAwesomeIcon icon={icon} style={{ fontSize: 9, color: '#6B3FC0' }} />
                    <Typography sx={{ fontSize: 11, color: '#3B1F8C', lineHeight: 1.2, fontWeight: 500 }}>
                      {label}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Stack>
        </Box>

        <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}>
          {/* Index header */}
          <Stack direction="row" alignItems="center" sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, flex: 1 }}>Index</Typography>
            {filterCat && (
              <Box
                onClick={() => { setFilterCat(null); setFilterSubCat(null); }}
                sx={{ fontSize: 11, color: 'text.secondary', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.5,
                      '&:hover': { color: 'text.primary' } }}
              >
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
                Clear filter
              </Box>
            )}
          </Stack>

          {/* Category filter chips */}
          <Box sx={{ px: 2, pt: 1.5, pb: filterCat ? 0 : 1.5, borderBottom: filterCat ? 'none' : '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
              {presentCats.map(cat => {
                const meta   = categoryMeta[cat];
                const active = filterCat === cat;
                // Dim siblings when something else is selected
                const dimmed = filterCat !== null && !active;
                return (
                  <Box
                    key={cat}
                    onClick={() => {
                      if (active) { setFilterCat(null); setFilterSubCat(null); }
                      else { setFilterCat(cat); setFilterSubCat(null); }
                    }}
                    sx={{
                      display: 'inline-flex', alignItems: 'center', gap: 0.5,
                      px: 1.25, py: 0.375,
                      borderRadius: 5,
                      border: '1px solid',
                      borderColor: active ? meta.color : dimmed ? 'transparent' : `${meta.color}38`,
                      bgcolor: active ? meta.color : dimmed ? `${meta.color}08` : `${meta.color}10`,
                      opacity: dimmed ? 0.45 : 1,
                      cursor: 'pointer',
                      transition: 'all 140ms',
                      '&:hover': {
                        opacity: 1,
                        borderColor: meta.color,
                        bgcolor: active ? meta.color : `${meta.color}20`,
                      },
                    }}
                  >
                    {active && (
                      <Box sx={{ fontSize: 9, color: 'white', display: 'flex', alignItems: 'center', mr: 0.25 }}>
                        <FontAwesomeIcon icon={faCheck} />
                      </Box>
                    )}
                    <Typography sx={{ fontSize: 11, fontWeight: active ? 700 : 500, color: active ? 'white' : meta.color, lineHeight: 1.2 }}>
                      {cat}
                    </Typography>
                    <Typography sx={{ fontSize: 10, color: active ? 'rgba(255,255,255,0.75)' : meta.color, opacity: active ? 1 : 0.65, lineHeight: 1.2, ml: 0.25 }}>
                      {docs.filter(d => d.category === cat).length}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* Sub-category chips — shown only when a category is selected */}
          {filterCat && presentSubCats.length > 0 && (
            <Box sx={{ px: 2, pt: 1.25, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider', bgcolor: `${categoryMeta[filterCat]?.color}06` }}>
              <Box sx={{ display: 'flex', gap: 0.625, flexWrap: 'wrap' }}>
                {presentSubCats.map(sub => {
                  const meta   = categoryMeta[filterCat!];
                  const active = filterSubCat === sub;
                  const dimmed = filterSubCat !== null && !active;
                  return (
                    <Box
                      key={sub}
                      onClick={() => setFilterSubCat(active ? null : sub)}
                      sx={{
                        display: 'inline-flex', alignItems: 'center', gap: 0.5,
                        px: 1.25, py: 0.25,
                        borderRadius: 5,
                        border: '1px solid',
                        borderColor: active ? meta.color : dimmed ? 'transparent' : `${meta.color}30`,
                        bgcolor: active ? meta.color : dimmed ? 'transparent' : `${meta.color}0C`,
                        opacity: dimmed ? 0.4 : 1,
                        cursor: 'pointer',
                        transition: 'all 140ms',
                        '&:hover': {
                          opacity: 1,
                          borderColor: meta.color,
                          bgcolor: active ? meta.color : `${meta.color}1C`,
                        },
                      }}
                    >
                      {active && (
                        <Box sx={{ fontSize: 8, color: 'white', display: 'flex', alignItems: 'center', mr: 0.125 }}>
                          <FontAwesomeIcon icon={faCheck} />
                        </Box>
                      )}
                      <Typography sx={{ fontSize: 10.5, fontWeight: active ? 700 : 400, color: active ? 'white' : 'text.secondary', lineHeight: 1.2 }}>
                        {sub}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          )}

          {/* Tree — hidden docs are pruned when a filter is active */}
          {filteredDocIds !== null && filteredDocIds.size === 0 ? (
            <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
              <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>No documents match this filter.</Typography>
            </Box>
          ) : (
            tree.map(node => (
              <DashTreeFolder
                key={node.id}
                node={node}
                depth={0}
                docs={docs}
                selectedDocId={selectedDocId}
                onSelect={onSelect}
                noteDocIds={noteDocIds}
                questionDocIds={questionDocIds}
                readDocIds={readDocIds}
                completedDocIds={completedDocIds}
                onToggleDoc={onToggleDoc}
                onToggleDocs={onToggleDocs}
                docRowRefs={docRowRefs}
                filteredDocIds={filteredDocIds}
              />
            ))
          )}
        </Box>
      </Stack>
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
              <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.3 }}>{doc.name}</Typography>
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
            <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.4, mb: 0.5, wordBreak: 'break-word', fontSize: 12 }}>{doc.name}</Typography>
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
        <FontAwesomeIcon icon={open && hasChildren ? faFolderOpen : faFolder} style={{ color: '#FF8818', fontSize: 15, flexShrink: 0 }} />
        <Typography variant="body2" sx={{ fontWeight: level === 0 ? 600 : 400, flex: 1 }}>{node.name}</Typography>
        <Chip label={node.count} size="small" sx={{ height: 18, fontSize: 11, '& .MuiChip-label': { px: 0.75 } }} />
      </Stack>
      {open && node.children?.map(child => <TreeNode key={child.id} node={child} level={level + 1} selectedDocId={selectedDocId} onSelect={onSelect} />)}
      {open && !hasChildren && folderDocs.map(doc => (
        <Stack key={doc.id} direction="row" alignItems="center" gap={1.5}
          onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.type, pages: doc.pages, size: doc.size })}
          sx={{ px: 2, py: 0.75, pl: 2 + (level + 1) * 3, borderRadius: 1, cursor: 'pointer', bgcolor: selectedDocId === doc.id ? 'action.selected' : 'transparent', '&:hover': { bgcolor: selectedDocId === doc.id ? 'action.focus' : 'action.hover' } }}
        >
          <FontAwesomeIcon icon={FILE_ICON_MAP[doc.type]} style={{ color: TYPE_COLORS[doc.type], fontSize: 13, flexShrink: 0 }} />
          <Typography variant="body2" sx={{ flex: 1, fontSize: 13 }}>{doc.name}</Typography>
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
          <Link underline="hover" color="text.secondary" href="#" sx={{ fontSize: 12 }}>Project Lighthouse</Link>
          <Typography color="text.primary" sx={{ fontSize: 12 }}>Documents</Typography>
        </Breadcrumbs>
      </Box>

      <Divider sx={{ mx: 3, mt: 1.5 }} />

      <Stack direction="row" alignItems="center" gap={1.5} sx={{ px: 3, py: 1.5, flexWrap: 'wrap' }}>
        <TextField
          size="small" placeholder="Search documents…" value={search}
          onChange={(e) => setSearch(e.target.value)} sx={{ width: 240 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, color: '#868684' }} /></InputAdornment> } }}
        />
        <Box sx={{ flex: 1 }} />
        <Tooltip title="Sort"><IconButton size="small"><FontAwesomeIcon icon={faSortAmountDown} style={{ fontSize: 15 }} /></IconButton></Tooltip>
        <Tooltip title="Filter"><IconButton size="small"><FontAwesomeIcon icon={faSliders} style={{ fontSize: 15 }} /></IconButton></Tooltip>
        <Divider orientation="vertical" flexItem />
        <ToggleButtonGroup value={view} exclusive size="small" onChange={(_, v) => v && setView(v)} sx={{ '& .MuiToggleButton-root': { px: 1.25, py: 0.5, border: '1px solid', borderColor: 'divider' } }}>
          <ToggleButton value="list"><Tooltip title="List"><FontAwesomeIcon icon={faList} style={{ fontSize: 13 }} /></Tooltip></ToggleButton>
          <ToggleButton value="grid"><Tooltip title="Grid"><FontAwesomeIcon icon={faGripHorizontal} style={{ fontSize: 13 }} /></Tooltip></ToggleButton>
          <ToggleButton value="tree"><Tooltip title="Folder tree"><FontAwesomeIcon icon={faSitemap} style={{ fontSize: 13 }} /></Tooltip></ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Divider sx={{ mx: 3 }} />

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

type QASortField = 'priority' | 'category' | 'document';
type SortDir = 'asc' | 'desc';

function QAView({
  annotations,
  setAnnotations,
  onOpenDoc,
  jumpToId,
  onJumpDone,
}: {
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  onOpenDoc: (docId: string, docName: string, selectedText: string) => void;
  jumpToId?: string | null;
  onJumpDone?: () => void;
}) {
  const [search, setSearch]             = useState('');
  const [priorityOnly, setPriorityOnly] = useState(false);
  const [sortField, setSortField]       = useState<QASortField>('priority');
  const [sortDir, setSortDir]           = useState<SortDir>('desc');
  const [expandedId, setExpandedId]     = useState<string | null>(null);
  const [draft, setDraft]               = useState<Annotation | null>(null);
  const [newForm, setNewForm]           = useState<{ noteText: string; category: string; highPriority: boolean } | null>(null);

  const handleToggle = (q: Annotation) => {
    if (expandedId === q.id) {
      setExpandedId(null);
      setDraft(null);
    } else {
      setExpandedId(q.id);
      setDraft(null);
      if (q.docId) onOpenDoc(q.docId, q.docName, q.selectedText);
    }
  };

  const handleSaveNew = () => {
    if (!newForm || !newForm.noteText.trim()) return;
    const newAnnotation: Annotation = {
      id: `ann-${Date.now()}`,
      type: 'question',
      selectedText: '',
      note: newForm.noteText,
      page: 1,
      docId: '',
      docName: '',
      category: newForm.category || 'General',
      highPriority: newForm.highPriority,
    };
    setAnnotations(prev => [...prev, newAnnotation]);
    setNewForm(null);
  };

  const handleSave = () => {
    if (!draft) return;
    setAnnotations(prev => prev.map(a => a.id === draft.id ? draft : a));
    setDraft(null); // return to read outline, keep expanded
  };

  const handleSort = (field: QASortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  // Jump-to from search dialog
  useEffect(() => {
    if (!jumpToId) return;
    setExpandedId(jumpToId);
    setDraft(null);
    const ann = annotations.find(a => a.id === jumpToId);
    if (ann?.docId) onOpenDoc(ann.docId, ann.docName, ann.selectedText);
    onJumpDone?.();
  }, [jumpToId]); // eslint-disable-line react-hooks/exhaustive-deps

  const questions = annotations
    .filter(a => a.type === 'question')
    .filter(q => !priorityOnly || q.highPriority)
    .filter(q => {
      if (!search) return true;
      const s = search.toLowerCase();
      return q.note.toLowerCase().includes(s) ||
        q.selectedText.toLowerCase().includes(s) ||
        q.docName.toLowerCase().includes(s) ||
        (q.category ?? '').toLowerCase().includes(s);
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortField === 'priority') cmp = (b.highPriority ? 1 : 0) - (a.highPriority ? 1 : 0);
      else if (sortField === 'category') cmp = (a.category ?? '').localeCompare(b.category ?? '');
      else if (sortField === 'document') cmp = a.docName.localeCompare(b.docName);
      return sortDir === 'asc' ? -cmp : cmp;
    });

  const totalQuestions = annotations.filter(a => a.type === 'question').length;

  const SortIcon = ({ field }: { field: QASortField }) => {
    if (sortField !== field) return <FontAwesomeIcon icon={faSortAmountDown} style={{ fontSize: 10, opacity: 0.3 }} />;
    return <FontAwesomeIcon icon={faSortAmountDown} style={{ fontSize: 10, opacity: 0.8, transform: sortDir === 'asc' ? 'scaleY(-1)' : 'none' }} />;
  };

  const getDocFileType = (name: string): FileType => {
    const ext = (name.split('.').pop() ?? '').toLowerCase();
    if (['xlsx', 'xls'].includes(ext)) return 'excel';
    if (ext === 'pdf') return 'pdf';
    if (['pptx', 'ppt'].includes(ext)) return 'powerpoint';
    if (['docx', 'doc'].includes(ext)) return 'word';
    if (ext === 'zip') return 'zip';
    return 'other';
  };

  return (
    <Box sx={{ bgcolor: 'background.defaultAlt', minHeight: '100%' }}>
      {/* Toolbar */}
      <Stack direction="row" alignItems="center" gap={1.5} sx={{ px: 3, py: 1.5, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider', flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search questions…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ width: 260 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, color: '#868684' }} /></InputAdornment> } }}
        />
        <Chip
          label="High priority"
          size="small"
          onClick={() => setPriorityOnly(v => !v)}
          sx={{
            fontWeight: 600,
            fontSize: 11,
            cursor: 'pointer',
            bgcolor: priorityOnly ? 'warning.main' : 'transparent',
            color: priorityOnly ? 'warning.contrastText' : 'text.secondary',
            border: '1px solid',
            borderColor: priorityOnly ? 'warning.main' : 'divider',
          }}
        />
        <Box sx={{ flex: 1 }} />
        <Typography variant="caption" color="text.disabled">
          {questions.length} of {totalQuestions} question{totalQuestions !== 1 ? 's' : ''}
        </Typography>
        <Button
          size="small"
          variant="contained"
          disableElevation
          startIcon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 11 }} />}
          onClick={() => setNewForm(f => f ? null : { noteText: '', category: '', highPriority: false })}
          sx={{ fontSize: 11, py: 0.5, px: 1.5, textTransform: 'none' }}
        >
          Ask a question
        </Button>
      </Stack>

      {/* New general question form */}
      <Collapse in={newForm !== null}>
        {newForm && (
          <Box sx={{ px: 3, py: 2.5, bgcolor: 'background.paper', borderBottom: '2px solid', borderColor: 'primary.light' }}>
            <Stack spacing={2}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box sx={{ fontSize: 13, color: '#2979FF' }}><FontAwesomeIcon icon={faCircleQuestion} /></Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>New question</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>— not tied to a specific document or passage</Typography>
              </Stack>
              <TextField
                fullWidth
                multiline
                minRows={2}
                autoFocus
                placeholder="Ask the deal team anything about this transaction…"
                value={newForm.noteText}
                onChange={e => setNewForm(f => f ? { ...f, noteText: e.target.value } : f)}
                size="small"
                sx={{ bgcolor: 'background.paper' }}
              />
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Select
                  size="small"
                  displayEmpty
                  value={newForm.category}
                  onChange={(e: SelectChangeEvent) => setNewForm(f => f ? { ...f, category: e.target.value } : f)}
                  sx={{ minWidth: 160, bgcolor: 'background.paper', fontSize: 13 }}
                >
                  <MenuItem value="" sx={{ fontSize: 13, color: 'text.disabled' }}>Category (optional)…</MenuItem>
                  {Object.keys(categoryMeta).map(cat => (
                    <MenuItem key={cat} value={cat} sx={{ fontSize: 13 }}>{cat}</MenuItem>
                  ))}
                </Select>
                <Chip
                  label="High priority"
                  size="small"
                  onClick={() => setNewForm(f => f ? { ...f, highPriority: !f.highPriority } : f)}
                  sx={{
                    cursor: 'pointer', fontWeight: 600, fontSize: 11,
                    bgcolor: newForm.highPriority ? 'warning.main' : 'background.paper',
                    color: newForm.highPriority ? 'warning.contrastText' : 'text.secondary',
                    border: '1px solid', borderColor: newForm.highPriority ? 'warning.main' : 'divider',
                  }}
                />
                <Box sx={{ flex: 1 }} />
                <Button size="small" onClick={() => setNewForm(null)} sx={{ color: 'text.secondary', fontSize: 12 }}>Cancel</Button>
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  disabled={!newForm.noteText.trim()}
                  onClick={handleSaveNew}
                  sx={{ fontSize: 12, py: 0.5, px: 1.5 }}
                >
                  Send question
                </Button>
              </Stack>
            </Stack>
          </Box>
        )}
      </Collapse>

      {/* Table */}
      <Box sx={{ px: 3, py: 2 }}>
        {questions.length === 0 ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 240, bgcolor: 'background.paper', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="body2" color="text.disabled" sx={{ textAlign: 'center' }}>
              {search || priorityOnly ? 'No questions match your filters.' : 'No questions yet — highlight text in any document to ask the deal team.'}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'background.defaultAlt', '& th': { py: 1.25, fontSize: 11, fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid', borderBottomColor: 'divider' }, '& th:first-of-type': { borderLeft: '3px solid transparent' } }}>
                  <TableCell sx={{ width: 36, pl: 2 }}>
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('priority')}>
                      <span>Pri</span><SortIcon field="priority" />
                    </Stack>
                  </TableCell>
                  <TableCell>Question</TableCell>
                  <TableCell sx={{ width: 130 }}>
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('category')}>
                      <span>Category</span><SortIcon field="category" />
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ width: 220 }}>
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('document')}>
                      <span>Document</span><SortIcon field="document" />
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ width: 44, pr: 1 }} />
                </TableRow>
              </TableHead>
              <TableBody>
                {questions.flatMap((q, i) => {
                  const catColor = q.category ? (categoryMeta[q.category]?.color ?? '#6A6A69') : '#6A6A69';
                  const isExpanded = expandedId === q.id;
                  const isLast = i === questions.length - 1;
                  return [
                    // ── Summary row ──────────────────────────────────────────
                    <TableRow
                      key={`${q.id}-row`}
                      onClick={() => handleToggle(q)}
                      sx={{
                        cursor: 'pointer',
                        bgcolor: isExpanded ? 'primary.50' : (i % 2 ? 'background.defaultAlt' : 'background.paper'),
                        '&:hover': { bgcolor: isExpanded ? 'primary.50' : 'action.hover' },
                        '& td': { py: 1.25, verticalAlign: 'middle', borderBottom: (isExpanded || (!isExpanded && !isLast)) ? '1px solid' : 0, borderBottomColor: 'divider' },
                        '& td:first-of-type': { borderLeft: '3px solid', borderLeftColor: isExpanded ? 'primary.main' : 'transparent' },
                      }}
                    >
                      <TableCell sx={{ pl: 2, width: 36 }}>
                        {q.highPriority && (
                          <Tooltip title="High priority">
                            <Box sx={{ color: 'warning.main', fontSize: 13 }}>
                              <FontAwesomeIcon icon={faCircleDot} />
                            </Box>
                          </Tooltip>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.4, lineHeight: 1.4 }}>
                          {q.note.length > 120 ? q.note.slice(0, 117) + '…' : q.note}
                        </Typography>
                        {q.selectedText ? (
                          <Typography sx={{ fontSize: 11, fontStyle: 'italic', color: 'text.secondary' }}>
                            &ldquo;{q.selectedText.length > 100 ? q.selectedText.slice(0, 97) + '…' : q.selectedText}&rdquo;
                          </Typography>
                        ) : (
                          <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>General question</Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ width: 130 }}>
                        {q.category && (
                          <Chip label={q.category} size="small" sx={{ height: 18, fontSize: 10, fontWeight: 600, bgcolor: `${catColor}18`, color: catColor, '& .MuiChip-label': { px: 0.75 } }} />
                        )}
                      </TableCell>
                      <TableCell sx={{ width: 200 }}>
                        {q.docName ? (
                          <>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.4 }}>{q.docName}</Typography>
                            <Typography variant="caption" color="text.disabled">p. {q.page}</Typography>
                          </>
                        ) : (
                          <Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic' }}>No document</Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ width: 44, pr: 1 }}>
                        <Box sx={{ color: 'text.disabled', fontSize: 11, transition: 'transform 200ms', transform: isExpanded ? 'rotate(180deg)' : 'none' }}>
                          <FontAwesomeIcon icon={faChevronDown} />
                        </Box>
                      </TableCell>
                    </TableRow>,

                    // ── Inline expand ─────────────────────────────────────────
                    <TableRow key={`${q.id}-detail`} sx={{ '& td': { p: 0, border: 0 }, '& td:first-of-type': { borderLeft: '3px solid', borderLeftColor: 'primary.main' } }}>
                      <TableCell colSpan={5}>
                        <Collapse in={isExpanded} unmountOnExit>
                          {draft && draft.id === q.id ? (
                            /* ── Edit mode ─────────────────────────────────── */
                            <Box sx={{ px: 3, py: 2.5, bgcolor: 'primary.50', borderBottom: '2px solid', borderColor: 'primary.light' }}>
                              <Stack spacing={2}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Edit question</Typography>
                                <TextField
                                  fullWidth
                                  multiline
                                  minRows={3}
                                  value={draft.note}
                                  onChange={e => setDraft(d => d ? { ...d, note: e.target.value } : d)}
                                  onClick={e => e.stopPropagation()}
                                  placeholder="Type your question…"
                                  size="small"
                                  sx={{ bgcolor: 'background.paper' }}
                                />
                                <Stack direction="row" alignItems="center" spacing={1.5} onClick={e => e.stopPropagation()}>
                                  <Select
                                    size="small"
                                    value={draft.category ?? ''}
                                    onChange={(e: SelectChangeEvent) => setDraft(d => d ? { ...d, category: e.target.value } : d)}
                                    sx={{ minWidth: 140, bgcolor: 'background.paper', fontSize: 13 }}
                                  >
                                    {Object.keys(categoryMeta).map(cat => (
                                      <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                                    ))}
                                  </Select>
                                  <Chip
                                    label="High priority"
                                    size="small"
                                    onClick={() => setDraft(d => d ? { ...d, highPriority: !d.highPriority } : d)}
                                    sx={{
                                      cursor: 'pointer', fontWeight: 600, fontSize: 11,
                                      bgcolor: draft.highPriority ? 'warning.main' : 'background.paper',
                                      color: draft.highPriority ? 'warning.contrastText' : 'text.secondary',
                                      border: '1px solid', borderColor: draft.highPriority ? 'warning.main' : 'divider',
                                    }}
                                  />
                                  <Box sx={{ flex: 1 }} />
                                  <Button size="small" onClick={e => { e.stopPropagation(); setDraft(null); }} sx={{ color: 'text.secondary' }}>Cancel</Button>
                                  <Button size="small" variant="contained" disableElevation onClick={e => { e.stopPropagation(); handleSave(); }}>Save</Button>
                                </Stack>
                              </Stack>
                            </Box>
                          ) : (
                            /* ── Read outline ──────────────────────────────── */
                            <Box sx={{ bgcolor: 'primary.50', borderBottom: '2px solid', borderColor: 'primary.light' }}>

                              {/* Header: category + priority + status */}
                              <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 3, py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}>
                                {q.highPriority && (
                                  <Chip size="small" label="High priority"
                                    sx={{ height: 20, fontSize: 10, fontWeight: 600, bgcolor: 'warning.main', color: 'warning.contrastText', '& .MuiChip-label': { px: 0.75 } }} />
                                )}
                                {q.category && (
                                  <Chip size="small" label={q.category}
                                    sx={{ height: 20, fontSize: 10, fontWeight: 600, bgcolor: `${catColor}18`, color: catColor, '& .MuiChip-label': { px: 0.75 } }} />
                                )}
                                <Box sx={{ flex: 1 }} />
                                <Chip
                                  size="small"
                                  label={q.answered ? 'Answered' : 'Awaiting response'}
                                  onClick={e => { e.stopPropagation(); setAnnotations(prev => prev.map(a => a.id === q.id ? { ...a, answered: !a.answered } : a)); }}
                                  sx={{
                                    height: 20, fontSize: 10, fontWeight: 600, cursor: 'pointer',
                                    bgcolor: q.answered ? 'rgba(5,150,105,0.08)' : 'action.hover',
                                    color: q.answered ? '#059669' : 'text.secondary',
                                    border: '1px solid',
                                    borderColor: q.answered ? 'rgba(5,150,105,0.3)' : 'divider',
                                    '& .MuiChip-label': { px: 0.75 },
                                  }}
                                />
                              </Stack>

                              {/* Question text */}
                              <Box sx={{ px: 3, pt: 2, pb: 1.75 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', mb: 1 }}>
                                  Question
                                </Typography>
                                <Typography sx={{ fontSize: 13.5, lineHeight: 1.65, color: 'text.primary' }}>
                                  {q.note}
                                </Typography>
                              </Box>

                              {/* Context: referenced passage + source */}
                              {q.docId ? (
                                <Box sx={{ px: 3, pt: 0, pb: 2 }}>
                                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', mb: 1 }}>
                                    Context
                                  </Typography>
                                  <Box sx={{ borderLeft: '3px solid', borderColor: 'primary.main', pl: 1.5, py: 0.5, mb: 1.25 }}>
                                    <Typography sx={{ fontSize: 12, fontStyle: 'italic', color: 'text.secondary', lineHeight: 1.6 }}>
                                      &ldquo;{q.selectedText}&rdquo;
                                    </Typography>
                                  </Box>
                                  <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                                    <Box sx={{ fontSize: 11, color: FILE_COLOR_MAP[getDocFileType(q.docName)], flexShrink: 0 }}>
                                      <FontAwesomeIcon icon={FILE_ICON_MAP[getDocFileType(q.docName)]} />
                                    </Box>
                                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary', lineHeight: 1.4 }}>{q.docName}</Typography>
                                    <Typography sx={{ fontSize: 11, color: 'text.disabled', flexShrink: 0 }}>· p. {q.page}</Typography>
                                    <Button
                                      size="small"
                                      variant="text"
                                      endIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 9 }} />}
                                      onClick={e => { e.stopPropagation(); onOpenDoc(q.docId, q.docName, q.selectedText); }}
                                      sx={{ fontSize: 11, py: 0.25, px: 0.75, minWidth: 0, textTransform: 'none', flexShrink: 0 }}
                                    >
                                      Open
                                    </Button>
                                  </Stack>
                                </Box>
                              ) : (
                                <Box sx={{ px: 3, pb: 2 }}>
                                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', mb: 1 }}>
                                    Context
                                  </Typography>
                                  <Stack direction="row" alignItems="center" spacing={1}>
                                    <Box sx={{ fontSize: 11, color: 'text.disabled' }}><FontAwesomeIcon icon={faCircleQuestion} /></Box>
                                    <Typography sx={{ fontSize: 12, color: 'text.disabled', fontStyle: 'italic' }}>
                                      General question — not tied to a specific document or passage
                                    </Typography>
                                  </Stack>
                                </Box>
                              )}

                              {/* Response */}
                              <Box sx={{ px: 3, pb: 2 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', mb: 1 }}>
                                  Response
                                </Typography>
                                {q.answered ? (
                                  <Box sx={{ bgcolor: 'rgba(5,150,105,0.07)', border: '1px solid rgba(5,150,105,0.25)', borderRadius: 1, px: 1.75, py: 1.25 }}>
                                    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.5 }}>
                                      <Box sx={{ fontSize: 12, color: '#059669' }}><FontAwesomeIcon icon={faCircleCheck} /></Box>
                                      <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#059669' }}>Answered by deal team</Typography>
                                    </Stack>
                                    <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
                                      Response provided and marked as resolved. Review the referenced document for full context.
                                    </Typography>
                                  </Box>
                                ) : (
                                  <Stack direction="row" alignItems="center" spacing={1}>
                                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
                                    <Typography sx={{ fontSize: 12, color: 'text.disabled', fontStyle: 'italic' }}>
                                      Awaiting response from deal team
                                    </Typography>
                                  </Stack>
                                )}
                              </Box>

                              {/* Actions */}
                              <Box sx={{ px: 3, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                                <Stack direction="row" alignItems="center" spacing={1} onClick={e => e.stopPropagation()}>
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<FontAwesomeIcon icon={faPen} style={{ fontSize: 10 }} />}
                                    onClick={e => { e.stopPropagation(); setDraft({ ...q }); }}
                                    sx={{ fontSize: 11, py: 0.4, px: 1.25, textTransform: 'none' }}
                                  >
                                    Edit
                                  </Button>
                                  {q.docId && (
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      endIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 10 }} />}
                                      onClick={e => { e.stopPropagation(); onOpenDoc(q.docId, q.docName, q.selectedText); }}
                                      sx={{ fontSize: 11, py: 0.4, px: 1.25, textTransform: 'none' }}
                                    >
                                      Open doc
                                    </Button>
                                  )}
                                  <Box sx={{ flex: 1 }} />
                                  <Button
                                    size="small"
                                    color="error"
                                    sx={{ fontSize: 11, textTransform: 'none' }}
                                    onClick={e => { e.stopPropagation(); setAnnotations(prev => prev.filter(a => a.id !== q.id)); setExpandedId(null); setDraft(null); }}
                                  >
                                    Delete
                                  </Button>
                                  <Button
                                    size="small"
                                    sx={{ fontSize: 11, color: 'text.secondary', textTransform: 'none' }}
                                    onClick={e => { e.stopPropagation(); setExpandedId(null); setDraft(null); }}
                                  >
                                    Close
                                  </Button>
                                </Stack>
                              </Box>
                            </Box>
                          )}
                        </Collapse>
                      </TableCell>
                    </TableRow>,
                  ];
                })}
              </TableBody>
            </Table>
          </Box>
        )}
      </Box>
    </Box>
  );
}

// ── Search dialog ─────────────────────────────────────────────────────────────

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
}: {
  open: boolean;
  onClose: () => void;
  docs: DashDoc[];
  annotations: Annotation[];
  onSelectDoc: (doc: ViewerDoc) => void;
  onSelectQuestion: (ann: Annotation) => void;
}) {
  const [query, setQuery]       = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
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
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Escape') onClose(); }}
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

        {/* Empty state */}
        {!q && (
          <Box sx={{ px: 3, py: 3.5, textAlign: 'center' }}>
            <Typography sx={{ fontSize: 12.5, color: 'text.disabled', lineHeight: 1.6 }}>
              Search across all documents, Q&amp;A, and people in Project Lighthouse
            </Typography>
            <Stack direction="row" justifyContent="center" spacing={1.5} sx={{ mt: 2 }}>
              {['Finance', 'Legal', 'Tax'].map(cat => (
                <Box
                  key={cat}
                  onClick={() => setQuery(cat)}
                  sx={{
                    fontSize: 11, fontWeight: 500, cursor: 'pointer',
                    color: categoryMeta[cat]?.color ?? 'text.secondary',
                    bgcolor: `${categoryMeta[cat]?.color ?? '#888'}12`,
                    px: 1, py: 0.4, borderRadius: 1,
                    border: '1px solid', borderColor: `${categoryMeta[cat]?.color ?? '#888'}30`,
                    '&:hover': { bgcolor: `${categoryMeta[cat]?.color ?? '#888'}22` },
                  }}
                >
                  {cat}
                </Box>
              ))}
            </Stack>
          </Box>
        )}

        {/* No results */}
        {q && totalResults === 0 && !hasAi && (
          <Box sx={{ px: 3, py: 3, textAlign: 'center' }}>
            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
              No results for <strong>"{query}"</strong>
            </Typography>
          </Box>
        )}

        {/* AI answer */}
        {hasAi && (
          <Box sx={{ mx: 2, mt: 2, mb: 0.5, px: 2, py: 1.5, bgcolor: 'rgba(59,31,140,0.05)', border: '1px solid rgba(59,31,140,0.12)', borderRadius: 1.5 }}>
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
              <Box sx={{ fontSize: 11, color: '#3B1F8C' }}><FontAwesomeIcon icon={faSparkles} /></Box>
              <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#3B1F8C', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Blueflame AI
              </Typography>
            </Stack>
            {aiThinking ? (
              <Stack direction="row" alignItems="center" spacing={1}>
                <CircularProgress size={11} sx={{ color: '#3B1F8C' }} />
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Searching Project Lighthouse…</Typography>
              </Stack>
            ) : (
              <Typography sx={{ fontSize: 12.5, color: 'text.primary', lineHeight: 1.65 }}>{aiAnswer}</Typography>
            )}
          </Box>
        )}

        {/* Documents */}
        {docResults.length > 0 && (
          <Box sx={{ pt: hasAi ? 1.5 : 1.5, pb: 1 }}>
            <Typography sx={{ px: 2.5, pb: 0.5, fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              Documents · {docResults.length}
            </Typography>
            {docResults.map(doc => (
              <Stack
                key={doc.id}
                direction="row"
                alignItems="center"
                spacing={1.5}
                onClick={() => {
                  onSelectDoc({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` });
                  onClose();
                }}
                sx={{ px: 2.5, py: 0.875, cursor: 'pointer', transition: 'background-color 100ms', '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 14, width: 18, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {doc.name}
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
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
            <Typography sx={{ px: 2.5, pb: 0.5, fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              Q&amp;A · {qaResults.length}
            </Typography>
            {qaResults.map(ann => (
              <Stack
                key={ann.id}
                direction="row"
                alignItems="flex-start"
                spacing={1.5}
                onClick={() => { onSelectQuestion(ann); onClose(); }}
                sx={{ px: 2.5, py: 0.875, cursor: 'pointer', transition: 'background-color 100ms', '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Box sx={{ color: '#2979FF', fontSize: 13, width: 18, display: 'flex', justifyContent: 'center', flexShrink: 0, mt: 0.25 }}>
                  <FontAwesomeIcon icon={faCircleQuestion} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {ann.note}
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.25 }}>
                    <Typography sx={{ fontSize: 11, color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ann.docName || 'No document'}
                    </Typography>
                    <Chip
                      size="small"
                      label={ann.answered ? 'Answered' : 'Awaiting'}
                      sx={{
                        height: 14, fontSize: 9, fontWeight: 600, flexShrink: 0,
                        bgcolor: ann.answered ? 'rgba(5,150,105,0.08)' : 'action.hover',
                        color: ann.answered ? '#059669' : 'text.secondary',
                        '& .MuiChip-label': { px: 0.5 },
                      }}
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
            <Typography sx={{ px: 2.5, pb: 0.5, fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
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
                  <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{p.name}</Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{p.role}</Typography>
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
          <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>
            {!q ? 'Type to search' : totalResults > 0 ? `${totalResults} result${totalResults !== 1 ? 's' : ''}` : 'No results'}
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Box sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', px: 0.75, py: 0.2, borderRadius: 0.5 }}>↵</Box>
            <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>open</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Box sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', px: 0.75, py: 0.2, borderRadius: 0.5 }}>Esc</Box>
            <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>close</Typography>
          </Stack>
        </Stack>
      </Box>
    </Dialog>
  );
}

// ── Conclusions view ──────────────────────────────────────────────────────────

function flattenDocIndices(nodes: DashTreeNode[], acc: Record<string, string> = {}): Record<string, string> {
  for (const node of nodes) {
    if (node.kind === 'doc') acc[node.docId] = node.index;
    else flattenDocIndices(node.children, acc);
  }
  return acc;
}

function ConclusionsView({
  annotations,
  summary,
  onSummaryChange,
  workstreamNotes,
  onWorkstreamNoteChange,
  onOpenAnnotation,
  onOpenDoc,
  docs,
  tree,
}: {
  annotations: Annotation[];
  summary: string;
  onSummaryChange: (v: string) => void;
  workstreamNotes: Record<string, string>;
  onWorkstreamNoteChange: (cat: string, v: string) => void;
  onOpenAnnotation: (ann: Annotation) => void;
  onOpenDoc: (doc: DashDoc) => void;
  docs: DashDoc[];
  tree: DashFolderNode[];
}) {
  const docCategoryMap = Object.fromEntries(docs.map(d => [d.id, d.category]));
  const docIndexMap = flattenDocIndices(tree);
  const [openCats, setOpenCats] = useState<Record<string, boolean>>({});
  const toggleCat = (cat: string) => setOpenCats(p => ({ ...p, [cat]: !p[cat] }));
  const [openDocLists, setOpenDocLists] = useState<Record<string, boolean>>({});
  const toggleDocList = (cat: string) => setOpenDocLists(p => ({ ...p, [cat]: !p[cat] }));
  const [presentationDialogOpen, setPresentationDialogOpen] = useState(false);

  return (
    <Box sx={{ bgcolor: 'background.defaultAlt', minHeight: '100%', p: 4 }}>
      <Stack spacing={3}>

        {/* Top action bar */}
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack spacing={0.25}>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>Diligence Report</Typography>
            <Typography variant="caption" color="text.secondary">Compile your findings into a shareable deliverable</Typography>
          </Stack>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<FontAwesomeIcon icon={faArrowDownToLine} style={{ fontSize: 11 }} />}
              sx={{ fontSize: 12, color: 'text.secondary', borderColor: 'divider' }}
            >
              Export PDF
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<FontAwesomeIcon icon={faFilePowerpoint} style={{ fontSize: 11 }} />}
              disableElevation
              onClick={() => setPresentationDialogOpen(true)}
              sx={{ fontSize: 12, bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
            >
              Create Presentation
            </Button>
          </Stack>
        </Stack>

        {/* Create Presentation dialog */}
        <Dialog open={presentationDialogOpen} onClose={() => setPresentationDialogOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
          <DialogTitle sx={{ pb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Create Presentation</Typography>
            <Typography variant="caption" color="text.secondary">Choose a format to export your diligence report</Typography>
          </DialogTitle>
          <DialogContent sx={{ pb: 3 }}>
            <Stack spacing={1}>
              {[
                {
                  label: 'PowerPoint',
                  sublabel: '.pptx — Microsoft Office',
                  icon: (
                    <Box sx={{ width: 36, height: 36, borderRadius: 1, bgcolor: '#C43E1C', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <FontAwesomeIcon icon={faFilePowerpoint} style={{ fontSize: 18, color: '#fff' }} />
                    </Box>
                  ),
                },
                {
                  label: 'Keynote',
                  sublabel: '.key — Apple Keynote',
                  icon: (
                    <Box sx={{ width: 36, height: 36, borderRadius: 1, background: 'linear-gradient(135deg, #2196F3 0%, #1565C0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="4" width="18" height="13" rx="1.5" fill="white" fillOpacity="0.25"/>
                        <rect x="3" y="4" width="18" height="13" rx="1.5" stroke="white" strokeWidth="1.5"/>
                        <line x1="9" y1="17" x2="9" y2="20" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                        <line x1="15" y1="17" x2="15" y2="20" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                        <line x1="7" y1="20" x2="17" y2="20" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                        <polygon points="10,7.5 10,13.5 15,10.5" fill="white"/>
                      </svg>
                    </Box>
                  ),
                },
                {
                  label: 'Canva',
                  sublabel: 'Open and edit in Canva',
                  icon: (
                    <Box sx={{ width: 36, height: 36, borderRadius: 1, bgcolor: '#00C4CC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l7 4.5-7 4.5z"/>
                      </svg>
                    </Box>
                  ),
                },
                {
                  label: 'Google Slides',
                  sublabel: 'Open in Google Workspace',
                  icon: (
                    <Box sx={{ width: 36, height: 36, borderRadius: 1, bgcolor: '#FBBC04', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <rect x="4" y="4" width="16" height="16" rx="1.5" fill="white" fillOpacity="0.3"/>
                        <rect x="4" y="4" width="16" height="16" rx="1.5" stroke="white" strokeWidth="1.5"/>
                        <rect x="7" y="8" width="10" height="1.5" rx="0.75" fill="white"/>
                        <rect x="7" y="11" width="7" height="1.5" rx="0.75" fill="white"/>
                        <rect x="7" y="14" width="8.5" height="1.5" rx="0.75" fill="white"/>
                      </svg>
                    </Box>
                  ),
                },
                {
                  label: 'PDF',
                  sublabel: '.pdf — Print-ready export',
                  icon: (
                    <Box sx={{ width: 36, height: 36, borderRadius: 1, bgcolor: '#E53935', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 18, color: '#fff' }} />
                    </Box>
                  ),
                },
              ].map(({ label, sublabel, icon }) => (
                <Box
                  key={label}
                  onClick={() => setPresentationDialogOpen(false)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    p: 1.25, borderRadius: 1.5, cursor: 'pointer',
                    border: '1px solid', borderColor: 'divider',
                    transition: 'border-color 120ms, box-shadow 120ms',
                    '&:hover': { borderColor: 'primary.main', boxShadow: '0 0 0 1px', boxShadowColor: 'primary.main', bgcolor: 'primary.50' },
                  }}
                >
                  {icon}
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{label}</Typography>
                    <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{sublabel}</Typography>
                  </Box>
                  <Box sx={{ flex: 1 }} />
                  <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 12, opacity: 0.3 }} />
                </Box>
              ))}
            </Stack>
          </DialogContent>
        </Dialog>

        {/* Executive Summary */}
        <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, p: 3 }}>
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Executive Summary</Typography>
            <Button
              size="small"
              startIcon={<FontAwesomeIcon icon={faSparkles} style={{ fontSize: 10 }} />}
              sx={{ fontSize: 11, py: 0.25, px: 0.875, minWidth: 0, color: 'primary.main', '&:hover': { bgcolor: 'primary.50' } }}
            >
              Auto-generate
            </Button>
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            Your overall impressions and top-level conclusions for this deal.
          </Typography>
          <TextField
            multiline
            minRows={4}
            fullWidth
            placeholder="e.g. Project Lighthouse presents a compelling acquisition target with strong NRR and commercial momentum, but warrants further diligence on the open IT security finding and NOL expiry risk…"
            value={summary}
            onChange={e => onSummaryChange(e.target.value)}
            sx={{ '& .MuiInputBase-input': { fontSize: 13, lineHeight: 1.6 } }}
          />
        </Box>

        {/* Findings by workstream */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>Findings by Workstream</Typography>

          <Stack spacing={2}>
            {Object.entries(categoryMeta).map(([cat, meta]) => {
              const catAnns = annotations.filter(a => docCategoryMap[a.docId] === cat);
              const catDocs = docs.filter(d => d.category === cat);
              const noteCount = catAnns.filter(a => a.type === 'comment').length;
              const questionCount = catAnns.filter(a => a.type === 'question').length;
              const isOpen = openCats[cat] !== false; // default open
              const isDocListOpen = !!openDocLists[cat];

              return (
                <Box key={cat} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}>
                  {/* Card header */}
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    onClick={() => toggleCat(cat)}
                    sx={{ px: 2.5, py: 1.5, cursor: 'pointer', bgcolor: 'background.defaultAlt', '&:hover': { bgcolor: 'action.hover' } }}
                  >
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: meta.color, flexShrink: 0 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, flex: 1 }}>{cat}</Typography>
                    {catDocs.length > 0 && (
                      <Chip label={`${catDocs.length} doc${catDocs.length > 1 ? 's' : ''}`} size="small" sx={{ height: 18, fontSize: 10, bgcolor: `${meta.color}18`, color: meta.color, fontWeight: 600 }} />
                    )}
                    {noteCount > 0 && (
                      <Chip label={`${noteCount} note${noteCount > 1 ? 's' : ''}`} size="small" sx={{ height: 18, fontSize: 10, bgcolor: '#F5A62320', color: '#F5A623', fontWeight: 600 }} />
                    )}
                    {questionCount > 0 && (
                      <Chip label={`${questionCount} Q`} size="small" sx={{ height: 18, fontSize: 10, bgcolor: '#2979FF20', color: '#2979FF', fontWeight: 600 }} />
                    )}
                    <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11, opacity: 0.5, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />
                  </Stack>

                  <Collapse in={isOpen}>
                    <Box sx={{ p: 2.5 }}>
                      <Stack spacing={2}>

                        {/* ── Your findings textarea ──────────────────────── */}
                        <Box>
                          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Your findings</Typography>
                            <Button
                              size="small"
                              startIcon={<FontAwesomeIcon icon={faSparkles} style={{ fontSize: 10 }} />}
                              sx={{ fontSize: 10, py: 0.25, px: 0.875, minWidth: 0, color: 'primary.main', '&:hover': { bgcolor: 'primary.50' } }}
                            >
                              Summarize {catDocs.length > 0 ? `${catDocs.length} doc${catDocs.length > 1 ? 's' : ''}` : 'docs'} in this section
                            </Button>
                          </Stack>
                          <TextField
                            multiline
                            minRows={2}
                            fullWidth
                            placeholder={`Key conclusions for the ${cat} workstream…`}
                            value={workstreamNotes[cat] ?? ''}
                            onChange={e => onWorkstreamNoteChange(cat, e.target.value)}
                            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
                          />
                        </Box>

                        {/* ── Documents in this section ────────────────────── */}
                        {catDocs.length > 0 && (
                          <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}>
                            {/* Section header / toggle */}
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                              onClick={() => toggleDocList(cat)}
                              sx={{ px: 1.5, py: 1, cursor: 'pointer', bgcolor: 'background.defaultAlt', '&:hover': { bgcolor: 'action.hover' }, userSelect: 'none' }}
                            >
                              <Box sx={{ fontSize: 11, color: meta.color, flexShrink: 0 }}>
                                <FontAwesomeIcon icon={faFolder} />
                              </Box>
                              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', flex: 1 }}>
                                Documents in this section
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 11 }}>
                                {catDocs.length}
                              </Typography>
                              <Box sx={{ fontSize: 10, color: 'text.disabled', transition: 'transform 150ms', transform: isDocListOpen ? 'rotate(180deg)' : 'none' }}>
                                <FontAwesomeIcon icon={faChevronDown} />
                              </Box>
                            </Stack>

                            {/* Expandable doc rows */}
                            <Collapse in={isDocListOpen}>
                              <Stack divider={<Box sx={{ borderTop: '1px solid', borderColor: 'divider' }} />}>
                                {catDocs.map(doc => (
                                  <Stack
                                    key={doc.id}
                                    direction="row"
                                    alignItems="center"
                                    spacing={1.25}
                                    onClick={() => onOpenDoc(doc)}
                                    sx={{
                                      px: 1.5, py: 0.875, cursor: 'pointer',
                                      transition: 'background-color 120ms',
                                      '&:hover': { bgcolor: 'action.hover' },
                                      '&:hover .report-doc-arrow': { opacity: 1 },
                                    }}
                                  >
                                    {/* File icon in type colour */}
                                    <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 13, width: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                                      <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
                                    </Box>

                                    {/* Name */}
                                    <Typography sx={{ fontSize: 12, fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'text.primary' }}>
                                      {doc.name}
                                    </Typography>

                                    {/* Sub-category label */}
                                    <Typography sx={{ fontSize: 10, color: 'text.disabled', flexShrink: 0, display: { xs: 'none', sm: 'block' }, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      {doc.subCategory}
                                    </Typography>

                                    {/* Page count */}
                                    <Typography sx={{ fontSize: 10, color: 'text.disabled', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
                                      {doc.pages}p
                                    </Typography>

                                    {/* New badge */}
                                    {doc.isNew && (
                                      <Box sx={{ fontSize: 9, fontWeight: 700, color: 'primary.main', bgcolor: 'primary.50', px: 0.625, py: 0.125, borderRadius: 0.5, flexShrink: 0, letterSpacing: '0.03em' }}>
                                        NEW
                                      </Box>
                                    )}

                                    {/* Open arrow — reveals on hover */}
                                    <Box className="report-doc-arrow" sx={{ opacity: 0, fontSize: 9, color: 'text.disabled', flexShrink: 0, transition: 'opacity 120ms' }}>
                                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                                    </Box>
                                  </Stack>
                                ))}
                              </Stack>
                            </Collapse>
                          </Box>
                        )}

                        {/* ── Referenced annotations ───────────────────────── */}
                        {catAnns.length > 0 && (
                          <Box>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 1 }}>Referenced annotations</Typography>
                            <Stack spacing={1}>
                              {catAnns.map(ann => (
                                <Box
                                  key={ann.id}
                                  onClick={() => onOpenAnnotation(ann)}
                                  sx={{
                                    display: 'flex', gap: 0,
                                    borderRadius: 1, overflow: 'hidden',
                                    border: '1px solid', borderColor: 'divider',
                                    bgcolor: 'background.defaultAlt',
                                    cursor: 'pointer',
                                    transition: 'border-color 150ms, box-shadow 150ms',
                                    '&:hover': { borderColor: 'primary.main', boxShadow: '0 0 0 1px', boxShadowColor: 'primary.main' },
                                  }}
                                >
                                  <Box sx={{ width: 3, flexShrink: 0, bgcolor: ann.type === 'comment' ? '#F5A623' : '#2979FF' }} />
                                  <Box sx={{ flex: 1, px: 1.5, py: 1.25 }}>
                                    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 0.5 }}>
                                      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                          {ann.docName}
                                        </Typography>
                                        {docIndexMap[ann.docId] && (
                                          <Typography sx={{ fontFamily: 'monospace', fontSize: 10, color: 'text.disabled', flexShrink: 0 }}>
                                            {docIndexMap[ann.docId]}
                                          </Typography>
                                        )}
                                      </Stack>
                                      <Tooltip title="Open in viewer">
                                        <Box sx={{ fontSize: 9, color: 'text.disabled', display: 'flex', alignItems: 'center', flexShrink: 0, ml: 1, mt: 0.25 }}>
                                          <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                                        </Box>
                                      </Tooltip>
                                    </Stack>
                                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75, flexWrap: 'wrap' }}>
                                      <Box sx={{ fontSize: 10, color: ann.type === 'comment' ? '#F5A623' : '#2979FF' }}>
                                        <FontAwesomeIcon icon={ann.type === 'comment' ? faNoteSticky : faCircleQuestion} />
                                      </Box>
                                      <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>
                                        {ann.type === 'comment' ? 'Note' : 'Question'} · p.{ann.page}
                                      </Typography>
                                      <Box sx={{ width: 3, height: 3, borderRadius: '50%', bgcolor: 'text.disabled', opacity: 0.4, flexShrink: 0 }} />
                                      <Typography variant="caption" sx={{ fontSize: 10, color: meta.color, bgcolor: `${meta.color}18`, px: 0.75, py: 0.125, borderRadius: 0.5, fontWeight: 500 }}>
                                        {cat}
                                      </Typography>
                                      {ann.type === 'question' && ann.answered && (
                                        <Chip label="Answered" size="small" sx={{ height: 14, fontSize: 9, bgcolor: 'success.light', color: 'success.dark', fontWeight: 600, '& .MuiChip-label': { px: 0.75 } }} />
                                      )}
                                      {ann.type === 'question' && ann.highPriority && (
                                        <Chip label="Priority" size="small" sx={{ height: 14, fontSize: 9, bgcolor: 'error.light', color: 'error.dark', fontWeight: 600, '& .MuiChip-label': { px: 0.75 } }} />
                                      )}
                                    </Stack>
                                    {ann.selectedText ? (
                                      <Typography sx={{ fontSize: 10, fontStyle: 'italic', color: 'text.secondary', mb: 0.5 }}>
                                        &ldquo;{ann.selectedText.length > 80 ? ann.selectedText.slice(0, 77) + '…' : ann.selectedText}&rdquo;
                                      </Typography>
                                    ) : (
                                      <Typography sx={{ fontSize: 9, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.04em', mb: 0.5 }}>General</Typography>
                                    )}
                                    <Typography sx={{ fontSize: 12, color: 'text.primary', lineHeight: 1.5 }}>{ann.note}</Typography>
                                    {ann.imageUrl && (
                                      <Box component="img" src={ann.imageUrl} sx={{ mt: 1, width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 1, border: '1px solid', borderColor: 'divider' }} />
                                    )}
                                  </Box>
                                </Box>
                              ))}
                            </Stack>
                          </Box>
                        )}

                        {catAnns.length === 0 && catDocs.length === 0 && (
                          <Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic' }}>No documents or annotations yet for this workstream.</Typography>
                        )}

                      </Stack>
                    </Box>
                  </Collapse>
                </Box>
              );
            })}
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

// Seed annotations — lifted to top-level state initial value
const BIG_DEAL_SEED_ANNOTATIONS: Annotation[] = [
  // Financial — 8 questions
  { id:'bq-1',  type:'question', selectedText:'revenue grew 18% year-over-year', note:'Can you split the 18% growth between organic expansion and upsell of existing customers vs. new logo acquisition? Specifically want to understand how much is at risk if the top-10 cohort churns post-close.', page:3, docId:'bd1', docName:'Q1 2026 Financial Model — Final.xlsx', category:'Finance', highPriority:true },
  { id:'bq-2',  type:'question', selectedText:'EBITDA margin of 24%', note:'The 24% EBITDA margin appears to exclude $4.1M in stock-based compensation. Can you provide a reconciliation that walks from GAAP operating income to the adjusted EBITDA figure used in the model?', page:1, docId:'bd4', docName:'EBITDA Bridge 2023–2025.xlsx', category:'Finance', highPriority:true },
  { id:'bq-3',  type:'question', selectedText:'net revenue retention of 118%', note:'NRR of 118% is strong, but please provide a cohort breakdown by vintage year and segment (enterprise vs. mid-market). Is expansion driven primarily by upsell or by price escalators in the contracts?', page:2, docId:'bd15', docName:'Net Revenue Retention Analysis.xlsx', category:'Finance', highPriority:false },
  { id:'bq-4',  type:'question', selectedText:'accounts receivable days outstanding of 52', note:'DSO of 52 days is above the 38-day industry median. What portion of AR is over 90 days and has a reserve been established? Please provide an aging schedule by customer.', page:1, docId:'bd22', docName:'Accounts Receivable Aging Report.xlsx', category:'Finance', highPriority:false },
  { id:'bq-5',  type:'question', selectedText:'total debt of $47.2 million', note:'Please confirm the full debt waterfall including any PIK instruments, revolver draws, and off-balance-sheet commitments not reflected in the schedule. Are there any change-of-control provisions that accelerate this debt?', page:1, docId:'bd14', docName:'Debt Schedule — Current.xlsx', category:'Finance', highPriority:true },
  { id:'bq-6',  type:'question', selectedText:'gross margin of 71%', note:'Gross margin has compressed 3 points from FY2023 to FY2025. Can you walk through the drivers? Specifically whether this is a mix shift toward lower-margin products or structural cost increases in COGS.', page:2, docId:'bd17', docName:'Gross Margin by Product Line.xlsx', category:'Finance', highPriority:false },
  { id:'bq-7',  type:'comment',  selectedText:'LTM free cash flow conversion of 68%', note:'Flag for model: FCF conversion is meaningfully below EBITDA margin — likely due to high capex and working capital build. Need to normalise for deal model.', page:4, docId:'bd28', docName:'Free Cash Flow Bridge FY2025.xlsx' },
  { id:'bq-8',  type:'question', selectedText:'customer lifetime value to CAC ratio of 4.2x', note:'LTV/CAC of 4.2x looks healthy, but the payback period footnote references an 18-month assumption. Can you provide sensitivity on this ratio at 12 and 24-month payback horizons?', page:3, docId:'bd26', docName:'Unit Economics Analysis.xlsx', category:'Finance', highPriority:false },
  // Commercial — 7 questions
  { id:'bq-9',  type:'question', selectedText:'top 3 customers represent 31% of ARR', note:'Customer concentration is a concern — can you confirm whether any of the top 3 have renewal dates within 12 months of the anticipated close? Have any indicated intent not to renew?', page:1, docId:'bd35', docName:'Top 20 Customer Profiles.pdf', category:'Marketing and Sales', highPriority:true },
  { id:'bq-10', type:'question', selectedText:'annual gross churn of 8.3%', note:'Gross churn of 8.3% is above the 6% SaaS benchmark for this segment. Is the churn concentrated in a particular product line, vertical, or contract vintage? Has there been any acceleration in the last two quarters?', page:2, docId:'bd43', docName:'Customer Churn Analysis 2025.xlsx', category:'Marketing and Sales', highPriority:true },
  { id:'bq-11', type:'question', selectedText:'pipeline coverage of 3.1x', note:'3.1x pipeline coverage — can you break this down by stage? Specifically want to understand what portion is in late-stage (stage 3+) versus early funnel. Also, what is the average sales cycle length by segment?', page:1, docId:'bd34', docName:'Sales Pipeline — Current.xlsx', category:'Marketing and Sales', highPriority:false },
  { id:'bq-12', type:'question', selectedText:'holds approximately 58% of the market', note:'The 58% market share figure references a third-party report from 2023. Has this been updated? The competitive landscape section references two new entrants not included in the prior analysis.', page:4, docId:'bd38', docName:'Market Share Analysis.pdf', category:'General Information', highPriority:false },
  { id:'bq-13', type:'comment',  selectedText:'win rate of 41% against primary competitor', note:'Win rate is decent but lower than management claimed in the CIM. Worth probing in management interview — ask whether they track displacement deals separately from greenfield.', page:3, docId:'bd47', docName:'Win/Loss Analysis H2 2025.pdf' },
  { id:'bq-14', type:'question', selectedText:'channel partners contribute 22% of new bookings', note:'For the 22% partner-sourced bookings, do we have the underlying reseller agreements? Specifically need to confirm there are no exclusivity clauses that would restrict our go-to-market post-acquisition.', page:2, docId:'bd55', docName:'Reseller Agreement — EMEA.pdf', category:'Operational Information', highPriority:false },
  { id:'bq-15', type:'question', selectedText:'average contract value increased 14% year-over-year', note:'ACV growth of 14% — how much of this is price vs. volume? Have there been any commitments to customers capping price increases post-close that we should be aware of?', page:1, docId:'bd39', docName:'Annual Recurring Revenue by Segment.xlsx', category:'Finance', highPriority:false },
  // Legal — 5 questions
  { id:'bq-16', type:'question', selectedText:'drag-along rights trigger at 60% shareholder vote', note:'The drag-along threshold of 60% — can you confirm who currently holds blocking positions? We need to model the scenarios under which a minority shareholder could obstruct the transaction.', page:12, docId:'bd64', docName:'Shareholder Agreement.pdf', category:'Legal', highPriority:true },
  { id:'bq-17', type:'question', selectedText:'one pending employment-related claim', note:'Please provide the full details on the pending employment claim referenced here — claimant, alleged basis, amount in dispute, and current status. Has outside counsel provided a reserve estimate?', page:3, docId:'bd79', docName:'Employment Litigation Summary.pdf', category:'Legal', highPriority:true },
  { id:'bq-18', type:'question', selectedText:'source code escrow arrangement', note:'The escrow arrangement — who is the escrow agent and under what conditions does it release? If this is a customer-facing obligation, does it survive the acquisition and does it bind us as successor?', page:8, docId:'bd84', docName:'Escrow Agreement — Draft.pdf', category:'Legal', highPriority:false },
  { id:'bq-19', type:'question', selectedText:'regulatory correspondence dated March 2025', note:'The March 2025 SEC correspondence — was this routine or did it raise substantive concerns? Has it been fully resolved? Any unresolved regulatory matters will need to be disclosed in the purchase agreement rep.', page:1, docId:'bd80', docName:'Regulatory Correspondence — SEC.pdf', category:'Legal', highPriority:false },
  { id:'bq-20', type:'question', selectedText:'perpetual license grant to customer', note:'This perpetual license grant survives termination of the master agreement. Can you confirm whether we have a complete inventory of all such grants? They may represent a material post-close obligation.', page:6, docId:'bd75', docName:'Software License Agreement — Enterprise.pdf', category:'Legal', highPriority:false },
  // Technology — 2 questions
  { id:'bq-21', type:'question', selectedText:'critical finding: unpatched CVEs in production environment', note:'Three unpatched critical CVEs are called out in this report. What is the current remediation timeline? If these remain open at close, we would expect an escrow holdback or price adjustment mechanism.', page:14, docId:'bd112', docName:'Penetration Test Report 2025.pdf', category:'Operational Information', highPriority:true },
  { id:'bq-22', type:'question', selectedText:'RTO of 4 hours and RPO of 1 hour', note:'The DR plan targets RTO of 4 hours and RPO of 1 hour. Has this been tested end-to-end within the past 12 months? Please provide the most recent test results and any gaps identified.', page:5, docId:'bd117', docName:'Disaster Recovery Plan.pdf', category:'Operational Information', highPriority:false },
  // Tax — 1 question
  { id:'bq-23', type:'question', selectedText:'transfer pricing methodology: comparable uncontrolled price', note:'The CUP methodology is applied to intercompany transactions with the Irish subsidiary. Has this been formally documented per local country requirements? Have there been any transfer pricing audits or inquiries in the past 5 years?', page:9, docId:'bd134', docName:'Transfer Pricing Study 2025.pdf', category:'Tax', highPriority:true, answered:true },
];

const SEED_ANNOTATIONS: Annotation[] = [
  {
    id: 'seed-1',
    type: 'comment',
    selectedText: 'thirty (30) days of receipt',
    note: 'Confirm this matches our standard 45-day payment terms',
    page: 1,
    docId: 'd7',
    docName: 'Customer Contract — Acme Corp.pdf',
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
  },
];

type Scenario = 'fresh' | 'active';
type DealSize = 'small' | 'big';

export default function ReviewerDashboard() {
  const [dealSize, setDealSize]           = useState<DealSize>('small');
  const [scenario, setScenario]           = useState<Scenario>('active');
  const [page, setPage]                   = useState<Page>('dashboard');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [selectedDoc, setSelectedDoc]     = useState<ViewerDoc | null>(null);
  const [viewerWidth, setViewerWidth]     = useState(() => Math.round(window.innerWidth * 0.5));
  const [conclusionSummary, setConclusionSummary]       = useState('');
  const [workstreamNotes, setWorkstreamNotes]           = useState<Record<string, string>>({});
  const [annotations, setAnnotations]     = useState<Annotation[]>(SEED_ANNOTATIONS);
  const [pendingHighlight, setPendingHighlight] = useState<string | null>(null);
  const [readDocIds, setReadDocIds]           = useState<Set<string>>(new Set(ACTIVE_READ_DOC_IDS));
  const [completedDocIds, setCompletedDocIds] = useState<Set<string>>(new Set(ACTIVE_COMPLETED_DOC_IDS));
  const [searchOpen, setSearchOpen]           = useState(false);
  const [pendingQAId, setPendingQAId]         = useState<string | null>(null);
  const [blueflameOn, setBlueflameOn]         = useState(false);
  const [blueflameDialog, setBlueflameDialog] = useState(false);
  const resizeStartX = useRef(0);
  const resizeStartW = useRef(0);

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

  // Active doc set + tree for the current deal size
  const activeDocs = dealSize === 'big' ? BIG_DEAL_DOCS : SMALL_DEAL_DOCS;
  const activeTree = dealSize === 'big' ? BIG_DEAL_TREE : DASH_TREE;

  // Sections are always live-derived from completedDocIds + active docs
  const sections = buildSections(completedDocIds, activeDocs);

  const seedAnnotations = (size: DealSize) =>
    size === 'big' ? BIG_DEAL_SEED_ANNOTATIONS : SEED_ANNOTATIONS;

  const switchDealSize = (next: DealSize) => {
    setDealSize(next);
    setScenario('active');
    setPage('dashboard');
    setSelectedDoc(null);
    setPendingHighlight(null);
    setBannerDismissed(false);
    setAnnotations(seedAnnotations(next));
    const activeIds = next === 'big' ? BIG_DEAL_ACTIVE_IDS : ACTIVE_COMPLETED_DOC_IDS;
    setReadDocIds(new Set(activeIds));
    setCompletedDocIds(new Set(activeIds));
  };

  const switchScenario = (next: Scenario) => {
    setScenario(next);
    setPage('dashboard');
    setSelectedDoc(null);
    setPendingHighlight(null);
    setBannerDismissed(false);
    setAnnotations(next === 'active' ? seedAnnotations(dealSize) : []);
    const activeIds = dealSize === 'big' ? BIG_DEAL_ACTIVE_IDS : ACTIVE_COMPLETED_DOC_IDS;
    setReadDocIds(next === 'active' ? new Set(activeIds) : new Set());
    setCompletedDocIds(next === 'active' ? new Set(activeIds) : new Set());
  };

  const toggleDocComplete = (docId: string) => {
    setCompletedDocIds(prev => {
      const next = new Set(prev);
      if (next.has(docId)) { next.delete(docId); }
      else { next.add(docId); setReadDocIds(r => new Set([...r, docId])); }
      return next;
    });
  };

  const toggleCategoryComplete = (cat: string, markDone: boolean) => {
    const catDocIds = activeDocs.filter(d => d.category === cat).map(d => d.id);
    setCompletedDocIds(prev => {
      const next = new Set(prev);
      catDocIds.forEach(id => markDone ? next.add(id) : next.delete(id));
      return next;
    });
    if (markDone) setReadDocIds(prev => new Set([...prev, ...catDocIds]));
  };

  const toggleDocsList = (ids: string[], markDone: boolean) => {
    setCompletedDocIds(prev => {
      const next = new Set(prev);
      ids.forEach(id => markDone ? next.add(id) : next.delete(id));
      return next;
    });
    if (markDone) setReadDocIds(prev => new Set([...prev, ...ids]));
  };

  const handleSelectDoc = (doc: ViewerDoc) => {
    setSelectedDoc(doc);
    setReadDocIds(prev => new Set([...prev, doc.id]));
  };

  const handleOpenDoc = (docId: string, _docName: string, selectedText: string) => {
    const dashDoc = activeDocs.find(d => d.id === docId);
    if (dashDoc) {
      handleSelectDoc({ id: dashDoc.id, name: dashDoc.name, fileType: dashDoc.fileType, pages: dashDoc.pages, size: `${dashDoc.sizeMb} MB` });
      setPendingHighlight(selectedText);
    }
  };

  const navItems = [
    { label: 'Dashboard',   icon: <FontAwesomeIcon icon={faChartBar} />,   active: page === 'dashboard',   onClick: () => setPage('dashboard') },
    // { label: 'Documents', icon: <FontAwesomeIcon icon={faFileLines} />, active: page === 'documents', onClick: () => setPage('documents') },
    { label: 'Q&A',         icon: <FontAwesomeIcon icon={faComments} />,   active: page === 'qa',          onClick: () => setPage('qa') },
    { label: 'Report',      icon: <FontAwesomeIcon icon={faLightbulb} />,  active: page === 'report', onClick: () => setPage('report') },
  ];

  const pageHeader = page === 'dashboard'
    ? { title: 'Project Lighthouse', description: 'Apex Capital Partners · Reviewer landing page' }
    : page === 'qa'
    ? { title: 'Q&A', description: 'Project Lighthouse · Questions for the deal team' }
    : page === 'report'
    ? { title: 'Diligence Report', description: 'Project Lighthouse · Your findings and takeaways' }
    : { title: 'Documents', description: `Project Lighthouse · ${DOCS.length} documents · 6 sections` };

  const dealSwitcher = (
    <Stack direction="row" alignItems="center" spacing={0.5}
      sx={{ bgcolor: 'action.hover', borderRadius: 1, p: '3px' }}>
      {(['small', 'big'] as DealSize[]).map((d) => (
        <Button
          key={d}
          size="small"
          onClick={() => switchDealSize(d)}
          disableElevation
          variant={dealSize === d ? 'contained' : 'text'}
          sx={{
            fontSize: 11,
            fontWeight: dealSize === d ? 600 : 400,
            px: 1.25,
            py: 0.4,
            minWidth: 0,
            textTransform: 'none',
            borderRadius: 0.75,
            color: dealSize === d ? undefined : 'text.secondary',
          }}
        >
          {d === 'small' ? 'Small Deal' : 'Big Deal'}
        </Button>
      ))}
    </Stack>
  );

  const scenarioSwitcher = (
    <Stack direction="row" alignItems="center" spacing={0.5}
      sx={{ bgcolor: 'action.hover', borderRadius: 1, p: '3px' }}>
      {(['fresh', 'active'] as Scenario[]).map((s) => (
        <Button
          key={s}
          size="small"
          onClick={() => switchScenario(s)}
          disableElevation
          variant={scenario === s ? 'contained' : 'text'}
          sx={{
            fontSize: 11,
            fontWeight: scenario === s ? 600 : 400,
            px: 1.25,
            py: 0.4,
            minWidth: 0,
            textTransform: 'none',
            borderRadius: 0.75,
            color: scenario === s ? undefined : 'text.secondary',
          }}
        >
          {s === 'fresh' ? 'New reviewer' : '58% reviewed'}
        </Button>
      ))}
    </Stack>
  );

  return (
    <DatasitePrototypeShell
      navItems={navItems}
      productName="Diligence"
      user={{ name: 'Irwin Fletcher', initials: 'IF' }}
      hideNotifications
      projectName="Project Lighthouse"
      onSearch={() => setSearchOpen(true)}
      topBarActions={(
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {dealSwitcher}
          {scenarioSwitcher}
          {/* Blueflame subscription toggle */}
          <Tooltip title={blueflameOn ? 'Blueflame subscription active' : 'Enable Blueflame subscription'} placement="bottom">
            <Stack direction="row" alignItems="center" spacing={0.5}
              sx={{ bgcolor: blueflameOn ? 'rgba(59,31,140,0.08)' : 'action.hover', border: '1px solid', borderColor: blueflameOn ? 'rgba(59,31,140,0.25)' : 'divider', borderRadius: 1, px: 1, py: '7px', transition: 'all 150ms' }}
            >
              <Box sx={{ fontSize: 10, color: blueflameOn ? '#3B1F8C' : 'text.disabled' }}>
                <FontAwesomeIcon icon={faSparkles} />
              </Box>
              <Typography sx={{ fontSize: 11, fontWeight: 600, color: blueflameOn ? '#3B1F8C' : 'text.secondary', whiteSpace: 'nowrap' }}>
                Blueflame
              </Typography>
              {/* Custom toggle — avoids MUI Switch internal padding quirks */}
              <Box
                onClick={() => { if (!blueflameOn) setBlueflameDialog(true); else setBlueflameOn(false); }}
                sx={{
                  ml: 0.5, width: 28, height: 16, borderRadius: 8, flexShrink: 0,
                  bgcolor: blueflameOn ? '#3B1F8C' : 'action.selected',
                  position: 'relative', cursor: 'pointer',
                  transition: 'background-color 200ms',
                }}
              >
                <Box sx={{
                  position: 'absolute',
                  top: 2, left: blueflameOn ? 12 : 2,
                  width: 12, height: 12, borderRadius: '50%',
                  bgcolor: 'white',
                  transition: 'left 180ms',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.3)',
                }} />
              </Box>
            </Stack>
          </Tooltip>
          <DatasiteAiButton />
          <DatasiteAppSwitcher />
        </Stack>
      )}
    >
      {/* Blueflame coming-soon dialog */}
      <Dialog open={blueflameDialog} onClose={() => { setBlueflameDialog(false); setBlueflameOn(false); }} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 2, overflow: 'hidden' } }}>
        <Box sx={{ background: 'linear-gradient(135deg, #1A0A3D 0%, #3B1F8C 60%, #5B2FA0 100%)', px: 3, pt: 3, pb: 2.5 }}>
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 15, color: 'rgba(255,255,255,0.9)' }} />
            </Box>
            <Typography sx={{ fontSize: 18, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>Blueflame</Typography>
            <Box sx={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.55)', bgcolor: 'rgba(255,255,255,0.1)', px: 0.75, py: 0.25, borderRadius: 0.5, letterSpacing: '0.06em', ml: 'auto !important', flexShrink: 0 }}>
              COMING SOON
            </Box>
          </Stack>
          <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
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
                  <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 7, color: '#3B1F8C' }} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{label}</Typography>
                  <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.4 }}>{desc}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </DialogContent>
        <Stack direction="row" justifyContent="flex-end" sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button size="small" variant="contained" disableElevation onClick={() => { setBlueflameDialog(false); setBlueflameOn(false); }}
            sx={{ bgcolor: '#3B1F8C', '&:hover': { bgcolor: '#2e177a' } }}>
            Okay
          </Button>
        </Stack>
      </Dialog>
      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        docs={activeDocs}
        annotations={annotations}
        onSelectDoc={(doc) => { handleSelectDoc(doc); setPage('documents'); }}
        onSelectQuestion={(ann) => { setPage('qa'); setPendingQAId(ann.id); }}
      />
      <Box sx={{ display: 'flex', height: 'calc(100vh - 60px)', overflow: 'hidden' }}>

        {/* Main scrollable area */}
        <Box sx={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
          <DatasitePageHeader {...pageHeader} />
          {page === 'dashboard' && (
            <DashboardView
              bannerDismissed={bannerDismissed}
              onDismissBanner={() => setBannerDismissed(true)}
              onNavigateDocs={() => setPage('documents')}
              selectedDocId={selectedDoc?.id ?? null}
              onSelect={handleSelectDoc}
              annotations={annotations}
              sections={sections}
              readDocIds={readDocIds}
              scenario={scenario}
              completedDocIds={completedDocIds}
              onToggleDoc={toggleDocComplete}
              onToggleCategory={toggleCategoryComplete}
              onToggleDocs={toggleDocsList}
              docs={activeDocs}
              tree={activeTree}
            />
          )}
          {page === 'documents' && (
            <DocumentsView selectedDocId={selectedDoc?.id ?? null} onSelect={handleSelectDoc} />
          )}
          {page === 'qa' && (
            <QAView
              annotations={annotations}
              setAnnotations={setAnnotations}
              onOpenDoc={handleOpenDoc}
              jumpToId={pendingQAId}
              onJumpDone={() => setPendingQAId(null)}
            />
          )}
          {page === 'report' && (
            <ConclusionsView
              annotations={annotations}
              summary={conclusionSummary}
              onSummaryChange={setConclusionSummary}
              workstreamNotes={workstreamNotes}
              onWorkstreamNoteChange={(cat, v) => setWorkstreamNotes(p => ({ ...p, [cat]: v }))}
              onOpenAnnotation={ann => handleOpenDoc(ann.docId, ann.docName, ann.selectedText)}
              onOpenDoc={doc => handleSelectDoc({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` })}
              docs={activeDocs}
              tree={activeTree}
            />
          )}
        </Box>

        {/* Resize handle + viewer panel */}
        {selectedDoc && (
          <>
            <Box
              onPointerDown={(e) => {
                resizeStartX.current = e.clientX;
                resizeStartW.current = viewerWidth;
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                e.preventDefault();
              }}
              onPointerMove={(e) => {
                if (!(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) return;
                const delta = resizeStartX.current - e.clientX;
                setViewerWidth(Math.max(300, Math.min(window.innerWidth - 80, resizeStartW.current + delta)));
              }}
              onPointerUp={(e) => {
                (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
              }}
              sx={{
                width: 5,
                flexShrink: 0,
                cursor: 'col-resize',
                bgcolor: 'divider',
                transition: 'background-color 150ms',
                '&:hover': { bgcolor: 'primary.main' },
                userSelect: 'none',
                touchAction: 'none',
              }}
            />
            <DocumentViewer
              key={selectedDoc.id}
              doc={selectedDoc}
              onClose={() => setSelectedDoc(null)}
              width={viewerWidth}
              annotations={annotations}
              setAnnotations={setAnnotations}
              pendingHighlight={pendingHighlight}
              onHighlightDone={() => setPendingHighlight(null)}
            />
          </>
        )}
      </Box>
    </DatasitePrototypeShell>
  );
}
