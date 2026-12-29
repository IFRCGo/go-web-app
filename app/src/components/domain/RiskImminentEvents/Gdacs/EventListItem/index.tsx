import {
    CheckboxBlankCircleFillIcon,
    LocationIcon,
    TimeLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DateDisplay,
    DateRangeDisplay,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import { isTruthyString } from '@togglecorp/fujs';

import HazardTypeIcon from '#components/domain/HazardTypeIcon';
import ImminentEventListItem from '#components/domain/ImminentEventListItem';
import ImminentEventMetaItem from '#components/domain/ImminentEventMetaItem';
import { type RiskEventListItemProps } from '#components/domain/RiskImminentEventMap';
import { type RiskApiResponse } from '#utils/restRequest';

import {
    gdacsAlertLevelToStatus,
    type GdacsEventDetails,
} from '../utils';

import i18n from './i18n.json';

type ImminentEventResponse = RiskApiResponse<'/api/v1/gdacs/'>;
type GdacsItem = NonNullable<ImminentEventResponse['results']>[number];

type Props = RiskEventListItemProps<GdacsItem>;

function EventListItem(props: Props) {
    const {
        data: {
            id,
            hazard_name,
            hazard_type,
            hazard_type_display,
            start_date,
            end_date,
            event_details,
        },
        expanded,
        onExpandClick,
        className,
        children,
    } = props;

    const strings = useTranslation(i18n);

    const eventDetails = event_details as GdacsEventDetails | undefined;
    const alertLevel = eventDetails?.alertlevel;

    // NOTE: GDACS names an event by its alert, hazard, place and dates; the
    // facts row shows the rest, so a storm's name, or else the place, is enough
    const name = [
        eventDetails?.eventname,
        eventDetails?.country,
        hazard_name,
    ].find(isTruthyString);
    const country = eventDetails?.country;
    const countryInFacts = isTruthyString(country) && country !== name;

    const isSingleDay = start_date?.slice(0, 10) === end_date?.slice(0, 10);

    const hazardType = (
        <ImminentEventMetaItem>
            {hazard_type_display}
        </ImminentEventMetaItem>
    );

    return (
        <ImminentEventListItem
            className={className}
            eventId={id}
            expanded={expanded}
            onExpandClick={onExpandClick}
            icon={<HazardTypeIcon hazardType={hazard_type} />}
            heading={name ?? '--'}
            // NOTE: in the list the hazard follows the name; open, it leads the facts
            headingSuffix={hazard_type_display}
            description={(
                <>
                    {expanded && hazardType}
                    <ImminentEventMetaItem icon={<TimeLineIcon />}>
                        {isSingleDay ? (
                            <DateDisplay value={start_date} />
                        ) : (
                            <DateRangeDisplay
                                startDate={start_date}
                                endDate={end_date}
                            />
                        )}
                    </ImminentEventMetaItem>
                    {countryInFacts && (
                        <ImminentEventMetaItem icon={<LocationIcon />}>
                            {country}
                        </ImminentEventMetaItem>
                    )}
                    {isTruthyString(alertLevel) && (
                        <ImminentEventMetaItem
                            icon={(
                                <Text status={gdacsAlertLevelToStatus[alertLevel]}>
                                    <CheckboxBlankCircleFillIcon />
                                </Text>
                            )}
                        >
                            {resolveToString(
                                strings.gdacsEventAlertLevel,
                                { alertLevel },
                            )}
                        </ImminentEventMetaItem>
                    )}
                </>
            )}
        >
            {children}
        </ImminentEventListItem>
    );
}

export default EventListItem;
