import {
  faAngleDown,
  faAngleRight,
  faArrowRight,
  faBorderAll,
  faCalendarWeek,
  faFolderGrid,
  faHighlighter,
  faLanguage,
  faLightbulb,
  faList,
  faMagnifyingGlass,
  faMessages,
  faPlus,
  faTableColumns,
  faTableList,
  faTrash,
  faUser,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Button, RadioGroup } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState } from 'react';
import {
  HaloAISparkleStartIcon,
  HaloAutocomplete,
  HaloButton,
  HaloButtonGroup,
  HaloCheckbox,
  HaloIconButton,
  HaloRadioButton,
  HaloRating,
  HaloSelect,
  HaloSlider,
  HaloSwitch,
  HaloTextField,
  HaloToggleButtonGroup,
} from '~/theme/halo/components';
import { ComponentSection, VariantGroup } from './shared';

const DEAL_STAGES = ['Due Diligence', 'Letter of Intent', 'Closing', 'Post-Close', 'Archived'];
const PARTICIPANTS = ['Alice Chen', 'Bob Mercer', 'Carol Davis', 'David Park', 'Eve Wilson'];

export default function InputsSection() {
  const [acSingle, setAcSingle] = useState<string | null>(null);
  const [acTags, setAcTags] = useState<string[]>([]);
  const [selectVal, setSelectVal] = useState('');
  const [chkA, setChkA] = useState(false);
  const [chkB, setChkB] = useState(true);
  const [sw1, setSw1] = useState(false);
  const [sw2, setSw2] = useState(true);
  const [ratingVal, setRatingVal] = useState<number | null>(3.5);
  const [viewMode, setViewMode] = useState('list');
  const [viewModeIcons, setViewModeIcons] = useState('list');
  const [sliderVal, setSliderVal] = useState<number>(10);
  const [rangeVal, setRangeVal] = useState<number[]>([6, 13]);
  const [radioVal, setRadioVal] = useState('edit');
  const [tfDefault, setTfDefault] = useState('');
  const [tfBio, setTfBio] = useState('');

  return (
    <Box>
      {/* ── Autocomplete ───────────────────────────────── */}
      <ComponentSection id="autocomplete" title="Autocomplete">
        <VariantGroup label="Single select">
          <HaloAutocomplete<string>
            label="Deal stage"
            options={DEAL_STAGES}
            value={acSingle}
            onChange={(v) => setAcSingle(v as string | null)}
            placeholder="Select stage…"
          />
        </VariantGroup>
        <VariantGroup label="Multiple (tags)" column>
          <HaloAutocomplete<string>
            label="Participants"
            options={PARTICIPANTS}
            value={acTags}
            onChange={(v) => setAcTags(v as string[])}
            multiple
            placeholder="Add participants…"
            sx={{ width: 400 }}
          />
        </VariantGroup>
        <VariantGroup label="freeSolo + error + disabled">
          <HaloAutocomplete<string>
            label="Deal name"
            options={DEAL_STAGES}
            freeSolo
            placeholder="Type or select…"
          />
          <HaloAutocomplete<string>
            label="Required"
            options={DEAL_STAGES}
            error
            helperText="This field is required"
            placeholder="Select…"
          />
          <HaloAutocomplete<string>
            label="Disabled"
            options={DEAL_STAGES}
            disabled
            placeholder="Disabled"
          />
        </VariantGroup>
      </ComponentSection>

      {/* ── Button ─────────────────────────────────────── */}
      <ComponentSection id="button" title="Button">
        <VariantGroup label="Variants">
          <HaloButton variant="contained">Contained</HaloButton>
          <HaloButton variant="outlined">Outlined</HaloButton>
          <HaloButton variant="text">Text</HaloButton>
        </VariantGroup>
        <VariantGroup label="Start icon">
          <HaloButton variant="contained" startIcon={<FontAwesomeIcon icon={faPlus} />}>
            Contained
          </HaloButton>
          <HaloButton variant="outlined" startIcon={<FontAwesomeIcon icon={faUser} />}>
            Outlined
          </HaloButton>
          <HaloButton variant="text" startIcon={<FontAwesomeIcon icon={faPlus} />}>
            Text
          </HaloButton>
        </VariantGroup>
        <VariantGroup label="End icon">
          <HaloButton variant="contained" endIcon={<FontAwesomeIcon icon={faArrowRight} />}>
            Contained
          </HaloButton>
          <HaloButton variant="outlined" endIcon={<FontAwesomeIcon icon={faAngleRight} />}>
            Outlined
          </HaloButton>
          <HaloButton variant="text" endIcon={<FontAwesomeIcon icon={faAngleRight} />}>
            Text
          </HaloButton>
        </VariantGroup>
        <VariantGroup label="Focused (Mui-focusVisible)">
          <HaloButton variant="contained" className="Mui-focusVisible">Contained</HaloButton>
          <HaloButton variant="outlined" className="Mui-focusVisible">Outlined</HaloButton>
          <HaloButton variant="text" className="Mui-focusVisible">Text</HaloButton>
        </VariantGroup>
        <VariantGroup label="Loading">
          <HaloButton variant="contained" loading loadingPosition="start" startIcon={<FontAwesomeIcon icon={faPlus} />}>Saving…</HaloButton>
          <HaloButton variant="outlined" loading loadingPosition="start" startIcon={<FontAwesomeIcon icon={faPlus} />}>Saving…</HaloButton>
          <HaloButton variant="text" loading loadingPosition="start" startIcon={<FontAwesomeIcon icon={faPlus} />}>Saving…</HaloButton>
        </VariantGroup>
        <VariantGroup label="Disabled">
          <HaloButton variant="contained" disabled>Contained</HaloButton>
          <HaloButton variant="outlined" disabled>Outlined</HaloButton>
          <HaloButton variant="text" disabled>Text</HaloButton>
        </VariantGroup>
        <VariantGroup label="Destructive">
          <HaloButton
            variant="contained"
            color="error"
            startIcon={<FontAwesomeIcon icon={faTrash} />}
          >
            Delete files
          </HaloButton>
          <HaloButton variant="outlined" color="error">
            Cancel
          </HaloButton>
          <HaloButton variant="text" color="error">
            Remove
          </HaloButton>
        </VariantGroup>
        <VariantGroup label="AI — sparkle on start icon (no corner dot)">
          <HaloButton ai startIcon={<HaloAISparkleStartIcon icon={faList} />}>Summarize</HaloButton>
          <HaloButton ai startIcon={<HaloAISparkleStartIcon icon={faLightbulb} />}>Explain This</HaloButton>
          <HaloButton ai startIcon={<HaloAISparkleStartIcon icon={faHighlighter} />}>Redaction</HaloButton>
          <HaloButton ai startIcon={<HaloAISparkleStartIcon icon={faLanguage} />}>Translate</HaloButton>
          <HaloButton ai startIcon={<HaloAISparkleStartIcon icon={faMessages} />}>Similar Questions</HaloButton>
          <HaloButton ai startIcon={<HaloAISparkleStartIcon icon={faFolderGrid} />}>Enhanced Index</HaloButton>
          <HaloButton ai startIcon={<HaloAISparkleStartIcon icon={faTableList} />}>Enhanced Review</HaloButton>
          <HaloButton ai disabled startIcon={<HaloAISparkleStartIcon icon={faList} disabled />}>Disabled</HaloButton>
        </VariantGroup>
        <VariantGroup label="Icon button — Medium">
          <HaloIconButton size="medium" aria-label="default">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </HaloIconButton>
          <HaloIconButton size="medium" color="error" aria-label="error">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </HaloIconButton>
          <HaloIconButton size="medium" color="primary" aria-label="primary">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </HaloIconButton>
          <HaloIconButton size="medium" color="secondary" aria-label="secondary">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </HaloIconButton>
          <Box sx={(theme) => ({ bgcolor: alpha(theme.palette.warning.light, 0.5), borderRadius: `${theme.shape.borderRadius / 2}px`, display: 'inline-flex' })}>
            <HaloIconButton size="medium" color="white" aria-label="white">
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </HaloIconButton>
          </Box>
        </VariantGroup>
        <VariantGroup label="Icon button — Large">
          <HaloIconButton size="large" aria-label="default">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </HaloIconButton>
          <HaloIconButton size="large" color="error" aria-label="error">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </HaloIconButton>
          <HaloIconButton size="large" color="primary" aria-label="primary">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </HaloIconButton>
          <HaloIconButton size="large" color="secondary" aria-label="secondary">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </HaloIconButton>
          <Box sx={(theme) => ({ bgcolor: alpha(theme.palette.warning.light, 0.5), borderRadius: `${theme.shape.borderRadius}px`, display: 'inline-flex' })}>
            <HaloIconButton size="large" color="white" aria-label="white">
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </HaloIconButton>
          </Box>
        </VariantGroup>
      </ComponentSection>

      {/* ── Button Group ───────────────────────────────── */}
      <ComponentSection id="button-group" title="Button Group">
        <VariantGroup label="Outlined">
          <HaloButtonGroup variant="outlined">
            <Button>All</Button>
            <Button>Active</Button>
            <Button>Closed</Button>
          </HaloButtonGroup>
        </VariantGroup>
        <VariantGroup label="Contained">
          <HaloButtonGroup variant="contained">
            <Button>All</Button>
            <Button>Active</Button>
            <Button>Closed</Button>
          </HaloButtonGroup>
        </VariantGroup>
        <VariantGroup label="Outlined — split button">
          <HaloButtonGroup variant="outlined">
            <Button>Export</Button>
            <Button sx={{ minWidth: '36px', px: 0 }}>
              <FontAwesomeIcon icon={faAngleDown} style={{ fontSize: 14 }} />
            </Button>
          </HaloButtonGroup>
        </VariantGroup>
        <VariantGroup label="Contained — split button">
          <HaloButtonGroup variant="contained">
            <Button>Export</Button>
            <Button sx={{ minWidth: '36px', px: 0 }}>
              <FontAwesomeIcon icon={faAngleDown} style={{ fontSize: 14 }} />
            </Button>
          </HaloButtonGroup>
        </VariantGroup>
        <VariantGroup label="Disabled">
          <HaloButtonGroup variant="outlined" disabled>
            <Button>All</Button>
            <Button>Active</Button>
            <Button>Closed</Button>
          </HaloButtonGroup>
        </VariantGroup>
      </ComponentSection>

      {/* ── Checkbox ───────────────────────────────────── */}
      <ComponentSection id="checkbox" title="Checkbox">
        <VariantGroup label="Primary">
          <HaloCheckbox label="Unchecked" />
          <HaloCheckbox label="Checked" checked />
          <HaloCheckbox label="Indeterminate" indeterminate />
        </VariantGroup>
        <VariantGroup label="Error">
          <HaloCheckbox color="error" label="Unchecked" />
          <HaloCheckbox color="error" label="Checked" checked />
          <HaloCheckbox color="error" label="Indeterminate" indeterminate />
        </VariantGroup>
        <VariantGroup label="Disabled">
          <HaloCheckbox label="Unchecked" disabled />
          <HaloCheckbox label="Checked" checked disabled />
          <HaloCheckbox label="Indeterminate" indeterminate disabled />
        </VariantGroup>
      </ComponentSection>

      {/* ── Radio Group ────────────────────────────────── */}
      <ComponentSection id="radio-group" title="Radio Group">
        <VariantGroup label="Primary">
          <RadioGroup value={radioVal} onChange={(e) => setRadioVal(e.target.value)}>
            <HaloRadioButton value="opt1" label="Option" />
            <HaloRadioButton value="opt2" label="Option" />
            <HaloRadioButton value="opt3" label="Option" />
            <HaloRadioButton value="opt4" label="Option" />
            <HaloRadioButton value="opt5" label="Option" />
          </RadioGroup>
        </VariantGroup>
        <VariantGroup label="Error">
          <RadioGroup value="opt1">
            <HaloRadioButton value="opt1" label="Option" color="error" />
            <HaloRadioButton value="opt2" label="Option" color="error" />
            <HaloRadioButton value="opt3" label="Option" color="error" />
            <HaloRadioButton value="opt4" label="Option" color="error" />
            <HaloRadioButton value="opt5" label="Option" color="error" />
          </RadioGroup>
        </VariantGroup>
        <VariantGroup label="Disabled">
          <RadioGroup value="opt2">
            <HaloRadioButton value="opt1" label="Option" disabled />
            <HaloRadioButton value="opt2" label="Option" disabled />
            <HaloRadioButton value="opt3" label="Option" disabled />
            <HaloRadioButton value="opt4" label="Option" disabled />
            <HaloRadioButton value="opt5" label="Option" disabled />
          </RadioGroup>
        </VariantGroup>
      </ComponentSection>

      {/* ── Rating ─────────────────────────────────────── */}
      <ComponentSection id="rating" title="Rating">
        <VariantGroup label="Size — Medium (default)">
          <HaloRating label="Overall quality" value={ratingVal} onChange={setRatingVal} />
          <HaloRating value={4} readOnly helperText="4.0 (23 reviews)" />
          <HaloRating value={2.5} readOnly precision={0.5} helperText="2.5 (8 reviews)" />
        </VariantGroup>
        <VariantGroup label="Size — Small">
          <HaloRating size="small" label="Overall quality" value={ratingVal} onChange={setRatingVal} />
          <HaloRating size="small" value={4} readOnly helperText="4.0 (23 reviews)" />
          <HaloRating size="small" value={2.5} readOnly precision={0.5} helperText="2.5 (8 reviews)" />
        </VariantGroup>
        <VariantGroup label="Disabled">
          <HaloRating value={3} disabled />
          <HaloRating size="small" value={3} disabled />
        </VariantGroup>
      </ComponentSection>

      {/* ── Select ─────────────────────────────────────── */}
      <ComponentSection id="select" title="Select">
        <VariantGroup label="Default + placeholder">
          <HaloSelect
            label="Deal type"
            value={selectVal}
            onChange={(v) => setSelectVal(String(v))}
            placeholder="Select type…"
            options={[
              { value: 'ma', label: 'M&A' },
              { value: 'pe', label: 'Private Equity' },
              { value: 'ipo', label: 'IPO' },
              { value: 're', label: 'Real Estate' },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="With helper text + error + disabled">
          <HaloSelect
            label="Status"
            helperText="Select current status"
            options={[
              { value: 'active', label: 'Active' },
              { value: 'pending', label: 'Pending' },
            ]}
          />
          <HaloSelect
            label="Required"
            error
            helperText="This field is required"
            options={[
              { value: 'a', label: 'Option A' },
              { value: 'b', label: 'Option B' },
            ]}
          />
          <HaloSelect
            label="Disabled"
            disabled
            options={[{ value: 'a', label: 'Option A' }]}
          />
        </VariantGroup>
        <VariantGroup label="With disabled option">
          <HaloSelect
            label="Workstream"
            options={[
              { value: 'fin', label: 'Financials' },
              { value: 'legal', label: 'Legal' },
              { value: 'tax', label: 'Tax', disabled: true },
              { value: 'hr', label: 'HR' },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="Alt background">
          <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 1 }}>
            <HaloSelect
              label="Stage"
              background="alt"
              placeholder="Select…"
              options={[
                { value: 'a', label: 'Active' },
                { value: 'c', label: 'Closed' },
              ]}
            />
          </Box>
        </VariantGroup>
      </ComponentSection>

      {/* ── Slider ─────────────────────────────────────── */}
      <ComponentSection id="slider" title="Slider">
        <VariantGroup label="Continuous" column>
          <HaloSlider
            label="Slider label"
            value={sliderVal}
            onChange={(v) => setSliderVal(v as number)}
            min={0}
            max={20}
            showLimits
            sx={{ width: 220 }}
          />
        </VariantGroup>
        <VariantGroup label="Range" column>
          <HaloSlider
            label="Slider label"
            value={rangeVal}
            onChange={(v) => setRangeVal(v as number[])}
            min={0}
            max={20}
            showLimits
            sx={{ width: 220 }}
          />
        </VariantGroup>
        <VariantGroup label="Disabled">
          <HaloSlider
            label="Slider label"
            value={10}
            min={0}
            max={20}
            disabled
            showLimits
            sx={{ width: 220 }}
          />
          <HaloSlider
            label="Slider label"
            value={[6, 13]}
            min={0}
            max={20}
            disabled
            showLimits
            sx={{ width: 220 }}
          />
        </VariantGroup>
      </ComponentSection>

      {/* ── Switch ─────────────────────────────────────── */}
      <ComponentSection id="switch" title="Switch">
        {/* State matrix — off / on pairs per state — sourced from Figma ClaudeDesignTest 13:1076 */}
        <VariantGroup label="States">
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {/* Column headers */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '56px 56px 1fr', alignItems: 'center' }}>
              <Box sx={{ fontSize: '0.65rem', fontWeight: 600, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.09em', textAlign: 'center' }}>Off</Box>
              <Box sx={{ fontSize: '0.65rem', fontWeight: 600, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.09em', textAlign: 'center' }}>On</Box>
            </Box>
            {/* Enabled */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '56px 56px 1fr', alignItems: 'center', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}><HaloSwitch /></Box>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}><HaloSwitch checked /></Box>
              <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>Enabled</Box>
            </Box>
            {/* Disabled */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '56px 56px 1fr', alignItems: 'center', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}><HaloSwitch disabled /></Box>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}><HaloSwitch checked disabled /></Box>
              <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>Disabled</Box>
            </Box>
            {/* Hovered — track uses primary.dark @ 25% (darker than default primary.main @ 25%) */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '56px 56px 1fr', alignItems: 'center', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <HaloSwitch sx={(theme) => ({
                  '& .MuiSwitch-track': { backgroundColor: alpha(theme.palette.primary.dark, 0.25) },
                  '& .MuiSwitch-switchBase': { backgroundColor: theme.palette.action.hover },
                })} />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <HaloSwitch checked sx={(theme) => ({
                  '& .MuiSwitch-track': { backgroundColor: theme.palette.primary.dark },
                  '& .MuiSwitch-switchBase': { backgroundColor: theme.palette.action.hover },
                })} />
              </Box>
              <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>Hovered</Box>
            </Box>
            {/* Focused — 2px border on track (primary/_states/outlinedBorder = alpha(primary.dark, 0.5)) */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '56px 56px 1fr', alignItems: 'center', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <HaloSwitch sx={(theme) => ({
                  '& .MuiSwitch-track': {
                    border: '2px solid',
                    borderColor: alpha(theme.palette.primary.dark, 0.5),
                  },
                })} />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <HaloSwitch checked sx={(theme) => ({
                  '& .MuiSwitch-track': {
                    border: '2px solid',
                    borderColor: alpha(theme.palette.primary.dark, 0.5),
                  },
                })} />
              </Box>
              <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>Focused</Box>
            </Box>
          </Box>
        </VariantGroup>

        <VariantGroup label="With label — end (default)">
          <HaloSwitch label="Email notifications" checked={sw1} onChange={setSw1} />
          <HaloSwitch label="Deal alerts" checked={sw2} onChange={setSw2} />
        </VariantGroup>
        <VariantGroup label="With label — start">
          <HaloSwitch label="Dark mode" labelPlacement="start" />
          <HaloSwitch label="Auto-archive" checked labelPlacement="start" />
        </VariantGroup>
        <VariantGroup label="Disabled with label">
          <HaloSwitch label="Disabled off" disabled />
          <HaloSwitch label="Disabled on" checked disabled />
        </VariantGroup>
      </ComponentSection>

      {/* ── Text Field ─────────────────────────────────── */}
      <ComponentSection id="text-field" title="Text Field">
        <VariantGroup label="Default">
          <HaloTextField
            label="Deal name"
            value={tfDefault}
            onChange={setTfDefault}
            placeholder="Enter deal name…"
          />
        </VariantGroup>
        <VariantGroup label="States">
          <HaloTextField label="Normal" placeholder="Normal" />
          <HaloTextField
            label="Error"
            error
            helperText="This field is required"
            placeholder="Error"
          />
          <HaloTextField label="Disabled" disabled placeholder="Disabled" />
        </VariantGroup>
        <VariantGroup label="With helper text">
          <HaloTextField
            label="Email"
            helperText="We'll never share your email"
            placeholder="name@company.com"
          />
        </VariantGroup>
        <VariantGroup label="With adornments">
          <HaloTextField
            label="Search"
            placeholder="Search deals…"
            startAdornment={
              <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 14 }} />
            }
          />
          <HaloTextField label="Amount" placeholder="0.00" endAdornment="$M" />
        </VariantGroup>
        <VariantGroup label="Multiline" column>
          <HaloTextField
            label="Notes"
            multiline
            minRows={3}
            placeholder="Add a note…"
            sx={{ width: 400 }}
          />
        </VariantGroup>
        <VariantGroup label="Character count" column>
          <HaloTextField
            label="Summary"
            characterCount
            maxLength={200}
            value={tfBio}
            onChange={setTfBio}
            placeholder="Describe this deal…"
            sx={{ width: 400 }}
          />
        </VariantGroup>
        <VariantGroup label="Alt background">
          <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 1 }}>
            <HaloTextField
              label="Search"
              background="alt"
              placeholder="Search…"
              startAdornment={
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 14 }} />
              }
            />
          </Box>
        </VariantGroup>
      </ComponentSection>

      {/* ── Toggle Button Group ────────────────────────── */}
      <ComponentSection id="toggle-button-group" title="Toggle Button Group">
        <VariantGroup label="Multi (icon + label)">
          <HaloToggleButtonGroup
            value={viewModeIcons}
            onChange={(_, v) => v && setViewModeIcons(v)}
            options={[
              { value: 'list', label: 'List', icon: <FontAwesomeIcon icon={faList} style={{ fontSize: 13 }} /> },
              { value: 'grid', label: 'Grid', icon: <FontAwesomeIcon icon={faBorderAll} style={{ fontSize: 13 }} /> },
              { value: 'board', label: 'Board', icon: <FontAwesomeIcon icon={faTableColumns} style={{ fontSize: 13 }} /> },
              { value: 'calendar', label: 'Calendar', icon: <FontAwesomeIcon icon={faCalendarWeek} style={{ fontSize: 13 }} /> },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="Single">
          <HaloToggleButtonGroup
            value="list"
            options={[
              { value: 'list', label: 'List', icon: <FontAwesomeIcon icon={faList} style={{ fontSize: 13 }} /> },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="Labels only">
          <HaloToggleButtonGroup
            value={viewMode}
            onChange={(_, v) => v && setViewMode(v)}
            options={[
              { value: 'list', label: 'List' },
              { value: 'grid', label: 'Grid' },
              { value: 'board', label: 'Board' },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="Disabled option">
          <HaloToggleButtonGroup
            value="active"
            options={[
              { value: 'all', label: 'All' },
              { value: 'active', label: 'Active' },
              { value: 'archived', label: 'Archived', disabled: true },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="Non-exclusive (multi-select)">
          <HaloToggleButtonGroup
            value={['bold', 'italic']}
            exclusive={false}
            options={[
              { value: 'bold', label: 'Bold' },
              { value: 'italic', label: 'Italic' },
              { value: 'underline', label: 'Underline' },
            ]}
          />
        </VariantGroup>
      </ComponentSection>
    </Box>
  );
}
