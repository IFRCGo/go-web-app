import {
    useMemo,
    useState,
} from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BarChart,
    FilterBar,
    ListView,
    Section,
    SelectInput,
    TabPage,
} from '@ifrc-go/ui/next';
import { stringLabelSelector } from '@ifrc-go/ui/utils';
import {
    encodeDate,
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';

import CountryPastEventsChart from '#components/domain/CountryPastEventsChart';
import AppealsTable from '#components/next/domain/AppealsTable';
import WikiLink from '#components/next/WikiLink';
import { type CountryOutletContext } from '#utils/outletContext';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import CountryHistoricalKeyFigures from './CountryHistoricalKeyFigures';
import EmergenciesOverMonth from './EmergenciesOverMonth';

import i18n from './i18n.json';

type TimePeriodKey = 'this-year' | 'past-year' | 'last-two-years' | 'last-five-years' | 'last-ten-years';
type DisasterCountItem = GoApiResponse<'/api/v2/country/{id}/disaster-count/'>[number];

function disasterIdSelector(item: DisasterCountItem) {
    return item.disaster_id;
}

function disasterNameSelector(item: DisasterCountItem) {
    return item.disaster_name;
}

function disasterCountSelector(item: DisasterCountItem) {
    return item.count;
}

function timePeriodKeySelector({ key }: { key: TimePeriodKey }) {
    return key;
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const outletContext = useOutletContext<CountryOutletContext>();
    const { countryId } = outletContext;
    const [selectedTimePeriodKey, setSelectedTimePeriodKey] = useState<TimePeriodKey>('last-five-years');

    const timePeriodOptions = useMemo<{
        key: TimePeriodKey;
        label: string;
        startDate: Date;
        endDate: Date;
    }[]>(
        () => {
            const now = new Date();

            return [
                {
                    key: 'this-year',
                    label: strings.filterThisYearLabel,
                    startDate: new Date(now.getFullYear(), 0, 1),
                    endDate: new Date(now.getFullYear(), 11, 31),
                },
                {
                    key: 'past-year',
                    label: strings.filterPastYearLabel,
                    startDate: new Date(now.getFullYear() - 1, 0, 1),
                    endDate: new Date(now.getFullYear() - 1, 11, 31),
                },
                {
                    key: 'last-two-years',
                    label: strings.filterLastTwoYearsLabel,
                    startDate: new Date(now.getFullYear() - 2, 0, 1),
                    endDate: new Date(now.getFullYear(), 11, 31),
                },
                {
                    key: 'last-five-years',
                    label: strings.filterLastFiveYearsLabel,
                    startDate: new Date(now.getFullYear() - 5, 0, 1),
                    endDate: new Date(now.getFullYear(), 11, 31),
                },
                {
                    key: 'last-ten-years',
                    label: strings.filterLastTenYearsLabel,
                    startDate: new Date(now.getFullYear() - 10, 0, 1),
                    endDate: new Date(now.getFullYear(), 11, 31),
                },
            ];
        },
        [strings],
    );

    const timePeriodMap = useMemo(
        () => listToMap(timePeriodOptions, ({ key }) => key),
        [timePeriodOptions],
    );

    const selectedTimePeriod = isDefined(selectedTimePeriodKey)
        ? timePeriodMap[selectedTimePeriodKey]
        : undefined;

    const {
        pending: disasterCountPending,
        response: disasterCountResponse,
        error: disasterCountError,
    } = useRequest({
        skip: isNotDefined(countryId) || isNotDefined(selectedTimePeriod),
        url: '/api/v2/country/{id}/disaster-count/',
        pathVariables: { id: countryId },
        query: isDefined(selectedTimePeriod) ? ({
            start_date_from: encodeDate(selectedTimePeriod.startDate),
            start_date_to: encodeDate(selectedTimePeriod.endDate),
        }) : undefined,
    });

    const {
        pending: figureResponsePending,
        response: figureResponse,
        // error: figureResponseError,
    } = useRequest({
        skip: isNotDefined(countryId) || isNotDefined(selectedTimePeriod),
        url: '/api/v2/country/{id}/figure/',
        pathVariables: { id: Number(countryId) },
        query: isDefined(selectedTimePeriod) ? ({
            start_date_from: encodeDate(selectedTimePeriod.startDate),
            start_date_to: encodeDate(selectedTimePeriod.endDate),
        }) : undefined,
    });

    if (isNotDefined(selectedTimePeriod)) {
        return null;
    }
    // FIXME: properly handle low data and empty conditions in charts
    return (
        <TabPage
            actions={<WikiLink pathName="user_guide/Country_Pages#previous-events" />}
        >
            <Section
                filterBar={(
                    <FilterBar>
                        <SelectInput
                            name="timePeriod"
                            ariaLabel={strings.timePeriodLabel}
                            options={timePeriodOptions}
                            value={selectedTimePeriodKey}
                            onChange={setSelectedTimePeriodKey}
                            keySelector={timePeriodKeySelector}
                            labelSelector={stringLabelSelector}
                            withoutClearButton
                        />
                    </FilterBar>
                )}
            >
                <ListView
                    layout="block"
                    spacing="xl"
                >
                    {(figureResponsePending || isDefined(figureResponse)) && (
                        <CountryHistoricalKeyFigures
                            data={figureResponse}
                            pending={figureResponsePending}
                        />
                    )}
                    <ListView
                        layout="grid"
                        spacing="xl"
                        layoutOptions={{ minColumnSize: 'lg' }}
                    >
                        <Section
                            heading={strings.emergenciesByDisasterTypeHeading}
                            pending={disasterCountPending}
                            errored={isDefined(disasterCountError)}
                            messages={{
                                errored: disasterCountError?.value.messageForNotification,
                            }}
                        >
                            <BarChart
                                ariaLabel={strings.emergenciesByDisasterTypeHeading}
                                data={disasterCountResponse}
                                keySelector={disasterIdSelector}
                                labelSelector={disasterNameSelector}
                                valueSelector={disasterCountSelector}
                                maxRows={8}
                            />
                        </Section>
                        <EmergenciesOverMonth
                            heading={strings.emergenciesOverMonthHeading}
                            countryId={countryId}
                            startDate={encodeDate(selectedTimePeriod.startDate)}
                            endDate={encodeDate(selectedTimePeriod.endDate)}
                        />
                    </ListView>
                </ListView>
            </Section>
            <CountryPastEventsChart
                countryId={countryId}
            />
            {isDefined(countryId) && (
                <AppealsTable
                    heading={strings.previousOperationsHeading}
                    variant="country"
                    countryId={Number(countryId)}
                    withPastOperations
                />
            )}
        </TabPage>
    );
}

Component.displayName = 'CountryProfilePreviousEvents';
