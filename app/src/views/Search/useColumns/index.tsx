import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createElementColumn,
    createNumberColumn,
    createStringColumn,
    ProgressBar,
    type ProgressBarProps,
} from '@ifrc-go/ui/next';
import {
    getDuration,
    getPercentage,
} from '@ifrc-go/ui/utils';
import { isNotDefined } from '@togglecorp/fujs';

import useRouteHref from '#hooks/domain/useRouteHref';
import {
    createBudgetColumn,
    createCountryColumn,
    createCountryListColumn,
    createDisasterTypeColumn,
    createEventColumn,
    createTitleLinkColumn,
} from '#utils/domain/tableColumns';
import { type GoApiResponse } from '#utils/restRequest';

import EmergencyNameCell, { type Props as EmergencyNameCellProps } from '../EmergencyNameCell';

import i18n from './i18n.json';

// TODO: update typing after removal of projects
type SearchResponse = Omit<GoApiResponse<'/api/v1/search/'>, 'projects'>;
type EmergencyResult = NonNullable<SearchResponse['emergencies']>[number];
type FieldReportResult = NonNullable<SearchResponse['reports']>[number];
type RapidResponseDeploymentResult = NonNullable<SearchResponse['rapid_response_deployments']>[number];
type SurgeAlertResult = NonNullable<SearchResponse['surge_alerts']>[number];
type SurgeDeploymentResult = NonNullable<SearchResponse['surge_deployments']>[number];

function useColumns(searchResponse: SearchResponse | undefined) {
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();

    const getEmergencyColumns = useCallback(() => ([
        createElementColumn<EmergencyResult, number, EmergencyNameCellProps>(
            'title',
            strings.searchEmergencyTableTitle,
            EmergencyNameCell,
            (_, emergency) => ({
                emergencyId: emergency.id,
                emergencyName: emergency.name,
                severityLevel: emergency.severity_level,
                severityLabel: emergency.severity_level_display,
            }),
            { stretch: true },
        ),
        createStringColumn<EmergencyResult, number>(
            'appeal_type',
            strings.searchEmergencyTableAppealType,
            (emergency) => emergency.appeals.map((appeal) => appeal.atype).join(', '),
        ),
        createDisasterTypeColumn<EmergencyResult, number>(
            'disaster_type',
            strings.searchEmergencyTableDisasterType,
            (emergency) => emergency.disaster_type,
        ),
        createBudgetColumn<EmergencyResult, number>(
            'funding_requirements',
            strings.searchEmergencyTableFundingRequirements,
            (emergency) => Number(emergency.funding_requirements),
        ),
        createElementColumn<EmergencyResult, number, ProgressBarProps>(
            'funding_coverage',
            strings.searchEmergencyTableFundingCoverage,
            ProgressBar,
            (_, emergency) => ({
                value: getPercentage(
                    Number(emergency.funding_coverage),
                    Number(emergency.funding_requirements),
                ),
                totalValue: 100,
                variant: 'primary',
                withPercentage: true,
            }),
            { width: 'sm' },
        ),
        createCountryListColumn<EmergencyResult, number>(
            'countries',
            strings.searchEmergencyTableCountry,
            (item) => item.countries,
        ),
    ]), [
        strings.searchEmergencyTableTitle,
        strings.searchEmergencyTableAppealType,
        strings.searchEmergencyTableDisasterType,
        strings.searchEmergencyTableFundingRequirements,
        strings.searchEmergencyTableFundingCoverage,
        strings.searchEmergencyTableCountry,
    ]);

    const getRapidResponseDeploymentColumns = useCallback(() => ([
        createDateColumn<RapidResponseDeploymentResult, number>(
            'start_date',
            strings.searchRapidDeploymentTableStartDate,
            (rapidResponse) => rapidResponse.start_date,
        ),
        createDateColumn<RapidResponseDeploymentResult, number>(
            'end_date',
            strings.searchRapidDeploymentTableEndDate,
            (rapidResponse) => rapidResponse.end_date,
        ),
        createStringColumn<RapidResponseDeploymentResult, number>(
            'name',
            strings.searchRapidDeploymentTableName,
            (rapidResponse) => rapidResponse.name,
        ),
        createStringColumn<RapidResponseDeploymentResult, number>(
            'position',
            strings.searchRapidDeploymentTablePosition,
            (rapidResponse) => rapidResponse.position,
        ),
        createStringColumn<RapidResponseDeploymentResult, number>(
            'keywords',
            strings.searchRapidDeploymentTableKeywords,
            (rapidResponse) => rapidResponse.type,
        ),
        createCountryColumn<RapidResponseDeploymentResult, number>(
            'deploying_country_name',
            strings.searchRapidDeploymentTableDeployingParty,
            (rapidResponse) => ({
                id: rapidResponse.deploying_country_id,
                name: rapidResponse.deploying_country_name,
            }),
            getRouteHref,
        ),
        createCountryColumn<RapidResponseDeploymentResult, number>(
            'deployed_to_country_name',
            strings.searchRapidDeploymentTableDeployedTo,
            (rapidResponse) => ({
                id: rapidResponse.deployed_to_country_id,
                name: rapidResponse.deployed_to_country_name,
            }),
            getRouteHref,
        ),
        createEventColumn<RapidResponseDeploymentResult, number>(
            'event_name',
            strings.searchRapidDeploymentTableEmergency,
            (rapidResponse) => rapidResponse.event_name,
            (rapidResponse) => rapidResponse.event_id,
            getRouteHref,
        ),
    ]), [
        getRouteHref,
        strings.searchRapidDeploymentTableStartDate,
        strings.searchRapidDeploymentTableEndDate,
        strings.searchRapidDeploymentTableName,
        strings.searchRapidDeploymentTablePosition,
        strings.searchRapidDeploymentTableKeywords,
        strings.searchRapidDeploymentTableDeployingParty,
        strings.searchRapidDeploymentTableDeployedTo,
        strings.searchRapidDeploymentTableEmergency,
    ]);

    const getSurgeAlertColumns = useCallback(() => ([
        createDateColumn<SurgeAlertResult, number>(
            'alert_date',
            strings.searchSurgeAlertTableAlertDate,
            (surgeAlert) => surgeAlert.alert_date,
        ),
        // TODO: createDurationColumn
        createStringColumn<SurgeAlertResult, number>(
            'duration',
            strings.searchSurgeAlertTableDuration,
            (surgeAlert) => {
                if (isNotDefined(surgeAlert.alert_date)) {
                    return undefined;
                }

                const alertDate = new Date(surgeAlert.alert_date);
                const deadline = new Date(surgeAlert.deadline);
                const duration = getDuration(alertDate, deadline);

                return duration;
            },
        ),
        createDateColumn<SurgeAlertResult, number>(
            'start_date',
            strings.searchSurgeAlertTableStartDate,
            (surgeAlert) => surgeAlert.start_date,
        ),
        createStringColumn<SurgeAlertResult, number>(
            'name',
            strings.searchSurgeAlertTablePosition,
            (surgeAlert) => surgeAlert.name,
        ),
        createStringColumn<SurgeAlertResult, number>(
            'keywords',
            strings.searchSurgeAlertTableKeywords,
            (surgeAlert) => surgeAlert.keywords?.join(', '),
        ),
        createEventColumn<SurgeAlertResult, number>(
            'event_name',
            strings.searchSurgeAlertTableEmergency,
            (surgeAlert) => surgeAlert.event_name,
            (surgeAlert) => surgeAlert.event_id,
            getRouteHref,
        ),
        createCountryColumn<SurgeAlertResult, number>(
            'country',
            strings.searchSurgeAlertTableCountry,
            (surgeAlert) => ({
                id: surgeAlert.country_id,
                name: surgeAlert.country,
            }),
            getRouteHref,
        ),
        createStringColumn<SurgeAlertResult, number>(
            'status',
            strings.searchSurgeAlertTableStatus,
            (surgeAlert) => surgeAlert.status,
        ),
    ]), [
        getRouteHref,
        strings.searchSurgeAlertTableAlertDate,
        strings.searchSurgeAlertTableDuration,
        strings.searchSurgeAlertTableStartDate,
        strings.searchSurgeAlertTablePosition,
        strings.searchSurgeAlertTableKeywords,
        strings.searchSurgeAlertTableEmergency,
        strings.searchSurgeAlertTableCountry,
        strings.searchSurgeAlertTableStatus,
    ]);

    const getSurgeDeploymentColumns = useCallback(() => ([
        createStringColumn<SurgeDeploymentResult, number>(
            'owner',
            strings.searchSurgeDeploymentTableOwner,
            (surgeDeployment) => surgeDeployment.owner,
        ),
        createStringColumn<SurgeDeploymentResult, number>(
            'type',
            strings.searchSurgeDeploymentTableType,
            (surgeDeployment) => surgeDeployment.type,
        ),
        createNumberColumn<SurgeDeploymentResult, number>(
            'personnel_units',
            strings.searchSurgeDeploymentTablePersonnelUnits,
            (surgeDeployment) => surgeDeployment.personnel_units,
        ),
        createNumberColumn<SurgeDeploymentResult, number>(
            'equipment_units',
            strings.searchSurgeDeploymentTableEquipmentUnits,
            (surgeDeployment) => surgeDeployment.equipment_units,
        ),
        createCountryColumn<SurgeDeploymentResult, number>(
            'deployed_country',
            strings.searchSurgeDeploymentsTableCountryDeployedTo,
            (surgeDeployment) => ({
                id: surgeDeployment.deployed_country_id,
                name: surgeDeployment.deployed_country,
            }),
            getRouteHref,
        ),
        createEventColumn<SurgeDeploymentResult, number>(
            'event_name',
            strings.searchSurgeDeploymentsTableEmergency,
            (surgeDeployment) => surgeDeployment.event_name,
            (surgeDeployment) => surgeDeployment.event_id,
            getRouteHref,
        ),
    ]), [
        getRouteHref,
        strings.searchSurgeDeploymentTableOwner,
        strings.searchSurgeDeploymentTableType,
        strings.searchSurgeDeploymentTablePersonnelUnits,
        strings.searchSurgeDeploymentTableEquipmentUnits,
        strings.searchSurgeDeploymentsTableCountryDeployedTo,
        strings.searchSurgeDeploymentsTableEmergency,
    ]);

    const getFieldReportColumns = useCallback(() => (
        [
            createDateColumn<FieldReportResult, number>(
                'created_at',
                strings.searchFieldReportTableDate,
                (fieldReport) => fieldReport.created_at,
            ),
            createStringColumn<FieldReportResult, number>(
                'type',
                strings.searchFieldReportTableType,
                (fieldReport) => fieldReport.type,
            ),
            createTitleLinkColumn<FieldReportResult, number>(
                'name',
                strings.searchFieldReportTableTitle,
                (fieldReport) => fieldReport.name,
                (fieldReport) => getRouteHref({
                    to: 'fieldReportDetails',
                    urlParams: { fieldReportId: fieldReport.id },
                }),
            ),
        ]
    ), [
        getRouteHref,
        strings.searchFieldReportTableDate,
        strings.searchFieldReportTableType,
        strings.searchFieldReportTableTitle,
    ]);

    const columnMap = useMemo(
        () => ({
            reports: {
                columns: getFieldReportColumns(),
                keySelector: (item: FieldReportResult) => item.id,
                data: searchResponse?.reports as FieldReportResult[],
            },
            emergencies: {
                columns: getEmergencyColumns(),
                keySelector: (item: EmergencyResult) => item.id,
                data: searchResponse?.emergencies as EmergencyResult[],
            },
            rapid_response_deployments: {
                columns: getRapidResponseDeploymentColumns(),
                keySelector: (item: RapidResponseDeploymentResult) => item.id,
                data: searchResponse?.rapid_response_deployments,
            },
            surge_alerts: {
                columns: getSurgeAlertColumns(),
                keySelector: (item: SurgeAlertResult) => item.id,
                data: searchResponse?.surge_alerts,
            },
            surge_deployments: {
                columns: getSurgeDeploymentColumns(),
                keySelector: (item: SurgeDeploymentResult) => item.id,
                data: searchResponse?.surge_deployments,
            },
        }),
        [
            getFieldReportColumns,
            getRapidResponseDeploymentColumns,
            getSurgeAlertColumns,
            getSurgeDeploymentColumns,
            searchResponse,
            getEmergencyColumns,
        ],
    );

    return columnMap;
}

export default useColumns;
