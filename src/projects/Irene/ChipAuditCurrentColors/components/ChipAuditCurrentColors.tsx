import React from 'react';
import { alpha } from '@mui/material/styles';
import {
  Box, Chip, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck, faFile, faFolder, faGripVertical,
  faMinus, faSparkles, faTag, faTriangleExclamation,
  faUser, faXmark,
} from '@fortawesome/pro-light-svg-icons';

// ── DS 2025 color constants ───────────────────────────────────────────────────
const blue = {
  200: '#BECDFA', 300: '#A0B2FA', 400: '#687EFF',
  500: '#485EF0', 600: '#4955D7', 700: '#454EB0',
};
const grey = {
  50: '#F7F8FA', 100: '#F0F2F5', 200: '#E4E6EB',
  300: '#D4D7DB', 400: '#A6A9AF', 500: '#747880',
  600: '#545963', 700: '#21252A', 800: '#1F2227',
};
const ac = {
  cyanGreen: { strong: '#00796B', light: '#B0DDCC' },
  orange:    { strong: '#C2570A', light: '#F6B679' },
  fernGreen: { strong: '#5D8137', light: '#C8E3AB' },
  gray:      { strong: '#37474F', light: '#D0D8DC' },
  cyanBlue:  { strong: '#0277BD', light: '#BAEBFD' },
  yellow:    { strong: '#BE8C04', light: '#FFE270' },
  purple:    { strong: '#9C27B0', light: '#E1BEE7' },
  red:       { strong: '#A31919', light: '#EF9A9A' },
};
const chips = {
  published: '#C8E3AB', unpublished: '#D0D8DC',
  partialPublished: '#BAEBFD', sandbox: '#FFE270',
};
const offeringType = {
  acquire: '#FF9800', archive: '#F44336', diligence: '#304FFE',
  outreach: '#4CAF50', pipeline: '#673AB7', prepare: '#FFE010',
  toolshed: '#09817d', cpc: '#6881fc', other: '#757575',
};
const error  = '#D43034';
const warning = '#E75C00';
const success = '#148328';
const info   = '#4662F7';
const actionSelected = alpha(blue[200], 0.3);
const actionHoverAlt = grey[200];
const actionDisabled = 'rgba(0,0,0,0.26)';
const secondarySelected = alpha(grey[600], 0.08);
const paperAlt = grey[50];

// ── Halo token equivalents (moondust replaces dsGrey; gemstone palettes replace legacy semantic) ──
const hGrey = {
  50: '#FAFAF7', 100: '#F7F6F2', 200: '#DBDAD7', 300: '#BFBEBB',
  400: '#A3A2A0', 500: '#868684', 600: '#6A6A69', 700: '#4E4E4D', 800: '#323232',
};
const hPrimary        = '#4E4E4D'; // moondust[700] — primary.main
const hPrimaryLight   = '#868684'; // moondust[500] — primary.light
const hError          = '#C02641'; // ruby[700]     — error.main
const hWarning        = '#B34814'; // amber[700]    — warning.main
const hInfo           = '#2F3F7F'; // tanzanite[600] — info.main
const hSuccess        = '#1E4D36'; // jade[700]     — success.main
const hActionSelected    = alpha(hGrey[700], 0.08);  // was alpha(blue[200], 0.3) — big shift
const hActionDisabled    = alpha(hGrey[700], 0.38);  // was rgba(0,0,0,0.26)
const hActionDisabledBg  = alpha(hGrey[700], 0.12);  // action.disabledBackground
const hTextPrimary       = hGrey[800];               // text.primary
const hActionHoverAlt    = hGrey[200];               // was grey[200]
const hPaperAlt          = hGrey[50];                // was grey[50]
const hSecondarySelected = alpha(hGrey[600], 0.08);  // was alpha(grey[600], 0.08)
// chips.* token Halo equivalents
const hChips = {
  published:        '#ACBD9C', // jade[300]
  partialPublished: '#8DB2CD', // topaz[300]
  unpublished:      '#BFBEBB', // moondust[300]
  sandbox:          '#F6D778', // citrine[400]
};
// accessibleColors → Halo gemstone equivalents (from ds-halo-theme.ts dsHaloAccessibleColors)
const hAc = {
  cyanGreen: { strong: '#27777A', light: '#99C1C2' }, // turquoise[600/300]
  cyanBlue:  { strong: '#1D5D8D', light: '#8DB2CD' }, // topaz[600/300]
  fernGreen: { strong: '#517431', light: '#97AC83' }, // jade[600/400]
  orange:    { strong: '#B34814', light: '#FFB36B' }, // amber[700/300]
  gray:      { strong: '#6A6A69', light: '#BFBEBB' }, // moondust[600/300]
};

// ── Halo Rules gemstone tokens (from HALO_Gemstone_Color_Rules.html) ─────────
// Solid (action): bg=[200], text=[800] · Outlined (display): border+text=[600] · Citrine always 700
type RulesGem = 'moondust' | 'tanzanite' | 'turquoise' | 'jade' | 'citrine' | 'amber' | 'ruby' | 'brand' | 'passthrough' | 'cycled' | 'disabled';
const gm: Record<Exclude<RulesGem, 'brand' | 'passthrough' | 'cycled' | 'disabled'>, { solidBg: string; solidText: string; outlined: string }> = {
  moondust:  { solidBg: '#DBDAD7', solidText: '#323232', outlined: '#6A6A69' },
  tanzanite: { solidBg: '#A9B3D9', solidText: '#161C35', outlined: '#2F3F7F' },
  turquoise: { solidBg: '#B2D0D1', solidText: '#143C3D', outlined: '#27777A' },
  jade:      { solidBg: '#C1CDB5', solidText: '#293A19', outlined: '#517431' },
  citrine:   { solidBg: '#FAE7AE', solidText: '#735C15', outlined: '#B59021' },
  amber:     { solidBg: '#FFC690', solidText: '#78300D', outlined: '#EF601A' },
  ruby:      { solidBg: '#F9A9B8', solidText: '#781D2E', outlined: '#E94160' },
};

// ── Data ─────────────────────────────────────────────────────────────────────

type Mech = 'sx' | 'styled()' | 'style' | 'sx+style' | 'sx+Nested';
type Interaction = 'action' | 'display' | 'unknown';

interface Row {
  mfe: string;
  file: string;
  label: string;
  bg?: string;
  color?: string;
  border?: string;
  icon?: React.ReactNode;
  iconColor?: string;
  br?: string | number;
  mech: Mech;
  interaction: Interaction;
  bgToken?: string;
  colorToken?: string;
  notes?: string;
  // Halo theme-level overrides — only set when the value differs from DS 2025
  haloBg?: string;
  haloColor?: string;
  haloBorder?: string;
  // Halo Rules — gemstone + style derived from HALO_Gemstone_Color_Rules
  rulesGem: RulesGem;
  rulesStyle: 'solid' | 'outlined';
}

const icon = (i: ReturnType<typeof faUser>) => <FontAwesomeIcon icon={i} fontSize={14} />;

const rows: Row[] = [
  // activities-mfe
  { mfe: 'activities-mfe', file: 'ContactsRenderer.tsx', label: 'Jane Smith', bg: alpha(blue[500], 0.08), color: '#000', icon: icon(faUser), mech: 'sx+Nested', interaction: 'display', bgToken: 'primary.main·8%', colorToken: '#000 (hardcoded)', haloBg: alpha(hPrimary, 0.08), rulesGem: 'moondust', rulesStyle: 'outlined' },

  // ai-search-mfe
  { mfe: 'ai-search-mfe', file: 'TokenFilterChip.tsx', label: 'Technology', mech: 'sx', interaction: 'action', notes: 'textTransform: capitalize', rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'ai-search-mfe', file: 'CategoriesCellRenderer.tsx', label: 'Finance', bg: blue[300], mech: 'sx', interaction: 'display', bgToken: 'primary.light', haloBg: hPrimaryLight, rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'ai-search-mfe', file: 'CategoriesCellRenderer.tsx', label: '+3 more', bg: actionDisabled, mech: 'sx', interaction: 'display', bgToken: 'action.disabled', haloBg: hActionDisabled, rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'ai-search-mfe', file: 'PublishStatusCellRenderer.tsx', label: 'Published',   bg: chips.published,        mech: 'sx', interaction: 'display', bgToken: 'chips.published', haloBg: hChips.published, rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'ai-search-mfe', file: 'PublishStatusCellRenderer.tsx', label: 'Unpublished', bg: chips.unpublished,      mech: 'sx', interaction: 'display', bgToken: 'chips.unpublished', haloBg: hChips.unpublished, rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'ai-search-mfe', file: 'PublishStatusCellRenderer.tsx', label: 'Partial',     bg: chips.partialPublished, mech: 'sx', interaction: 'display', bgToken: 'chips.partialPublished', haloBg: hChips.partialPublished, rulesGem: 'turquoise', rulesStyle: 'outlined' },
  { mfe: 'ai-search-mfe', file: 'PublishStatusCellRenderer.tsx', label: 'Sandbox',     bg: chips.sandbox,          mech: 'sx', interaction: 'display', bgToken: 'chips.sandbox', haloBg: hChips.sandbox, rulesGem: 'citrine', rulesStyle: 'outlined' },
  { mfe: 'ai-search-mfe', file: 'FolderGroup.tsx', label: 'Deal Room', color: blue[500], mech: 'sx', interaction: 'display', colorToken: 'primary.main', haloColor: hPrimary, rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'ai-search-mfe', file: 'ParentFolderChip.tsx', label: '01 Management Presentations', bg: grey[200], icon: icon(faFolder), br: 1, mech: 'sx', interaction: 'display', bgToken: 'divider / grey[200]', notes: 'borderRadius: 1 (8px)', haloBg: hGrey[200], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'ai-search-mfe', file: 'UserTranslationsRenderer.tsx', label: 'Japanese', color: 'var(--ag-header-foreground-color)', mech: 'sx', interaction: 'display', colorToken: 'var(--ag-header-foreground-color)', notes: 'AG Grid variable', rulesGem: 'moondust', rulesStyle: 'outlined' },

  // analytics-mfe
  { mfe: 'analytics-mfe', file: 'ReportCard.tsx (KeyInsightChip)', label: 'Revenue Growth ↑12%', bg: ac.cyanGreen.strong, color: '#FFF', mech: 'sx+Nested', interaction: 'display', bgToken: 'cyanGreen.strong (dark)',  haloBg: hAc.cyanGreen.strong, rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'analytics-mfe', file: 'ReportCard.tsx (KeyInsightChip)', label: 'Revenue Growth ↑12%', bg: ac.cyanGreen.light, color: '#000', mech: 'sx+Nested', interaction: 'display', bgToken: 'cyanGreen.light (light)', haloBg: hAc.cyanGreen.light, haloColor: '#000', rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'analytics-mfe', file: 'ScheduledReportChip.tsx', label: 'Weekly · Mon', bg: chips.published, mech: 'sx+Nested', interaction: 'display', bgToken: 'chips.published', notes: 'paddingRight: 0', haloBg: hChips.published, rulesGem: 'tanzanite', rulesStyle: 'outlined' },
  { mfe: 'analytics-mfe', file: 'ScheduledReportChip.tsx', label: 'No schedule', border: `1px solid ${grey[500]}`, mech: 'sx+Nested', interaction: 'display', colorToken: 'text.secondary', notes: 'no scheduled color', haloBorder: `1px solid ${hGrey[500]}`, rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'analytics-mfe', file: 'WeeklyDaysField.tsx', label: 'Mon', color: grey[800], br: '16px', mech: 'sx+Nested', interaction: 'action', colorToken: 'grey[800]', notes: 'fontSize: 13px, h: 24', haloColor: hGrey[800], rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'analytics-mfe', file: 'EmailAddressField.tsx', label: 'analyst@datasite.com', br: '16px', mech: 'sx+Nested', interaction: 'action', notes: 'h: 24, borderRadius: 16px', rulesGem: 'moondust', rulesStyle: 'solid' },

  // apps-common-mfe
  { mfe: 'apps-common-mfe', file: 'MainContent.tsx (Blueflame AI)', label: 'Blueflame AI', bg: paperAlt, icon: icon(faSparkles), iconColor: '#3598F5', mech: 'sx+Nested', interaction: 'unknown', bgToken: 'background.paperAlt', notes: 'icon: #3598F5 (hardcoded)', haloBg: hPaperAlt, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'apps-common-mfe', file: 'MainContent.tsx (document chips)', label: 'Executive Summary', bg: actionSelected, mech: 'sx', interaction: 'action', bgToken: 'action.selected', notes: 'rotate(-90deg) on active', haloBg: hActionSelected, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'apps-common-mfe', file: 'e-signature · watermark · translate · convert', label: 'E-Signature', bg: actionSelected, mech: 'sx', interaction: 'action', bgToken: 'action.selected', haloBg: hActionSelected, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'apps-common-mfe', file: 'ApplicationChip.tsx', label: 'Diligence', bg: '#FFFFFF', mech: 'sx', interaction: 'unknown', bgToken: 'background.paper', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'apps-common-mfe', file: 'DocumentDispatcher.tsx', label: 'NDA Agreement.pdf', bg: secondarySelected, icon: icon(faFile), mech: 'sx+Nested', interaction: 'action', bgToken: 'secondary.selected', notes: 'pl: 0.5 on label', haloBg: hSecondarySelected, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'apps-common-mfe', file: 'SimilarCompanyConnector.tsx', label: 'TechCorp Inc.', bg: secondarySelected, icon: icon(faFile), mech: 'sx+Nested', interaction: 'unknown', bgToken: 'secondary.selected', haloBg: hSecondarySelected, rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'apps-common-mfe', file: 'UsagePolicyChip.tsx', label: 'Restricted', bg: actionHoverAlt, mech: 'sx', interaction: 'unknown', bgToken: 'action.hoverAlt', haloBg: hActionHoverAlt, rulesGem: 'moondust', rulesStyle: 'outlined' },

  // change-history-mfe
  { mfe: 'change-history-mfe', file: 'change-history.chip.component.tsx', label: 'Permissions Updated', bg: '#E3F2FD', color: '#1565C0', mech: 'sx', interaction: 'display', bgToken: 'dynamic chipColors.color', notes: 'fontWeight: 500', rulesGem: 'tanzanite', rulesStyle: 'outlined' },
  { mfe: 'change-history-mfe', file: 'change-history.chip.component.tsx', label: 'User Removed', bg: '#FFEBEE', color: '#C62828', mech: 'sx', interaction: 'display', bgToken: 'dynamic chipColors.color', rulesGem: 'ruby', rulesStyle: 'outlined' },

  // company-links-mfe
  { mfe: 'company-links-mfe', file: 'CompanyCard.tsx', label: 'Acme Corp', bg: grey[300], mech: 'sx', interaction: 'action', bgToken: 'grey[300]', haloBg: hGrey[300], rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'company-links-mfe', file: 'CompanyCard.tsx', label: 'Linked (disabled)', bg: grey[100], color: grey[400], mech: 'sx', interaction: 'display', bgToken: 'grey[100]', haloBg: hGrey[100], haloColor: hGrey[400], rulesGem: 'disabled', rulesStyle: 'solid' },

  // content-access-mfe
  { mfe: 'content-access-mfe', file: 'PublishStatusChip.tsx', label: 'Published',   bg: chips.published,   mech: 'sx', interaction: 'display', bgToken: 'dynamic statusConfig', notes: 'border: 0', haloBg: hChips.published, rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'content-access-mfe', file: 'PublishStatusChip.tsx', label: 'Unpublished', bg: chips.unpublished, mech: 'sx', interaction: 'display', bgToken: 'dynamic statusConfig', notes: 'border: 0', haloBg: hChips.unpublished, rulesGem: 'moondust', rulesStyle: 'outlined' },

  // content-library-mfe
  { mfe: 'content-library-mfe', file: 'OfferingTypeChip.tsx', label: 'Acquire',   bg: offeringType.acquire,   color: '#FFF', mech: 'sx+style', interaction: 'display', bgToken: 'getOfferingTypeTextColor()', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'content-library-mfe', file: 'OfferingTypeChip.tsx', label: 'Archive',   bg: offeringType.archive,   color: '#FFF', mech: 'sx+style', interaction: 'display', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'content-library-mfe', file: 'OfferingTypeChip.tsx', label: 'Diligence', bg: offeringType.diligence, color: '#FFF', mech: 'sx+style', interaction: 'display', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'content-library-mfe', file: 'OfferingTypeChip.tsx', label: 'Outreach',  bg: offeringType.outreach,  color: '#FFF', mech: 'sx+style', interaction: 'display', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'content-library-mfe', file: 'OfferingTypeChip.tsx', label: 'Pipeline',  bg: offeringType.pipeline,  color: '#FFF', mech: 'sx+style', interaction: 'display', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'content-library-mfe', file: 'OfferingTypeChip.tsx', label: 'Prepare',   bg: offeringType.prepare,   color: '#000', mech: 'sx+style', interaction: 'display', rulesGem: 'brand', rulesStyle: 'outlined' },

  // context-overview-mfe
  { mfe: 'context-overview-mfe', file: 'FlagChip.tsx', label: 'Flagged', bg: alpha(ac.orange.light, 0.14), color: ac.orange.strong, icon: icon(faTriangleExclamation), mech: 'sx', interaction: 'action', bgToken: 'orange.light·14%', colorToken: 'orange.strong', notes: ':hover → orange.strong·14%', haloBg: alpha(hAc.orange.light, 0.14), haloColor: hAc.orange.strong, rulesGem: 'amber', rulesStyle: 'solid' },
  { mfe: 'context-overview-mfe', file: 'ProjectStatusChip.tsx', label: 'Active', bg: '#4CAF50', color: '#FFF', mech: 'style', interaction: 'display', bgToken: 'dynamic chip.color', notes: 'React style prop', rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'context-overview-mfe', file: 'UsersOnlineGrid.tsx', label: 'Online',  bg: '#4CAF50', color: '#000', mech: 'sx', interaction: 'display', bgToken: 'dynamic by status', colorToken: 'common.black', rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'context-overview-mfe', file: 'UsersOnlineGrid.tsx', label: 'Away',    bg: '#FF9800', color: '#000', mech: 'sx', interaction: 'display', rulesGem: 'amber', rulesStyle: 'outlined' },
  { mfe: 'context-overview-mfe', file: 'UsersOnlineGrid.tsx', label: 'Offline', bg: grey[300],  color: '#000', mech: 'sx', interaction: 'display', haloBg: hGrey[300], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'context-overview-mfe', file: 'ManageOverviewWidgetListItem.tsx', label: 'New', mech: 'sx', interaction: 'display', notes: 'ml: auto only', rulesGem: 'tanzanite', rulesStyle: 'outlined' },

  // cross-project-copy-mfe
  { mfe: 'cross-project-copy-mfe', file: 'ProductChipRenderer.tsx', label: 'Acquire',   bg: offeringType.acquire,   color: '#FFF', mech: 'sx', interaction: 'display', bgToken: 'ProductColorMap #FF9800', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'cross-project-copy-mfe', file: 'ProductChipRenderer.tsx', label: 'Archive',   bg: offeringType.archive,   color: '#FFF', mech: 'sx', interaction: 'display', bgToken: '#F44336', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'cross-project-copy-mfe', file: 'ProductChipRenderer.tsx', label: 'Diligence', bg: offeringType.diligence, color: '#FFF', mech: 'sx', interaction: 'display', bgToken: '#304FFE', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'cross-project-copy-mfe', file: 'ProductChipRenderer.tsx', label: 'Outreach',  bg: offeringType.outreach,  color: '#FFF', mech: 'sx', interaction: 'display', bgToken: '#4CAF50', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'cross-project-copy-mfe', file: 'ProductChipRenderer.tsx', label: 'Pipeline',  bg: offeringType.pipeline,  color: '#FFF', mech: 'sx', interaction: 'display', bgToken: '#673AB7', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'cross-project-copy-mfe', file: 'ProductChipRenderer.tsx', label: 'Prepare',   bg: offeringType.prepare,   color: '#000', mech: 'sx', interaction: 'display', bgToken: '#FFE010', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'cross-project-copy-mfe', file: 'ProductChipRenderer.tsx', label: 'Toolshed',  bg: offeringType.toolshed,  color: '#FFF', mech: 'sx', interaction: 'display', bgToken: '#09817d', rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'cross-project-copy-mfe', file: 'CpcProjectSelect.tsx',    label: 'CPC',       bg: offeringType.cpc,       color: '#FFF', mech: 'sx', interaction: 'action',  bgToken: '#6881fc', rulesGem: 'moondust', rulesStyle: 'outlined' },

  // dashboard-mfe
  { mfe: 'dashboard-mfe', file: 'PermissionsAvatars.tsx', label: 'JD', bg: blue[500], color: '#FFF', mech: 'sx', interaction: 'display', notes: 'h + fontSize dynamic', haloBg: hPrimary, rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'dashboard-mfe', file: 'GanttItem.tsx', label: 'Due Diligence', bg: alpha(blue[500], 0.2), color: blue[700], mech: 'sx', interaction: 'display', bgToken: 'dynamic segment.backgroundColor', notes: 'whiteSpace: nowrap', haloBg: alpha(hPrimary, 0.2), haloColor: hGrey[700], rulesGem: 'tanzanite', rulesStyle: 'outlined' },

  // doc-processing-app
  { mfe: 'doc-processing-app', file: 'autoProcessing.columns.tsx (TimeBadge)', label: 'Overdue',  bg: '#f8d7da', color: '#721c24', br: '2px', mech: 'sx', interaction: 'display', bgToken: '#f8d7da (Bootstrap)', notes: 'borderRadius: 2px', rulesGem: 'amber', rulesStyle: 'outlined' },
  { mfe: 'doc-processing-app', file: 'autoProcessing.columns.tsx (TimeBadge)', label: 'Due Soon', bg: '#fff3cd', color: '#856404', br: '2px', mech: 'sx', interaction: 'display', bgToken: '#fff3cd (Bootstrap)', rulesGem: 'citrine', rulesStyle: 'outlined' },
  { mfe: 'doc-processing-app', file: 'autoProcessing.columns.tsx (TimeBadge)', label: 'On Track', bg: '#d4edda', color: '#155724', br: '2px', mech: 'sx', interaction: 'display', bgToken: '#d4edda (Bootstrap)', rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'doc-processing-app', file: 'autoProcessing.columns.tsx (TimeBadge)', label: 'N/A',      bg: '#e2e3e5', color: '#383d41', br: '2px', mech: 'sx', interaction: 'display', bgToken: '#e2e3e5 (Bootstrap)', rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'doc-processing-app', file: 'manualProcessing.columns.tsx (ReasonBadge)', label: 'CORRUPT_FILE', bg: 'transparent', color: '#d9534f', br: '2px', mech: 'sx', interaction: 'display', notes: 'fontFamily: monospace', rulesGem: 'ruby', rulesStyle: 'outlined' },
  { mfe: 'doc-processing-app', file: 'manualProcessing.columns.tsx (CurrentlyWorking)', label: 'Unassigned', bg: '#ffc107', color: '#000', br: '2px', mech: 'sx', interaction: 'unknown', bgToken: '#ffc107 (Bootstrap)', rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'doc-processing-app', file: 'manualProcessing.columns.tsx (CurrentlyWorking)', label: 'M. Rivera',  bg: '#b8d4e6', color: '#000', br: '2px', mech: 'sx', interaction: 'unknown', bgToken: '#b8d4e6', rulesGem: 'tanzanite', rulesStyle: 'outlined' },

  // documents-mfe
  { mfe: 'documents-mfe', file: 'DocumentCategoriesRenderer.tsx', label: 'Financials',    bg: '#CAD3FE', mech: 'sx', interaction: 'display', bgToken: '#CAD3FE (first chip)', rulesGem: 'tanzanite', rulesStyle: 'outlined' },
  { mfe: 'documents-mfe', file: 'DocumentCategoriesRenderer.tsx', label: 'Legal',         bg: '#E9EAFF', mech: 'sx', interaction: 'display', bgToken: '#E9EAFF (rest)', rulesGem: 'tanzanite', rulesStyle: 'outlined' },
  { mfe: 'documents-mfe', file: 'DocumentCategoriesRenderer.tsx', label: '+2',            bg: grey[200], mech: 'sx', interaction: 'display', bgToken: 'grey[200] (light)', haloBg: hGrey[200], rulesGem: 'tanzanite', rulesStyle: 'outlined' },
  { mfe: 'documents-mfe', file: 'DocumentCategoriesRenderer.tsx', label: 'Uncategorized', bg: alpha(grey[600], 0.1), mech: 'sx', interaction: 'display', bgToken: 'lighten(secondary.main, 0.9)', haloBg: alpha(hGrey[600], 0.1), rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'documents-mfe', file: 'TagsEditor.tsx + TagsRenderer.tsx', label: 'Priority',     bg: '#E91E63', color: '#FFF', mech: 'sx', interaction: 'action', bgToken: 'dynamic tag.color', notes: 'auto-contrast text', rulesGem: 'amber', rulesStyle: 'solid' },
  { mfe: 'documents-mfe', file: 'TagsEditor.tsx + TagsRenderer.tsx', label: 'NDA Required', bg: '#7B1FA2', color: '#FFF', mech: 'sx', interaction: 'action', rulesGem: 'citrine', rulesStyle: 'solid' },
  { mfe: 'documents-mfe', file: 'SubCategoryChip.tsx', label: 'Financial Statements', bg: grey[200], color: grey[700], mech: 'sx', interaction: 'unknown', bgToken: 'grey[200] (light) / grey[600] (dark)', haloBg: hGrey[200], haloColor: hGrey[700], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'documents-mfe', file: 'UserTranslationsRenderer.tsx', label: 'Japanese', bg: alpha(grey[600], 0.2), mech: 'sx+Nested', interaction: 'display', bgToken: 'lighten(secondary.main, 0.8)', notes: 'label: display flex', haloBg: alpha(hGrey[600], 0.2), rulesGem: 'moondust', rulesStyle: 'outlined' },

  // expert-network-mfe
  { mfe: 'expert-network-mfe', file: 'LeagueTableRanking.tsx', label: '#1 Goldman Sachs', mech: 'sx', interaction: 'action', notes: ':hover → grey[400]', rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'expert-network-mfe', file: 'PeopleListBE.tsx', label: 'Managing Director', color: grey[500], mech: 'sx', interaction: 'display', colorToken: 'text.secondary', notes: 'fontSize: 13, fontWeight: 400', haloColor: hGrey[500], rulesGem: 'moondust', rulesStyle: 'outlined' },

  // folder-recommendations-mfe
  { mfe: 'folder-recommendations-mfe', file: 'AttachmentChipButton.tsx', label: 'NDA_Final_v3.pdf', bg: paperAlt, border: `1px solid ${grey[200]}`, icon: icon(faFile), br: 1, mech: 'sx+Nested', interaction: 'action', bgToken: 'background.paperAlt', notes: 'maxWidth: 150, h: 30', haloBg: hPaperAlt, haloBorder: `1px solid ${hGrey[200]}`, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'folder-recommendations-mfe', file: 'FolderTreeEditor.tsx', label: 'AI Suggested', bg: grey[600], color: '#FFF', mech: 'sx', interaction: 'display', bgToken: 'secondary.main', notes: 'position: absolute', haloBg: hGrey[600], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'folder-recommendations-mfe', file: 'EditableField.tsx', label: 'Remove 01_Legal', border: `1px solid ${error}`, color: error, mech: 'sx', interaction: 'display', colorToken: 'error.main', notes: 'when isRemoved', haloBorder: `1px solid ${hError}`, haloColor: hError, rulesGem: 'ruby', rulesStyle: 'outlined' },

  // global-landing-mfe
  { mfe: 'global-landing-mfe', file: 'ProjectWrapper.tsx', label: 'NEW', bg: blue[500], color: '#FFF', br: '4px', mech: 'sx+Nested', interaction: 'display', bgToken: 'primary.main', notes: 'uppercase, fontSize: 12, position: absolute', haloBg: hPrimary, rulesGem: 'tanzanite', rulesStyle: 'outlined' },

  // grata-company-search-mfe
  { mfe: 'grata-company-search-mfe', file: 'CompanyChip.tsx', label: '+ Add',  bg: '#FFFFFF', border: `1px solid ${grey[300]}`, mech: 'sx', interaction: 'action', bgToken: 'background.paper', notes: 'not yet added', haloBorder: `1px solid ${hGrey[300]}`, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'grata-company-search-mfe', file: 'CompanyChip.tsx', label: '✓ Added', bg: blue[500], color: '#FFF', mech: 'sx', interaction: 'action', bgToken: 'primary.main', notes: 'already added', haloBg: hPrimary, rulesGem: 'jade', rulesStyle: 'solid' },
  { mfe: 'grata-company-search-mfe', file: 'Conferences.tsx', label: 'DealMaker Summit 2024', bg: grey[100], mech: 'sx', interaction: 'display', bgToken: 'altBackground.main', haloBg: hGrey[100], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'grata-company-search-mfe', file: 'ClassificationField.tsx + TermsField.tsx', label: 'Technology', bg: grey[100], mech: 'sx', interaction: 'unknown', bgToken: 'icon.background', haloBg: hGrey[100], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'grata-company-search-mfe', file: 'IndustryTree.tsx', label: 'Software (selected)', bg: blue[500], color: '#FFF', mech: 'sx', interaction: 'action', bgToken: 'dynamic dark/light by selected', haloBg: hPrimary, rulesGem: 'tanzanite', rulesStyle: 'solid' },
  { mfe: 'grata-company-search-mfe', file: 'CurrentSimilarSearchActions.tsx', label: 'View Similar', bg: 'transparent', border: `1px solid ${blue[500]}`, color: blue[500], mech: 'sx', interaction: 'action', colorToken: 'primary.main', notes: 'outlined style', haloBorder: `1px solid ${hPrimary}`, haloColor: hPrimary, rulesGem: 'moondust', rulesStyle: 'solid' },

  // inbox-mfe
  { mfe: 'inbox-mfe', file: 'InputEmail.tsx', label: 'buyer@firm.com', bg: 'rgba(0,0,0,0.08)', mech: 'sx', interaction: 'action', bgToken: 'rgba(0,0,0,0.08) (hardcoded)', rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'inbox-mfe', file: 'MessageChunkHeader.tsx', label: 'Reply All', bg: grey[100], icon: icon(faUser), iconColor: grey[600], mech: 'sx+Nested', interaction: 'action', bgToken: 'dynamic dark/light', notes: 'icon: order 1 (trailing)', haloBg: hGrey[100], rulesGem: 'moondust', rulesStyle: 'solid' },

  // internal-tools-app
  { mfe: 'internal-tools-app', file: 'AcronymColumnRenderer.tsx', label: 'NDA', bg: alpha(blue[500], 0.2), mech: 'sx', interaction: 'display', bgToken: 'lighten(primary.main, 0.8)', haloBg: alpha(hPrimary, 0.2), rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'internal-tools-app', file: 'StatusColumnRenderer.tsx', label: 'Active',     bg: grey[100], color: '#4CAF50', mech: 'sx', interaction: 'display', bgToken: 'grey[100]', notes: 'color: getStatusColor()', haloBg: hGrey[100], rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'internal-tools-app', file: 'StatusColumnRenderer.tsx', label: 'Deprecated', bg: grey[100], color: error,    mech: 'sx', interaction: 'display', haloBg: hGrey[100], haloColor: hError, rulesGem: 'ruby', rulesStyle: 'outlined' },
  { mfe: 'internal-tools-app', file: 'TagsColumnRenderer.tsx', label: 'Legal',         bg: '#7B1FA2', color: '#FFF',  mech: 'sx', interaction: 'display', bgToken: 'getTagColor()', notes: 'auto-contrast text', rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'internal-tools-app', file: 'SettingsColumnRenderer.tsx', label: '#design-system', bg: grey[50], mech: 'sx', interaction: 'display', bgToken: 'grey[50]', haloBg: hGrey[50], rulesGem: 'moondust', rulesStyle: 'outlined' },

  // mcp-chat-mfe
  { mfe: 'mcp-chat-mfe', file: 'ChatFileChip.tsx', label: 'Q3_Financials.pdf', bg: 'transparent', border: `1px solid ${grey[300]}`, icon: icon(faFile), mech: 'sx+Nested', interaction: 'action', notes: 'fontWeight: 700 on label', haloBorder: `1px solid ${hGrey[300]}`, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'mcp-chat-mfe', file: 'ChatFileChip.tsx', label: 'contract_error.pdf', bg: 'transparent', border: `1px solid ${error}`, color: error, icon: icon(faFile), iconColor: error, mech: 'sx+Nested', interaction: 'action', notes: 'error state', haloBorder: `1px solid ${hError}`, haloColor: hError, rulesGem: 'ruby', rulesStyle: 'solid' },
  { mfe: 'mcp-chat-mfe', file: 'SelectedMetadataChips.tsx', label: 'Deal Room A', bg: paperAlt, br: '8px', mech: 'sx+Nested', interaction: 'action', bgToken: 'background.defaultAlt', notes: 'h: 28, border: none', haloBg: hPaperAlt, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'mcp-chat-mfe', file: 'SelectedMetadataChips.tsx', label: '+2 more', br: '8px', mech: 'sx+Nested', interaction: 'action', notes: 'cursor: pointer, flexShrink: 0', rulesGem: 'moondust', rulesStyle: 'solid' },

  // project-onboarding-mfe
  { mfe: 'project-onboarding-mfe', file: 'OfferingTypechip.tsx', label: 'Acquire',   bg: offeringType.acquire,   color: '#FFF', mech: 'sx+style', interaction: 'action', bgToken: '#FF9800 (hardcoded)', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'project-onboarding-mfe', file: 'OfferingTypechip.tsx', label: 'Diligence', bg: offeringType.diligence, color: '#FFF', mech: 'sx+style', interaction: 'action', bgToken: '#304FFE (hardcoded)', rulesGem: 'brand', rulesStyle: 'outlined' },
  { mfe: 'project-onboarding-mfe', file: 'OfferingTypechip.tsx', label: 'Other',     bg: offeringType.other,     color: '#FFF', mech: 'sx+style', interaction: 'action', bgToken: '#757575 (hardcoded)', rulesGem: 'brand', rulesStyle: 'outlined' },

  // qanda-mfe
  { mfe: 'qanda-mfe', file: 'StatusChip.tsx', label: 'In Progress', bg: info,     color: '#FFF', mech: 'sx', interaction: 'display', bgToken: 'dynamic by status', notes: 'in_progress', haloBg: hInfo, rulesGem: 'tanzanite', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'StatusChip.tsx', label: 'Answered',    bg: success,  color: '#FFF', mech: 'sx', interaction: 'display', notes: 'answered', haloBg: hSuccess, rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'StatusChip.tsx', label: 'Unanswered',  bg: grey[500],color: '#FFF', mech: 'sx', interaction: 'display', bgToken: 'grey[500] (approx)', notes: 'unanswered', haloBg: hGrey[500], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'StatusChip.tsx', label: 'Deleted',     bg: error,    color: '#FFF', mech: 'sx', interaction: 'display', notes: 'deleted', haloBg: hError, rulesGem: 'ruby', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'PriorityChip.tsx', label: 'High Priority', bg: alpha(error, 0.15), border: `1px solid ${error}`, color: error, icon: icon(faTriangleExclamation), mech: 'sx', interaction: 'display', bgToken: 'error.main·15%', notes: 'minWidth: 83', haloBg: alpha(hError, 0.15), haloBorder: `1px solid ${hError}`, haloColor: hError, rulesGem: 'amber', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'AssigneesChip.tsx + CategoryChip.tsx + WorkflowChip.tsx', label: 'Legal Review', bg: grey[200], color: grey[600], mech: 'sx', interaction: 'unknown', bgToken: 'grey[200]', haloBg: hGrey[200], haloColor: hGrey[600], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'ClosedChip.tsx', label: 'Closed', bg: grey[200], color: grey[600], icon: icon(faXmark), mech: 'sx+Nested', interaction: 'display', bgToken: 'grey.200', notes: 'icon: inherit color', haloBg: hGrey[200], haloColor: hGrey[600], rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'LaunchStatusChip.tsx', label: 'Not Launched', bg: grey[300], color: grey[600], mech: 'sx', interaction: 'display', bgToken: 'grey[300]', notes: ':hover → grey[300] (no change)', haloBg: hGrey[300], haloColor: hGrey[600], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'WorkflowCategoryChip.tsx', label: 'Legal', bg: grey[500], color: '#FFF', mech: 'sx', interaction: 'display', bgToken: 'grey[500]', notes: 'fontWeight: bold, maxWidth: 210', haloBg: hGrey[500], rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'statusColumnCellRenderer.tsx', label: 'Active',      bg: alpha(success, 0.15), color: success,  mech: 'sx', interaction: 'display', bgToken: 'dynamic by status', notes: 'ACTIVE',   haloBg: alpha(hSuccess, 0.15), haloColor: hSuccess, rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'statusColumnCellRenderer.tsx', label: 'Deactivated', bg: alpha(error, 0.15),   color: error,    mech: 'sx', interaction: 'display', notes: 'DEACTIVE',  haloBg: alpha(hError, 0.15),   haloColor: hError, rulesGem: 'ruby', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'statusColumnCellRenderer.tsx', label: 'Expired',     bg: alpha(warning, 0.15), color: warning,  mech: 'sx', interaction: 'display', notes: 'EXPIRED',   haloBg: alpha(hWarning, 0.15), haloColor: hWarning, rulesGem: 'amber', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'statusColumnCellRenderer.tsx', label: 'Invited',     bg: alpha(info, 0.15),    color: info,     mech: 'sx', interaction: 'display', notes: 'INVITED',   haloBg: alpha(hInfo, 0.15),    haloColor: hInfo, rulesGem: 'tanzanite', rulesStyle: 'outlined' },
  { mfe: 'qanda-mfe', file: 'SingleSelectRenderer.tsx', label: 'Option A', bg: ac.cyanBlue.light,  color: '#000', mech: 'sx', interaction: 'display', bgToken: 'getOptionColor index 0', haloBg: hAc.cyanBlue.light, rulesGem: 'cycled', rulesStyle: 'solid' },
  { mfe: 'qanda-mfe', file: 'SingleSelectRenderer.tsx', label: 'Option B', bg: ac.fernGreen.light, color: '#000', mech: 'sx', interaction: 'display', bgToken: 'index 1',               haloBg: hAc.fernGreen.light, rulesGem: 'cycled', rulesStyle: 'solid' },
  { mfe: 'qanda-mfe', file: 'SingleSelectRenderer.tsx', label: 'Option C', bg: ac.orange.light,    color: '#000', mech: 'sx', interaction: 'display', bgToken: 'index 2',               haloBg: hAc.orange.light, rulesGem: 'cycled', rulesStyle: 'solid' },

  // redaction-app
  { mfe: 'redaction-app', file: 'ReasonChip.tsx', label: 'Attorney-Client', border: `1px solid ${grey[500]}`, bg: '#FFFFFF', mech: 'styled()', interaction: 'action', bgToken: 'background.default', notes: 'default state', haloBorder: `1px solid ${hGrey[500]}`, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'redaction-app', file: 'ReasonChip.tsx', label: 'Work Product (active)', bg: alpha('#E91E63', 0.25), border: '1px solid #E91E63', mech: 'styled()', interaction: 'action', bgToken: 'hexToRgb(reason.color, 0.25)', notes: 'active state', rulesGem: 'ruby', rulesStyle: 'solid' },
  { mfe: 'redaction-app', file: 'DocNav.tsx + SidebarHeader.tsx', label: 'Page 12 / 48', bg: grey[400], color: grey[700], mech: 'styled()', interaction: 'display', bgToken: 'grey[400]', notes: 'fontSize: 16 (DocNav)', haloBg: hGrey[400], haloColor: hGrey[700], rulesGem: 'moondust', rulesStyle: 'outlined' },

  // redaction-grid-mfe
  { mfe: 'redaction-grid-mfe', file: 'TrialChip.tsx', label: 'Trial', bg: blue[500], color: '#FFF', mech: 'sx', interaction: 'display', bgToken: 'primary.main (trial)', notes: 'dynamic by type + dark mode', haloBg: hPrimary, rulesGem: 'tanzanite', rulesStyle: 'outlined' },
  { mfe: 'redaction-grid-mfe', file: 'TrialChip.tsx', label: 'Trial', bg: grey[200], color: grey[700], mech: 'sx', interaction: 'display', bgToken: 'grey[200] (non-primary)', haloBg: hGrey[200], haloColor: hGrey[700], rulesGem: 'moondust', rulesStyle: 'outlined' },

  // spo-react-app
  { mfe: 'spo-react-app', file: 'OfferingTypeField.tsx', label: 'Transaction', bg: '#FFFFFF', border: '1px solid #000', color: '#000', mech: 'sx', interaction: 'display', bgToken: 'white (transaction plan)', notes: 'border: black/white by theme', rulesGem: 'moondust', rulesStyle: 'outlined' },
  { mfe: 'spo-react-app', file: 'OfferingTypeField.tsx', label: 'Subscription', bg: '#464545', color: '#FFF', mech: 'sx', interaction: 'display', bgToken: '#464545 (other plans)', rulesGem: 'moondust', rulesStyle: 'outlined' },

  // trackers-mfe
  { mfe: 'trackers-mfe', file: 'DragDroppableChip.tsx', label: 'Revenue', icon: icon(faGripVertical), mech: 'sx+style', interaction: 'action', notes: 'icon: 14px, dnd transform/transition', rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'trackers-mfe', file: 'DragDroppableChip.tsx', label: 'EBITDA (error)', border: `1px solid ${error}`, color: error, icon: icon(faTriangleExclamation), mech: 'sx+style', interaction: 'action', notes: 'error state', haloBorder: `1px solid ${hError}`, haloColor: hError, rulesGem: 'ruby', rulesStyle: 'solid' },
  { mfe: 'trackers-mfe', file: 'TrackerChip.tsx', label: 'Q3 Revenue', bg: actionSelected, icon: icon(faTag), iconColor: error, mech: 'sx+Nested', interaction: 'action', bgToken: 'action.selected', notes: 'icon: error.main (display:none)', haloBg: hActionSelected, haloColor: hError, rulesGem: 'moondust', rulesStyle: 'solid' },
  { mfe: 'trackers-mfe', file: 'TrackerChip.tsx', label: 'Custom Color', bg: '#C8E3AB', color: '#000', mech: 'sx+Nested', interaction: 'action', bgToken: 'dynamic prop or action.selected', haloBg: hChips.published, rulesGem: 'passthrough', rulesStyle: 'solid' },

  // uploader-mfe
  { mfe: 'uploader-mfe', file: 'NetworkStatusIndicator.tsx', label: 'Online',  mech: 'sx', interaction: 'display', colorToken: 'text.primary', notes: 'MUI color prop + color: text.primary override', rulesGem: 'jade', rulesStyle: 'outlined' },
  { mfe: 'uploader-mfe', file: 'NetworkStatusIndicator.tsx', label: 'Warning', color: warning, mech: 'sx', interaction: 'display', colorToken: 'text.primary', notes: 'color: warning, overridden to text.primary', haloColor: hWarning, rulesGem: 'amber', rulesStyle: 'outlined' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function autoText(hex: string): string | undefined {
  if (!hex || !hex.startsWith('#')) return undefined; // rgba/transparent → let MUI default apply
  const c = hex.slice(1);
  if (c.length < 6) return undefined;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (r * 0.299 + g * 0.587 + b * 0.114) > 150 ? '#000' : '#FFF';
}

function Swatch({ hex }: { hex?: string }) {
  if (!hex) return null;
  const bg = hex === 'transparent' ? 'repeating-linear-gradient(45deg,#ccc 0,#ccc 3px,#fff 0,#fff 6px)' : undefined;
  return (
    <Box sx={{
      width: 12, height: 12, borderRadius: '50%', flexShrink: 0,
      bgcolor: bg ? undefined : hex,
      background: bg,
      border: '1px solid rgba(0,0,0,0.15)',
      display: 'inline-block',
    }} />
  );
}

function ColorCell({ hex, token }: { hex?: string; token?: string }) {
  if (!hex && !token) return <Typography sx={{ color: 'text.disabled', fontSize: '0.7rem' }}>—</Typography>;
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
      <Box sx={{ mt: '3px' }}><Swatch hex={hex} /></Box>
      <Box>
        {token && (
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.63rem', color: 'text.secondary', lineHeight: 1.4, display: 'block' }}>
            {token}
          </Typography>
        )}
        {hex && hex !== 'transparent' && (
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.58rem', color: 'text.disabled', lineHeight: 1.3 }}>
            {hex}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

const MECH_COLOR: Record<Mech, string> = {
  'sx':        '#E3F2FD',
  'sx+Nested': '#EDE7F6',
  'sx+style':  '#E8F5E9',
  'styled()':  '#FFF8E1',
  'style':     '#FBE9E7',
};

const INTERACTION_COLOR: Record<Interaction, { bg: string; color: string }> = {
  action:  { bg: '#E8F5E9', color: '#1B5E20' },
  display: { bg: grey[100],  color: grey[600]  },
  unknown: { bg: '#FFF8E1', color: '#795548' },
};
const INTERACTION_LABEL: Record<Interaction, string> = {
  action: 'action', display: 'display', unknown: '?',
};

function InteractionBadge({ interaction }: { interaction: Interaction }) {
  const { bg, color } = INTERACTION_COLOR[interaction];
  return (
    <Box sx={{
      display: 'inline-block',
      px: 0.75, py: 0.25,
      bgcolor: bg,
      borderRadius: '3px',
      fontFamily: 'monospace',
      fontSize: '0.6rem',
      color,
      whiteSpace: 'nowrap',
    }}>
      {INTERACTION_LABEL[interaction]}
    </Box>
  );
}

function MechBadge({ mech }: { mech: Mech }) {
  return (
    <Box sx={{
      display: 'inline-block',
      px: 0.75, py: 0.25,
      bgcolor: MECH_COLOR[mech],
      borderRadius: '3px',
      fontFamily: 'monospace',
      fontSize: '0.6rem',
      color: grey[700],
      whiteSpace: 'nowrap',
    }}>
      {mech}
    </Box>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

const COL_WIDTHS = { file: 178, chip: 138, bg: 148, text: 118, haloTheme: 138, interaction: 65, haloRules: 138, mech: 70, notes: 138 };

export default function ChipAuditCurrentColors() {
  // compute group starts
  const enriched = rows.map((row, i) => ({
    ...row,
    isGroupStart: i === 0 || rows[i - 1].mfe !== row.mfe,
    isGroupEnd: i === rows.length - 1 || rows[i + 1].mfe !== row.mfe,
  }));

  return (
    <Box sx={{ bgcolor: '#FFFFFF', minHeight: '100%', pb: 8 }}>
      {/* ── Page header ── */}
      <Box sx={{ bgcolor: grey[50], borderBottom: `1px solid ${grey[200]}`, px: 4, py: 2.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: grey[700], mb: 0.5 }}>
          Chip Style Audit — Current Colors
        </Typography>
        <Typography variant="body2" sx={{ color: grey[500], mb: 1.5 }}>
          All custom-styled MUI <code style={{ background: grey[100], padding: '1px 5px', borderRadius: 3, fontSize: '0.8em' }}>{'<Chip>'}</code> instances across 35 repos, rendered with <strong>DS 2025</strong> theme colors.
          &nbsp;837 repos scanned · 35 use MUI Chip · 118 instances with custom styles · {rows.length} chip variants shown.
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {Object.entries(MECH_COLOR).map(([m, c]) => (
            <Box key={m} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{ width: 10, height: 10, bgcolor: c, borderRadius: '2px', border: `1px solid ${grey[300]}` }} />
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.65rem', color: grey[600] }}>{m}</Typography>
            </Box>
          ))}
          <Typography sx={{ fontSize: '0.65rem', color: grey[400], ml: 1 }}>mechanism legend</Typography>
        </Box>
      </Box>

      {/* ── Table ── */}
      <TableContainer sx={{ px: 2, pt: 2 }}>
        <Table size="small" sx={{ borderCollapse: 'separate', borderSpacing: 0, tableLayout: 'fixed', width: '100%' }}>

          {/* Sticky header */}
          <TableHead>
            <TableRow sx={{ bgcolor: grey[700] }}>
              {[
                { label: 'Source File', w: COL_WIDTHS.file },
                { label: 'Chip (DS 2025)', w: COL_WIDTHS.chip },
                { label: 'Background', w: COL_WIDTHS.bg },
                { label: 'Text Color', w: COL_WIDTHS.text },
                { label: 'Mechanism', w: COL_WIDTHS.mech },
                { label: 'Notes', w: COL_WIDTHS.notes },
                { label: 'Chip (Halo Theme)', w: COL_WIDTHS.haloTheme },
                { label: 'Interaction', w: COL_WIDTHS.interaction },
                { label: 'Chip (Halo Rules)', w: COL_WIDTHS.haloRules },
              ].map(({ label, w }) => (
                <TableCell key={label} sx={{
                  width: w, color: '#FFF', fontWeight: 600, fontSize: '0.7rem',
                  letterSpacing: '0.05em', textTransform: 'uppercase',
                  borderBottom: 'none', py: 1, px: 1.5,
                  position: 'sticky', top: 0, zIndex: 1, bgcolor: grey[700],
                }}>
                  {label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {enriched.map((row, i) => {
              const resolved = row.color ?? (row.bg ? autoText(row.bg) : undefined);
              return (
                <React.Fragment key={i}>
                  {/* MFE group header row */}
                  {row.isGroupStart && (
                    <TableRow sx={{ bgcolor: grey[100] }}>
                      <TableCell
                        colSpan={9}
                        sx={{
                          px: 1.5, py: 0.6,
                          borderTop: i > 0 ? `2px solid ${grey[200]}` : 'none',
                          borderBottom: `1px solid ${grey[200]}`,
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <Box sx={{ width: 3, height: 14, bgcolor: grey[400], borderRadius: 1, flexShrink: 0 }} />
                          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', fontWeight: 700, color: grey[700] }}>
                            {row.mfe}
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}

                  {/* Data row */}
                  <TableRow
                    sx={{
                      bgcolor: '#FFFFFF',
                      '&:hover': { bgcolor: alpha(blue[500], 0.04) },
                    }}
                  >
                  {/* File */}
                  <TableCell sx={{ px: 1.5, py: 0.75, verticalAlign: 'middle', borderBottom: `1px solid ${grey[100]}` }}>
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.6rem', color: grey[500], lineHeight: 1.4, wordBreak: 'break-all' }}>
                      {row.file}
                    </Typography>
                  </TableCell>

                  {/* Chip (DS 2025) */}
                  <TableCell sx={{ px: 1.5, py: 0.75, verticalAlign: 'middle', borderBottom: `1px solid ${grey[100]}` }}>
                    <Chip
                      size="small"
                      label={row.label}
                      icon={row.icon ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', fontSize: 11 }}>
                          {row.icon}
                        </Box>
                      ) : undefined}
                      sx={{
                        maxWidth: '100%',
                        ...(row.bg  && { backgroundColor: row.bg }),
                        ...(resolved && { color: resolved }),
                        ...(row.border && { border: row.border, backgroundColor: row.bg ?? 'transparent' }),
                        ...(row.br !== undefined && { borderRadius: row.br }),
                        ...(row.interaction !== 'action' && { pointerEvents: 'none' }),
                        '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                        '& .MuiChip-icon': { color: 'inherit' },
                      }}
                    />
                  </TableCell>

                  {/* Background */}
                  <TableCell sx={{ px: 1.5, py: 0.75, verticalAlign: 'middle', borderBottom: `1px solid ${grey[100]}` }}>
                    <ColorCell hex={row.bg} token={row.bgToken} />
                  </TableCell>

                  {/* Text Color */}
                  <TableCell sx={{ px: 1.5, py: 0.75, verticalAlign: 'middle', borderBottom: `1px solid ${grey[100]}` }}>
                    <ColorCell hex={row.color} token={row.colorToken} />
                  </TableCell>

                  {/* Mechanism */}
                  <TableCell sx={{ px: 1.5, py: 0.75, verticalAlign: 'middle', borderBottom: `1px solid ${grey[100]}` }}>
                    <MechBadge mech={row.mech} />
                  </TableCell>

                  {/* Notes */}
                  <TableCell sx={{ px: 1.5, py: 0.75, verticalAlign: 'middle', borderBottom: `1px solid ${grey[100]}` }}>
                    {row.notes && (
                      <Typography sx={{ fontSize: '0.62rem', color: grey[500], lineHeight: 1.4 }}>
                        {row.notes}
                      </Typography>
                    )}
                  </TableCell>

                  {/* Chip (Halo Theme) */}
                  {(() => {
                    const hBg     = row.haloBg     ?? row.bg;
                    const hColor  = row.haloColor  ?? row.color;
                    const hBorder = row.haloBorder ?? row.border;
                    const hResolved = hColor ?? (hBg ? autoText(hBg) : undefined);
                    return (
                      <TableCell sx={{ px: 1.5, py: 0.75, verticalAlign: 'middle', borderBottom: `1px solid ${grey[100]}` }}>
                        <Chip
                          size="small"
                          label={row.label}
                          icon={row.icon ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', fontSize: 11 }}>
                              {row.icon}
                            </Box>
                          ) : undefined}
                          sx={{
                            maxWidth: '100%',
                            ...(hBg     && { backgroundColor: hBg }),
                            ...(hResolved && { color: hResolved }),
                            ...(hBorder && { border: hBorder, backgroundColor: hBg ?? 'transparent' }),
                            ...(row.br !== undefined && { borderRadius: row.br }),
                            ...(row.interaction !== 'action' && { pointerEvents: 'none' }),
                            '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                            '& .MuiChip-icon': { color: 'inherit' },
                          }}
                        />
                      </TableCell>
                    );
                  })()}

                  {/* Interaction */}
                  <TableCell sx={{ px: 1.5, py: 0.75, verticalAlign: 'middle', borderBottom: `1px solid ${grey[100]}` }}>
                    <InteractionBadge interaction={row.interaction} />
                  </TableCell>

                  {/* Chip (Halo Rules) */}
                  {(() => {
                    const { rulesGem, rulesStyle } = row;
                    let rBg: string | undefined;
                    let rColor: string | undefined;
                    let rBorder: string | undefined;

                    if (rulesGem === 'passthrough' || rulesGem === 'cycled') {
                      rBg     = row.haloBg     ?? row.bg;
                      rColor  = row.haloColor  ?? row.color;
                      rBorder = row.haloBorder ?? row.border;
                    } else if (rulesGem === 'disabled') {
                      rBg = hActionDisabledBg; rColor = hActionDisabled;
                    } else if (rulesGem === 'brand') {
                      rBg = row.bg ? alpha(row.bg, 0.3) : undefined;
                      rColor = hTextPrimary;
                    } else {
                      const g = gm[rulesGem];
                      if (rulesStyle === 'solid') {
                        rBg = g.solidBg; rColor = g.solidText;
                      } else {
                        rBg = 'transparent'; rColor = g.outlined; rBorder = `1px solid ${g.outlined}`;
                      }
                    }

                    const rResolved = rColor ?? (rBg && rBg !== 'transparent' ? autoText(rBg) : undefined);
                    return (
                      <TableCell sx={{ px: 1.5, py: 0.75, verticalAlign: 'middle', borderBottom: `1px solid ${grey[100]}` }}>
                        <Box>
                          <Chip
                            size="small"
                            label={row.label}
                            icon={row.icon ? (
                              <Box sx={{ display: 'flex', alignItems: 'center', fontSize: 11 }}>
                                {row.icon}
                              </Box>
                            ) : undefined}
                            sx={{
                              maxWidth: '100%',
                              ...(rBg && rBg !== 'transparent' && { backgroundColor: rBg }),
                              ...(rBg === 'transparent' && { backgroundColor: 'transparent' }),
                              ...(rResolved && { color: rResolved }),
                              ...(rBorder && { border: rBorder, backgroundColor: rBg ?? 'transparent' }),
                              ...(row.br !== undefined && { borderRadius: row.br }),
                              ...(row.interaction !== 'action' && { pointerEvents: 'none' }),
                              '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                              '& .MuiChip-icon': { color: 'inherit' },
                            }}
                          />
                        </Box>
                      </TableCell>
                    );
                  })()}
                </TableRow>
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ px: 4, pt: 3, mt: 2, borderTop: `1px solid ${grey[200]}` }}>
        <Typography variant="caption" sx={{ color: grey[400], fontSize: '0.65rem' }}>
          Chips with only layout customizations (margin, width, cursor) excluded. Dynamic colors shown with representative values.
          Datasite-Mobile (React Native) and non-MUI chips excluded. Source: 837-repo audit · May 2026.
        </Typography>
      </Box>
    </Box>
  );
}
