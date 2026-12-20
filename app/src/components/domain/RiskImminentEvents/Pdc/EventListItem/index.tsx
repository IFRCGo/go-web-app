import {
    LocationIcon,
    TimeLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { DateDisplay } from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';

import HazardTypeIcon from '#components/domain/HazardTypeIcon';
import ImminentEventListItem from '#components/domain/ImminentEventListItem';
import ImminentEventMetaItem from '#components/domain/ImminentEventMetaItem';
import { type RiskEventListItemProps } from '#components/domain/RiskImminentEventMap';
import { type RiskApiResponse } from '#utils/restRequest';

import splitPdcHazardName from '../utils';

import i18n from './i18n.json';

type ImminentEventResponse = RiskApiResponse<'/api/v1/pdc/'>;
type PdcEventItem = NonNullable<ImminentEventResponse['results']>[number];

type Props = RiskEventListItemProps<PdcEventItem>;

function EventListItem(props: Props) {
    const {
        data: {
            id,
            hazard_name,
            hazard_type,
            start_date,
        },
        expanded,
        onExpandClick,
        className,
        children,
    } = props;

    const strings = useTranslation(i18n);

    const nameParts = splitPdcHazardName(hazard_name);

    const hazardTypeLabel = isDefined(nameParts?.type) && (
        isDefined(nameParts.magnitude)
            ? resolveToString(
                strings.pdcEventTypeWithMagnitude,
                { type: nameParts.type, magnitude: nameParts.magnitude },
            )
            : nameParts.type
    );
    const hazardType = hazardTypeLabel && (
        <ImminentEventMetaItem>
            {hazardTypeLabel}
        </ImminentEventMetaItem>
    );

    return (
        <ImminentEventListItem
            className={className}
            heading={nameParts?.place ?? '--'}
            icon={<HazardTypeIcon hazardType={hazard_type} />}
            // NOTE: in the list the hazard follows the name; open, it leads the facts
            headingSuffix={hazardTypeLabel}
            description={(
                <>
                    {expanded && hazardType}
                    <ImminentEventMetaItem icon={<TimeLineIcon />}>
                        <DateDisplay value={start_date} />
                    </ImminentEventMetaItem>
                    {isDefined(nameParts?.country) && (
                        <ImminentEventMetaItem icon={<LocationIcon />}>
                            {nameParts.country}
                        </ImminentEventMetaItem>
                    )}
                </>
            )}
            expanded={expanded}
            eventId={id}
            onExpandClick={onExpandClick}
        >
            {children}
        </ImminentEventListItem>
    );
}

export default EventListItem;
