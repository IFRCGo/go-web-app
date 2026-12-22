import {
    ChartAxes,
    ChartContainer,
    ChartPoint,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    DateDisplay,
    Section,
    Tooltip,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import useTemporalChartData from '#hooks/useTemporalChartData';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface Props {
    heading: React.ReactNode;
    startDate: string | undefined;
    endDate: string | undefined;
    countryId: string | undefined;
}

function EmergenciesOverMonth(props: Props) {
    const {
        heading,
        startDate,
        endDate,
        countryId,
    } = props;

    const strings = useTranslation(i18n);

    const {
        pending: disasterMonthlyCountPending,
        response: disasterMonthlyCountResponse,
        error: disasterMonthlyCountError,
    } = useRequest({
        skip: isNotDefined(countryId)
            || isNotDefined(startDate)
            || isNotDefined(endDate),
        url: '/api/v2/country/{id}/disaster-monthly-count/',
        pathVariables: { id: countryId },
        query: {
            start_date_from: startDate,
            start_date_to: endDate,
        },
    });

    const chartData = useTemporalChartData(
        disasterMonthlyCountResponse,
        {
            keySelector: (datum, i) => `${datum.date}-${i}`,
            xValueSelector: (datum) => datum.date,
            yValueSelector: (datum) => datum.targeted_population,
            yearlyChart: true,
            yValueStartsFromZero: true,
        },
    );

    return (
        <Section
            heading={heading}
            pending={disasterMonthlyCountPending}
            errored={isDefined(disasterMonthlyCountError)}
        >
            <ChartContainer
                className={styles.emergenciesOverMonth}
                chartData={chartData}
            >
                {chartData.chartPoints.map(
                    (dataPoint) => (
                        <ChartPoint
                            className={styles.dataPoint}
                            x={dataPoint.x}
                            y={dataPoint.y}
                            key={dataPoint.key}
                            hoverable
                        >
                            <Tooltip
                                heading={dataPoint.originalData.disaster_name}
                                description={(
                                    <>
                                        <DateDisplay value={dataPoint.originalData.date} />
                                        <DataDisplay
                                            label={strings.emergenciesOverMonthTargetedPopulation}
                                            value={dataPoint.originalData.targeted_population}
                                            valueType="number"
                                            variant="plain"
                                        />
                                    </>
                                )}
                            />
                        </ChartPoint>
                    ),
                )}
                <ChartAxes chartData={chartData} />
            </ChartContainer>
        </Section>
    );
}

export default EmergenciesOverMonth;
