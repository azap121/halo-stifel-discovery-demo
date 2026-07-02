import type { AppDef } from '../../types';
import NotApplicable from '../shared/NotApplicable';
import DocComparisonConfiguration from './Configuration';
import DocComparisonSuccess from './Success';
import DocComparisonUpload from './Upload';
import DocComparisonUploading from './Uploading';

export const docComparisonApp: AppDef = {
  id: 'doc-comparison',
  name: 'Compare',
  logoKey: 'doc-comparison',
  tagline: 'Side-by-side redline of two document versions with change tracking.',
  states: [
    {
      id: 'landing',
      label: 'Landing Page',
      hint: 'Pick two documents to compare — drag-and-drop or select from the deal room.',
      render: () => <DocComparisonUpload />,
    },
    {
      id: 'uploading',
      label: 'Uploading / Searching',
      hint: 'Documents are being processed — progress updates in real time.',
      render: () => <DocComparisonUploading />,
    },
    {
      id: 'configuration',
      label: 'Configuration Mode',
      hint: 'Side-by-side redline with insertions, deletions, and formatting changes.',
      render: () => <DocComparisonConfiguration />,
    },
    {
      id: 'conversion-in-progress',
      label: 'Conversion In Progress',
      hint: 'Comparison is being generated.',
    },
    {
      id: 'success',
      label: 'Conversion Success',
      hint: 'Download as PDF or DOCX, or share the comparison with deal-room users.',
      render: () => <DocComparisonSuccess />,
    },
    {
      id: 'maxed-credits',
      label: 'Maxed Credits',
      hint: 'User has used all their comparison credits for the month.',
      render: () => <NotApplicable appName="Compare" />,
    },
  ],
};
