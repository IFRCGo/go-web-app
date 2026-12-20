import {
    Fragment,
    useMemo,
} from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { Text } from '@ifrc-go/ui/next';
import {
    PrintCell,
    PrintDataDisplay,
    type PrintDataDisplaySeverity,
    PrintDescription,
    PrintGrid,
    PrintHeading,
    PrintImage,
    PrintLink,
    PrintSection,
} from '@ifrc-go/ui/next/print';
import {
    isDefined,
    isFalsyString,
    isNotDefined,
    isTruthyString,
    listToGroupList,
    mapToList,
} from '@togglecorp/fujs';

import earlyActionsIcon from '#assets/icons/early_actions.svg';
import earlyResponseIcon from '#assets/icons/early_response.svg';
import PrintPage from '#components/next/PrintPage';
import usePrimarySector from '#hooks/domain/usePrimarySector';
import useUrlSearchState from '#hooks/useUrlSearchState';
import { joinStrings } from '#utils/common';
import {
    DISASTER_CATEGORY_ORANGE,
    DISASTER_CATEGORY_RED,
    DISASTER_CATEGORY_YELLOW,
    type DisasterCategory,
    DREF_TYPE_ASSESSMENT,
    DREF_TYPE_IMMINENT,
    DREF_TYPE_LOAN,
    DREF_TYPE_RESPONSE,
    ONSET_SLOW,
} from '#utils/constants';
import {
    identifiedNeedsAndGapsOrder,
    nsActionsOrder,
    plannedInterventionOrder,
} from '#utils/domain/dref';
import { useRequest } from '#utils/restRequest';
import {
    calculateProposedActionsCost,
    EARLY_ACTION,
    EARLY_RESPONSE,
    TYPE_IMMINENT,
} from '#views/DrefApplicationForm/common';

import PgaExport from './PgaExport';

import i18n from './i18n.json';

const severityMap: Record<DisasterCategory, PrintDataDisplaySeverity> = {
    [DISASTER_CATEGORY_YELLOW]: 'yellow',
    [DISASTER_CATEGORY_ORANGE]: 'orange',
    [DISASTER_CATEGORY_RED]: 'red',
};

// NOTE: up to three event images share a row; fewer images share its width
const MAX_EVENT_IMAGES_PER_ROW = 3;

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { drefId } = useParams<{ drefId: string }>();
    const strings = useTranslation(i18n);
    const primarySectorOptions = usePrimarySector();

    const {
        response: drefResponse,
    } = useRequest({
        skip: isFalsyString(drefId),
        url: '/api/v2/dref/{id}/',
        pathVariables: isDefined(drefId) ? {
            id: drefId,
        } : undefined,
    });

    const plannedInterventions = useMemo(
        () => {
            if (isNotDefined(drefResponse) || isNotDefined(drefResponse.planned_interventions)) {
                return undefined;
            }

            const { planned_interventions } = drefResponse;

            return planned_interventions.map(
                (intervention) => {
                    if (isNotDefined(intervention.title)) {
                        return undefined;
                    }
                    return { ...intervention, title: intervention.title };
                },
            ).filter(isDefined).sort(
                (a, b) => plannedInterventionOrder[a.title] - plannedInterventionOrder[b.title],
            );
        },
        [drefResponse],
    );

    const needsIdentified = useMemo(
        () => {
            if (isNotDefined(drefResponse) || isNotDefined(drefResponse.needs_identified)) {
                return undefined;
            }

            const { needs_identified } = drefResponse;

            return needs_identified.map(
                (need) => {
                    if (isNotDefined(need.title)) {
                        return undefined;
                    }

                    return {
                        ...need,
                        title: need.title,
                    };
                },
            ).filter(isDefined).sort((a, b) => (
                identifiedNeedsAndGapsOrder[a.title] - identifiedNeedsAndGapsOrder[b.title]
            ));
        },
        [drefResponse],
    );

    const nsActions = useMemo(
        () => {
            if (isNotDefined(drefResponse) || isNotDefined(drefResponse.national_society_actions)) {
                return undefined;
            }

            const { national_society_actions } = drefResponse;

            return national_society_actions.map((nsAction) => {
                if (isNotDefined(nsAction.title)) {
                    return undefined;
                }
                return { ...nsAction, title: nsAction.title };
            }).filter(isDefined).sort((a, b) => (
                nsActionsOrder[a.title] - nsActionsOrder[b.title]
            ));
        },
        [drefResponse],
    );

    const groupedProposedActions = useMemo(() => {
        if (isNotDefined(drefResponse) || isNotDefined(drefResponse.proposed_action)) {
            return [];
        }

        const typeGroupedActions = listToGroupList(
            drefResponse.proposed_action.map((action) => {
                const {
                    proposed_type,
                    activities,
                    ...other
                } = action;

                if (isNotDefined(proposed_type)
                    || isNotDefined(activities)
                    || activities.length === 0
                ) {
                    return undefined;
                }

                return {
                    ...other,
                    activities,
                    proposed_type,
                };
            }).filter(isDefined),
            ({ proposed_type }) => proposed_type,
        );

        const proposedActivityIconMap: Record<string, string> = {
            [EARLY_ACTION]: earlyActionsIcon,
            [EARLY_RESPONSE]: earlyResponseIcon,
        };

        return mapToList(
            typeGroupedActions,
            (list, key) => ({
                key,
                title: list[0]?.proposed_type_display,
                actions: list,
                icon: proposedActivityIconMap[key],
            }),
        );
    }, [drefResponse]);

    const [pgaExport] = useUrlSearchState<boolean | undefined>(
        'is_pga',
        (value) => {
            if (value === 'true') {
                return true;
            }
            return undefined;
        },
        (is_pga) => is_pga,
    );

    if (isNotDefined(drefResponse)) {
        return (
            <PrintPage>
                Loading...
            </PrintPage>
        );
    }

    const {
        addressed_humanitarian_impacts,
        amount_requested,
        appeal_code,
        assessment_report_details,
        boys,
        budget_file_details,
        budget_file_preview,
        child_safeguarding_risk_level,
        communication,
        complete_child_safeguarding_risk,
        contingency_plans_supporting_document_details,
        country_details,
        cover_image_file,
        date_of_approval,
        did_it_affect_same_area,
        did_it_affect_same_population,
        did_ns_request_fund,
        did_ns_respond,
        disability_people_per,
        disaster_category,
        disaster_category_analysis_details,
        disaster_category_display,
        disaster_type_details,
        district_details,
        dref_recurrent_text,
        end_date,
        event_date,
        event_description,
        event_map_file,
        event_scope,
        girls,
        glide_codes,
        government_requested_assistance,
        has_anti_fraud_corruption_policy,
        has_anti_sexual_harassment_policy,
        has_child_protection_policy,
        has_child_safeguarding_risk_analysis_assessment,
        has_sexual_abuse_policy,
        has_whistleblower_protection_policy,
        hazard_date,
        hazard_date_and_location,
        hazard_vulnerabilities_and_risks,
        human_resource,
        icrc,
        identified_gaps,
        ifrc,
        ifrc_appeal_manager_email,
        ifrc_appeal_manager_name,
        ifrc_appeal_manager_phone_number,
        ifrc_appeal_manager_title,
        ifrc_emergency_email,
        ifrc_emergency_name,
        ifrc_emergency_phone_number,
        ifrc_emergency_title,
        ifrc_project_manager_email,
        ifrc_project_manager_name,
        ifrc_project_manager_phone_number,
        ifrc_project_manager_title,
        images_file,
        indirect_cost,
        is_dref_imminent_v2,
        is_surge_personnel_deployed,
        is_volunteer_team_diverse,
        lessons_learned,
        logistic_capacity_of_ns,
        major_coordination_mechanism,
        media_contact_email,
        media_contact_name,
        media_contact_phone_number,
        media_contact_title,
        men,
        national_authorities,
        national_society_contact_email,
        national_society_contact_name,
        national_society_contact_phone_number,
        national_society_contact_title,
        national_society_hotline_phone_number,
        national_society_integrity_contact_email,
        national_society_integrity_contact_name,
        national_society_integrity_contact_phone_number,
        national_society_integrity_contact_title,
        needs_identified,
        ns_request_text,
        ns_respond_date,
        num_affected,
        operation_objective,
        operation_timeframe,
        operation_timeframe_imminent,
        partner_national_society,
        people_assisted,
        people_per_local,
        people_per_urban,
        // planned_interventions,
        pmer,
        publishing_date,
        response_strategy,
        risk_security,
        risk_security_concern,
        scenario_analysis_supporting_document,
        selection_criteria,
        source_information,
        sub_total_cost,
        supporting_document_details,
        surge_deployment_cost,
        surge_personnel_deployed,
        targeting_strategy_support_file_details,
        title,
        total_cost,
        total_targeted_population,
        type_of_dref,
        type_of_dref_display,
        type_of_onset,
        type_of_onset_display,
        un_or_other_actor,
        women,
        event_text,
    } = drefResponse;

    const eventTextDefined = type_of_dref === DREF_TYPE_IMMINENT
        && !is_dref_imminent_v2
        && isTruthyString(event_text?.trim());

    const eventDescriptionDefined = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isTruthyString(event_description?.trim());
    const eventScopeDefined = type_of_dref === DREF_TYPE_RESPONSE
        && isTruthyString(event_scope?.trim());
    const sourceInformationDefined = isDefined(source_information)
        && source_information.length > 0;
    const imagesFileDefined = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isDefined(images_file)
        && images_file.length > 0;
    const eventDateDefined = type_of_dref !== DREF_TYPE_IMMINENT
        && isDefined(event_date);
    const scenarioAnalysisSupportingDocumentDefined = (
        type_of_dref === DREF_TYPE_IMMINENT
        && isDefined(scenario_analysis_supporting_document)
    );
    const anticipatoryActionsDefined = drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
        && isTruthyString(drefResponse?.anticipatory_actions?.trim());

    const showEventDescriptionSection = eventDescriptionDefined
        || eventScopeDefined
        || imagesFileDefined
        || eventDateDefined
        || sourceInformationDefined
        || scenarioAnalysisSupportingDocumentDefined
        || eventTextDefined
        || anticipatoryActionsDefined
        || isDefined(event_map_file?.file);

    const hazardDateAndLocationDefined = type_of_dref === DREF_TYPE_IMMINENT
        && isDefined(hazard_date_and_location);
    const hazardRiskDefined = type_of_dref === DREF_TYPE_IMMINENT
        && hazard_vulnerabilities_and_risks;

    const riskRegions = district_details.map(
        (district) => district.name,
    ).filter(isDefined).join(', ');

    const drefAllocated = calculateProposedActionsCost(drefResponse);

    // FIXME: sourceInformationDefined has overlapping conditions
    const showScenarioAnalysis = hazardDateAndLocationDefined
        || hazardRiskDefined
        || sourceInformationDefined;

    const lessonsLearnedDefined = isTruthyString(lessons_learned?.trim());
    const childSafeguardingRiskLevelDefined = isTruthyString(
        child_safeguarding_risk_level?.trim(),
    );
    const showPreviousOperations = type_of_dref === DREF_TYPE_RESPONSE && (
        isDefined(did_it_affect_same_area)
        || isDefined(did_it_affect_same_population)
        || isDefined(did_ns_respond)
        || isDefined(did_ns_request_fund)
        || isTruthyString(ns_request_text?.trim())
        || isTruthyString(dref_recurrent_text?.trim())
        || lessonsLearnedDefined
    );

    const ifrcActionsDefined = isTruthyString(ifrc?.trim());
    const partnerNsActionsDefined = isTruthyString(partner_national_society?.trim());
    const showMovementPartnersActionsSection = (
        type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2
    ) && (ifrcActionsDefined || partnerNsActionsDefined);

    const showProposedActions = groupedProposedActions.length > 0 && (
        type_of_dref !== DREF_TYPE_IMMINENT || !!is_dref_imminent_v2
    );

    const showNsAction = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isDefined(nsActions)
        && nsActions.length > 0;

    const icrcActionsDefined = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isTruthyString(icrc?.trim());

    const governmentRequestedAssistanceDefined = isDefined(
        government_requested_assistance,
    );
    const nationalAuthoritiesDefined = isDefined(national_authorities?.trim());
    const unOrOtherActorDefined = isDefined(un_or_other_actor?.trim());
    const majorCoordinationMechanismDefined = isDefined(
        major_coordination_mechanism?.trim(),
    );
    const showOtherActorsActionsSection = (
        type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2
    ) && (
        governmentRequestedAssistanceDefined
            || nationalAuthoritiesDefined
            || unOrOtherActorDefined
            || majorCoordinationMechanismDefined
    );

    const identifiedGapsDefined = type_of_dref !== DREF_TYPE_IMMINENT
        && isTruthyString(identified_gaps?.trim());
    const needsIdentifiedDefined = isDefined(needs_identified)
        && needs_identified.length > 0
        && isDefined(needsIdentified);

    const assessmentReportDefined = isDefined(assessment_report_details)
        && isDefined(assessment_report_details.file);

    const showNeedsIdentifiedSection = type_of_dref !== DREF_TYPE_ASSESSMENT
        && (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && (identifiedGapsDefined || needsIdentifiedDefined || assessmentReportDefined);

    const operationObjectiveDefined = isTruthyString(operation_objective?.trim());
    const responseStrategyDefined = isTruthyString(response_strategy?.trim());
    const showOperationStrategySection = (
        type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2
    ) && (operationObjectiveDefined || responseStrategyDefined);

    const peopleAssistedDefined = isTruthyString(people_assisted?.trim());
    const selectionCriteriaDefined = isTruthyString(selection_criteria?.trim());
    const targetingStrategySupportingDocumentDefined = isDefined(
        targeting_strategy_support_file_details,
    );
    const showTargetingStrategySection = (
        type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2
    ) && type_of_dref !== DREF_TYPE_LOAN && (
        peopleAssistedDefined
            || selectionCriteriaDefined
            || targetingStrategySupportingDocumentDefined
    );

    const riskSecurityDefined = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isDefined(risk_security)
        && risk_security.length > 0;

    const riskSecurityConcernDefined = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isTruthyString(risk_security_concern?.trim());

    const hasAntiFraudPolicy = isDefined(has_anti_fraud_corruption_policy);
    const hasSexualAbusePolicy = isDefined(has_sexual_abuse_policy);
    const hasChildProtectionPolicy = isDefined(has_child_protection_policy);
    const hasWhistleblowerProtectionPolicy = isDefined(
        has_whistleblower_protection_policy,
    );
    const hasAntiSexualHarassmentPolicy = isDefined(
        has_anti_sexual_harassment_policy,
    );

    const hasChildrenSafeguardingDefined = (
        type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2
    ) && isDefined(has_child_safeguarding_risk_analysis_assessment);

    const hasRiskAndSecurityPoliciesDefined = hasAntiFraudPolicy
        || hasSexualAbusePolicy
        || hasChildProtectionPolicy
        || hasWhistleblowerProtectionPolicy
        || hasAntiSexualHarassmentPolicy;

    const showRiskAndSecuritySection = riskSecurityDefined
        || riskSecurityConcernDefined
        || hasAntiFraudPolicy
        || hasSexualAbusePolicy
        || hasChildProtectionPolicy
        || hasWhistleblowerProtectionPolicy
        || hasRiskAndSecurityPoliciesDefined
        || hasAntiSexualHarassmentPolicy;

    const plannedInterventionDefined = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isDefined(plannedInterventions)
        && plannedInterventions.length > 0;

    const humanResourceDefined = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isTruthyString(human_resource?.trim());

    const isVolunteerTeamDiverseDefined = isTruthyString(
        is_volunteer_team_diverse?.trim(),
    );
    const surgePersonnelDeployedDefined = isTruthyString(
        surge_personnel_deployed?.trim(),
    );
    const humanitarianImpactsDefined = (type_of_dref === DREF_TYPE_IMMINENT && is_dref_imminent_v2)
        && isTruthyString(addressed_humanitarian_impacts?.trim());
    const contingencyPlanDocument = (type_of_dref === DREF_TYPE_IMMINENT && is_dref_imminent_v2)
        && isTruthyString(
            contingency_plans_supporting_document_details?.file,
        );
    const logisticCapacityOfNsDefined = (
        type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2
    ) && isTruthyString(logistic_capacity_of_ns?.trim());
    const pmerDefined = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isTruthyString(pmer?.trim());
    const communicationDefined = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isTruthyString(communication?.trim());

    const showAboutSupportServicesSection = humanResourceDefined
        || isVolunteerTeamDiverseDefined
        || surgePersonnelDeployedDefined
        || humanitarianImpactsDefined
        || contingencyPlanDocument
        || logisticCapacityOfNsDefined
        || pmerDefined
        || communicationDefined;

    const showBudgetOverview = (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2)
        && isTruthyString(budget_file_details?.file);

    const nsContactText = [
        national_society_contact_name,
        national_society_contact_title,
        national_society_contact_email,
        national_society_contact_phone_number,
    ].filter(isTruthyString).join(', ');
    const nsContactDefined = isTruthyString(nsContactText);
    const appealManagerContactText = [
        ifrc_appeal_manager_name,
        ifrc_appeal_manager_title,
        ifrc_appeal_manager_email,
        ifrc_appeal_manager_phone_number,
    ].filter(isTruthyString).join(', ');
    const appealManagerContactDefined = isTruthyString(appealManagerContactText);
    const projectManagerContactText = [
        ifrc_project_manager_name,
        ifrc_project_manager_title,
        ifrc_project_manager_email,
        ifrc_project_manager_phone_number,
    ].filter(isTruthyString).join(', ');
    const projectManagerContactDefined = isTruthyString(projectManagerContactText);
    const focalPointContactText = [
        ifrc_emergency_name,
        ifrc_emergency_title,
        ifrc_emergency_email,
        ifrc_emergency_phone_number,
    ].filter(isTruthyString).join(', ');
    const focalPointContactDefined = isTruthyString(focalPointContactText);
    const mediaContactText = [
        media_contact_name,
        media_contact_title,
        media_contact_email,
        media_contact_phone_number,
    ].filter(isTruthyString).join(', ');
    const mediaContactDefined = isTruthyString(mediaContactText);
    const nationalSocietyIntegrityContactText = [
        national_society_integrity_contact_name,
        national_society_integrity_contact_title,
        national_society_integrity_contact_email,
        national_society_integrity_contact_phone_number,
    ].filter(isTruthyString).join(', ');
    const nationalSocietyIntegrityContactDefined = isTruthyString(
        nationalSocietyIntegrityContactText,
    );
    const nationalSocietyHotlineDefined = isTruthyString(
        national_society_hotline_phone_number,
    );

    const showContactsSection = nsContactDefined
        || appealManagerContactDefined
        || projectManagerContactDefined
        || focalPointContactDefined
        || mediaContactDefined
        || nationalSocietyIntegrityContactDefined
        || nationalSocietyHotlineDefined;

    const crisisCategoryDocumentDefined = !!disaster_category_analysis_details?.file
        && (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2);
    const eventMapDefined = isTruthyString(event_map_file?.file)
        && (type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2);

    const getPrimarySectorLabel = (sector: number) => (
        primarySectorOptions?.find((option) => option.key === sector)?.label
    );

    return (
        <PrintPage
            ready
            heading={is_dref_imminent_v2 && type_of_dref === DREF_TYPE_IMMINENT
                ? strings.exportDrefImminentTitle
                : strings.exportTitle}
            description={title}
        >
            {isDefined(cover_image_file?.file) && (
                <PrintSection>
                    <PrintImage
                        src={cover_image_file.file}
                        alt={title ?? ''}
                        caption={cover_image_file.caption}
                    />
                </PrintSection>
            )}
            <PrintSection breakAfter>
                <PrintGrid
                    columns={4}
                    spacing="sm"
                >
                    <PrintDataDisplay
                        label={strings.appealLabel}
                        value={appeal_code}
                        layout="block"
                        variant="strong-value"
                    />
                    {type_of_dref === TYPE_IMMINENT && is_dref_imminent_v2 && (
                        <PrintDataDisplay
                            label={strings.drefAllocatedLabel}
                            value={drefAllocated?.total_cost}
                            valueType="number"
                            formatOptions={{ prefix: strings.chfPrefix }}
                            layout="block"
                            variant="strong-value"
                        />
                    )}
                    <PrintDataDisplay
                        label={strings.hazardLabel}
                        value={disaster_type_details?.name}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.countryLabel}
                        value={country_details?.name}
                        layout="block"
                        variant="strong-value"
                    />
                    {type_of_dref === TYPE_IMMINENT && is_dref_imminent_v2 && (
                        <>
                            <PrintDataDisplay
                                label={strings.drefFormRiskPeopleLabel}
                                value={num_affected}
                                valueType="number"
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintDataDisplay
                                label={strings.operationStartDateLabel}
                                value={date_of_approval}
                                valueType="date"
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintDataDisplay
                                label={strings.operationEndDateLabel}
                                value={end_date}
                                valueType="date"
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintCell />
                        </>
                    )}
                    {(type_of_dref !== TYPE_IMMINENT || !is_dref_imminent_v2) && (
                        <>
                            <PrintDataDisplay
                                label={strings.typeOfDrefLabel}
                                value={type_of_dref_display}
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintDataDisplay
                                label={strings.crisisCategoryLabel}
                                value={disaster_category_display}
                                layout="block"
                                variant="strong-value"
                                severity={isDefined(disaster_category)
                                    ? severityMap[disaster_category]
                                    : undefined}
                            />
                        </>
                    )}
                    <PrintDataDisplay
                        label={strings.eventOnsetLabel}
                        value={type_of_onset_display}
                        layout="block"
                        variant="strong-value"
                    />
                    {type_of_dref === DREF_TYPE_IMMINENT && is_dref_imminent_v2 && (
                        <>
                            <PrintDataDisplay
                                label={strings.drefApplicationExportForecastedLabel}
                                value={hazard_date}
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintDataDisplay
                                label={strings.operationTimeframeLabel}
                                value={operation_timeframe_imminent}
                                valueType="number"
                                formatOptions={{ suffix: strings.daysSuffix }}
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintCell />
                        </>
                    )}
                    {(type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2) && (
                        <>
                            <PrintDataDisplay
                                label={strings.drefAllocationLabel}
                                value={amount_requested}
                                valueType="number"
                                formatOptions={{ prefix: strings.chfPrefix }}
                                layout="block"
                                variant="strong-value"
                                span={2}
                            />
                            <PrintDataDisplay
                                label={strings.glideNumberLabel}
                                value={joinStrings(glide_codes ?? [])}
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintDataDisplay
                                label={type_of_dref === DREF_TYPE_RESPONSE
                                    ? strings.peopleAffectedLabel
                                    : strings.peopleAtRiskLabel}
                                value={num_affected}
                                valueType="number"
                                formatOptions={{ suffix: strings.peopleSuffix }}
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintDataDisplay
                                label={strings.peopleTargetedLabel}
                                value={total_targeted_population}
                                valueType="number"
                                formatOptions={{ suffix: strings.peopleSuffix }}
                                layout="block"
                                variant="strong-value"
                                span={2}
                            />
                            <PrintDataDisplay
                                label={strings.operationStartDateLabel}
                                value={date_of_approval}
                                valueType="date"
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintDataDisplay
                                label={strings.operationTimeframeLabel}
                                value={operation_timeframe}
                                valueType="number"
                                formatOptions={{ suffix: strings.monthsSuffix }}
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintDataDisplay
                                label={strings.operationEndDateLabel}
                                value={end_date}
                                valueType="date"
                                layout="block"
                                variant="strong-value"
                            />
                            <PrintDataDisplay
                                label={strings.drefPublishedLabel}
                                value={publishing_date}
                                valueType="date"
                                layout="block"
                                variant="strong-value"
                            />
                        </>
                    )}
                    <PrintDataDisplay
                        label={strings.targetedAreasLabel}
                        value={riskRegions}
                        variant="strong-value"
                        span={4}
                    />
                </PrintGrid>
            </PrintSection>
            {/* FIXME: merge scenario analysis and event description section */}
            {(showScenarioAnalysis || showEventDescriptionSection) && (
                <PrintSection
                    heading={showScenarioAnalysis && (
                        (type_of_dref === DREF_TYPE_IMMINENT && is_dref_imminent_v2)
                            ? strings.scenarioAnalysis
                            : strings.eventDescriptionSectionHeading
                    )}
                >
                    {/* NOTE: the parts keep level 3 when the event description has no heading */}
                    {showScenarioAnalysis && (
                        <>
                            {hazardDateAndLocationDefined && (
                                <PrintSection
                                    heading={strings.hazardDate}
                                    headingLevel={3}
                                >
                                    <PrintDescription value={hazard_date_and_location} />
                                </PrintSection>
                            )}
                            {hazardRiskDefined && (
                                <PrintSection
                                    heading={strings.hazardRisk}
                                    headingLevel={3}
                                >
                                    <PrintDescription value={hazard_vulnerabilities_and_risks} />
                                </PrintSection>
                            )}
                        </>
                    )}
                    {showEventDescriptionSection && (
                        <>
                            {crisisCategoryDocumentDefined && (
                                <PrintSection>
                                    <PrintLink href={disaster_category_analysis_details?.file}>
                                        {strings.crisisCategorySupportingDocumentLabel}
                                    </PrintLink>
                                </PrintSection>
                            )}
                            {eventTextDefined && (
                                <PrintSection
                                    heading={strings.approximateDateOfImpactHeading}
                                    headingLevel={3}
                                >
                                    <PrintDescription value={drefResponse?.event_text} />
                                </PrintSection>
                            )}
                            {eventDateDefined && (
                                <PrintSection
                                    heading={type_of_onset === ONSET_SLOW
                                        ? strings.dateWhenTriggerWasMetHeading
                                        : strings.dateOfEventSlowHeading}
                                    headingLevel={3}
                                >
                                    <PrintDataDisplay
                                        value={event_date}
                                        valueType="date"
                                    />
                                </PrintSection>
                            )}
                            {eventMapDefined && (
                                <PrintSection>
                                    <PrintImage
                                        src={event_map_file?.file}
                                        alt=""
                                        caption={event_map_file?.caption}
                                    />
                                </PrintSection>
                            )}
                            {eventDescriptionDefined && (
                                <PrintSection
                                    heading={(
                                        type_of_dref === DREF_TYPE_IMMINENT && !is_dref_imminent_v2
                                    )
                                        ? strings.situationUpdateSectionHeading
                                        : strings.whatWhereWhenSectionHeading}
                                    headingLevel={3}
                                >
                                    <PrintDescription value={event_description} />
                                </PrintSection>
                            )}
                            {imagesFileDefined && (
                                <PrintSection>
                                    <PrintGrid
                                        columns={Math.min(
                                            images_file?.length ?? 1,
                                            MAX_EVENT_IMAGES_PER_ROW,
                                        )}
                                        variant="plain"
                                        spacing="sm"
                                    >
                                        {images_file?.map(
                                            (imageFile) => (
                                                <PrintImage
                                                    key={imageFile.id}
                                                    src={imageFile.file}
                                                    alt=""
                                                    caption={imageFile.caption}
                                                />
                                            ),
                                        )}
                                    </PrintGrid>
                                </PrintSection>
                            )}
                            {anticipatoryActionsDefined && (
                                <PrintSection
                                    heading={strings.anticipatoryActionsHeading}
                                    headingLevel={3}
                                >
                                    <PrintDescription value={drefResponse?.anticipatory_actions} />
                                </PrintSection>
                            )}
                            {eventScopeDefined && (
                                <PrintSection
                                    heading={strings.scopeAndScaleSectionHeading}
                                    headingLevel={3}
                                >
                                    <PrintDescription value={event_scope} />
                                </PrintSection>
                            )}
                            {supporting_document_details?.file && (
                                <PrintSection>
                                    <PrintLink href={supporting_document_details?.file}>
                                        {strings.drefApplicationSupportingDocumentation}
                                    </PrintLink>
                                </PrintSection>
                            )}
                            {sourceInformationDefined && (
                                <PrintSection
                                    heading={type_of_dref === DREF_TYPE_IMMINENT
                                        && !is_dref_imminent_v2
                                        && strings.sourceInformationSectionHeading}
                                    headingLevel={3}
                                >
                                    <PrintGrid columns={2}>
                                        <PrintCell>
                                            <Text variant="strong">
                                                {strings.sourceInformationSourceNameTitle}
                                            </Text>
                                        </PrintCell>
                                        <PrintCell>
                                            <Text variant="strong">
                                                {strings.sourceInformationSourceLinkTitle}
                                            </Text>
                                        </PrintCell>
                                        {source_information?.map(
                                            (source, index) => (
                                                <Fragment key={source.id}>
                                                    <PrintDescription
                                                        value={`${index + 1}. ${source.source_name}`}
                                                    />
                                                    <PrintDescription>
                                                        <PrintLink href={source.source_link} />
                                                    </PrintDescription>
                                                </Fragment>
                                            ),
                                        )}
                                    </PrintGrid>
                                </PrintSection>
                            )}
                            {scenarioAnalysisSupportingDocumentDefined && (
                                <PrintSection>
                                    <PrintLink
                                        href={drefResponse
                                            ?.scenario_analysis_supporting_document_details?.file}
                                    >
                                        {strings.drefApplicationSupportingDocumentation}
                                    </PrintLink>
                                </PrintSection>
                            )}
                        </>
                    )}
                </PrintSection>
            )}
            {showPreviousOperations && (
                <PrintSection heading={strings.previousOperationsSectionHeading}>
                    <PrintGrid columns={2}>
                        <PrintDataDisplay
                            label={strings.sameAreaAffectedLabel}
                            value={did_it_affect_same_area}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.samePopulationAffectedLabel}
                            value={did_it_affect_same_population}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.didNsRespondLabel}
                            value={did_ns_respond}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.didNsRequestFundLabel}
                            value={did_ns_request_fund}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.nsOperationLabel}
                            value={ns_request_text}
                            valueType="text"
                            layout="cells"
                        />
                        <PrintDataDisplay
                            label={strings.recurrentEventJustificationLabel}
                            value={dref_recurrent_text}
                            valueType="text"
                            variant="strong-label"
                            span={2}
                            spacing="sm"
                        />
                        {lessonsLearnedDefined && (
                            <PrintDataDisplay
                                label={strings.lessonsLearnedLabel}
                                value={lessons_learned}
                                valueType="text"
                                variant="strong-label"
                                span={2}
                                spacing="sm"
                            />
                        )}
                        <PrintDataDisplay
                            label={strings.completeChildSafeguardingRiskLabel}
                            value={complete_child_safeguarding_risk}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        {childSafeguardingRiskLevelDefined && (
                            <PrintDataDisplay
                                label={strings.childSafeguardingRiskLevelLabel}
                                value={child_safeguarding_risk_level}
                                valueType="text"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                    </PrintGrid>
                </PrintSection>
            )}
            {showNsAction && (
                <PrintSection heading={strings.currentNationalSocietyActionsHeading}>
                    {ns_respond_date && (
                        <PrintSection
                            heading={(type_of_dref === DREF_TYPE_IMMINENT && is_dref_imminent_v2)
                                ? strings.nationalSocietyActionsHeading
                                : strings.drefFormNsResponseStarted}
                        >
                            <PrintDataDisplay
                                value={ns_respond_date}
                                valueType="date"
                            />
                        </PrintSection>
                    )}
                    <PrintSection>
                        <PrintGrid columns={[1, 2]}>
                            {nsActions?.map(
                                (nsAction) => (
                                    <PrintDataDisplay
                                        key={nsAction.id}
                                        label={nsAction.title_display}
                                        value={nsAction.description}
                                        valueType="text"
                                        layout="cells"
                                        variant="strong-label"
                                    />
                                ),
                            )}
                        </PrintGrid>
                    </PrintSection>
                </PrintSection>
            )}
            {showMovementPartnersActionsSection && (
                <PrintSection heading={strings.movementPartnersActionsHeading}>
                    <PrintGrid columns={[1, 2]}>
                        {ifrcActionsDefined && (
                            <PrintDataDisplay
                                label={strings.secretariatLabel}
                                value={ifrc}
                                valueType="text"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                        {partnerNsActionsDefined && (
                            <PrintDataDisplay
                                label={strings.participatingNsLabel}
                                value={partner_national_society}
                                valueType="text"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                    </PrintGrid>
                </PrintSection>
            )}
            {icrcActionsDefined && (
                <PrintSection heading={strings.icrcActionsHeading}>
                    <PrintGrid columns={1}>
                        <PrintDescription value={icrc} />
                    </PrintGrid>
                </PrintSection>
            )}
            {showOtherActorsActionsSection && (
                <PrintSection heading={strings.otherActionsHeading}>
                    <PrintGrid columns={[1, 2]}>
                        {governmentRequestedAssistanceDefined && (
                            <PrintDataDisplay
                                label={strings.governmentRequestedAssistanceLabel}
                                value={government_requested_assistance}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                        {nationalAuthoritiesDefined && (
                            <PrintDataDisplay
                                label={strings.nationalAuthoritiesLabel}
                                value={national_authorities}
                                valueType="text"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                        {unOrOtherActorDefined && (
                            <PrintDataDisplay
                                label={strings.unOrOtherActorsLabel}
                                value={un_or_other_actor}
                                valueType="text"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                        {majorCoordinationMechanismDefined && (
                            <PrintDataDisplay
                                label={strings.majorCoordinationMechanismLabel}
                                value={major_coordination_mechanism}
                                valueType="text"
                                variant="strong-label"
                                withoutLabelColon
                                span={2}
                                spacing="xs"
                            />
                        )}
                    </PrintGrid>
                </PrintSection>
            )}
            {showNeedsIdentifiedSection && (
                <PrintSection heading={strings.needsIdentifiedSectionHeading}>
                    {needsIdentifiedDefined && needsIdentified?.map(
                        (identifiedNeed) => (
                            <Fragment key={identifiedNeed.id}>
                                <PrintHeading
                                    icon={(
                                        <img
                                            src={identifiedNeed.image_url}
                                            alt=""
                                        />
                                    )}
                                >
                                    {identifiedNeed.title_display}
                                </PrintHeading>
                                <PrintSection>
                                    <PrintDescription value={identifiedNeed.description} />
                                </PrintSection>
                            </Fragment>
                        ),
                    )}
                    {identifiedGapsDefined && (
                        <PrintSection heading={strings.identifiedGapsHeading}>
                            <PrintDescription value={identified_gaps} />
                        </PrintSection>
                    )}
                    {assessmentReportDefined && (
                        <PrintSection>
                            <PrintLink href={assessment_report_details?.file}>
                                {strings.drefAssessmentReportLink}
                            </PrintLink>
                        </PrintSection>
                    )}
                </PrintSection>
            )}
            {showOperationStrategySection && (
                <PrintSection heading={strings.operationalStrategySectionHeading}>
                    {operationObjectiveDefined && (
                        <PrintSection heading={strings.overallObjectiveHeading}>
                            <PrintDescription value={operation_objective} />
                        </PrintSection>
                    )}
                    {responseStrategyDefined && (
                        <PrintSection heading={strings.operationStrategyHeading}>
                            <PrintDescription value={response_strategy} />
                        </PrintSection>
                    )}
                </PrintSection>
            )}
            {showTargetingStrategySection && (
                <PrintSection heading={strings.targetingStrategySectionHeading}>
                    {targetingStrategySupportingDocumentDefined && (
                        <PrintSection>
                            <PrintLink href={targeting_strategy_support_file_details?.file}>
                                {strings.targetingStrategySupportingDocument}
                            </PrintLink>
                        </PrintSection>
                    )}
                    {peopleAssistedDefined && (
                        <PrintSection heading={strings.peopleAssistedHeading}>
                            <PrintDescription value={people_assisted} />
                        </PrintSection>
                    )}
                    {selectionCriteriaDefined && (
                        <PrintSection heading={strings.selectionCriteriaHeading}>
                            <PrintDescription value={selection_criteria} />
                        </PrintSection>
                    )}
                </PrintSection>
            )}
            {(type_of_dref !== DREF_TYPE_IMMINENT || !is_dref_imminent_v2) && (
                <PrintSection heading={strings.targetPopulationSectionHeading}>
                    <PrintGrid
                        columns={[2, 1, 2, 1]}
                        withoutPageBreak
                    >
                        {type_of_dref !== DREF_TYPE_ASSESSMENT && (
                            <PrintDataDisplay
                                label={strings.womenLabel}
                                value={women}
                                valueType="number"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        <PrintDataDisplay
                            label={strings.ruralLabel}
                            value={people_per_local}
                            valueType="number"
                            formatOptions={{ suffix: '%' }}
                            layout="cells"
                            variant="strong-value"
                        />
                        {type_of_dref !== DREF_TYPE_ASSESSMENT && (
                            <PrintDataDisplay
                                label={strings.girlsLabel}
                                value={girls}
                                valueType="number"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        <PrintDataDisplay
                            label={strings.urbanLabel}
                            value={people_per_urban}
                            valueType="number"
                            formatOptions={{ suffix: '%' }}
                            layout="cells"
                            variant="strong-value"
                        />
                        {type_of_dref !== DREF_TYPE_ASSESSMENT && (
                            <PrintDataDisplay
                                label={strings.menLabel}
                                value={men}
                                valueType="number"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        <PrintDataDisplay
                            label={strings.peopleWithDisabilitiesLabel}
                            value={disability_people_per}
                            valueType="number"
                            formatOptions={{ suffix: '%' }}
                            layout="cells"
                            variant="strong-value"
                        />
                        {type_of_dref !== DREF_TYPE_ASSESSMENT && (
                            <PrintDataDisplay
                                label={strings.boysLabel}
                                value={boys}
                                valueType="number"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        <PrintCell span={2} />
                        <PrintDataDisplay
                            label={strings.targetedPopulationLabel}
                            value={total_targeted_population}
                            valueType="number"
                            layout="cells"
                            variant="brand-value"
                            span={4}
                        />
                    </PrintGrid>
                </PrintSection>
            )}
            {showRiskAndSecuritySection && (
                <PrintSection heading={strings.riskAndSecuritySectionHeading}>
                    <PrintGrid columns={2}>
                        {hasAntiFraudPolicy && (
                            <PrintDataDisplay
                                label={strings.hasAntiFraudPolicy}
                                value={has_anti_fraud_corruption_policy}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        {hasSexualAbusePolicy && (
                            <PrintDataDisplay
                                label={strings.hasSexualAbusePolicy}
                                value={has_sexual_abuse_policy}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        {hasChildProtectionPolicy && (
                            <PrintDataDisplay
                                label={strings.hasChildProtectionPolicy}
                                value={has_child_protection_policy}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        {hasWhistleblowerProtectionPolicy && (
                            <PrintDataDisplay
                                label={strings.hasWhistleblowerProtectionPolicy}
                                value={has_whistleblower_protection_policy}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        {hasAntiSexualHarassmentPolicy && (
                            <PrintDataDisplay
                                label={strings.hasAntiSexualHarassmentPolicy}
                                value={has_anti_sexual_harassment_policy}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        {riskSecurityDefined && (
                            <>
                                <PrintCell
                                    span={2}
                                    variant="strong"
                                    spacing={{ block: 'sm', inline: 'xs' }}
                                >
                                    {strings.riskSecurityHeading}
                                </PrintCell>
                                <PrintCell>
                                    <Text variant="strong">
                                        {strings.drefApplicationExportRisk}
                                    </Text>
                                </PrintCell>
                                <PrintCell>
                                    <Text variant="strong">
                                        {strings.drefApplicationExportMitigation}
                                    </Text>
                                </PrintCell>
                                {risk_security?.map(
                                    (riskSecurity) => (
                                        <Fragment key={riskSecurity.id}>
                                            <PrintDescription value={riskSecurity.risk} />
                                            <PrintDescription value={riskSecurity.mitigation} />
                                        </Fragment>
                                    ),
                                )}
                            </>
                        )}
                        {riskSecurityConcernDefined && (
                            <PrintDataDisplay
                                label={strings.safetyConcernHeading}
                                value={risk_security_concern}
                                valueType="text"
                                variant="strong-label"
                                span={2}
                                spacing={{ block: 'sm', inline: 'xs' }}
                            />
                        )}
                        {hasChildrenSafeguardingDefined && (
                            <PrintDataDisplay
                                label={strings.hasChildRiskCompleted}
                                value={has_child_safeguarding_risk_analysis_assessment}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                    </PrintGrid>
                </PrintSection>
            )}
            {plannedInterventionDefined && (
                <PrintSection heading={strings.plannedInterventionSectionHeading}>
                    {plannedInterventions?.map((plannedIntervention) => (
                        <PrintSection
                            key={plannedIntervention.id}
                            heading={plannedIntervention.title_display}
                            icon={(
                                <img
                                    src={plannedIntervention.image_url}
                                    alt={strings.plannedInterventionAltText}
                                />
                            )}
                        >
                            <PrintSection>
                                <PrintDataDisplay
                                    label={strings.budgetLabel}
                                    value={plannedIntervention.budget}
                                    valueType="number"
                                    formatOptions={{ prefix: strings.chfPrefix }}
                                    variant="strong-label"
                                />
                                <PrintDataDisplay
                                    label={strings.targetedPersonsLabel}
                                    value={plannedIntervention.person_targeted}
                                    valueType="number"
                                    variant="strong-label"
                                />
                            </PrintSection>
                            <PrintSection
                                heading={strings.indicatorsHeading}
                                headingLevel={5}
                            >
                                <PrintGrid
                                    columns={[5, 3]}
                                    withThinGap
                                >
                                    <PrintCell variant="heading">
                                        {strings.indicatorTitleLabel}
                                    </PrintCell>
                                    <PrintCell variant="heading">
                                        {strings.indicatorTargetLabel}
                                    </PrintCell>
                                    {plannedIntervention.indicators?.map(
                                        (indicator) => (
                                            <PrintDataDisplay
                                                key={indicator.id}
                                                label={indicator.title}
                                                value={indicator.target}
                                                valueType="number"
                                                layout="cells"
                                            />
                                        ),
                                    )}
                                </PrintGrid>
                            </PrintSection>
                            <PrintSection
                                heading={strings.priorityActionsHeading}
                                headingLevel={5}
                            >
                                <PrintDescription value={plannedIntervention.description} />
                            </PrintSection>
                        </PrintSection>
                    ))}
                </PrintSection>
            )}
            {showAboutSupportServicesSection && (
                <PrintSection
                    heading={(type_of_dref === DREF_TYPE_IMMINENT && is_dref_imminent_v2)
                        ? strings.plan
                        : strings.aboutSupportServicesSectionHeading}
                >
                    {humanResourceDefined && (
                        <PrintSection heading={strings.humanResourcesHeading}>
                            <PrintDescription value={human_resource} />
                        </PrintSection>
                    )}
                    {isVolunteerTeamDiverseDefined && (
                        <PrintSection heading={strings.isVolunteerTeamDiverseHeading}>
                            <PrintDescription value={is_volunteer_team_diverse} />
                        </PrintSection>
                    )}
                    {surgePersonnelDeployedDefined && (
                        <PrintSection heading={strings.surgePersonnelDeployedHeading}>
                            <PrintDescription
                                value={is_surge_personnel_deployed
                                    ? strings.yes : strings.no}
                            />
                            <PrintDescription value={surge_personnel_deployed} />
                        </PrintSection>
                    )}
                    {humanitarianImpactsDefined && (
                        <PrintSection heading={strings.humanitarianImpactsHeading}>
                            <PrintDescription value={addressed_humanitarian_impacts} />
                        </PrintSection>
                    )}
                    {contingencyPlanDocument && (
                        <PrintSection>
                            <PrintLink href={contingency_plans_supporting_document_details?.file}>
                                {strings.contingencyPlanDocument}
                            </PrintLink>
                        </PrintSection>
                    )}
                    {logisticCapacityOfNsDefined && (
                        <PrintSection heading={strings.logisticCapacityHeading}>
                            <PrintDescription value={logistic_capacity_of_ns} />
                        </PrintSection>
                    )}
                    {pmerDefined && (
                        <PrintSection heading={strings.pmerHeading}>
                            <PrintDescription value={pmer} />
                        </PrintSection>
                    )}
                    {communicationDefined && (
                        <PrintSection heading={strings.communicationHeading}>
                            <PrintDescription value={communication} />
                        </PrintSection>
                    )}
                </PrintSection>
            )}
            {showProposedActions && (
                <PrintSection
                    heading={strings.proposedActions}
                    headingLevel={3}
                >
                    <PrintGrid
                        columns={[3, 3, 6, 2]}
                        spacing="sm"
                        withGapAbove
                    >
                        <PrintCell variant="heading" />
                        <PrintCell variant="heading">
                            {strings.proposedActionsSector}
                        </PrintCell>
                        <PrintCell variant="heading">
                            {strings.proposedActionsActivities}
                        </PrintCell>
                        <PrintCell variant="heading">
                            {strings.priorityActionsBudget}
                        </PrintCell>
                        {groupedProposedActions.map((proposedAction) => (
                            <Fragment key={proposedAction.key}>
                                {proposedAction.actions.map((action, actionIndex) => (
                                    <Fragment key={action.id}>
                                        {action.activities.map((activity, i) => (
                                            <Fragment key={activity.id}>
                                                {actionIndex === 0 && i === 0 ? (
                                                    <PrintCell
                                                        icon={(
                                                            <img
                                                                src={proposedAction.icon}
                                                                alt=""
                                                            />
                                                        )}
                                                    >
                                                        {proposedAction.title}
                                                    </PrintCell>
                                                ) : (
                                                    <PrintCell withoutGapAbove />
                                                )}
                                                <PrintDataDisplay
                                                    value={getPrimarySectorLabel(activity.sector)}
                                                />
                                                <PrintCell>
                                                    {activity.activity}
                                                </PrintCell>
                                                {i === 0 ? (
                                                    <PrintDataDisplay
                                                        value={action.total_budget}
                                                        valueType="number"
                                                        formatOptions={{
                                                            prefix: strings.chfPrefix,
                                                        }}
                                                    />
                                                ) : (
                                                    <PrintCell withoutGapAbove />
                                                )}
                                            </Fragment>
                                        ))}
                                    </Fragment>
                                ))}
                            </Fragment>
                        ))}
                        <PrintCell
                            span={3}
                            textAlign="end"
                        >
                            <Text variant="strong">
                                {strings.priorityActionsSubTotal}
                            </Text>
                        </PrintCell>
                        <PrintDataDisplay
                            value={sub_total_cost}
                            valueType="number"
                            formatOptions={{ prefix: strings.chfPrefix }}
                        />
                        {isDefined(surge_deployment_cost) && (
                            <>
                                <PrintCell
                                    span={3}
                                    textAlign="end"
                                >
                                    <Text variant="strong">
                                        {strings.priorityActionsSurgeDeployment}
                                    </Text>
                                </PrintCell>
                                <PrintDataDisplay
                                    value={surge_deployment_cost}
                                    valueType="number"
                                    formatOptions={{ prefix: strings.chfPrefix }}
                                />
                            </>
                        )}
                        <PrintCell
                            span={3}
                            textAlign="end"
                        >
                            <Text variant="strong">
                                {strings.priorityActionsIndirectCost}
                            </Text>
                        </PrintCell>
                        <PrintDataDisplay
                            value={indirect_cost}
                            valueType="number"
                            formatOptions={{ prefix: strings.chfPrefix }}
                        />
                        <PrintCell
                            span={3}
                            textAlign="end"
                        >
                            <Text variant="strong">
                                {strings.priorityActionsTotal}
                            </Text>
                        </PrintCell>
                        <PrintDataDisplay
                            value={total_cost}
                            valueType="number"
                            formatOptions={{ prefix: strings.chfPrefix }}
                        />
                    </PrintGrid>
                </PrintSection>
            )}
            {showBudgetOverview && (
                <PrintSection
                    heading={strings.budgetOverSectionHeading}
                    breakBefore
                >
                    <PrintSection>
                        <PrintImage
                            src={budget_file_preview}
                            alt=""
                            size="page"
                        />
                    </PrintSection>
                    <PrintSection>
                        <PrintLink href={budget_file_details?.file}>
                            {strings.drefExportDownloadBudget}
                        </PrintLink>
                    </PrintSection>
                </PrintSection>
            )}
            {showContactsSection && (
                <PrintSection
                    heading={strings.contactInformationSectionHeading}
                    breakBefore
                >
                    <PrintSection>
                        <PrintDescription value={strings.contactInformationSectionDescription} />
                    </PrintSection>
                    <PrintSection>
                        <PrintGrid
                            columns={1}
                            variant="plain"
                            spacing="xs"
                        >
                            {nsContactDefined && (
                                <PrintDataDisplay
                                    label={strings.nsContactHeading}
                                    value={nsContactText}
                                    variant="brand-label"
                                />
                            )}
                            {appealManagerContactDefined && (
                                <PrintDataDisplay
                                    label={strings.appealManagerContactHeading}
                                    value={appealManagerContactText}
                                    variant="brand-label"
                                />
                            )}
                            {projectManagerContactDefined && (
                                <PrintDataDisplay
                                    label={strings.projectManagerContactHeading}
                                    value={projectManagerContactText}
                                    variant="brand-label"
                                />
                            )}
                            {focalPointContactDefined && (
                                <PrintDataDisplay
                                    label={strings.focalPointContactHeading}
                                    value={focalPointContactText}
                                    variant="brand-label"
                                />
                            )}
                            {mediaContactDefined && (
                                <PrintDataDisplay
                                    label={strings.mediaContactHeading}
                                    value={mediaContactText}
                                    variant="brand-label"
                                />
                            )}
                            {nationalSocietyIntegrityContactDefined && (
                                <PrintDataDisplay
                                    label={strings.nationalSocietyIntegrityHeading}
                                    value={nationalSocietyIntegrityContactText}
                                    variant="brand-label"
                                />
                            )}
                            {nationalSocietyHotlineDefined && (
                                <PrintDataDisplay
                                    label={strings.nationalSocietyHotlineHeading}
                                    value={national_society_hotline_phone_number}
                                    variant="brand-label"
                                />
                            )}
                        </PrintGrid>
                    </PrintSection>
                    <PrintLink href="/emergencies">
                        {strings.drefExportReference}
                    </PrintLink>
                </PrintSection>
            )}
            {pgaExport && <PgaExport />}
        </PrintPage>
    );
}

Component.displayName = 'DrefApplicationExport';
