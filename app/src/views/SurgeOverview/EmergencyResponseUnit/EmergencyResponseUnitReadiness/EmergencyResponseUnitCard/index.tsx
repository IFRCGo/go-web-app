import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Card,
    DataDisplay,
    Dialog,
    ListView,
    Section,
    useDialogState,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    listToGroupList,
} from '@togglecorp/fujs';

import {
    NS_CONTRIBUTION_HOLDS_ERU,
    NS_CONTRIBUTION_SUPPORTS_ERU,
} from '#utils/constants';
import { type GoApiResponse } from '#utils/restRequest';

import EruReadinessList from '../EruReadinessList';
import ReadinessIconList from '../ReadinessIconList';

import i18n from './i18n.json';

type EruReadinessTypeResponse = GoApiResponse<'/api/v2/eru-readiness-type/'>;
type EruReadinessType = NonNullable<EruReadinessTypeResponse['results']>[number];
type EruReadiness = NonNullable<EruReadinessType['eru_readiness']>[number];

// NOTE: the owner and the update date come from the type's latest readiness, which can be missing
export type ReadinessList = Array<EruReadinessType & {
    eruOwner: EruReadiness['eru_owner_details'] | undefined;
    updatedAt: EruReadiness['updated_at'] | undefined;
}>;

interface Props {
    typeDisplay: string;
    nationalSocieties: string;
    fundingReadiness: number | undefined;
    equipmentReadiness: number | undefined;
    peopleReadiness: number | undefined;
    updatedAt: number | undefined;
    readinessList: ReadinessList;
}

function EmergencyResponseUnitTypeCard(props: Props) {
    const {
        typeDisplay,
        nationalSocieties,
        fundingReadiness,
        equipmentReadiness,
        peopleReadiness,
        updatedAt,
        readinessList,
    } = props;

    const strings = useTranslation(i18n);

    const groupedByNsContribution = useMemo(() => (
        listToGroupList(
            readinessList,
            (eru) => eru.ns_contribution,
        )
    ), [readinessList]);

    const readinessDialog = useDialogState();

    return (
        <Card
            heading={typeDisplay}
            description={(
                <DataDisplay
                    label={strings.emergencyResponseUnitOwnerCardLastUpdated}
                    value={updatedAt}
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
                    {strings.eruSeeReadinessInfoButton}
                </Button>
            )}
        >
            <DataDisplay
                label={strings.emergencyResponseUnitNationalSociety}
                value={nationalSocieties}
                valueType="text"
                variant="strong-value"
            />
            <ListView
                layout="grid"
                layoutOptions={{
                    numPreferredColumns: 3,
                    minColumnSize: 'xs',
                }}
            >
                <ReadinessIconList
                    fundingReadiness={fundingReadiness}
                    equipmentReadiness={equipmentReadiness}
                    peopleReadiness={peopleReadiness}
                />
            </ListView>
            {readinessDialog.isOpen && (
                <Dialog
                    heading={typeDisplay}
                    description={strings.eruReadinessInformationHeading}
                    onClose={readinessDialog.close}
                >
                    {isNotDefined(groupedByNsContribution)
                        && (strings.eruReadinessNoData)}
                    {isDefined(groupedByNsContribution[NS_CONTRIBUTION_HOLDS_ERU]) && (
                        <Section heading={strings.eruHoldingERUTitle}>
                            {groupedByNsContribution[NS_CONTRIBUTION_HOLDS_ERU]?.map(
                                (readiness) => (
                                    <EruReadinessList
                                        key={readiness.id}
                                        heading={readiness.eruOwner
                                            ?.national_society_country_details
                                            .society_name}
                                        fundingReadiness={readiness.funding_readiness}
                                        equipmentReadiness={readiness.equipment_readiness}
                                        peopleReadiness={readiness.people_readiness}
                                    />
                                ),
                            )}
                        </Section>
                    )}
                    {isDefined(groupedByNsContribution[NS_CONTRIBUTION_SUPPORTS_ERU]) && (
                        <Section heading={strings.eruSupportERUTitle}>
                            {groupedByNsContribution[NS_CONTRIBUTION_SUPPORTS_ERU]?.map(
                                (readiness) => (
                                    <EruReadinessList
                                        key={readiness.id}
                                        heading={readiness.eruOwner
                                            ?.national_society_country_details
                                            .society_name}
                                        fundingReadiness={readiness.funding_readiness}
                                        equipmentReadiness={readiness.equipment_readiness}
                                        peopleReadiness={readiness.people_readiness}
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

export default EmergencyResponseUnitTypeCard;
