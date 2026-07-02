import {
  faCopy,
  faFileExcel,
  faHighlighter,
  faLanguage,
  faSignature,
} from '@fortawesome/pro-light-svg-icons';
import { faBuilding } from '@fortawesome/pro-light-svg-icons';
import AppUploadLayout from '../shared/AppUploadLayout';

const moreTools = [
  { label: 'Compare',           icon: faCopy },
  { label: 'Convert to Excel',  icon: faFileExcel },
  { label: 'Fill & Sign',       icon: faSignature },
  { label: 'Redact',            icon: faHighlighter },
  { label: 'Similar Companies', icon: faBuilding },
  { label: 'Translate',         icon: faLanguage },
];

export default function ESignatureUpload() {
  return (
    <AppUploadLayout
      chipLabel="Unlimited signatures"
      dropZoneHint="Drag and drop a PDF up to 50MB"
      illustrationIcon={faSignature}
      emptyStateTitle="Quickly fill and sign your documents."
      emptyStateBody="Built for M&A — with dataroom-grade security protecting every signature."
      moreTools={moreTools}
    />
  );
}
