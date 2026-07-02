import { useLayoutEffect, useRef, useState } from 'react';
import {
  faAngleLeft,
  faArrowRight,
  faBuilding,
  faCalendar,
  faChevronDown,
  faCircleInfo,
  faCloudArrowDown,
  faFilePdf,
  faFont,
  faPenLine,
  faPlus,
  faShareNodes,
  faPalette,
  faThumbtack,
  faTrashCan,
  faUser,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { faCheck } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Slider,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import {
  HaloAlert,
  HaloButton,
  HaloDialog,
  HaloToggleButtonGroup,
} from '~/theme/halo/components';
import { moondust, tanzanite } from '~/theme/halo/theme';
import { DatasitePrototypeShell, homeNavItems } from '~/shared';
import { appLogos } from '~/assets/app-logos';
import {
  ClickAwayListener,
  MenuItem,
  Popper,
  Select,
  Tooltip,
  type SxProps,
} from '@mui/material';

// ── Nav: Home shell with Marketplace selected ────────────────────────────────
const marketplaceNav = homeNavItems.map((item) => ({
  ...item,
  active: item.label === 'Marketplace',
}));

// ── App header ───────────────────────────────────────────────────────────────

function AppHeader({
  version,
  onVersionChange,
}: {
  version: 'v1' | 'v2' | 'v3';
  onVersionChange: (v: 'v1' | 'v2' | 'v3') => void;
}) {
  const src = appLogos['esignature'];
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ bgcolor: 'background.paperAlt' }}
    >
      <Stack direction="row" alignItems="center" gap={2}>
        <Stack direction="row" alignItems="center" gap={1}>
          {src && (
            <Box
              component="img"
              src={src}
              alt="Fill & Sign"
              sx={{ width: 30, height: 30, borderRadius: '4px', objectFit: 'contain' }}
            />
          )}
          <Typography variant="subtitle1" sx={{ color: 'text.primary' }}>
            Fill & Sign
          </Typography>
        </Stack>
        <HaloToggleButtonGroup
          value={version}
          exclusive
          onChange={(_, v) => v && onVersionChange(v as 'v1' | 'v2' | 'v3')}
          options={[
            { value: 'v1', label: 'V1' },
            { value: 'v2', label: 'V2' },
            { value: 'v3', label: 'V3' },
          ]}
        />
      </Stack>

      <Stack direction="row" gap={1.5} alignItems="center">
        <Button
          size="small"
          startIcon={<FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 13 }} />}
          sx={{ textTransform: 'capitalize', color: 'text.secondary' }}
        >
          Learn More
        </Button>
        <Button
          size="small"
          startIcon={<FontAwesomeIcon icon={faThumbtack} style={{ fontSize: 13 }} />}
          sx={{ textTransform: 'capitalize', color: 'text.secondary' }}
        >
          Pin to navigation
        </Button>
        <Button
          size="small"
          startIcon={<FontAwesomeIcon icon={faShareNodes} style={{ fontSize: 13 }} />}
          sx={{ textTransform: 'capitalize', color: 'text.secondary' }}
        >
          Share
        </Button>
      </Stack>
    </Stack>
  );
}

// ── Mock document page ───────────────────────────────────────────────────────

function MockDocumentPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{
      width: 525,
      height: 744,
      bgcolor: isDark ? moondust[900] : '#faf7f2',
      borderRadius: '4px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
      overflow: 'hidden',
      flexShrink: 0,
      position: 'relative',
    }}>
      <Stack sx={{ px: 5, pt: 5, pb: 3 }} spacing={1.5}>
        <Box sx={{ width: 100, height: 6, borderRadius: '3px', bgcolor: isDark ? moondust[600] : moondust[300] }} />
        <Box sx={{ width: '70%', height: 22, borderRadius: '4px', bgcolor: isDark ? moondust[300] : moondust[800] }} />
        <Box sx={{ width: '50%', height: 16, borderRadius: '4px', bgcolor: tanzanite[600] }} />
      </Stack>
      <Box sx={{ mx: 5, height: 280, bgcolor: isDark ? moondust[700] : moondust[200], borderRadius: '4px' }} />
      <Stack sx={{ px: 5, pt: 3 }} spacing={1.25}>
        {[92, 78, 88, 65, 84, 72].map((w, i) => (
          <Box key={i} sx={{ width: `${w}%`, height: 7, borderRadius: '3px', bgcolor: isDark ? moondust[600] : moondust[200] }} />
        ))}
      </Stack>
      <Box sx={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        bgcolor: isDark ? moondust[600] : moondust[700],
        height: 36,
        display: 'flex',
        alignItems: 'center',
        px: 5,
        gap: 3,
      }}>
        <Box sx={{ height: 7, flex: 1, borderRadius: '3px', bgcolor: 'rgba(255,255,255,0.3)' }} />
        <Box sx={{ height: 7, width: 80, borderRadius: '3px', bgcolor: 'rgba(255,255,255,0.3)' }} />
        <Box sx={{ height: 7, width: 60, borderRadius: '3px', bgcolor: 'rgba(255,255,255,0.3)' }} />
      </Box>
    </Box>
  );
}

// ── Static signature placeholders for Daniel Samuels ─────────────────────────

type SignatureStyle = 'type' | 'draw';

const SAVED_SIGNATURES: Array<{
  id: string;
  style: SignatureStyle;
  signature: string;
  initials: string;
}> = [
  { id: 'typed', style: 'type', signature: 'Daniel Samuels', initials: 'DS' },
  { id: 'drawn', style: 'draw', signature: 'Daniel Samuels', initials: 'DS' },
];

// Four font styles offered in the Type tab.
const TYPE_STYLES = [
  {
    id: 'brush',
    label: 'Brush Script',
    fontFamily: '"Brush Script MT", "Lucida Handwriting", cursive',
    fontStyle: 'normal',
    letterSpacing: 0,
  },
  {
    id: 'roundhand',
    label: 'Roundhand',
    fontFamily: '"Snell Roundhand", "Edwardian Script ITC", cursive',
    fontStyle: 'italic',
    letterSpacing: 0,
  },
  {
    id: 'chancery',
    label: 'Chancery',
    fontFamily: '"Apple Chancery", "Monotype Corsiva", cursive',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
  {
    id: 'classic',
    label: 'Classic Italic',
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontStyle: 'italic',
    letterSpacing: 0,
  },
] as const;
type TypeStyleId = typeof TYPE_STYLES[number]['id'];

const DEFAULT_TYPE_STYLE: TypeStyleId = 'brush';

function getTypeStyle(id: TypeStyleId) {
  return TYPE_STYLES.find((s) => s.id === id) ?? TYPE_STYLES[0];
}

// Inline "hand-drawn" signature mark — used to differentiate the second saved
// signature from the typed/cursive one.
function DrawnSignatureMark({ width = 150, height = 24 }: { width?: number; height?: number }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 160 24"
      fill="none"
      style={{ display: 'block' }}
      aria-hidden
    >
      <path
        d="M 4 16 C 4 4 18 2 20 12 C 20 22 8 22 8 14 C 8 8 14 8 18 14 L 22 4 M 22 8 v 1 M 26 20 c 1 -8 7 -8 7 0 M 36 4 v 14 q 4 4 4 0 M 50 20 c 0 -8 8 -10 12 -4 c 2 2 -4 6 -8 4 M 64 16 c 2 -8 6 -8 8 0 M 64 12 h 8 M 76 20 c 2 -6 6 -6 6 -2 c 0 -2 4 -2 4 2 M 90 4 v 16 M 98 20 c -2 -6 4 -12 10 -8 c 4 2 0 6 -4 6 c -4 0 -8 -2 -4 -6 M 116 20 c 2 -8 6 -8 8 0 c 0 -2 4 -2 4 2 M 132 20 c 0 -8 4 -10 8 -8 M 144 16 c 2 -6 6 -6 8 0 M 156 14 c -1 6 -8 8 -10 4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DrawnInitialsMark({ width = 56, height = 24 }: { width?: number; height?: number }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 56 24"
      fill="none"
      style={{ display: 'block' }}
      aria-hidden
    >
      <path
        d="M 4 20 c -2 -16 18 -22 24 -10 c 4 8 -10 14 -16 8 c -2 -2 0 -6 4 -6 M 30 20 c -2 -10 14 -16 22 -8 c 4 4 -10 8 -14 4 c -2 -2 2 -6 6 -4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Auto-fitting text — shrinks fontSize until the text fits its parent on one line.
function FittingText({
  text,
  maxFontSize = 56,
  minFontSize = 18,
  fontFamily,
  fontStyle = 'normal',
  letterSpacing = 0,
  color,
}: {
  text: string;
  maxFontSize?: number;
  minFontSize?: number;
  fontFamily?: string;
  fontStyle?: string;
  letterSpacing?: number;
  color?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [fontSize, setFontSize] = useState(maxFontSize);

  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    const measure = () => {
      const containerWidth = parent.clientWidth - 4;
      if (containerWidth <= 0) return;
      let size = maxFontSize;
      el.style.fontSize = `${size}px`;
      while (el.scrollWidth > containerWidth && size > minFontSize) {
        size -= 1;
        el.style.fontSize = `${size}px`;
      }
      setFontSize(size);
    };

    let rafId = 0;
    const schedule = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };
    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(parent);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [text, fontFamily, fontStyle, letterSpacing, maxFontSize, minFontSize]);

  return (
    <Box
      component="span"
      ref={ref}
      sx={{
        fontSize,
        fontFamily,
        fontStyle,
        letterSpacing,
        color,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        display: 'inline-block',
      }}
    >
      {text || ' '}
    </Box>
  );
}

// Box styled like a small TextField — used to display a drawn signature SVG.
function SignatureBox({
  children,
  sx,
  onClick,
}: {
  children: React.ReactNode;
  sx?: SxProps;
  onClick?: () => void;
}) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        height: 40,
        px: 1.5,
        display: 'flex',
        alignItems: 'center',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        bgcolor: 'background.paper',
        color: 'text.primary',
        overflow: 'hidden',
        cursor: 'pointer',
        textAlign: 'left',
        WebkitAppearance: 'none',
        transition: 'border-color 120ms, box-shadow 120ms',
        '&:hover': { borderColor: 'text.primary' },
        '&:focus': {
          outline: 'none',
          borderColor: 'text.primary',
          boxShadow: (theme) => `inset 0 0 0 1px ${theme.palette.text.primary}`,
        },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

const COLOR_OPTIONS = [
  { id: 'black', value: '#1A1A18' },
  { id: 'blue',  value: '#1D6CDC' },
  { id: 'red',   value: '#D43A2F' },
] as const;
type ColorId = typeof COLOR_OPTIONS[number]['id'];

// ── Fill tab: content types + style options ──────────────────────────────────

type FillTypeId = 'date' | 'cross' | 'name' | 'company' | 'text';

interface FillType {
  id: FillTypeId;
  label: string;
  icon: typeof faCalendar;
  defaultText: () => string;
}

const FILL_TYPES: FillType[] = [
  { id: 'date',    label: 'Date',         icon: faCalendar, defaultText: () => formatToday() },
  { id: 'cross',   label: 'Cross mark',   icon: faXmark,    defaultText: () => '✕' },
  { id: 'name',    label: 'Your name',    icon: faUser,     defaultText: () => 'Daniel Samuels' },
  { id: 'company', label: 'Company name', icon: faBuilding, defaultText: () => 'Datasite' },
  { id: 'text',    label: 'Free text',    icon: faFont,     defaultText: () => 'Text' },
];

function formatToday() {
  const d = new Date();
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

type FillColorMode = 'light' | 'dark' | 'custom';

const FILL_COLOR_MODES: Array<{ id: FillColorMode; label: string; swatch: string }> = [
  { id: 'light',  label: 'Light',  swatch: '#FFFFFF' },
  { id: 'dark',   label: 'Dark',   swatch: '#1A1A18' },
  { id: 'custom', label: 'Custom', swatch: '#D95E36' },
];

const CUSTOM_SWATCHES = [
  '#D95E36', '#2A8C7A', '#4F9B47', '#0E5F2C', '#1B5FBE',
  '#F2986D', '#F2C84B', '#F7E97B', '#B5DBB0', '#A6C8E0',
  '#2C2065', '#B23E94', '#DE3886', '#6B2A30', '#1E3A5F',
  '#B8B1D9', '#F4B7C9', '#F1C3B7', '#C5BE9F', '#C8CAC7',
];

interface FillItem {
  id: string;
  type: FillTypeId | 'sign';
  text: string;
  x: number;
  y: number;
  color: string;
  opacity: number;
  fontFamily?: string;
  fontStyle?: string;
  letterSpacing?: number;
}

function resolveColor(mode: FillColorMode, customColor: string) {
  if (mode === 'light')  return '#FFFFFF';
  if (mode === 'dark')   return '#1A1A18';
  return customColor;
}

// Draggable text overlay placed on the mock document.
function DraggableItem({
  item,
  isSelected,
  onSelect,
  onMove,
  onRemove,
  onStyleClick,
  showToolbar,
}: {
  item: FillItem;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onRemove: (id: string) => void;
  onStyleClick?: (id: string, anchor: HTMLElement) => void;
  showToolbar?: boolean;
}) {
  const dragRef = useRef<{ pointerStartX: number; pointerStartY: number; itemX: number; itemY: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    onSelect(item.id);
    dragRef.current = {
      pointerStartX: e.clientX,
      pointerStartY: e.clientY,
      itemX: item.x,
      itemY: item.y,
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    onMove(item.id, d.itemX + (e.clientX - d.pointerStartX), d.itemY + (e.clientY - d.pointerStartY));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    (e.currentTarget as Element).releasePointerCapture(e.pointerId);
  };

  return (
    <Box
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      sx={{
        position: 'absolute',
        left: item.x,
        top: item.y,
        cursor: 'move',
        userSelect: 'none',
        touchAction: 'none',
        px: 1,
        py: 0.5,
        fontSize: item.fontFamily ? 22 : 14,
        fontWeight: 500,
        fontFamily: item.fontFamily,
        fontStyle: item.fontStyle,
        letterSpacing: item.letterSpacing,
        whiteSpace: 'nowrap',
        color: item.color,
        opacity: item.opacity / 100,
        border: '1px dashed',
        borderColor: isSelected ? 'primary.main' : 'transparent',
        bgcolor: isSelected ? 'rgba(29,108,220,0.08)' : 'transparent',
        '&:hover': { borderColor: isSelected ? 'primary.main' : 'rgba(29,108,220,0.4)' },
      }}
    >
      <span style={{ pointerEvents: 'none' }}>{item.text}</span>
      {isSelected && !onStyleClick && !showToolbar && (
        <IconButton
          size="small"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onRemove(item.id)}
          aria-label="Remove item"
          sx={{
            position: 'absolute',
            top: -10,
            right: -10,
            width: 18,
            height: 18,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            opacity: 1,
            '&:hover': { bgcolor: 'background.paper' },
          }}
        >
          <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
        </IconButton>
      )}
      {isSelected && showToolbar && !onStyleClick && (
        <Box
          onPointerDown={(e) => e.stopPropagation()}
          sx={{
            position: 'absolute', top: 'calc(100% + 6px)', left: '50%',
            transform: 'translateX(-50%)', display: 'flex', alignItems: 'center',
            bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
            borderRadius: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', overflow: 'hidden',
          }}
        >
          <IconButton
            size="small"
            aria-label="Remove item"
            onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
            sx={{ borderRadius: 0, width: 32, height: 32 }}
          >
            <FontAwesomeIcon icon={faTrashCan} style={{ fontSize: 13 }} />
          </IconButton>
        </Box>
      )}
      {/* V3 mode: style + trash toolbar centered below the item */}
      {isSelected && onStyleClick && (
        <Box
          onPointerDown={(e) => e.stopPropagation()}
          sx={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            overflow: 'hidden',
            opacity: 1,
          }}
        >
          <IconButton
            size="small"
            aria-label="Style item"
            onClick={(e) => { e.stopPropagation(); onStyleClick(item.id, e.currentTarget as HTMLElement); }}
            sx={{ borderRadius: 0, width: 32, height: 32 }}
          >
            <FontAwesomeIcon icon={faPalette} style={{ fontSize: 13 }} />
          </IconButton>
          <Box sx={{ width: '1px', height: 20, bgcolor: 'divider' }} />
          <IconButton
            size="small"
            aria-label="Remove item"
            onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
            sx={{ borderRadius: 0, width: 32, height: 32 }}
          >
            <FontAwesomeIcon icon={faTrashCan} style={{ fontSize: 13 }} />
          </IconButton>
        </Box>
      )}
    </Box>
  );
}

// ── Create New Signature dialog ──────────────────────────────────────────────

type SignMode = 'type' | 'draw' | 'upload';

interface CreateSignatureDialogProps {
  open: boolean;
  onClose: () => void;
  colorAsPopover?: boolean;
  onSave?: (signature: string, initials: string) => void;
  title?: string;
}

function CreateSignatureDialog({ open, onClose, colorAsPopover, onSave, title = 'Create New Signature' }: CreateSignatureDialogProps) {
  const [mode, setMode]   = useState<SignMode>('type');
  useLayoutEffect(() => {
    if (open) setMode('type');
  }, [open]);
  const [color, setColor]         = useState<ColorId>('black');
  const [typedSig, setTypedSig]           = useState('Daniel Samuels');
  const [typedInitials, setTypedInitials] = useState('DS');
  const [typeStyleId, setTypeStyleId]     = useState<TypeStyleId>(DEFAULT_TYPE_STYLE);
  const colorValue = COLOR_OPTIONS.find((c) => c.id === color)?.value ?? '#1A1A18';
  const canCreate  = mode === 'type' && typedSig.trim().length > 0 && typedInitials.trim().length > 0;
  const typeStyle  = getTypeStyle(typeStyleId);

  return (
    <HaloDialog
      open={open}
      onClose={onClose}
      title={title}
      actions={
        <>
          <HaloButton variant="outlined" onClick={onClose}>Cancel</HaloButton>
          <HaloButton
            variant="contained"
            disabled={!canCreate}
            onClick={() => { if (canCreate) { onSave?.(typedSig, typedInitials); onClose(); } }}
          >
            Create
          </HaloButton>
        </>
      }
    >

      <Stack spacing={2.5} sx={{ pt: 1 }}>
        {/* Tab selector */}
        <HaloToggleButtonGroup
          value={mode}
          exclusive
          onChange={(_, v) => v && setMode(v as SignMode)}
          fullWidth
          options={[
            { value: 'type',   label: 'Type'   },
            { value: 'draw',   label: 'Draw'   },
            { value: 'upload', label: 'Upload' },
          ]}
        />

        {/* Tab content */}
        {mode === 'type' && (
          <TypeTab
            color={colorValue}
            signature={typedSig}
            initials={typedInitials}
            typeStyle={typeStyle}
            onClearSignature={() => setTypedSig('')}
            onClearInitials={() => setTypedInitials('')}
          />
        )}
        {mode === 'draw'   && <DrawTab />}
        {mode === 'upload' && <UploadTab />}

        {/* Style / color row */}
        {mode === 'type' && (
          <Stack spacing={0}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.66, letterSpacing: '0.15px', color: 'text.secondary', mb: '4px' }}>
              Font family
            </Typography>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Select
                size="small"
                value={typeStyleId}
                onChange={(e) => setTypeStyleId(e.target.value as TypeStyleId)}
                sx={(theme) => ({
                  minWidth: 220,
                  '& .MuiSelect-select': {
                    fontFamily: typeStyle.fontFamily,
                    fontStyle: typeStyle.fontStyle,
                    letterSpacing: typeStyle.letterSpacing,
                    fontSize: 20,
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(25,25,25,0.23)',
                    borderRadius: `${theme.shape.borderRadius}px`,
                  },
                  '&:hover:not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': { borderColor: 'text.primary' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(25,25,25,0.5)', borderWidth: '2px' },
                })}
                MenuProps={{
                  PaperProps: {
                    elevation: 0,
                    sx: (theme) => ({
                      bgcolor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'rgba(25,25,25,0.12)',
                      borderRadius: `${theme.shape.borderRadius}px`,
                      mt: '2px',
                      maxHeight: 320,
                      '& .MuiList-root': { pt: '4px', pb: '8px' },
                      '& .MuiMenuItem-root': {
                        px: '16px', py: '8px',
                        '&:hover': { bgcolor: 'rgba(25,25,25,0.04)' },
                        '&.Mui-selected': { bgcolor: 'rgba(25,25,25,0.08)', '&:hover': { bgcolor: 'rgba(25,25,25,0.12)' } },
                      },
                    }),
                  },
                }}
              >
                {TYPE_STYLES.map((s) => (
                  <MenuItem
                    key={s.id}
                    value={s.id}
                    sx={{ fontFamily: s.fontFamily, fontStyle: s.fontStyle, letterSpacing: s.letterSpacing, fontSize: 20 }}
                  >
                    {typedSig} {typedInitials}
                  </MenuItem>
                ))}
              </Select>
              {!colorAsPopover && <ColorDots color={color} setColor={setColor} />}
            </Stack>
          </Stack>
        )}
        {mode === 'draw' && !colorAsPopover && (
          <Stack direction="row" alignItems="center" justifyContent="flex-start">
            <ColorDots color={color} setColor={setColor} />
          </Stack>
        )}
      </Stack>
    </HaloDialog>
  );
}

// ── Type tab ─────────────────────────────────────────────────────────────────

function ColorDots({
  color,
  setColor,
}: {
  color: ColorId;
  setColor: (c: ColorId) => void;
}) {
  return (
    <Stack direction="row" spacing={1.25}>
      {COLOR_OPTIONS.map((c) => (
        <Box
          key={c.id}
          onClick={() => setColor(c.id)}
          sx={{
            width: 22,
            height: 22,
            borderRadius: '50%',
            bgcolor: c.value,
            cursor: 'pointer',
            outline: color === c.id ? '2px solid' : 'none',
            outlineColor: c.value,
            outlineOffset: 3,
          }}
          aria-label={`Color ${c.id}`}
        />
      ))}
    </Stack>
  );
}

function TypeTab({
  color,
  signature,
  initials,
  typeStyle,
  onClearSignature,
  onClearInitials,
}: {
  color: string;
  signature: string;
  initials: string;
  typeStyle: typeof TYPE_STYLES[number];
  onClearSignature: () => void;
  onClearInitials: () => void;
}) {
  const fittingProps = {
    fontFamily: typeStyle.fontFamily,
    fontStyle: typeStyle.fontStyle,
    letterSpacing: typeStyle.letterSpacing,
    color,
  };
  return (
    <Stack direction="row" spacing={2}>
      <PreviewBox
        label="Type Signature*"
        onClear={onClearSignature}
        flex={2}
      >
        <FittingText text={signature} {...fittingProps} />
      </PreviewBox>
      <PreviewBox
        label="Type Initials*"
        onClear={onClearInitials}
        flex={1}
      >
        <FittingText text={initials} {...fittingProps} maxFontSize={56} minFontSize={20} />
      </PreviewBox>
    </Stack>
  );
}

// ── Draw tab ─────────────────────────────────────────────────────────────────

function DrawTab() {
  return (
    <Stack direction="row" spacing={2}>
      <PreviewBox label="Draw Signature*" onClear={() => {}} flex={2} />
      <PreviewBox label="Draw Initials*"  onClear={() => {}} flex={1} />
    </Stack>
  );
}

// ── Upload tab ───────────────────────────────────────────────────────────────

function UploadTab() {
  return (
    <Stack direction="row" spacing={2}>
      <DropZone primaryLabel="Choose signature" flex={2} />
      <DropZone primaryLabel="Choose initials"   flex={1} />
    </Stack>
  );
}

// ── Shared dialog sub-components ─────────────────────────────────────────────

function PreviewBox({
  label,
  onClear,
  flex,
  children,
}: {
  label: string;
  onClear: () => void;
  flex: number;
  children?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        flex,
        bgcolor: 'background.paperAlt',
        borderRadius: 1,
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 160,
      }}
    >
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {children}
      </Box>
      <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 1, mt: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="caption" color="text.secondary">{label}</Typography>
          <Typography
            component="button"
            variant="caption"
            onClick={onClear}
            sx={{
              border: 'none',
              bgcolor: 'transparent',
              color: 'primary.main',
              cursor: 'pointer',
              p: 0,
              fontWeight: 500,
            }}
          >
            Clear
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}

function DropZone({ primaryLabel, flex }: { primaryLabel: string; flex: number }) {
  return (
    <Box
      sx={{
        flex,
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 1,
        bgcolor: 'background.paperAlt',
        height: 160,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.25,
        px: 2,
        textAlign: 'center',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Drag and drop image
      </Typography>
      <Typography variant="body2" color="text.secondary">Or</Typography>
      <Button variant="outlined" size="small" sx={{ textTransform: 'none' }}>
        {primaryLabel}
      </Button>
    </Box>
  );
}

// ── Configuration Mode screen ────────────────────────────────────────────────

function ConfigurationMode() {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Fill tab state
  const [items, setItems]                 = useState<FillItem[]>([]);
  const [selectedItemId, setSelectedItem] = useState<string | null>(null);
  const [colorMode, setColorMode]         = useState<FillColorMode>('dark');
  const [customColor, setCustomColor]     = useState<string>(CUSTOM_SWATCHES[0]);
  const [opacity, setOpacity]             = useState<number>(100);
  const [swatchAnchor, setSwatchAnchor]   = useState<HTMLElement | null>(null);

  // Sign tab — global opacity applied to signature rows.
  const [signOpacity, setSignOpacity]     = useState<number>(100);

  const activeColor   = resolveColor(colorMode, customColor);
  const selectedItem  = items.find((i) => i.id === selectedItemId) ?? null;
  const fillNextId    = useRef(0);

  const addFillItem = (type: FillType) => {
    fillNextId.current += 1;
    const id = `${type.id}-${fillNextId.current}`;
    // Stagger drops so multiple items don't stack on each other.
    const offset = items.length * 18;
    const newItem: FillItem = {
      id,
      type: type.id,
      text: type.defaultText(),
      x: 64 + offset,
      y: 80 + offset,
      color: activeColor,
      opacity,
    };
    setItems((prev) => [...prev, newItem]);
    setSelectedItem(id);
  };

  const updateSelectedItem = (patch: Partial<FillItem>) => {
    if (!selectedItemId) return;
    setItems((prev) => prev.map((i) => (i.id === selectedItemId ? { ...i, ...patch } : i)));
  };

  const moveItem = (id: string, x: number, y: number) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, x, y } : i)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (selectedItemId === id) setSelectedItem(null);
  };

  // Editing controls update the selected item live + remember as default.
  const handleColorMode = (mode: FillColorMode) => {
    setColorMode(mode);
    updateSelectedItem({ color: resolveColor(mode, customColor) });
  };
  const handleCustomColor = (swatch: string) => {
    setCustomColor(swatch);
    setColorMode('custom');
    updateSelectedItem({ color: swatch });
  };
  const handleOpacity = (val: number) => {
    setOpacity(val);
    updateSelectedItem({ opacity: val });
  };

  // When an item is selected, controls reflect that item.
  const effectiveColorMode: FillColorMode = selectedItem
    ? (selectedItem.color === '#FFFFFF'
        ? 'light'
        : selectedItem.color === '#1A1A18'
          ? 'dark'
          : 'custom')
    : colorMode;
  const effectiveCustomColor = selectedItem && effectiveColorMode === 'custom' ? selectedItem.color : customColor;
  const effectiveOpacity     = selectedItem?.opacity ?? opacity;

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px 1fr' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>

      {/* ── Left panel ── */}
      <Box sx={{
        bgcolor: 'background.paper',
        borderRadius: '16px',
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        height: '100%',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
          <Chip size="small" label="Unlimited signatures" sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }} />
          <IconButton size="small">
            <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>

        {/* Uploaded file row */}
        <HaloAlert
          severity="info"
          icon={<FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 14, color: theme.palette.error.main }} />}
          action={
            <IconButton size="small" sx={{ p: 0.5 }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
            </IconButton>
          }
          sx={{ flexShrink: 0 }}
        >
          DataTrainWorkshops.pdf
        </HaloAlert>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{ minHeight: 'auto', borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
        >
          <Tab
            icon={<FontAwesomeIcon icon={faFont} style={{ fontSize: 12 }} />}
            iconPosition="start"
            label="Sign"
            sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
          />
          <Tab
            icon={<FontAwesomeIcon icon={faPenLine} style={{ fontSize: 12 }} />}
            iconPosition="start"
            label="Fill"
            sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
          />
        </Tabs>

        {/* Sign tab content */}
        {activeTab === 0 && (
          <Stack spacing={1.25} sx={{ flexShrink: 0 }}>
            {/* Column headers */}
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Typography variant="caption" sx={{ flex: 1, color: 'text.secondary' }}>
                Signature
              </Typography>
              <Typography variant="caption" sx={{ width: 96, color: 'text.secondary' }}>
                Initials
              </Typography>
              <Box sx={{ width: 28, flexShrink: 0 }} />
            </Stack>

            {SAVED_SIGNATURES.map((sig) => {
              const isDrawn = sig.style === 'draw';
              const brush = getTypeStyle('brush');
              const cursiveSx = {
                fontFamily: brush.fontFamily,
                fontStyle: brush.fontStyle,
                letterSpacing: brush.letterSpacing,
                fontSize: 18,
              };

              const rowOpacity = signOpacity / 100;
              return (
                <Stack key={sig.id} direction="row" spacing={1.5} alignItems="center">
                  {isDrawn ? (
                    <SignatureBox sx={{ flex: 1, '& svg': { opacity: rowOpacity } }}>
                      <DrawnSignatureMark />
                    </SignatureBox>
                  ) : (
                    <TextField
                      size="small"
                      value={sig.signature}
                      InputProps={{
                        readOnly: true,
                        sx: { ...cursiveSx, cursor: 'pointer', '& input': { cursor: 'pointer', opacity: rowOpacity } },
                      }}
                      sx={{ flex: 1 }}
                    />
                  )}
                  {isDrawn ? (
                    <SignatureBox sx={{ width: 96, '& svg': { opacity: rowOpacity } }}>
                      <DrawnInitialsMark />
                    </SignatureBox>
                  ) : (
                    <TextField
                      size="small"
                      value={sig.initials}
                      InputProps={{
                        readOnly: true,
                        sx: { ...cursiveSx, cursor: 'pointer', '& input': { cursor: 'pointer', opacity: rowOpacity } },
                      }}
                      sx={{ width: 96 }}
                    />
                  )}
                  <IconButton size="small" aria-label="Remove signature" sx={{ width: 28, height: 28, color: 'text.secondary' }}>
                    <FontAwesomeIcon icon={faTrashCan} style={{ fontSize: 14 }} />
                  </IconButton>
                </Stack>
              );
            })}

            {/* New Signature button */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 0.5 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                sx={{ textTransform: 'capitalize' }}
                onClick={() => setDialogOpen(true)}
              >
                New Signature
              </Button>
            </Box>

            {/* Opacity */}
            <Stack spacing={0.5} sx={{ pt: 1 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>Opacity</Typography>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 16 }}>0</Typography>
                <Slider
                  value={signOpacity}
                  onChange={(_, v) => setSignOpacity(Array.isArray(v) ? v[0] : v)}
                  min={0}
                  max={100}
                  sx={{ flex: 1 }}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 24, textAlign: 'right' }}>
                  {signOpacity}
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        )}

        {/* Fill tab content */}
        {activeTab === 1 && (
          <Stack spacing={1.5} sx={{ flexShrink: 0 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Click a content type to drop it onto the document. Drag to position.
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1 }}>
              {FILL_TYPES.map((t) => (
                <Button
                  key={t.id}
                  fullWidth
                  variant="outlined"
                  size="small"
                  startIcon={<FontAwesomeIcon icon={t.icon} style={{ fontSize: 13 }} />}
                  onClick={() => addFillItem(t)}
                  sx={{
                    justifyContent: 'flex-start',
                    textTransform: 'none',
                    color: 'text.primary',
                    borderColor: 'divider',
                    py: 0.75,
                  }}
                >
                  {t.label}
                </Button>
              ))}
            </Box>

            {/* Color */}
            <Stack spacing={0.5}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>Color</Typography>
              <Select
                size="small"
                value={effectiveColorMode}
                onChange={(e) => handleColorMode(e.target.value as FillColorMode)}
                renderValue={(value) => {
                  const m = FILL_COLOR_MODES.find((mm) => mm.id === value)!;
                  const swatch = m.id === 'custom' ? effectiveCustomColor : m.swatch;
                  return (
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box sx={{
                        width: 18, height: 18, borderRadius: '50%',
                        bgcolor: swatch,
                        border: '1px solid', borderColor: 'divider',
                      }} />
                      <Typography variant="body2">{m.label}</Typography>
                    </Stack>
                  );
                }}
              >
                {FILL_COLOR_MODES.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%' }}>
                      <Box sx={{
                        width: 18, height: 18, borderRadius: '50%',
                        bgcolor: m.id === 'custom' ? effectiveCustomColor : m.swatch,
                        border: '1px solid', borderColor: 'divider',
                      }} />
                      <Typography variant="body2" sx={{ flex: 1 }}>{m.label}</Typography>
                      {m.id === 'custom' && (
                        <Tooltip title="Color Picker" placement="right" arrow>
                          <IconButton
                            size="small"
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSwatchAnchor((current) => (current ? null : (e.currentTarget as HTMLElement)));
                            }}
                            sx={{
                              width: 22, height: 22, p: 0,
                              bgcolor: effectiveCustomColor,
                              color: 'common.white',
                              border: '1px solid',
                              borderColor: 'rgba(0,0,0,0.12)',
                              '&:hover': { bgcolor: effectiveCustomColor, opacity: 0.9 },
                            }}
                          >
                            <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 9 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </MenuItem>
                ))}
              </Select>

              <Popper
                open={Boolean(swatchAnchor)}
                anchorEl={swatchAnchor}
                placement="right-start"
                modifiers={[{ name: 'offset', options: { offset: [0, 12] } }]}
                sx={{ zIndex: 1400 }}
              >
                <ClickAwayListener onClickAway={() => setSwatchAnchor(null)}>
                  <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    gap: 1,
                    p: 1.5,
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1.5,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                  }}>
                    {CUSTOM_SWATCHES.map((swatch) => {
                      const isPicked = effectiveCustomColor === swatch;
                      return (
                        <Box
                          key={swatch}
                          onClick={() => { handleCustomColor(swatch); setSwatchAnchor(null); }}
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '8px',
                            bgcolor: swatch,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'common.white',
                            border: isPicked ? '2px solid' : '1px solid',
                            borderColor: isPicked ? 'text.primary' : 'rgba(0,0,0,0.08)',
                          }}
                        >
                          {isPicked && <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />}
                        </Box>
                      );
                    })}
                  </Box>
                </ClickAwayListener>
              </Popper>
            </Stack>

            {/* Opacity */}
            <Stack spacing={0.5}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>Opacity</Typography>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 16 }}>0</Typography>
                <Slider
                  value={effectiveOpacity}
                  onChange={(_, v) => handleOpacity(Array.isArray(v) ? v[0] : v)}
                  min={0}
                  max={100}
                  sx={{ flex: 1 }}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 24, textAlign: 'right' }}>
                  {effectiveOpacity}
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        )}

        <CreateSignatureDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
        />

        <Box sx={{ flex: 1 }} />
      </Box>

      {/* ── Right panel — document viewer ── */}
      <Box sx={{
        bgcolor: 'background.paperAlt',
        borderRadius: '16px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}>
        {/* Toolbar */}
        <Stack
          direction="row"
          alignItems="center"
          gap={1}
          sx={{
            px: 2.5,
            height: 58,
            flexShrink: 0,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            borderRadius: '16px 16px 0 0',
          }}
        >
          <Chip
            size="small"
            label="Uploaded Document"
            sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
          />
          <Button
            size="small"
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
            sx={{
              textTransform: 'none',
              color: 'text.secondary',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '4px',
              px: 1,
              minWidth: 0,
              fontSize: 12,
            }}
          >
            100%
          </Button>
          <Box sx={{ flex: 1 }} />
          <HaloButton
            variant="contained"
            size="small"
            startIcon={<FontAwesomeIcon icon={faCloudArrowDown} style={{ fontSize: 12 }} />}
          >
            Download
          </HaloButton>
        </Stack>

        {/* Document pages */}
        <Stack alignItems="center" spacing={3} sx={{ flex: 1, overflowY: 'auto', py: 3 }}>
          <Box
            sx={{ position: 'relative', display: 'inline-block' }}
            onPointerDown={(e) => {
              // Clicking the document background deselects.
              if (e.target === e.currentTarget) setSelectedItem(null);
            }}
          >
            <MockDocumentPage />
            {items.map((item) => (
              <DraggableItem
                key={item.id}
                item={item}
                isSelected={selectedItemId === item.id}
                onSelect={setSelectedItem}
                onMove={moveItem}
                onRemove={removeItem}
              />
            ))}
          </Box>
          <MockDocumentPage />
        </Stack>
      </Box>
    </Box>
  );
}

// ── V2 Post-download success screen ──────────────────────────────────────────

const MY_DOCUMENTS_RECENT = [
  { name: 'Project_Falcon_NDA.pdf',          date: 'May 20' },
  { name: 'LOI_BlueSky_Ventures_Final.pdf',  date: 'May 19' },
  { name: 'Engagement_Letter_Q2_2026.pdf',   date: 'May 17' },
  { name: 'Subscription_Agreement_v3.pdf',   date: 'May 14' },
  { name: 'Board_Consent_Resolutions.pdf',   date: 'May 12' },
];

const V2_NEXT_APPS = [
  {
    key: 'cim-summary',
    name: 'CIM Summary',
    valueProp: 'Drop in a CIM and choose your analysis lens. Surface key metrics, highlight potential risks, and flag gaps.',
  },
  {
    key: 'deep-research',
    name: 'Blueflame Research',
    valueProp: 'Perform in-depth investment research with a simple prompt. Powered by Blueflame AI.',
  },
  {
    key: 'similar-companies',
    name: 'Similar Companies',
    valueProp: "Unlock proprietary private market data and quickly find lookalike companies with Grata's AI.",
  },
] as const;

function DownloadSuccessScreenV2({ onNew }: { onNew: () => void }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px 1fr' },
      gap: 2,
      height: '100%',
      pt: 2,
    }}>
      {/* ── Left panel ── */}
      <Stack spacing={2} sx={{ height: '100%', overflow: 'hidden' }}>
        {/* Uploader card — success state */}
        <Box sx={{ bgcolor: 'background.paper', borderRadius: '16px', p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Chip size="small" label="Unlimited signatures" sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }} />
            <IconButton size="small">
              <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
            </IconButton>
          </Stack>

          <Box sx={{
            minHeight: 240,
            border: `1.5px dashed ${theme.palette.text.primary}`,
            borderRadius: 2,
            bgcolor: isDark ? alpha(moondust[900], 0.4) : moondust[50],
            display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2,
          }}>
            <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', maxWidth: 240 }}>
              <Box sx={{
                width: 44, height: 44, borderRadius: '50%',
                border: '2px solid', borderColor: 'success.main',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'success.main',
              }}>
                <FontAwesomeIcon icon={faCheck} style={{ fontSize: 18 }} />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                DataTrainWorkshops.pdf signed.
              </Typography>
              <HaloButton
                variant="contained"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 13 }} />}
                onClick={onNew}
              >
                New document
              </HaloButton>
              <Typography variant="caption" color="text.secondary">
                Drag and drop a PDF file up to 50MB
              </Typography>
            </Stack>
          </Box>
        </Box>

        {/* Recently signed — PDFs from My Documents */}
        <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', bgcolor: 'background.paper', borderRadius: '16px', p: 3 }}>
          <Stack spacing={0.5} sx={{ mb: 2, flexShrink: 0 }}>
            <Typography variant="subtitle1">Recently signed</Typography>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <FontAwesomeIcon icon={faUser} style={{ fontSize: 10, color: theme.palette.text.secondary }} />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>From My Documents</Typography>
            </Stack>
          </Stack>
          <Stack spacing={0.5} sx={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
            {MY_DOCUMENTS_RECENT.map(({ name, date }) => (
              <Box key={name} sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                px: 1.5, py: 1.25, borderRadius: 2,
                cursor: 'pointer',
                transition: 'background 120ms ease-out',
                '&:hover': { bgcolor: isDark ? moondust[800] : moondust[50] },
              }}>
                <FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 14, color: theme.palette.error.main, flexShrink: 0 }} />
                <Typography variant="body2" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', flexShrink: 0 }}>{date}</Typography>
              </Box>
            ))}
          </Stack>
          {/* See all link */}
          <Box
            component="button"
            type="button"
            sx={{
              display: 'flex', alignItems: 'center',
              alignSelf: 'flex-end',
              mt: 1.5,
              bgcolor: 'transparent', border: 'none',
              p: 0,
              cursor: 'pointer',
              fontFamily: 'inherit',
              '&:hover': { opacity: 0.8 },
            }}
          >
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 500 }}>See all in My Documents</Typography>
          </Box>
        </Box>
      </Stack>

      {/* ── Right panel — app discovery ── */}
      <Box sx={{
        bgcolor: 'background.paper',
        borderRadius: '16px',
        p: 4,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        textAlign: 'center',
      }}>
        {/* Centered header */}
        <Stack spacing={1.5} alignItems="center" sx={{ maxWidth: 480 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            Built for the whole deal
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
            Datasite has tools for every stage, from target research to execution. Here's what else is in your toolkit.
          </Typography>
        </Stack>

        {/* 3-column app grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 300px)', gap: 2.5 }}>
          {V2_NEXT_APPS.map(({ key, name, valueProp }) => {
            const src = appLogos[key as keyof typeof appLogos];
            return (
              <Box
                key={key}
                sx={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: 1.5, p: 2.5, borderRadius: 3,
                  bgcolor: isDark ? moondust[800] : moondust[50],
                  cursor: 'pointer', textAlign: 'center',
                  transition: 'background 150ms ease-out',
                  '&:hover': { bgcolor: isDark ? moondust[700] : moondust[100] },
                }}
              >
                {src && (
                  <Box component="img" src={src} alt={name}
                    sx={{ width: 52, height: 52, borderRadius: '12px', objectFit: 'contain' }}
                  />
                )}
                <Stack spacing={0.75} alignItems="center">
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>{valueProp}</Typography>
                </Stack>
              </Box>
            );
          })}
        </Box>

        {/* Browse marketplace link */}
        <Box
          component="button"
          type="button"
          sx={{
            display: 'flex', alignItems: 'center',
            bgcolor: 'transparent', border: 'none',
            p: 0, cursor: 'pointer',
            fontFamily: 'inherit',
            '&:hover': { opacity: 0.8 },
          }}
        >
          <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 500 }}>Browse Marketplace</Typography>
        </Box>
      </Box>
    </Box>
  );
}

// ── V2 Configuration Mode — unified panel ────────────────────────────────────

type V2Sig = { id: string; signature: string; initials: string };

function ConfigurationModeV2() {
  const theme = useTheme();
  const [dialogOpen, setDialogOpen]       = useState(false);
  const [sigs, setSigs]                   = useState<V2Sig[]>([]);
  const [items, setItems]                 = useState<FillItem[]>([]);
  const [showSuccess, setShowSuccess]     = useState(false);
  const [selectedItemId, setSelectedItem] = useState<string | null>(null);
  const [styleAnchor, setStyleAnchor]     = useState<HTMLElement | null>(null);
  const [styledItemId, setStyledItemId]   = useState<string | null>(null);
  const fillNextId                        = useRef(0);
  const brush      = getTypeStyle('brush');
  const styledItem = items.find((i) => i.id === styledItemId) ?? null;

  const handleSaveSignature = (signature: string, initials: string) => {
    setSigs((prev) => [...prev, { id: `sig-${Date.now()}`, signature, initials }]);
  };

  const patchItem = (id: string, patch: Partial<FillItem>) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const addItem = (type: FillItem['type'], overrides: Partial<FillItem> = {}) => {
    fillNextId.current += 1;
    const id     = `v2-${type}-${fillNextId.current}`;
    const offset = items.length * 18;
    const defaultText =
      type === 'date'    ? formatToday()    :
      type === 'sign'    ? 'Daniel Samuels' :
      type === 'cross'   ? '✕'              :
      type === 'company' ? 'Datasite'       : 'Text';
    setItems((prev) => [...prev, {
      id, type,
      text: defaultText,
      x: 64 + offset, y: 80 + offset,
      color: '#1A1A18', opacity: 100,
      ...(type === 'sign' ? { fontFamily: brush.fontFamily, fontStyle: brush.fontStyle, letterSpacing: brush.letterSpacing } : {}),
      ...overrides,
    }]);
    setSelectedItem(id);
  };

  const moveItem = (id: string, x: number, y: number) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, x, y } : i)));

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (selectedItemId === id) setSelectedItem(null);
    if (styledItemId === id) { setStyledItemId(null); setStyleAnchor(null); }
  };

  if (showSuccess) {
    return <DownloadSuccessScreenV2 onNew={() => { setShowSuccess(false); setItems([]); setSigs([]); }} />;
  }

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px 1fr' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>

      {/* ── Left panel ── */}
      <Box sx={{
        bgcolor: 'background.paper',
        borderRadius: '16px',
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        height: '100%',
        overflow: 'hidden',
      }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
          <Chip size="small" label="Unlimited signatures" sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }} />
          <IconButton size="small">
            <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>

        <HaloAlert
          severity="info"
          icon={<FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 14, color: theme.palette.error.main }} />}
          action={
            <IconButton size="small" sx={{ p: 0.5 }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
            </IconButton>
          }
          sx={{ flexShrink: 0 }}
        >
          DataTrainWorkshops.pdf
        </HaloAlert>

        {/* ── Fill Options ── */}
        <Typography variant="overline" sx={{ color: 'text.secondary', lineHeight: 1, flexShrink: 0 }}>
          Fill Options
        </Typography>

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, flexShrink: 0 }}>
          {([
            { type: 'date'    as const, icon: faCalendar, label: 'Date',         sub: formatToday() },
            { type: 'text'    as const, icon: faFont,     label: 'Free text',    sub: 'Type anything' },
            { type: 'company' as const, icon: faBuilding, label: 'Company name', sub: 'Datasite' },
            { type: 'cross'   as const, icon: faXmark,    label: 'Cross mark',   sub: 'Check boxes' },
          ] as const).map(({ type, icon, label, sub }) => (
            <Box
              key={type}
              component="button"
              type="button"
              onClick={() => addItem(type)}
              sx={{
                display: 'flex', alignItems: 'center', gap: 1,
                px: 1.25, py: 1,
                border: '1px solid', borderColor: 'divider',
                borderRadius: 1.5,
                bgcolor: 'transparent',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'inherit',
                WebkitAppearance: 'none',
                transition: 'border-color 120ms, background-color 120ms',
                '&:hover': { borderColor: 'text.primary', bgcolor: 'action.hover' },
              }}
            >
              <Box sx={{
                width: 28, height: 28, borderRadius: 1, flexShrink: 0,
                bgcolor: 'action.selected',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'text.secondary',
              }}>
                <FontAwesomeIcon icon={icon} style={{ fontSize: 13 }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.3, fontSize: 12 }}>{label}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>{sub}</Typography>
              </Box>
            </Box>
          ))}
        </Box>

        <Divider sx={{ my: 1 }} />

        {/* ── Your Signatures ── */}
        <Typography variant="overline" sx={{ color: 'text.secondary', lineHeight: 1, flexShrink: 0 }}>
          Your Signatures
        </Typography>

        {sigs.length === 0 ? (
          <Box sx={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            py: 3, px: 2, textAlign: 'center',
            flexShrink: 0,
          }}>
            <Box sx={{
              width: 40, height: 40, borderRadius: '50%',
              bgcolor: 'action.selected',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'text.secondary', mb: 1.5,
            }}>
              <FontAwesomeIcon icon={faPenLine} style={{ fontSize: 18 }} />
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>No signatures yet</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.5 }}>
              Create a signature to sign documents quickly
            </Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
              sx={{ textTransform: 'none' }}
              onClick={() => setDialogOpen(true)}
            >
              Create signature
            </Button>
          </Box>
        ) : (
          <Stack spacing={1.25} sx={{ flexShrink: 0 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Typography variant="caption" sx={{ flex: 1, color: 'text.secondary' }}>Signature</Typography>
              <Typography variant="caption" sx={{ width: 96, color: 'text.secondary' }}>Initials</Typography>
              <Box sx={{ width: 28, flexShrink: 0 }} />
            </Stack>

            {sigs.map((sig) => {
              const cursiveSx = {
                fontFamily:    brush.fontFamily,
                fontStyle:     brush.fontStyle,
                letterSpacing: brush.letterSpacing,
                fontSize: 18,
              };
              return (
                <Stack key={sig.id} direction="row" spacing={1.5} alignItems="center">
                  <TextField
                    size="small"
                    value={sig.signature}
                    onClick={() => {
                      fillNextId.current += 1;
                      const id = `v2-sign-${fillNextId.current}`;
                      const offset = items.length * 18;
                      setItems((prev) => [...prev, { id, type: 'sign', text: sig.signature, x: 64 + offset, y: 80 + offset, color: '#1A1A18', opacity: 100, fontFamily: brush.fontFamily, fontStyle: brush.fontStyle, letterSpacing: brush.letterSpacing }]);
                      setSelectedItem(id);
                    }}
                    InputProps={{ readOnly: true, sx: { ...cursiveSx, cursor: 'pointer', '& input': { cursor: 'pointer' } } }}
                    sx={{ flex: 1 }}
                  />
                  <TextField
                    size="small"
                    value={sig.initials}
                    onClick={() => {
                      fillNextId.current += 1;
                      const id = `v2-sign-init-${fillNextId.current}`;
                      const offset = items.length * 18;
                      setItems((prev) => [...prev, { id, type: 'sign', text: sig.initials, x: 64 + offset, y: 80 + offset, color: '#1A1A18', opacity: 100, fontFamily: brush.fontFamily, fontStyle: brush.fontStyle, letterSpacing: brush.letterSpacing }]);
                      setSelectedItem(id);
                    }}
                    InputProps={{ readOnly: true, sx: { ...cursiveSx, cursor: 'pointer', '& input': { cursor: 'pointer' } } }}
                    sx={{ width: 96 }}
                  />
                  <IconButton size="small" aria-label="Remove signature"
                    onClick={() => setSigs((prev) => prev.filter((s) => s.id !== sig.id))}
                    sx={{ width: 28, height: 28, color: 'text.secondary' }}>
                    <FontAwesomeIcon icon={faTrashCan} style={{ fontSize: 14 }} />
                  </IconButton>
                </Stack>
              );
            })}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 0.5 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                sx={{ textTransform: 'none' }}
                onClick={() => setDialogOpen(true)}
              >
                Create signature
              </Button>
            </Box>
          </Stack>
        )}

        <Box sx={{ flex: 1 }} />

        <CreateSignatureDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Create signature"
          colorAsPopover
          onSave={handleSaveSignature}
        />
      </Box>

      {/* ── Right panel — document viewer ── */}
      <Box sx={{
        bgcolor: 'background.paperAlt',
        borderRadius: '16px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}>
        <Stack
          direction="row"
          alignItems="center"
          gap={1}
          sx={{
            px: 2.5,
            height: 58,
            flexShrink: 0,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            borderRadius: '16px 16px 0 0',
          }}
        >
          <Chip size="small" label="Uploaded Document" sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }} />
          <Button
            size="small"
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
            sx={{
              textTransform: 'none',
              color: 'text.secondary',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '4px',
              px: 1,
              minWidth: 0,
              fontSize: 12,
            }}
          >
            100%
          </Button>
          <Box sx={{ flex: 1 }} />
          <HaloButton
            variant="contained"
            size="small"
            disabled={items.length === 0}
            startIcon={<FontAwesomeIcon icon={faCloudArrowDown} style={{ fontSize: 12 }} />}
            onClick={() => setShowSuccess(true)}
          >
            Download
          </HaloButton>
        </Stack>

        <Stack alignItems="center" spacing={3} sx={{ flex: 1, overflowY: 'auto', py: 3 }}>
          <Box
            sx={{ position: 'relative', display: 'inline-block' }}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) { setSelectedItem(null); setStyleAnchor(null); }
            }}
          >
            <MockDocumentPage />
            {items.map((item) => (
              <DraggableItem
                key={item.id}
                item={item}
                isSelected={selectedItemId === item.id}
                onSelect={(id) => { setSelectedItem(id); if (id !== styledItemId) setStyleAnchor(null); }}
                onMove={moveItem}
                onRemove={removeItem}
                onStyleClick={(id, el) => { setStyledItemId(id); setStyleAnchor((cur) => (cur ? null : el)); }}
              />
            ))}

            {/* Style popper */}
            <Popper
              open={Boolean(styleAnchor) && Boolean(styledItem)}
              anchorEl={styleAnchor}
              placement="bottom"
              modifiers={[{ name: 'offset', options: { offset: [0, 8] } }]}
              sx={{ zIndex: 1300 }}
            >
              <ClickAwayListener onClickAway={() => setStyleAnchor(null)}>
                <Box sx={{
                  width: 200, p: 1.5,
                  bgcolor: 'background.paper',
                  border: '1px solid', borderColor: 'divider',
                  borderRadius: 1.5, boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                }}>
                  {/* Color swatches */}
                  <>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.75 }}>Color</Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 0.75, mb: 1.5 }}>
                      {['#1A1A18', '#FFFFFF', ...CUSTOM_SWATCHES.slice(0, 8)].map((color) => {
                          const isPicked = styledItem?.color === color;
                          return (
                            <Box
                              key={color}
                              onClick={() => styledItemId && patchItem(styledItemId, { color })}
                              sx={{
                                width: 28, height: 28, borderRadius: 1, bgcolor: color,
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                border: isPicked ? '2px solid' : '1px solid',
                                borderColor: isPicked ? 'primary.main' : 'rgba(0,0,0,0.1)',
                              }}
                            >
                              {isPicked && <FontAwesomeIcon icon={faCheck} style={{ fontSize: 11, color: color === '#FFFFFF' ? '#1A1A18' : '#FFFFFF' }} />}
                            </Box>
                          );
                        })}
                      </Box>
                  </>
                  {/* Opacity */}
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>Opacity</Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Slider
                      value={styledItem?.opacity ?? 100}
                      onChange={(_, v) => styledItemId && patchItem(styledItemId, { opacity: Array.isArray(v) ? v[0] : v })}
                      min={0} max={100} size="small" sx={{ flex: 1 }}
                    />
                    <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 28, textAlign: 'right' }}>
                      {styledItem?.opacity ?? 100}
                    </Typography>
                  </Stack>
                </Box>
              </ClickAwayListener>
            </Popper>
          </Box>
          <MockDocumentPage />
        </Stack>
      </Box>
    </Box>
  );
}

// ── V3 constants ─────────────────────────────────────────────────────────────

const FILL_TYPES_V3 = [
  { id: 'date' as FillTypeId,    label: 'Date',         description: formatToday(),        icon: faCalendar, defaultText: () => formatToday() },
  { id: 'cross' as FillTypeId,   label: 'Cross mark',   description: 'Use to check boxes', icon: faXmark,    defaultText: () => '✕' },
  { id: 'name' as FillTypeId,    label: 'Your name',    description: 'Daniel Samuels',     icon: faUser,     defaultText: () => 'Daniel Samuels' },
  { id: 'company' as FillTypeId, label: 'Company name', description: 'Datasite',           icon: faBuilding, defaultText: () => 'Datasite' },
  { id: 'text' as FillTypeId,    label: 'Free text',    description: 'Type anything',      icon: faFont,     defaultText: () => 'Text' },
];

const V3_COLORS = ['#1A1A18', '#FFFFFF', ...CUSTOM_SWATCHES.slice(0, 8)];

// ── V3 Configuration Mode — contextual styling ───────────────────────────────

function ConfigurationModeV3() {
  const theme = useTheme();
  const [activeTab, setActiveTab]         = useState(0);
  const [dialogOpen, setDialogOpen]       = useState(false);
  const [items, setItems]                 = useState<FillItem[]>([]);
  const [selectedItemId, setSelectedItem] = useState<string | null>(null);
  const [styleAnchor, setStyleAnchor]     = useState<HTMLElement | null>(null);
  const [styledItemId, setStyledItemId]   = useState<string | null>(null);
  const fillNextId                        = useRef(0);
  const brush                             = getTypeStyle('brush');

  const styledItem   = items.find((i) => i.id === styledItemId) ?? null;

  const selectItem = (id: string) => {
    setSelectedItem(id);
    if (id !== styledItemId) {
      setStyleAnchor(null);
      setStyledItemId(null);
    }
  };

  const addSignatureItem = (sig: typeof SAVED_SIGNATURES[number], part: 'signature' | 'initials') => {
    fillNextId.current += 1;
    const id     = `v3-sign-${fillNextId.current}`;
    const offset = items.length * 18;
    setItems((prev) => [...prev, {
      id,
      type: 'sign' as const,
      text: part === 'signature' ? sig.signature : sig.initials,
      x: 64 + offset,
      y: 80 + offset,
      color: '#1A1A18',
      opacity: 100,
      fontFamily: brush.fontFamily,
      fontStyle: brush.fontStyle,
      letterSpacing: brush.letterSpacing,
    }]);
    selectItem(id);
  };

  const addFillItem = (t: typeof FILL_TYPES_V3[number]) => {
    fillNextId.current += 1;
    const id     = `v3-fill-${fillNextId.current}`;
    const offset = items.length * 18;
    setItems((prev) => [...prev, { id, type: t.id, text: t.defaultText(), x: 64 + offset, y: 80 + offset, color: '#1A1A18', opacity: 100 }]);
    selectItem(id);
  };

  const moveItem = (id: string, x: number, y: number) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, x, y } : i)));

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (selectedItemId === id) setSelectedItem(null);
    if (styledItemId   === id) { setStyleAnchor(null); setStyledItemId(null); }
  };

  const updateItem = (id: string, patch: Partial<FillItem>) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const handleStyleClick = (id: string, anchor: HTMLElement) => {
    if (styledItemId === id && styleAnchor) {
      setStyleAnchor(null);
      setStyledItemId(null);
    } else {
      setStyleAnchor(anchor);
      setStyledItemId(id);
    }
  };

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px 1fr' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>

      {/* ── Left panel ── */}
      <Box sx={{
        bgcolor: 'background.paper',
        borderRadius: '16px',
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        height: '100%',
        overflow: 'hidden',
      }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
          <Chip size="small" label="Unlimited signatures" sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }} />
          <IconButton size="small">
            <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>

        <HaloAlert
          severity="info"
          icon={<FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 14, color: theme.palette.error.main }} />}
          action={
            <IconButton size="small" sx={{ p: 0.5 }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
            </IconButton>
          }
          sx={{ flexShrink: 0 }}
        >
          DataTrainWorkshops.pdf
        </HaloAlert>

        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{ minHeight: 'auto', borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
        >
          <Tab
            icon={<FontAwesomeIcon icon={faFont} style={{ fontSize: 12 }} />}
            iconPosition="start"
            label="Sign"
            sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
          />
          <Tab
            icon={<FontAwesomeIcon icon={faPenLine} style={{ fontSize: 12 }} />}
            iconPosition="start"
            label="Fill"
            sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
          />
        </Tabs>

        {/* Sign tab */}
        {activeTab === 0 && (
          <Stack spacing={1.25} sx={{ flexShrink: 0 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Typography variant="caption" sx={{ flex: 1, color: 'text.secondary' }}>Signature</Typography>
              <Typography variant="caption" sx={{ width: 96, color: 'text.secondary' }}>Initials</Typography>
              <Box sx={{ width: 28, flexShrink: 0 }} />
            </Stack>

            {SAVED_SIGNATURES.map((sig) => {
              const isDrawn   = sig.style === 'draw';
              const cursiveSx = {
                fontFamily: brush.fontFamily,
                fontStyle:  brush.fontStyle,
                letterSpacing: brush.letterSpacing,
                fontSize: 18,
              };
              return (
                <Stack key={sig.id} direction="row" spacing={1.5} alignItems="center">
                  {isDrawn ? (
                    <SignatureBox sx={{ flex: 1 }} onClick={() => addSignatureItem(sig, 'signature')}>
                      <DrawnSignatureMark />
                    </SignatureBox>
                  ) : (
                    <TextField
                      size="small"
                      value={sig.signature}
                      onClick={() => addSignatureItem(sig, 'signature')}
                      InputProps={{ readOnly: true, sx: { ...cursiveSx, cursor: 'pointer', '& input': { cursor: 'pointer' } } }}
                      sx={{ flex: 1 }}
                    />
                  )}
                  {isDrawn ? (
                    <SignatureBox sx={{ width: 96 }} onClick={() => addSignatureItem(sig, 'initials')}>
                      <DrawnInitialsMark />
                    </SignatureBox>
                  ) : (
                    <TextField
                      size="small"
                      value={sig.initials}
                      onClick={() => addSignatureItem(sig, 'initials')}
                      InputProps={{ readOnly: true, sx: { ...cursiveSx, cursor: 'pointer', '& input': { cursor: 'pointer' } } }}
                      sx={{ width: 96 }}
                    />
                  )}
                  <IconButton size="small" aria-label="Remove signature" sx={{ width: 28, height: 28, color: 'text.secondary' }}>
                    <FontAwesomeIcon icon={faTrashCan} style={{ fontSize: 14 }} />
                  </IconButton>
                </Stack>
              );
            })}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 0.5 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                sx={{ textTransform: 'capitalize' }}
                onClick={() => setDialogOpen(true)}
              >
                New Signature
              </Button>
            </Box>
          </Stack>
        )}

        {/* Fill tab */}
        {activeTab === 1 && (
          <Stack spacing={0} sx={{ flexShrink: 0 }}>
            {FILL_TYPES_V3.map((t, i) => (
              <Box
                key={t.id}
                onClick={() => addFillItem(t)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 1,
                  py: 1.25,
                  cursor: 'pointer',
                  borderRadius: 1.5,
                  borderBottom: i < FILL_TYPES_V3.length - 1 ? '1px solid' : 'none',
                  borderColor: 'divider',
                  '&:hover': { bgcolor: 'action.hover' },
                  transition: 'background-color 120ms',
                }}
              >
                <Box sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '8px',
                  bgcolor: 'action.selected',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: 'primary.main',
                }}>
                  <FontAwesomeIcon icon={t.icon} style={{ fontSize: 16 }} />
                </Box>
                <Stack spacing={0.25}>
                  <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.3 }}>{t.label}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.3 }}>{t.description}</Typography>
                </Stack>
              </Box>
            ))}
          </Stack>
        )}

        <CreateSignatureDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
        <Box sx={{ flex: 1 }} />
      </Box>

      {/* ── Right panel — document viewer ── */}
      <Box sx={{
        bgcolor: 'background.paperAlt',
        borderRadius: '16px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}>
        <Stack
          direction="row"
          alignItems="center"
          gap={1}
          sx={{
            px: 2.5,
            height: 58,
            flexShrink: 0,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            borderRadius: '16px 16px 0 0',
          }}
        >
          <Chip size="small" label="Uploaded Document" sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }} />
          <Button
            size="small"
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
            sx={{ textTransform: 'none', color: 'text.secondary', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '4px', px: 1, minWidth: 0, fontSize: 12 }}
          >
            100%
          </Button>
          <Box sx={{ flex: 1 }} />
          <HaloButton variant="contained" size="small" startIcon={<FontAwesomeIcon icon={faCloudArrowDown} style={{ fontSize: 12 }} />}>
            Download
          </HaloButton>
        </Stack>

        <Stack alignItems="center" spacing={3} sx={{ flex: 1, overflowY: 'auto', py: 3 }}>
          <Box
            sx={{ position: 'relative', display: 'inline-block' }}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) { setSelectedItem(null); setStyleAnchor(null); setStyledItemId(null); }
            }}
          >
            <MockDocumentPage />
            {items.map((item) => (
              <DraggableItem
                key={item.id}
                item={item}
                isSelected={selectedItemId === item.id}
                onSelect={selectItem}
                onMove={moveItem}
                onRemove={removeItem}
                onStyleClick={handleStyleClick}
              />
            ))}

            {/* Style Popper — anchored to the style icon button */}
            <Popper
              open={Boolean(styleAnchor) && Boolean(styledItem)}
              anchorEl={styleAnchor}
              placement="bottom"
              modifiers={[{ name: 'offset', options: { offset: [0, 8] } }]}
              sx={{ zIndex: 1400 }}
            >
              <ClickAwayListener onClickAway={() => { setStyleAnchor(null); setStyledItemId(null); }}>
                <Box sx={{
                  p: 2,
                  width: 200,
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1.5,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                }}>
                  {styledItem?.type !== 'sign' && (
                    <>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 1 }}>
                        Color
                      </Typography>
                      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 0.75, mb: 2 }}>
                        {V3_COLORS.map((hex) => {
                          const isPicked = styledItem?.color === hex;
                          return (
                            <Box
                              key={hex}
                              onClick={() => styledItemId && updateItem(styledItemId, { color: hex })}
                              sx={{
                                width: 28, height: 28,
                                borderRadius: '6px',
                                bgcolor: hex,
                                cursor: 'pointer',
                                border: isPicked ? '2px solid' : '1px solid',
                                borderColor: isPicked ? 'text.primary' : 'rgba(0,0,0,0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'common.white',
                              }}
                            >
                              {isPicked && <FontAwesomeIcon icon={faCheck} style={{ fontSize: 11 }} />}
                            </Box>
                          );
                        })}
                      </Box>
                    </>
                  )}

                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>
                    Opacity
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 14 }}>0</Typography>
                    <Slider
                      value={styledItem?.opacity ?? 100}
                      onChange={(_, v) => styledItemId && updateItem(styledItemId, { opacity: Array.isArray(v) ? v[0] : v })}
                      min={0} max={100} sx={{ flex: 1 }}
                    />
                    <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 24, textAlign: 'right' }}>
                      {styledItem?.opacity ?? 100}
                    </Typography>
                  </Stack>
                </Box>
              </ClickAwayListener>
            </Popper>
          </Box>
          <MockDocumentPage />
        </Stack>
      </Box>
    </Box>
  );
}

// ── Component ────────────────────────────────────────────────────────────────

export default function ESignatureExplorations() {
  const [version, setVersion] = useState<'v1' | 'v2' | 'v3'>('v2');

  return (
    <DatasitePrototypeShell
      productMode="home"
      navItems={marketplaceNav}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Box sx={{ px: 3, pt: 3, flexShrink: 0, bgcolor: 'background.paperAlt' }}>
          <AppHeader version={version} onVersionChange={setVersion} />
        </Box>
        <Box sx={{ flex: 1, minHeight: 0, px: 3, pb: 3, overflow: 'hidden', bgcolor: 'background.paperAlt' }}>
          {version === 'v1' ? <ConfigurationMode /> : version === 'v2' ? <ConfigurationModeV2 /> : <ConfigurationModeV3 />}
        </Box>
      </Box>
    </DatasitePrototypeShell>
  );
}
