import type { AppDef } from '../../types';
import NotApplicable from '../shared/NotApplicable';
import ESignatureUpload from './Upload';
import ESignatureUploading from './Uploading';
import ESignatureReviewSign from './ReviewSign';

export const eSignatureApp: AppDef = {
  id: 'e-signature',
  name: 'E-Signature',
  logoKey: 'esignature',
  tagline: 'Sign, fill, and manage documents with enterprise-grade digital signatures.',
  states: [
    {
      id: 'landing',
      label: 'Landing Page',
      hint: 'Add a PDF to fill out and sign.',
      render: () => <ESignatureUpload />,
    },
    {
      id: 'uploading',
      label: 'Uploading / Searching',
      hint: 'File is being uploaded — progress bar animates in real time.',
      render: () => <ESignatureUploading />,
    },
    {
      id: 'configuration',
      label: 'Configuration Mode',
      hint: 'Fill in form fields and place your signature.',
      render: () => <ESignatureReviewSign />,
    },
    {
      id: 'conversion-in-progress',
      label: 'Conversion In Progress',
      hint: 'Signature is being applied.',
    },
    {
      id: 'success',
      label: 'Conversion Success',
      hint: 'Download the signed document or share with deal-room users.',
    },
    {
      id: 'maxed-credits',
      label: 'Maxed Credits',
      hint: 'User has used all their signature credits for the month.',
      render: () => <NotApplicable appName="E-Signature" />,
    },
  ],
};
