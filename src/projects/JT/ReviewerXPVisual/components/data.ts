// Data, types, and pure helpers for the Reviewer XP Visual prototype.
// All static content is exported from this file so the component module stays focused on UI.

import {
  faFile,
  faFileExcel,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFileZipper,
} from '@fortawesome/pro-light-svg-icons';

// ── Types ─────────────────────────────────────────────────────────────────────

export type FileType = 'excel' | 'pdf' | 'powerpoint' | 'word' | 'zip' | 'other';
export type ViewMode  = 'list' | 'grid' | 'tree';
export type Page      = 'dashboard' | 'documents' | 'qa';

export interface ViewerDoc {
  id: string;
  name: string;
  fileType: FileType;
  pages: number;
  size: string;
}

export interface AnnotationThreadEntry {
  role: 'reviewer' | 'dealteam';
  author: string;
  date: string;
  text: string;
}

export interface Annotation {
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

export interface DashDoc {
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
export const SMALL_DEAL_DOCS: DashDoc[] = [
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
export const BIG_DEAL_DOCS: DashDoc[] = [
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
export const BIG_DEAL_ACTIVE_IDS = new Set([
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
export const BIG_DEAL_TREE: DashFolderNode[] = [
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

export const categoryMeta: Record<string, { color: string; count: number }> = {
  'Accounting':                            { color: '#74905A', count: 0 }, // Jade 500
  'Closing Documents':                     { color: '#5C6AA6', count: 0 }, // Tanzanite 500
  'Environmental, Social, and Governance': { color: '#53856D', count: 0 }, // Emerald 500
  'Finance':                               { color: '#517431', count: 0 }, // Jade 600
  'General Information':                   { color: '#5C6AA6', count: 0 }, // Tanzanite 500
  'Human Resources':                       { color: '#9F5481', count: 0 }, // Purpurite 500
  'Legal':                                 { color: '#7E6594', count: 0 }, // Amethyst 500
  'Marketing and Sales':                   { color: '#FF8818', count: 0 }, // Amber 500
  'Operational Information':               { color: '#477EA7', count: 0 }, // Topaz 500
  'Property and Other Assets':             { color: '#54979A', count: 0 }, // Turquoise 500
  'Tax':                                   { color: '#EF601A', count: 0 }, // Amber 600
  'Other':                                 { color: '#6A6A69', count: 0 }, // Moondust 600
};

// newDocs is derived per-render inside DashboardView from the passed docs prop

// ── Dashboard folder tree ─────────────────────────────────────────────────────

export type DashTreeNode = DashFolderNode | DashDocLeaf;
export interface DashFolderNode { kind: 'folder'; id: string; index: string; label: string; category?: string; children: DashTreeNode[]; }
export interface DashDocLeaf   { kind: 'doc';    docId: string; index: string; }

/** All doc IDs that live anywhere inside a tree node */
export function getDashDocIds(node: DashTreeNode): string[] {
  if (node.kind === 'doc') return [node.docId];
  return node.children.flatMap(getDashDocIds);
}

export const DASH_TREE: DashFolderNode[] = [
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
export const ACTIVE_READ_DOC_IDS = new Set(['d6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12']);

export const FILE_ICON_MAP: Record<FileType, typeof faFileExcel> = {
  excel: faFileExcel, pdf: faFilePdf, powerpoint: faFilePowerpoint,
  word: faFileWord, zip: faFileZipper, other: faFile,
};
export const FILE_COLOR_MAP: Record<FileType, string> = {
  excel: '#517431', pdf: '#E94160', powerpoint: '#EF601A',
  word: '#2F3F7F', zip: '#6A6A69', other: '#868684',
};


// ── Documents page data ───────────────────────────────────────────────────────

export interface DocFile {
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

export interface FolderNode {
  id: string;
  name: string;
  count: number;
  children?: FolderNode[];
}

export const DOCS: DocFile[] = [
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

export const FOLDER_TREE: FolderNode[] = [
  { id: 'f1', name: '01. Financial',  count: 3, children: [{ id: 'f1a', name: '01.01 Financial Models',  count: 2 }, { id: 'f1b', name: '01.02 Audited Financials', count: 1 }] },
  { id: 'f2', name: '02. Commercial', count: 3, children: [{ id: 'f2a', name: '02.01 Management',        count: 2 }, { id: 'f2b', name: '02.02 Market Research',    count: 1 }] },
  { id: 'f3', name: '03. Legal',      count: 2, children: [{ id: 'f3a', name: '03.01 Policies',          count: 1 }, { id: 'f3b', name: '03.02 Contracts',          count: 1 }] },
  { id: 'f4', name: '04. HR',         count: 2, children: [{ id: 'f4a', name: '04.01 Org Charts',        count: 1 }, { id: 'f4b', name: '04.02 Employment',         count: 1 }] },
  { id: 'f5', name: '05. Technology', count: 2, children: [{ id: 'f5a', name: '05.01 Security',          count: 1 }, { id: 'f5b', name: '05.02 Infrastructure',     count: 1 }] },
  { id: 'f6', name: '06. Tax',        count: 1, children: [{ id: 'f6a', name: '06.01 Tax Analysis',      count: 1 }] },
];

export const TYPE_COLORS: Record<FileType, string> = {
  pdf: '#E94160', excel: '#517431', word: '#2F3F7F',
  powerpoint: '#EF601A', zip: '#6A6A69', other: '#868684',
};

// ── Rich text page content ────────────────────────────────────────────────────

export const RICH_TEXT_CONTENT: Record<string, string[][]> = {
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
export const FALLBACK_PARAGRAPHS: string[][] = [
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

export function getRichTextParagraphs(docName: string, pageNum: number): string[] {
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

export type SortBy = 'index' | 'dateNewest' | 'dateOldest' | 'fileType' | 'unread' | 'name';

export function addedAtToSortKey(addedAt: string): number {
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

export function getDocIndexMap(tree: DashFolderNode[]): Map<string, string> {
  const map = new Map<string, string>();
  function walk(node: DashTreeNode) {
    if (node.kind === 'doc') { map.set(node.docId, node.index); return; }
    node.children.forEach(walk);
  }
  tree.forEach(walk);
  return map;
}

// ── Search ──
export const PEOPLE = [
  { id: 'p1', name: 'Alex Greenwood',  role: 'Deal Lead · Apex Capital',          initials: 'AG' },
  { id: 'p2', name: 'Sarah Chen',      role: 'Associate · Apex Capital',           initials: 'SC' },
  { id: 'p3', name: 'Irwin Fletcher',  role: 'Reviewer · Apex Capital',            initials: 'IF' },
  { id: 'p4', name: 'Marcus Webb',     role: 'Legal Advisor · Webb & Partners',    initials: 'MW' },
  { id: 'p5', name: 'Priya Kapoor',    role: 'Tax Counsel · Apex Capital',         initials: 'PK' },
];

export function aiAnswerFor(q: string): string {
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

// ── Sidecar ──
export interface SidecarDocRef { name: string; page: number; }

export interface SidecarMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
  docRefs?: SidecarDocRef[];
  thinking?: boolean;
  quickSummaryDoc?: { name: string; fileType: FileType };
}

export const CANNED_AI_RESPONSES: Array<{ text: string; docRefs?: SidecarDocRef[] }> = [
  { text: "That's a good question. Based on the documents in this data room, the financial statements reflect consistent growth with some nuances worth digging into. Let me know if you'd like me to go deeper on any specific document." },
  { text: "Based on my review of Project Lighthouse's data room, this appears to be an area with solid documentation. The relevant workstream files cover this in detail — want me to summarise a specific document?" },
  { text: "Interesting question. Across the deal documents, there are a few points worth flagging here. The legal and financial workstreams both touch on this. Shall I walk through the key findings?" },
  { text: "From what I can see in the data room, this area looks generally clean, though there are one or two items worth a closer look. Would you like me to surface the most relevant documents?" },
];

let cannedResponseIdx = 0;

export function getNextCannedResponse(): { text: string; docRefs?: SidecarDocRef[] } {
  const response = CANNED_AI_RESPONSES[cannedResponseIdx % CANNED_AI_RESPONSES.length];
  cannedResponseIdx += 1;
  return response;
}

// Seed annotations — lifted to top-level state initial value
export const BIG_DEAL_SEED_ANNOTATIONS: Annotation[] = [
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

export const SEED_ANNOTATIONS: Annotation[] = [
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

export type Scenario = 'fresh' | 'active';
export type DealSize = 'small' | 'big';

