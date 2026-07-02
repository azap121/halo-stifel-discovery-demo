/**
 * Stepper — vertical numbered stepper with substeps for the wizard's left
 * column. Mirrors the bundle design: numbered circles for top-level steps,
 * small dot circles for the four substeps under "Customize".
 */
import { faCheck } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import { moondust } from '~/theme/halo/theme';
import { STEP_SEQUENCE, type StepId } from '../data';

type StepState = 'done' | 'active' | 'future';

const TOP_STEPS: Array<{ id: StepId; idx: string; title: string; sub?: StepId[] }> = [
  { id: 'start', idx: '1', title: 'Start' },
  {
    id: 'details',
    idx: '2',
    title: 'Customize',
    sub: ['details', 'download', 'permissions', 'features'],
  },
  { id: 'summary', idx: '3', title: 'Summary' },
];

const SUB_LABELS: Record<StepId, string> = {
  start: 'Start',
  details: 'Role details',
  download: 'Download options',
  permissions: 'Permissions',
  features: 'Feature access',
  summary: 'Summary',
};

function getState(target: StepId, current: StepId): StepState {
  const ti = STEP_SEQUENCE.indexOf(target);
  const ci = STEP_SEQUENCE.indexOf(current);
  if (ti < ci) return 'done';
  if (ti === ci) return 'active';
  return 'future';
}

interface StepperProps {
  currentStep: StepId;
  onNavigate: (id: StepId) => void;
}

export default function Stepper({ currentStep, onNavigate }: StepperProps) {
  const customizeState: StepState = ['details', 'download', 'permissions', 'features'].every(
    (s) => getState(s as StepId, currentStep) === 'done',
  )
    ? 'done'
    : ['details', 'download', 'permissions', 'features'].includes(currentStep)
      ? 'active'
      : 'future';

  return (
    <Stack spacing={0.25} sx={{ position: 'relative', pt: 0.5 }}>
      <Box
        sx={{
          position: 'absolute',
          left: 11.5,
          top: 16,
          bottom: 16,
          borderLeft: `1.5px dashed ${moondust[200]}`,
          zIndex: 0,
        }}
      />

      {TOP_STEPS.map((step) => {
        const topState =
          step.id === 'start' || step.id === 'summary'
            ? getState(step.id, currentStep)
            : customizeState;

        return (
          <Box key={step.id} sx={{ position: 'relative', zIndex: 1 }}>
            <StepRow
              idx={step.idx}
              title={step.title}
              state={topState}
              disabled={topState === 'future' || step.id === 'details'}
              onClick={() => {
                if (step.id === 'start') onNavigate('start');
                else if (step.id === 'summary') onNavigate('summary');
              }}
            />

            {step.sub && (
              <Box sx={{ ml: '26px', pl: 2, borderLeft: `1.5px dashed ${moondust[200]}`, my: 0.25 }}>
                {step.sub.map((subId) => {
                  const subState = getState(subId, currentStep);
                  return (
                    <SubRow
                      key={subId}
                      title={SUB_LABELS[subId]}
                      state={subState}
                      onClick={() => onNavigate(subId)}
                    />
                  );
                })}
              </Box>
            )}
          </Box>
        );
      })}
    </Stack>
  );
}

function StepRow({
  idx,
  title,
  state,
  disabled,
  onClick,
}: {
  idx: string;
  title: string;
  state: StepState;
  disabled: boolean;
  onClick: () => void;
}) {
  const filled = state === 'done' || state === 'active';
  return (
    <ButtonBase
      onClick={onClick}
      disabled={disabled}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        py: 1,
        width: '100%',
        justifyContent: 'flex-start',
        cursor: disabled ? 'default' : 'pointer',
      }}
    >
      <Box
        sx={{
          width: 24,
          height: 24,
          borderRadius: '50%',
          flex: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 12,
          fontWeight: 500,
          bgcolor: filled ? moondust[900] : 'background.paper',
          color: filled ? '#fff' : moondust[500],
          border: `1.5px solid ${filled ? moondust[900] : moondust[300]}`,
        }}
      >
        {state === 'done' ? <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} /> : idx}
      </Box>
      <Typography
        sx={{
          fontSize: 14,
          fontWeight: state === 'active' ? 500 : 400,
          color: state === 'future' ? moondust[500] : state === 'active' ? moondust[900] : moondust[800],
        }}
      >
        {title}
      </Typography>
    </ButtonBase>
  );
}

function SubRow({
  title,
  state,
  onClick,
}: {
  title: string;
  state: StepState;
  onClick: () => void;
}) {
  return (
    <ButtonBase
      onClick={onClick}
      disabled={state === 'future'}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        py: 0.75,
        pl: 1,
        width: '100%',
        justifyContent: 'flex-start',
        cursor: state === 'future' ? 'default' : 'pointer',
      }}
    >
      <Box
        sx={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          flex: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: state === 'done' ? moondust[900] : 'transparent',
          border:
            state === 'active' || state === 'done'
              ? `1.5px solid ${moondust[900]}`
              : `1.5px solid ${moondust[300]}`,
        }}
      >
        {state === 'done' && (
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#fff' }} />
        )}
        {state === 'active' && (
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: moondust[900] }} />
        )}
      </Box>
      <Typography
        sx={{
          fontSize: 13,
          fontWeight: state === 'active' ? 500 : 400,
          color: state === 'future' ? moondust[500] : state === 'active' ? moondust[900] : moondust[800],
        }}
      >
        {title}
      </Typography>
    </ButtonBase>
  );
}
