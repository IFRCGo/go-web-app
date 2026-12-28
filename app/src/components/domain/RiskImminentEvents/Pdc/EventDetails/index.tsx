import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    DataDisplayList,
    Heading,
    ListView,
    Message,
    Text,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import { type RiskEventDetailProps } from '#components/domain/RiskImminentEventMap';
import { type RiskApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type PdcResponse = RiskApiResponse<'/api/v1/pdc/'>;
type PdcEventItem = NonNullable<PdcResponse['results']>[number];
type PdcExposure = RiskApiResponse<'/api/v1/pdc/{id}/exposure/'>;

type Props = RiskEventDetailProps<PdcEventItem, PdcExposure | undefined>;

function EventDetails(props: Props) {
    const {
        data: {
            pdc_created_at,
            pdc_updated_at,
            description,
        },
        exposure,
        pending,
        children,
    } = props;

    const strings = useTranslation(i18n);

    interface Exposure {
        value?: number | null;
        valueFormatted?: string | null;
    }

    // NOTE: these are stored as json so we don't have typings for these
    const popExposure = exposure?.population_exposure as {
        total?: Exposure | null;
        households?: Exposure | null;
        vulnerable?: Exposure | null;
    } | null;

    // NOTE: these are stored as json so we don't have typings for these
    const capitalExposure = exposure?.capital_exposure as {
        total?: Exposure | null;
        school?: Exposure | null;
        hospital?: Exposure | null;
    } | null;

    if (pending) {
        return (
            <Message
                pending
                compact
            />
        );
    }

    const populationValues = [
        popExposure?.total?.valueFormatted,
        popExposure?.households?.valueFormatted,
        popExposure?.vulnerable?.valueFormatted,
    ];
    const buildingValues = [
        capitalExposure?.total?.valueFormatted,
        capitalExposure?.school?.valueFormatted,
        capitalExposure?.hospital?.valueFormatted,
    ];
    const hasPopulationExposure = populationValues.some(isDefined);
    const hasBuildingExposure = buildingValues.some(isDefined);

    return (
        <ListView
            layout="block"
            spacing="md"
        >
            <DataDisplayList layout="inline">
                <DataDisplay
                    label={strings.eventDetailsCreatedOn}
                    value={pdc_created_at}
                    valueType="date"
                />
                <DataDisplay
                    label={strings.eventDetailsUpdatedOn}
                    value={pdc_updated_at}
                    valueType="date"
                />
            </DataDisplayList>
            {hasPopulationExposure && (
                <ListView
                    layout="block"
                    spacing="xs"
                >
                    <Heading variant="group">
                        {strings.eventDetailsPopulationHeading}
                    </Heading>
                    <DataDisplayList
                        variant="strong-value"
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3, minColumnSize: 'xs' }}
                        spacing="2xs"
                    >
                        <DataDisplay
                            label={strings.eventDetailsPeople}
                            value={popExposure?.total?.valueFormatted}
                            layout="block"
                            surface="contrast"
                        />
                        <DataDisplay
                            label={strings.eventDetailsHouseholds}
                            value={popExposure?.households?.valueFormatted}
                            layout="block"
                            surface="contrast"
                        />
                        <DataDisplay
                            label={strings.eventDetailsVulnerableGroups}
                            value={popExposure?.vulnerable?.valueFormatted}
                            layout="block"
                            surface="contrast"
                        />
                    </DataDisplayList>
                </ListView>
            )}
            {hasBuildingExposure && (
                <ListView
                    layout="block"
                    spacing="xs"
                >
                    <Heading variant="group">
                        {strings.eventDetailsBuildingsHeading}
                    </Heading>
                    <DataDisplayList
                        variant="strong-value"
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3, minColumnSize: 'xs' }}
                        spacing="2xs"
                    >
                        <DataDisplay
                            label={strings.eventDetailsBuildingsValue}
                            value={capitalExposure?.total?.valueFormatted}
                            layout="block"
                            surface="contrast"
                        />
                        <DataDisplay
                            label={strings.eventDetailsSchools}
                            value={capitalExposure?.school?.valueFormatted}
                            layout="block"
                            surface="contrast"
                        />
                        <DataDisplay
                            label={strings.eventDetailsHospitals}
                            value={capitalExposure?.hospital?.valueFormatted}
                            layout="block"
                            surface="contrast"
                        />
                    </DataDisplayList>
                </ListView>
            )}
            {!hasPopulationExposure && !hasBuildingExposure && (
                <Message
                    compact
                    heading={strings.eventDetailsNoEstimatesHeading}
                    description={strings.eventDetailsNoEstimatesDescription}
                />
            )}
            {isTruthyString(description) && (
                <ListView
                    layout="block"
                    spacing="xs"
                >
                    <Heading variant="group">
                        {strings.eventDetailsSummaryHeading}
                    </Heading>
                    <Text>{description}</Text>
                </ListView>
            )}
            {children}
        </ListView>
    );
}

export default EventDetails;
