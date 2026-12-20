import { Outlet } from 'react-router-dom';
import {
    ClinicIcon,
    DeployedIcon,
    EmergencyResponseUnitIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    KeyFigureCard,
    ListView,
    NavigationTabList,
} from '@ifrc-go/ui/next';

import NavigationTab from '#components/next/NavigationTab';
import Page from '#components/next/Page';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const {
        pending: surgeAggregatedResponsePending,
        response: aggregatedResponse,
    } = useRequest({
        url: '/api/v2/deployment/aggregated',
    });

    const keyFigures = (
        <ListView
            layout="grid"
            layoutOptions={{ numPreferredColumns: 4 }}
        >
            <KeyFigureCard
                pending={surgeAggregatedResponsePending}
                icon={<DeployedIcon />}
                value={aggregatedResponse?.active_rapid_response_personnel}
                label={strings.activeRapidResponsePersonnel}
            />
            <KeyFigureCard
                pending={surgeAggregatedResponsePending}
                icon={<DeployedIcon />}
                value={aggregatedResponse?.rapid_response_deployments_this_year}
                label={strings.rapidResponseDeployments}
            />
            <KeyFigureCard
                pending={surgeAggregatedResponsePending}
                icon={<EmergencyResponseUnitIcon />}
                value={aggregatedResponse?.active_emergency_response_units}
                label={strings.activeErus}
            />
            <KeyFigureCard
                pending={surgeAggregatedResponsePending}
                icon={<ClinicIcon />}
                value={aggregatedResponse?.emergency_response_unit_deployed_this_year}
                label={strings.eruDeploymentsThisYear}
            />
        </ListView>
    );

    return (
        <Page
            title={strings.surgeTitle}
            heading={strings.surgeTitle}
            info={keyFigures}
            navigation={(
                <NavigationTabList ariaLabel={strings.surgeNavigationLabel}>
                    <NavigationTab to="activeSurgeDeployments">
                        {strings.activeSurgeDeploymentsTab}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeOverviewLayout"
                        parentRoute
                    >
                        {strings.surgeOverviewTab}
                    </NavigationTab>
                    <NavigationTab to="surgeOperationalToolbox">
                        {strings.operationalToolboxTab}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueLayout"
                        parentRoute
                    >
                        {strings.surgeCatalogueTab}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet />
        </Page>
    );
}

Component.displayName = 'Surge';
