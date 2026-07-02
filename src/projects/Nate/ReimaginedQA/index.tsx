/**
 * ReimaginedQA
 *
 * Renders the self-contained Q&A prototype HTML file in a full-viewport iframe.
 * Source: public/prototypes/nate-reimagined-qa.html
 *
 * The HTML file is already a complete React app (UMD + Babel + Tailwind CDN)
 * and needs no further porting — the iframe gives it a clean, isolated context.
 */
import { Box } from '@mui/material';

export default function ReimaginedQA() {
  return (
    <Box
      component="iframe"
      src={`${process.env.BASE_PATH ?? '/'}prototypes/nate-reimagined-qa.html`}
      title="Reimagined Q&A"
      sx={{
        width: '100%',
        height: '100%',
        border: 'none',
        display: 'block',
        flex: 1,
        minHeight: 0,
      }}
      allow="clipboard-read; clipboard-write"
    />
  );
}
