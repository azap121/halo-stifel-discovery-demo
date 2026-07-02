import { faChevronDown, faChevronUp, faGrid2Plus } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState, type MouseEvent } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { HaloButton, HaloPopover } from '~/theme/halo/components';
import { appLogos } from '~/assets/app-logos';

interface ToolEntry {
  label: string;
  description: string;
  logoKey: keyof typeof appLogos | string;
}

const tools: ToolEntry[] = [
  { label: 'Compare',          description: 'Spot every change between two document versions',           logoKey: 'doc-comparison' },
  { label: 'Similar Companies', description: 'Find similar companies, fast',                              logoKey: 'similar-companies' },
  { label: 'Watermarking',     description: 'Watermark any document for multiple recipients',            logoKey: 'watermark' },
  { label: 'Convert to Excel', description: 'Turn PDFs and deal documents into structured Excel instantly', logoKey: 'convert-excel' },
  { label: 'Translate',        description: 'Translate documents into any language',                     logoKey: 'translate' },
  { label: 'Fill & Sign',      description: 'Sign, fill, and send documents in minutes',                 logoKey: 'esignature' },
];

function ToolRow({ tool }: { tool: ToolEntry }) {
  const src = appLogos[tool.logoKey];
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        py: 1.25,
        cursor: 'pointer',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      {src ? (
        <Box
          component="img"
          src={src}
          alt=""
          sx={{ width: 32, height: 32, borderRadius: 1, flexShrink: 0, objectFit: 'contain' }}
        />
      ) : (
        <Box sx={{ width: 32, height: 32, borderRadius: 1, bgcolor: 'action.selected', flexShrink: 0 }} />
      )}
      <Stack spacing={0.25} sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {tool.label}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.35 }}>
          {tool.description}
        </Typography>
      </Stack>
    </Box>
  );
}

export default function MoreToolsMenu() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const open = Boolean(anchor);

  return (
    <>
      <HaloButton
        variant="text"
        onClick={(e: MouseEvent<HTMLButtonElement>) => setAnchor(e.currentTarget)}
        startIcon={<FontAwesomeIcon icon={faGrid2Plus} style={{ fontSize: 13 }} />}
        endIcon={<FontAwesomeIcon icon={open ? faChevronUp : faChevronDown} style={{ fontSize: 11 }} />}
        sx={{
          textTransform: 'none',
          color: 'text.primary',
          fontWeight: 500,
          px: 1,
        }}
      >
        More M&amp;A Tools
      </HaloButton>

      <HaloPopover
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        noPadding
        PaperProps={{
          sx: {
            mt: 1,
            width: 360,
            py: 1,
          },
        }}
      >
        {tools.map((tool) => (
          <ToolRow key={tool.label} tool={tool} />
        ))}
      </HaloPopover>
    </>
  );
}
