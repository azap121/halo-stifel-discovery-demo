import { faFilePdf } from '@fortawesome/pro-light-svg-icons';
import {
  faCopy,
  faBuilding,
  faFileExcel,
  faHighlighter,
  faLanguage,
  faSignature,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, LinearProgress, Stack, Typography, useTheme } from '@mui/material';
import { useEffect, useState } from 'react';
import AppUploadLayout from '../shared/AppUploadLayout';

const moreTools = [
  { label: 'Compare',           icon: faCopy },
  { label: 'Convert to Excel',  icon: faFileExcel },
  { label: 'Fill & Sign',       icon: faSignature },
  { label: 'Redact',            icon: faHighlighter },
  { label: 'Similar Companies', icon: faBuilding },
  { label: 'Translate',         icon: faLanguage },
];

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
      <Typography variant="body2" sx={{ fontWeight: 500 }}>DataTrainWorkshops.pdf</Typography>
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{ width: '100%', borderRadius: 4, height: 6 }}
      />
      <Button size="small" color="inherit" sx={{ color: 'text.secondary', textTransform: 'capitalize' }}>
        Cancel
      </Button>
    </Stack>
  );
}

export default function ESignatureUploading() {
  return (
    <AppUploadLayout
      chipLabel="Unlimited signatures"
      dropZoneContent={<UploadingDropZone />}
      illustrationIcon={faSignature}
      emptyStateTitle="Quickly fill and sign your documents."
      emptyStateBody="Built for M&A — with dataroom-grade security protecting every signature."
      moreTools={moreTools}
    />
  );
}
