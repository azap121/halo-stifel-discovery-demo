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
  faPlus,
  faSitemap,
  faSliders,
  faSortAmountDown,
  faTrash,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { faChartBar } from '@fortawesome/pro-solid-svg-icons';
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
type Page      = 'dashboard' | 'documents' | 'qa';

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
  category?: string;
  highPriority?: boolean;
}

// ── Dashboard data ────────────────────────────────────────────────────────────

interface DashDoc {
  id: string;
  name: string;
  category: string;
  fileType: FileType;
  addedAt: string;
  isNew: boolean;
  pages: number;
  sizeMb: number;
}

const dashDocuments: DashDoc[] = [
  { id: 'd1',  name: 'Q1 2026 Financial Model — Final.xlsx',  category: 'Financial',  fileType: 'excel',      addedAt: '2 hours ago', isNew: true,  pages: 24, sizeMb: 4.2  },
  { id: 'd2',  name: 'Management Presentation v2.pptx',       category: 'Commercial', fileType: 'powerpoint', addedAt: 'Yesterday',   isNew: true,  pages: 42, sizeMb: 12.1 },
  { id: 'd3',  name: 'Revenue Recognition Policy.pdf',        category: 'Legal',      fileType: 'pdf',        addedAt: 'Yesterday',   isNew: true,  pages: 8,  sizeMb: 1.8  },
  { id: 'd4',  name: 'IT Security Assessment Summary.docx',   category: 'Technology', fileType: 'word',       addedAt: '2 days ago',  isNew: true,  pages: 15, sizeMb: 2.3  },
  { id: 'd5',  name: 'Employment Agreement Template.docx',    category: 'HR',         fileType: 'word',       addedAt: '2 days ago',  isNew: true,  pages: 6,  sizeMb: 0.4  },
  { id: 'd6',  name: 'EBITDA Bridge 2023–2025.xlsx',          category: 'Financial',  fileType: 'excel',      addedAt: 'Apr 23',      isNew: false, pages: 18, sizeMb: 5.7  },
  { id: 'd7',  name: 'Customer Contract — Acme Corp.pdf',     category: 'Legal',      fileType: 'pdf',        addedAt: 'Apr 22',      isNew: false, pages: 32, sizeMb: 2.0  },
  { id: 'd8',  name: 'Market Share Analysis.pdf',             category: 'Commercial', fileType: 'pdf',        addedAt: 'Apr 21',      isNew: false, pages: 14, sizeMb: 1.5  },
  { id: 'd9',  name: 'HR Org Chart v3.pdf',                   category: 'HR',         fileType: 'pdf',        addedAt: 'Apr 20',      isNew: false, pages: 4,  sizeMb: 0.9  },
  { id: 'd10', name: 'Tax Structuring Analysis — Draft.pdf',  category: 'Tax',        fileType: 'pdf',        addedAt: 'Apr 19',      isNew: false, pages: 22, sizeMb: 3.1  },
  { id: 'd11', name: 'Board Presentation Q4 2025.pptx',       category: 'Commercial', fileType: 'powerpoint', addedAt: 'Apr 18',      isNew: false, pages: 38, sizeMb: 8.4  },
  { id: 'd12', name: 'Software License Inventory.xlsx',       category: 'Technology', fileType: 'excel',      addedAt: 'Apr 17',      isNew: false, pages: 10, sizeMb: 1.2  },
];

const categoryMeta: Record<string, { color: string; count: number }> = {
  Financial:  { color: '#286648', count: 24 },
  Legal:      { color: '#5E3E79', count: 18 },
  Commercial: { color: '#ED6F1B', count: 10 },
  HR:         { color: '#2F3F7F', count: 12 },
  Technology: { color: '#5C6AA6', count: 15 },
  Tax:        { color: '#B34814', count: 10 },
};

const newDocs = dashDocuments.filter(d => d.isNew);

const FILE_ICON_MAP: Record<FileType, typeof faFileExcel> = {
  excel: faFileExcel, pdf: faFilePdf, powerpoint: faFilePowerpoint,
  word: faFileWord, zip: faFileZipper, other: faFile,
};
const FILE_COLOR_MAP: Record<FileType, string> = {
  excel: '#286648', pdf: '#E94160', powerpoint: '#B34814',
  word: '#2F3F7F', zip: '#6A6A69', other: '#6A6A69',
};

// ── "What's changed" data ─────────────────────────────────────────────────────

interface ChangedDoc {
  id: string;
  name: string;
  category: string;
  fileType: FileType;
  changeType: 'added' | 'edited';
  changedAt: string;
  pages: number;
  sizeMb: number;
}

const CHANGES_SINCE_LAST_VISIT: ChangedDoc[] = [
  { id: 'd1',  name: 'Q1 2026 Financial Model — Final.xlsx',  category: 'Financial',  fileType: 'excel',      changeType: 'added',  changedAt: '2 hours ago', pages: 24, sizeMb: 4.2  },
  { id: 'd6',  name: 'EBITDA Bridge 2023–2025.xlsx',          category: 'Financial',  fileType: 'excel',      changeType: 'edited', changedAt: '3 hours ago', pages: 18, sizeMb: 5.7  },
  { id: 'd3',  name: 'Revenue Recognition Policy.pdf',        category: 'Legal',      fileType: 'pdf',        changeType: 'added',  changedAt: 'Yesterday',   pages: 8,  sizeMb: 1.8  },
  { id: 'd7',  name: 'Customer Contract — Acme Corp.pdf',     category: 'Legal',      fileType: 'pdf',        changeType: 'edited', changedAt: 'Yesterday',   pages: 32, sizeMb: 2.0  },
  { id: 'd2',  name: 'Management Presentation v2.pptx',       category: 'Commercial', fileType: 'powerpoint', changeType: 'added',  changedAt: 'Yesterday',   pages: 42, sizeMb: 12.1 },
  { id: 'd4',  name: 'IT Security Assessment Summary.docx',   category: 'Technology', fileType: 'word',       changeType: 'edited', changedAt: '2 days ago',  pages: 15, sizeMb: 2.3  },
  { id: 'd5',  name: 'Employment Agreement Template.docx',    category: 'HR',         fileType: 'word',       changeType: 'added',  changedAt: '2 days ago',  pages: 6,  sizeMb: 0.4  },
];

// ── "Dive back in" data ───────────────────────────────────────────────────────

interface RecentlyVisitedDoc {
  id: string;
  name: string;
  fileType: FileType;
  lastVisited: string;
  section: string;
  pages: number;
  size: string;
}

const RECENTLY_VISITED: RecentlyVisitedDoc[] = [
  { id: 'd10', name: 'Tax Structuring Analysis — Draft.pdf',  fileType: 'pdf',   lastVisited: '3 hours ago', section: '06. Tax',        pages: 22, size: '3.1 MB' },
  { id: 'd3',  name: 'Revenue Recognition Policy.pdf',        fileType: 'pdf',   lastVisited: 'Yesterday',   section: '03. Legal',      pages: 8,  size: '1.8 MB' },
  { id: 'd4',  name: 'IT Security Assessment Summary.docx',   fileType: 'word',  lastVisited: 'Yesterday',   section: '05. Technology', pages: 15, size: '2.3 MB' },
  { id: 'd1',  name: 'Q1 2026 Financial Model — Final.xlsx',  fileType: 'excel', lastVisited: '2 days ago',  section: '01. Financial',  pages: 24, size: '4.2 MB' },
];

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

const DILIGENCE_SECTIONS_ACTIVE: DiligenceSection[] = [
  { label: 'Financial',  total: 24, reviewed: 18 },
  { label: 'Legal',      total: 18, reviewed: 18 },
  { label: 'Commercial', total: 10, reviewed: 10 },
  { label: 'HR',         total: 12, reviewed: 4  },
  { label: 'Technology', total: 15, reviewed: 2  },
  { label: 'Tax',        total: 10, reviewed: 0  },
];

const DILIGENCE_SECTIONS_FRESH: DiligenceSection[] = DILIGENCE_SECTIONS_ACTIVE.map(s => ({ ...s, reviewed: 0 }));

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
  ],
  'Employment Agreement Template': [
    [
      'This Employment Agreement ("Agreement") is entered into as of the Effective Date set forth in Schedule A, by and between the Company and the individual identified as Employee in Schedule A.',
      'Employee shall serve in the position described in Schedule A, reporting to the supervisor or executive team identified therein. Employee\'s primary responsibilities shall include those duties customarily associated with such position, together with such other duties as may be assigned from time to time.',
      'Employee\'s initial base salary shall be as set forth in Schedule A, payable in accordance with the Company\'s standard payroll practices. The Company shall review Employee\'s compensation annually.',
      'Employee shall be entitled to participate in employee benefit plans and programs maintained by the Company for employees of similar level, subject to the eligibility requirements and other terms and conditions of such plans.',
      'Employee acknowledges and agrees that all intellectual property created, developed, or conceived by Employee during the term of employment shall be the sole and exclusive property of the Company.',
    ],
  ],
  'IT Security Assessment Summary': [
    [
      'This IT Security Assessment Summary presents the findings and recommendations arising from the comprehensive security evaluation conducted by the Technology Workstream of the M&A Due Diligence team.',
      'The assessment encompassed a review of the target company\'s information security governance structure, technical infrastructure, access control policies, incident response capabilities, and data protection practices.',
      'Identity and access management controls are generally mature. The organization has deployed a centralized identity provider with multi-factor authentication enforced for all remote access and privileged accounts.',
      'The vulnerability management program operates on a defined cadence, with critical and high severity findings tracked to remediation within defined SLA windows. One high-severity finding related to legacy VPN infrastructure remains open pending infrastructure modernization scheduled for Q3.',
      'Data classification and handling controls are partially implemented. A formal data classification policy exists with four classification tiers; however, enforcement tooling for data loss prevention is limited to email and does not extend to cloud storage or endpoint devices.',
    ],
  ],
  'Customer Contract': [
    [
      'This Master Service Agreement ("Agreement") is entered into as of the Effective Date by and between the Company ("Service Provider") and Acme Corporation, a Delaware corporation ("Customer").',
      'Service Provider shall perform the services ("Services") described in each Order Form in a professional and workmanlike manner, consistent with industry standards.',
      'Customer shall pay Service Provider the fees set forth in each Order Form within thirty (30) days of receipt of a valid invoice. Late payments shall accrue interest at the rate of one and one-half percent (1.5%) per month.',
      'Each party shall maintain the confidentiality of the other party\'s Confidential Information using at least the same degree of care used to protect its own confidential information of similar nature.',
      'Service Provider represents and warrants that the Services will be performed in a professional manner consistent with applicable industry standards and will not infringe any third-party intellectual property rights.',
    ],
  ],
  'Market Share Analysis': [
    [
      'This Market Share Analysis presents a comprehensive assessment of the target company\'s competitive positioning within the North American enterprise software market.',
      'The addressable market for the target\'s core product suite is estimated at $8.4 billion in 2025, growing at a compound annual growth rate of 14.2% through 2028.',
      'Competitive intensity in the target\'s primary market is high, with five well-capitalized incumbents and approximately thirty emerging challengers.',
      'The target\'s customer concentration is moderate, with the top ten customers representing 24% of ARR. Churn analysis indicates a trailing twelve-month gross revenue churn rate of 4.8%.',
      'Net revenue retention of 118% has supported above-market positioning and differentiated the target from competitors on depth of vertical functionality and native compliance tooling.',
    ],
  ],
  'Tax Structuring Analysis': [
    [
      'This Tax Structuring Analysis — Draft has been prepared by the Tax Workstream in connection with the proposed acquisition of the target company.',
      'The proposed acquisition structure contemplates a merger of the target into a newly formed acquisition subsidiary, qualifying as a reorganization under Section 368(a) of the Internal Revenue Code.',
      'A Section 338(h)(10) election would generate a step-up in the basis of the target\'s assets to fair market value, with an estimated present value benefit of approximately $38 million.',
      'The target has net operating loss carryforwards of approximately $124 million as of the most recent tax return. Utilization of these NOLs following a change of ownership would be subject to annual limitation under Section 382.',
      'The target operates subsidiaries in three international jurisdictions — Ireland, Singapore, and Canada — which together represent approximately 18% of consolidated revenues.',
    ],
  ],
  'HR Org Chart': [
    [
      'This Human Resources Organizational Chart presents the current workforce structure of the Company as of the reference date.',
      'The Company employs approximately 1,240 full-time equivalent employees globally, with the majority of headcount concentrated in the United States (74%), followed by Ireland (12%), Canada (8%), and Singapore (6%).',
      'Engineering and product represent the largest functional area at 34% of total headcount, followed by sales and customer success at 28%.',
      'Total compensation and benefits expense for the trailing twelve-month period is $187 million, representing approximately 72% of total operating expenses.',
      'Annual attrition for the trailing twelve months is 14.2%, in line with industry norms for technology companies of comparable stage and profile.',
    ],
  ],
};

const FALLBACK_PARAGRAPHS: string[][] = [
  [
    'This section provides a comprehensive analysis of the matters identified in the course of due diligence review. All findings have been prepared on the basis of information provided by management and publicly available sources as of the date of this document.',
    'The information contained herein is confidential and intended solely for the use of authorized recipients. Reproduction, distribution, or use of this document for any other purpose without the express written consent of the issuing party is strictly prohibited.',
    'Management representations have been reviewed and cross-referenced against supporting documentation where available. Certain matters remain subject to ongoing diligence and may be updated in subsequent versions of this document.',
    'The workstream team has coordinated with external counsel and financial advisers to the extent necessary to evaluate the matters described herein.',
    'This document should be read in conjunction with the master due diligence tracker, which reflects the current status of all open items and priority areas requiring management attention.',
  ],
  [
    'Continued review of the matters set forth in the preceding section has not identified any additional material concerns beyond those previously disclosed.',
    'The following additional observations are noted for completeness. These items, while not considered material in isolation, are presented to ensure full transparency.',
    'Historical performance data has been validated against audited financial statements and management accounts. Where discrepancies were identified, management has provided explanations that have been reviewed and found to be consistent.',
    'Regulatory and compliance matters have been reviewed in coordination with the Legal and Tax workstreams. No material regulatory violations or pending enforcement actions have been identified.',
    'The parties are advised to establish appropriate representations, warranties, and indemnification provisions in the transaction documentation to address the residual risks identified in this and related workstream reports.',
  ],
];

function getRichTextParagraphs(docName: string, pageNum: number): string[] {
  const matchKey = Object.keys(RICH_TEXT_CONTENT).find(k =>
    docName.toLowerCase().includes(k.toLowerCase())
  );
  if (matchKey) {
    const pages = RICH_TEXT_CONTENT[matchKey];
    const idx = (pageNum - 1) % pages.length;
    return pages[idx];
  }
  const idx = (pageNum - 1) % FALLBACK_PARAGRAPHS.length;
  return FALLBACK_PARAGRAPHS[idx];
}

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
                <Box sx={{ height: 7, bgcolor: '#f0f0f0', borderRadius: 0.5, width: `${[100, 72, 85, 60][i]}%` }} />
              </Box>
            </Stack>
          ))}
        </Stack>
        <Typography sx={{ fontSize: 9, color: '#aaa', mt: 3 }}>Slide {page} of {doc.pages}</Typography>
      </Box>
    );
  }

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
  const [zoom, setZoom] = useState(95);
  const [showAnnotations, setShowAnnotations] = useState(false);
  const [activeHighlight, setActiveHighlight] = useState<string | null>(null);

  interface SelectionPopover {
    mode: 'toolbar' | 'comment' | 'question';
    x: number; y: number;
    selectedText: string;
    noteText: string;
    category: string;
    highPriority: boolean;
  }
  const [selectionPopover, setSelectionPopover] = useState<SelectionPopover | null>(null);
  const [popoverX, setPopoverX] = useState(0);
  const [popoverY, setPopoverY] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const docAnnotations = annotations.filter(a => a.docId === doc.id);

  useEffect(() => {
    if (!pendingHighlight) return;
    setActiveHighlight(pendingHighlight);
    setCurrentPage(1);
    const timeout = setTimeout(() => {
      const el = scrollRef.current?.querySelector('[data-highlight="true"]');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onHighlightDone?.();
    }, 150);
    return () => clearTimeout(timeout);
  }, [pendingHighlight]);

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) return;
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    setPopoverX(rect.left + rect.width / 2);
    setPopoverY(rect.top);
    setSelectionPopover({
      mode: 'toolbar',
      x: rect.left + rect.width / 2,
      y: rect.top,
      selectedText: selection.toString().trim(),
      noteText: '',
      category: '',
      highPriority: false,
    });
  };

  const handleSaveAnnotation = (type: 'comment' | 'question') => {
    if (!selectionPopover?.noteText.trim()) return;
    const ann: Annotation = {
      id: `ann-${Date.now()}`,
      type,
      selectedText: selectionPopover.selectedText,
      note: selectionPopover.noteText,
      page: currentPage,
      docId: doc.id,
      docName: doc.name,
      ...(type === 'question' ? { category: selectionPopover.category, highPriority: selectionPopover.highPriority } : {}),
    };
    setAnnotations(prev => [...prev, ann]);
    setSelectionPopover(null);
    window.getSelection()?.removeAllRanges();
  };

  const handleDeleteAnnotation = (id: string) => {
    setAnnotations(prev => prev.filter(a => a.id !== id));
  };

  const pages = Array.from({ length: doc.pages }, (_, i) => i + 1);
  const pageScale = zoom / 100;

  return (
    <Box sx={{ width, flexShrink: 0, display: 'flex', flexDirection: 'column', bgcolor: 'background.defaultAlt', borderLeft: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
      {/* Viewer toolbar */}
      <Stack direction="row" alignItems="center" sx={{ px: 1.5, py: 1, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', gap: 0.5 }}>
        <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} /></IconButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <Typography variant="body2" sx={{ fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }}>{doc.name}</Typography>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <IconButton size="small" disabled={zoom <= 25} onClick={() => setZoom(z => Math.max(25, z - 25))}><FontAwesomeIcon icon={faMagnifyingGlassMinus} style={{ fontSize: 13 }} /></IconButton>
        <Typography sx={{ fontSize: 11, minWidth: 36, textAlign: 'center', color: 'text.secondary' }}>{zoom}%</Typography>
        <IconButton size="small" disabled={zoom >= 200} onClick={() => setZoom(z => Math.min(200, z + 25))}><FontAwesomeIcon icon={faMagnifyingGlassPlus} style={{ fontSize: 13 }} /></IconButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <Tooltip title={showAnnotations ? 'Hide notes' : 'Show notes'}>
          <IconButton size="small" onClick={() => setShowAnnotations(v => !v)} sx={{ color: showAnnotations ? 'warning.main' : 'inherit' }}>
            <Badge badgeContent={docAnnotations.length} color="warning" sx={{ '& .MuiBadge-badge': { fontSize: 9, minWidth: 14, height: 14, p: '0 2px' } }}>
              <FontAwesomeIcon icon={faBarsStaggered} style={{ fontSize: 14 }} />
            </Badge>
          </IconButton>
        </Tooltip>
        <IconButton size="small"><FontAwesomeIcon icon={faArrowDownToLine} style={{ fontSize: 13 }} /></IconButton>
      </Stack>

      {/* Annotations panel */}
      <Collapse in={showAnnotations}>
        <Box sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider', maxHeight: 220, overflow: 'auto' }}>
          {docAnnotations.length === 0 ? (
            <Typography sx={{ p: 2, fontSize: 12, color: 'text.secondary', fontStyle: 'italic' }}>
              No notes yet — select text in the document to add one.
            </Typography>
          ) : (
            <Stack divider={<Divider />}>
              {docAnnotations.map(ann => (
                <Box key={ann.id} sx={{ p: 1.5 }}>
                  <Stack direction="row" alignItems="flex-start" spacing={1}>
                    <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <Box sx={{ color: ann.type === 'comment' ? '#F5A623' : '#5B9CF6', fontSize: 11 }}>
                          <FontAwesomeIcon icon={ann.type === 'comment' ? faNoteSticky : faCircleQuestion} />
                        </Box>
                        <Chip label={`p.${ann.page}`} size="small" sx={{ height: 14, fontSize: 9, '& .MuiChip-label': { px: 0.5 } }} />
                        <Typography sx={{ fontSize: 9, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {ann.type === 'comment' ? 'Private note' : 'Question'}
                        </Typography>
                      </Stack>
                      <Typography sx={{ fontSize: 10, fontStyle: 'italic', color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        &ldquo;{ann.selectedText.length > 60 ? ann.selectedText.slice(0, 57) + '…' : ann.selectedText}&rdquo;
                      </Typography>
                      <Typography sx={{ fontSize: 11, color: 'text.primary', lineHeight: 1.4 }}>{ann.note}</Typography>
                    </Stack>
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={() => handleDeleteAnnotation(ann.id)} sx={{ flexShrink: 0, mt: -0.25, color: 'text.disabled', '&:hover': { color: 'error.main' } }}>
                        <FontAwesomeIcon icon={faTrash} style={{ fontSize: 10 }} />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </Box>
      </Collapse>

      {/* Page content */}
      <Box ref={scrollRef} sx={{ flex: 1, overflow: 'auto', p: 2 }} onMouseUp={handleMouseUp}>
        <Stack spacing={2}>
          {pages.map(pageNum => (
            <Box
              key={pageNum}
              data-page={pageNum}
              sx={{
                bgcolor: 'white',
                border: '1px solid #e0e0e0',
                borderRadius: 0.5,
                p: `${20 * pageScale}px`,
                minHeight: `${280 * pageScale}px`,
                transformOrigin: 'top center',
                position: 'relative',
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
              }}
            >
              <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', overflow: 'hidden' }}>
                <Typography sx={{ fontSize: 48 * pageScale, fontWeight: 900, color: 'rgba(0,0,0,0.035)', transform: 'rotate(-30deg)', whiteSpace: 'nowrap', userSelect: 'none', letterSpacing: '0.05em' }}>
                  CONFIDENTIAL Datasite
                </Typography>
              </Box>
              <Box sx={{ position: 'relative', zIndex: 1 }}>
                <DocPreviewContent doc={doc} page={pageNum} highlightText={currentPage === pageNum ? activeHighlight : null} />
              </Box>
              <Typography sx={{ fontSize: 9, color: '#bbb', mt: 3, textAlign: 'center' }}>— {pageNum} —</Typography>
            </Box>
          ))}
        </Stack>
      </Box>

      {/* Page nav */}
      <Stack direction="row" alignItems="center" justifyContent="center" spacing={1} sx={{ py: 1, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <IconButton size="small" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>
          <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 13 }} />
        </IconButton>
        <Typography sx={{ fontSize: 11, color: 'text.secondary', minWidth: 60, textAlign: 'center' }}>
          {currentPage} / {doc.pages}
        </Typography>
        <IconButton size="small" disabled={currentPage === doc.pages} onClick={() => setCurrentPage(p => Math.min(doc.pages, p + 1))}>
          <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 13 }} />
        </IconButton>
      </Stack>

      {/* Selection popover */}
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
              <Tooltip title="Private note (only visible to me)" placement="top">
                <IconButton size="small" onClick={() => setSelectionPopover(p => p ? { ...p, mode: 'comment' } : null)}
                  sx={{ color: '#F5A623', fontSize: 14, borderRadius: 1, px: 1, py: 0.75, '&:hover': { bgcolor: 'rgba(245,166,35,0.15)' } }}>
                  <FontAwesomeIcon icon={faNoteSticky} style={{ fontSize: 13 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Ask the deal team" placement="top">
                <IconButton size="small" onClick={() => setSelectionPopover(p => p ? { ...p, mode: 'question' } : null)}
                  sx={{ color: '#5B9CF6', fontSize: 14, borderRadius: 1, px: 1, py: 0.75, '&:hover': { bgcolor: 'rgba(91,156,246,0.15)' } }}>
                  <FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 13 }} />
                </IconButton>
              </Tooltip>
            </Stack>
          )}
          {(selectionPopover.mode === 'comment' || selectionPopover.mode === 'question') && (
            <Box sx={{ width: 300, p: 1.5 }}>
              <Typography sx={{ fontSize: 9.5, fontStyle: 'italic', color: 'rgba(255,255,255,0.55)', mb: 1, lineHeight: 1.4 }}>
                &ldquo;{selectionPopover.selectedText.length > 60 ? selectionPopover.selectedText.slice(0, 57) + '…' : selectionPopover.selectedText}&rdquo;
              </Typography>
              <TextField
                multiline minRows={2} size="small" fullWidth autoFocus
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
              {selectionPopover.mode === 'question' && (
                <Stack spacing={1} sx={{ mb: 1 }}>
                  <Select
                    size="small" displayEmpty value={selectionPopover.category}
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
                      label="High priority" size="small"
                      onClick={() => setSelectionPopover(p => p ? { ...p, highPriority: !p.highPriority } : null)}
                      sx={{
                        fontSize: 10, height: 24, cursor: 'pointer',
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
                <Button size="small" onClick={() => { setSelectionPopover(null); window.getSelection()?.removeAllRanges(); }}
                  sx={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', py: 0.4, px: 1, minWidth: 0 }}>
                  Cancel
                </Button>
                <Button size="small" variant="contained" disableElevation
                  disabled={!selectionPopover.noteText.trim()}
                  onClick={() => handleSaveAnnotation(selectionPopover.mode as 'comment' | 'question')}
                  sx={{
                    fontSize: 10, py: 0.4, px: 1.25,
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
  const complete = sections.filter(s => s.reviewed === s.total).length;
  const total    = sections.reduce((acc, s) => acc + s.total, 0);
  const reviewed = sections.reduce((acc, s) => acc + s.reviewed, 0);
  const pct      = total > 0 ? Math.round(reviewed / total * 100) : 0;
  const isNew    = reviewed === 0;
  return (
    <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden', display: 'flex' }}>
      <Box sx={{ width: 4, bgcolor: 'primary.main', flexShrink: 0 }} />
      <Stack direction="row" sx={{ px: 3, py: 2.5, gap: 4, flexWrap: 'wrap' }} alignItems="center">
        <Box sx={{ minWidth: 180 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.25 }}>Hi, Fletch</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {isNew ? `0 of ${sections.length} workstreams started` : `${complete} of ${sections.length} workstreams complete`} · {DAYS_REMAINING} days left
          </Typography>
          <Button variant="contained" size="small" disableElevation onClick={onNavigateDocs}>
            {isNew ? 'Start review' : 'Continue review'}
          </Button>
        </Box>
        <Box sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
          <CircularProgress variant="determinate" value={100} size={80} thickness={5} sx={{ color: 'action.selected', position: 'absolute', top: 0, left: 0 }} />
          <CircularProgress variant="determinate" value={pct} size={80} thickness={5} />
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Typography sx={{ fontWeight: 800, fontSize: 16, lineHeight: 1 }}>{pct}%</Typography>
            <Typography sx={{ fontSize: 9, color: 'text.secondary', mt: 0.25 }}>reviewed</Typography>
          </Box>
        </Box>
        <Stack spacing={1} sx={{ flexShrink: 0, minWidth: 200 }}>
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
                <LinearProgress variant="determinate" value={pct} color={done ? 'success' : 'primary'} sx={{ height: 3, borderRadius: 2 }} />
              </Box>
            );
          })}
        </Stack>

        <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

        {/* Upsell panel */}
        <Stack spacing={1.5} sx={{ minWidth: 200, maxWidth: 240, flexShrink: 0, py: 0.5 }}>
          <Box>
            <Chip
              label="Basic review"
              size="small"
              sx={{
                mb: 1,
                height: 20,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                bgcolor: '#EFF1F8',
                color: '#2F3F7F',
                border: '1px solid #A9B3D9',
              }}
            />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
              Save time on your review
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5, display: 'block', mt: 0.5 }}>
              You're on the basic experience. Upgrade to unlock tools built for faster diligence.
            </Typography>
          </Box>
          <Stack spacing={0.75}>
            {[
              'Deep content interrogation',
              'Information request and question suggestions',
              'Analysis and presentation preparation tools',
            ].map(feature => (
              <Stack key={feature} direction="row" spacing={1} alignItems="center">
                <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: '#2F3F7F', flexShrink: 0 }} />
                <Typography variant="caption" color="text.secondary">{feature}</Typography>
              </Stack>
            ))}
          </Stack>
          <Box>
            <Button
              size="small"
              variant="outlined"
              sx={{
                fontSize: 12,
                borderColor: '#A9B3D9',
                color: '#2F3F7F',
                '&:hover': { borderColor: '#2F3F7F', bgcolor: '#EFF1F8' },
              }}
            >
              Explore time-saving features
            </Button>
          </Box>
        </Stack>

      </Stack>
    </Box>
  );
}

// ── What's changed card ───────────────────────────────────────────────────────

function WhatChangedCard({ changedDocs, onSelect }: { changedDocs: ChangedDoc[]; onSelect: (v: ViewerDoc) => void }) {
  const grouped = Object.keys(categoryMeta).reduce<Record<string, ChangedDoc[]>>((acc, cat) => {
    const docs = changedDocs.filter(d => d.category === cat);
    if (docs.length) acc[cat] = docs;
    return acc;
  }, {});

  const addedCount  = changedDocs.filter(d => d.changeType === 'added').length;
  const editedCount = changedDocs.filter(d => d.changeType === 'edited').length;

  return (
    <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            What's changed since your last visit
          </Typography>
          <Stack direction="row" spacing={0.75}>
            <Chip
              icon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 9, marginLeft: 6 }} />}
              label={`${addedCount} added`}
              size="small"
              sx={{ height: 18, fontSize: 10, fontWeight: 600, bgcolor: '#28664818', color: '#286648', '& .MuiChip-icon': { color: '#286648' } }}
            />
            <Chip
              icon={<FontAwesomeIcon icon={faPen} style={{ fontSize: 9, marginLeft: 6 }} />}
              label={`${editedCount} edited`}
              size="small"
              sx={{ height: 18, fontSize: 10, fontWeight: 600, bgcolor: '#B3481418', color: '#B34814', '& .MuiChip-icon': { color: '#B34814' } }}
            />
          </Stack>
        </Stack>
        <Button
          size="small" variant="text"
          endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 11 }} />}
          sx={{ fontSize: 12 }}
        >
          View all
        </Button>
      </Stack>

      {Object.entries(grouped).map(([cat, docs], i) => (
        <Box key={cat}>
          {i > 0 && <Divider />}
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2.5, py: 1.25, bgcolor: 'background.defaultAlt' }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: categoryMeta[cat]?.color, flexShrink: 0 }} />
            <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'text.secondary' }}>{cat}</Typography>
          </Stack>
          <Table size="small">
            <TableBody>
              {docs.map(doc => (
                <TableRow
                  key={doc.id}
                  onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` })}
                  sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' }, '& .MuiTableCell-root': { py: 1.25, fontSize: 13 } }}
                >
                  <TableCell sx={{ pl: 2, pr: 1, width: 32 }}>
                    <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 16 }}>
                      <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{doc.name}</Typography>
                  </TableCell>
                  <TableCell sx={{ width: 90 }}>
                    <Chip
                      label={doc.changeType === 'added' ? 'Added' : 'Edited'}
                      size="small"
                      sx={{
                        height: 18,
                        fontSize: 10,
                        fontWeight: 600,
                        bgcolor: doc.changeType === 'added' ? '#28664818' : '#B3481418',
                        color: doc.changeType === 'added' ? '#286648' : '#B34814',
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ width: 130, pr: 2 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Box sx={{ color: 'text.disabled', fontSize: 11 }}>
                        <FontAwesomeIcon icon={faClockRotateLeft} />
                      </Box>
                      <Typography variant="caption" color="text.secondary">{doc.changedAt}</Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ))}
    </Box>
  );
}

// ── Dive back in card ─────────────────────────────────────────────────────────

function DiveBackInCard({ docs, onSelect }: { docs: RecentlyVisitedDoc[]; onSelect: (v: ViewerDoc) => void }) {
  return (
    <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}>
      <Stack sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Dive back in</Typography>
        <Typography variant="caption" color="text.secondary">Pick up where you left off</Typography>
      </Stack>
      <Box sx={{ px: 2.5, py: 2, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 1.5 }}>
        {docs.map(doc => (
          <Box
            key={doc.id}
            onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: doc.size })}
            sx={{
              p: 2,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1.5,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              transition: 'border-color 150ms ease-out, background-color 150ms ease-out',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'action.hover',
              },
            }}
          >
            <Stack direction="row" alignItems="flex-start" spacing={1.5}>
              <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 24, flexShrink: 0, mt: 0.25 }}>
                <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 500,
                    lineHeight: 1.3,
                    mb: 0.25,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                  }}
                >
                  {doc.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">{doc.section}</Typography>
              </Box>
            </Stack>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 'auto' }}>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Box sx={{ color: 'text.disabled', fontSize: 10 }}>
                  <FontAwesomeIcon icon={faClockRotateLeft} />
                </Box>
                <Typography variant="caption" color="text.disabled">{doc.lastVisited}</Typography>
              </Stack>
              <Button size="small" variant="contained" disableElevation sx={{ fontSize: 11, py: 0.25 }}>
                Open
              </Button>
            </Stack>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// ── Dashboard view ────────────────────────────────────────────────────────────

function DashDocRow({ doc, selected, onSelect, hasAnnotation }: { doc: DashDoc; selected: boolean; onSelect: (v: ViewerDoc) => void; hasAnnotation: boolean }) {
  return (
    <TableRow
      onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` })}
      sx={{ cursor: 'pointer', bgcolor: selected ? 'action.selected' : 'transparent', '&:hover': { bgcolor: selected ? 'action.focus' : 'action.hover' }, '& .MuiTableCell-root': { py: 1.25, fontSize: 13 } }}
    >
      <TableCell sx={{ pl: 2, pr: 1, width: 32 }}>
        <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 16 }}>
          <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
        </Box>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="body2" sx={{ fontWeight: 500 }}>{doc.name}</Typography>
          {doc.isNew && <Chip label="New" size="small" sx={{ height: 16, fontSize: 10, fontWeight: 700, bgcolor: 'primary.main', color: 'primary.contrastText', px: 0.25 }} />}
          {hasAnnotation && (
            <Tooltip title="Has private notes">
              <Box sx={{ color: '#F5A623', fontSize: 11, lineHeight: 1, display: 'flex', alignItems: 'center' }}>
                <FontAwesomeIcon icon={faNoteSticky} />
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
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button size="small" variant="contained" disableElevation sx={{ fontSize: 11, py: 0.25 }}>Open</Button>
          <Tooltip title="Download">
            <Box component="span" sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', cursor: 'pointer', fontSize: 13, '&:hover': { color: 'text.primary' } }}>
              <FontAwesomeIcon icon={faArrowDownToLine} />
            </Box>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );
}

function DashboardView({ onNavigateDocs, selectedDocId, onSelect, annotations, sections }: {
  onNavigateDocs: () => void;
  selectedDocId: string | null;
  onSelect: (doc: ViewerDoc) => void;
  annotations: Annotation[];
  sections: DiligenceSection[];
}) {
  const annotatedDocIds = new Set(annotations.map(a => a.docId));
  const grouped = Object.keys(categoryMeta).reduce<Record<string, DashDoc[]>>((acc, cat) => {
    acc[cat] = dashDocuments.filter(d => d.category === cat);
    return acc;
  }, {});

  return (
    <Box sx={{ bgcolor: 'background.defaultAlt', minHeight: '100%', p: 4 }}>
      <Stack spacing={3}>
        <DiligenceCard onNavigateDocs={onNavigateDocs} sections={sections} />

        <WhatChangedCard changedDocs={CHANGES_SINCE_LAST_VISIT} onSelect={onSelect} />

        <DiveBackInCard docs={RECENTLY_VISITED} onSelect={onSelect} />

        <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Documents by category</Typography>
              <Chip label={`${newDocs.length} new`} size="small" color="primary" sx={{ height: 18, fontSize: 10, fontWeight: 600 }} />
            </Stack>
            <Button size="small" variant="text" onClick={onNavigateDocs} endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 11 }} />} sx={{ fontSize: 12 }}>
              View all
            </Button>
          </Stack>
          {Object.entries(grouped).map(([cat, docs], i) => (
            <Box key={cat}>
              {i > 0 && <Divider />}
              <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2.5, py: 1.25, bgcolor: 'background.defaultAlt' }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: categoryMeta[cat]?.color, flexShrink: 0 }} />
                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'text.secondary' }}>{cat}</Typography>
                <Typography variant="caption" color="text.disabled">{docs.length} documents</Typography>
                {docs.some(d => d.isNew) && <Chip label={`${docs.filter(d => d.isNew).length} new`} size="small" color="primary" sx={{ height: 16, fontSize: 10, fontWeight: 600 }} />}
              </Stack>
              <Table size="small">
                <TableBody>
                  {docs.map(doc => (
                    <DashDocRow key={doc.id} doc={doc} selected={selectedDocId === doc.id} onSelect={onSelect} hasAnnotation={annotatedDocIds.has(doc.id)} />
                  ))}
                </TableBody>
              </Table>
            </Box>
          ))}
        </Box>
      </Stack>
    </Box>
  );
}

// ── Documents page (available to wire up later) ───────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-unused-vars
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
        {docs.map(doc => (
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
      {docs.map(doc => (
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
          onChange={e => setSearch(e.target.value)} sx={{ width: 240 }}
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

function QAView({ annotations, setAnnotations, onOpenDoc }: {
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  onOpenDoc: (docId: string, docName: string, selectedText: string) => void;
}) {
  const [search, setSearch]         = useState('');
  const [priorityOnly, setPriority] = useState(false);
  const [sortField, setSortField]   = useState<QASortField>('priority');
  const [sortDir, setSortDir]       = useState<SortDir>('desc');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [draft, setDraft]           = useState<Annotation | null>(null);

  const handleToggle = (q: Annotation) => {
    if (expandedId === q.id) { setExpandedId(null); setDraft(null); }
    else { setExpandedId(q.id); setDraft({ ...q }); onOpenDoc(q.docId, q.docName, q.selectedText); }
  };

  const handleSave = () => {
    if (!draft) return;
    setAnnotations(prev => prev.map(a => a.id === draft.id ? draft : a));
    setExpandedId(null);
    setDraft(null);
  };

  const handleSort = (field: QASortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  const questions = annotations
    .filter(a => a.type === 'question')
    .filter(q => !priorityOnly || q.highPriority)
    .filter(q => {
      if (!search) return true;
      const s = search.toLowerCase();
      return q.note.toLowerCase().includes(s) || q.selectedText.toLowerCase().includes(s) || q.docName.toLowerCase().includes(s) || (q.category ?? '').toLowerCase().includes(s);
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

  return (
    <Box sx={{ bgcolor: 'background.defaultAlt', minHeight: '100%' }}>
      <Stack direction="row" alignItems="center" gap={1.5} sx={{ px: 3, py: 1.5, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider', flexWrap: 'wrap' }}>
        <TextField
          size="small" placeholder="Search questions…" value={search} onChange={e => setSearch(e.target.value)} sx={{ width: 260 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, color: '#868684' }} /></InputAdornment> } }}
        />
        <Chip
          label="High priority" size="small" onClick={() => setPriority(v => !v)}
          sx={{ fontWeight: 600, fontSize: 11, cursor: 'pointer', bgcolor: priorityOnly ? 'warning.main' : 'background.paper', color: priorityOnly ? 'warning.contrastText' : 'text.secondary', border: '1px solid', borderColor: priorityOnly ? 'warning.main' : 'divider' }}
        />
        <Box sx={{ flex: 1 }} />
        <Typography variant="caption" color="text.secondary">{questions.length} of {totalQuestions} question{totalQuestions !== 1 ? 's' : ''}</Typography>
      </Stack>

      {questions.length === 0 ? (
        <Box sx={{ p: 6, textAlign: 'center' }}>
          <Typography color="text.secondary" sx={{ fontSize: 13 }}>No questions match your filter.</Typography>
        </Box>
      ) : (
        <Box sx={{ bgcolor: 'background.paper', mx: 3, my: 3, borderRadius: 1.5, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 600, fontSize: 11, color: 'text.secondary', bgcolor: 'background.defaultAlt', py: 1.25 } }}>
                <TableCell sx={{ width: 36 }} />
                <TableCell>Question</TableCell>
                <TableCell sx={{ width: 110, cursor: 'pointer' }} onClick={() => handleSort('category')}>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <span>Category</span><SortIcon field="category" />
                  </Stack>
                </TableCell>
                <TableCell sx={{ width: 200, cursor: 'pointer' }} onClick={() => handleSort('document')}>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <span>Document</span><SortIcon field="document" />
                  </Stack>
                </TableCell>
                <TableCell sx={{ width: 80, cursor: 'pointer' }} onClick={() => handleSort('priority')}>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <span>Priority</span><SortIcon field="priority" />
                  </Stack>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {questions.flatMap(q => {
                const isExpanded = expandedId === q.id;
                return [
                  <TableRow
                    key={q.id}
                    onClick={() => handleToggle(q)}
                    sx={{ cursor: 'pointer', bgcolor: isExpanded ? 'action.selected' : 'transparent', '&:hover': { bgcolor: isExpanded ? 'action.focus' : 'action.hover' }, '& td': { py: 1.25 } }}
                  >
                    <TableCell sx={{ pl: 2 }}>
                      <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11, color: '#868684', transition: 'transform 150ms', transform: isExpanded ? 'rotate(180deg)' : 'none' }} />
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 13, lineHeight: 1.4, fontWeight: 500 }}>{q.note}</Typography>
                    </TableCell>
                    <TableCell>
                      {q.category && (
                        <Chip label={q.category} size="small" sx={{ fontSize: 11, height: 20, bgcolor: `${categoryMeta[q.category]?.color ?? '#6A6A69'}18`, color: categoryMeta[q.category]?.color ?? 'text.secondary', fontWeight: 500 }} />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 12, color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 }}>{q.docName}</Typography>
                    </TableCell>
                    <TableCell>
                      {q.highPriority && (
                        <Chip label="High" size="small" color="warning" sx={{ fontSize: 10, height: 18, fontWeight: 700 }} />
                      )}
                    </TableCell>
                  </TableRow>,
                  <TableRow key={`${q.id}-detail`}>
                    <TableCell colSpan={5} sx={{ p: 0, border: 'none' }}>
                      <Collapse in={isExpanded}>
                        <Box sx={{ px: 3, py: 2, bgcolor: 'background.defaultAlt', borderBottom: '1px solid', borderColor: 'divider' }}>
                          <Stack spacing={2}>
                            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
                              <Box sx={{ flex: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 0.75 }}>Referenced text</Typography>
                                <Box sx={{ borderLeft: '3px solid', borderColor: 'primary.main', pl: 1.5, py: 0.25 }}>
                                  <Typography sx={{ fontSize: 12, fontStyle: 'italic', color: 'text.secondary', lineHeight: 1.6 }}>
                                    &ldquo;{q.selectedText}&rdquo;
                                  </Typography>
                                </Box>
                              </Box>
                              <Button
                                size="small" variant="outlined"
                                endIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 9 }} />}
                                onClick={e => { e.stopPropagation(); onOpenDoc(q.docId, q.docName, q.selectedText); }}
                                sx={{ fontSize: 11, py: 0.5, flexShrink: 0, mt: 2.5 }}
                              >
                                {q.docName}
                              </Button>
                            </Stack>
                            {draft && draft.id === q.id && (
                              <>
                                <TextField
                                  fullWidth multiline minRows={2} value={draft.note}
                                  onChange={e => setDraft(d => d ? { ...d, note: e.target.value } : d)}
                                  onClick={e => e.stopPropagation()}
                                  placeholder="Type your question…" size="small"
                                  sx={{ bgcolor: 'background.paper' }}
                                />
                                <Stack direction="row" alignItems="center" spacing={1.5} onClick={e => e.stopPropagation()}>
                                  <Select
                                    size="small" value={draft.category ?? ''}
                                    onChange={(e: SelectChangeEvent) => setDraft(d => d ? { ...d, category: e.target.value } : d)}
                                    sx={{ minWidth: 140, bgcolor: 'background.paper', fontSize: 13 }}
                                  >
                                    {Object.keys(categoryMeta).map(cat => <MenuItem key={cat} value={cat}>{cat}</MenuItem>)}
                                  </Select>
                                  <Chip
                                    label="High priority" size="small"
                                    onClick={() => setDraft(d => d ? { ...d, highPriority: !d.highPriority } : d)}
                                    sx={{
                                      cursor: 'pointer', fontWeight: 600, fontSize: 11,
                                      bgcolor: draft.highPriority ? 'warning.main' : 'background.paper',
                                      color: draft.highPriority ? 'warning.contrastText' : 'text.secondary',
                                      border: '1px solid', borderColor: draft.highPriority ? 'warning.main' : 'divider',
                                    }}
                                  />
                                  <Box sx={{ flex: 1 }} />
                                  <Button size="small" color="error" onClick={() => { setAnnotations(prev => prev.filter(a => a.id !== q.id)); setExpandedId(null); setDraft(null); }}>Delete</Button>
                                  <Button size="small" onClick={e => { e.stopPropagation(); setExpandedId(null); setDraft(null); }}>Cancel</Button>
                                  <Button size="small" variant="contained" disableElevation onClick={e => { e.stopPropagation(); handleSave(); }}>Save</Button>
                                </Stack>
                              </>
                            )}
                          </Stack>
                        </Box>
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
  );
}

// ── Main component ────────────────────────────────────────────────────────────

const SEED_ANNOTATIONS: Annotation[] = [
  { id: 'seed-1', type: 'comment', selectedText: 'thirty (30) days of receipt', note: 'Confirm this matches our standard 45-day payment terms', page: 1, docId: 'd7', docName: 'Customer Contract — Acme Corp.pdf' },
  { id: 'seed-2', type: 'question', selectedText: 'standalone selling prices', note: 'Can you clarify how SSP is determined for bundled offerings? Is there observable market evidence or is management using the adjusted market assessment approach?', page: 2, docId: 'd3', docName: 'Revenue Recognition Policy.pdf', category: 'Financial', highPriority: false },
  { id: 'seed-3', type: 'question', selectedText: 'net operating loss carryforwards of approximately $124 million', note: 'What is the earliest expiration date for these NOLs? Have any been subject to prior Section 382 limitations from earlier ownership changes?', page: 1, docId: 'd10', docName: 'Tax Structuring Analysis — Draft.pdf', category: 'Tax', highPriority: true },
  { id: 'seed-4', type: 'question', selectedText: 'one high-severity finding related to legacy VPN infrastructure remains open', note: 'When is the infrastructure modernisation to Q3 scheduled to complete? Will this be remediated prior to close or does it need to be a condition in the SPA?', page: 1, docId: 'd4', docName: 'IT Security Assessment Summary.docx', category: 'Technology', highPriority: true },
  { id: 'seed-5', type: 'question', selectedText: 'annual attrition for the trailing twelve months is 14.2%', note: 'Is the 14.2% attrition rate concentrated in any particular function or seniority level? Specifically concerned about engineering and product retention given the acquisition.', page: 1, docId: 'd9', docName: 'HR Org Chart v3.pdf', category: 'HR', highPriority: false },
  { id: 'seed-6', type: 'question', selectedText: 'net revenue retention of 118%', note: 'Can you provide a cohort breakdown of NRR by customer vintage and segment (enterprise vs. mid-market)? We want to understand whether expansion is driven by upsell or price increases.', page: 1, docId: 'd8', docName: 'Market Share Analysis.pdf', category: 'Commercial', highPriority: false },
];

type Scenario = 'fresh' | 'active';

export default function ReviewExperienceDanS() {
  const [scenario, setScenario]             = useState<Scenario>('active');
  const [page, setPage]                     = useState<Page>('dashboard');
  const [selectedDoc, setSelectedDoc]       = useState<ViewerDoc | null>(null);
  const [viewerWidth, setViewerWidth]       = useState(460);
  const [annotations, setAnnotations]       = useState<Annotation[]>(SEED_ANNOTATIONS);
  const [pendingHighlight, setPendingHighlight] = useState<string | null>(null);
  const resizeStartX = useRef(0);
  const resizeStartW = useRef(0);

  const sections = scenario === 'fresh' ? DILIGENCE_SECTIONS_FRESH : DILIGENCE_SECTIONS_ACTIVE;

  const switchScenario = (next: Scenario) => {
    setScenario(next);
    setPage('dashboard');
    setSelectedDoc(null);
    setPendingHighlight(null);
    setAnnotations(next === 'active' ? SEED_ANNOTATIONS : []);
  };

  const handleOpenDoc = (docId: string, _docName: string, selectedText: string) => {
    const dashDoc = dashDocuments.find(d => d.id === docId);
    if (dashDoc) {
      setSelectedDoc({ id: dashDoc.id, name: dashDoc.name, fileType: dashDoc.fileType, pages: dashDoc.pages, size: `${dashDoc.sizeMb} MB` });
      setPendingHighlight(selectedText);
    }
  };

  const navItems = [
    { label: 'Dashboard', icon: <FontAwesomeIcon icon={faChartBar} />, active: page === 'dashboard', onClick: () => setPage('dashboard') },
    { label: 'Q&A',       icon: <FontAwesomeIcon icon={faComments} />, active: page === 'qa',        onClick: () => setPage('qa') },
  ];

  const pageHeader = page === 'dashboard'
    ? { title: 'Project Lighthouse', description: 'Apex Capital Partners · Reviewer landing page' }
    : { title: 'Q&A', description: 'Project Lighthouse · Questions for the deal team' };

  const scenarioSwitcher = (
    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ bgcolor: 'action.hover', borderRadius: 1, p: '3px' }}>
      {(['fresh', 'active'] as Scenario[]).map(s => (
        <Button
          key={s} size="small" onClick={() => switchScenario(s)} disableElevation
          variant={scenario === s ? 'contained' : 'text'}
          sx={{ fontSize: 11, fontWeight: scenario === s ? 600 : 400, px: 1.25, py: 0.4, minWidth: 0, textTransform: 'none', borderRadius: 0.75, color: scenario === s ? undefined : 'text.secondary' }}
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
      notificationsCount={2}
      topBarActions={<Stack direction="row" alignItems="center" spacing={1.5}>{scenarioSwitcher}<DatasiteAiButton /><DatasiteAppSwitcher /></Stack>}
    >
      <Box sx={{ display: 'flex', height: 'calc(100vh - 60px)', overflow: 'hidden' }}>
        <Box sx={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
          <DatasitePageHeader {...pageHeader} />
          {page === 'dashboard' && (
            <DashboardView
              onNavigateDocs={() => setPage('documents')}
              selectedDocId={selectedDoc?.id ?? null}
              onSelect={setSelectedDoc}
              annotations={annotations}
              sections={sections}
            />
          )}
          {page === 'qa' && (
            <QAView annotations={annotations} setAnnotations={setAnnotations} onOpenDoc={handleOpenDoc} />
          )}
        </Box>

        {selectedDoc && (
          <>
            <Box
              onPointerDown={e => { resizeStartX.current = e.clientX; resizeStartW.current = viewerWidth; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); e.preventDefault(); }}
              onPointerMove={e => { if (!(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) return; const delta = resizeStartX.current - e.clientX; setViewerWidth(Math.max(300, Math.min(900, resizeStartW.current + delta))); }}
              onPointerUp={e => { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); }}
              sx={{ width: 5, flexShrink: 0, cursor: 'col-resize', bgcolor: 'divider', transition: 'background-color 150ms', '&:hover': { bgcolor: 'primary.main' }, userSelect: 'none', touchAction: 'none' }}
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
