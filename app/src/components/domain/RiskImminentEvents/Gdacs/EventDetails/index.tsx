import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    DataDisplayList,
    ListView,
    Message,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import { type RiskEventDetailProps } from '#components/domain/RiskImminentEventMap';
import Link from '#components/next/Link';
import { type RiskApiResponse } from '#utils/restRequest';

import { type GdacsEventDetails } from '../utils';

import i18n from './i18n.json';

type GdacsResponse = RiskApiResponse<'/api/v1/gdacs/'>;
type GdacsItem = NonNullable<GdacsResponse['results']>[number];
type GdacsExposure = RiskApiResponse<'/api/v1/gdacs/{id}/exposure/'>;

interface GdacsPopulationExposure {
    death?: number;
    displaced?: number;
    exposed_population?: string;
    people_affected?: string;
    impact?: string;
}

type Props = RiskEventDetailProps<GdacsItem, GdacsExposure | undefined>;

function EventDetails(props: Props) {
    const {
        data: {
            event_details,
        },
        exposure,
        pending,
        children,
    } = props;

    const strings = useTranslation(i18n);

    const populationExposure = exposure?.population_exposure as GdacsPopulationExposure | undefined;
    const eventDetails = event_details as GdacsEventDetails | undefined;

    if (pending) {
        return (
            <Message
                pending
                compact
            />
        );
    }

    const withSeverity = isDefined(eventDetails?.severitydata) && eventDetails?.eventtype !== 'FL';

    return (
        <ListView
            layout="block"
            spacing="xs"
        >
            {/* NOTE: the figures and the map layers share one stack and one gap */}
            <ListView
                layout="block"
                spacing="2xs"
            >
                <DataDisplayList
                    variant="strong-value"
                    spacing="2xs"
                >
                    {withSeverity && (
                        <DataDisplay
                            label={strings.eventSeverityLabel}
                            value={eventDetails?.severitydata?.severitytext}
                            valueType="text"
                            layout="block"
                            surface="contrast"
                        />
                    )}
                    {isDefined(populationExposure?.death) && (
                        <DataDisplay
                            label={strings.eventDeathLabel}
                            value={populationExposure.death}
                            valueType="number"
                            format="compact"
                            layout="block"
                            surface="contrast"
                        />
                    )}
                    {isDefined(populationExposure?.displaced) && (
                        <DataDisplay
                            label={strings.eventDisplacedLabel}
                            value={populationExposure.displaced}
                            valueType="number"
                            format="compact"
                            layout="block"
                            surface="contrast"
                        />
                    )}
                    {isDefined(populationExposure?.exposed_population) && (
                        <DataDisplay
                            label={strings.eventPopulationLabel}
                            value={populationExposure.exposed_population}
                            layout="block"
                            surface="contrast"
                        />
                    )}
                    {isDefined(populationExposure?.people_affected) && (
                        <DataDisplay
                            label={strings.eventPeopleAffectedLabel}
                            value={populationExposure.people_affected}
                            layout="block"
                            surface="contrast"
                        />
                    )}
                    {isDefined(populationExposure?.impact) && (
                        <DataDisplay
                            label={strings.eventImpactLabel}
                            value={populationExposure.impact}
                            layout="block"
                            surface="contrast"
                        />
                    )}
                </DataDisplayList>
                {children}
            </ListView>
            {isDefined(eventDetails?.source) && (
                <DataDisplay
                    label={strings.eventSourceLabel}
                    value={eventDetails.source}
                    valueType="text"
                />
            )}
            {isDefined(eventDetails?.url?.report) && (
                <Link
                    href={eventDetails.url.report}
                    external
                    variant="underline"
                >
                    {strings.eventMoreDetailsLink}
                </Link>
            )}
        </ListView>
    );
}

export default EventDetails;
