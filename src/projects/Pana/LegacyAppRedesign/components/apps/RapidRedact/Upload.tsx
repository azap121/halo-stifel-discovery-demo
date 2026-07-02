import {
  faCopy,
  faDroplet,
  faFileExcel,
  faFileLines,
  faHighlighter,
  faMagnifyingGlass,
  faSignature,
} from '@fortawesome/pro-light-svg-icons';
import AppUploadLayout from '../shared/AppUploadLayout';

const moreTools = [
  { label: 'Compare',        icon: faCopy },
  { label: 'Convert to Excel', icon: faFileExcel },
  { label: 'Fill & Sign',    icon: faSignature },
  { label: 'Find Targets',   icon: faMagnifyingGlass },
  { label: 'Summarise CIMs', icon: faFileLines },
  { label: 'Watermark',      icon: faDroplet },
];

export default function RapidRedactUpload() {
  return (
    <AppUploadLayout
      chipLabel="Unlimited redactions"
      dropZoneHint="Drag and drop a PDF file up to 10MB"
      illustrationIcon={faHighlighter}
      emptyStateTitle="Title"
      emptyStateBody="Subtitle"
      moreTools={moreTools}
    />
  );
}
