import { type ReactNode } from 'react';
import { Stack } from '@mui/material';
import AppUploadLayout from '../shared/AppUploadLayout';
import { BlueflameChip, CountdownChip, StrategicAnalysisSelector } from './chips';
import HistoryPanel from './HistoryPanel';
import MoreToolsMenu from './MoreToolsMenu';

interface Props {
  dropZoneContent?: ReactNode;
  /** When provided, replaces the entire upload card body (chrome preserved, padding 0). */
  topLeftContent?: ReactNode;
  /** When provided, replaces the right panel content (chrome + slots preserved). */
  rightPanelContent?: ReactNode;
  /** Override the default Blueflame AI chip in the top-left of the right panel. Pass null to hide. */
  rightPanelTopLeft?: ReactNode;
  /** Override the default More M&A Tools button in the top-right of the right panel. Pass null to hide. */
  rightPanelTopRight?: ReactNode;
  /** Flex weight for the top-left card (default 1, paired with bottomLeftFlex). */
  topLeftFlex?: number;
  /** Flex weight for the bottom-left History card (default 1). */
  bottomLeftFlex?: number;
  /** Optional. When provided, adds a 3rd column to the right with its own chrome. */
  extraColumn?: ReactNode;
  /** Count shown in the default header's CountdownChip (default 10). Ignored when `topLeftContent` is provided. */
  summariesRemaining?: number;
  /** When true, hides the Strategic Analysis selector from the header row. */
  hideStrategicAnalysis?: boolean;
}

export default function CimSummaryShell({
  dropZoneContent,
  topLeftContent,
  rightPanelContent,
  rightPanelTopLeft,
  rightPanelTopRight,
  topLeftFlex,
  bottomLeftFlex,
  extraColumn,
  summariesRemaining = 10,
  hideStrategicAnalysis = false,
}: Props) {
  const topLeft = rightPanelTopLeft === undefined ? <BlueflameChip /> : rightPanelTopLeft;
  const topRight = rightPanelTopRight === undefined ? <MoreToolsMenu /> : rightPanelTopRight;

  return (
    <AppUploadLayout
      headerLeft={
        <Stack direction="row" alignItems="center" gap={2}>
          <CountdownChip count={summariesRemaining} />
          {!hideStrategicAnalysis && <StrategicAnalysisSelector />}
        </Stack>
      }
      rightPanelTopLeft={topLeft}
      rightPanelTopRight={topRight}
      dropZoneHint="Drag and drop a PDF or Word file up to 50MB"
      dropZoneContent={dropZoneContent}
      topLeftContent={topLeftContent}
      rightPanelContent={rightPanelContent}
      emptyStateTitle="Summarize CIMs in a flash."
      emptyStateBody="Concisely summarize Confidential Information Memorandums (CIMs) into actionable insights."
      bottomLeftContent={<HistoryPanel />}
      topLeftFlex={topLeftFlex}
      bottomLeftFlex={bottomLeftFlex}
      extraColumn={extraColumn}
    />
  );
}
