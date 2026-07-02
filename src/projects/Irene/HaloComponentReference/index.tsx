import { AdapterDayjs, HaloLocalizationProvider } from '~/theme/halo/components';
import HaloComponentReference from './components/HaloComponentReference';

export default function HaloComponentReferencePrototype() {
  return (
    <HaloLocalizationProvider dateAdapter={AdapterDayjs}>
      <HaloComponentReference />
    </HaloLocalizationProvider>
  );
}
