import { Box } from '@mui/material';
import { useState } from 'react';
import {
  HaloDatePicker,
  HaloDateRangePicker,
  HaloTimePicker,
} from '~/theme/halo/components';
import { ComponentSection, VariantGroup } from './shared';

export default function DateTimeSection({ selectedId }: { selectedId: string }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [date, setDate] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [time, setTime] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [startDate, setStartDate] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [endDate, setEndDate] = useState<any>(null);

  return (
    <>
      {/* ── Date Picker ────────────────────────────────── */}
      {selectedId === 'date-picker' && (
      <ComponentSection id="date-picker" title="Date Picker">
        <VariantGroup label="Default">
          <HaloDatePicker label="Close date" value={date} onChange={setDate} />
        </VariantGroup>
        <VariantGroup label="With placeholder / no label">
          <HaloDatePicker value={null} onChange={() => {}} />
        </VariantGroup>
        <VariantGroup label="Disabled">
          <HaloDatePicker label="Locked date" disabled />
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Time Picker ────────────────────────────────── */}
      {selectedId === 'time-picker' && (
      <ComponentSection id="time-picker" title="Time Picker">
        <VariantGroup label="Default">
          <HaloTimePicker label="Meeting time" value={time} onChange={setTime} />
        </VariantGroup>
        <VariantGroup label="Disabled">
          <HaloTimePicker label="Fixed time" disabled />
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Date Range Picker ──────────────────────────── */}
      {selectedId === 'date-range-picker' && (
      <ComponentSection id="date-range-picker" title="Date Range Picker">
        <VariantGroup label="Default" column>
          <HaloDateRangePicker
            startLabel="Start date"
            endLabel="End date"
            startValue={startDate}
            endValue={endDate}
            onStartChange={setStartDate}
            onEndChange={setEndDate}
          />
        </VariantGroup>
        <VariantGroup label="Disabled">
          <HaloDateRangePicker
            startLabel="From"
            endLabel="To"
            startValue={null}
            endValue={null}
            onStartChange={() => {}}
            onEndChange={() => {}}
            disabled
          />
        </VariantGroup>
      </ComponentSection>
      )}
    </>
  );
}
