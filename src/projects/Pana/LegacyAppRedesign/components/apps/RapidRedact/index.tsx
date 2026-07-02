import type { AppDef } from '../../types';
import NotApplicable from '../shared/NotApplicable';
import RapidRedactUpload from './Upload';

export const rapidRedactApp: AppDef = {
  id: 'rapid-redact',
  name: 'Rapid Redact',
  logoKey: 'rapid-redact',
  tagline: 'AI-powered redaction of sensitive information across documents.',
  states: [
    {
      id: 'landing',
      label: 'Landing Page',
      hint: 'Add a PDF to scan and redact.',
      render: () => <RapidRedactUpload />,
    },
    {
      id: 'uploading',
      label: 'Uploading / Searching',
      hint: 'File is being scanned for sensitive content.',
    },
    {
      id: 'configuration',
      label: 'Configuration Mode',
      hint: 'Confirm suggested redactions and mark any the AI missed.',
    },
    {
      id: 'conversion-in-progress',
      label: 'Conversion In Progress',
      hint: 'AI is applying redactions across the document.',
    },
    {
      id: 'success',
      label: 'Conversion Success',
      hint: 'Download the redacted PDF or share with deal-room users.',
    },
    {
      id: 'maxed-credits',
      label: 'Maxed Credits',
      hint: 'User has used all their redaction credits for the month.',
      render: () => <NotApplicable appName="Rapid Redact" />,
    },
  ],
};
