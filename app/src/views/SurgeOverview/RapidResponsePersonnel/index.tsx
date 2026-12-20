import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BarChart,
    Card,
    ListView,
    TabPage,
    TimeSeriesChart,
} from '@ifrc-go/ui/next';
import {
    getDatesSeparatedByMonths,
    getFormattedDateKey,
    resolveToString,
} from '@ifrc-go/ui/utils';

import { useRequest } from '#utils/restRequest';
import { type GoApiResponse } from '#utils/restRequest';
import ActiveRapidResponseTable from '#views/ActiveSurgeDeployments/ActiveRapidResponseTable';
import OngoingRapidResponseDeployments from '#views/ActiveSurgeDeployments/OngoingRapidResponseDeployments';

import i18n from './i18n.json';

type GetDeploymentsByNationalSocietyResponse = GoApiResponse<'/api/v2/deployment/aggregated_by_ns'>;
type DeploymentsByNationalSociety = GetDeploymentsByNationalSocietyResponse[number];

const timeSeriesDataKeys = ['deployments'];
const currentYear = new Date().getFullYear();
const oneYearAgo = new Date();
oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
oneYearAgo.setDate(1);
oneYearAgo.setMonth(oneYearAgo.getMonth() + 1);
oneYearAgo.setHours(0, 0, 0, 0);

const xAxisFormatter = (date: Date) => date.toLocaleString(
    navigator.language,
    { month: 'short' },
);

function timeSeriesColorSelector() {
    return 'var(--go-ui-color-primary-red)';
}

function deploymentSelector(deployment: DeploymentsByNationalSociety) {
    return deployment.id;
}

function deploymentCountSelector(deployment: DeploymentsByNationalSociety) {
    return deployment.deployments_count ?? 0;
}

function deploymentNationalSocietySelector(deployment: DeploymentsByNationalSociety) {
    return deployment.society_name;
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const {
        pending: deploymentByNationalSocietyPending,
        response: deploymentsByNationalSocietyResponse,
    } = useRequest({
        url: '/api/v2/deployment/aggregated_by_ns',
    });

    const {
        pending: deploymentsByMonthPending,
        response: deploymentsByMonth,
    } = useRequest({
        url: '/api/v2/deployment/aggregated_by_month',
    });

    const dateList = useMemo(
        () => {
            const startDate = oneYearAgo;
            const endDate = new Date();
            return getDatesSeparatedByMonths(startDate, endDate);
        },
        [],
    );

    const timeSeriesValueSelector = useCallback(
        (_: string, date: Date) => deploymentsByMonth?.find(
            (deployment) => (
                getFormattedDateKey(deployment.date) === getFormattedDateKey(date)
            ),
        )?.count ?? 0,
        [deploymentsByMonth],
    );

    const pending = deploymentByNationalSocietyPending || deploymentsByMonthPending;

    const topNationalSocietiesHeading = resolveToString(
        strings.topFiveNationalSociety,
        { year: String(currentYear) },
    );

    return (
        <TabPage>
            <ListView layout="grid">
                <Card
                    heading={topNationalSocietiesHeading}
                    pending={pending}
                >
                    <BarChart
                        ariaLabel={topNationalSocietiesHeading}
                        data={deploymentsByNationalSocietyResponse}
                        keySelector={deploymentSelector}
                        valueSelector={deploymentCountSelector}
                        labelSelector={deploymentNationalSocietySelector}
                    />
                </Card>
                <Card
                    heading={strings.ongoingDeployments}
                    pending={pending}
                >
                    {deploymentsByNationalSocietyResponse && (
                        <TimeSeriesChart
                            ariaLabel={strings.ongoingDeployments}
                            timePoints={dateList}
                            dataKeys={timeSeriesDataKeys}
                            valueSelector={timeSeriesValueSelector}
                            colorSelector={timeSeriesColorSelector}
                            xAxisFormatter={xAxisFormatter}
                            size="sm"
                        />
                    )}
                </Card>
            </ListView>
            <ActiveRapidResponseTable />
            <OngoingRapidResponseDeployments />
        </TabPage>
    );
}

Component.displayName = 'RapidResponsePersonnel';
