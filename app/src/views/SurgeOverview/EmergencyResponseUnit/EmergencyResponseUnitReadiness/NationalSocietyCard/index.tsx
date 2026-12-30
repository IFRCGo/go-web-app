import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Card,
    DataDisplay,
    Dialog,
    Section,
    useDialogState,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    listToGroupList,
} from '@togglecorp/fujs';

import { joinStrings } from '#utils/common';
import {
    NS_CONTRIBUTION_HOLDS_ERU,
    NS_CONTRIBUTION_SUPPORTS_ERU,
} from '#utils/constants';
import { type GoApiResponse } from '#utils/restRequest';

import EruReadinessList from '../EruReadinessList';

import i18n from './i18n.json';

type GetEruReadinessResponse = GoApiResponse<'/api/v2/eru-readiness/'>;
type EruReadinessListItem = NonNullable<GetEruReadinessResponse['results']>[number];

interface Props {
    eruData: EruReadinessListItem;
}

function NationalSocietyCard(props: Props) {
    const {
        eruData,
    } = props;

    const strings = useTranslation(i18n);

    const readinessDialog = useDialogState();

    const eruTypes = joinStrings(eruData.eru_types.map((eruType) => eruType.type_display));

    const groupedByNsContribution = useMemo(() => (
        listToGroupList(
            eruData.eru_types,
            (eru) => eru.ns_contribution,
        )
    ), [eruData]);

    return (
        <Card
            heading={eruData?.eru_owner_details?.national_society_country_details?.society_name ?? '??'}
            withCompactHeading
            description={(
                <DataDisplay
                    label={strings.emergencyResponseUnitOwnerNSCardLastUpdated}
                    value={eruData.updated_at}
                    valueType="date"
                    variant="plain"
                    textSize="sm"
                />
            )}
            withSeparatedFooter
            footerActions={(
                <Button
                    name={undefined}
                    onClick={readinessDialog.open}
                    variant="tertiary"
                >
                    {strings.eruNSSeeReadinessInfoButton}
                </Button>
            )}
        >
            <DataDisplay
                label={strings.eruTypesLabel}
                value={eruTypes}
                valueType="text"
                variant="strong-value"
            />
            {readinessDialog.isOpen && (
                <Dialog
                    heading={
                        eruData.eru_owner_details.national_society_country_details.society_name
                    }
                    description={strings.eruNSReadinessInformationHeading}
                    onClose={readinessDialog.close}
                >
                    {isNotDefined(groupedByNsContribution)
                        && (strings.nationalReadinessNoData)}
                    {isDefined(groupedByNsContribution[NS_CONTRIBUTION_HOLDS_ERU]) && (
                        <Section heading={strings.emergencyHoldingERUTitle}>
                            {groupedByNsContribution[NS_CONTRIBUTION_HOLDS_ERU]?.map(
                                (eruType) => (
                                    <EruReadinessList
                                        key={eruType.id}
                                        heading={eruType.type_display}
                                        fundingReadiness={eruType.funding_readiness}
                                        equipmentReadiness={eruType.equipment_readiness}
                                        peopleReadiness={eruType.people_readiness}
                                    />
                                ),
                            )}
                        </Section>
                    )}
                    {isDefined(groupedByNsContribution[NS_CONTRIBUTION_SUPPORTS_ERU]) && (
                        <Section heading={strings.emergencySupportERUTitle}>
                            {groupedByNsContribution[NS_CONTRIBUTION_SUPPORTS_ERU]?.map(
                                (eruType) => (
                                    <EruReadinessList
                                        key={eruType.id}
                                        heading={eruType.type_display}
                                        fundingReadiness={eruType.funding_readiness}
                                        equipmentReadiness={eruType.equipment_readiness}
                                        peopleReadiness={eruType.people_readiness}
                                    />
                                ),
                            )}
                        </Section>
                    )}
                </Dialog>
            )}
        </Card>
    );
}

export default NationalSocietyCard;
