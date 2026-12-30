import {
    Fragment,
    useCallback,
    useMemo,
} from 'react';
import {
    EmergenciesIcon,
    FundingCoverageIcon,
    FundingIcon,
    TargetedPopulationIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BarChart,
    Card,
    KeyFigureCard,
    ListView,
    Text,
    TimeSeriesChart,
} from '@ifrc-go/ui/next';
import {
    getDatesSeparatedByMonths,
    getFormattedDateKey,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    encodeDate,
    isDefined,
    isFalsyString,
    isNotDefined,
    listToGroupList,
    listToMap,
    mapToList,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import Page from '#components/next/Page';
import usePermissions from '#hooks/domain/usePermissions';
import { useRequest } from '#utils/restRequest';

import EmergenciesTable from './EmergenciesTable';
import FieldReportTable from './FieldReportsTable';
import FlashUpdateTable from './FlashUpdatesTable';
import Map from './Map';

import i18n from './i18n.json';

function timeSeriesColorSelector() {
    return 'var(--go-ui-color-primary-red)';
}

const xAxisFormatter = (date: Date) => date.toLocaleString(
    navigator.language,
    { month: 'short' },
);

type EmergencyByType = {
    type: string;
    numOfEvents: number;
    typeName: string;
}
function typeSelector(groupedEvent: EmergencyByType) {
    return groupedEvent.type;
}
function numOfEventsSelector(groupedEvent: EmergencyByType) {
    return groupedEvent.numOfEvents;
}
function typeNameSelector(groupedEvent: EmergencyByType) {
    return groupedEvent.typeName;
}
const timeSeriesDataKeys = ['events'];

// FIXME: use a separate utility
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
thirtyDaysAgo.setHours(0, 0, 0, 0);

// FIXME: use a separate utility
const oneYearAgo = new Date();
oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
oneYearAgo.setHours(0, 0, 0, 0);

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { isIfrcAdmin } = usePermissions();
    const {
        pending: eventsPending,
        response: eventsResponse,
    } = useRequest({
        url: '/api/v2/event/',
        query: {
            limit: 9999,
            disaster_start_date__gte: thirtyDaysAgo.toISOString(),
            ordering: '-disaster_start_date',
        },
    });

    const {
        response: regionResponse,
    } = useRequest({
        url: '/api/v2/region/',
    });

    const {
        pending: aggregateEventPending,
        response: aggregateEventResponse,
    } = useRequest({
        url: '/api/v1/aggregate/',
        // FIXME: fix typing in server (low priority)
        query: {
            model_type: 'event',
            unit: 'month',
            start_date: encodeDate(oneYearAgo),
        } as never,
    });

    const dateList = useMemo(
        () => {
            const startDate = oneYearAgo;
            const endDate = new Date();
            return getDatesSeparatedByMonths(startDate, endDate);
        },
        [],
    );

    const [
        numAffected,
        amountRequested,
        funding,
    ] = useMemo(
        () => {
            if (isNotDefined(eventsResponse)) {
                return [];
            }

            const { results: events } = eventsResponse;

            const numAffectedCalculated = sumSafe(
                (events?.map(
                    (event) => {
                        // FIXME: this sort will mutate the data
                        const latestFieldReport = event.field_reports.sort(
                            (a, b) => (
                                new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
                            ),
                        )[0];

                        return sumSafe([event.num_affected, latestFieldReport?.num_affected]);
                    },
                )),
            );

            // FIXME: Let's use flatMap then sumSafe
            const amountRequestedCalculated = sumSafe(
                events?.map(
                    (event) => (
                        sumSafe(event.appeals.map((appeal) => appeal.amount_requested))
                    ),
                ),
            );

            // FIXME: Let's use flatMap then sumSafe
            const fundingCalculated = sumSafe(
                events?.map(
                    (event) => (
                        sumSafe(event.appeals.map((appeal) => appeal.amount_funded))
                    ),
                ),
            );

            return [
                numAffectedCalculated,
                amountRequestedCalculated,
                fundingCalculated,
            ];
        },
        [eventsResponse],
    );

    const emergenciesByType = useMemo(
        () => {
            const emergenciesMapByType = listToGroupList(
                eventsResponse?.results ?? [],
                (event) => event.dtype?.id ?? '<no-key>',
            );

            return mapToList(
                emergenciesMapByType,
                (event, disasterType) => {
                    const dtype = event[0]?.dtype?.name;
                    if (isFalsyString(dtype)) {
                        return undefined;
                    }

                    return {
                        type: disasterType,
                        typeName: dtype,
                        numOfEvents: event.length,
                    };
                },
            ).filter(isDefined);
        },
        [eventsResponse],
    );

    const aggregateDataMap = useMemo(
        () => (
            listToMap(
                aggregateEventResponse ?? [],
                (aggregate) => getFormattedDateKey(aggregate.timespan),
            )
        ),
        [aggregateEventResponse],
    );

    const timeSeriesValueSelector = useCallback(
        (_: string, date: Date) => aggregateDataMap[getFormattedDateKey(date)]?.count ?? 0,
        [aggregateDataMap],
    );

    return (
        <Page
            title={strings.emergenciesTitle}
            heading={strings.emergenciesTableTitle}
            info={(
                <ListView
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 4 }}
                >
                    <KeyFigureCard
                        pending={eventsPending}
                        icon={<EmergenciesIcon />}
                        value={eventsResponse?.count}
                        label={strings.emergenciesStatsTitle}
                    />
                    <KeyFigureCard
                        pending={eventsPending}
                        icon={<TargetedPopulationIcon />}
                        value={numAffected}
                        label={strings.emergenciesStatsAffected}
                    />
                    <KeyFigureCard
                        pending={eventsPending}
                        icon={<FundingCoverageIcon />}
                        value={amountRequested}
                        label={strings.emergenciesStatsRequested}
                    />
                    <KeyFigureCard
                        pending={eventsPending}
                        icon={<FundingIcon />}
                        value={funding}
                        label={strings.emergenciesStatsFunding}
                    />
                </ListView>
            )}
        >
            <ListView layout="grid">
                <Card
                    heading={strings.emergenciesByTypeTitle}
                    pending={eventsPending}
                >
                    <BarChart
                        ariaLabel={strings.emergenciesByTypeTitle}
                        data={emergenciesByType}
                        keySelector={typeSelector}
                        valueSelector={numOfEventsSelector}
                        labelSelector={typeNameSelector}
                    />
                </Card>
                <Card
                    heading={strings.emergenciesOverLastYearTitle}
                    pending={aggregateEventPending}
                >
                    {aggregateEventResponse && (
                        <TimeSeriesChart
                            ariaLabel={strings.emergenciesOverLastYearTitle}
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
            <ListView
                layout="block"
                spacing="sm"
            >
                {eventsResponse && (
                    <Map eventList={eventsResponse.results} />
                )}
                <EmergenciesTable />
            </ListView>
            {isIfrcAdmin && (
                <FlashUpdateTable />
            )}
            <FieldReportTable />
            <ListView
                layout="block"
                spacing="2xs"
            >
                <ListView
                    spacing="2xs"
                    layoutOptions={{ wrap: true }}
                >
                    <Text>
                        {strings.emergencyViewAllReport}
                    </Text>
                    {regionResponse?.results?.map((region, index) => (
                        <Fragment key={region.region_name}>
                            {index !== 0 && <Text>/</Text>}
                            <Link
                                to="allFieldReports"
                                urlSearch={`region=${region.id}`}
                                variant="underline"
                            >
                                {region.region_name}
                            </Link>
                        </Fragment>
                    ))}
                </ListView>
                <Text>
                    {strings.emergencyPerformanceProblems}
                </Text>
            </ListView>
        </Page>
    );
}

Component.displayName = 'Emergencies';
