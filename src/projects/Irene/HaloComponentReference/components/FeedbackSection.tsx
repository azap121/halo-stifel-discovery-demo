import { faCircleInfo, faFolder } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState } from 'react';
import {
  HaloAlert,
  HaloAlertTitle,
  HaloBackdrop,
  HaloButton,
  HaloDialog,
  HaloEmptyState,
  HaloProgress,
  HaloSkeleton,
  HaloSnackbar,
  HaloTextField,
} from '~/theme/halo/components';
import { ComponentSection, VariantGroup } from './shared';

export default function FeedbackSection({ selectedId }: { selectedId: string }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cautionOpen, setCautionOpen] = useState(false);
  const [smInputOpen, setSmInputOpen] = useState(false);
  const [mdTermsOpen, setMdTermsOpen] = useState(false);
  const [xlModalOpen, setXlModalOpen] = useState(false);
  const [alertInfoOpen, setAlertInfoOpen] = useState(true);
  const [alertErrorOpen, setAlertErrorOpen] = useState(true);
  const [alertSuccessOpen, setAlertSuccessOpen] = useState(true);
  const [alertWarningOpen, setAlertWarningOpen] = useState(true);
  const [alertTipOpen, setAlertTipOpen] = useState(true);
  const [snack1, setSnack1] = useState(false);
  const [snack2, setSnack2] = useState(false);
  const [snack3, setSnack3] = useState(false);
  const [backdropOpen, setBackdropOpen] = useState(false);

  return (
    <>
      {/* ── Alert ──────────────────────────────────────── */}
      {selectedId === 'alert' && (
      <ComponentSection id="alert" title="Alert">
        <VariantGroup label="Severities" column sx={{ width: 600, '& > *': { width: '100%' } }}>
          <HaloAlert severity="error">This is an error alert — something went wrong.</HaloAlert>
          <HaloAlert severity="warning">This is a warning alert — proceed with caution.</HaloAlert>
          <HaloAlert severity="info">This is an info alert — informational message.</HaloAlert>
          <HaloAlert severity="success">This is a success alert — operation completed.</HaloAlert>
          <HaloAlert severity="tip">This is a tip — a helpful suggestion or guidance.</HaloAlert>
        </VariantGroup>
        <VariantGroup label="With title" column sx={{ width: 600, '& > *': { width: '100%' } }}>
          <HaloAlert severity="info">
            <HaloAlertTitle>Deal Room Access</HaloAlertTitle>
            You have been granted view access to the Horizon Acquisition deal room.
          </HaloAlert>
          <HaloAlert severity="error">
            <HaloAlertTitle>Upload Failed</HaloAlertTitle>
            The file exceeds the maximum allowed size of 500 MB.
          </HaloAlert>
          <HaloAlert severity="success">
            <HaloAlertTitle>Due Diligence Complete</HaloAlertTitle>
            All 12 workstreams have been reviewed and approved.
          </HaloAlert>
          <HaloAlert severity="warning">
            <HaloAlertTitle>Session Expiring</HaloAlertTitle>
            Your session expires in 5 minutes. Save your work to avoid data loss.
          </HaloAlert>
        </VariantGroup>
        <VariantGroup label="With action chip" column sx={{ width: 600, '& > *': { width: '100%' } }}>
          <HaloAlert severity="error" actionLabel="Retry" onActionClick={() => {}}>
            <HaloAlertTitle>Upload Failed</HaloAlertTitle>
            The file exceeds the maximum allowed size of 500 MB.
          </HaloAlert>
          <HaloAlert severity="warning" actionLabel="Renew" onActionClick={() => {}}>
            <HaloAlertTitle>Session Expiring</HaloAlertTitle>
            Your session expires in 5 minutes. Save your work to avoid data loss.
          </HaloAlert>
          <HaloAlert severity="info" actionLabel="Learn more" onActionClick={() => {}}>
            Your deal room access expires in 24 hours.
          </HaloAlert>
          <HaloAlert severity="success" actionLabel="View" onActionClick={() => {}}>
            <HaloAlertTitle>Due Diligence Complete</HaloAlertTitle>
            All 12 workstreams have been reviewed and approved.
          </HaloAlert>
          <HaloAlert severity="tip" actionLabel="Learn more" onActionClick={() => {}}>
            Use keyboard shortcuts to speed up your review workflow.
          </HaloAlert>
        </VariantGroup>
        <VariantGroup label="With action chip + close" column sx={{ width: 600, '& > *': { width: '100%' } }}>
          {alertInfoOpen && (
            <HaloAlert severity="info" actionLabel="Learn more" onActionClick={() => {}} onClose={() => setAlertInfoOpen(false)}>
              <HaloAlertTitle>Deal Room Access</HaloAlertTitle>
              You have been granted view access to the Horizon Acquisition deal room.
            </HaloAlert>
          )}
          {alertErrorOpen && (
            <HaloAlert severity="error" actionLabel="Retry" onActionClick={() => {}} onClose={() => setAlertErrorOpen(false)}>
              <HaloAlertTitle>Upload Failed</HaloAlertTitle>
              The file exceeds the maximum allowed size of 500 MB.
            </HaloAlert>
          )}
          {alertSuccessOpen && (
            <HaloAlert severity="success" actionLabel="View" onActionClick={() => {}} onClose={() => setAlertSuccessOpen(false)}>
              <HaloAlertTitle>Due Diligence Complete</HaloAlertTitle>
              All 12 workstreams have been reviewed and approved.
            </HaloAlert>
          )}
          {alertWarningOpen && (
            <HaloAlert severity="warning" actionLabel="Renew" onActionClick={() => {}} onClose={() => setAlertWarningOpen(false)}>
              <HaloAlertTitle>Session Expiring</HaloAlertTitle>
              Your session expires in 5 minutes. Save your work to avoid data loss.
            </HaloAlert>
          )}
          {alertTipOpen && (
            <HaloAlert severity="tip" actionLabel="Learn more" onActionClick={() => {}} onClose={() => setAlertTipOpen(false)}>
              <HaloAlertTitle>Tip</HaloAlertTitle>
              Use keyboard shortcuts to speed up your review workflow.
            </HaloAlert>
          )}
          {!alertInfoOpen && !alertErrorOpen && !alertSuccessOpen && !alertWarningOpen && !alertTipOpen && (
            <HaloButton variant="outlined" size="small" onClick={() => {
              setAlertInfoOpen(true);
              setAlertErrorOpen(true);
              setAlertSuccessOpen(true);
              setAlertWarningOpen(true);
              setAlertTipOpen(true);
            }}>
              Reset alerts
            </HaloButton>
          )}
        </VariantGroup>
        <VariantGroup label="With close button" column sx={{ width: 600, '& > *': { width: '100%' } }}>
          <HaloAlert severity="error" onClose={() => {}}>
            <HaloAlertTitle>Upload Failed</HaloAlertTitle>
            The file exceeds the maximum allowed size of 500 MB.
          </HaloAlert>
          <HaloAlert severity="warning" onClose={() => {}}>
            <HaloAlertTitle>Session Expiring</HaloAlertTitle>
            Your session expires in 5 minutes. Save your work to avoid data loss.
          </HaloAlert>
          <HaloAlert severity="info" onClose={() => {}}>
            <HaloAlertTitle>Deal Room Access</HaloAlertTitle>
            You have been granted view access to the Horizon Acquisition deal room.
          </HaloAlert>
          <HaloAlert severity="success" onClose={() => {}}>
            <HaloAlertTitle>Due Diligence Complete</HaloAlertTitle>
            All 12 workstreams have been reviewed and approved.
          </HaloAlert>
          <HaloAlert severity="tip" onClose={() => {}}>
            Use keyboard shortcuts to speed up your review workflow.
          </HaloAlert>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Backdrop ───────────────────────────────────── */}
      {selectedId === 'backdrop' && (
      <ComponentSection id="backdrop" title="Backdrop">
        <VariantGroup label="Click to dismiss">
          <HaloButton variant="outlined" onClick={() => setBackdropOpen(true)}>
            Open backdrop
          </HaloButton>
          <HaloBackdrop open={backdropOpen} onClick={() => setBackdropOpen(false)} />
        </VariantGroup>
        <VariantGroup label="With loading spinner (static preview)">
          <Box
            sx={{
              position: 'relative',
              width: 280,
              height: 100,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography variant="body2" color="text.secondary" sx={{ position: 'relative', zIndex: 0 }}>
              Page content
            </Typography>
            <Box
              sx={(theme) => ({
                position: 'absolute',
                inset: 0,
                bgcolor: alpha(theme.palette.common.black, 0.5),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              })}
            >
              <HaloProgress variant="circular" />
            </Box>
          </Box>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Dialog ─────────────────────────────────────── */}
      {selectedId === 'dialog' && (
      <ComponentSection id="dialog" title="Dialog">
        <VariantGroup label="Default">
          <HaloButton variant="outlined" onClick={() => setDialogOpen(true)}>
            Open dialog
          </HaloButton>
          <HaloDialog
            title="Confirm deal archive"
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            actions={
              <>
                <HaloButton variant="outlined" onClick={() => setDialogOpen(false)}>
                  Cancel
                </HaloButton>
                <HaloButton variant="contained" onClick={() => setDialogOpen(false)}>
                  Archive
                </HaloButton>
              </>
            }
          >
            This deal room will be archived and removed from your active view. Archived deal rooms
            can be restored at any time from your archive.
          </HaloDialog>
        </VariantGroup>
        <VariantGroup label="Caution">
          <HaloButton variant="outlined" onClick={() => setCautionOpen(true)}>
            Open caution dialog
          </HaloButton>
          <HaloDialog
            variant="caution"
            title="Delete files permanently"
            open={cautionOpen}
            onClose={() => setCautionOpen(false)}
            actions={
              <>
                <HaloButton variant="outlined" onClick={() => setCautionOpen(false)}>
                  Cancel
                </HaloButton>
                <HaloButton
                  variant="contained"
                  sx={{ bgcolor: 'error.main', '&:hover': { bgcolor: 'error.dark' } }}
                  onClick={() => setCautionOpen(false)}
                >
                  Delete permanently
                </HaloButton>
              </>
            }
          >
            Deleting these 3 files is permanent and cannot be undone. All version history and
            annotations will be removed.
          </HaloDialog>
        </VariantGroup>
        <VariantGroup label="Small — input form">
          <HaloButton variant="outlined" onClick={() => setSmInputOpen(true)}>
            Open small dialog
          </HaloButton>
          <HaloDialog
            size="sm"
            title="Invite team member"
            open={smInputOpen}
            onClose={() => setSmInputOpen(false)}
            actions={
              <>
                <HaloButton variant="outlined" onClick={() => setSmInputOpen(false)}>
                  Cancel
                </HaloButton>
                <HaloButton variant="contained" onClick={() => setSmInputOpen(false)}>
                  Send invite
                </HaloButton>
              </>
            }
          >
            <Stack gap={2} sx={{ pt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Add a teammate to this deal room. They'll get an email with a sign-in link.
              </Typography>
              <HaloTextField label="Full name" placeholder="Alex Morgan" fullWidth />
              <HaloTextField
                label="Email"
                placeholder="alex.morgan@company.com"
                type="email"
                fullWidth
              />
              <HaloTextField label="Role" placeholder="Reviewer" fullWidth />
            </Stack>
          </HaloDialog>
        </VariantGroup>
        <VariantGroup label="Medium — terms (scrollable body)">
          <HaloButton variant="outlined" onClick={() => setMdTermsOpen(true)}>
            Open medium dialog
          </HaloButton>
          <HaloDialog
            size="md"
            title="Terms and conditions"
            open={mdTermsOpen}
            onClose={() => setMdTermsOpen(false)}
            actions={
              <>
                <HaloButton variant="outlined" onClick={() => setMdTermsOpen(false)}>
                  Decline
                </HaloButton>
                <HaloButton variant="contained" onClick={() => setMdTermsOpen(false)}>
                  Accept
                </HaloButton>
              </>
            }
          >
            <Stack gap={2} sx={{ pt: 1 }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <Box key={i}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 500, mb: 0.5 }}>
                    {i + 1}. Section heading
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Confidential information shared in this deal room may not be reproduced,
                    distributed, or transmitted in any form without prior written consent. By
                    accessing this room you agree to maintain confidentiality of all materials,
                    use the data solely for evaluation purposes, and return or destroy all copies
                    upon request. Breach of these terms may result in legal action and immediate
                    revocation of access.
                  </Typography>
                </Box>
              ))}
            </Stack>
          </HaloDialog>
        </VariantGroup>
        <VariantGroup label="Extra large — full modal">
          <HaloButton variant="outlined" onClick={() => setXlModalOpen(true)}>
            Open xl dialog
          </HaloButton>
          <HaloDialog
            size="xl"
            title="Document review"
            open={xlModalOpen}
            onClose={() => setXlModalOpen(false)}
            actions={
              <>
                <HaloButton variant="outlined" onClick={() => setXlModalOpen(false)}>
                  Close
                </HaloButton>
                <HaloButton variant="contained" onClick={() => setXlModalOpen(false)}>
                  Save changes
                </HaloButton>
              </>
            }
          >
            <Stack direction="row" gap={3} sx={{ pt: 1, minHeight: 360 }}>
              <Box sx={{ flex: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 500, mb: 1 }}>
                  Document preview
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Rich, multi-pane content fits comfortably in the xl size — for example a
                  document preview alongside metadata, comments, or a side-by-side comparison.
                </Typography>
              </Box>
              <Box sx={{ flex: 1, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 500, mb: 1 }}>
                  Metadata
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  File size, owner, last modified, permissions, version history.
                </Typography>
              </Box>
            </Stack>
          </HaloDialog>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Empty State ────────────────────────────────── */}
      {selectedId === 'empty-state' && (
      <ComponentSection id="empty-state" title="Empty State">
        <VariantGroup label="Icon only + title">
          <HaloEmptyState title="No documents yet" />
        </VariantGroup>
        <VariantGroup label="With body copy">
          <HaloEmptyState
            title="No documents yet"
            body="Upload your due diligence files to get started."
          />
        </VariantGroup>
        <VariantGroup label="With actions">
          <HaloEmptyState
            title="No documents yet"
            body="Upload your due diligence files to get started."
            primaryAction={{ label: 'Browse to upload', onClick: () => {} }}
            secondaryAction={{ label: 'Import folder structure', onClick: () => {} }}
          />
        </VariantGroup>
        <VariantGroup label="Custom icon + caption link">
          <HaloEmptyState
            icon={<FontAwesomeIcon icon={faFolder} style={{ width: 80, height: 64 }} />}
            title="No folders found"
            body="Create a folder structure to organize your deal documents."
            primaryAction={{ label: 'Create folder', onClick: () => {} }}
            caption={{
              text: 'Need help?',
              linkLabel: 'View upload guide',
              href: '#',
            }}
          />
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Progress ───────────────────────────────────── */}
      {selectedId === 'progress' && (
      <ComponentSection id="progress" title="Progress">
        <VariantGroup label="Linear determinate no label" column>
          <Box sx={{ width: 400 }}>
            <HaloProgress variant="linear" value={50} />
          </Box>
        </VariantGroup>
        <VariantGroup label="Linear determinate + right label" column>
          <Box sx={{ width: 400 }}>
            <HaloProgress variant="linear" value={50} label="right" />
          </Box>
        </VariantGroup>
        <VariantGroup label="Linear determinate + tooltip label" column>
          <Box sx={{ width: 400 }}>
            <HaloProgress variant="linear" value={50} label="bottom" />
          </Box>
        </VariantGroup>
        <VariantGroup label="Circular determinate small">
          <HaloProgress variant="circular" size="small" value={60} />
        </VariantGroup>
        <VariantGroup label="Circular determinate medium + center label">
          <HaloProgress variant="circular" size="large" value={60} />
        </VariantGroup>
        <VariantGroup label="Circular indeterminate small">
          <HaloProgress variant="circular" size="small" />
        </VariantGroup>
        <VariantGroup label="Circular indeterminate medium + bottom label">
          <HaloProgress variant="circular" label="Processing 198 files..." />
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Skeleton ───────────────────────────────────── */}
      {selectedId === 'skeleton' && (
      <ComponentSection id="skeleton" title="Skeleton">
        <VariantGroup label="Text variants" column>
          <HaloSkeleton variant="text" width={320} />
          <HaloSkeleton variant="text" width={260} />
          <HaloSkeleton variant="text" width={180} />
        </VariantGroup>
        <VariantGroup label="Shapes">
          <HaloSkeleton variant="circular" width={36} height={36} />
          <HaloSkeleton variant="circular" width={48} height={48} />
          <HaloSkeleton variant="rectangular" width={160} height={90} />
          <HaloSkeleton variant="rounded" width={160} height={90} />
        </VariantGroup>
        <VariantGroup label="Card skeleton" column>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', width: 320 }}>
            <HaloSkeleton variant="circular" width={36} height={36} />
            <Box sx={{ flex: 1 }}>
              <HaloSkeleton variant="text" width="70%" />
              <HaloSkeleton variant="text" width="45%" />
            </Box>
          </Box>
          <HaloSkeleton variant="rectangular" width={320} height={120} />
        </VariantGroup>
        <VariantGroup label="Animation variants">
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="caption" color="text.disabled">Wave (default)</Typography>
            <HaloSkeleton animation="wave" variant="rectangular" width={200} height={48} />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="caption" color="text.disabled">Pulse</Typography>
            <HaloSkeleton animation="pulse" variant="rectangular" width={200} height={48} />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="caption" color="text.disabled">False (no animation)</Typography>
            <HaloSkeleton animation={false} variant="rectangular" width={200} height={48} />
          </Box>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Snackbar ───────────────────────────────────── */}
      {selectedId === 'snackbar' && (
      <ComponentSection id="snackbar" title="Snackbar">
        <VariantGroup label="Basic (success icon)">
          <HaloButton variant="outlined" onClick={() => setSnack1(true)}>
            Show snackbar
          </HaloButton>
          <HaloSnackbar
            open={snack1}
            onClose={() => setSnack1(false)}
            message="Document uploaded successfully"
            autoHideDuration={3000}
          />
        </VariantGroup>
        <VariantGroup label="With action button">
          <HaloButton variant="outlined" onClick={() => setSnack2(true)}>
            Show with action
          </HaloButton>
          <HaloSnackbar
            open={snack2}
            onClose={() => setSnack2(false)}
            message="3 files moved to Archive"
            action={
              <Box
                component="span"
                sx={{ cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
                onClick={() => setSnack2(false)}
              >
                Undo
              </Box>
            }
            autoHideDuration={4000}
          />
        </VariantGroup>
        <VariantGroup label="With custom icon">
          <HaloButton variant="outlined" onClick={() => setSnack3(true)}>
            Show with info icon
          </HaloButton>
          <HaloSnackbar
            open={snack3}
            onClose={() => setSnack3(false)}
            message="Permissions updated for 5 users"
            icon={<FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 16, width: 20 }} />}
            autoHideDuration={3000}
          />
        </VariantGroup>
      </ComponentSection>
      )}
    </>
  );
}
