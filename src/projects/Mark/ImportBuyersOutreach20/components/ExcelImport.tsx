/**
 * Flow 1 — Import from Excel.
 *
 * Steps: upload → preview + mapping → enrichment → review → confirm → success.
 * Stage state lives inside the dialog. Closing reuses state until "Done" is
 * pressed; reopening starts fresh.
 *
 * "Download template" uses SheetJS via CDN to generate a real .xlsx with a
 * hidden enum sheet for Stage / Priority / Type. We load the CDN script
 * lazily on first click; if it fails we fall back to a CSV.
 */
import {
  faAnchor,
  faArrowRotateRight,
  faCloudArrowUp,
  faDownload,
  faFileExcel,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  AvatarGroup,
  Box,
  Button,
  Checkbox,
  Chip,
  MenuItem,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { HaloChip } from '~/theme/halo/components';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
  type ExistingBuyerRef,
  type ImportBuyer,
  type BuyerType,
  type Contact,
  type Priority,
  type Stage,
  GRATA_DB,
  PRIORITIES,
  STAGES,
  TYPES,
  assigneeLabel,
  nameSimilarity,
  normalizeDomain,
} from '../data';
import FlowDialog from './FlowDialog';
import { chevronSelectProps } from './Chevron';

interface ParsedRow {
  raw: Record<string, string>;
  name: string;
  url: string;
  anchor: boolean;
  type: BuyerType;
  priority: Priority;
  stage: Stage;
  hq: string;
  assignee: string;
  /** Zero-to-many contacts parsed from semicolon-delimited contact columns. */
  contacts: Contact[];
  status: 'ready' | 'duplicate' | 'issue';
  issue?: string;
  duplicateOf?: string;
}

/**
 * Parse a single row's four contact columns into a list of Contact objects.
 * Cells can be a single value or a semicolon-separated list — the i-th
 * person's data is taken from the i-th token of each column.
 *
 *   Contact First: "Jane;John"   Contact Last: "Doe;Smith"
 *   → [{ first: 'Jane', last: 'Doe', … }, { first: 'John', last: 'Smith', … }]
 */
function parseContacts(
  first: string,
  last: string,
  title: string,
  email: string,
): Contact[] {
  const splits = [first, last, title, email].map((s) =>
    (s ?? '').split(';').map((p) => p.trim()),
  );
  const count = Math.max(...splits.map((s) => s.length));
  const result: Contact[] = [];
  for (let i = 0; i < count; i++) {
    const f = splits[0][i] ?? '';
    const l = splits[1][i] ?? '';
    const t = splits[2][i] ?? '';
    const e = splits[3][i] ?? '';
    if (f || l || t || e) {
      result.push({ first: f, last: l, title: t, email: e });
    }
  }
  return result;
}

/** Mapping target keys — what the user can map a source column TO. The
 *  contact-* keys aren't direct ParsedRow fields; they're parsed together
 *  into `contacts: Contact[]` at classification time. */
type MappingKey =
  | 'name' | 'url' | 'anchor' | 'stage' | 'priority' | 'type'
  | 'hq' | 'assignee'
  | 'contactFirst' | 'contactLast' | 'contactTitle' | 'contactEmail';

/** Priority → chip color (matches Tracker.tsx). */
const PRIORITY_CHIP_COLOR: Record<Priority, 'default' | 'error' | 'warning' | 'info'> = {
  High: 'error',
  Medium: 'warning',
  Low: 'info',
  Unassigned: 'default',
};

const FIELDS: { key: MappingKey; label: string }[] = [
  { key: 'name', label: 'Buyer name' },
  { key: 'url', label: 'Buyer URL' },
  { key: 'anchor', label: 'Anchor buyer' },
  { key: 'stage', label: 'Stage' },
  { key: 'priority', label: 'Priority' },
  { key: 'type', label: 'Type' },
  { key: 'hq', label: 'HQ' },
  { key: 'assignee', label: 'Assignee' },
  { key: 'contactFirst', label: 'Contact first name' },
  { key: 'contactLast', label: 'Contact last name' },
  { key: 'contactTitle', label: 'Contact job title' },
  { key: 'contactEmail', label: 'Contact email' },
];

// Fabricated source columns the "uploaded" file appears to have.
const SOURCE_COLUMNS = [
  'Company Name',
  'Website',
  'Anchor',
  'Current Stage',
  'Priority Level',
  'Buyer Type',
  'HQ',
  'Owner',
  'Contact First',
  'Contact Last',
  'Contact Title',
  'Contact Email',
  'Notes',
];

// Initial best-guess auto-mapping.
const INITIAL_MAPPING: Record<string, string> = {
  name: 'Company Name',
  url: 'Website',
  anchor: 'Anchor',
  stage: 'Current Stage',
  priority: 'Priority Level',
  type: 'Buyer Type',
  hq: 'HQ',
  assignee: 'Owner',
  contactFirst: 'Contact First',
  contactLast: 'Contact Last',
  contactTitle: 'Contact Title',
  contactEmail: 'Contact Email',
};

// 14 fabricated rows the file appears to contain after parsing. Contact
// columns demonstrate the three real-world patterns: zero contacts (empty
// cells), one contact (single value), and multiple contacts (semicolon-
// delimited within the same row).
const FILE_ROWS: Record<string, string>[] = [
  // Multiple contacts — three CEOs/founders for a single buyer.
  { 'Company Name': 'Coupa Software',         'Website': 'coupa.com',          'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'High',   'Buyer Type': 'Strategic', 'HQ': 'San Mateo, USA',          'Owner': 'SC', 'Contact First': 'Leagh; Rob; Tony',     'Contact Last': 'Turner; Bernshteyn; Tiscornia',  'Contact Title': 'CEO; Chairman; CFO',                'Contact Email': 'l.turner@coupa.com; r.bernshteyn@coupa.com; t.tiscornia@coupa.com' },
  // Single contact
  { 'Company Name': 'ServiceNow',             'Website': 'servicenow.com',     'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'Medium', 'Buyer Type': 'Strategic', 'HQ': 'Santa Clara, USA',        'Owner': 'MW', 'Contact First': 'Bill',                  'Contact Last': 'McDermott',                       'Contact Title': 'CEO',                                 'Contact Email': 'b.mcdermott@servicenow.com' },
  // Two contacts
  { 'Company Name': 'SAP',                    'Website': 'sap.com',            'Anchor': 'Yes', 'Current Stage': '', 'Priority Level': 'Medium', 'Buyer Type': 'Strategic', 'HQ': 'Walldorf, Germany',       'Owner': 'AM', 'Contact First': 'Christian; Dominik',    'Contact Last': 'Klein; Asam',                     'Contact Title': 'CEO; CFO',                            'Contact Email': 'c.klein@sap.com; d.asam@sap.com' },
  // No contacts
  { 'Company Name': 'Datadog',                'Website': 'datadoghq.com',      'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'Low',    'Buyer Type': 'Strategic', 'HQ': 'New York, USA',           'Owner': 'PP', 'Contact First': '',                      'Contact Last': '',                                'Contact Title': '',                                    'Contact Email': '' },
  // Single contact
  { 'Company Name': 'Snowflake',              'Website': 'snowflake.com',      'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'Medium', 'Buyer Type': 'Strategic', 'HQ': 'Bozeman, USA',            'Owner': 'DS', 'Contact First': 'Sridhar',               'Contact Last': 'Ramaswamy',                       'Contact Title': 'CEO',                                 'Contact Email': 's.ramaswamy@snowflake.com' },
  // Single contact
  { 'Company Name': 'Splunk',                 'Website': 'splunk.com',         'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'Low',    'Buyer Type': 'Strategic', 'HQ': 'San Francisco, USA',      'Owner': 'JR', 'Contact First': 'Gary',                  'Contact Last': 'Steele',                          'Contact Title': 'CEO',                                 'Contact Email': 'g.steele@splunk.com' },
  // Two contacts
  { 'Company Name': 'Insight Partners',       'Website': 'insightpartners.com','Anchor': 'No',  'Current Stage': '', 'Priority Level': 'High',   'Buyer Type': 'Financial', 'HQ': 'New York, USA',           'Owner': 'PP', 'Contact First': 'Jeff; Deven',           'Contact Last': 'Horing; Parekh',                  'Contact Title': 'Managing Director; Managing Director','Contact Email': 'j.horing@insightpartners.com; d.parekh@insightpartners.com' },
  // No contacts
  { 'Company Name': 'CVC Capital',            'Website': 'cvc.com',            'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'Medium', 'Buyer Type': 'Financial', 'HQ': 'Luxembourg, Luxembourg',  'Owner': 'JR', 'Contact First': '',                      'Contact Last': '',                                'Contact Title': '',                                    'Contact Email': '' },
  // Single contact
  { 'Company Name': 'TPG',                    'Website': 'tpg.com',            'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'Medium', 'Buyer Type': 'Financial', 'HQ': 'Fort Worth, USA',         'Owner': 'MW', 'Contact First': 'Jon',                   'Contact Last': 'Winkelried',                      'Contact Title': 'CEO',                                 'Contact Email': 'j.winkelried@tpg.com' },
  // Three contacts
  { 'Company Name': 'Apollo',                 'Website': 'apollo.com',         'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'High',   'Buyer Type': 'Financial', 'HQ': 'New York, USA',           'Owner': 'SC', 'Contact First': 'Marc; Scott; Martin',   'Contact Last': 'Rowan; Kleinman; Kelly',          'Contact Title': 'CEO; Co-President; Co-President',      'Contact Email': 'm.rowan@apollo.com; s.kleinman@apollo.com; m.kelly@apollo.com' },
  // Two contacts
  { 'Company Name': 'KKR Inc.',               'Website': 'kkr.com',            'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'High',   'Buyer Type': 'Financial', 'HQ': 'New York, USA',           'Owner': 'PP', 'Contact First': 'Henry; Joseph',         'Contact Last': 'Kravis; Bae',                     'Contact Title': 'Co-founder; Co-CEO',                  'Contact Email': 'h.kravis@kkr.com; j.bae@kkr.com' },
  // Single contact
  { 'Company Name': 'Adobe',                  'Website': 'adobe.com',          'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'High',   'Buyer Type': 'Strategic', 'HQ': 'San Jose, USA',           'Owner': 'AM', 'Contact First': 'Shantanu',              'Contact Last': 'Narayen',                         'Contact Title': 'CEO',                                 'Contact Email': 's.narayen@adobe.com' },
  // No contacts
  { 'Company Name': 'Cloudflare',             'Website': 'cloudflare.com',     'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'Medium', 'Buyer Type': 'Strategic', 'HQ': 'San Francisco, USA',      'Owner': 'SC', 'Contact First': '',                      'Contact Last': '',                                'Contact Title': '',                                    'Contact Email': '' },
  // Single contact (the missing-URL issue row)
  { 'Company Name': 'Genstar Capital',        'Website': '',                   'Anchor': 'No',  'Current Stage': '', 'Priority Level': 'Low',    'Buyer Type': 'Financial', 'HQ': 'San Francisco, USA',      'Owner': 'DS', 'Contact First': 'Ryan',                  'Contact Last': 'Clark',                           'Contact Title': 'President',                           'Contact Email': 'r.clark@gencap.com' },
];

const STEPS = ['Upload', 'Map', 'Review'];

declare global {
  interface Window {
    XLSX?: {
      utils: {
        book_new: () => unknown;
        aoa_to_sheet: (data: (string | number)[][]) => unknown;
        book_append_sheet: (wb: unknown, ws: unknown, name: string) => void;
      };
      writeFile: (wb: unknown, filename: string) => void;
    };
  }
}

function loadSheetJS(): Promise<NonNullable<Window['XLSX']>> {
  return new Promise((resolve, reject) => {
    if (window.XLSX) return resolve(window.XLSX);
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
    s.async = true;
    s.onload = () => (window.XLSX ? resolve(window.XLSX) : reject(new Error('XLSX not loaded')));
    s.onerror = () => reject(new Error('Failed to load SheetJS'));
    document.head.appendChild(s);
  });
}

function downloadCsvFallback() {
  const headers = [
    'Buyer name', 'Buyer URL', 'Anchor buyer', 'Stage', 'Priority', 'Type',
    'HQ', 'Assignee',
    'Contact first name', 'Contact last name', 'Contact job title', 'Contact email',
  ];
  const example = [
    'Example Buyer Co.', 'examplebuyer.com', 'No', 'Identified', 'Medium', 'Strategic',
    'New York, USA', 'SC',
    'Jane', 'Doe', 'CFO', 'jane.doe@examplebuyer.com',
  ];
  const csv = [headers, example].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'buyer-tracker-template.csv';
  a.click();
  URL.revokeObjectURL(url);
}

let buyerCounter = 1000;
const fabricateId = () => `b-imp-${++buyerCounter}`;

export default function ExcelImport({
  open,
  onClose,
  onAddBuyers,
  existingBuyers,
  // existingDomains is also passed by Main but ExcelImport derives all dedup
  // signal from existingBuyers (which it needs the full record of anyway).
  savedMapping,
  onSaveMapping,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  onAddBuyers: (buyers: ImportBuyer[]) => void;
  existingDomains: Set<string>;
  existingBuyers: ExistingBuyerRef[];
  savedMapping: Record<string, string> | null;
  onSaveMapping: (m: Record<string, string>) => void;
  onToast: (msg: string, severity?: 'success' | 'info' | 'warning') => void;
}) {
  const [step, setStep] = useState(0);
  const [filename, setFilename] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [mapping, setMapping] = useState<Record<string, string>>(INITIAL_MAPPING);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  /** Indices of `rows` that are currently checked in the review table. */
  const [selectedIdxs, setSelectedIdxs] = useState<Set<number>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset everything to step 0 every time the dialog opens, regardless of
  // whether the user finished or bailed out mid-flow on the previous visit.
  useEffect(() => {
    if (open) {
      setStep(0);
      setFilename(null);
      setMapping(savedMapping ?? INITIAL_MAPPING);
      setRows([]);
      setSelectedIdxs(new Set());
    }
  }, [open, savedMapping]);

  // Pre-fill mapping from session-saved one whenever the dialog opens fresh.
  useEffect(() => {
    if (open && step === 0 && savedMapping) {
      setMapping(savedMapping);
    }
  }, [open, step, savedMapping]);

  function reset() {
    setStep(0);
    setFilename(null);
    setRows([]);
    setSelectedIdxs(new Set());
    setMapping(savedMapping ?? INITIAL_MAPPING);
  }

  async function handleDownloadTemplate() {
    try {
      const XLSX = await loadSheetJS();
      const wb = XLSX.utils.book_new();
      const headerSheet = XLSX.utils.aoa_to_sheet([
        [
          'Buyer name', 'Buyer URL', 'Anchor buyer', 'Stage', 'Priority', 'Type',
          'HQ', 'Assignee',
          'Contact first name', 'Contact last name', 'Contact job title', 'Contact email',
        ],
        [
          'Example Buyer Co.', 'examplebuyer.com', 'No', 'Identified', 'Medium', 'Strategic',
          'New York, USA', 'SC',
          'Jane', 'Doe', 'CFO', 'jane.doe@examplebuyer.com',
        ],
      ]);
      XLSX.utils.book_append_sheet(wb, headerSheet, 'Buyers');
      const enumSheet = XLSX.utils.aoa_to_sheet([
        ['Stage', 'Priority', 'Type'],
        ...Array.from({ length: Math.max(STAGES.length, PRIORITIES.length, TYPES.length) }, (_, i) => [
          STAGES[i] ?? '',
          PRIORITIES[i] ?? '',
          TYPES[i] ?? '',
        ]),
      ]);
      XLSX.utils.book_append_sheet(wb, enumSheet, '_enums');
      XLSX.writeFile(wb, 'buyer-tracker-template.xlsx');
      onToast('Template downloaded', 'success');
    } catch {
      downloadCsvFallback();
      onToast('Downloaded CSV template (xlsx unavailable)', 'info');
    }
  }

  function handleFileDrop(file: File | null) {
    if (!file) return;
    setFilename(file.name);
    // Move to preview step. Real parse is simulated.
    window.setTimeout(() => {
      setStep(1);
    }, 250);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    handleFileDrop(e.target.files?.[0] ?? null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function goToReview() {
    onSaveMapping(mapping);
    const initial: ParsedRow[] = FILE_ROWS.map((raw) => {
      const name = (raw[mapping.name] ?? '').trim();
      const url = normalizeDomain(raw[mapping.url] ?? '');
      const anchorRaw = (raw[mapping.anchor] ?? '').trim().toLowerCase();
      const anchor = anchorRaw === 'yes' || anchorRaw === 'true' || anchorRaw === '1';
      const typeRaw = (raw[mapping.type] ?? 'Unassigned') as BuyerType;
      const priorityRaw = (raw[mapping.priority] ?? 'Unassigned') as Priority;
      const stageRaw = (raw[mapping.stage] ?? 'Identified') as Stage;
      const stage: Stage = STAGES.includes(stageRaw) ? stageRaw : 'Identified';
      const contacts = parseContacts(
        raw[mapping.contactFirst] ?? '',
        raw[mapping.contactLast] ?? '',
        raw[mapping.contactTitle] ?? '',
        raw[mapping.contactEmail] ?? '',
      );
      return {
        raw,
        name,
        url,
        anchor,
        type: TYPES.includes(typeRaw) ? typeRaw : 'Unassigned',
        priority: PRIORITIES.includes(priorityRaw) ? priorityRaw : 'Unassigned',
        stage,
        hq: raw[mapping.hq] ?? '',
        assignee: raw[mapping.assignee] ?? 'SC',
        contacts,
        status: 'ready' as const,
      };
    });

    const classified = initial.map((row): ParsedRow => {
      // Issue: missing URL.
      if (!row.url) {
        return { ...row, status: 'issue', issue: 'Missing URL — add a domain or website to enable enrichment.' };
      }
      // Duplicate: exact domain match against tracker.
      const dup = existingBuyers.find((b) => normalizeDomain(b.url) === row.url);
      if (dup) {
        return { ...row, status: 'duplicate', duplicateOf: dup.name };
      }
      // Fuzzy name match against tracker.
      const fuzzy = existingBuyers.find((b) => nameSimilarity(b.name, row.name) >= 0.85);
      if (fuzzy) {
        return { ...row, status: 'duplicate', duplicateOf: fuzzy.name };
      }
      // Enrichment: copy missing HQ from Grata if available.
      const grata = GRATA_DB.find((g) => normalizeDomain(g.url) === row.url);
      if (grata && !row.hq) {
        return { ...row, hq: `${grata.hq.city}, ${grata.hq.country}` };
      }
      return row;
    });

    setRows(classified);
    // Pre-select rows that classified as 'ready'. Warning rows (duplicates,
    // issues) default unchecked — user must opt them in.
    const initialSelected = new Set<number>();
    classified.forEach((r, i) => {
      if (r.status === 'ready') initialSelected.add(i);
    });
    setSelectedIdxs(initialSelected);
    setStep(2);
  }

  function toggleRow(idx: number) {
    setSelectedIdxs((cur) => {
      const next = new Set(cur);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }
  function toggleAllRows() {
    setSelectedIdxs((cur) => {
      if (cur.size === rows.length) return new Set();
      return new Set(rows.map((_, i) => i));
    });
  }

  function confirmImport() {
    const newBuyers: ImportBuyer[] = [];
    selectedIdxs.forEach((idx) => {
      const r = rows[idx];
      if (!r) return;
      // Single "HQ" string back to {city, country} — split on the first comma.
      const [hqCityPart, ...hqCountryParts] = r.hq.split(',');
      newBuyers.push({
        id: fabricateId(),
        name: r.name,
        url: r.url,
        anchor: r.anchor,
        stage: r.stage,
        priority: r.priority,
        type: r.type,
        hq: { city: (hqCityPart ?? '').trim(), country: hqCountryParts.join(',').trim() },
        assignee: r.assignee,
        contacts: r.contacts,
        source: 'Excel',
      });
    });
    onAddBuyers(newBuyers);
    onToast(`${newBuyers.length} buyers added`, 'success');
    onClose();
  }

  return (
    <FlowDialog
      open={open}
      onClose={onClose}
      title="Import buyers from Excel"
      maxWidth="lg"
      footer={renderFooter()}
    >
      <Stepper activeStep={step} alternativeLabel sx={{ mt: 2, mb: 3 }}>
        {STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {step === 0 && renderUploadStep()}
      {step === 1 && renderPreviewMapStep()}
      {step === 2 && renderReviewStep()}
    </FlowDialog>
  );

  function renderFooter() {
    if (step === 1) {
      return (
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button variant="outlined" onClick={reset}>
            Back
          </Button>
          <Button variant="contained" color="primary" onClick={goToReview}>
            Continue to review
          </Button>
        </Stack>
      );
    }
    if (step === 2) {
      return (
        <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="center">
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {selectedIdxs.size} of {rows.length} rows selected
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={confirmImport}
              disabled={selectedIdxs.size === 0}
            >
              Add {selectedIdxs.size} buyer{selectedIdxs.size === 1 ? '' : 's'}
            </Button>
          </Stack>
        </Stack>
      );
    }
    return null;
  }

  function renderUploadStep() {
    return (
      <Stack spacing={2.5}>
        <Box
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFileDrop(e.dataTransfer.files?.[0] ?? null);
          }}
          onClick={() => fileInputRef.current?.click()}
          sx={{
            border: '2px dashed',
            borderColor: isDragging ? 'warning.main' : 'divider',
            bgcolor: isDragging ? 'action.hover' : 'transparent',
            borderRadius: 1,
            p: 6,
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 150ms ease-out',
            '&:hover': { borderColor: 'text.primary', bgcolor: 'action.hover' },
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            hidden
            onChange={handleFileInput}
          />
          <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 36 }} />
          <Typography variant="subtitle1" sx={{ mt: 1.5, fontWeight: 400 }}>
            Drop your buyer list here, or click to browse
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Accepts .xlsx, .xls, .csv up to 10MB
          </Typography>
        </Box>

        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ pl: 0.5 }}>
          <FontAwesomeIcon icon={faDownload} style={{ fontSize: 14 }} />
          <Button
            size="small"
            onClick={handleDownloadTemplate}
            sx={{ textTransform: 'none', p: 0, minWidth: 0, color: 'text.primary' }}
          >
            Download buyer-tracker template
          </Button>
        </Stack>
      </Stack>
    );
  }

  function renderPreviewMapStep() {
    return (
      <Stack spacing={2.5}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <FontAwesomeIcon icon={faFileExcel} style={{ fontSize: 18 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 400 }}>
            {filename ?? 'uploaded-buyers.xlsx'}
          </Typography>
          <HaloChip label={`${FILE_ROWS.length} rows`} size="small" />
          <Box sx={{ flex: 1 }} />
          <Button
            size="small"
            startIcon={<FontAwesomeIcon icon={faArrowRotateRight} style={{ fontSize: 12 }} />}
            onClick={reset}
            sx={{ textTransform: 'none' }}
          >
            Choose different file
          </Button>
        </Stack>


        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 400, mb: 1 }}>
            Map columns to buyer fields
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '180px 1fr',
              rowGap: 1,
              columnGap: 2,
              alignItems: 'center',
              p: 2,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
            }}
          >
            {/* Column headings */}
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontSize: 12,
              }}
            >
              Spreadsheet column
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontSize: 12,
              }}
            >
              Buyer field
            </Typography>
            {SOURCE_COLUMNS.map((col) => {
              // Reverse-lookup which target buyer field this column is mapped to.
              const targetKey = (Object.keys(mapping) as (keyof typeof mapping)[])
                .find((k) => mapping[k] === col) ?? '';
              return (
                <Box key={col} sx={{ display: 'contents' }}>
                  <Typography variant="body2">{col}</Typography>
                  <TextField
                    select
                    size="small"
                    value={targetKey}
                    SelectProps={{
                      IconComponent: chevronSelectProps.SelectProps.IconComponent,
                      displayEmpty: true,
                      renderValue: (val) => {
                        const s = String(val ?? '');
                        if (!s) {
                          return (
                            <Box component="span" sx={{ color: 'text.disabled' }}>
                              Skip this column
                            </Box>
                          );
                        }
                        return FIELDS.find((f) => f.key === s)?.label ?? s;
                      },
                    }}
                    onChange={(e) => {
                      const next: Record<string, string> = { ...mapping };
                      // Clear any existing mapping for this source column.
                      for (const k of Object.keys(next)) {
                        if (next[k] === col) delete next[k];
                      }
                      const newTarget = e.target.value;
                      if (newTarget) {
                        // One source per target — clear any other column already
                        // mapped to this target.
                        delete next[newTarget];
                        next[newTarget] = col;
                      }
                      setMapping(next);
                    }}
                    fullWidth
                  >
                    <MenuItem value="">— Skip this column —</MenuItem>
                    {FIELDS.map((f) => (
                      <MenuItem key={f.key} value={f.key}>
                        {f.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              );
            })}
          </Box>
        </Box>

      </Stack>
    );
  }

  function renderReviewStep() {
    const allSelected = rows.length > 0 && selectedIdxs.size === rows.length;
    const partialSelected = selectedIdxs.size > 0 && !allSelected;

    // Columns are derived from what the user actually mapped in the previous
    // step — unmapped fields don't appear here.
    const contactsMapped =
      !!mapping.contactFirst || !!mapping.contactLast ||
      !!mapping.contactTitle || !!mapping.contactEmail;
    const visibleCols: {
      key: string;
      header: string;
      align?: 'left' | 'center';
      width?: number;
      render: (r: ParsedRow) => ReactNode;
    }[] = [
      mapping.name && {
        key: 'name',
        header: 'Buyer',
        render: (r: ParsedRow) => (
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body2">{r.name}</Typography>
            {mapping.anchor && r.anchor && (
              <Tooltip title="Anchor buyer">
                <Box component="span" sx={{ display: 'inline-flex', color: 'text.secondary' }}>
                  <FontAwesomeIcon icon={faAnchor} style={{ fontSize: 13 }} />
                </Box>
              </Tooltip>
            )}
          </Stack>
        ),
      },
      mapping.url && {
        key: 'url',
        header: 'URL',
        render: (r: ParsedRow) => <Typography variant="body2">{r.url || '—'}</Typography>,
      },
      mapping.stage && {
        key: 'stage',
        header: 'Stage',
        render: (r: ParsedRow) => <Typography variant="body2">{r.stage}</Typography>,
      },
      mapping.priority && {
        key: 'priority',
        header: 'Priority',
        render: (r: ParsedRow) => (
          <Chip
            label={r.priority}
            size="small"
            variant="outlined"
            color={PRIORITY_CHIP_COLOR[r.priority]}
            sx={{ fontSize: 11 }}
          />
        ),
      },
      mapping.type && {
        key: 'type',
        header: 'Type',
        render: (r: ParsedRow) => <Typography variant="body2">{r.type}</Typography>,
      },
      mapping.hq && {
        key: 'hq',
        header: 'HQ',
        render: (r: ParsedRow) => <Typography variant="body2">{r.hq || '—'}</Typography>,
      },
      mapping.assignee && {
        key: 'assignee',
        header: 'Assignee',
        render: (r: ParsedRow) => (
          <Tooltip title={assigneeLabel(r.assignee)}>
            <Avatar sx={{ width: 24, height: 24, fontSize: 11, bgcolor: 'grey.700' }}>
              {r.assignee}
            </Avatar>
          </Tooltip>
        ),
      },
      contactsMapped && {
        key: 'contacts',
        header: 'Contacts',
        render: (r: ParsedRow) => <ContactsCell contacts={r.contacts} />,
      },
    ].filter(Boolean) as {
      key: string;
      header: string;
      align?: 'left' | 'center';
      width?: number;
      render: (r: ParsedRow) => ReactNode;
    }[];

    return (
      <Stack spacing={2}>
        <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    size="small"
                    checked={allSelected}
                    indeterminate={partialSelected}
                    onChange={toggleAllRows}
                  />
                </TableCell>
                <TableCell sx={{ width: 40 }} />
                {visibleCols.map((c) => (
                  <TableCell
                    key={c.key}
                    align={c.align}
                    sx={c.width ? { width: c.width } : undefined}
                  >
                    {c.header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r, idx) => {
                const warning =
                  r.status === 'issue'
                    ? { color: 'error.main', tooltip: r.issue ?? 'Issue with this row' }
                    : r.status === 'duplicate'
                    ? { color: 'warning.main', tooltip: `Duplicate of ${r.duplicateOf ?? 'an existing buyer'}` }
                    : null;
                return (
                  <TableRow key={idx} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        checked={selectedIdxs.has(idx)}
                        onChange={() => toggleRow(idx)}
                      />
                    </TableCell>
                    <TableCell align="center">
                      {warning && (
                        <Tooltip title={warning.tooltip}>
                          <Box component="span" sx={{ display: 'inline-flex', color: warning.color }}>
                            <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 14 }} />
                          </Box>
                        </Tooltip>
                      )}
                    </TableCell>
                    {visibleCols.map((c) => (
                      <TableCell key={c.key} align={c.align}>
                        {c.render(r)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Stack>
    );
  }

}

/**
 * Compact "contacts" cell for the review table:
 *  - 0 contacts → muted em-dash.
 *  - 1+ contacts → AvatarGroup of up to 3 initials avatars; hovering shows
 *    the full list with names and titles.
 */
function ContactsCell({ contacts }: { contacts: Contact[] }) {
  if (contacts.length === 0) {
    return (
      <Typography variant="body2" sx={{ color: 'text.disabled', fontSize: 12 }}>
        —
      </Typography>
    );
  }
  const initials = (c: Contact) =>
    `${(c.first[0] ?? '').toUpperCase()}${(c.last[0] ?? '').toUpperCase()}` || '?';
  return (
    <Tooltip
      title={
        <Box>
          {contacts.map((c, i) => (
            <Box key={i}>
              {'• '}
              {[c.first, c.last].filter(Boolean).join(' ')}
              {c.title && ` · ${c.title}`}
              {c.email && ` · ${c.email}`}
            </Box>
          ))}
        </Box>
      }
    >
      <AvatarGroup
        max={3}
        sx={{
          justifyContent: 'flex-end',
          '& .MuiAvatar-root': {
            width: 22,
            height: 22,
            fontSize: 10,
            bgcolor: 'grey.700',
            color: 'common.white',
            border: '1px solid',
            borderColor: 'background.paper',
          },
        }}
      >
        {contacts.map((c, i) => (
          <Avatar key={i}>{initials(c)}</Avatar>
        ))}
      </AvatarGroup>
    </Tooltip>
  );
}
