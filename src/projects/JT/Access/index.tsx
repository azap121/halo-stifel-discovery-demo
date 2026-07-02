import { useState, useCallback, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Switch from '@mui/material/Switch';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTableColumns, faFileLines, faComments, faUsers, faChartSimple,
  faBell, faChevronDown, faChevronRight, faChevronLeft,
  faEllipsisVertical, faPlus, faX, faFolder, faFile,
  faTriangleExclamation, faCircleInfo, faPlay, faEye,
  faPrint, faDownload, faLock, faLockOpen,
  faTrash, faPenToSquare, faEnvelope, faHistory,
  faUserPlus, faMagnifyingGlass, faGrid2, faStar,
} from '@fortawesome/pro-light-svg-icons';
import { moondust } from '~/theme/halo/theme';

// ─────────────────────────────────────────────────────────────────────────────
// Inline brand icons
// ─────────────────────────────────────────────────────────────────────────────
function DatasiteAiIcon({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 36C27.9411 36 36 27.9411 36 18C36 8.05887 27.9411 0 18 0C8.05887 0 0 8.05887 0 18C0 27.9411 8.05887 36 18 36Z" fill="#EF601A" />
      <path d="M31.3088 17.6175C22.6688 17.5613 18.4275 13.3313 18.3713 4.68V4.48874H17.6175V4.68C17.5613 13.32 13.32 17.5613 4.68002 17.6175H4.48877V18.3712H4.68002C13.32 18.4275 17.5613 22.6687 17.6175 31.3087V31.5H18.3713V31.3087C18.4275 22.6687 22.6688 18.4275 31.3088 18.3712H31.5V17.6175H31.3088Z" fill="white" />
    </svg>
  );
}

function DatasiteLogoMark({ size = 36, color = '#0D0D0D' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M28.75 11H28.721H28.6556H28.5249H28.2635H27.7406H26.6948H24.6034C24.4434 11 24.2902 10.9364 24.177 10.8236C24.0637 10.7104 24.0005 10.5572 24.0005 10.3972L24.0003 6.21424C24.0003 6.09607 23.9042 6 23.786 6H10.2143C10.0961 6 10 6.09607 10 6.21424V10.7858C10 10.9039 10.0961 11 10.2143 11H23.396C23.5563 11 23.7099 11.0626 23.8231 11.1762C23.9363 11.2894 24.0003 11.4433 24.0003 11.6033V24.4169C24.0003 24.5715 23.9388 24.72 23.8296 24.8293C23.7203 24.9386 23.5717 25 23.417 25H10.2146C10.0964 25 10.0003 25.0961 10.0003 25.2142L10 29.7857C10 29.9039 10.0961 30 10.2143 30H23.786C23.9042 30 24.0003 29.9039 24.0003 29.7857V25.6234C24.0003 25.4581 24.066 25.2996 24.1828 25.1824C24.2996 25.0653 24.4581 25 24.6235 25H28.7857C28.9039 25 29 24.9039 29 24.7857V11.2133C29 11.0952 28.9042 11 28.786 11H28.75Z" fill={color} />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shell constants (inlined from Halo docs templates/shell.tsx)
// ─────────────────────────────────────────────────────────────────────────────
const TOP_H    = 60;
const D_NAV_EXP = 140;
const D_NAV_COL = 60;

const C = {
  bg:      '#ffffff',
  altBg:   moondust[50],
  border:  moondust[200],
  active:  'rgba(25,25,25,0.08)',
  hover:   'rgba(25,25,25,0.04)',
  textPri: moondust[800],
  textSec: moondust[500],
  divider: moondust[200],
  chipBg:  moondust[100],
  inputBg: moondust[50],
};

function NavItemRow({ icon, label, active, collapsed }: { icon: any; label: string; active?: boolean; collapsed?: boolean }) {
  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: collapsed ? 0 : 1.5,
      px: collapsed ? 0 : '6px', py: '5px', mx: '4px', mb: '1px',
      borderRadius: 1, minHeight: 34, justifyContent: collapsed ? 'center' : 'flex-start',
      bgcolor: active ? C.active : 'transparent', cursor: 'default',
      '&:hover': { bgcolor: active ? C.active : C.hover },
    }}>
      <Box sx={{ color: active ? C.textPri : C.textSec, display: 'flex', width: 20, justifyContent: 'center', flexShrink: 0 }}>
        <FontAwesomeIcon icon={icon} style={{ width: 15, height: 15 }} />
      </Box>
      {!collapsed && (
        <Typography sx={{ color: active ? C.textPri : C.textSec, fontWeight: active ? 600 : 400, fontSize: 13, whiteSpace: 'nowrap' }}>
          {label}
        </Typography>
      )}
    </Box>
  );
}

function ProfileMenuPopup({ onClose: _onClose }: { onClose: () => void }) {
  return (
    <Box onClick={e => e.stopPropagation()} sx={{
      position: 'absolute', left: 0, bottom: 0, width: 240, zIndex: 200,
      bgcolor: '#fff', border: `1px solid ${C.border}`, borderRadius: 1,
      boxShadow: '0 4px 20px rgba(0,0,0,.12)', overflow: 'hidden',
    }}>
      <Box sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: moondust[300], flexShrink: 0 }} />
        <Box>
          <Typography sx={{ fontSize: 13, color: C.textPri }}>Jason Taylor</Typography>
          <Typography sx={{ fontSize: 12, color: '#4E90CD', cursor: 'default' }}>Edit profile</Typography>
        </Box>
      </Box>
      <Box sx={{ height: '1px', bgcolor: C.border }} />
      <Box sx={{ py: 0.5 }}>
        {['Settings', 'Log out'].map(h => (
          <Box key={h} sx={{ px: 2, py: 0.75, cursor: 'default', '&:hover': { bgcolor: C.hover } }}>
            <Typography sx={{ fontSize: 13, color: C.textPri }}>{h}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function AppSwitcherPopup({ onClose: _onClose }: { onClose: () => void }) {
  const products = ['Diligence', 'M&A', 'Analytics', 'Outreach', 'Governance', 'Admin'];
  return (
    <Box onClick={e => e.stopPropagation()} sx={{
      position: 'absolute', top: TOP_H, right: 0, width: 240, zIndex: 200,
      bgcolor: '#fff', border: `1px solid ${C.border}`, borderRadius: 1,
      boxShadow: '0 4px 20px rgba(0,0,0,.12)', p: 1.5,
    }}>
      <Typography sx={{ fontSize: 11, color: C.textSec, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500, mb: 1.25 }}>
        Datasite Products
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1 }}>
        {products.map(p => (
          <Box key={p} sx={{
            p: 1, borderRadius: 0.75, border: `1px solid ${C.border}`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75, cursor: 'default',
            '&:hover': { bgcolor: C.hover },
          }}>
            <Box sx={{ width: 28, height: 28, borderRadius: 0.75, bgcolor: moondust[100] }} />
            <Typography sx={{ fontSize: 10, color: C.textPri, textAlign: 'center' }}>{p}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Colour constants
// ─────────────────────────────────────────────────────────────────────────────
const P_MAIN  = '#4E4E4D';
const P_DARK  = '#191919';
const ERR     = '#D43034';
const WARN_BG = '#FDE6D5';
const WARN_BR = 'rgba(231,92,0,.35)';
const WARN_TX = '#863E0F';
const OK_CLR  = '#148328';
const INFO_BG = '#EBEEFF';
const INFO_TX = '#1E2866';
const INFO_BR = 'rgba(70,98,247,.25)';

// ─────────────────────────────────────────────────────────────────────────────
// TypeScript interfaces
// ─────────────────────────────────────────────────────────────────────────────
interface SellTeam {
  id: string; name: string; color: string;
  members: User[]; subteams?: SubTeam[]; allMembers?: User[];
}
interface SubTeam { id: string; label: string; color: string; memberIds: string[]; }
interface BuyTeam { id: string; name: string; color: string; access: string; members: BuyUser[]; }
interface User { id: string; name: string; email: string; role: string; status: 'active' | 'draft' | 'expired' | 'inactive'; initials: string; }
interface BuyUser { id: string; name: string; email: string; status: 'active' | 'draft' | 'expired'; initials: string; }
interface DocItem { id: string; label: string; type: 'folder' | 'file'; pid: string | null; ext?: string; }
interface Role { id: string; name: string; desc: string; isDefault: boolean; caps: Record<string, boolean>; }

type PermStr = string;
type PermMap = Record<string, PermStr>;
type PermState = Record<string, PermMap>;

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────
const SELL: SellTeam[] = [
  {
    id: 'dm', name: 'Dunder Mifflin', color: '#2F4E7F',
    subteams: [
      { id: 'dm-ldr', label: 'Leadership', color: '#1565C0', memberIds: ['s1', 's2', 's3'] },
      { id: 'dm-acc', label: 'Accounting', color: '#6A1B9A', memberIds: ['s8', 's9', 's10'] },
      { id: 'dm-hr',  label: 'HR',         color: '#AD1457', memberIds: ['s11', 's12', 's13'] },
    ],
    allMembers: [
      { id: 's1',  name: 'Michael Scott',   email: 'm.scott@dundermifflin.com',      role: 'Administrator', status: 'active',   initials: 'MS' },
      { id: 's2',  name: 'Dwight Schrute',  email: 'd.schrute@dundermifflin.com',    role: 'Manager',       status: 'active',   initials: 'DS' },
      { id: 's3',  name: 'Jim Halpert',     email: 'j.halpert@dundermifflin.com',    role: 'Manager',       status: 'active',   initials: 'JH' },
      { id: 's8',  name: 'Angela Martin',   email: 'a.martin@dundermifflin.com',     role: 'Publisher',     status: 'active',   initials: 'AM' },
      { id: 's9',  name: 'Kevin Malone',    email: 'k.malone@dundermifflin.com',     role: 'Viewer',        status: 'active',   initials: 'KM' },
      { id: 's10', name: 'Oscar Martinez',  email: 'o.martinez@dundermifflin.com',   role: 'Publisher',     status: 'active',   initials: 'OM' },
      { id: 's11', name: 'Pam Beesly',      email: 'p.beesly@dundermifflin.com',     role: 'Publisher',     status: 'active',   initials: 'PB' },
      { id: 's12', name: 'Toby Flenderson', email: 't.flenderson@dundermifflin.com', role: 'Viewer',        status: 'inactive', initials: 'TF' },
      { id: 's13', name: 'Kelly Kapoor',    email: 'k.kapoor@dundermifflin.com',     role: 'Viewer',        status: 'active',   initials: 'KK' },
    ],
    members: [],
  },
  {
    id: 'ax', name: 'Axe Capital', color: '#00695C', members: [
      { id: 's20', name: 'Bobby Axelrod', email: 'b.axelrod@axecapital.com', role: 'Administrator', status: 'active', initials: 'BA' },
      { id: 's21', name: 'Wendy Rhoades', email: 'w.rhoades@axecapital.com', role: 'Manager',       status: 'active', initials: 'WR' },
      { id: 's22', name: 'Mike Wagner',   email: 'm.wagner@axecapital.com',  role: 'Publisher',     status: 'active', initials: 'MW' },
    ],
  },
  {
    id: 'gb', name: 'McBride & Associates', color: '#558B2F', members: [
      { id: 's30', name: 'Billy McBride',        email: 'b.mcbride@mcbride-law.com', role: 'Administrator', status: 'active', initials: 'BM' },
      { id: 's31', name: 'Patty Solis-Papagian', email: 'p.solis@mcbride-law.com',   role: 'Manager',       status: 'active', initials: 'PS' },
      { id: 's32', name: 'Brittany Gold',        email: 'b.gold@mcbride-law.com',    role: 'Publisher',     status: 'active', initials: 'BG' },
    ],
  },
];

const BUY: BuyTeam[] = [
  { id: 'ts', name: 'Pearson Hardman',       color: '#D84315', access: 'view', members: [
    { id: 'u20', name: 'Harvey Specter',  email: 'h.specter@pearsonhardman.com',  status: 'active', initials: 'HS' },
    { id: 'u21', name: 'Mike Ross',       email: 'm.ross@pearsonhardman.com',     status: 'active', initials: 'MR' },
    { id: 'u22', name: 'Jessica Pearson', email: 'j.pearson@pearsonhardman.com',  status: 'draft',  initials: 'JP' },
    { id: 'u23', name: 'Louis Litt',      email: 'l.litt@pearsonhardman.com',     status: 'active', initials: 'LL' },
    { id: 'u24', name: 'Rachel Zane',     email: 'r.zane@pearsonhardman.com',     status: 'draft',  initials: 'RZ' },
    { id: 'u25', name: 'Donna Paulsen',   email: 'd.paulsen@pearsonhardman.com',  status: 'active', initials: 'DP' },
  ]},
  { id: 'tb', name: 'Crane Poole & Schmidt', color: '#4527A0', access: 'view,print,download', members: [
    { id: 'u26', name: 'Alan Shore',      email: 'a.shore@crane-poole.com',     status: 'active', initials: 'AS' },
    { id: 'u27', name: 'Denny Crane',     email: 'd.crane@crane-poole.com',     status: 'active', initials: 'DC' },
    { id: 'u28', name: 'Shirley Schmidt', email: 's.schmidt@crane-poole.com',   status: 'draft',  initials: 'SS' },
    { id: 'u29', name: 'Brad Chase',      email: 'b.chase@crane-poole.com',     status: 'active', initials: 'BC' },
    { id: 'u30', name: 'Denise Bauer',    email: 'd.bauer@crane-poole.com',     status: 'draft',  initials: 'DB' },
    { id: 'u31', name: 'Jerry Espenson',  email: 'j.espenson@crane-poole.com',  status: 'active', initials: 'JE' },
  ]},
  { id: 'tl', name: 'McKenzie Brackman',     color: '#00838F', access: 'view', members: [
    { id: 'u32', name: 'Michael Kuzak',   email: 'm.kuzak@mckenzie-brackman.com',     status: 'active',  initials: 'MK' },
    { id: 'u33', name: 'Grace Van Owen',  email: 'g.vanOwen@mckenzie-brackman.com',   status: 'active',  initials: 'GV' },
    { id: 'u34', name: 'Arnie Becker',    email: 'a.becker@mckenzie-brackman.com',    status: 'expired', initials: 'AB' },
    { id: 'u35', name: 'Victor Sifuentes',email: 'v.sifuentes@mckenzie-brackman.com', status: 'active',  initials: 'VS' },
    { id: 'u36', name: 'Ann Kelsey',      email: 'a.kelsey@mckenzie-brackman.com',    status: 'active',  initials: 'AK' },
    { id: 'u37', name: 'Stuart Markowitz',email: 's.markowitz@mckenzie-brackman.com', status: 'draft',   initials: 'SM' },
  ]},
  { id: 'tg', name: 'Lockhart & Gardner',    color: '#6D4C41', access: 'hidden', members: [
    { id: 'u38', name: 'Alicia Florrick', email: 'a.florrick@lockhart-gardner.com', status: 'draft',  initials: 'AF' },
    { id: 'u39', name: 'Diane Lockhart',  email: 'd.lockhart@lockhart-gardner.com', status: 'active', initials: 'DL' },
    { id: 'u40', name: 'Will Gardner',    email: 'w.gardner@lockhart-gardner.com',  status: 'active', initials: 'WG' },
    { id: 'u41', name: 'Kalinda Sharma',  email: 'k.sharma@lockhart-gardner.com',   status: 'active', initials: 'KS' },
    { id: 'u42', name: 'Cary Agos',       email: 'c.agos@lockhart-gardner.com',     status: 'draft',  initials: 'CA' },
    { id: 'u43', name: 'Eli Gold',        email: 'e.gold@lockhart-gardner.com',     status: 'active', initials: 'EG' },
  ]},
  { id: 'tp', name: 'Donnell Young & Frutt', color: '#2E7D32', access: 'view', members: [
    { id: 'u44', name: 'Bobby Donnell',      email: 'b.donnell@donnell-young.com',    status: 'active', initials: 'BD' },
    { id: 'u45', name: 'Eugene Young',       email: 'e.young@donnell-young.com',      status: 'active', initials: 'EY' },
    { id: 'u46', name: 'Ellenor Frutt',      email: 'e.frutt@donnell-young.com',      status: 'active', initials: 'EF' },
    { id: 'u47', name: 'Lindsay Dole',       email: 'l.dole@donnell-young.com',       status: 'draft',  initials: 'LD' },
    { id: 'u48', name: 'Jimmy Berluti',      email: 'j.berluti@donnell-young.com',    status: 'active', initials: 'JB' },
    { id: 'u49', name: 'Rebecca Washington', email: 'r.washington@donnell-young.com', status: 'active', initials: 'RW' },
  ]},
  { id: 'sv', name: 'Pied Piper',             color: '#F57F17', access: 'view', members: [
    { id: 'u60', name: 'Richard Hendricks', email: 'r.hendricks@piedpiper.com', status: 'active', initials: 'RH' },
    { id: 'u61', name: 'Bertram Gilfoyle',  email: 'b.gilfoyle@piedpiper.com',  status: 'active', initials: 'BG' },
    { id: 'u62', name: 'Dinesh Chugtai',    email: 'd.chugtai@piedpiper.com',   status: 'active', initials: 'DC' },
    { id: 'u63', name: 'Jared Dunn',        email: 'j.dunn@piedpiper.com',      status: 'draft',  initials: 'JD' },
    { id: 'u64', name: 'Monica Hall',       email: 'm.hall@piedpiper.com',      status: 'active', initials: 'MH' },
    { id: 'u65', name: 'Erlich Bachman',    email: 'e.bachman@bachmanity.com',  status: 'active', initials: 'EB' },
  ]},
  { id: 'gc', name: 'GenCoin',               color: '#37474F', access: 'hidden', members: [
    { id: 'u70', name: 'Nick Talman',   email: 'n.talman@gencoin.io',   status: 'active', initials: 'NT' },
    { id: 'u71', name: 'Izzy Morales',  email: 'i.morales@gencoin.io',  status: 'active', initials: 'IM' },
    { id: 'u72', name: 'Ronald Dacey',  email: 'r.dacey@gencoin.io',    status: 'draft',  initials: 'RD' },
    { id: 'u73', name: 'Wes Chandler',  email: 'w.chandler@gencoin.io', status: 'active', initials: 'WC' },
    { id: 'u74', name: 'Phil Rask',     email: 'p.rask@gencoin.io',     status: 'active', initials: 'PR' },
    { id: 'u75', name: 'Mara Chandler', email: 'm.chandler@gencoin.io', status: 'draft',  initials: 'MC' },
  ]},
];

const DOCS: DocItem[] = [
  { id: 'f01',       label: '01 Corporate Information',                        type: 'folder', pid: null },
  { id: 'f01_01',    label: '01.01 Certificates of Registration',              type: 'folder', pid: 'f01' },
  { id: 'd01_01_01', label: 'ABC Limited.docx',                                type: 'file',   pid: 'f01_01', ext: 'docx' },
  { id: 'd01_01_02', label: 'ABC Limited-Incorporation Documents.docx',        type: 'file',   pid: 'f01_01', ext: 'docx' },
  { id: 'd01_01_03', label: 'XYZ Limited.pdf',                                 type: 'file',   pid: 'f01_01', ext: 'pdf' },
  { id: 'f01_02',    label: '01.02 Constitutions and Shareholders Agreements', type: 'folder', pid: 'f01' },
  { id: 'd01_02_01', label: 'Constitution of ABC Limited.pdf',                 type: 'file',   pid: 'f01_02', ext: 'pdf' },
  { id: 'd01_02_02', label: 'Memorandum and Articles of Association.pdf',      type: 'file',   pid: 'f01_02', ext: 'pdf' },
  { id: 'f01_03',    label: '01.03 Corporate Structure',                       type: 'folder', pid: 'f01' },
  { id: 'd01_03_01', label: 'ABC Limited Corporate Structure 2006.pdf',        type: 'file',   pid: 'f01_03', ext: 'pdf' },
  { id: 'd01_03_02', label: 'Updated Corporate Structure.pdf',                 type: 'file',   pid: 'f01_03', ext: 'pdf' },
  { id: 'f02',       label: '02 Employment',                                   type: 'folder', pid: null },
  { id: 'f02_01',    label: '02.01 Employment Contracts',                      type: 'folder', pid: 'f02' },
  { id: 'd02_01_01', label: 'Analyst - Zac Smith.pdf',                         type: 'file',   pid: 'f02_01', ext: 'pdf' },
  { id: 'd02_01_02', label: 'Regional Manager - Anthony Pike.pdf',             type: 'file',   pid: 'f02_01', ext: 'pdf' },
  { id: 'd02_01_03', label: 'CFO - Derek Lee.pdf',                             type: 'file',   pid: 'f02_01', ext: 'pdf' },
  { id: 'f02_02',    label: '02.02 Limited Schedule of Employees',             type: 'folder', pid: 'f02' },
  { id: 'd02_02_01', label: 'Full Time Staff.pdf',                             type: 'file',   pid: 'f02_02', ext: 'pdf' },
  { id: 'f03',       label: '03 Financials',                                   type: 'folder', pid: null },
  { id: 'f03_01',    label: '03.01 Balance Sheet',                             type: 'folder', pid: 'f03' },
  { id: 'd03_01_01', label: 'Balance Sheet - 30 June 2024.pdf',                type: 'file',   pid: 'f03_01', ext: 'pdf' },
  { id: 'd03_01_02', label: 'Balance Sheet - 30 June 2023.pdf',                type: 'file',   pid: 'f03_01', ext: 'pdf' },
  { id: 'f03_02',    label: '03.02 Profit and Loss',                           type: 'folder', pid: 'f03' },
  { id: 'd03_02_01', label: 'P&L Statement FY 2024.pdf',                       type: 'file',   pid: 'f03_02', ext: 'pdf' },
  { id: 'f04',       label: '04 Operational Information',                      type: 'folder', pid: null },
  { id: 'f04_01',    label: '04.01 Capex',                                     type: 'folder', pid: 'f04' },
  { id: 'd04_01_01', label: 'Actual Capex Summary FY 2024.pdf',                type: 'file',   pid: 'f04_01', ext: 'pdf' },
  { id: 'f05',       label: '05 Strategy',                                     type: 'folder', pid: null },
  { id: 'f05_02',    label: '05.02 Marketing Plans',                           type: 'folder', pid: 'f05' },
  { id: 'd05_02_01', label: 'Category X - Marketing Presentation.pptx',       type: 'file',   pid: 'f05_02', ext: 'pptx' },
  { id: 'f06',       label: '06 Board Minutes',                                type: 'folder', pid: null },
  { id: 'd06_01',    label: 'Board minutes April 2024.pdf',                    type: 'file',   pid: 'f06',    ext: 'pdf' },
  { id: 'd06_02',    label: 'Board minutes January 2024.pdf',                  type: 'file',   pid: 'f06',    ext: 'pdf' },
];

const ROLES: Role[] = [
  { id: 'r1', name: 'Administrator', desc: 'Full control over the data room',                isDefault: true, caps: { manageDataRoom: true,  manageIndex: true,  manageAccess: true,  uploadDocs: true,  viewOnly: false } },
  { id: 'r2', name: 'Manager',       desc: 'Controls index structure and user access',       isDefault: true, caps: { manageDataRoom: false, manageIndex: true,  manageAccess: true,  uploadDocs: true,  viewOnly: false } },
  { id: 'r3', name: 'Publisher',     desc: 'Upload documents to assigned folders',           isDefault: true, caps: { manageDataRoom: false, manageIndex: false, manageAccess: false, uploadDocs: true,  viewOnly: false } },
  { id: 'r4', name: 'Viewer',        desc: 'View folders and documents they have access to', isDefault: true, caps: { manageDataRoom: false, manageIndex: false, manageAccess: false, uploadDocs: false, viewOnly: true  } },
];

const FEATS = [
  { id: 'bulk_dl',   label: 'Bulk download',    desc: 'Allow downloading multiple files at once' },
  { id: 'analytics', label: 'Analytics access', desc: 'Allow viewing analytics and usage reports' },
  { id: 'user_mgmt', label: 'User management',  desc: 'Allow inviting and managing users' },
  { id: 'redaction', label: 'Manual redaction', desc: 'Allow creating and applying redactions' },
  { id: 'trackers',  label: 'Trackers',         desc: 'Allow viewing and editing trackers' },
  { id: 'pub_unpub', label: 'Publish/Unpublish', desc: 'Allow publishing and unpublishing documents' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Permission helpers
// ─────────────────────────────────────────────────────────────────────────────
function initPerms(): PermState {
  const p: PermState = {};
  BUY.forEach(t => {
    p[t.id] = {};
    DOCS.forEach(d => { p[t.id][d.id] = t.access || 'hidden'; });
    p[t.id]['__t__'] = t.access || 'hidden';
    FEATS.forEach(f => { p[t.id][`feat_${f.id}`] = 'off'; });
  });
  return p;
}

function initSellPerms(): PermState {
  const p: PermState = {};
  SELL.forEach(t => {
    p[t.id] = {};
    DOCS.forEach(d => { p[t.id][d.id] = 'view,print,download'; });
    p[t.id]['__t__'] = 'view,print,download';
    FEATS.forEach(f => { p[t.id][`feat_${f.id}`] = 'off'; });
  });
  return p;
}

function parsePerm(lvl: PermStr) {
  if (!lvl || lvl === 'hidden') return { hidden: true, view: false, print: false, download: false };
  const parts = lvl.split(',');
  return { hidden: false, view: parts.includes('view'), print: parts.includes('print'), download: parts.includes('download') };
}

function serPerm(f: { hidden: boolean; view: boolean; print: boolean; download: boolean }): PermStr {
  if (f.hidden) return 'hidden';
  const parts: string[] = [];
  if (f.view) parts.push('view');
  if (f.print) parts.push('print');
  if (f.download) parts.push('download');
  return parts.length ? parts.join(',') : 'hidden';
}

function countAccessInPerms(pm: PermMap): { folders: number; files: number } {
  let folders = 0, files = 0;
  DOCS.forEach(d => {
    const lvl = pm?.[d.id] ?? 'hidden';
    if (lvl !== 'hidden') { if (d.type === 'folder') folders++; else files++; }
  });
  return { folders, files };
}

function countFeatsInPerms(pm: PermMap): number {
  return FEATS.filter(f => pm?.['feat_' + f.id] === 'on').length;
}

function getDescendantIds(docId: string): string[] {
  const ids: string[] = [];
  const queue = [docId];
  while (queue.length) {
    const cur = queue.shift()!;
    DOCS.forEach(d => { if (d.pid === cur) { ids.push(d.id); queue.push(d.id); } });
  }
  return ids;
}

// ─────────────────────────────────────────────────────────────────────────────
// Chip styles
// ─────────────────────────────────────────────────────────────────────────────
const acInactive = { bgcolor: '#F7F8FA', color: 'rgba(31,34,39,0.60)', border: '1px solid rgba(31,34,39,.12)' };
const acActive   = { bgcolor: '#EBEEFF', color: '#1E2866', border: '1px solid rgba(70,98,247,.25)' };

function AccessChip({ folders, files, onClick }: { folders: number; files: number; onClick: (e: React.MouseEvent) => void }) {
  const active = folders + files > 0;
  const s = active ? acActive : acInactive;
  return (
    <Box component="button" onClick={(e: React.MouseEvent) => { e.stopPropagation(); onClick(e); }}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: '4px', height: 24, px: '8px', borderRadius: '100px', fontSize: 11, fontWeight: 300, border: s.border, bgcolor: s.bgcolor, color: s.color, cursor: 'pointer', flexShrink: 0, lineHeight: 1, '&:hover': { opacity: 0.85 } }}>
      <FontAwesomeIcon icon={faFolder} style={{ width: 11, height: 11 }} />
      <span>{folders}</span>
      <span style={{ color: 'rgba(31,34,39,0.38)', padding: '0 1px' }}>·</span>
      <FontAwesomeIcon icon={faFile} style={{ width: 10, height: 10 }} />
      <span>{files}</span>
    </Box>
  );
}

function FeatChip({ count, onClick }: { count: number; onClick: (e: React.MouseEvent) => void }) {
  const active = count > 0;
  const s = active ? acActive : acInactive;
  return (
    <Box component="button" onClick={(e: React.MouseEvent) => { e.stopPropagation(); onClick(e); }}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: '4px', height: 24, px: '8px', borderRadius: '100px', fontSize: 11, fontWeight: 300, border: s.border, bgcolor: s.bgcolor, color: s.color, cursor: 'pointer', flexShrink: 0, lineHeight: 1, '&:hover': { opacity: 0.85 } }}>
      <FontAwesomeIcon icon={faStar} style={{ width: 11, height: 11 }} />
      <span>{count}</span>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AvatarCircle
// ─────────────────────────────────────────────────────────────────────────────
const AV_COLORS = ['#2F4E7F', '#872962', '#286648', '#6C6E1C', '#545963', '#0277BD', '#37474F', '#A31919'];
function avColor(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) & 0xffff;
  return AV_COLORS[h % AV_COLORS.length];
}

function AvatarCircle({ initials, id, size = 36, bgOverride }: { initials: string; id: string; size?: number; bgOverride?: string }) {
  return (
    <Box sx={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, bgcolor: bgOverride ?? avColor(id), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 300 }}>
      {initials}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Status + Role chips
// ─────────────────────────────────────────────────────────────────────────────
const statusStyles: Record<string, { bgcolor: string; color: string; border: string }> = {
  active:   { bgcolor: '#E3F7E3', color: '#1E4620', border: 'rgba(20,131,40,.25)' },
  draft:    { bgcolor: '#FDE6D5', color: '#863E0F', border: 'rgba(231,92,0,.25)'  },
  expired:  { bgcolor: '#FFE1E1', color: '#6B1919', border: 'rgba(212,48,52,.25)' },
  inactive: { bgcolor: moondust[100], color: C.textSec, border: moondust[200] },
};
const roleStyles: Record<string, { bgcolor: string; color: string; border: string }> = {
  Administrator: { bgcolor: '#EBEEFF', color: '#1E2866', border: INFO_BR },
  Manager:       { bgcolor: '#E3F7E3', color: '#1E4620', border: 'rgba(20,131,40,.25)' },
  Publisher:     { bgcolor: '#FFF3CD', color: '#7A4800', border: 'rgba(190,140,4,.25)' },
  Viewer:        { bgcolor: moondust[100], color: C.textSec, border: moondust[200] },
};

function StatusChip({ label, styleMap }: { label: string; styleMap: Record<string, { bgcolor: string; color: string; border: string }> }) {
  const s = styleMap[label] ?? { bgcolor: moondust[100], color: C.textSec, border: moondust[200] };
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', height: 24, px: '8px', borderRadius: '100px', fontSize: 12, fontWeight: 300, border: '1px solid', bgcolor: s.bgcolor, color: s.color, borderColor: s.border, flexShrink: 0 }}>
      {label}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PermBar
// ─────────────────────────────────────────────────────────────────────────────
const permBtnActive: Record<string, { bgcolor: string; color: string; borderColor: string }> = {
  hidden:   { bgcolor: '#FFE1E1',  color: ERR,       borderColor: 'rgba(212,48,52,.3)' },
  view:     { bgcolor: '#EBEEFF',  color: '#1E2866', borderColor: INFO_BR },
  print:    { bgcolor: '#FFF3CD',  color: '#7A4800', borderColor: 'rgba(190,140,4,.25)' },
  download: { bgcolor: '#E3F7E3',  color: OK_CLR,    borderColor: 'rgba(20,131,40,.3)' },
};
const permBtnInactive = { bgcolor: 'white', color: moondust[400], borderColor: moondust[300] };

function PermBar({ perm, onChange }: { perm: PermStr; onChange: (p: PermStr) => void }) {
  const f = parsePerm(perm);

  const toggleHidden  = useCallback(() => { onChange(serPerm({ ...f, hidden: !f.hidden, view: f.hidden ? true : false, print: false, download: false })); }, [f, onChange]);
  const toggleView    = useCallback(() => { if (f.hidden) { onChange('view'); return; } const nv = !f.view; onChange(serPerm({ hidden: false, view: nv, print: nv ? f.print : false, download: nv ? f.download : false })); }, [f, onChange]);
  const togglePrint   = useCallback(() => { if (f.hidden) { onChange('view,print'); return; } onChange(serPerm({ hidden: false, view: true, print: !f.print, download: f.download })); }, [f, onChange]);
  const toggleDownload = useCallback(() => { if (f.hidden) { onChange('view,print,download'); return; } onChange(serPerm({ hidden: false, view: true, print: f.print, download: !f.download })); }, [f, onChange]);

  const btn = (active: boolean, key: string, icon: any, tip: string, handler: () => void) => {
    const s = active ? permBtnActive[key] : permBtnInactive;
    return (
      <Tooltip title={tip} key={key}>
        <Box onClick={e => { e.stopPropagation(); handler(); }} sx={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', border: `1px solid ${s.borderColor}`, bgcolor: s.bgcolor, color: s.color, cursor: 'pointer', flexShrink: 0, '&:hover': { opacity: 0.8 } }}>
          <FontAwesomeIcon icon={icon} style={{ width: 12, height: 12 }} />
        </Box>
      </Tooltip>
    );
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
      {btn(f.hidden, 'hidden', f.hidden ? faLock : faLockOpen, f.hidden ? 'Hidden' : 'Unlock', toggleHidden)}
      <Box sx={{ width: '1px', height: 20, bgcolor: moondust[200], mx: '2px' }} />
      {btn(!f.hidden && f.view, 'view', faEye, 'View', toggleView)}
      {btn(!f.hidden && f.print, 'print', faPrint, 'Print', togglePrint)}
      {btn(!f.hidden && f.download, 'download', faDownload, 'Download', toggleDownload)}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Toast
// ─────────────────────────────────────────────────────────────────────────────
interface Toast { id: number; msg: string; }

function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <Box sx={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 1400, display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
      {toasts.map(t => (
        <Box key={t.id} sx={{ bgcolor: '#1F2227', border: '1px solid #747880', color: 'white', borderRadius: '8px', minWidth: 300, px: 2, py: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography sx={{ flex: 1, fontSize: 13 }}>{t.msg}</Typography>
          <Box onClick={() => onDismiss(t.id)} sx={{ cursor: 'pointer', color: '#aaa', display: 'flex' }}>
            <FontAwesomeIcon icon={faX} style={{ width: 10, height: 10 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AccessNav
// ─────────────────────────────────────────────────────────────────────────────
function AccessNav({ expanded, onToggle, onAvatarClick }: { expanded: boolean; onToggle: () => void; onAvatarClick: () => void }) {
  const items = [
    { icon: faTableColumns, label: 'Dashboard', active: false },
    { icon: faFileLines,    label: 'Documents', active: false },
    { icon: faComments,     label: 'Q&A',       active: false },
    { icon: faUsers,        label: 'Access',    active: true  },
    { icon: faChartSimple,  label: 'Analytics', active: false },
  ];
  return (
    <Box sx={{ width: expanded ? D_NAV_EXP : D_NAV_COL, flexShrink: 0, bgcolor: C.altBg, borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', height: '100%', transition: 'width 150ms ease', overflow: 'hidden' }}>
      <Box sx={{ height: TOP_H, display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1.5, flexShrink: 0, borderBottom: `1px solid ${C.border}` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <DatasiteLogoMark size={22} />
          {expanded && <Typography sx={{ fontSize: 12, fontWeight: 600, color: C.textPri }}>Diligence</Typography>}
        </Box>
        <Box onClick={onToggle} sx={{ cursor: 'pointer', color: C.textSec, display: 'flex', p: 0.5 }}>
          <FontAwesomeIcon icon={expanded ? faChevronLeft : faChevronRight} style={{ width: 11, height: 11 }} />
        </Box>
      </Box>
      <Box sx={{ flex: 1, pt: 0.5 }}>
        {items.map(i => <NavItemRow key={i.label} {...i} collapsed={!expanded} />)}
      </Box>
      <Box sx={{ pb: 0.5 }}>
        <NavItemRow icon={faBell} label="Notifications" collapsed={!expanded} />
        <Box onClick={(e) => { e.stopPropagation(); onAvatarClick(); }} sx={{ display: 'flex', alignItems: 'center', gap: 1, px: expanded ? 1.5 : 0, py: 0.875, minHeight: 48, cursor: 'pointer', justifyContent: expanded ? 'flex-start' : 'center', '&:hover': { bgcolor: C.hover } }}>
          <AvatarCircle initials="JT" id="jt" size={24} bgOverride="#2F4E7F" />
          {expanded && (
            <Box>
              <Typography sx={{ fontSize: 12, color: C.textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Jason Taylor</Typography>
              <Typography sx={{ fontSize: 10, color: C.textSec }}>Administrator</Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sell side
// ─────────────────────────────────────────────────────────────────────────────
function SellUserRow({ user, folders, files, featCount, onMenu, onIndexClick, onFeatClick }: {
  user: User; folders: number; files: number; featCount: number;
  onMenu: (e: React.MouseEvent, userId: string) => void;
  onIndexClick: (e: React.MouseEvent) => void; onFeatClick: (e: React.MouseEvent) => void;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 0.75, '&:hover': { bgcolor: moondust[50] } }}>
      <AvatarCircle initials={user.initials} id={user.id} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 300, color: C.textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</Typography>
        <Typography sx={{ fontSize: 12, color: C.textSec, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</Typography>
      </Box>
      <StatusChip label={user.role} styleMap={roleStyles} />
      <StatusChip label={user.status} styleMap={statusStyles} />
      <AccessChip folders={folders} files={files} onClick={onIndexClick} />
      <FeatChip count={featCount} onClick={onFeatClick} />
      <Box component="button" onClick={(e) => onMenu(e, user.id)}
        sx={{ width: 32, height: 32, borderRadius: '50%', border: 'none', bgcolor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.textSec, flexShrink: 0, p: 0, '&:hover': { bgcolor: 'rgba(84,89,99,.08)' } }}>
        <FontAwesomeIcon icon={faEllipsisVertical} style={{ width: 14, height: 14 }} />
      </Box>
    </Box>
  );
}

function SellTeamCard({ team, perms, onPermChange, onToast }: {
  team: SellTeam; perms: PermMap;
  onPermChange: (teamId: string, docId: string, p: PermStr) => void;
  onToast: (msg: string) => void;
}) {
  const [exp, setExp] = useState(false);
  const [subExp, setSubExp] = useState<Record<string, boolean>>({});
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [userMenuAnchor, setUserMenuAnchor] = useState<HTMLElement | null>(null);
  const [editUserOpen, setEditUserOpen] = useState(false);
  const [featOpen, setFeatOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [userFeatOpen, setUserFeatOpen] = useState(false);
  const [userIndexOpen, setUserIndexOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const allM = team.allMembers ?? team.members;
  const count = allM.length;
  const { folders: teamFolders, files: teamFiles } = countAccessInPerms(perms);
  const tFeatCount = countFeatsInPerms(perms);

  const toggleSub = useCallback((id: string) => { setSubExp(s => ({ ...s, [id]: !s[id] })); }, []);

  const getMembersForSub = useCallback((sub: SubTeam): User[] =>
    sub.memberIds.map(mid => allM.find(m => m.id === mid)).filter(Boolean) as User[], [allM]);

  const handleUserMenu = useCallback((e: React.MouseEvent, userId: string) => {
    e.stopPropagation();
    setSelectedUser(allM.find(m => m.id === userId) ?? null);
    setUserMenuAnchor(e.currentTarget as HTMLElement);
  }, [allM]);

  const menuPaper = { sx: { borderRadius: '4px', border: '1px solid #E0E0E0', boxShadow: '0 5px 5px -3px rgba(0,0,0,.20),0 8px 10px 1px rgba(0,0,0,.14),0 3px 14px 2px rgba(0,0,0,.12)', mt: 0.5 } };

  return (
    <Box sx={{ border: '1px solid rgba(84,89,99,0.3)', borderRadius: '8px', mb: 1.5, overflow: 'hidden', bgcolor: 'white' }}>
      <Box onClick={() => setExp(e => !e)} sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1.25, cursor: 'pointer', bgcolor: moondust[50], '&:hover': { bgcolor: '#EEEDE9' } }}>
        <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: team.color, flexShrink: 0 }} />
        <Typography sx={{ flex: 1, fontSize: 16, fontWeight: 500, color: C.textPri }}>{team.name}</Typography>
        <Typography sx={{ fontSize: 14, color: C.textSec, flexShrink: 0 }}>{count}&nbsp;{count === 1 ? 'person' : 'people'}</Typography>
        <AccessChip folders={teamFolders} files={teamFiles} onClick={(e) => { e.stopPropagation(); setIndexOpen(true); }} />
        <FeatChip count={tFeatCount} onClick={(e) => { e.stopPropagation(); setFeatOpen(true); }} />
        <FontAwesomeIcon icon={exp ? faChevronDown : faChevronRight} style={{ width: 12, height: 12, color: C.textSec, flexShrink: 0 }} />
        <Box component="button" onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }}
          sx={{ width: 32, height: 32, borderRadius: '50%', border: 'none', bgcolor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.textSec, flexShrink: 0, p: 0, '&:hover': { bgcolor: 'rgba(84,89,99,.08)' } }}>
          <FontAwesomeIcon icon={faEllipsisVertical} style={{ width: 14, height: 14 }} />
        </Box>
      </Box>

      {exp && (
        <Box sx={{ borderTop: `1px solid ${moondust[200]}` }}>
          {team.subteams ? (
            team.subteams.map(sub => (
              <Box key={sub.id}>
                <Box onClick={() => toggleSub(sub.id)} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 0.75, cursor: 'pointer', bgcolor: moondust[50], '&:hover': { bgcolor: '#EEEDE9' } }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: sub.color, flexShrink: 0 }} />
                  <Typography sx={{ flex: 1, fontSize: 13, fontWeight: 600, color: C.textPri }}>{sub.label}</Typography>
                  <Typography sx={{ fontSize: 11, color: C.textSec }}>{sub.memberIds.length}&nbsp;{sub.memberIds.length === 1 ? 'person' : 'people'}</Typography>
                  <FontAwesomeIcon icon={subExp[sub.id] ? faChevronDown : faChevronRight} style={{ width: 11, height: 11, color: C.textSec }} />
                </Box>
                {subExp[sub.id] && getMembersForSub(sub).map(u => (
                  <SellUserRow key={u.id} user={u} folders={teamFolders} files={teamFiles} featCount={tFeatCount} onMenu={handleUserMenu}
                    onIndexClick={(e) => { e.stopPropagation(); setSelectedUser(u); setUserIndexOpen(true); }}
                    onFeatClick={(e) => { e.stopPropagation(); setSelectedUser(u); setUserFeatOpen(true); }} />
                ))}
              </Box>
            ))
          ) : (
            allM.map(u => (
              <SellUserRow key={u.id} user={u} folders={teamFolders} files={teamFiles} featCount={tFeatCount} onMenu={handleUserMenu}
                onIndexClick={(e) => { e.stopPropagation(); setSelectedUser(u); setUserIndexOpen(true); }}
                onFeatClick={(e) => { e.stopPropagation(); setSelectedUser(u); setUserFeatOpen(true); }} />
            ))
          )}
        </Box>
      )}

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)} PaperProps={menuPaper}>
        <MenuItem onClick={() => { setMenuAnchor(null); onToast('Add person — coming soon'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faUserPlus} style={{ width: 13, height: 13 }} /> Add person</MenuItem>
        <MenuItem onClick={() => { setMenuAnchor(null); onToast('Add sub-team — coming soon'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faPlus} style={{ width: 13, height: 13 }} /> Add sub-team</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setMenuAnchor(null); onToast('Disabled all access'); }} sx={{ fontSize: 14, fontWeight: 300 }}>Disable all access</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setMenuAnchor(null); onToast('Sent message'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faEnvelope} style={{ width: 13, height: 13 }} /> Send message</MenuItem>
        <MenuItem onClick={() => { setMenuAnchor(null); onToast('History — coming soon'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faHistory} style={{ width: 13, height: 13 }} /> History</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setMenuAnchor(null); onToast(`Deleted ${team.name}`); }} sx={{ fontSize: 14, fontWeight: 300, color: ERR, gap: 1 }}><FontAwesomeIcon icon={faTrash} style={{ width: 13, height: 13 }} /> Delete</MenuItem>
      </Menu>

      <Menu anchorEl={userMenuAnchor} open={Boolean(userMenuAnchor)} onClose={() => setUserMenuAnchor(null)} PaperProps={menuPaper}>
        <MenuItem onClick={() => { setUserMenuAnchor(null); setEditUserOpen(true); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faPenToSquare} style={{ width: 13, height: 13 }} /> Edit</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setUserMenuAnchor(null); setUserIndexOpen(true); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faEye} style={{ width: 13, height: 13 }} /> What can they access?</MenuItem>
        <MenuItem onClick={() => { setUserMenuAnchor(null); onToast('Disabled access'); }} sx={{ fontSize: 14, fontWeight: 300 }}>Disable all access</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setUserMenuAnchor(null); onToast('Sent message'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faEnvelope} style={{ width: 13, height: 13 }} /> Send message</MenuItem>
        <MenuItem onClick={() => { setUserMenuAnchor(null); onToast('History — coming soon'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faHistory} style={{ width: 13, height: 13 }} /> History</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setUserMenuAnchor(null); onToast('User deleted'); }} sx={{ fontSize: 14, fontWeight: 300, color: ERR, gap: 1 }}><FontAwesomeIcon icon={faTrash} style={{ width: 13, height: 13 }} /> Delete</MenuItem>
      </Menu>

      <EditUserDialog open={editUserOpen} onClose={() => setEditUserOpen(false)} company={team.name} />
      <FeatureAccessDialog open={featOpen} onClose={() => setFeatOpen(false)} name={team.name} isTeam featPerms={perms} onSave={(u) => Object.entries(u).forEach(([k, v]) => onPermChange(team.id, k, v))} />
      <IndexAccessDialog open={indexOpen} onClose={() => setIndexOpen(false)} name={team.name} perms={perms} onPermChange={(d, p) => onPermChange(team.id, d, p)} isTeam />
      {selectedUser && (
        <>
          <FeatureAccessDialog open={userFeatOpen} onClose={() => { setUserFeatOpen(false); setSelectedUser(null); }} name={selectedUser.name} featPerms={perms} onSave={(u) => Object.entries(u).forEach(([k, v]) => onPermChange(team.id, k, v))} />
          <IndexAccessDialog open={userIndexOpen} onClose={() => { setUserIndexOpen(false); setSelectedUser(null); }} name={selectedUser.name} perms={perms} onPermChange={(d, p) => onPermChange(team.id, d, p)} />
        </>
      )}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Buy side
// ─────────────────────────────────────────────────────────────────────────────
function BuyUserRow({ user, teamFolders, teamFiles, teamFeatCount, onMenu, onIndexClick, onFeatClick }: {
  user: BuyUser; teamFolders: number; teamFiles: number; teamFeatCount: number;
  onMenu: (e: React.MouseEvent) => void; onIndexClick: (e: React.MouseEvent) => void; onFeatClick: (e: React.MouseEvent) => void;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 0.75, '&:hover': { bgcolor: moondust[50] } }}>
      <AvatarCircle initials={user.initials} id={user.id} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 300, color: C.textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</Typography>
        <Typography sx={{ fontSize: 12, color: C.textSec, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</Typography>
      </Box>
      <StatusChip label="Reviewer" styleMap={{ Reviewer: { bgcolor: moondust[100], color: C.textSec, border: moondust[200] } }} />
      <StatusChip label={user.status} styleMap={statusStyles} />
      <AccessChip folders={teamFolders} files={teamFiles} onClick={onIndexClick} />
      <FeatChip count={teamFeatCount} onClick={onFeatClick} />
      <Box component="button" onClick={onMenu} sx={{ width: 32, height: 32, borderRadius: '50%', border: 'none', bgcolor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.textSec, flexShrink: 0, p: 0, '&:hover': { bgcolor: 'rgba(84,89,99,.08)' } }}>
        <FontAwesomeIcon icon={faEllipsisVertical} style={{ width: 14, height: 14 }} />
      </Box>
    </Box>
  );
}

function BuyTeamCard({ team, perms, onPermChange, onToast }: {
  team: BuyTeam; perms: PermMap;
  onPermChange: (teamId: string, docId: string, p: PermStr) => void;
  onToast: (msg: string) => void;
}) {
  const [exp, setExp] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [userMenuAnchor, setUserMenuAnchor] = useState<HTMLElement | null>(null);
  const [editUserOpen, setEditUserOpen] = useState(false);
  const [featOpen, setFeatOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [userIndexOpen, setUserIndexOpen] = useState(false);
  const [userFeatOpen, setUserFeatOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<BuyUser | null>(null);

  const cnt = team.members.length;
  const { folders: teamFolders, files: teamFiles } = countAccessInPerms(perms);
  const tFeatCount = countFeatsInPerms(perms);
  const handleUserMenu = useCallback((e: React.MouseEvent) => { e.stopPropagation(); setUserMenuAnchor(e.currentTarget as HTMLElement); }, []);
  const menuPaper = { sx: { borderRadius: '4px', border: '1px solid #E0E0E0', boxShadow: '0 5px 5px -3px rgba(0,0,0,.20),0 8px 10px 1px rgba(0,0,0,.14),0 3px 14px 2px rgba(0,0,0,.12)', mt: 0.5 } };

  return (
    <Box sx={{ border: '1px solid rgba(84,89,99,0.3)', borderRadius: '8px', mb: 1.5, overflow: 'hidden', bgcolor: 'white' }}>
      <Box onClick={() => setExp(e => !e)} sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1.25, cursor: 'pointer', bgcolor: moondust[50], '&:hover': { bgcolor: '#EEEDE9' } }}>
        <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: team.color, flexShrink: 0 }} />
        <Typography sx={{ flex: 1, fontSize: 16, fontWeight: 500, color: C.textPri }}>{team.name}</Typography>
        <Typography sx={{ fontSize: 14, color: C.textSec, flexShrink: 0 }}>{cnt}&nbsp;{cnt === 1 ? 'person' : 'people'}</Typography>
        <AccessChip folders={teamFolders} files={teamFiles} onClick={(e) => { e.stopPropagation(); setIndexOpen(true); }} />
        <FeatChip count={tFeatCount} onClick={(e) => { e.stopPropagation(); setFeatOpen(true); }} />
        <FontAwesomeIcon icon={exp ? faChevronDown : faChevronRight} style={{ width: 12, height: 12, color: C.textSec, flexShrink: 0 }} />
        <Box component="button" onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }} sx={{ width: 32, height: 32, borderRadius: '50%', border: 'none', bgcolor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.textSec, flexShrink: 0, p: 0, '&:hover': { bgcolor: 'rgba(84,89,99,.08)' } }}>
          <FontAwesomeIcon icon={faEllipsisVertical} style={{ width: 14, height: 14 }} />
        </Box>
      </Box>

      {exp && (
        <Box sx={{ borderTop: `1px solid ${moondust[200]}` }}>
          {team.members.map(u => (
            <BuyUserRow key={u.id} user={u} teamFolders={teamFolders} teamFiles={teamFiles} teamFeatCount={tFeatCount} onMenu={handleUserMenu}
              onIndexClick={(e) => { e.stopPropagation(); setSelectedUser(u); setUserIndexOpen(true); }}
              onFeatClick={(e) => { e.stopPropagation(); setSelectedUser(u); setUserFeatOpen(true); }} />
          ))}
        </Box>
      )}

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)} PaperProps={menuPaper}>
        <MenuItem onClick={() => { setMenuAnchor(null); onToast('Add person — coming soon'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faUserPlus} style={{ width: 13, height: 13 }} /> Add person</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setMenuAnchor(null); setIndexOpen(true); }} sx={{ fontSize: 14, fontWeight: 300 }}>Index access</MenuItem>
        <MenuItem onClick={() => { setMenuAnchor(null); setFeatOpen(true); }} sx={{ fontSize: 14, fontWeight: 300 }}>Feature access</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setMenuAnchor(null); onToast('Disabled all access'); }} sx={{ fontSize: 14, fontWeight: 300 }}>Disable all access</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setMenuAnchor(null); onToast('Sent message'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faEnvelope} style={{ width: 13, height: 13 }} /> Send message</MenuItem>
        <MenuItem onClick={() => { setMenuAnchor(null); onToast('History — coming soon'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faHistory} style={{ width: 13, height: 13 }} /> History</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setMenuAnchor(null); onToast(`Deleted ${team.name}`); }} sx={{ fontSize: 14, fontWeight: 300, color: ERR, gap: 1 }}><FontAwesomeIcon icon={faTrash} style={{ width: 13, height: 13 }} /> Delete</MenuItem>
      </Menu>

      <Menu anchorEl={userMenuAnchor} open={Boolean(userMenuAnchor)} onClose={() => setUserMenuAnchor(null)} PaperProps={menuPaper}>
        <MenuItem onClick={() => { setUserMenuAnchor(null); setEditUserOpen(true); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faPenToSquare} style={{ width: 13, height: 13 }} /> Edit</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setUserMenuAnchor(null); onToast('Disabled access'); }} sx={{ fontSize: 14, fontWeight: 300 }}>Disable all access</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setUserMenuAnchor(null); onToast('Resent invite'); }} sx={{ fontSize: 14, fontWeight: 300 }}>Resend invite</MenuItem>
        <MenuItem onClick={() => { setUserMenuAnchor(null); onToast('Sent message'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faEnvelope} style={{ width: 13, height: 13 }} /> Send message</MenuItem>
        <MenuItem onClick={() => { setUserMenuAnchor(null); onToast('History — coming soon'); }} sx={{ fontSize: 14, fontWeight: 300, gap: 1 }}><FontAwesomeIcon icon={faHistory} style={{ width: 13, height: 13 }} /> History</MenuItem>
        <Divider />
        <MenuItem onClick={() => { setUserMenuAnchor(null); onToast('User deleted'); }} sx={{ fontSize: 14, fontWeight: 300, color: ERR, gap: 1 }}><FontAwesomeIcon icon={faTrash} style={{ width: 13, height: 13 }} /> Delete</MenuItem>
      </Menu>

      <EditUserDialog open={editUserOpen} onClose={() => setEditUserOpen(false)} company={team.name} />
      <FeatureAccessDialog open={featOpen} onClose={() => setFeatOpen(false)} name={team.name} isTeam featPerms={perms} onSave={(u) => Object.entries(u).forEach(([k, v]) => onPermChange(team.id, k, v))} />
      <IndexAccessDialog open={indexOpen} onClose={() => setIndexOpen(false)} name={team.name} perms={perms} onPermChange={(d, p) => onPermChange(team.id, d, p)} isTeam />
      {selectedUser && (
        <>
          <FeatureAccessDialog open={userFeatOpen} onClose={() => { setUserFeatOpen(false); setSelectedUser(null); }} name={selectedUser.name} featPerms={perms} onSave={(u) => Object.entries(u).forEach(([k, v]) => onPermChange(team.id, k, v))} />
          <IndexAccessDialog open={userIndexOpen} onClose={() => { setUserIndexOpen(false); setSelectedUser(null); }} name={selectedUser.name} perms={perms} onPermChange={(d, p) => onPermChange(team.id, d, p)} />
        </>
      )}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// View Index pane
// ─────────────────────────────────────────────────────────────────────────────
const EXT_COLORS: Record<string, string> = { pdf: '#D43034', docx: '#2B579A', xlsx: '#217346', pptx: '#D24726' };
function extColor(ext?: string): string { return ext ? (EXT_COLORS[ext] ?? C.textSec) : C.textSec; }

function ViewIndexPane({ perms, onPermChange }: { perms: PermState; onPermChange: (teamId: string, docId: string, p: PermStr) => void }) {
  const [filterMode, setFilterMode] = useState(false);
  const [teamFilter, setTeamFilter] = useState('all');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ f01: true, f02: true });

  const visibleTeams = BUY.filter(t => teamFilter === 'all' || teamFilter === 'buy' || t.id === teamFilter);
  const toggleFolder = useCallback((id: string) => { setExpanded(e => ({ ...e, [id]: !e[id] })); }, []);

  const handlePerm = useCallback((teamId: string, docId: string, p: PermStr) => {
    onPermChange(teamId, docId, p);
    getDescendantIds(docId).forEach(did => onPermChange(teamId, did, p));
  }, [onPermChange]);

  const COL_W = 160;
  const LABEL_W = 360;

  function renderDocRows(pid: string | null, depth: number): React.ReactNode[] {
    const rows: React.ReactNode[] = [];
    DOCS.filter(d => d.pid === pid).forEach(doc => {
      const isFolder = doc.type === 'folder';
      const isRoot = doc.pid === null;
      const isExpanded = expanded[doc.id];
      rows.push(
        <Box key={doc.id} sx={{ display: 'flex', alignItems: 'center', borderBottom: `1px solid ${moondust[100]}`, minHeight: 36, '&:hover': { bgcolor: moondust[50] } }}>
          <Box sx={{ width: LABEL_W, minWidth: LABEL_W, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 0.75, px: 1.5, py: 0.5, pl: `${12 + depth * 24}px`, borderRight: `1px solid ${moondust[200]}` }}>
            {isFolder ? (
              <Box onClick={() => toggleFolder(doc.id)} sx={{ cursor: 'pointer', color: C.textSec, display: 'flex' }}>
                <FontAwesomeIcon icon={isExpanded ? faChevronDown : faChevronRight} style={{ width: 10, height: 10 }} />
              </Box>
            ) : <Box sx={{ width: 12 }} />}
            <FontAwesomeIcon icon={isFolder ? faFolder : faFile} style={{ width: 13, height: 13, color: isFolder ? (isRoot ? '#EF601A' : C.textSec) : extColor(doc.ext), flexShrink: 0 }} />
            <Typography sx={{ fontSize: isRoot ? 13 : 12, fontWeight: isRoot ? 600 : 400, color: C.textPri, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {doc.label}
            </Typography>
          </Box>
          {visibleTeams.map(t => (
            <Box key={t.id} sx={{ width: COL_W, minWidth: COL_W, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: `1px solid ${moondust[200]}`, py: 0.25 }}>
              <PermBar perm={perms[t.id]?.[doc.id] ?? 'hidden'} onChange={(p) => handlePerm(t.id, doc.id, p)} />
            </Box>
          ))}
        </Box>
      );
      if (isFolder && isExpanded) rows.push(...renderDocRows(doc.id, depth + 1));
    });
    return rows;
  }

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ px: 2, py: 1.5, borderBottom: `1px solid ${moondust[200]}`, bgcolor: 'white', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <FormControlLabel
          control={<Switch size="small" checked={filterMode} onChange={(_, v) => setFilterMode(v)} />}
          label={<Typography sx={{ fontSize: 13 }}>What can people and teams access?</Typography>}
          sx={{ m: 0 }}
        />
        {filterMode && (
          <Select size="small" value={teamFilter} onChange={(e) => setTeamFilter(e.target.value as string)} sx={{ minWidth: 200, fontSize: 13, height: 34 }}>
            <MenuItem value="all" sx={{ fontSize: 13 }}>All teams</MenuItem>
            <MenuItem value="buy" sx={{ fontSize: 13 }}>All Buy Side</MenuItem>
            <Divider />
            {BUY.map(t => <MenuItem key={t.id} value={t.id} sx={{ fontSize: 13 }}>{t.name}</MenuItem>)}
          </Select>
        )}
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <Box sx={{ minWidth: LABEL_W + visibleTeams.length * COL_W }}>
          <Box sx={{ display: 'flex', alignItems: 'center', borderBottom: `2px solid ${moondust[200]}`, bgcolor: moondust[50], position: 'sticky', top: 0, zIndex: 2 }}>
            <Box sx={{ width: LABEL_W, minWidth: LABEL_W, flexShrink: 0, px: 1.5, py: 1, borderRight: `1px solid ${moondust[200]}` }}>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: C.textSec }}>Folders &amp; Documents</Typography>
            </Box>
            {visibleTeams.map(t => (
              <Box key={t.id} sx={{ width: COL_W, minWidth: COL_W, flexShrink: 0, px: 1, py: 0.75, borderRight: `1px solid ${moondust[200]}`, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: t.color, flexShrink: 0 }} />
                  <Typography sx={{ fontSize: 12, fontWeight: 500, color: C.textPri, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</Typography>
                </Box>
                <PermBar perm={perms[t.id]?.['__t__'] ?? 'hidden'} onChange={(p) => handlePerm(t.id, '__t__', p)} />
              </Box>
            ))}
          </Box>
          {renderDocRows(null, 0)}
        </Box>
      </Box>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dialogs
// ─────────────────────────────────────────────────────────────────────────────
function WelcomeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: 18, fontWeight: 400 }}>New and improved Access</DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 14, color: C.textSec, lineHeight: 1.6 }}>
          We&apos;ve combined Users and Permissions into a single streamlined workflow. Manage sell-side teams,
          buy-side access groups, and document-level permissions all in one place.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={onClose} sx={{ fontSize: 13 }}>Dismiss</Button>
        <Button variant="contained" onClick={onClose} sx={{ fontSize: 13, bgcolor: P_MAIN, '&:hover': { bgcolor: P_DARK } }}>Get started</Button>
      </DialogActions>
    </Dialog>
  );
}

function GoLiveDialog({ open, onClose, onConfirm }: { open: boolean; onClose: () => void; onConfirm: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: 18, fontWeight: 400 }}>Go live and invite reviewers</DialogTitle>
      <DialogContent>
        <Box sx={{ bgcolor: WARN_BG, border: `1px solid ${WARN_BR}`, color: WARN_TX, borderRadius: '4px', px: 2, py: 1.25, mb: 2, display: 'flex', gap: 1, alignItems: 'flex-start' }}>
          <FontAwesomeIcon icon={faTriangleExclamation} style={{ width: 14, height: 14, marginTop: 2, flexShrink: 0 }} />
          <Typography sx={{ fontSize: 13 }}>Going live will send invitations to all buy-side teams. This action cannot be undone.</Typography>
        </Box>
        {BUY.map(t => (
          <Box key={t.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75, borderBottom: `1px solid ${moondust[100]}` }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: t.color, flexShrink: 0 }} />
            <Typography sx={{ flex: 1, fontSize: 13 }}>{t.name}</Typography>
            <Typography sx={{ fontSize: 12, color: C.textSec }}>{t.members.length} members</Typography>
          </Box>
        ))}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={onClose} sx={{ fontSize: 13 }}>Cancel</Button>
        <Button variant="contained" onClick={onConfirm} sx={{ fontSize: 13, bgcolor: OK_CLR, '&:hover': { bgcolor: '#0d6120' } }}>Go live</Button>
      </DialogActions>
    </Dialog>
  );
}

function ManageRolesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState(0);
  const caps = ['manageDataRoom', 'manageIndex', 'manageAccess', 'uploadDocs', 'viewOnly'];
  const capLabels: Record<string, string> = { manageDataRoom: 'Manage data room', manageIndex: 'Manage index', manageAccess: 'Manage access', uploadDocs: 'Upload docs', viewOnly: 'View only' };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { maxWidth: 860 } }}>
      <DialogTitle sx={{ fontSize: 18, fontWeight: 400 }}>Manage roles</DialogTitle>
      <Box sx={{ px: 3, borderBottom: `1px solid ${moondust[200]}` }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ '& .MuiTab-root': { fontSize: 13, textTransform: 'none', minHeight: 40 } }}>
          <Tab label="Default roles" />
          <Tab label="Custom roles" />
        </Tabs>
      </Box>
      <DialogContent>
        {tab === 0 && (
          <Box sx={{ overflowX: 'auto' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: `200px repeat(${caps.length}, 1fr)`, minWidth: 600 }}>
              <Box sx={{ px: 1, py: 0.75, fontWeight: 600, fontSize: 12, color: C.textSec, borderBottom: `1px solid ${moondust[200]}` }}>Role</Box>
              {caps.map(c => <Box key={c} sx={{ px: 1, py: 0.75, fontSize: 12, fontWeight: 600, color: C.textSec, borderBottom: `1px solid ${moondust[200]}`, textAlign: 'center' }}>{capLabels[c]}</Box>)}
              {ROLES.flatMap(r => [
                <Box key={`${r.id}-name`} sx={{ px: 1, py: 1, borderBottom: `1px solid ${moondust[100]}` }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{r.name}</Typography>
                  <Typography sx={{ fontSize: 11, color: C.textSec }}>{r.desc}</Typography>
                </Box>,
                ...caps.map(c => (
                  <Box key={`${r.id}-${c}`} sx={{ px: 1, py: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: `1px solid ${moondust[100]}` }}>
                    <Switch size="small" checked={!!r.caps[c]} disabled />
                  </Box>
                )),
              ])}
            </Box>
          </Box>
        )}
        {tab === 1 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 6, gap: 2 }}>
            <Typography sx={{ fontSize: 16, fontWeight: 300, color: C.textSec }}>No custom roles yet</Typography>
            <Button variant="outlined" sx={{ fontSize: 13 }}>Add role</Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={onClose} sx={{ fontSize: 13 }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

function FeatureAccessDialog({ open, onClose, name, isTeam, featPerms, onSave }: {
  open: boolean; onClose: () => void; name: string; isTeam?: boolean;
  featPerms?: PermMap; onSave?: (updates: Record<string, string>) => void;
}) {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (open) {
      const init: Record<string, boolean> = {};
      FEATS.forEach(f => { init[f.id] = featPerms?.['feat_' + f.id] === 'on'; });
      setEnabled(init);
    }
  }, [open, featPerms]);

  const handleSave = () => {
    if (onSave) {
      const updates: Record<string, string> = {};
      FEATS.forEach(f => { updates['feat_' + f.id] = enabled[f.id] ? 'on' : 'off'; });
      onSave(updates);
    }
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: 18, fontWeight: 400 }}>Feature access — {name}</DialogTitle>
      <DialogContent>
        {isTeam && (
          <Box sx={{ bgcolor: WARN_BG, border: `1px solid ${WARN_BR}`, color: WARN_TX, borderRadius: '4px', px: 2, py: 1.25, mb: 2, display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            <FontAwesomeIcon icon={faTriangleExclamation} style={{ width: 14, height: 14, marginTop: 2, flexShrink: 0 }} />
            <Typography sx={{ fontSize: 13 }}>This will overwrite individual settings for all members of this team.</Typography>
          </Box>
        )}
        {FEATS.map(f => (
          <Box key={f.id} sx={{ display: 'flex', alignItems: 'center', py: 1.25, borderBottom: `1px solid ${moondust[100]}` }}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{f.label}</Typography>
              <Typography sx={{ fontSize: 12, color: C.textSec }}>{f.desc}</Typography>
            </Box>
            <Switch size="small" checked={!!enabled[f.id]} onChange={(_, v) => setEnabled(s => ({ ...s, [f.id]: v }))} />
          </Box>
        ))}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={onClose} sx={{ fontSize: 13 }}>Cancel</Button>
        <Button variant="contained" onClick={handleSave} sx={{ fontSize: 13, bgcolor: P_MAIN, '&:hover': { bgcolor: P_DARK } }}>Save feature access</Button>
      </DialogActions>
    </Dialog>
  );
}

function IndexAccessDialog({ open, onClose, name, perms, onPermChange, isTeam }: {
  open: boolean; onClose: () => void; name: string; perms: PermMap; onPermChange: (docId: string, p: PermStr) => void; isTeam?: boolean;
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: 18, fontWeight: 400 }}>Index access — {name}</DialogTitle>
      <DialogContent>
        {isTeam && (
          <Box sx={{ bgcolor: WARN_BG, border: `1px solid ${WARN_BR}`, color: WARN_TX, borderRadius: '4px', px: 2, py: 1.25, mb: 2, display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            <FontAwesomeIcon icon={faTriangleExclamation} style={{ width: 14, height: 14, marginTop: 2, flexShrink: 0 }} />
            <Typography sx={{ fontSize: 13 }}>Changes here apply to all members of this team.</Typography>
          </Box>
        )}
        {DOCS.filter(d => d.type === 'folder' && d.pid === null).map(doc => (
          <Box key={doc.id} sx={{ display: 'flex', alignItems: 'center', py: 1, borderBottom: `1px solid ${moondust[100]}` }}>
            <FontAwesomeIcon icon={faFolder} style={{ width: 13, height: 13, color: '#EF601A', marginRight: 8, flexShrink: 0 }} />
            <Typography sx={{ flex: 1, fontSize: 13 }}>{doc.label}</Typography>
            <PermBar perm={perms[doc.id] ?? 'hidden'} onChange={(p) => onPermChange(doc.id, p)} />
          </Box>
        ))}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={onClose} sx={{ fontSize: 13 }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

function EditUserDialog({ open, onClose, company }: { open: boolean; onClose: () => void; company: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Viewer');
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: 18, fontWeight: 400 }}>Edit user</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
        <TextField label="Full name" size="small" value={name} onChange={e => setName(e.target.value)} fullWidth />
        <TextField label="Email" size="small" value={email} onChange={e => setEmail(e.target.value)} fullWidth />
        <TextField label="Company" size="small" value={company} inputProps={{ readOnly: true }} fullWidth />
        <Select size="small" value={role} onChange={e => setRole(e.target.value as string)} fullWidth>
          {ROLES.map(r => <MenuItem key={r.id} value={r.name} sx={{ fontSize: 13 }}>{r.name}</MenuItem>)}
        </Select>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={onClose} sx={{ fontSize: 13 }}>Cancel</Button>
        <Button variant="contained" onClick={onClose} sx={{ fontSize: 13, bgcolor: P_MAIN, '&:hover': { bgcolor: P_DARK } }}>Save</Button>
      </DialogActions>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function AccessPrototype() {
  const [navExpanded, setNavExpanded] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [appSwitcherOpen, setAppSwitcherOpen] = useState(false);

  const [tab, setTab] = useState(0);
  const [mode, setMode] = useState<'prepare' | 'live'>('prepare');
  const [perms, setPerms] = useState<PermState>(initPerms);
  const [savedPerms, setSavedPerms] = useState<PermState>(initPerms);
  const [sellPerms, setSellPerms] = useState<PermState>(initSellPerms);
  const [savedSellPerms, setSavedSellPerms] = useState<PermState>(initSellPerms);

  const [welcomeOpen, setWelcomeOpen] = useState(true);
  const [goLiveOpen, setGoLiveOpen] = useState(false);
  const [manageRolesOpen, setManageRolesOpen] = useState(false);
  const [actionsAnchor, setActionsAnchor] = useState<HTMLElement | null>(null);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const toast = useCallback((msg: string) => {
    const id = ++toastId.current;
    setToasts(t => [...t, { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  const dismissToast = useCallback((id: number) => { setToasts(t => t.filter(x => x.id !== id)); }, []);

  const dirty = JSON.stringify(perms) !== JSON.stringify(savedPerms) || JSON.stringify(sellPerms) !== JSON.stringify(savedSellPerms);

  const handlePermChange = useCallback((teamId: string, docId: string, p: PermStr) => {
    setPerms(prev => ({ ...prev, [teamId]: { ...prev[teamId], [docId]: p } }));
  }, []);

  const handleSellPermChange = useCallback((teamId: string, docId: string, p: PermStr) => {
    setSellPerms(prev => ({ ...prev, [teamId]: { ...prev[teamId], [docId]: p } }));
  }, []);

  const doSave = useCallback(() => {
    setSavedPerms(perms);
    setSavedSellPerms(sellPerms);
    toast('Permissions saved');
  }, [perms, sellPerms, toast]);

  const doDiscard = useCallback(() => {
    setPerms(savedPerms);
    setSellPerms(savedSellPerms);
  }, [savedPerms, savedSellPerms]);

  const menuPaper = { sx: { borderRadius: '4px', border: '1px solid #E0E0E0', boxShadow: '0 5px 5px -3px rgba(0,0,0,.20),0 8px 10px 1px rgba(0,0,0,.14),0 3px 14px 2px rgba(0,0,0,.12)', mt: 0.5 } };

  return (
    <Box
      sx={{ height: '100%', display: 'flex', overflow: 'hidden', bgcolor: 'white' }}
      onClick={() => { setProfileOpen(false); setAppSwitcherOpen(false); }}
    >
      <AccessNav expanded={navExpanded} onToggle={() => setNavExpanded(n => !n)} onAvatarClick={() => { setProfileOpen(o => !o); setAppSwitcherOpen(false); }} />

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
        {/* Top bar */}
        <Box sx={{ height: TOP_H, flexShrink: 0, bgcolor: C.altBg, borderBottom: `1px solid ${moondust[200]}`, display: 'flex', alignItems: 'center', px: 2, gap: 2 }}>
          <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <Box sx={{ width: '100%', maxWidth: 800, height: 36, bgcolor: '#fff', border: `1px solid ${moondust[300]}`, borderRadius: '4px', display: 'flex', alignItems: 'center', px: 1.5, gap: 1 }}>
              <Typography sx={{ flex: 1, fontSize: 13, color: C.textSec }}>Ask or search for anything</Typography>
              <Box sx={{ color: C.textSec, display: 'flex' }}><FontAwesomeIcon icon={faMagnifyingGlass} style={{ width: 14, height: 14 }} /></Box>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
            <Box sx={{ display: 'flex', cursor: 'pointer' }}><DatasiteAiIcon size={34} /></Box>
            <Box onClick={(e) => { e.stopPropagation(); setAppSwitcherOpen(o => !o); setProfileOpen(false); }} sx={{ cursor: 'pointer', color: C.textSec, display: 'flex' }}>
              <FontAwesomeIcon icon={faGrid2} style={{ width: 18, height: 18 }} />
            </Box>
          </Box>
        </Box>

        <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Toolbar */}
            <Box sx={{ height: 56, display: 'flex', alignItems: 'center', px: 3, gap: 2, borderBottom: `1px solid ${moondust[200]}`, bgcolor: 'white', flexShrink: 0 }}>
              <Typography sx={{ fontSize: 20, fontWeight: 400, color: C.textPri }}>Access</Typography>
              {mode === 'prepare' ? (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '5px', px: '10px', py: '3px', borderRadius: '100px', fontSize: 12, border: `1px solid ${WARN_BR}`, bgcolor: WARN_BG, color: WARN_TX }}>
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'currentColor' }} />Prepare mode
                </Box>
              ) : (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '5px', px: '10px', py: '3px', borderRadius: '100px', fontSize: 12, border: `1px solid ${INFO_BR}`, bgcolor: INFO_BG, color: INFO_TX }}>
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'currentColor' }} />Live
                </Box>
              )}
              <Box sx={{ flex: 1 }} />
              {mode === 'prepare' && (
                <Button variant="contained" size="small"
                  sx={{ height: 36, borderRadius: '8px', fontSize: 14, fontWeight: 400, bgcolor: OK_CLR, '&:hover': { bgcolor: '#0d6120' } }}
                  startIcon={<FontAwesomeIcon icon={faPlay} style={{ width: 12, height: 12 }} />}
                  onClick={() => setGoLiveOpen(true)}>
                  Go live
                </Button>
              )}
              <Button variant="outlined" size="small"
                sx={{ height: 36, borderRadius: '8px', fontSize: 14, fontWeight: 400, border: `1px solid ${moondust[300]}`, color: C.textPri, bgcolor: 'white', '&:hover': { bgcolor: moondust[50] } }}
                onClick={() => setManageRolesOpen(true)}>
                Manage roles
              </Button>
              <Button variant="outlined" size="small"
                sx={{ height: 36, borderRadius: '8px', fontSize: 14, fontWeight: 400, border: `1px solid ${moondust[300]}`, color: C.textPri, bgcolor: 'white', '&:hover': { bgcolor: moondust[50] } }}
                endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ width: 11, height: 11 }} />}
                onClick={(e) => { e.stopPropagation(); setActionsAnchor(e.currentTarget); }}>
                Actions
              </Button>
              <Menu anchorEl={actionsAnchor} open={Boolean(actionsAnchor)} onClose={() => setActionsAnchor(null)} PaperProps={menuPaper}>
                <MenuItem onClick={() => { setActionsAnchor(null); toast('Exporting users…'); }} sx={{ fontSize: 14, fontWeight: 300 }}>Export users</MenuItem>
                <MenuItem onClick={() => { setActionsAnchor(null); toast('Exporting permissions…'); }} sx={{ fontSize: 14, fontWeight: 300 }}>Export permissions</MenuItem>
                <Divider />
                <MenuItem onClick={() => { setActionsAnchor(null); toast('Opening help…'); }} sx={{ fontSize: 14, fontWeight: 300 }}>Help</MenuItem>
              </Menu>
            </Box>

            {/* Alert */}
            {mode === 'prepare' ? (
              <Box sx={{ bgcolor: WARN_BG, border: `1px solid ${WARN_BR}`, color: WARN_TX, px: 2, py: 1.25, mx: 2, mt: 1.5, borderRadius: '4px', display: 'flex', gap: 1.25, alignItems: 'flex-start', flexShrink: 0 }}>
                <FontAwesomeIcon icon={faTriangleExclamation} style={{ width: 14, height: 14, marginTop: 2, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 14 }}>You&apos;re in <strong>Prepare mode</strong>. Buy-side teams cannot see the data room yet.</Typography>
              </Box>
            ) : (
              <Box sx={{ bgcolor: INFO_BG, border: `1px solid ${INFO_BR}`, color: INFO_TX, px: 2, py: 1.25, mx: 2, mt: 1.5, borderRadius: '4px', display: 'flex', gap: 1.25, alignItems: 'flex-start', flexShrink: 0 }}>
                <FontAwesomeIcon icon={faCircleInfo} style={{ width: 14, height: 14, marginTop: 2, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 14 }}>The data room is <strong>live</strong>. Buy-side reviewers have been invited.</Typography>
              </Box>
            )}

            {/* Tabs */}
            <Box sx={{ borderBottom: `1px solid ${moondust[200]}`, px: 3, bgcolor: 'white', flexShrink: 0, mt: 1.5 }}>
              <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ minHeight: 44, '& .MuiTab-root': { minHeight: 44, fontSize: 14, textTransform: 'none', color: C.textSec, fontWeight: 400, px: 1.5 }, '& .Mui-selected': { color: `${P_MAIN} !important`, fontWeight: 500 }, '& .MuiTabs-indicator': { bgcolor: P_MAIN } }}>
                <Tab disableRipple label={<Box sx={{ display: 'flex', alignItems: 'center' }}>Sell side<Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 20, minWidth: 20, px: '6px', borderRadius: '100px', bgcolor: moondust[100], fontSize: 11, fontWeight: 400, color: C.textSec, ml: 0.75 }}>{SELL.reduce((a, t) => a + (t.allMembers?.length ?? t.members.length), 0)}</Box></Box>} />
                <Tab disableRipple label={<Box sx={{ display: 'flex', alignItems: 'center' }}>Buy side<Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 20, minWidth: 20, px: '6px', borderRadius: '100px', bgcolor: moondust[100], fontSize: 11, fontWeight: 400, color: C.textSec, ml: 0.75 }}>{BUY.reduce((a, t) => a + t.members.length, 0)}</Box></Box>} />
                <Tab disableRipple label="View index" />
              </Tabs>
            </Box>

            {/* Panes */}
            <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {tab === 0 && (
                <Box sx={{ flex: 1, overflowY: 'auto', p: 3, bgcolor: moondust[50] }}>
                  {SELL.map(t => <SellTeamCard key={t.id} team={t} perms={sellPerms[t.id] ?? {}} onPermChange={handleSellPermChange} onToast={toast} />)}
                </Box>
              )}
              {tab === 1 && (
                <Box sx={{ flex: 1, overflowY: 'auto', p: 3, bgcolor: moondust[50] }}>
                  {BUY.map(t => <BuyTeamCard key={t.id} team={t} perms={perms[t.id] ?? {}} onPermChange={handlePermChange} onToast={toast} />)}
                </Box>
              )}
              {tab === 2 && <ViewIndexPane perms={perms} onPermChange={handlePermChange} />}
            </Box>

            {/* Save bar */}
            <Box sx={{ display: dirty ? 'flex' : 'none', alignItems: 'center', px: 3, py: 1.5, borderTop: `1px solid ${moondust[200]}`, bgcolor: 'white', gap: 3, flexShrink: 0 }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 400, color: C.textPri }}>Unsaved changes</Typography>
                <Typography sx={{ fontSize: 12, color: C.textSec }}>Permissions have been modified</Typography>
              </Box>
              <Button variant="outlined" size="small" sx={{ fontSize: 13, border: `1px solid ${moondust[300]}`, color: C.textPri }} onClick={doDiscard}>Discard</Button>
              <Button variant="contained" size="small" sx={{ fontSize: 13, bgcolor: P_MAIN, '&:hover': { bgcolor: P_DARK } }} onClick={doSave}>Save changes</Button>
            </Box>
          </Box>

          {appSwitcherOpen && <AppSwitcherPopup onClose={() => setAppSwitcherOpen(false)} />}
          {profileOpen && <ProfileMenuPopup onClose={() => setProfileOpen(false)} />}
        </Box>
      </Box>

      <WelcomeDialog open={welcomeOpen} onClose={() => setWelcomeOpen(false)} />
      <GoLiveDialog open={goLiveOpen} onClose={() => setGoLiveOpen(false)} onConfirm={() => { setGoLiveOpen(false); setMode('live'); toast('Room is now live.'); }} />
      <ManageRolesDialog open={manageRolesOpen} onClose={() => setManageRolesOpen(false)} />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </Box>
  );
}
