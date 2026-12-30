import { TabPage } from '@ifrc-go/ui/next';

import OngoingEruDeployments from '#views/ActiveSurgeDeployments/OngoingEruDeployments';

import EmergencyResponseUnitReadiness from './EmergencyResponseUnitReadiness';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    return (
        <TabPage>
            <EmergencyResponseUnitReadiness />
            <OngoingEruDeployments />
        </TabPage>
    );
}

Component.displayName = 'EmergencyResponseUnit';
