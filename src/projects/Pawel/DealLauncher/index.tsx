import { DatasitePrototypeShell } from '~/shared';
import DealLauncher from './components/DealLauncher';

export default function DealLauncherPrototype() {
  return (
    <DatasitePrototypeShell productMode="prepare">
      <DealLauncher />
    </DatasitePrototypeShell>
  );
}
