import type { AppDef } from '../../types';
import CimSummaryConfiguration from './Configuration';
import CimSummaryConversionInProgress from './ConversionInProgress';
import CimSummaryConversionSuccess from './ConversionSuccess';
import CimSummaryMaxedCredits from './MaxedCredits';
import CimSummaryUpload from './Upload';
import CimSummaryUploading from './Uploading';

export const cimSummaryApp: AppDef = {
  id: 'cim-summary',
  name: 'CIM Summary',
  logoKey: 'cim-summary',
  tagline: 'AI-generated summaries of confidential information memoranda.',
  states: [
    {
      id: 'landing',
      label: 'Landing Page',
      hint: 'Add a CIM PDF to summarize.',
      render: () => <CimSummaryUpload />,
    },
    {
      id: 'uploading',
      label: 'Uploading / Searching',
      hint: 'File is being processed — the AI is reading the CIM.',
      render: () => <CimSummaryUploading />,
    },
    {
      id: 'configuration',
      label: 'Configuration Mode',
      hint: 'Review what the summary will include and start summarizing.',
      render: () => <CimSummaryConfiguration />,
    },
    {
      id: 'conversion-in-progress',
      label: 'Conversion In Progress',
      hint: 'AI is generating the summary section by section.',
      render: () => <CimSummaryConversionInProgress />,
    },
    {
      id: 'success',
      label: 'Conversion Success',
      hint: 'Summary complete — start a new summary or share with deal-room users.',
      render: () => <CimSummaryConversionSuccess />,
    },
    {
      id: 'maxed-credits',
      label: 'Maxed Credits',
      hint: 'User has used all their summarise credits for the month.',
      render: () => <CimSummaryMaxedCredits />,
    },
  ],
};
