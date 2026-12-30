import { useParams } from 'react-router-dom';
import {
    DeployedIcon,
    EmergencyResponseUnitIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    KeyFigureCard,
    ListView,
    TabPage,
} from '@ifrc-go/ui/next';

import { useRequest } from '#utils/restRequest';

import DeployedErusTable from './DeployedErusTable';
import RapidResponsePersonnelTable from './RapidResponsePersonnelTable';
import SurgeTable from './SurgeTable';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { emergencyId } = useParams<{ emergencyId: string }>();
    const strings = useTranslation(i18n);

    const {
        pending: deploymentPending,
        response: deploymentResponse,
    } = useRequest({
        url: '/api/v2/deployment/aggregated',
        preserveResponse: true,
        // FIXME: fix typings in server (low priority)
        query: {
            event: Number(emergencyId),
        } as never,
    });

    return (
        <TabPage>
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 4 }}
            >
                <KeyFigureCard
                    pending={deploymentPending}
                    icon={<DeployedIcon />}
                    value={deploymentResponse?.active_rapid_response_personnel}
                    format="compact"
                    label={strings.emergencyActiveDeployments}
                />
                <KeyFigureCard
                    pending={deploymentPending}
                    icon={<EmergencyResponseUnitIcon />}
                    value={deploymentResponse?.active_emergency_response_units}
                    format="compact"
                    label={strings.emergencyActiveErus}
                />
            </ListView>
            <SurgeTable emergencyId={emergencyId} />
            <RapidResponsePersonnelTable emergencyId={emergencyId} />
            <DeployedErusTable emergencyId={emergencyId} />
        </TabPage>
    );
}

Component.displayName = 'EmergencySurge';
