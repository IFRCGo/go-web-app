import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import {
    ListView,
    TimeSeriesChart,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FilterBar,
    Section,
    SelectInput,
} from '@ifrc-go/ui/next';
import {
    getDatesSeparatedByMonths,
    getFormattedDateKey,
    resolveToComponent,
} from '@ifrc-go/ui/utils';
import {
    encodeDate,
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';

import { useRequest } from '#utils/restRequest';

import PointDetails from '../PointDetails';

import i18n from './i18n.json';
import styles from './styles.module.css';

// FIXME: these must be a constant defined somewhere else
// with satisfies
const APPEAL_TYPE_DREF = 0;
const APPEAL_TYPE_EMERGENCY = 1;

type DATA_KEY = 'dref' | 'emergencyAppeal';

const dataKeys: DATA_KEY[] = [
    'dref',
    'emergencyAppeal',
];

const dataKeyToClassNameMap = {
    dref: styles.dref,
    emergencyAppeal: styles.emergencyAppeal,
};
const classNameSelector = (dataKey: DATA_KEY) => dataKeyToClassNameMap[dataKey]!;
const xAxisFormatter = (date: Date) => date.toLocaleString(
    navigator.language,
    { month: 'short' },
);

const dateFormatter = new Intl.DateTimeFormat(
    navigator.language,
    { month: 'long' },
);

const currentDate = new Date();

interface YearOption {
    key: number;
    label: string;
}
// NOTE: the same ten years as the yearly view
const yearOptions: YearOption[] = Array.from(
    { length: 11 },
    (_, index) => {
        const optionYear = currentDate.getFullYear() - index;
        return { key: optionYear, label: String(optionYear) };
    },
);
function yearKeySelector(option: YearOption) {
    return option.key;
}
function yearLabelSelector(option: YearOption) {
    return option.label;
}

interface Props {
    regionId?: number;
    year: number;
    onYearChange: (year: number) => void;
    /** The switch to the yearly view, at the end of the filter row */
    viewSwitch: React.ReactNode;
}

function MonthlyChart(props: Props) {
    const {
        year,
        regionId,
        onYearChange,
        viewSwitch,
    } = props;

    const strings = useTranslation(i18n);
    const dateList = useMemo(
        () => {
            const startDate = new Date(year, 0, 1);
            const endDate = new Date(year, 11, 31);
            return getDatesSeparatedByMonths(startDate, endDate);
        },
        [year],
    );

    const [activePointKey, setActivePointKey] = useState<string>(
        // FIXME: add proper not null check
        () => getFormattedDateKey(dateList[0]!),
    );

    const query = {
        model_type: 'appeal',
        start_date: encodeDate(new Date(year, 0, 1)),
        end_date: encodeDate(new Date(year, 11, 31)),
        sum_amount_funded: 'amount_funded',
        sum_beneficiaries: 'num_beneficiaries',
        unit: 'month',
        region: regionId,
    };

    const {
        pending: monthlyEmergencyAppealPending,
        response: monthlyEmergencyAppealResponse,
        error: monthlyEmergencyAppealError,
    } = useRequest({
        url: '/api/v1/aggregate/',
        query: {
            filter_atype: APPEAL_TYPE_EMERGENCY,
            ...query,
            // FIXME: need to fix typing in server (low priority)
        } as never,
    });

    const {
        response: monthlyDrefResponse,
        pending: monthlyDrefPending,
        error: monthlyDrefError,
    } = useRequest({
        url: '/api/v1/aggregate/',
        query: {
            filter_atype: APPEAL_TYPE_DREF,
            ...query,
            // FIXME: need to fix the typing in server (low priority)
        } as never,
    });

    const pending = monthlyEmergencyAppealPending || monthlyDrefPending;

    const combinedData = useMemo(
        () => {
            if (isNotDefined(monthlyDrefResponse) || isNotDefined(monthlyEmergencyAppealResponse)) {
                return undefined;
            }

            const drefData = listToMap(
                monthlyDrefResponse,
                (appeal) => getFormattedDateKey(appeal.timespan),
            );

            const emergencyAppealData = listToMap(
                monthlyEmergencyAppealResponse,
                (appeal) => getFormattedDateKey(appeal.timespan),
            );

            const data = {
                dref: drefData,
                emergencyAppeal: emergencyAppealData,
            };

            return data;
        },
        [monthlyEmergencyAppealResponse, monthlyDrefResponse],
    );

    const dateListWithData = listToMap(
        dateList,
        (date) => getFormattedDateKey(date),
        (date, key) => ({
            date,
            dref: combinedData?.dref?.[key],
            emergencyAppeal: combinedData?.emergencyAppeal?.[key],
        }),
    );

    const activePointData = activePointKey ? dateListWithData[activePointKey] : undefined;
    const heading = resolveToComponent(
        strings.homeMonthlyChartTitle,
        { year: year ?? '--' },
    );
    const chartValueSelector = useCallback(
        (dataKey: DATA_KEY, date: Date) => {
            const value = combinedData?.[dataKey]?.[getFormattedDateKey(date)]?.count;
            // NOTE: if there are missing values for a given month or year
            // less then the current date we assume the value to be 0
            // FIXME: This could be done in the aggregation logic of the server itself
            if (isNotDefined(value) && date < currentDate) {
                return 0;
            }

            return combinedData?.[dataKey]?.[getFormattedDateKey(date)]?.count;
        },
        [combinedData],
    );

    return (
        <Section
            className={styles.monthlyChart}
            heading={heading}
            filterBar={(
                <FilterBar
                    viewSwitch={viewSwitch}
                >
                    <SelectInput
                        name="year"
                        label={strings.homeMonthlyChartYearLabel}
                        value={year}
                        onChange={onYearChange}
                        options={yearOptions}
                        keySelector={yearKeySelector}
                        labelSelector={yearLabelSelector}
                        withoutClearButton
                    />
                </FilterBar>
            )}
            pending={pending}
            errored={isDefined(monthlyEmergencyAppealError) || isDefined(monthlyDrefError)}
        >
            <ListView
                layout="grid"
                numPreferredGridColumns={3}
            >
                <TimeSeriesChart
                    className={styles.timelineChart}
                    timePoints={dateList}
                    dataKeys={dataKeys}
                    valueSelector={chartValueSelector}
                    classNameSelector={classNameSelector}
                    activePointKey={activePointKey}
                    onTimePointClick={setActivePointKey}
                    xAxisFormatter={xAxisFormatter}
                />
                <PointDetails
                    heading={dateFormatter.format(activePointData?.date) ?? '--'}
                    data={activePointData}
                />
            </ListView>
        </Section>
    );
}

export default MonthlyChart;
