import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    DataDisplayList,
    MonthRangeChart,
    Section,
    SourceDisplay,
} from '@ifrc-go/ui/next';
import {
    compareNumber,
    isDefined,
    isNotDefined,
    unique,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type DatabankResponse = GoApiResponse<'/api/v2/country/{id}/databank/'>;
type AcapsEvent = DatabankResponse['acaps'][number];

const ACAPS_SEASONAL_CALENDAR_URL = 'https://www.acaps.org/en/thematics/all-topics/seasonal-calendar';

// NOTE: the event types are keys in the data (not translated), in the order of
// their bands; the pastels are GO's hazard colours and the design's agriculture sage
const eventTypeColors: Record<string, string> = {
    'Planting and growing': '#b7c992',
    Harvest: '#c9ccb7',
    'Seasonal hazard': '#a4bede',
    'Lean season': '#b68fba',
    Livestock: '#97b8c2',
    Outbreak: '#eca48c',
};
const eventTypeOrder = Object.keys(eventTypeColors);

// NOTE: the month names are keys in the data
const monthNumbers: Record<string, number> = {
    January: 1,
    February: 2,
    March: 3,
    April: 4,
    May: 5,
    June: 6,
    July: 7,
    August: 8,
    September: 9,
    October: 10,
    November: 11,
    December: 12,
};

interface SeasonalEvent {
    key: string;
    label: string;
    eventType: string;
    months: number[];
    acapsEvent: AcapsEvent;
}

function getEventTypeRank(eventType: string) {
    const rank = eventTypeOrder.indexOf(eventType);
    return rank === -1 ? eventTypeOrder.length : rank;
}

/**
 * The calendar entries in the order of their bands; entries the data repeats
 * word for word show once
 */
function getSeasonalEvents(acapsEvents: AcapsEvent[] | undefined) {
    const seasonalEvents = (acapsEvents ?? []).map((acapsEvent): SeasonalEvent | undefined => {
        const eventType = acapsEvent.event_type?.[0];
        const months = (acapsEvent.month ?? [])
            .map((month) => monthNumbers[month])
            .filter(isDefined)
            .sort(compareNumber);
        if (isNotDefined(eventType) || months.length === 0) {
            return undefined;
        }
        const label = (acapsEvent.label ?? []).join(', ').trim();
        return {
            key: [eventType, label, months.join(','), acapsEvent.event?.join(','), acapsEvent.source].join('|'),
            label,
            eventType,
            months,
            acapsEvent,
        };
    }).filter(isDefined);

    return unique(seasonalEvents, (seasonalEvent) => seasonalEvent.key)
        .sort((a, b) => compareNumber(
            getEventTypeRank(a.eventType),
            getEventTypeRank(b.eventType),
        ));
}

function seasonalEventKeySelector(seasonalEvent: SeasonalEvent) {
    return seasonalEvent.key;
}
function seasonalEventLabelSelector(seasonalEvent: SeasonalEvent) {
    return seasonalEvent.label;
}
function seasonalEventMonthsSelector(seasonalEvent: SeasonalEvent) {
    return seasonalEvent.months;
}
function seasonalEventGroupSelector(seasonalEvent: SeasonalEvent) {
    return seasonalEvent.eventType;
}
function seasonalEventColorSelector(seasonalEvent: SeasonalEvent) {
    return eventTypeColors[seasonalEvent.eventType];
}

interface Props {
    acapsEvents: AcapsEvent[] | undefined;
    pending?: boolean;
}

/** A country's recurring seasons, harvests and hazards over the year, from ACAPS */
function CountrySeasonalCalendar(props: Props) {
    const {
        acapsEvents,
        pending,
    } = props;

    const strings = useTranslation(i18n);
    const seasonalEvents = getSeasonalEvents(acapsEvents);

    const tooltipSelector = useCallback(
        (seasonalEvent: SeasonalEvent) => {
            const { acapsEvent } = seasonalEvent;
            return (
                <DataDisplayList variant="strong-label">
                    <DataDisplay
                        label={strings.countrySeasonalCalendarEventTypeLabel}
                        value={acapsEvent.event_type?.join(', ')}
                        valueType="text"
                    />
                    <DataDisplay
                        label={strings.countrySeasonalCalendarEventLabel}
                        value={acapsEvent.event?.join(', ')}
                        valueType="text"
                    />
                    <DataDisplay
                        label={strings.countrySeasonalCalendarMonthsLabel}
                        value={acapsEvent.month?.join(', ')}
                        valueType="text"
                    />
                    <DataDisplay
                        label={strings.countrySeasonalCalendarSourceLabel}
                        value={acapsEvent.source}
                        valueType="text"
                    />
                </DataDisplayList>
            );
        },
        [strings],
    );

    return (
        <Section
            heading={strings.countrySeasonalCalendarHeading}
            pending={pending}
            empty={seasonalEvents.length === 0}
            messages={{ empty: strings.countrySeasonalCalendarEmptyMessage }}
            footerActions={(
                <SourceDisplay>
                    <Link
                        href={ACAPS_SEASONAL_CALENDAR_URL}
                        external
                        variant="underline"
                    >
                        {strings.countrySeasonalCalendarAcapsLabel}
                    </Link>
                </SourceDisplay>
            )}
        >
            <MonthRangeChart
                ariaLabel={strings.countrySeasonalCalendarHeading}
                data={seasonalEvents}
                keySelector={seasonalEventKeySelector}
                labelSelector={seasonalEventLabelSelector}
                monthsSelector={seasonalEventMonthsSelector}
                groupSelector={seasonalEventGroupSelector}
                colorSelector={seasonalEventColorSelector}
                tooltipSelector={tooltipSelector}
            />
        </Section>
    );
}

export default CountrySeasonalCalendar;
