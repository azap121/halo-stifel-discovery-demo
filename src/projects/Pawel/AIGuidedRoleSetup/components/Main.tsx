/**
 * Main — wizard state machine + 3-column layout (stepper / content / help).
 *
 * State is in-memory only; no localStorage. The single source of truth is
 * `data`, mutated by each step. Step navigation is linear (Back / Next)
 * with jump support from the stepper. The "Next" button validates the
 * current step before advancing.
 */
import { faChevronLeft, faChevronRight } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Button,
  Divider,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { moondust } from '~/theme/halo/theme';
import {
  DEFAULT_DATA,
  PROJECT_NAME,
  PROJECT_SUBTITLE,
  ROLE_PRESETS,
  STEP_SEQUENCE,
  type MatrixVariant,
  type StepId,
  type WizardData,
} from '../data';
import AIPanel from './AIPanel';
import DownloadOptionsStep from './DownloadOptionsStep';
import FeatureAccessStep from './FeatureAccessStep';
import HelpRail from './HelpRail';
import PermissionsStep from './PermissionsStep';
import RoleDetailsStep from './RoleDetailsStep';
import RoleSavedScreen from './RoleSavedScreen';
import StartStep from './StartStep';
import Stepper from './Stepper';
import SummaryStep from './SummaryStep';

export default function Main() {
  const [data, setData] = useState<WizardData>(DEFAULT_DATA);
  const [stepId, setStepId] = useState<StepId>('start');
  const [permVariant, setPermVariant] = useState<MatrixVariant>('matrix');
  const [aiOpen, setAiOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const currentIdx = useMemo(() => STEP_SEQUENCE.indexOf(stepId), [stepId]);
  const isLast = currentIdx === STEP_SEQUENCE.length - 1;
  const isFirst = currentIdx === 0;
  const nextLabel = isLast ? 'Save role' : 'Next';

  const onSelectRole = (id: string) => {
    const preset = ROLE_PRESETS.find((r) => r.id === id);
    if (!preset) return;
    setData((d) => ({ ...d, roleType: id, ...preset.defaults }));
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const validateCurrent = (): string | null => {
    if (stepId === 'details') {
      if (!data.name.trim()) return 'Role name is required.';
      if (data.name.trim().length < 3) return 'Role name must be at least 3 characters.';
    }
    return null;
  };

  const goNext = () => {
    const err = validateCurrent();
    if (err) {
      setNameError(err);
      return;
    }
    setNameError(null);
    if (isLast) {
      showToast('Role saved — visible on the Users tab.');
      setSaved(true);
      return;
    }
    setStepId(STEP_SEQUENCE[currentIdx + 1]);
  };

  const resetWizard = () => {
    setData(DEFAULT_DATA);
    setStepId('start');
    setPermVariant('matrix');
    setAiOpen(false);
    setNameError(null);
    setSaved(false);
  };

  const goBack = () => {
    if (isFirst) return;
    setNameError(null);
    setStepId(STEP_SEQUENCE[currentIdx - 1]);
  };

  const jumpTo = (id: StepId) => {
    setNameError(null);
    setStepId(id);
  };

  const renderStep = () => {
    switch (stepId) {
      case 'start':
        return (
          <StartStep
            selectedRole={data.roleType}
            onSelect={onSelectRole}
            onInviteAdmin={() => showToast('Invite sent to 1 project admin.')}
          />
        );
      case 'details':
        return <RoleDetailsStep data={data} onChange={setData} validation={nameError} />;
      case 'download':
        return <DownloadOptionsStep data={data} onChange={setData} />;
      case 'permissions':
        return (
          <PermissionsStep
            data={data}
            onChange={setData}
            variant={permVariant}
            onVariantChange={setPermVariant}
          />
        );
      case 'features':
        return <FeatureAccessStep data={data} onChange={setData} />;
      case 'summary':
        return <SummaryStep data={data} onEdit={jumpTo} />;
    }
  };

  if (saved) {
    return (
      <>
        <RoleSavedScreen
          data={data}
          onCreateAnother={resetWizard}
          onExit={() => showToast('Returning to Users tab.')}
        />
        <Snackbar
          open={Boolean(toast)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          autoHideDuration={3000}
          onClose={() => setToast(null)}
        >
          <Alert severity="success" variant="filled" sx={{ minWidth: 320 }}>
            {toast}
          </Alert>
        </Snackbar>
      </>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* Wizard topbar */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={2}
        sx={{
          height: 56,
          flex: 'none',
          px: 3,
          borderBottom: `1px solid ${moondust[200]}`,
          bgcolor: 'background.paper',
        }}
      >
        <Button
          variant="text"
          size="small"
          startIcon={<FontAwesomeIcon icon={faChevronLeft} style={{ fontSize: 12 }} />}
          onClick={() => showToast('Discarded — returning to Users tab.')}
        >
          Back
        </Button>
        <Divider orientation="vertical" flexItem sx={{ my: 1 }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 500, color: moondust[900] }}>
          Create Roles for {PROJECT_NAME}
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Button variant="text" size="small" onClick={() => setStepId('summary')}>
          Skip to roles management
        </Button>
        <Button
          variant="contained"
          size="small"
          endIcon={<FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 12 }} />}
          onClick={goNext}
        >
          {nextLabel}
        </Button>
      </Stack>

      {/* Wizard body — three columns */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: '220px minmax(0, 1fr) 280px',
          bgcolor: 'background.paper',
        }}
      >
        <Box
          sx={{
            p: '40px 20px 40px 32px',
            borderRight: `1px solid ${moondust[100]}`,
            overflowY: 'auto',
          }}
        >
          <Stepper currentStep={stepId} onNavigate={jumpTo} />

          <Box
            sx={{
              mt: 4,
              pt: 2.5,
              borderTop: `1px solid ${moondust[100]}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            <Typography sx={{ fontSize: 11, fontWeight: 500, color: moondust[700] }}>
              {PROJECT_NAME}
            </Typography>
            <Typography sx={{ fontSize: 11, color: moondust[600] }}>
              {PROJECT_SUBTITLE}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ p: '40px 48px 48px', overflowY: 'auto', minWidth: 0 }}>
          <Box key={stepId} sx={{ '@keyframes fadeSlide': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } }, animation: 'fadeSlide 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
            {renderStep()}
          </Box>

          {/* Footer nav */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mt: 6, pt: 3, borderTop: `1px solid ${moondust[200]}` }}
          >
            <Button
              variant="outlined"
              startIcon={<FontAwesomeIcon icon={faChevronLeft} style={{ fontSize: 12 }} />}
              onClick={goBack}
              disabled={isFirst}
            >
              Back
            </Button>
            <Typography sx={{ fontSize: 12, color: moondust[600] }}>
              Step {currentIdx + 1} of {STEP_SEQUENCE.length}
            </Typography>
            <Button
              variant="contained"
              endIcon={<FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 12 }} />}
              onClick={goNext}
            >
              {nextLabel}
            </Button>
          </Stack>
        </Box>

        <Box
          sx={{
            p: '40px 28px 40px 20px',
            borderLeft: `1px solid ${moondust[100]}`,
            overflowY: 'auto',
          }}
        >
          <HelpRail stepId={stepId} onOpenAI={() => setAiOpen(true)} />
        </Box>
      </Box>

      <AIPanel open={aiOpen} onClose={() => setAiOpen(false)} stepId={stepId} />

      <Snackbar
        open={Boolean(toast)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
      >
        <Alert severity="success" variant="filled" sx={{ minWidth: 320 }}>
          {toast}
        </Alert>
      </Snackbar>
    </Box>
  );
}
