import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    KeyFigure,
    ListView,
    ReducedListDisplay,
} from '@ifrc-go/ui/next';
import {
    getDuration,
    maxSafe,
    minSafe,
    stringNameSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    unique,
} from '@togglecorp/fujs';

import SeverityIndicator from '#components/next/domain/SeverityIndicator';
import Link from '#components/next/Link';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type AggregatedSurgeResponse = GoApiResponse<'/api/v2/aggregated-eru-and-rapid-response/'>;
type AggregatedSurgeItem = NonNullable<AggregatedSurgeResponse['results']>[number];

interface Props {
    emergencyId: number;
    surgeItem: AggregatedSurgeItem;
}

function SurgeCard(props: Props) {
    const {
        emergencyId,
        surgeItem: {
            name: emergencyName,
            ifrc_severity_level: severityLevel,
            deployed_eru_count: deployedERUCount,
            deployed_personnel_count: deployedPersonnelCount,
            deployments,
            erus,
            appeals,
        },
    } = props;

    const strings = useTranslation(i18n);

    const operationStartDate = minSafe(appeals.map(
        (a) => a.start_date,
    ).filter(isDefined).map((d) => new Date(d).getTime()));

    const operationEndDate = maxSafe(appeals.map(
        (a) => a.end_date,
    ).filter(isDefined).map((d) => new Date(d).getTime()));

    const duration = isDefined(operationStartDate) && isDefined(operationEndDate)
        ? getDuration(new Date(operationStartDate), new Date(operationEndDate)) : undefined;

    const deployedERUTypes = useMemo(() => (
        unique(erus
            .map((eru) => eru.type_display)
            .filter(isDefined)
            .map((eruType) => ({ name: eruType })))
    ), [erus]);

    const personnel = useMemo(() => (
        deployments.flatMap((deployment) => deployment.personnel)
    ), [deployments]);

    const deployedPersonnelTypes = useMemo(() => (
        unique(personnel
            .map((person) => person.role)
            .filter(isDefined)
            .map((role) => ({ name: role })))
    ), [personnel]);

    const eruDeployingOrganizations = useMemo(() => (
        unique(erus
            .map((eru) => eru.eru_owner_details.national_society_country_details?.society_name)
            .filter(isDefined)
            .map((nationalSociety) => ({ name: nationalSociety })))
    ), [erus]);

    const personnelDeployingOrganizations = useMemo(() => (
        unique(personnel
            .map((person) => (person.country_from?.society_name))
            .filter(isDefined)
            .map((nationalSociety) => ({ name: nationalSociety })))
    ), [personnel]);

    return (
        <Card
            heading={(
                <Link
                    to="emergenciesLayout"
                    urlParams={{ emergencyId }}
                >
                    {emergencyName}
                </Link>
            )}
            withCompactHeading
            icon={(
                <SeverityIndicator level={severityLevel} />
            )}
            description={(
                <DataDisplay
                    label={strings.operationStartDateLabel}
                    value={operationStartDate}
                    valueType="date"
                    description={`(${duration})`}
                    variant="plain"
                    textSize="sm"
                />
            )}
        >
            {deployedERUCount > 0 && (
                <ListView layout="block">
                    <ListView
                        layout="grid"
                        layoutOptions={{ minColumnSize: 'xs' }}
                    >
                        <KeyFigure
                            value={deployedERUCount}
                            label={strings.surgeEmergencyResponseUnit}
                            format="compact"
                        />
                        <ReducedListDisplay
                            data={deployedERUTypes}
                            keySelector={stringNameSelector}
                            labelSelector={stringNameSelector}
                        />
                    </ListView>
                    <DataDisplay
                        label={strings.surgeDeployingOrganizations}
                        value={(
                            <ReducedListDisplay
                                data={eruDeployingOrganizations}
                                keySelector={stringNameSelector}
                                labelSelector={stringNameSelector}
                            />
                        )}
                        variant="strong-value"
                    />
                </ListView>
            )}
            {deployedPersonnelCount > 0 && (
                <ListView layout="block">
                    <ListView
                        layout="grid"
                        layoutOptions={{ minColumnSize: 'xs' }}
                    >
                        <KeyFigure
                            value={deployedPersonnelCount}
                            label={strings.surgeRapidResponsePersonnel}
                            format="compact"
                        />
                        <ReducedListDisplay
                            data={deployedPersonnelTypes}
                            keySelector={stringNameSelector}
                            labelSelector={stringNameSelector}
                        />
                    </ListView>
                    <DataDisplay
                        label={strings.surgeDeployingOrganizations}
                        value={(
                            <ReducedListDisplay
                                data={personnelDeployingOrganizations}
                                keySelector={stringNameSelector}
                                labelSelector={stringNameSelector}
                            />
                        )}
                        variant="strong-value"
                    />
                </ListView>
            )}
        </Card>
    );
}

export default SurgeCard;
