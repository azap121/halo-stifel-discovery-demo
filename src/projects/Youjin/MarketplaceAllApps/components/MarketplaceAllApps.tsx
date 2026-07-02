import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  InputAdornment,
  LinearProgress,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import {
  faArrowLeft,
  faArrowRight,
  faCabinetFiling,
  faCheck,
  faChevronDown,
  faChevronUp,
  faCode,
  faEnvelope,
  faFileLines,
  faGear,
  faGlobe,
  faGrid2Plus,
  faHandshake,
  faHouse,
  faMagnifyingGlass,
  faMinus,
  faPhone,
  faRectangleHistory,
  faStar as faStarOutline,
  faTableCellsLarge,
} from '@fortawesome/pro-light-svg-icons';
import { faStar as faStarFilled } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { DatasitePrototypeShell } from '~/shared';
import { faDatasiteLogo } from '~/shared/icons/faDatasiteLogo';
import { appLogos, partnerLogos } from '~/assets/app-logos';
import marketplaceBannerLight from '~/assets/marketplace-banner-light.svg';
import marketplaceBannerDark from '~/assets/marketplace-banner-dark.svg';
import {
  amber,
  amethyst,
  jade,
  moondust,
  ruby,
  tanzanite,
  topaz,
  turquoise,
} from '~/theme/halo/theme';

// ── Types ─────────────────────────────────────────────────────────────────────

type ChipLabel = 'Most Popular' | 'Featured' | 'New' | 'Analyst Favorite';
type AppType = 'standalone' | 'product' | 'plugin';
type DealSide = 'sell-side' | 'buy-side' | 'universal';
type AppCategory = 'Research & Sourcing' | 'Document Tools' | 'Analytics';

interface AppData {
  id: string;
  name: string;
  description: string;
  initial: string;
  bgColor: string;
  rating: number | null;
  chip?: ChipLabel;
  type: AppType;
  side?: DealSide;
  categories?: AppCategory[];
}

interface AppDetailContent {
  tagline: string;
  aboutText: string;
  category: string;
  developer: string;
  features: string[];
  benefits: string[];
  faqs: { q: string; a: string }[];
  reviewCount: number;
  reviews: { name: string; title: string; rating: number; text: string; date: string }[];
}

interface PartnerReview {
  name: string;
  title: string;
  rating: number;
  text: string;
  date: string;
}

interface PartnerData {
  id: string;
  name: string;
  description: string; // short card blurb
  tagline: string;     // full banner subtitle
  aboutText: string;
  initial: string;
  bgColor: string;
  website: string;
  ctaLabel: string;
  email: string;
  phone: string;
  tier: 'Listed' | 'Preferred' | 'Strategic';
  services: string[];
  benefits: string[];
  faqs: { q: string; a: string }[];
  rating: number;
  reviewCount: number;
  reviews: PartnerReview[];
}

// ── Chip color config ─────────────────────────────────────────────────────────

const chipStyles: Record<ChipLabel, { bgcolor: string; color: string }> = {
  'Most Popular':     { bgcolor: moondust[200], color: moondust[700] },
  'Featured':         { bgcolor: moondust[200], color: moondust[700] },
  'New':              { bgcolor: moondust[200], color: moondust[700] },
  'Analyst Favorite': { bgcolor: moondust[200], color: moondust[700] },
};

// ── App data (partners excluded) ──────────────────────────────────────────────

const featuredApps: AppData[] = [
  { id: 'similar-companies', name: 'Similar Companies', description: 'Find look-alike companies fast — powered by Grata', initial: 'SC', bgColor: turquoise[600], rating: 4.8, type: 'standalone' },
  { id: 'blueflame-research', name: 'Blueflame Research', description: 'In-depth investment insights powered by AI', initial: 'BR', bgColor: tanzanite[700], rating: 4.6, chip: 'New', type: 'standalone' },
];

const recommendedApps: AppData[] = [
  { id: 'doc-comparison', name: 'Document Comparison', description: 'Spot the difference instantly', initial: 'DC', bgColor: ruby[500], rating: 5.0, chip: 'Most Popular', type: 'standalone' },
  { id: 'convert-excel', name: 'Convert to Excel', description: 'Turn PDFs and deal documents into structured Excel instantly', initial: 'CE', bgColor: jade[600], rating: 4.5, type: 'standalone' },
  { id: 'watermark', name: 'Watermark', description: 'Watermark any document for multiple recipients', initial: 'W', bgColor: amethyst[400], rating: 4.1, chip: 'Analyst Favorite', type: 'standalone' },
  { id: 'translate', name: 'Translate', description: 'Translate your documents from over 100 languages quickly', initial: 'T', bgColor: topaz[600], rating: 4.8, chip: 'Analyst Favorite', type: 'standalone' },
];

// Canonical app list — no partner apps, no duplicates
const allApps: AppData[] = [
  // ── Standalone (free, try directly) ──────────────────────────────────────
  { id: 'similar-companies',   name: 'Similar Companies',    description: 'Find look-alike companies fast — powered by Grata', initial: 'SC', bgColor: turquoise[600], rating: 4.8, chip: 'Featured', type: 'standalone', categories: ['Research & Sourcing'] },
  { id: 'blueflame-research',  name: 'Blueflame Research',   description: 'In-depth investment insights powered by AI', initial: 'BR', bgColor: tanzanite[700], rating: 4.6, chip: 'New', type: 'standalone', categories: ['Research & Sourcing'] },
  { id: 'watermark',           name: 'Watermark',            description: 'Watermark any document for multiple recipients', initial: 'W', bgColor: amethyst[400], rating: 4.1, type: 'standalone', categories: ['Document Tools'] },
  { id: 'cim-summary',         name: 'CIM Summary',          description: 'Instantly extract key terms from any CIM using AI', initial: 'CS', bgColor: topaz[500], rating: 4.4, type: 'standalone', categories: ['Research & Sourcing'] },
  { id: 'convert-excel',       name: 'Convert to Excel',     description: 'Turn PDFs and deal documents into structured Excel instantly', initial: 'CE', bgColor: jade[600], rating: 4.5, type: 'standalone', categories: ['Document Tools'] },
  { id: 'doc-comparison',      name: 'Document Comparison',  description: 'Spot the difference instantly', initial: 'DC', bgColor: ruby[500], rating: 5.0, type: 'standalone', categories: ['Document Tools'] },
  { id: 'esignature',          name: 'E-Signature',          description: 'Secure document signing for deal professionals', initial: 'ES', bgColor: tanzanite[600], rating: 4.6, type: 'standalone', categories: ['Document Tools'] },
  { id: 'rapid-redact',        name: 'Rapid Redact',         description: 'AI-powered redaction for sensitive deal documents', initial: 'RR', bgColor: ruby[700], rating: 4.3, type: 'standalone', categories: ['Document Tools'] },
  { id: 'translate',           name: 'Translate',            description: 'Translate your documents from over 100 languages quickly', initial: 'T', bgColor: topaz[600], rating: 4.8, type: 'standalone', categories: ['Document Tools'] },
  // ── Product (create project or request demo) ──────────────────────────────
  { id: 'diligence',   name: 'Diligence',  description: 'Trust the premier sell-side data room', initial: 'D', bgColor: tanzanite[800], rating: 4.7, type: 'product', side: 'sell-side' },
  { id: 'acquire',     name: 'Acquire',    description: 'Trust the premier buy-side data room', initial: 'Aq', bgColor: amber[500], rating: 5.0, type: 'product', side: 'buy-side' },
  { id: 'prepare',     name: 'Prepare',    description: 'Be ready for any transaction', initial: 'Pr', bgColor: amber[400], rating: 4.4, type: 'product', side: 'sell-side' },
  { id: 'pipeline',    name: 'Pipeline',   description: 'Capture opportunities in one place', initial: 'Pi', bgColor: amethyst[600], rating: 4.8, type: 'product', side: 'buy-side' },
  { id: 'outreach',    name: 'Outreach',   description: 'Optimize your deal marketing', initial: 'O', bgColor: jade[500], rating: 3.8, type: 'product', side: 'sell-side' },
  { id: 'archive',     name: 'Archive',    description: 'Preserve and protect your project data', initial: 'Ar', bgColor: ruby[600], rating: 4.5, type: 'product', side: 'universal' },
  // ── Plugin (integrates into your project) ────────────────────────────────
  { id: 'project-dashboard', name: 'Project Dashboard', description: 'Customisable deal analytics inside your data room', initial: 'PD', bgColor: moondust[600], rating: 4.2, type: 'standalone', categories: ['Analytics'] },
  { id: 'mobile',            name: 'Mobile',             description: 'Full Datasite access from iOS and Android', initial: 'Mo', bgColor: moondust[700], rating: null, type: 'standalone', categories: ['Analytics'] },
];

// ── App detail content ────────────────────────────────────────────────────────

const appDetails: Record<string, AppDetailContent> = {
  'similar-companies': {
    tagline: 'Find look-alike private companies fast — powered by Grata intelligence',
    aboutText: "Similar Companies uses Grata's private market intelligence engine to surface look-alike companies based on a target you already know. Enter any company name or URL, and the tool returns a ranked list of comparable businesses with matching business model, size, geography, and sector signals — ideal for deal sourcing, competitive analysis, and market mapping.",
    category: 'AI & Research',
    developer: 'Datasite',
    features: ['Look-alike company search by URL or name', 'Private company coverage across 10M+ businesses', 'Filter by geography, size, and sector', 'Export results to CSV or CRM'],
    benefits: ['Skip hours of manual comparable company research', 'Surface targets you would never find in public databases', 'Powered by Grata — the leading private market intelligence platform', 'Completely free — no subscription required'],
    faqs: [
      { q: 'How does Similar Companies work?', a: 'Enter any company name or website URL. The engine uses Grata\'s AI to analyze business model, technology, geography, and size signals, then returns the closest matches from a database of 10M+ private companies.' },
      { q: 'Is this the same as full Grata access?', a: 'No — Similar Companies is a free preview focused on look-alike search. Full Grata access (available through the Partnerships directory) includes complete market mapping, ownership intelligence, and deal-signal alerts.' },
      { q: 'Can I save or export results?', a: 'Yes. You can bookmark individual companies and export a list to CSV directly from the results view.' },
    ],
    reviewCount: 18,
    reviews: [
      { name: 'James Whitfield', title: 'Associate at Goldman Sachs', rating: 5, text: 'Saved me two hours of comp set research on a live mandate. The look-alike quality is genuinely impressive for a free tool.', date: 'Apr 15, 2026' },
      { name: 'Priya Nair', title: 'VP at Warburg Pincus', rating: 5, text: 'This is now my first stop whenever I need a quick comp set for a target. Clean, fast, and surprisingly deep on private companies.', date: 'Apr 28, 2026' },
    ],
  },
  'blueflame-research': {
    tagline: 'AI-powered investment research — summaries, comps, and market context in seconds',
    aboutText: 'Blueflame Research is a standalone AI research tool for investment professionals. Ask any market or company question and get a structured answer grounded in up-to-date financial data, news, and M&A precedents. Accelerate your early-stage diligence, prep for management meetings faster, and surface the context your team needs before it asks.',
    category: 'AI & Research',
    developer: 'Blueflame AI',
    features: ['Natural-language market and company Q&A', 'AI-generated comparable transaction summaries', 'News and regulatory filing synthesis', 'Exportable research briefs in Word/PDF'],
    benefits: ['Cut first-pass research time from half a day to under an hour', 'Answers grounded in real data — not hallucinated', 'No setup required — try it immediately with any question', 'Works alongside your existing workflow'],
    faqs: [
      { q: 'What data sources does Blueflame Research use?', a: 'Blueflame Research draws on public filings, news, deal databases, and licensed financial data. All answers include source citations so you can verify and follow up.' },
      { q: 'Is my query data private?', a: 'Yes. Queries are not used to train shared models. Blueflame Research is SOC 2 Type II certified and all data is encrypted in transit and at rest.' },
      { q: 'How is this different from the full Blueflame AI platform?', a: 'Blueflame Research is the free standalone query tool. The full Blueflame AI platform (available in Partnerships) adds document intelligence against your own deal files and workflow automation.' },
    ],
    reviewCount: 11,
    reviews: [
      { name: 'Olivia Chang', title: 'Analyst at Lazard', rating: 5, text: 'I used this to prep for a management meeting in 45 minutes instead of half a day. The comp transaction summary was spot-on.', date: 'May 1, 2026' },
      { name: 'Marcus Reid', title: 'Director at Houlihan Lokey', rating: 4, text: 'Really solid for early-stage research. Occasionally needs a follow-up question to get the depth I need but the base answer is always a strong starting point.', date: 'May 6, 2026' },
    ],
  },
  'watermark': {
    tagline: 'Apply visible or invisible watermarks to documents for any recipient in your data room',
    aboutText: 'Watermark gives you precise control over how your sensitive deal documents travel. Apply dynamic visible watermarks (recipient name, date, IP address) or invisible digital watermarks across any file in your Datasite room — individually or in bulk. If a document leaks, you can trace it back to the source instantly.',
    category: 'Document Tools',
    developer: 'Datasite',
    features: ['Dynamic visible watermarks with recipient metadata', 'Invisible forensic watermarks for leak tracing', 'Bulk application across folders or the entire data room', 'Supports PDF, Word, PowerPoint, and image files'],
    benefits: ['Deter unauthorised sharing before it happens', 'Trace any leaked document to its source in seconds', 'No extra steps for recipients — they download normally', 'Works on all file types, not just PDFs'],
    faqs: [
      { q: 'Can I watermark documents already in the data room?', a: 'Yes. Watermark can be applied to existing files without re-uploading. Changes take effect immediately for any subsequent downloads.' },
      { q: 'Do recipients know the document is watermarked?', a: 'Visible watermarks are obvious by design. Invisible (forensic) watermarks are undetectable to the recipient but carry a unique signature that Datasite can decode if a leak occurs.' },
    ],
    reviewCount: 34,
    reviews: [
      { name: 'Sarah Mitchell', title: 'MD at Evercore', rating: 4, text: 'We made forensic watermarking standard on every sell-side. It has changed how counterparties handle our documents.', date: 'Apr 10, 2026' },
      { name: 'Tom Blackwood', title: 'Associate at Linklaters', rating: 5, text: 'Caught a leak on a live deal within hours. The forensic trace was conclusive. Cannot put a price on that.', date: 'Apr 22, 2026' },
    ],
  },
  'cim-summary': {
    tagline: 'Extract key terms from any CIM in seconds using AI — no manual reading required',
    aboutText: 'CIM Summary uses AI to read a Confidential Information Memorandum and surface the deal terms, financial highlights, management team, risk factors, and transaction structure that matter most to your evaluation. Upload any CIM and get a structured brief ready for your IC memo or partner update in under a minute.',
    category: 'AI & Research',
    developer: 'Datasite',
    features: ['Automatic extraction of deal terms and financial highlights', 'Management team and ownership structure summary', 'Risk factors and competitive positioning analysis', 'Structured output ready to paste into an IC memo'],
    benefits: ['Read a 100-page CIM in under 60 seconds', 'Consistent extraction format across every deal reviewed', 'Identify red flags before committing analyst time', 'Completely free — no usage limits'],
    faqs: [
      { q: 'What file types does CIM Summary support?', a: 'CIM Summary accepts PDF and Word documents up to 50MB. For best results, use the original digital PDF rather than a scanned copy.' },
      { q: 'Is my CIM data kept private?', a: 'Yes. Uploaded documents are processed in an isolated environment and are never used to train shared AI models. Files are automatically deleted after 24 hours.' },
    ],
    reviewCount: 9,
    reviews: [
      { name: 'Aisha Thompson', title: 'VP at KKR', rating: 5, text: 'We screen 30+ CIMs a week. This cut our initial pass time by 70%. The extraction quality is better than what a junior analyst produces.', date: 'Apr 5, 2026' },
      { name: 'Felix Wagner', title: 'Associate at Freshfields', rating: 4, text: 'Good for deal term extraction. I still read the full document for legal risk sections but the CIM summary saves me a solid hour per deal.', date: 'Apr 19, 2026' },
    ],
  },
  'convert-excel': {
    tagline: 'Turn any PDF or deal document into clean, structured Excel — instantly',
    aboutText: "Convert to Excel uses AI to extract tables, financial schedules, and structured data from PDFs, Word documents, and scanned deal materials, outputting them as clean, formula-free Excel files. No more manual reformatting of management accounts, data tapes, or cap tables — the AI handles the layout so you can get straight to analysis.",
    category: 'Document Tools',
    developer: 'Datasite',
    features: ['Table and financial schedule extraction from PDF/Word/scanned files', 'Automatic column and row structure detection', 'Multi-sheet output for multi-table documents', 'Supports merged cells, subtotals, and nested headers'],
    benefits: ['Eliminate hours of manual data re-entry per deal', 'Works on scanned documents, not just digital PDFs', 'Clean output with no hidden formatting artifacts', 'Free to use — no per-conversion fee'],
    faqs: [
      { q: 'Does it work on scanned PDFs?', a: 'Yes. Convert to Excel includes OCR for scanned documents. Accuracy is highest on clearly printed text; handwritten annotations are not supported.' },
      { q: 'How many pages can I convert at once?', a: 'You can convert documents up to 200 pages or 50MB per upload. For larger documents, split into sections for best results.' },
    ],
    reviewCount: 28,
    reviews: [
      { name: 'Lena Fischer', title: 'Analyst at Deutsche Bank', rating: 5, text: 'I converted a 120-page management accounts pack in under 2 minutes. The table structure was perfect — saved me at least 3 hours.', date: 'Mar 28, 2026' },
      { name: 'Chris Park', title: 'Associate at Rothschild & Co', rating: 5, text: 'Best tool in the whole marketplace. We use it on every data tape and cap table. The output is cleaner than what we used to do manually.', date: 'Apr 14, 2026' },
    ],
  },
  'doc-comparison': {
    tagline: 'Compare two versions of any document and instantly highlight every change',
    aboutText: 'Document Comparison is the fastest way to identify what changed between two versions of a contract, disclosure schedule, or deal document. Upload any two files and get a clean redline in seconds — highlighting insertions, deletions, and formatting changes side by side. No Word Track Changes, no manual markup, no missed edits.',
    category: 'Document Tools',
    developer: 'Datasite',
    features: ['Side-by-side redline with colour-coded changes', 'Word, PDF, and PowerPoint support', 'Paragraph-level and word-level granularity toggle', 'Downloadable comparison report in Word or PDF'],
    benefits: ['Never miss a change in a negotiated document again', 'Faster than manual review or Word Track Changes', 'Works across file types — compare a Word draft against a signed PDF', 'Free and unlimited — no watermarks on output'],
    faqs: [
      { q: 'Can I compare a Word document against a PDF?', a: 'Yes. Document Comparison can compare across formats — Word vs PDF, PDF vs PDF, or Word vs Word. The output is always a clean, readable redline.' },
      { q: 'What is the maximum file size?', a: 'Each file can be up to 50MB. Documents over 500 pages may take a few extra seconds to process.' },
    ],
    reviewCount: 52,
    reviews: [
      { name: 'Rachel Kim', title: 'Associate at Cleary Gottlieb', rating: 5, text: 'We run this on every marked draft before sending to the client. It catches things Track Changes misses. Absolutely essential.', date: 'Apr 8, 2026' },
      { name: 'David Osei', title: 'Senior Associate at Allen & Overy', rating: 5, text: 'Compared a 300-page SPA in under 10 seconds. The output was cleaner than our in-house review tool. Remarkable.', date: 'Apr 25, 2026' },
    ],
  },
  'esignature': {
    tagline: 'Collect legally binding signatures on deal documents — directly within Datasite',
    aboutText: 'E-Signature lets you send any document for signature without leaving the Datasite platform. Set signing order, add signature fields, track status in real time, and receive completed documents back into your data room automatically. Fully compliant with eIDAS, ESIGN, and UETA — legally binding in 180+ countries.',
    category: 'Document Tools',
    developer: 'Datasite',
    features: ['Sequential and parallel signing workflows', 'Signature field placement with drag-and-drop', 'Real-time status tracking per signer', 'Automatic completed document storage in data room'],
    benefits: ['Close deals faster — no printing, scanning, or courier delays', 'Legally binding in 180+ countries out of the box', 'Full audit trail with timestamps and IP addresses', 'No separate DocuSign account or subscription needed'],
    faqs: [
      { q: 'Is E-Signature legally binding?', a: 'Yes. Datasite E-Signature is compliant with eIDAS (EU), ESIGN (US), and UETA, and is legally recognised in over 180 countries. Each completed envelope includes a tamper-evident audit certificate.' },
      { q: 'Can external parties sign without a Datasite account?', a: 'Yes. Signers receive an email link and can sign directly in their browser — no account, app download, or login required.' },
    ],
    reviewCount: 21,
    reviews: [
      { name: 'Natalie Brooks', title: 'Counsel at Sidley Austin', rating: 5, text: 'We signed closing documents on a cross-border transaction across 6 jurisdictions with zero issues. The audit trail held up to regulatory scrutiny.', date: 'Apr 2, 2026' },
      { name: 'Kai Lundgren', title: 'CFO at Nordic Capital', rating: 4, text: 'Works smoothly for standard signature collection. Would love more advanced conditional routing but for our 90% use case it is perfect.', date: 'Apr 17, 2026' },
    ],
  },
  'rapid-redact': {
    tagline: 'AI-powered redaction of sensitive content across your entire document set in minutes',
    aboutText: 'Rapid Redact uses AI to identify and remove personally identifiable information, financial terms, and sensitive clauses across hundreds of documents at once. Review AI suggestions category by category, approve or dismiss each finding, and publish a clean redacted set — all without touching individual pages manually.',
    category: 'AI & Document Tools',
    developer: 'Datasite',
    features: ['AI-detected PII, financial data, and sensitive clause redaction', 'Category-level bulk review and approve/dismiss workflow', 'Redaction preview before publishing', 'Supports PDF, Word, and image-based documents'],
    benefits: ['Redact 500 documents in the time it takes to manually do 5', 'AI catches sensitive content a manual review would miss', 'Defensible audit trail of every redaction decision', 'Integrates directly with your Datasite data room'],
    faqs: [
      { q: 'Can I review AI suggestions before finalising redactions?', a: 'Yes. Every AI suggestion is presented for your review — you can approve, dismiss, or edit each one individually or in bulk by category before any redaction is applied.' },
      { q: 'What types of sensitive content does the AI detect?', a: 'The AI detects PII (names, emails, phone numbers, addresses), financial identifiers (bank accounts, tax IDs), legal terms (indemnity caps, exclusivity clauses), and custom keywords you define.' },
    ],
    reviewCount: 7,
    reviews: [
      { name: 'Sophie Laurent', title: 'Head of Legal at Ardian', rating: 5, text: 'We redacted a 2,000-document VDR in 4 hours. The same job used to take a paralegal team two weeks. The AI accuracy was above 95%.', date: 'Apr 29, 2026' },
      { name: 'Ben Hartley', title: 'Associate at Freshfields', rating: 4, text: 'Excellent for bulk PII redaction. The custom keyword feature is powerful once you build out your firm\'s clause library.', date: 'May 3, 2026' },
    ],
  },
  'translate': {
    tagline: 'Machine-translate deal documents into 100+ languages while preserving original formatting',
    aboutText: 'Translate converts documents from any language to any other — preserving tables, headers, footnotes, and layout exactly as they appear in the original. Upload a document directly or translate files already in your data room. Supports 100+ language pairs including all major European, Asian, and Middle Eastern languages.',
    category: 'Document Tools',
    developer: 'Datasite',
    features: ['100+ language pairs including right-to-left scripts', 'Layout and formatting preservation (tables, headers, footnotes)', 'Batch translation of entire folders', 'Side-by-side original and translated view'],
    benefits: ['Receive foreign-language documents and understand them immediately', 'Preserve document structure — no reformatting after translation', 'Translate an entire VDR for cross-border deals with one click', 'Free and unlimited'],
    faqs: [
      { q: 'Does translation preserve the original document layout?', a: 'Yes. Translate preserves tables, column alignment, headers, and footnotes. Right-to-left languages (Arabic, Hebrew) are handled with correct mirrored layout.' },
      { q: 'How accurate is the translation?', a: 'Translate uses enterprise-grade neural machine translation. Accuracy is high for standard business and legal language. For binding legal documents, we recommend human review of translated output.' },
    ],
    reviewCount: 19,
    reviews: [
      { name: 'Mei Zhang', title: 'Director at CITIC Capital', rating: 5, text: 'We reviewed a German-language data room for a cross-border acquisition entirely through Translate. The table formatting came through perfectly.', date: 'Mar 22, 2026' },
      { name: 'Yusuf Adeyemi', title: 'Counsel at Baker McKenzie', rating: 4, text: 'Fast and reliable for European languages. Arabic layout handling is much better than any other tool we have tested.', date: 'Apr 11, 2026' },
    ],
  },
  'diligence': {
    tagline: "The world's leading virtual data room — built for speed, security, and deal certainty",
    aboutText: "Datasite Diligence is the VDR of choice for the world's most complex M&A transactions. Over 14,000 deals a year run on Diligence — from sub-$50M mid-market processes to $50B+ cross-border mega-deals. Purpose-built for sell-side teams who need to move fast without compromising security or control.",
    category: 'Core Product',
    developer: 'Datasite',
    features: ['AI-powered document organisation and indexing', 'Granular permission controls at file and folder level', 'Real-time Q&A with smart-routing and deduplication', 'Audit trail and activity analytics for every user action'],
    benefits: ['Set up a fully indexed VDR in hours, not days', 'Trusted by 4,000+ financial advisors globally', 'Regulatory-grade security — ISO 27001, SOC 2, GDPR', 'Dedicated 24/7 support team for live deal situations'],
    faqs: [
      { q: 'How long does it take to set up a Diligence data room?', a: 'Most deal teams have a fully configured, permission-set data room live within 4 hours of kick-off. Datasite\'s onboarding team handles the initial structure if needed.' },
      { q: 'How do I get started?', a: 'You can create a new Diligence project directly from the Marketplace if you have an active Datasite subscription. If not, request a demo and our team will walk you through pricing and set-up.' },
    ],
    reviewCount: 142,
    reviews: [
      { name: 'Caroline Hughes', title: 'Partner at Kirkland & Ellis', rating: 5, text: 'We have run 200+ deals on Diligence over 10 years. The reliability and the support team are in a different class from any alternative.', date: 'Apr 30, 2026' },
      { name: 'Hiroshi Tanaka', title: 'MD at Nomura', rating: 5, text: 'The Q&A workflow alone saves us two hours a day on a live deal. Nothing else comes close for large, complex cross-border processes.', date: 'May 4, 2026' },
    ],
  },
  'acquire': {
    tagline: 'The first virtual data room built from the ground up for buy-side M&A teams',
    aboutText: 'Datasite Acquire is purpose-built for buy-side M&A — giving acquirers a structured workspace to manage target evaluation, diligence requests, advisor coordination, and deal documents all in one place. Replace scattered spreadsheets and email threads with a single deal environment from first look to close.',
    category: 'Core Product',
    developer: 'Datasite',
    features: ['Deal pipeline and target tracking', 'Integrated diligence request management', 'Advisor and counterparty collaboration workspace', 'Automatic document organisation and version control'],
    benefits: ['Run 10 parallel processes without losing track of any', 'Structured diligence tracker replaces spreadsheet management', 'One environment from NDA to signing — no handoffs between tools', 'Works seamlessly with Diligence sell-side rooms'],
    faqs: [
      { q: 'How is Acquire different from Diligence?', a: 'Diligence is optimised for sell-side teams managing a VDR. Acquire is built for buy-side teams managing their own deal pipeline, diligence workflow, and advisor relationships — often accessing multiple sell-side rooms simultaneously.' },
      { q: 'Can I request a trial?', a: 'Yes — request a demo and our team will set up a live Acquire environment for your next deal.' },
    ],
    reviewCount: 38,
    reviews: [
      { name: 'Elena Sokolova', title: 'Head of M&A at Siemens', rating: 5, text: 'Acquire replaced four separate tools we were using. Deal teams love having everything in one place — especially when running multiple processes in parallel.', date: 'Apr 3, 2026' },
      { name: 'Patrick Gallagher', title: 'Director at Bain Capital', rating: 5, text: 'The diligence tracker is excellent. We can see exactly where every request stands without chasing the sell-side advisor.', date: 'Apr 24, 2026' },
    ],
  },
  'prepare': {
    tagline: 'Build your deal room before you are ready to launch — and be ready the moment you are',
    aboutText: "Datasite Prepare lets you structure, populate, and stage your data room in private before inviting any counterparties. Organise documents, set permissions, draft your index, and run internal reviews — all before your process goes live. When you're ready, flipping to live takes one click.",
    category: 'Core Product',
    developer: 'Datasite',
    features: ['Private staging environment for pre-launch preparation', 'AI-assisted document index suggestions', 'Internal review and approval workflow before going live', 'One-click transition to a live Diligence data room'],
    benefits: ['Arrive at process launch with a polished, fully indexed data room', 'Reduce the 48-hour fire-drill before a process launch to a calm handoff', 'Sell-side advisors and clients can work in parallel without seeing each other', "Pre-built index templates for common deal types — don't start from scratch"],
    faqs: [
      { q: 'Does Prepare connect directly to Diligence?', a: 'Yes. When your Prepare environment is ready, it converts directly into a Diligence data room. Permissions, index structure, and documents all carry over — no re-upload required.' },
      { q: 'Who can access the Prepare environment before launch?', a: 'Only internal team members you explicitly invite. External counterparties have no visibility until you flip the room to live.' },
    ],
    reviewCount: 24,
    reviews: [
      { name: 'Isabelle Moreau', title: 'Director at BNP Paribas', rating: 5, text: 'We launched a full sell-side process for a €800M transaction with a beautifully organised data room. Prepare made the difference.', date: 'Mar 15, 2026' },
      { name: 'Tom Riley', title: 'VP at Centerbridge', rating: 4, text: 'The AI index suggestions cut our prep time significantly. The one-click launch to Diligence is seamless.', date: 'Apr 9, 2026' },
    ],
  },
  'pipeline': {
    tagline: 'Track, manage, and advance your buy-side deal opportunities in a single workspace',
    aboutText: 'Datasite Pipeline gives buy-side deal teams a structured CRM-style view of every active and prospective target — with deal stage tracking, advisor relationships, document management, and activity timelines all in one place. Stop managing your pipeline in spreadsheets and start moving deals forward with full context.',
    category: 'Core Product',
    developer: 'Datasite',
    features: ['Deal stage pipeline with drag-and-drop progression', 'Target company profiles with document and contact history', 'Advisor and intermediary relationship tracking', 'Integration with Acquire for seamless diligence handoff'],
    benefits: ['Never lose track of a target or miss a follow-up', 'One workspace for BD, deal team, and management reporting', 'Replaces your Excel deal tracker with a live, collaborative view', 'Works with your existing deal flow — import from CSV or email'],
    faqs: [
      { q: 'How does Pipeline integrate with Acquire?', a: 'When a Pipeline target reaches diligence stage, you can launch an Acquire room directly from the target record. Documents, contacts, and deal history carry over automatically.' },
      { q: 'Can I share Pipeline views with my IC or management committee?', a: 'Yes. Pipeline supports read-only reporting views that can be shared with stakeholders outside your deal team.' },
    ],
    reviewCount: 17,
    reviews: [
      { name: 'Natasha Ivanova', title: 'Principal at CVC Capital', rating: 5, text: 'Finally replaced our 15-tab Excel deal tracker. The pipeline view is exactly what every PE deal team needs but never had.', date: 'Apr 7, 2026' },
      { name: 'Andrew Chen', title: 'VP at Francisco Partners', rating: 4, text: 'Great for tracking active processes. The Acquire integration means we spend zero time on handoff when a target moves to diligence.', date: 'Apr 21, 2026' },
    ],
  },
  'outreach': {
    tagline: 'Run targeted, professional marketing campaigns for your sell-side M&A process',
    aboutText: 'Datasite Outreach gives sell-side advisors a structured environment to manage buyer outreach — from building and segmenting target lists to sending templated NDA invitations, tracking opens and responses, and maintaining a clean audit trail for the entire marketing phase. Replace email folders and spreadsheet contact logs with a purpose-built process tool.',
    category: 'Core Product',
    developer: 'Datasite',
    features: ['Buyer list management with segmentation and status tracking', 'Branded NDA and teaser distribution with tracking', 'Response and engagement analytics per contact', 'Seamless handoff to Diligence when buyers progress'],
    benefits: ['Run a 200-party process without losing a single thread', 'Branded outreach that looks professional from day one', 'Real-time engagement data tells you who to call next', 'Full audit trail protects you in any post-signing dispute'],
    faqs: [
      { q: 'Can I import my existing buyer contact list?', a: 'Yes. Outreach supports CSV import for contact lists. You can also pull contacts directly from your existing Datasite projects.' },
      { q: 'Does Outreach connect to Diligence?', a: 'Yes. Once a buyer signs their NDA and progresses, you can grant them Diligence access directly from their Outreach record — no re-entry of contact details.' },
    ],
    reviewCount: 13,
    reviews: [
      { name: 'Jean-Marc Dubois', title: 'MD at Rothschild & Co', rating: 4, text: 'The outreach tracker replaced three separate tools we were stitching together. The engagement data is invaluable for prioritising follow-up calls.', date: 'Mar 31, 2026' },
      { name: 'Fiona Walsh', title: 'Director at Canaccord Genuity', rating: 4, text: 'Professional-looking outreach workflow from day one. Our clients comment on the quality of the process presentation before they even see the data room.', date: 'Apr 18, 2026' },
    ],
  },
  'archive': {
    tagline: 'Preserve, organise, and access your closed-deal data permanently',
    aboutText: 'Datasite Archive gives deal teams a secure, searchable permanent repository for every closed transaction. Automatically import from your Diligence data room at close, or upload from external sources. Archive is read-only — ensuring your deal record is tamper-proof for regulatory, reference, and dispute purposes long after closing.',
    category: 'Core Product',
    developer: 'Datasite',
    features: ['One-click import from Diligence at deal close', 'Full-text search across all archived documents', 'Granular access controls for post-close team members', 'Immutable audit trail — no document modification after archival'],
    benefits: ['Never lose a closed-deal document again', 'Regulatory-grade immutability — meets SEC, FCA, and MiFID II record-keeping requirements', 'Accessible by deal alumni years after the transaction', 'Significant storage cost savings vs. maintaining active VDRs'],
    faqs: [
      { q: 'Can I import non-Datasite deal documents into Archive?', a: 'Yes. Archive accepts bulk uploads from any source — Google Drive, SharePoint, email exports, or physical scan sets. All formats are indexed for full-text search.' },
      { q: 'Who can access an archived data room?', a: 'Access is controlled by the archive administrator. You can grant read-only access to specific users, groups, or external parties with time-limited tokens.' },
    ],
    reviewCount: 9,
    reviews: [
      { name: 'Claudia Reyes', title: 'General Counsel at Advent International', rating: 5, text: 'We archive every deal the moment it closes. Three years in, we have retrieved documents for two regulatory inquiries and two earn-out disputes — all resolved cleanly.', date: 'Apr 1, 2026' },
      { name: 'Simon Okafor', title: 'CFO at Investcorp', rating: 4, text: 'The full-text search across 15 years of deal history is remarkable. What used to require a week of paralegal time now takes 10 minutes.', date: 'Apr 16, 2026' },
    ],
  },
  'project-dashboard': {
    tagline: 'A customisable analytics dashboard built directly into your Datasite project',
    aboutText: 'Project Dashboard adds a live analytics layer to any active Datasite Diligence project. Track document access patterns, Q&A activity, user engagement by counterparty, and deal timeline milestones — all without leaving your data room. Deal teams and their clients get a shared view of process health in real time.',
    category: 'Plugin',
    developer: 'Datasite',
    features: ['Live document access heatmap by user and folder', 'Q&A activity and response time tracking', 'Counterparty engagement scoring and comparison', 'Configurable milestone timeline with status indicators'],
    benefits: ['Identify disengaged buyers before they go quiet', 'Know exactly which documents a counterparty has focused on', 'Present a professional process summary to your client at any moment', 'Zero setup — enable it on any existing Diligence project in one click'],
    faqs: [
      { q: 'Does enabling Project Dashboard affect my existing data room?', a: 'No. Project Dashboard is a read-only analytics layer. It does not change permissions, document access, or any other data room settings.' },
      { q: 'Can I share the dashboard with my client?', a: 'Yes. You can generate a shareable snapshot of the dashboard for your client, or grant them a live read-only view with configurable metric visibility.' },
    ],
    reviewCount: 6,
    reviews: [
      { name: 'Laurent Petit', title: 'Director at Jefferies', rating: 5, text: 'Enabled this on our current sell-side and it transformed how we brief the client. Real data instead of gut feel on buyer engagement.', date: 'May 2, 2026' },
      { name: 'Grace Okonkwo', title: 'VP at Lazard', rating: 4, text: 'The counterparty engagement scoring is surprisingly accurate. We called two buyers who had gone quiet based on the dashboard and both re-engaged.', date: 'May 7, 2026' },
    ],
  },
  'mobile': {
    tagline: 'Full Datasite access from iOS and Android — designed for deal professionals on the move',
    aboutText: 'The Datasite mobile app gives you secure, full-featured access to your data rooms, Q&A threads, and deal documents from any iOS or Android device. Biometric authentication, offline document access, and a native app experience designed for the pace of live M&A — not a browser wrapper.',
    category: 'Plugin',
    developer: 'Datasite',
    features: ['Full data room access with native iOS and Android interface', 'Biometric authentication (Face ID, fingerprint)', 'Offline document access for travel and secure zones', 'Real-time Q&A notifications and response workflow'],
    benefits: ['Stay on top of live deals from anywhere — not just your desk', 'Biometric login is faster and more secure than a password', 'Download documents before a flight — access them offline', 'Push notifications for Q&A, new documents, and milestones'],
    faqs: [
      { q: 'How do I install the Datasite mobile app?', a: 'Search for "Datasite" in the App Store (iOS) or Google Play Store (Android). Log in with your existing Datasite credentials — no separate setup required.' },
      { q: 'Is the mobile app included with my Datasite subscription?', a: 'Yes. The mobile app is included with all active Datasite subscriptions. There is no additional cost.' },
    ],
    reviewCount: 0,
    reviews: [],
  },
};

// ── Partner data ──────────────────────────────────────────────────────────────

const allPartners: PartnerData[] = [
  {
    id: 'thinkcell',
    name: 'think-cell',
    description: 'The foundation of successful presentations',
    tagline: 'Professional PowerPoint automation software for dealmakers and consultants',
    aboutText: 'think-cell is the leading PowerPoint automation software trusted by dealmakers, consultants, and business professionals worldwide. Our powerful add-in transforms how you create presentations by automating chart creation, maintaining consistent formatting, and dramatically reducing the time spent on slides. With think-cell, you can create professional, data-driven presentations in a fraction of the time, allowing you to focus on insights rather than formatting.',
    initial: 'tc',
    bgColor: ruby[700],
    website: 'think-cell.com',
    ctaLabel: 'Start Free Trial',
    email: 'contact@think-cell.com',
    phone: '+1 931-204-8230',
    tier: 'Strategic',
    services: ['Automated Chart Creation', 'Data Visualization Tools', 'Connecting buyers and sellers', 'Seamless CRM integration'],
    benefits: ['Save 70% working time on charts and presentations', 'Extensive template library for common presentation types', 'Works seamlessly with Windows and macOS', 'Professional, consistent formatting without manual effort'],
    faqs: [
      { q: 'How do I install think-cell?', a: 'think-cell installs as a PowerPoint add-in. Download the installer from our website and follow the setup wizard. No administrator rights required for personal installations.' },
      { q: 'How does the free trial work?', a: 'The free trial gives you full access to all think-cell features for 30 days, no credit card required. At the end of the trial you can purchase a license or let it expire.' },
      { q: "What's included in the free trial?", a: 'All chart types, data linking with Excel, automatic updates, and access to our template library are available during the trial period.' },
      { q: 'What types of charts can I create with think-cell?', a: 'think-cell supports 40+ chart types including waterfalls, Mekko, Gantt, and all standard chart formats. All can be linked live to Excel data.' },
    ],
    rating: 5.0,
    reviewCount: 20,
    reviews: [
      { name: 'Harry Nguyen', title: 'Analyst at J.P. Morgan', rating: 5, text: 'think-cell has transformed how we build charts. The automated layout and data linking save us countless hours, and the quality is always polished.', date: 'Jan 30, 2025' },
      { name: 'Alice Miller', title: 'Analyst at Moelis', rating: 5, text: 'think-cell has streamlined our charting workflow significantly, allowing us to focus on insights rather than layout and data updates.', date: 'Feb 15, 2025' },
      { name: 'Sarah Chen', title: 'Financial Analyst at Goldman Sachs', rating: 5, text: 'think-cell makes building complex waterfall and bridge charts effortless. What used to take 30 minutes now takes under 5.', date: 'Mar 5, 2025' },
      { name: 'David Park', title: 'Associate at McKinsey', rating: 5, text: 'The Excel data linking alone is worth it. Every time our numbers update, the charts just follow. No more manual reformatting before client reviews.', date: 'Mar 22, 2025' },
      { name: 'Priya Sharma', title: 'VP at Blackstone', rating: 4, text: 'Excellent for Mekko and waterfall charts. Once you learn the shortcuts it is genuinely faster than anything else I have tried.', date: 'Apr 3, 2025' },
      { name: 'James Okafor', title: 'Director at Lazard', rating: 5, text: 'We standardised on think-cell across the whole team. Presentation consistency improved overnight and onboarding new analysts is much easier now.', date: 'Apr 18, 2025' },
    ],
  },
  {
    id: 'ontra',
    name: 'Ontra',
    description: 'Fully automated sell-side NDA negotiation',
    tagline: 'Automate NDA negotiation and free your team for higher-value work',
    aboutText: 'Ontra is the global leader in AI-powered contract automation and intelligence for private markets. Our platform helps investment firms automate routine legal contracts — NDAs, subscription documents, side letters — so their legal and deal teams can focus on the work that matters most.',
    initial: 'O',
    bgColor: moondust[800],
    website: 'ontra.ai',
    ctaLabel: 'Request a Demo',
    email: 'partnerships@ontra.ai',
    phone: '+1 415-800-4200',
    tier: 'Preferred',
    services: ['NDA Automation', 'Subscription Document Processing', 'Side Letter Management', 'AI Contract Intelligence'],
    benefits: ['Reduce NDA cycle time from days to hours', 'Eliminate manual back-and-forth on standard contracts', 'Full audit trail and version history', 'Integrates directly with your existing deal workflow'],
    faqs: [
      { q: 'How does Ontra integrate with Datasite?', a: 'Ontra connects directly to your Datasite deal room, automatically routing NDAs to the right parties and tracking execution status in real time.' },
      { q: 'What contract types does Ontra support?', a: 'Ontra handles NDAs, subscription documents, side letters, and other high-volume routine legal agreements common in private markets.' },
    ],
    rating: 4.7,
    reviewCount: 14,
    reviews: [
      { name: 'Sarah Chen', title: 'General Counsel at Blackstone', rating: 5, text: 'Ontra cut our NDA turnaround from 3 days to under 4 hours. The AI negotiation is remarkably accurate on our standard positions.', date: 'Mar 5, 2025' },
      { name: 'James Park', title: 'Associate at Kirkland & Ellis', rating: 4, text: 'Solid automation for routine contracts. Occasionally needs manual intervention on non-standard terms but that is the exception, not the rule.', date: 'Mar 18, 2025' },
    ],
  },
  {
    id: 'grata',
    name: 'Grata',
    description: 'Unlock private market data and intelligence – all in one place',
    tagline: 'Private company intelligence for deal sourcing and market research',
    aboutText: 'Grata is the only B2B search engine built specifically for private markets. Our platform combines machine learning with proprietary data to give dealmakers comprehensive intelligence on millions of private companies — from financials and ownership to technology stack and hiring signals. Find the right targets faster and build conviction with better data.',
    initial: 'G',
    bgColor: turquoise[500],
    website: 'grata.com',
    ctaLabel: 'Get Started',
    email: 'hello@grata.com',
    phone: '+1 646-905-0555',
    tier: 'Strategic',
    services: ['Private Company Search', 'Market Mapping', 'Ownership Intelligence', 'Deal Sourcing Signals'],
    benefits: ['Access data on 10M+ private companies', 'AI-powered similarity search to find look-alike targets', 'Real-time hiring and technology signals', 'Seamless CRM export and workflow integrations'],
    faqs: [
      { q: 'How current is Grata\'s data?', a: 'Grata refreshes company data continuously using AI and web crawling. Most company profiles are updated within 30 days of any material change.' },
      { q: 'Can I export Grata data to my CRM?', a: 'Yes. Grata integrates with Salesforce, HubSpot, DealCloud, and Affinity. You can export individual companies or bulk lists directly from search results.' },
    ],
    rating: 4.4,
    reviewCount: 9,
    reviews: [
      { name: 'Mark Torres', title: 'Director at KKR', rating: 5, text: 'Grata has become essential for our deal sourcing. The private company coverage is unmatched and the similarity search saves hours of manual screening.', date: 'Apr 2, 2025' },
      { name: 'Lisa Wang', title: 'VP at Carlyle', rating: 4, text: 'Great for finding targets outside the usual banked processes. Data quality is strong for US mid-market; international coverage is improving.', date: 'Apr 11, 2025' },
    ],
  },
  {
    id: 'blueflame',
    name: 'Blueflame AI',
    description: 'AI made to streamline the investment journey',
    tagline: 'Purpose-built AI for investment professionals',
    aboutText: 'Blueflame AI is a purpose-built AI platform for investment managers and M&A advisors. Our platform combines secure document intelligence with workflow automation, letting your team extract insights from deal documents, run due diligence checklists, and generate first-draft memos in a fraction of the usual time — all within a SOC 2 Type II certified environment.',
    initial: 'B',
    bgColor: tanzanite[800],
    website: 'blueflame.ai',
    ctaLabel: 'Book a Demo',
    email: 'info@blueflame.ai',
    phone: '+1 212-555-0190',
    tier: 'Preferred',
    services: ['Document Q&A and Extraction', 'Due Diligence Automation', 'Memo and Report Generation', 'Secure Data Room Integration'],
    benefits: ['Cut due diligence prep time by up to 60%', 'Answers grounded in your actual deal documents', 'Enterprise-grade security — SOC 2 Type II certified', 'Pre-built templates for CIMs, IC memos, and NDAs'],
    faqs: [
      { q: 'Is Blueflame secure for sensitive deal documents?', a: 'Yes. Blueflame is SOC 2 Type II certified and uses end-to-end encryption. Your documents are never used to train shared AI models.' },
      { q: 'How does Blueflame connect to Datasite?', a: 'Blueflame can ingest documents directly from your Datasite deal room via our secure API integration, keeping data within your permissioned environment.' },
    ],
    rating: 4.8,
    reviewCount: 11,
    reviews: [
      { name: 'David Kim', title: 'Managing Director at Lazard', rating: 5, text: 'Blueflame cut our CIM first-draft time from two days to three hours. The document Q&A is eerily accurate on complex financial documents.', date: 'Apr 20, 2025' },
      { name: 'Rachel Green', title: 'Associate at Goldman Sachs', rating: 5, text: 'The due diligence automation is a game changer. We ran a 200-document VDR in half the usual time with much better coverage.', date: 'Apr 28, 2025' },
    ],
  },
  {
    id: 'mergerlinks',
    name: 'Mergerlinks',
    description: 'Discover expert dealmakers',
    tagline: 'The marketplace for M&A advisors and deal service providers',
    aboutText: 'Mergerlinks is the leading directory and marketplace connecting companies with M&A advisors, investment bankers, and deal service providers. Whether you are seeking a sell-side advisor for a $20M exit or a specialist for a cross-border transaction, Mergerlinks gives you access to verified dealmakers with the right expertise.',
    initial: 'M',
    bgColor: topaz[500],
    website: 'mergerlinks.com',
    ctaLabel: 'View Website',
    email: 'hello@mergerlinks.com',
    phone: '+44 20-7946-0912',
    tier: 'Listed',
    services: ['Advisor Matchmaking', 'Deal Mandate Directory', 'Buyer and Seller Introductions', 'Transaction Benchmarking'],
    benefits: ['Access 5,000+ verified M&A advisors globally', 'Filter by deal size, sector, and geography', 'Transparent fee and credential information', 'Direct introduction to shortlisted advisors'],
    faqs: [
      { q: 'How are advisors verified on Mergerlinks?', a: 'All advisors submit credentials, deal history, and references during onboarding. Our team manually verifies each profile before it goes live.' },
      { q: 'Is there a fee to search the directory?', a: 'Searching and shortlisting advisors is free. Mergerlinks charges a small success fee only when a formal engagement is signed through the platform.' },
    ],
    rating: 4.2,
    reviewCount: 7,
    reviews: [
      { name: 'Tom Bradley', title: 'CFO at Acme Manufacturing', rating: 4, text: 'Found our M&A advisor through Mergerlinks in under a week. The filtering by deal size and sector made it easy to build a quality shortlist.', date: 'Mar 30, 2025' },
      { name: 'Nina Patel', title: 'Founder at HealthTech Ventures', rating: 4, text: 'Good breadth of advisors across sectors. The verified credentials give you confidence you are talking to genuine practitioners.', date: 'Apr 7, 2025' },
    ],
  },
  {
    id: 'sherpany',
    name: 'Sherpany',
    description: 'Make meetings smart, efficient, and secure',
    tagline: 'Board and committee meeting management for enterprises',
    aboutText: 'Sherpany is the leading European meeting management platform for board meetings, committee sessions, and M&A steering committees. Our platform streamlines the entire meeting lifecycle — from agenda creation and board pack distribution to secure voting, decision logging, and minute generation — in a single, audit-ready environment.',
    initial: 'S',
    bgColor: amethyst[600],
    website: 'sherpany.com',
    ctaLabel: 'Contact Us',
    email: 'info@sherpany.com',
    phone: '+41 44-585-3900',
    tier: 'Listed',
    services: ['Board Pack Distribution', 'Secure Voting and Approvals', 'Minute and Decision Logging', 'M&A Steering Committee Management'],
    benefits: ['Reduce board meeting prep time by 50%', 'End-to-end encryption for all board materials', 'GDPR-compliant with full audit trail', 'Integrates with your existing SSO and identity provider'],
    faqs: [
      { q: 'Is Sherpany secure for confidential board materials?', a: 'Sherpany uses AES-256 encryption at rest and in transit. All access is logged and the platform is ISO 27001 and SOC 2 certified.' },
      { q: 'Can Sherpany handle M&A special committee meetings?', a: 'Yes. Sherpany supports ad-hoc special committee configurations with separate permission sets, independent distribution lists, and isolated decision logs.' },
    ],
    rating: 4.3,
    reviewCount: 8,
    reviews: [
      { name: 'Anna Schmidt', title: 'Corporate Secretary at Siemens', rating: 4, text: 'Sherpany cut our board pack preparation from three days to one. Board members love having everything in one place on their tablets.', date: 'Feb 14, 2025' },
      { name: 'Pierre Dupont', title: 'General Counsel at Vivendi', rating: 5, text: 'The audit trail and voting records are invaluable for our transaction governance. Regulators appreciate the clean documentation.', date: 'Mar 3, 2025' },
    ],
  },
];

const featuredPartners = [allPartners[0], allPartners[3]]; // think-cell + Blueflame AI

// Hero tile colors

// Nav matching the 6-item left nav from the real app
const baseNavItems = [
  { label: 'Home',         icon: <FontAwesomeIcon icon={faHouse} /> },
  { label: 'Projects',     icon: <FontAwesomeIcon icon={faRectangleHistory} /> },
  { label: 'My Archives',  icon: <FontAwesomeIcon icon={faCabinetFiling} /> },
  { label: 'Templates',    icon: <FontAwesomeIcon icon={faTableCellsLarge} /> },
  { label: 'My Documents', icon: <FontAwesomeIcon icon={faFileLines} /> },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function AppIconTile({
  initial,
  bgColor,
  size = 40,
  logoSrc,
}: {
  initial: string;
  bgColor: string;
  size?: number;
  logoSrc?: string | null;
}) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: logoSrc ? '4px' : '10px',
        bgcolor: logoSrc ? 'transparent' : bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
        color: moondust[50],
        fontWeight: 700,
        fontSize: size * 0.38,
        fontFamily: 'inherit',
        letterSpacing: '-0.5px',
        userSelect: 'none',
      }}
    >
      {logoSrc ? (
        <img
          src={logoSrc}
          alt={initial}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        initial
      )}
    </Box>
  );
}

/** Two-tone featured card: grey icon panel on left, white content card on right */
function FeaturedCard({
  initial,
  bgColor,
  name,
  description,
  rating,
  logoSrc,
  onClick,
}: {
  initial: string;
  bgColor: string;
  name: string;
  description: string;
  rating?: number | null;
  logoSrc?: string | null;
  onClick?: () => void;
}) {
  const theme = useTheme();
  const panelBg = theme.palette.mode === 'dark' ? moondust[900] : moondust[100];
  return (
    <Paper
      variant="outlined"
      onClick={onClick}
      sx={{
        flex: 1,
        display: 'flex',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'box-shadow 150ms ease-out',
        '&:hover': { boxShadow: 2 },
      }}
    >
      {/* Gray icon panel */}
      <Box
        sx={{
          width: 156,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: panelBg,
          p: 3,
        }}
      >
        <AppIconTile initial={initial} bgColor={bgColor} size={56} logoSrc={logoSrc} />
      </Box>

      {/* White content area */}
      <Box
        sx={{
          flex: 1,
          bgcolor: 'background.paper',
          p: 2.5,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 0.5,
        }}
      >
        <Typography variant="h6">
          {name}
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          {description}
        </Typography>
        {rating != null ? (
          <Stack direction="row" alignItems="center" gap={0.5} mt={0.5}>
            <FontAwesomeIcon icon={faStarFilled} style={{ color: amber[500], fontSize: 13 }} />
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              {rating}
            </Typography>
          </Stack>
        ) : rating === null ? (
          <Stack direction="row" alignItems="center" gap={0.5} mt={0.5}>
            <FontAwesomeIcon icon={faStarOutline} style={{ color: moondust[400], fontSize: 13 }} />
            <Typography variant="caption" color="text.secondary">
              No Reviews Yet
            </Typography>
          </Stack>
        ) : null}
      </Box>
    </Paper>
  );
}

function AppCard({ app, onClick }: { app: AppData; onClick?: () => void }) {
  const chipStyle = app.chip ? chipStyles[app.chip] : null;
  const logoSrc = appLogos[app.id];

  return (
    <Paper
      variant="outlined"
      onClick={onClick}
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        cursor: 'pointer',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'box-shadow 150ms ease-out',
        '&:hover': { boxShadow: 2 },
      }}
    >
      <Box sx={{ p: 2, pb: 1.5, flex: 1 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" mb={1.5}>
          <AppIconTile initial={app.initial} bgColor={app.bgColor} size={40} logoSrc={logoSrc} />
          {chipStyle && (
            <Chip
              label={app.chip}
              size="small"
              sx={{
                bgcolor: chipStyle.bgcolor,
                color: chipStyle.color,
                fontSize: '11px',
                height: 22,
                fontWeight: 500,
              }}
            />
          )}
        </Stack>
        <Typography variant="body2" fontWeight={700} mb={0.5}>
          {app.name}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.5,
            minHeight: '2.25rem', // 2 lines × 12px × 1.5 line-height
          }}
        >
          {app.description}
        </Typography>
      </Box>
      <Divider />
      <Box sx={{ px: 2, py: 1 }}>
        {app.rating !== null ? (
          <Stack direction="row" alignItems="center" gap={0.5}>
            <FontAwesomeIcon icon={faStarFilled} style={{ color: amber[500], fontSize: 13 }} />
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              {app.rating}
            </Typography>
          </Stack>
        ) : (
          <Stack direction="row" alignItems="center" gap={0.5}>
            <FontAwesomeIcon icon={faStarOutline} style={{ color: moondust[400], fontSize: 13 }} />
            <Typography variant="caption" color="text.secondary">
              No Reviews Yet
            </Typography>
          </Stack>
        )}
      </Box>
    </Paper>
  );
}

const sideStyles: Record<DealSide, { label: string; bgcolor: string; color: string }> = {
  'sell-side': { label: 'Sell-side', bgcolor: amber[50],     color: amber[700] },
  'buy-side':  { label: 'Buy-side',  bgcolor: tanzanite[50], color: tanzanite[700] },
  'universal': { label: 'Universal', bgcolor: moondust[100], color: moondust[600] },
};

/** Request Project dropdown button */
function RequestProjectDropdown({ apps, onSelect }: { apps: AppData[]; onSelect: (id: string) => void }) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const open = Boolean(anchor);
  return (
    <>
      <Button
        size="small"
        variant="outlined"
        color="inherit"
        endIcon={<FontAwesomeIcon icon={open ? faChevronUp : faChevronDown} style={{ fontSize: 11 }} />}
        onClick={e => setAnchor(e.currentTarget)}
        sx={{ color: 'text.primary', borderColor: moondust[300], fontSize: 13, flexShrink: 0, mt: 0.25 }}
      >
        Request project
      </Button>
      <Menu
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 0.5, width: anchor?.offsetWidth, borderRadius: 2, boxShadow: 3 } } }}
      >
        {apps.map(app => {
          const logoSrc = appLogos[app.id];
          return (
            <MenuItem
              key={app.id}
              onClick={() => { setAnchor(null); onSelect(app.id); }}
              sx={{ gap: 1.5, py: 1.25 }}
            >
              <AppIconTile initial={app.initial} bgColor={app.bgColor} size={28} logoSrc={logoSrc} />
              <Typography variant="body2">{app.name}</Typography>
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}

/** Product card — horizontal layout for Datasite Products section */
function ProductCard({ app, showSideChip = false, onClick }: { app: AppData; showSideChip?: boolean; onClick?: () => void }) {
  const logoSrc = appLogos[app.id];
  const side = app.side ? sideStyles[app.side] : null;
  return (
    <Paper
      variant="outlined"
      onClick={onClick}
      sx={{
        borderRadius: 2,
        cursor: 'pointer',
        transition: 'box-shadow 150ms ease-out',
        '&:hover': { boxShadow: 2 },
      }}
    >
      <Stack direction="row" alignItems="center" gap={2} sx={{ p: 2 }}>
        <AppIconTile initial={app.initial} bgColor={app.bgColor} size={48} logoSrc={logoSrc} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={700} mb={0.25}>{app.name}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.description}</Typography>
        </Box>
      </Stack>
    </Paper>
  );
}

/** Partner card — 2-column, no rating row, just icon + name + description */
function PartnerCard({ partner, onClick }: { partner: PartnerData; onClick?: () => void }) {
  const logoSrc = partnerLogos[partner.id];
  return (
    <Paper
      variant="outlined"
      onClick={onClick}
      sx={{
        borderRadius: 2,
        p: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        cursor: 'pointer',
        transition: 'box-shadow 150ms ease-out',
        '&:hover': { boxShadow: 2 },
      }}
    >
      <AppIconTile initial={partner.initial} bgColor={partner.bgColor} size={48} logoSrc={logoSrc} />
      <Box>
        <Typography variant="body2" fontWeight={700} mb={0.25}>
          {partner.name}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
          {partner.description}
        </Typography>
      </Box>
    </Paper>
  );
}

/** Marketplace banner — left-aligned, with search + decorative app tiles */
function MarketplaceBanner({
  searchQuery,
  onSearchChange,
  onViewPartners,
}: {
  searchQuery: string;
  onSearchChange: (v: string) => void;
  onViewPartners: () => void;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  return (
    <Box
      sx={{
        bgcolor: isDark ? 'background.default' : 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'relative',
          maxWidth: 1440,
          mx: 'auto',
          px: { xs: 2, sm: 3, md: 5 },
        }}
      >
        {/* Left: text content — right padding reserves space for the image */}
        <Box sx={{ pt: 4, pb: 3, pr: { xs: 0, md: '320px', lg: '440px' } }}>
          <Stack direction="row" alignItems="center" gap={1.5} mb={0.75}>
            <Box sx={{ color: amber[500], lineHeight: 0 }}>
              <FontAwesomeIcon icon={faDatasiteLogo as unknown as IconProp} style={{ fontSize: 26, color: amber[500] }} />
            </Box>
            <Typography variant="h4" fontWeight={700} sx={{ lineHeight: 1 }}>
              Marketplace
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Trusted M&A tools that power every stage of the deal.
          </Typography>
          <TextField
            fullWidth
            placeholder="Search for apps and partnerships"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            size="small"
            sx={{ mb: 2, maxWidth: { md: 420 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <FontAwesomeIcon icon={faMagnifyingGlass} style={{ color: moondust[400], fontSize: 14 }} />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Stack direction="row" gap={1.5}>
            <Button variant="outlined" size="small" color="inherit">Build Apps</Button>
            <Button variant="outlined" size="small" color="inherit" onClick={onViewPartners}>
              View Partners
            </Button>
          </Stack>
        </Box>

        {/* Right: decorative app tiles — absolutely positioned to fill full banner height */}
        <Box
          component="img"
          src={isDark ? marketplaceBannerDark : marketplaceBannerLight}
          aria-hidden="true"
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: { md: 300, lg: 420 },
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'left top',
            pointerEvents: 'none',
          }}
        />
      </Box>
    </Box>
  );
}

/** Partnerships banner — centered, no search, no tiles, two-color D logo */
function BottomBanner({ partnerLinkLabel = 'Partner Program' }: { partnerLinkLabel?: string }) {
  return (
    <Box sx={{ bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
      <Box
        sx={{
          maxWidth: 1440,
          mx: 'auto',
          px: { xs: 2, sm: 3, md: 5 },
          py: 4,
          display: 'flex',
          alignItems: 'stretch',
        }}
      >
        {/* Build with Datasite */}
        <Box sx={{ flex: 1, pr: 5 }}>
          <Stack direction="row" alignItems="center" gap={1.5} mb={1}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: 1,
                bgcolor: tanzanite[50],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: tanzanite[700],
                flexShrink: 0,
              }}
            >
              <FontAwesomeIcon icon={faCode} style={{ fontSize: 13 }} />
            </Box>
            <Typography variant="h6">Build with Datasite</Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={1.5}>
            Create custom integrations and apps using our developer APIs.
          </Typography>
          <Stack direction="row" alignItems="center" gap={0.75} sx={{ cursor: 'pointer' }}>
            <Typography variant="body2" color="primary" fontWeight={500}>Developer Portal</Typography>
            <Box sx={{ color: 'primary.main', lineHeight: 0 }}>
              <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 12 }} />
            </Box>
          </Stack>
        </Box>

        <Divider orientation="vertical" flexItem />

        {/* Become a Partner */}
        <Box sx={{ flex: 1, pl: 5 }}>
          <Stack direction="row" alignItems="center" gap={1.5} mb={1}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: 1,
                bgcolor: tanzanite[50],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: tanzanite[700],
                flexShrink: 0,
              }}
            >
              <FontAwesomeIcon icon={faHandshake} style={{ fontSize: 13 }} />
            </Box>
            <Typography variant="h6">Become a Partner</Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={1.5}>
            Join our partner ecosystem and reach thousands of deal professionals.
          </Typography>
          <Stack direction="row" alignItems="center" gap={0.75} sx={{ cursor: 'pointer' }}>
            <Typography variant="body2" color="primary" fontWeight={500}>{partnerLinkLabel}</Typography>
            <Box sx={{ color: 'primary.main', lineHeight: 0 }}>
              <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 12 }} />
            </Box>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

function PartnershipsBanner({
  onExploreApps,
}: {
  onExploreApps: () => void;
}) {
  return (
    <Box sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box
        sx={{
          maxWidth: 1440,
          mx: 'auto',
          px: 5,
          py: 5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
      <Stack direction="row" alignItems="center" gap={1.5} mb={1}>
        <Box sx={{ color: amber[500], lineHeight: 0 }}>
          <FontAwesomeIcon icon={faDatasiteLogo as unknown as IconProp} style={{ fontSize: 22 }} />
        </Box>
        <Typography variant="h4" fontWeight={700} sx={{ lineHeight: 1 }}>
          Partnerships
        </Typography>
      </Stack>

      <Typography variant="body2" color="text.secondary" mb={3}>
        Connect with trusted providers in the M&A ecosystem
      </Typography>

      <Stack direction="row" gap={1.5} justifyContent="center">
        <Button variant="contained" size="small" color="primary">
          Become A Partner
        </Button>
        <Button variant="outlined" size="small" color="inherit">
          Build Apps
        </Button>
        <Button variant="outlined" size="small" color="inherit" onClick={onExploreApps}>
          Explore Apps
        </Button>
      </Stack>
      </Box>
    </Box>
  );
}

// ── App detail view ───────────────────────────────────────────────────────────

const appTypeMeta: Record<AppType, { label: string; bgcolor: string; color: string; ctaPrimary: string; ctaSecondary: string }> = {
  standalone: { label: 'Free',         bgcolor: jade[50],      color: jade[700],      ctaPrimary: 'Try Now',           ctaSecondary: 'Learn More' },
  product:    { label: 'Subscription', bgcolor: tanzanite[50], color: tanzanite[700], ctaPrimary: 'Create Project',    ctaSecondary: 'Request Demo' },
  plugin:     { label: 'Plugin',       bgcolor: amethyst[50],  color: amethyst[700],  ctaPrimary: 'Enable in Project', ctaSecondary: 'View Documentation' },
};

function AppDetailView({ app, onBack }: { app: AppData; onBack: () => void }) {
  const detail = appDetails[app.id];
  const meta = appTypeMeta[app.type];
  const [tab, setTab] = useState(0);
  const [carouselIdx, setCarouselIdx] = useState(0);

  const carouselSlides = [moondust[200], moondust[100], moondust[200]];
  const relatedApps = allApps.filter(a => a.id !== app.id).slice(0, 3);

  const ratingDist = app.rating != null
    ? [
        { stars: 5, pct: Math.round((app.rating / 5) * 80) },
        { stars: 4, pct: Math.round((app.rating / 5) * 15) },
        { stars: 3, pct: 5 },
        { stars: 2, pct: 0 },
        { stars: 1, pct: 0 },
      ]
    : [];

  if (!detail) return null;

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100%' }}>

      {/* Back nav strip */}
      <Box sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ maxWidth: 1440, mx: 'auto', px: 4, py: 1.5 }}>
          <Button
            size="small" variant="text" color="inherit"
            startIcon={<FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: 12 }} />}
            onClick={onBack}
            sx={{ color: 'text.secondary', px: 0 }}
          >
            Back To Marketplace
          </Button>
        </Box>
      </Box>

      {/* Two-column layout */}
      <Box sx={{ maxWidth: 1440, mx: 'auto', px: 4, pt: 3, pb: 5, display: 'flex', gap: 4, alignItems: 'flex-start' }}>

        {/* ── Left sidebar ────────────────────────────────────────────────── */}
        <Box sx={{ width: 260, flexShrink: 0 }}>
          <AppIconTile initial={app.initial} bgColor={app.bgColor} size={80} logoSrc={appLogos[app.id]} />
          <Typography variant="h6" fontWeight={700} mt={2} mb={0.5}>{app.name}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, mb: 2.5 }}>
            {detail.tagline}
          </Typography>

          <Button fullWidth variant="contained" size="small" color="primary" sx={{ mb: 1.25 }}>
            {meta.ctaPrimary}
          </Button>
          <Button fullWidth variant="outlined" size="small" color="inherit" sx={{ mb: 2.5 }}>
            Share
          </Button>

          <Divider sx={{ mb: 2 }} />

          {/* Metadata rows */}
          <Stack gap={2} mb={2.5}>
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>Developer</Typography>
              <Stack direction="row" alignItems="center" gap={1} mt={0.5}>
                <AppIconTile
                  initial={detail.developer === 'Datasite' ? 'D' : detail.developer[0]}
                  bgColor={detail.developer === 'Datasite' ? amber[500] : moondust[400]}
                  size={20}
                />
                <Typography variant="body2">{detail.developer}</Typography>
              </Stack>
            </Box>
            {app.rating != null && (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={500}>Rating</Typography>
                <Stack direction="row" alignItems="center" gap={0.5} mt={0.5}>
                  {[1, 2, 3, 4, 5].map(s => (
                    <FontAwesomeIcon key={s}
                      icon={s <= Math.round(app.rating as number) ? faStarFilled : faStarOutline}
                      style={{ fontSize: 12, color: s <= Math.round(app.rating as number) ? amber[500] : moondust[300] }}
                    />
                  ))}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>{app.rating}</Typography>
                  <Typography variant="caption" color="text.secondary">({detail.reviewCount})</Typography>
                </Stack>
              </Box>
            )}
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>Category</Typography>
              <Box mt={0.5}>
                <Chip label={detail.category} size="small"
                  sx={{ bgcolor: moondust[100], color: moondust[700], fontSize: 11, height: 22 }} />
              </Box>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>Release</Typography>
              <Typography variant="body2" mt={0.5}>
                {app.type === 'plugin' ? 'Early Access' : 'Generally Available'}
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ mb: 2 }} />

          {/* More M&A tools */}
          <Typography variant="caption" color="text.secondary" fontWeight={600}
            sx={{ display: 'block', mb: 1.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            More M&A Tools
          </Typography>
          <Stack gap={1.5}>
            {relatedApps.map(a => (
              <Stack key={a.id} direction="row" alignItems="center" gap={1.25}>
                <AppIconTile initial={a.initial} bgColor={a.bgColor} size={32} logoSrc={appLogos[a.id]} />
                <Typography variant="body2" fontWeight={500}>{a.name}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* ── Right panel ─────────────────────────────────────────────────── */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            sx={{ borderBottom: '1px solid', borderColor: 'divider', mb: 3 }}
          >
            <Tab label="Overview" />
            <Tab label="Security & Compliance" />
            <Tab label="Reviews" />
            <Tab label="Support" />
          </Tabs>

          {/* ── Overview tab ─────────────────────────────────────────────── */}
          {tab === 0 && (
            <Box>
              {/* Carousel */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{
                  height: 240,
                  bgcolor: carouselSlides[carouselIdx],
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Typography variant="caption" color="text.secondary">
                    Screenshot {carouselIdx + 1} of {carouselSlides.length}
                  </Typography>
                </Box>
                <Stack direction="row" alignItems="center" justifyContent="space-between" mt={1.5}>
                  <Button size="small" variant="outlined" color="inherit"
                    disabled={carouselIdx === 0}
                    onClick={() => setCarouselIdx(i => Math.max(0, i - 1))}
                    sx={{ minWidth: 36, width: 36, height: 30, p: 0 }}
                  >
                    <FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: 11 }} />
                  </Button>
                  <Stack direction="row" gap={0.75} alignItems="center">
                    {carouselSlides.map((_, i) => (
                      <Box key={i} onClick={() => setCarouselIdx(i)}
                        sx={{ width: 7, height: 7, borderRadius: '50%', cursor: 'pointer',
                          bgcolor: i === carouselIdx ? 'primary.main' : moondust[300],
                          transition: 'background-color 150ms' }}
                      />
                    ))}
                  </Stack>
                  <Button size="small" variant="outlined" color="inherit"
                    disabled={carouselIdx === carouselSlides.length - 1}
                    onClick={() => setCarouselIdx(i => Math.min(carouselSlides.length - 1, i + 1))}
                    sx={{ minWidth: 36, width: 36, height: 30, p: 0 }}
                  >
                    <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 11 }} />
                  </Button>
                </Stack>
              </Box>

              {/* Description */}
              <Typography variant="subtitle2" fontWeight={700} mb={1}>About {app.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75, mb: 3 }}>
                {detail.aboutText}
              </Typography>

              {/* Key Features */}
              <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Key Features</Typography>
              <Stack gap={1} mb={3}>
                {detail.features.map(f => (
                  <Stack key={f} direction="row" alignItems="flex-start" gap={1.25}>
                    <FontAwesomeIcon icon={faCheck}
                      style={{ fontSize: 12, color: jade[600], flexShrink: 0, marginTop: 3 }} />
                    <Typography variant="body2">{f}</Typography>
                  </Stack>
                ))}
              </Stack>

              {/* FAQs */}
              <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Frequently Asked Questions</Typography>
              <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                {detail.faqs.map((faq, i) => (
                  <Accordion key={i} disableGutters elevation={0}
                    sx={{ borderTop: i > 0 ? '1px solid' : 'none', borderColor: 'divider', '&:before': { display: 'none' } }}
                  >
                    <AccordionSummary
                      expandIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 12 }} />}
                      sx={{ px: 3, py: 0, minHeight: 44, '& .MuiAccordionSummary-content': { my: 1.25 } }}
                    >
                      <Typography variant="body2">{faq.q}</Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ px: 3, pb: 2, pt: 0 }}>
                      <Typography variant="body2" color="text.secondary">{faq.a}</Typography>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Paper>
            </Box>
          )}

          {/* ── Security & Compliance tab ─────────────────────────────────── */}
          {tab === 1 && (
            <Box>
              {[
                {
                  title: 'General',
                  rows: [
                    { label: 'Terms of Use', value: 'https://www.datasite.com/en/legal/terms-of-use', isLink: true },
                  ],
                },
                {
                  title: 'Security',
                  rows: [
                    { label: 'Security Policy', value: 'https://www.datasite.com/en/company/why-datasite', isLink: true },
                  ],
                },
                {
                  title: 'Privacy & Data Governance',
                  rows: [
                    { label: 'Privacy Notice', value: 'https://www.datasite.com/en/legal/privacy-notice', isLink: true },
                    { label: 'End-user data processed outside of Datasite products and services', value: 'N/A', isLink: false },
                    { label: 'End-user data stored outside of Datasite products and services and for how long', value: 'N/A', isLink: false },
                    { label: 'End-user data that will be shared with third-party entities', value: 'N/A', isLink: false },
                    { label: 'End-user data stored after app is uninstalled and for how long', value: 'N/A', isLink: false },
                  ],
                },
              ].map((section, si) => (
                <Accordion
                  key={si}
                  defaultExpanded
                  elevation={1}
                  sx={{
                    borderRadius: '8px !important',
                    mb: 1.5,
                    '&:before': { display: 'none' },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 12 }} />}
                    sx={{ px: 2, minHeight: 48, '& .MuiAccordionSummary-content': { my: 1.5 } }}
                  >
                    <Typography variant="subtitle2" fontWeight={500}>{section.title}</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: 2, pt: 1, pb: 2.5 }}>
                    <Stack gap={3}>
                      {section.rows.map((row, ri) => (
                        <Stack key={ri} direction="row" gap={2}>
                          <Box sx={{ width: 245, flexShrink: 0 }}>
                            <Typography variant="body2">{row.label}</Typography>
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            {row.isLink ? (
                              <Typography
                                component="a"
                                href={row.value}
                                target="_blank"
                                rel="noopener noreferrer"
                                variant="body2"
                                sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                              >
                                {row.value}
                              </Typography>
                            ) : (
                              <Typography variant="body2" color="text.secondary">{row.value}</Typography>
                            )}
                          </Box>
                        </Stack>
                      ))}
                    </Stack>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>
          )}

          {/* ── Reviews tab ──────────────────────────────────────────────── */}
          {tab === 2 && (
            <Box>
              {detail.reviewCount > 0 ? (
                <>
                  <Typography variant="subtitle2" fontWeight={700} mb={2}>Overall Rating</Typography>
                  <Stack direction="row" gap={4} mb={2.5}>
                    <Box>
                      <Stack direction="row" alignItems="center" gap={0.75} mb={0.5}>
                        <Typography variant="h5" fontWeight={700}>{app.rating}</Typography>
                        <FontAwesomeIcon icon={faStarFilled} style={{ color: amber[500], fontSize: 16 }} />
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        Based on {detail.reviewCount} reviews
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, maxWidth: 300 }}>
                      {ratingDist.map(row => (
                        <Stack key={row.stars} direction="row" alignItems="center" gap={1} mb={0.5}>
                          <Typography variant="caption" sx={{ width: 8, textAlign: 'right' }}>{row.stars}</Typography>
                          <FontAwesomeIcon icon={faStarFilled} style={{ color: amber[400], fontSize: 10 }} />
                          <LinearProgress variant="determinate" value={row.pct}
                            sx={{ flex: 1, height: 4, borderRadius: 2, bgcolor: moondust[100],
                              '& .MuiLinearProgress-bar': { bgcolor: amber[400], borderRadius: 2 } }}
                          />
                          <Typography variant="caption" color="text.secondary" sx={{ width: 20 }}>
                            {row.pct > 0 ? Math.round((row.pct / 100) * detail.reviewCount) : 0}
                          </Typography>
                        </Stack>
                      ))}
                    </Box>
                  </Stack>
                  <Divider sx={{ mb: 2 }} />
                  <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                    <Button size="small" variant="outlined" color="inherit">Leave A Review</Button>
                    <Typography variant="caption" color="text.secondary">{detail.reviewCount} reviews total</Typography>
                  </Stack>
                  <Stack gap={0}>
                    {detail.reviews.map((review, i) => (
                      <Box key={i}>
                        {i > 0 && <Divider sx={{ my: 2 }} />}
                        <Stack direction="row" gap={2} alignItems="flex-start">
                          <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: moondust[300], color: moondust[700] }}>
                            {review.name.split(' ').map(n => n[0]).join('')}
                          </Avatar>
                          <Box sx={{ flex: 1 }}>
                            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.25}>
                              <Typography variant="body2" fontWeight={600}>{review.name}</Typography>
                              <Typography variant="caption" color="text.secondary">{review.date}</Typography>
                            </Stack>
                            <Typography variant="caption" color="text.secondary" display="block" mb={0.75}>
                              {review.title}
                            </Typography>
                            <Stack direction="row" gap={0.25} mb={1}>
                              {[1, 2, 3, 4, 5].map(s => (
                                <FontAwesomeIcon key={s}
                                  icon={s <= review.rating ? faStarFilled : faStarOutline}
                                  style={{ fontSize: 12, color: s <= review.rating ? amber[500] : moondust[300] }}
                                />
                              ))}
                            </Stack>
                            <Typography variant="body2" color="text.secondary">{review.text}</Typography>
                          </Box>
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                </>
              ) : (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <Typography color="text.secondary">
                    No reviews yet — be the first to review {app.name}.
                  </Typography>
                  <Button variant="outlined" size="small" color="inherit" sx={{ mt: 2 }}>
                    Leave A Review
                  </Button>
                </Box>
              )}
            </Box>
          )}

          {/* ── Support tab ──────────────────────────────────────────────── */}
          {tab === 3 && (
            <Box>
              <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Support</Typography>
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, mb: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75, mb: 2 }}>
                  For questions or issues with {app.name}, our support team is available 24/7.
                  Reach us through the channels below or visit the Datasite Help Center for
                  self-service documentation and tutorials.
                </Typography>
                <Stack gap={1.5}>
                  <Stack direction="row" alignItems="center" gap={1.25}>
                    <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 13, color: moondust[400], width: 14 }} />
                    <Typography variant="body2" color="text.secondary">support@datasite.com</Typography>
                  </Stack>
                  <Stack direction="row" alignItems="center" gap={1.25}>
                    <FontAwesomeIcon icon={faGlobe} style={{ fontSize: 13, color: moondust[400], width: 14 }} />
                    <Typography variant="body2" color="text.secondary">help.datasite.com</Typography>
                  </Stack>
                </Stack>
              </Paper>
              <Button variant="outlined" size="small" color="inherit">Visit Help Center</Button>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

// ── Partner detail view ───────────────────────────────────────────────────────

const tierLabel: Record<PartnerData['tier'], string> = {
  Listed: 'Listed Partner',
  Preferred: 'Preferred Partner',
  Strategic: 'Strategic Partner',
};

const tierColor: Record<PartnerData['tier'], { bgcolor: string; color: string }> = {
  Listed:    { bgcolor: moondust[100], color: moondust[700] },
  Preferred: { bgcolor: topaz[50],    color: topaz[700] },
  Strategic: { bgcolor: amber[50],    color: amber[700] },
};

const galleryColors = [moondust[200], moondust[200], moondust[100]];

function PartnerDetailView({
  partner,
  onBack,
}: {
  partner: PartnerData;
  onBack: () => void;
}) {
  const tc = tierColor[partner.tier];
  const [showAllReviews, setShowAllReviews] = useState(false);
  const reviewsRef = useRef<HTMLDivElement>(null);
  const ratingDist = [
    { stars: 5, pct: Math.round((partner.rating / 5) * 80) },
    { stars: 4, pct: Math.round((partner.rating / 5) * 15) },
    { stars: 3, pct: 5 },
    { stars: 2, pct: 0 },
    { stars: 1, pct: 0 },
  ];

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100%' }}>

      {/* Partner banner */}
      <Box sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ maxWidth: 1440, mx: 'auto', px: 4, pt: 3, pb: 3 }}>
        <Button
          size="small"
          variant="text"
          color="inherit"
          startIcon={<FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: 12 }} />}
          onClick={onBack}
          sx={{ color: 'text.secondary', mb: 2, px: 0 }}
        >
          Back To Partnerships
        </Button>

        <Stack direction="row" alignItems="flex-start" gap={2}>
          <AppIconTile initial={partner.initial} bgColor={partner.bgColor} size={56} logoSrc={partnerLogos[partner.id]} />
          <Box>
            <Typography variant="h5" fontWeight={700} mb={0.25}>
              {partner.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={1.5}>
              {partner.tagline}
            </Typography>
            <Stack direction="row" gap={1.5}>
              <Button variant="contained" size="small" color="primary">
                {partner.ctaLabel}
              </Button>
              <Button variant="outlined" size="small" color="inherit">Contact Partner</Button>
              <Button variant="outlined" size="small" color="inherit">View Website</Button>
            </Stack>
          </Box>
        </Stack>
        </Box>
      </Box>

      {/* Two-column body */}
      <Box sx={{ maxWidth: 1440, mx: 'auto', px: 4, pt: 3, pb: 5, display: 'flex', gap: 4, alignItems: 'flex-start' }}>

        {/* ── Left main content ─────────────────────────────────────────────── */}
        <Box sx={{ flex: 1, minWidth: 0 }}>

          {/* About */}
          <Paper variant="outlined" sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={1.5}>
              About {partner.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75, mb: 2.5 }}>
              {partner.aboutText}
            </Typography>
            {/* Gallery placeholder */}
            <Stack direction="row" gap={1.5}>
              {galleryColors.map((c, i) => (
                <Box
                  key={i}
                  sx={{
                    flex: 1,
                    height: 140,
                    bgcolor: c,
                    borderRadius: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                />
              ))}
            </Stack>
          </Paper>

          {/* Services */}
          <Paper variant="outlined" sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Services</Typography>
            <Stack gap={1}>
              {partner.services.map(s => (
                <Stack key={s} direction="row" alignItems="center" gap={1.25}>
                  <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12, color: jade[600], flexShrink: 0 }} />
                  <Typography variant="body2">{s}</Typography>
                </Stack>
              ))}
            </Stack>
          </Paper>

          {/* Key Benefits */}
          <Paper variant="outlined" sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Key Benefits</Typography>
            <Stack gap={1}>
              {partner.benefits.map(b => (
                <Stack key={b} direction="row" alignItems="flex-start" gap={1.25}>
                  <FontAwesomeIcon icon={faMinus} style={{ fontSize: 10, color: moondust[400], flexShrink: 0, marginTop: 5 }} />
                  <Typography variant="body2" color="text.secondary">{b}</Typography>
                </Stack>
              ))}
            </Stack>
          </Paper>

          {/* FAQs */}
          <Paper variant="outlined" sx={{ borderRadius: 2, mb: 2, overflow: 'hidden' }}>
            <Box sx={{ px: 3, pt: 2.5, pb: 1 }}>
              <Typography variant="subtitle2" fontWeight={700}>Frequently Asked Questions</Typography>
            </Box>
            {partner.faqs.map((faq, i) => (
              <Accordion
                key={i}
                disableGutters
                elevation={0}
                sx={{
                  borderTop: '1px solid',
                  borderColor: 'divider',
                  '&:before': { display: 'none' },
                }}
              >
                <AccordionSummary
                  expandIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 12 }} />}
                  sx={{ px: 3, py: 0, minHeight: 44, '& .MuiAccordionSummary-content': { my: 1.25 } }}
                >
                  <Typography variant="body2">{faq.q}</Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 3, pb: 2, pt: 0 }}>
                  <Typography variant="body2" color="text.secondary">{faq.a}</Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Paper>

          {/* Ready to get started */}
          <Paper variant="outlined" sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={0.5}>Ready to get started?</Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Connect with {partner.name} to learn how they can support your next transaction.
            </Typography>
            <Stack direction="row" gap={1.5}>
              <Button variant="contained" size="small" color="primary">{partner.ctaLabel}</Button>
              <Button variant="outlined" size="small" color="inherit">Contact Partner</Button>
            </Stack>
          </Paper>

          {/* Reviews */}
          <Paper ref={reviewsRef} variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={2}>Overall Rating</Typography>
            <Stack direction="row" gap={4} mb={2.5}>
              {/* Score */}
              <Box>
                <Stack direction="row" alignItems="center" gap={0.75} mb={0.5}>
                  <Typography variant="h5" fontWeight={700}>{partner.rating}</Typography>
                  <FontAwesomeIcon icon={faStarFilled} style={{ color: amber[500], fontSize: 16 }} />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Based on {partner.reviewCount} reviews
                </Typography>
              </Box>
              {/* Distribution bars */}
              <Box sx={{ flex: 1, maxWidth: 300 }}>
                {ratingDist.map(row => (
                  <Stack key={row.stars} direction="row" alignItems="center" gap={1} mb={0.5}>
                    <Typography variant="caption" sx={{ width: 8, textAlign: 'right' }}>{row.stars}</Typography>
                    <FontAwesomeIcon icon={faStarFilled} style={{ color: amber[400], fontSize: 10 }} />
                    <LinearProgress
                      variant="determinate"
                      value={row.pct}
                      sx={{
                        flex: 1,
                        height: 4,
                        borderRadius: 2,
                        bgcolor: moondust[100],
                        '& .MuiLinearProgress-bar': { bgcolor: amber[400], borderRadius: 2 },
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ width: 20 }}>
                      {row.pct > 0 ? Math.round((row.pct / 100) * partner.reviewCount) : 0}
                    </Typography>
                  </Stack>
                ))}
              </Box>
            </Stack>

            <Divider sx={{ mb: 2 }} />

            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
              <Button size="small" variant="outlined" color="inherit">Leave A Review</Button>
              <Typography variant="caption" color="text.secondary">
                {partner.reviewCount} reviews total
              </Typography>
            </Stack>

            <Stack gap={0}>
              {partner.reviews.slice(0, 3).map((review, i) => (
                <Box key={i}>
                  {i > 0 && <Divider sx={{ my: 2 }} />}
                  <Stack direction="row" gap={2} alignItems="flex-start">
                    <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: moondust[300], color: moondust[700] }}>
                      {review.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.25}>
                        <Typography variant="body2" fontWeight={600}>{review.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{review.date}</Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary" display="block" mb={0.75}>
                        {review.title}
                      </Typography>
                      <Stack direction="row" gap={0.25} mb={1}>
                        {[1,2,3,4,5].map(s => (
                          <FontAwesomeIcon
                            key={s}
                            icon={s <= review.rating ? faStarFilled : faStarOutline}
                            style={{ fontSize: 12, color: s <= review.rating ? amber[500] : moondust[300] }}
                          />
                        ))}
                      </Stack>
                      <Typography variant="body2" color="text.secondary">{review.text}</Typography>
                    </Box>
                  </Stack>
                </Box>
              ))}

              {!showAllReviews && partner.reviewCount > 3 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ textAlign: 'center', py: 0.5 }}>
                    <Button
                      size="small"
                      variant="text"
                      color="inherit"
                      endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11 }} />}
                      onClick={() => setShowAllReviews(true)}
                      sx={{ color: 'text.secondary' }}
                    >
                      Show all {partner.reviewCount} reviews
                    </Button>
                  </Box>
                </>
              )}

              {showAllReviews && (
                <>
                  {partner.reviews.slice(3).map((review, i) => (
                    <Box
                      key={i + 3}
                      sx={{
                        '@keyframes fadeIn': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
                        animation: `fadeIn 250ms ease-out ${i * 40}ms both`,
                      }}
                    >
                      <Divider sx={{ my: 2 }} />
                      <Stack direction="row" gap={2} alignItems="flex-start">
                        <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: moondust[300], color: moondust[700] }}>
                          {review.name.split(' ').map(n => n[0]).join('')}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.25}>
                            <Typography variant="body2" fontWeight={600}>{review.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{review.date}</Typography>
                          </Stack>
                          <Typography variant="caption" color="text.secondary" display="block" mb={0.75}>
                            {review.title}
                          </Typography>
                          <Stack direction="row" gap={0.25} mb={1}>
                            {[1,2,3,4,5].map(s => (
                              <FontAwesomeIcon
                                key={s}
                                icon={s <= review.rating ? faStarFilled : faStarOutline}
                                style={{ fontSize: 12, color: s <= review.rating ? amber[500] : moondust[300] }}
                              />
                            ))}
                          </Stack>
                          <Typography variant="body2" color="text.secondary">{review.text}</Typography>
                        </Box>
                      </Stack>
                    </Box>
                  ))}
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ textAlign: 'center', py: 0.5 }}>
                    <Button
                      size="small"
                      variant="text"
                      color="inherit"
                      endIcon={<FontAwesomeIcon icon={faChevronUp} style={{ fontSize: 11 }} />}
                      onClick={() => setShowAllReviews(false)}
                      sx={{ color: 'text.secondary' }}
                    >
                      Hide reviews
                    </Button>
                  </Box>
                </>
              )}
            </Stack>
          </Paper>
        </Box>

        {/* ── Right sidebar ─────────────────────────────────────────────────── */}
        <Box sx={{ width: 260, flexShrink: 0 }}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Contact Information</Typography>
            <Stack gap={1.25} mb={2.5}>
              <Stack direction="row" alignItems="center" gap={1.25}>
                <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 13, color: moondust[400], width: 14 }} />
                <Typography variant="caption" color="text.secondary">{partner.email}</Typography>
              </Stack>
              <Stack direction="row" alignItems="center" gap={1.25}>
                <FontAwesomeIcon icon={faPhone} style={{ fontSize: 13, color: moondust[400], width: 14 }} />
                <Typography variant="caption" color="text.secondary">{partner.phone}</Typography>
              </Stack>
              <Stack direction="row" alignItems="center" gap={1.25}>
                <FontAwesomeIcon icon={faGlobe} style={{ fontSize: 13, color: moondust[400], width: 14 }} />
                <Typography variant="caption" color="text.secondary">{partner.website}</Typography>
              </Stack>
            </Stack>

            <Divider sx={{ mb: 2 }} />

            <Typography variant="subtitle2" fontWeight={700} mb={1}>Rating</Typography>
            <Stack
              direction="row" alignItems="center" gap={0.75} mb={2.5}
              onClick={() => reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              sx={{ cursor: 'pointer', '&:hover': { opacity: 0.7 } }}
            >
              <FontAwesomeIcon icon={faStarFilled} style={{ color: amber[500], fontSize: 13 }} />
              <Typography variant="body2" fontWeight={600}>{partner.rating}</Typography>
              <Typography variant="caption" sx={{ color: 'primary.main', textDecoration: 'underline' }}>({partner.reviewCount} reviews)</Typography>
            </Stack>

            <Divider sx={{ mb: 2 }} />

            <Typography variant="subtitle2" fontWeight={700} mb={1}>Partnership Type</Typography>
            <Chip
              label={tierLabel[partner.tier]}
              size="small"
              sx={{ bgcolor: tc.bgcolor, color: tc.color, fontWeight: 500, fontSize: 12, mb: 1 }}
            />
            <Typography variant="caption" color="text.secondary" display="block">
              This partner has been verified by Datasite and meets our quality standards.
            </Typography>
          </Paper>
        </Box>

      </Box>
    </Box>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function MarketplaceAllApps() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<AppCategory | 'All'>('All');

  const view = (searchParams.get('view') ?? 'apps') as 'apps' | 'partners' | 'partner-detail' | 'app-detail';
  const selectedPartnerId = searchParams.get('partner');
  const selectedAppId = searchParams.get('app');

  const selectedPartner = allPartners.find(p => p.id === selectedPartnerId) ?? null;
  const selectedApp = allApps.find(a => a.id === selectedAppId)
    ?? recommendedApps.find(a => a.id === selectedAppId)
    ?? featuredApps.find(a => a.id === selectedAppId)
    ?? null;

  const filteredAllApps = allApps.filter(
    app =>
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredProductApps = filteredAllApps.filter(a => a.type === 'product' || a.type === 'plugin');
  const filteredInstantApps = filteredAllApps
    .filter(a => a.type === 'standalone')
    .filter(a => activeCategory === 'All' || a.categories?.includes(activeCategory));

  const filteredAllPartners = allPartners.filter(
    p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleViewChange = (next: 'apps' | 'partners') => {
    setSearchParams({ view: next });
    setSearchQuery('');
  };

  const handlePartnerClick = (id: string) => {
    setSearchParams({ view: 'partner-detail', partner: id });
  };

  const handleAppClick = (id: string) => {
    setSearchParams({ view: 'app-detail', app: id });
  };

  const marketplaceNavItems = [
    ...baseNavItems.slice(0, 4),
    { label: 'Marketplace', icon: <FontAwesomeIcon icon={faGrid2Plus} />, active: true, onClick: () => handleViewChange('apps') },
    ...baseNavItems.slice(4),
  ];

  return (
    <DatasitePrototypeShell
      productMode="home"
      navItems={marketplaceNavItems}
      search={false}
    >
      <Box sx={{ bgcolor: 'background.default', minHeight: '100%' }}>

        {/* ── App detail view ──────────────────────────────────────────────── */}
        {view === 'app-detail' && selectedApp && (
          <AppDetailView
            app={selectedApp}
            onBack={() => handleViewChange('apps')}
          />
        )}

        {/* ── Partner detail view ──────────────────────────────────────────── */}
        {view === 'partner-detail' && selectedPartner && (
          <PartnerDetailView
            partner={selectedPartner}
            onBack={() => handleViewChange('partners')}
          />
        )}

        {/* ── All Apps view ────────────────────────────────────────────────── */}
        {view === 'apps' && (
          <>
            <MarketplaceBanner
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onViewPartners={() => handleViewChange('partners')}
            />

            <Box sx={{ maxWidth: 1440, mx: 'auto', px: { xs: 2, sm: 3, md: 5 }, py: 3 }}>
              {/* Featured */}
              <Box mb={4}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography variant="subtitle1" fontWeight={700}>Featured</Typography>
                  <Button
                    size="small"
                    variant="text"
                    color="inherit"
                    startIcon={<FontAwesomeIcon icon={faGear} style={{ fontSize: 13 }} />}
                    sx={{ color: 'text.secondary', fontSize: 13 }}
                    onClick={() => window.open('/projects/youjin-partnership-admin-portal', '_blank')}
                  >
                    Manage Marketplace
                  </Button>
                </Stack>
                <Grid container spacing={2}>
                  {featuredApps.map(app => (
                    <Grid item xs={12} sm={6} key={app.id}>
                      <FeaturedCard
                        initial={app.initial}
                        bgColor={app.bgColor}
                        name={app.name}
                        description={app.description}
                        rating={app.rating}
                        logoSrc={appLogos[app.id]}
                        onClick={() => handleAppClick(app.id)}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>

              {/* Recommended */}
              <Box mb={4}>
                <Typography variant="subtitle1" fontWeight={700} mb={2}>
                  Recommended for You
                </Typography>
                <Grid container spacing={2}>
                  {recommendedApps.map(app => (
                    <Grid item xs={12} sm={6} lg={3} key={app.id}>
                      <AppCard app={app} onClick={() => handleAppClick(app.id)} />
                    </Grid>
                  ))}
                </Grid>
              </Box>

              {/* Apps */}
              <Box mb={4}>
                <Box mb={2}>
                  <Typography variant="subtitle1" fontWeight={700}>Apps</Typography>
                  <Typography variant="caption" color="text.secondary">Free productivity tools, ready to use</Typography>
                </Box>
                <Stack direction="row" gap={1} mb={2} flexWrap="wrap">
                  {(['All', 'Research & Sourcing', 'Document Tools', 'Analytics'] as const).map(cat => (
                    <Chip
                      key={cat}
                      label={cat}
                      size="small"
                      onClick={() => setActiveCategory(cat)}
                      sx={{
                        cursor: 'pointer',
                        fontWeight: activeCategory === cat ? 600 : 400,
                        bgcolor: activeCategory === cat ? moondust[800] : moondust[100],
                        color: activeCategory === cat ? moondust[50] : moondust[700],
                        '&:hover': { bgcolor: activeCategory === cat ? moondust[800] : moondust[200] },
                      }}
                    />
                  ))}
                </Stack>
                {filteredInstantApps.length === 0 && filteredProductApps.length === 0 ? (
                  <Box sx={{ py: 6, textAlign: 'center' }}>
                    <Typography color="text.secondary">No apps match "{searchQuery}"</Typography>
                  </Box>
                ) : filteredInstantApps.length === 0 ? null : (
                  <Grid container spacing={2}>
                    {filteredInstantApps.map(app => (
                      <Grid item xs={12} sm={6} lg={3} key={app.id}>
                        <AppCard app={app} onClick={() => handleAppClick(app.id)} />
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>

              {/* Datasite Products */}
              {filteredProductApps.length > 0 && (
                <Box mb={4}>
                  <Stack direction="row" alignItems="flex-start" justifyContent="space-between" mb={2}>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700}>Datasite Products</Typography>
                      <Typography variant="caption" color="text.secondary">Solutions for every stage of the deal</Typography>
                    </Box>
                    <RequestProjectDropdown apps={filteredProductApps} onSelect={handleAppClick} />
                  </Stack>
                  <Grid container spacing={1.5}>
                    {filteredProductApps.map(app => (
                      <Grid item xs={12} sm={6} key={app.id}>
                        <ProductCard app={app} onClick={() => handleAppClick(app.id)} />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}
            </Box>
            <BottomBanner partnerLinkLabel="Partner Directory" />
          </>
        )}

        {/* ── Partners view ────────────────────────────────────────────────── */}
        {view === 'partners' && (
          <>
            <PartnershipsBanner
              onExploreApps={() => handleViewChange('apps')}
            />

            <Box sx={{ maxWidth: 1440, mx: 'auto', px: { xs: 2, sm: 3, md: 5 }, py: 3 }}>
              {/* Featured Partners */}
              <Box mb={4}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography variant="subtitle1" fontWeight={700}>Featured</Typography>
                  <Button
                    size="small"
                    variant="text"
                    color="inherit"
                    startIcon={<FontAwesomeIcon icon={faGear} style={{ fontSize: 13 }} />}
                    sx={{ color: 'text.secondary', fontSize: 13 }}
                    onClick={() => window.open('/projects/youjin-partnership-admin-portal', '_blank')}
                  >
                    Manage Partnerships
                  </Button>
                </Stack>
                <Stack direction="row" gap={2} sx={{ cursor: 'pointer' }}>
                  {featuredPartners.map(p => (
                    <FeaturedCard
                      key={p.id}
                      initial={p.initial}
                      bgColor={p.bgColor}
                      name={p.name}
                      description={p.description}
                      logoSrc={partnerLogos[p.id]}
                      onClick={() => handlePartnerClick(p.id)}
                    />
                  ))}
                </Stack>
              </Box>

              {/* All Partners — 2-column grid */}
              <Box mb={4}>
                <Typography variant="subtitle1" fontWeight={700} mb={2}>All Partners</Typography>
                {filteredAllPartners.length === 0 ? (
                  <Box sx={{ py: 6, textAlign: 'center' }}>
                    <Typography color="text.secondary">No partners match "{searchQuery}"</Typography>
                  </Box>
                ) : (
                  <Grid container spacing={2}>
                    {filteredAllPartners.map(p => (
                      <Grid item xs={6} key={p.id}>
                        <PartnerCard partner={p} onClick={() => handlePartnerClick(p.id)} />
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>

            </Box>
            <BottomBanner partnerLinkLabel="Join Now" />
          </>
        )}

      </Box>
    </DatasitePrototypeShell>
  );
}
