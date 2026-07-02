/**
 * "About" paragraph with inline Show more / Show less toggle.
 *
 * Used in the URL-match confirmation flow to surface the scraped Grata
 * description above the buyer-edit form. Truncates at the last word boundary
 * before ~140 characters so collapsed text never breaks mid-word.
 */
import { Link, Stack, Typography } from '@mui/material';
import { useState } from 'react';

const TRUNCATE_AT = 140;

export default function AboutWithToggle({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const tooLong = text.length > TRUNCATE_AT;
  let truncated = text;
  if (tooLong) {
    const slice = text.slice(0, TRUNCATE_AT);
    const lastSpace = slice.lastIndexOf(' ');
    truncated = (lastSpace > 60 ? slice.slice(0, lastSpace) : slice).replace(/[,.;:—]+$/, '') + '…';
  }
  return (
    <Stack spacing={0.75}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        About
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.55 }}>
        {expanded || !tooLong ? text : truncated}
        {tooLong && (
          <Link
            component="button"
            type="button"
            onClick={() => setExpanded((cur) => !cur)}
            underline="hover"
            sx={{
              ml: 0.75,
              verticalAlign: 'baseline',
              fontSize: 'inherit',
              fontWeight: 400,
              color: 'text.primary',
              cursor: 'pointer',
            }}
          >
            {expanded ? 'Show less' : 'Show more'}
          </Link>
        )}
      </Typography>
    </Stack>
  );
}
