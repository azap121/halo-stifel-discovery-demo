import { Box } from '@mui/material';
import { DatasitePrototypeShell } from '~/shared/DatasitePrototypeShell';

interface TemplatesSectionProps {
  selectedId: string;
}

export default function TemplatesSection({ selectedId }: TemplatesSectionProps) {
  if (selectedId === 'product-shell') {
    return (
      <Box sx={{ height: 680, borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
        <DatasitePrototypeShell
          productMode="diligence"
          defaultExpanded={true}
          user={{ name: 'Daniel Samuels', initials: 'DS' }}
          projectName="OSI Acquisition"
        />
      </Box>
    );
  }

  return null;
}
