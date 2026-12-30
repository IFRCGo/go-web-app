import { useTranslation } from '@ifrc-go/ui/hooks';
import { PrintDataDisplay } from '@ifrc-go/ui/next/print';
import {
    compareNumber,
    isDefined,
    isFalsyString,
    isNotDefined,
    isTruthyString,
    listToMap,
} from '@togglecorp/fujs';

import PrintTextDiff from '#components/next/PrintTextDiff';
import { type components } from '#generated/types';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import {
    TIMEFRAME_DAYS,
    TIMEFRAME_HOURS,
    TIMEFRAME_MONTHS,
    TIMEFRAME_YEAR,
    type TimeFrameEnumKey,
} from '#utils/constants';

import i18n from './i18n.json';

type OperationActivity = components<'read'>['schemas']['OperationActivity']
    | components<'read'>['schemas']['PrepositioningOperationActivity']
    | components<'read'>['schemas']['EarlyActionOperationActivity'];

type HoursTimeFrameKey = components<'read'>['schemas']['EapHoursTimeframeValueEnumKey'];
type DaysTimeFrameKey = components<'read'>['schemas']['EapDaysTimeframeValueEnumKey'];
type YearsTimeFrameKey = components<'read'>['schemas']['EapYearsTimeframeValueEnumKey'];
type MonthsTimeFrameKey = components<'read'>['schemas']['EapMonthsTimeframeValueEnumKey'];

interface TimelineOptions {
    withActivation?: boolean;
    withoutTimeframe?: boolean;
    activationOneLabel: string;
    activationTwoLabel: string;
}

function getFormattedActivityTimeline(
    activity: OperationActivity | undefined,
    timeValues: (number | string)[],
    options: TimelineOptions,
) {
    if (isNotDefined(activity)) {
        return undefined;
    }

    const {
        timeframe_display,
        activation_one,
        activation_two,
    } = activity;

    const {
        withActivation,
        withoutTimeframe,
        activationOneLabel,
        activationTwoLabel,
    } = options;

    const timeframeDisplay = withoutTimeframe || timeValues.length === 0
        ? undefined
        : [timeValues.join(','), timeframe_display].filter(isTruthyString).join(' ');

    const activationDisplay = withActivation
        ? [
            activation_one ? activationOneLabel : undefined,
            activation_two ? activationTwoLabel : undefined,
        ].filter(isDefined).join(', ')
        : undefined;

    if (isFalsyString(activationDisplay)) {
        return timeframeDisplay;
    }

    if (isFalsyString(timeframeDisplay)) {
        return activationDisplay;
    }

    return `${timeframeDisplay} (${activationDisplay})`;
}

function getFormattedActivityLabel(activity: OperationActivity | undefined, index: number) {
    if (isNotDefined(activity)) {
        return undefined;
    }

    return `${index + 1}. ${activity.activity}`;
}

interface Props {
    activity: OperationActivity;
    prevActivity: OperationActivity | undefined;
    withDiffView: boolean;
    index: number;
    withActivation?: boolean;
    withoutTimeframe?: boolean;
}

/**
 * An activity of an EAP operation as a row of a PrintGrid of two columns:
 * its numbered title and its timeline (time values and activations)
 */
function PrintableActivityOutput(props: Props) {
    const {
        activity,
        prevActivity,
        withDiffView,
        index,
        withActivation,
        withoutTimeframe,
    } = props;

    const strings = useTranslation(i18n);

    const {
        eap_years_timeframe_value,
        eap_months_timeframe_value,
        eap_days_timeframe_value,
        eap_hours_timeframe_value,
    } = useGlobalEnums();

    const hoursTimeframeMap = listToMap(
        eap_hours_timeframe_value,
        ({ key }) => key,
        ({ value: label }) => label,
    );
    const daysTimeframeMap = listToMap(
        eap_days_timeframe_value,
        ({ key }) => key,
        ({ value: label }) => label,
    );
    const monthsTimeframeMap = listToMap(
        eap_months_timeframe_value,
        ({ key }) => key,
        ({ value: label }) => label,
    );
    const yearsTimeframeMap = listToMap(
        eap_years_timeframe_value,
        ({ key }) => key,
        ({ value: label }) => label,
    );

    // NOTE: time values show as their enum labels, sorted; unknown units keep the numbers
    const getTimeValues = (
        timeArray: number[] | undefined | null,
        timeframeKey: TimeFrameEnumKey | undefined | null,
    ): (number | string)[] => {
        if (isNotDefined(timeArray)) {
            return [];
        }

        const sortedTimeValue = timeArray.toSorted(compareNumber);

        if (timeframeKey === TIMEFRAME_HOURS && isDefined(hoursTimeframeMap)) {
            return sortedTimeValue.map(
                (hour) => hoursTimeframeMap?.[hour as HoursTimeFrameKey],
            ).filter(isDefined);
        }
        if (timeframeKey === TIMEFRAME_DAYS && isDefined(daysTimeframeMap)) {
            return sortedTimeValue.map(
                (day) => daysTimeframeMap?.[day as DaysTimeFrameKey],
            ).filter(isDefined);
        }
        if (timeframeKey === TIMEFRAME_MONTHS && isDefined(monthsTimeframeMap)) {
            return sortedTimeValue.map(
                (month) => monthsTimeframeMap?.[month as MonthsTimeFrameKey],
            ).filter(isDefined);
        }
        if (timeframeKey === TIMEFRAME_YEAR && isDefined(yearsTimeframeMap)) {
            return sortedTimeValue.map(
                (year) => yearsTimeframeMap?.[year as YearsTimeFrameKey],
            ).filter(isDefined);
        }

        return sortedTimeValue;
    };

    const timelineOptions = {
        withActivation,
        withoutTimeframe,
        activationOneLabel: strings.printableActivityOutputActivationOneLabel,
        activationTwoLabel: strings.printableActivityOutputActivationTwoLabel,
    };

    const timeline = getFormattedActivityTimeline(
        activity,
        getTimeValues(activity.time_value, activity.timeframe),
        timelineOptions,
    );
    const prevTimeline = getFormattedActivityTimeline(
        prevActivity,
        getTimeValues(prevActivity?.time_value, prevActivity?.timeframe),
        timelineOptions,
    );

    return (
        <PrintDataDisplay
            label={(
                <PrintTextDiff
                    value={getFormattedActivityLabel(activity, index)}
                    prevValue={getFormattedActivityLabel(prevActivity, index)}
                    withDiffView={withDiffView}
                    inline
                />
            )}
            value={timeline}
            valueType="text"
            withDiffView={withDiffView}
            prevValue={prevTimeline}
            layout="cells"
        />
    );
}

export default PrintableActivityOutput;
