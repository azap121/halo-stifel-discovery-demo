import { useState } from 'react';
import { faCircleCheck, faCircleExclamation, faCircleInfo, faLightbulb, faMagnifyingGlass, faTriangleExclamation, faXmark } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAlignLeft, faGrid2, faList } from '@fortawesome/pro-light-svg-icons';
import { Alert, AlertTitle, Box, Button, Chip, Divider, IconButton, Typography } from '@mui/material';
import { HaloDialog } from '~/theme/halo/components/HaloDialog';
import { HaloEmptyState } from '~/theme/halo/components/HaloEmptyState';
import { HaloSelect } from '~/theme/halo/components/HaloSelect';
import { HaloSnackbar } from '~/theme/halo/components/HaloSnackbar';
import { HaloTextField } from '~/theme/halo/components/HaloTextField';
import { HaloToggleButtonGroup } from '~/theme/halo/components/HaloToggleButtonGroup';
import { HaloTree, HaloTreeItem } from '~/theme/halo/components/HaloTree';
import { DatasitePrototypeShell } from '~/shared';

type AlertSeverity = 'error' | 'warning' | 'info' | 'success' | 'secondary';

function AlertActions({ severity }: { severity: AlertSeverity }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
      <Chip
        label="Action"
        color={severity}
        size="small"
        variant="filled"
        sx={{ borderRadius: '100px', height: 24, fontSize: '0.75rem', fontWeight: 400, letterSpacing: '0.16px' }}
      />
      <IconButton size="small" sx={{ p: '2px', width: 24, height: 24, borderRadius: '4px' }}>
        <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
      </IconButton>
    </Box>
  );
}

export default function ConfirmationDialog() {
  const [open, setOpen] = useState(false);
  const [defaultDialogOpen, setDefaultDialogOpen] = useState(false);
  const [snackOpen, setSnackOpen] = useState(false);
  const [snackActionOpen, setSnackActionOpen] = useState(false);
  const [toggleView, setToggleView] = useState('list');
  const [toggleAlign, setToggleAlign] = useState('left');
  const [selectVal, setSelectVal] = useState<string | number>('');
  const [selectAltVal, setSelectAltVal] = useState<string | number>('option1');
  const [textVal, setTextVal] = useState('');
  const [textAltVal, setTextAltVal] = useState('Value');
  const [textBioVal, setTextBioVal] = useState('');
  const [textMultiVal, setTextMultiVal] = useState('');

  const selectOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' },
  ];

  return (
    <Box
      sx={{
        minHeight: '100%',
        bgcolor: 'background.defaultAlt',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        py: 4,
      }}
    >
      <Box sx={{ width: 420, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Alert
          severity="error"
          variant="standard"
          icon={<FontAwesomeIcon icon={faCircleExclamation} />}
          action={<AlertActions severity="error" />}
        >
          <AlertTitle>Write headline here</AlertTitle>
          Write a short message that describes the reason for this alert
        </Alert>
        <Alert
          severity="warning"
          variant="standard"
          icon={<FontAwesomeIcon icon={faTriangleExclamation} />}
          action={<AlertActions severity="warning" />}
        >
          <AlertTitle>Write headline here</AlertTitle>
          Write a short message that describes the reason for this alert
        </Alert>
        <Alert
          severity="info"
          variant="standard"
          icon={<FontAwesomeIcon icon={faCircleInfo} />}
          action={<AlertActions severity="info" />}
        >
          <AlertTitle>Write headline here</AlertTitle>
          Write a short message that describes the reason for this alert
        </Alert>
        <Alert
          severity="success"
          variant="standard"
          icon={<FontAwesomeIcon icon={faCircleCheck} />}
          action={<AlertActions severity="success" />}
        >
          <AlertTitle>Write headline here</AlertTitle>
          Write a short message that describes the reason for this alert
        </Alert>
        <Alert
          severity="info"
          variant="standard"
          icon={<FontAwesomeIcon icon={faLightbulb} />}
          action={<AlertActions severity="secondary" />}
          sx={{
            bgcolor: 'background.defaultAlt',
            borderColor: 'divider',
            color: 'text.primary',
            '& .MuiAlert-icon': { color: 'action.active' },
          }}
        >
          <AlertTitle>Write headline here</AlertTitle>
          Write a short message that describes the reason for this alert
        </Alert>
      </Box>

      <Divider sx={{ width: 420 }} />

      {/* Empty state */}
      <HaloEmptyState
        title="Add your documents and folders"
        body="Drop files here or browse to upload documents and folders. You can also import an existing folder structure."
        primaryAction={{ label: 'Browse to upload' }}
        secondaryAction={{ label: 'Import folder structure' }}
        caption={{ text: 'Need help uploading?', linkLabel: 'How to upload', href: '#' }}
      />

      <Divider sx={{ width: 420 }} />

      {/* Toggle button group — labels only */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start', width: 420 }}>
        <Typography variant="caption" color="text.secondary">Labels only</Typography>
        <HaloToggleButtonGroup
          value={toggleView}
          onChange={(_, v) => v && setToggleView(v)}
          options={[
            { value: 'list', label: 'List' },
            { value: 'grid', label: 'Grid' },
            { value: 'board', label: 'Board' },
          ]}
        />
      </Box>

      {/* Toggle button group — icons + labels */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start', width: 420 }}>
        <Typography variant="caption" color="text.secondary">Icons + labels</Typography>
        <HaloToggleButtonGroup
          value={toggleAlign}
          onChange={(_, v) => v && setToggleAlign(v)}
          options={[
            { value: 'left',    label: 'Left',    icon: <FontAwesomeIcon icon={faAlignLeft} /> },
            { value: 'list',    label: 'List',    icon: <FontAwesomeIcon icon={faList} /> },
            { value: 'grid',    label: 'Grid',    icon: <FontAwesomeIcon icon={faGrid2} /> },
          ]}
        />
      </Box>

      <Divider sx={{ width: 420 }} />

      {/* HaloDialog */}
      <Box sx={{ width: 420, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="caption" color="text.secondary">HaloDialog</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => setDefaultDialogOpen(true)}>
            Default dialog
          </Button>
          <Button variant="contained" onClick={() => setOpen(true)}>
            Caution dialog
          </Button>
        </Box>
      </Box>

      <HaloDialog
        open={defaultDialogOpen}
        onClose={() => setDefaultDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        title="AI workflows access"
        actions={
          <>
            <Button variant="outlined" onClick={() => setDefaultDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="contained" onClick={() => setDefaultDialogOpen(false)}>
              Set up access
            </Button>
          </>
        }
      >
        <Typography variant="body2" color="text.secondary">
          This service rearranges your data and provides an engaging overview of the main themes and ideas presented in the title.
        </Typography>
      </HaloDialog>

      <Divider sx={{ width: 420 }} />

      <Typography variant="body2" color="text.secondary">
        HaloSnackbar
      </Typography>

      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button variant="outlined" onClick={() => setSnackOpen(true)}>
          Show snackbar
        </Button>
        <Button variant="outlined" onClick={() => setSnackActionOpen(true)}>
          Show snackbar + action
        </Button>
      </Box>

      <HaloSnackbar
        open={snackOpen}
        onClose={() => setSnackOpen(false)}
        message="Document uploaded successfully"
      />
      <HaloSnackbar
        open={snackActionOpen}
        onClose={() => setSnackActionOpen(false)}
        message="Q4 Financials.pdf has been deleted"
        action="Undo"
      />

      <Divider sx={{ width: 420 }} />

      {/* HaloTree */}
      <Box sx={{ width: 420, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="caption" color="text.secondary">HaloTree</Typography>
        <Box sx={{ bgcolor: 'background.paper', borderRadius: '8px', p: 1, width: 280 }}>
          <HaloTree>
            <HaloTreeItem label="Due Diligence" defaultExpanded>
              <HaloTreeItem label="Financials" defaultExpanded>
                <HaloTreeItem label="FY2025 Model.xlsx" isLeaf />
                <HaloTreeItem label="FY2024 Model.xlsx" isLeaf selected />
              </HaloTreeItem>
              <HaloTreeItem label="Legal">
                <HaloTreeItem label="NDA_Signed.pdf" isLeaf />
              </HaloTreeItem>
            </HaloTreeItem>
            <HaloTreeItem label="Management" disabled>
              <HaloTreeItem label="Org Chart.pdf" isLeaf />
            </HaloTreeItem>
          </HaloTree>
        </Box>
      </Box>

      <Divider sx={{ width: 420 }} />

      {/* HaloSelect */}
      <Box sx={{ width: 420, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="caption" color="text.secondary">HaloSelect</Typography>

        {/* Row 1 — Default and Alt backgrounds, enabled */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <HaloSelect
            label="Label"
            helperText="Helper text"
            placeholder="Select an option"
            value={selectVal}
            onChange={setSelectVal}
            options={selectOptions}
          />
          <HaloSelect
            label="Label"
            helperText="Helper text"
            background="alt"
            value={selectAltVal}
            onChange={setSelectAltVal}
            options={selectOptions}
          />
        </Box>

        {/* Row 2 — Error and Disabled */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <HaloSelect
            label="Label"
            helperText="This field is required"
            error
            value=""
            options={selectOptions}
          />
          <HaloSelect
            label="Label"
            helperText="Helper text"
            disabled
            value="option1"
            options={selectOptions}
          />
        </Box>
      </Box>

      <Divider sx={{ width: 420 }} />

      {/* HaloTextField */}
      <Box sx={{ width: 420, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="caption" color="text.secondary">HaloTextField</Typography>

        {/* Row 1 — Default and Alt, enabled */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <HaloTextField
            label="Label"
            helperText="Helper text"
            placeholder="Placeholder"
            value={textVal}
            onChange={setTextVal}
          />
          <HaloTextField
            label="Label"
            helperText="Helper text"
            background="alt"
            value={textAltVal}
            onChange={setTextAltVal}
          />
        </Box>

        {/* Row 2 — Error and Disabled */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <HaloTextField
            label="Label"
            helperText="This field is required"
            error
            value=""
          />
          <HaloTextField
            label="Label"
            helperText="Helper text"
            disabled
            value="Value"
          />
        </Box>

        {/* Row 3 — Character count and start adornment */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <HaloTextField
            label="Bio"
            helperText="Tell us about yourself"
            characterCount
            maxLength={100}
            value={textBioVal}
            onChange={setTextBioVal}
          />
          <HaloTextField
            label="Search"
            placeholder="Search…"
            background="alt"
            startAdornment={<FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 14 }} />}
            value={textVal}
            onChange={setTextVal}
          />
        </Box>

        {/* Row 4 — Multiline */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <HaloTextField
            label="Notes"
            helperText="Helper text"
            multiline
            minRows={3}
            value={textMultiVal}
            onChange={setTextMultiVal}
          />
          <HaloTextField
            label="Notes"
            helperText="Helper text"
            background="alt"
            multiline
            minRows={3}
            value={textMultiVal}
            onChange={setTextMultiVal}
          />
        </Box>
      </Box>

      <Divider sx={{ width: 420 }} />

      {/* App shell preview */}
      <Box sx={{ width: '100%', maxWidth: 900 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block', pl: 0.5 }}>
          DatasitePrototypeShell — expanded
        </Typography>
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
          <DatasitePrototypeShell productMode="diligence" defaultExpanded>
            <Box sx={{ p: 4 }}>
              <Typography variant="body2" color="text.secondary">Main content area</Typography>
            </Box>
          </DatasitePrototypeShell>
        </Box>
      </Box>

      <Box sx={{ width: '100%', maxWidth: 900 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block', pl: 0.5 }}>
          DatasitePrototypeShell — collapsed
        </Typography>
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
          <DatasitePrototypeShell productMode="diligence">
            <Box sx={{ p: 4 }}>
              <Typography variant="body2" color="text.secondary">Main content area</Typography>
            </Box>
          </DatasitePrototypeShell>
        </Box>
      </Box>

      <HaloDialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="xs"
        fullWidth
        variant="caution"
        title="Delete document?"
        actions={
          <>
            <Button variant="outlined" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={() => setOpen(false)}
              sx={{ bgcolor: '#C02641', '&:hover': { bgcolor: '#a01e35' } }}
            >
              Delete
            </Button>
          </>
        }
      >
        <Typography variant="body2" color="text.secondary">
          <strong style={{ fontWeight: 500, color: 'inherit' }}>Q4 Financials.pdf</strong> will be
          permanently removed from this data room. This action cannot be undone.
        </Typography>
      </HaloDialog>
    </Box>
  );
}
