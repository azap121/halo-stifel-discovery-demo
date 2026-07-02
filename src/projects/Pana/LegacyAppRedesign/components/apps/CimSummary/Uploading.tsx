import { faFilePdf } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';
import { LinearProgress, Stack, Typography, useTheme } from '@mui/material';
import { HaloButton } from '~/theme/halo/components';
import CimSummaryShell from './CimSummaryShell';

function UploadingDropZone() {
  const theme = useTheme();
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 78) return prev;
        return prev + 0.6;
      });
    }, 80);
    return () => clearInterval(timer);
  }, []);

  return (
    <Stack spacing={1.5} alignItems="center" sx={{ textAlign: 'center', width: '100%', maxWidth: 280 }}>
      <FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 36, color: theme.palette.error.main }} />
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        Project Phoenix - CIM.pdf
      </Typography>
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{ width: '100%', borderRadius: 4, height: 6 }}
      />
      <HaloButton size="small" color="inherit" sx={{ color: 'text.secondary', textTransform: 'capitalize' }}>
        Cancel
      </HaloButton>
    </Stack>
  );
}

export default function CimSummaryUploading() {
  return <CimSummaryShell dropZoneContent={<UploadingDropZone />} />;
}
