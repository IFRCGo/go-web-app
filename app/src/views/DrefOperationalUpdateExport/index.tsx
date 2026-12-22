import {
    Fragment,
    useMemo,
} from 'react';
import {
    ScrollRestoration,
    useParams,
} from 'react-router-dom';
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
} from '@togglecorp/fujs';

import PrintPage from '#components/next/PrintPage';
import { joinStrings } from '#utils/common';
import {
    DISASTER_CATEGORY_ORANGE,
    DISASTER_CATEGORY_RED,
    DISASTER_CATEGORY_YELLOW,
    type DisasterCategory,
    DREF_TYPE_ASSESSMENT,
    DREF_TYPE_IMMINENT,
    DREF_TYPE_RESPONSE,
    ONSET_SLOW,
} from '#utils/constants';
import {
    identifiedNeedsAndGapsOrder,
    plannedInterventionOrder,
} from '#utils/domain/dref';
import { useRequest } from '#utils/restRequest';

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
    const { opsUpdateId } = useParams<{ opsUpdateId: string }>();
    const strings = useTranslation(i18n);

    const {
        // pending: fetchingDref,
        response: drefResponse,
    } = useRequest({
        skip: isFalsyString(opsUpdateId),
        url: '/api/v2/dref-op-update/{id}/',
        pathVariables: isDefined(opsUpdateId) ? {
            id: opsUpdateId,
        } : undefined,
    });

    const filteredPlannedIntervention = useMemo(
        () => drefResponse?.planned_interventions?.map((intervention) => {
            if (isNotDefined(intervention.title)) {
                return undefined;
            }
            return { ...intervention, title: intervention.title };
        }).filter(isDefined),
        [drefResponse?.planned_interventions],
    );

    const filteredIdentifiedNeedsAndGaps = useMemo(
        () => drefResponse?.needs_identified?.map((need) => {
            if (isNotDefined(need.title)) {
                return undefined;
            }
            return { ...need, title: need.title };
        }).filter(isDefined),
        [drefResponse?.needs_identified],
    );

    const sortedPlannedInterventions = useMemo(
        () => filteredPlannedIntervention?.sort(

            (a, b) => plannedInterventionOrder[a.title] - plannedInterventionOrder[b.title],
        ),
        [filteredPlannedIntervention],
    );

    const sortedIdentifiedNeedsAndGaps = useMemo(
        () => filteredIdentifiedNeedsAndGaps?.sort(

            (a, b) => identifiedNeedsAndGapsOrder[a.title] - identifiedNeedsAndGapsOrder[b.title],
        ),
        [filteredIdentifiedNeedsAndGaps],
    );

    const eventDescriptionDefined = isTruthyString(drefResponse?.event_description?.trim());
    const eventScopeDefined = drefResponse?.type_of_dref !== DREF_TYPE_ASSESSMENT
        && isTruthyString(drefResponse?.event_scope?.trim());
    const imagesFileDefined = isDefined(drefResponse)
        && isDefined(drefResponse.images_file)
        && drefResponse.images_file.length > 0;
    const eventDateDefined = drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT
        && isDefined(drefResponse?.event_date);
    const eventTextDefined = drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
        && isDefined(drefResponse?.event_text?.trim());
    const anticipatoryActionsDefined = drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
        && isTruthyString(drefResponse?.anticipatory_actions?.trim());
    const sourceInformationDefined = isDefined(drefResponse)
        && isDefined(drefResponse?.source_information)
        && drefResponse.source_information.length > 0;
    const showEventDescriptionSection = eventDescriptionDefined
        || eventScopeDefined
        || imagesFileDefined
        || anticipatoryActionsDefined
        || eventDateDefined
        || eventTextDefined
        || sourceInformationDefined
        || isDefined(drefResponse?.event_map_file?.file);

    const ifrcActionsDefined = isTruthyString(drefResponse?.ifrc?.trim());
    const partnerNsActionsDefined = isTruthyString(drefResponse?.partner_national_society?.trim());
    const showMovementPartnersActionsSection = ifrcActionsDefined || partnerNsActionsDefined;

    const summaryOfChangeDefined = isTruthyString(drefResponse?.summary_of_change?.trim());
    const specifiedTriggerMetDefined = drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
        && isTruthyString(drefResponse?.specified_trigger_met?.trim());
    const showSummaryOfChangesSection = summaryOfChangeDefined
        || specifiedTriggerMetDefined
        || isDefined(drefResponse?.changing_timeframe_operation)
        || isDefined(drefResponse?.changing_geographic_location)
        || isDefined(drefResponse?.changing_budget)
        || isDefined(drefResponse?.changing_operation_strategy)
        || isDefined(drefResponse?.changing_target_population_of_operation)
        || isDefined(drefResponse?.request_for_second_allocation);

    const icrcActionsDefined = isTruthyString(drefResponse?.icrc?.trim());

    const governmentRequestedAssistanceDefined = isDefined(
        drefResponse?.government_requested_assistance,
    );
    const nationalAuthoritiesDefined = isDefined(drefResponse?.national_authorities?.trim());
    const unOrOtherActorDefined = isDefined(drefResponse?.un_or_other_actor?.trim());
    const majorCoordinationMechanismDefined = isDefined(
        drefResponse?.major_coordination_mechanism?.trim(),
    );
    const showOtherActorsActionsSection = governmentRequestedAssistanceDefined
        || nationalAuthoritiesDefined
        || unOrOtherActorDefined
        || majorCoordinationMechanismDefined;

    const identifiedGapsDefined = drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT
        && isTruthyString(drefResponse?.identified_gaps?.trim());
    const needsIdentifiedDefined = isDefined(drefResponse)
        && isDefined(drefResponse.needs_identified)
        && drefResponse.needs_identified.length > 0;
    const showNeedsIdentifiedSection = isDefined(drefResponse)
        && drefResponse.type_of_dref !== DREF_TYPE_ASSESSMENT
        && (identifiedGapsDefined || needsIdentifiedDefined);

    const operationObjectiveDefined = isTruthyString(drefResponse?.operation_objective?.trim());
    const responseStrategyDefined = isTruthyString(drefResponse?.response_strategy?.trim());
    const showOperationStrategySection = operationObjectiveDefined || responseStrategyDefined;

    const peopleAssistedDefined = isTruthyString(drefResponse?.people_assisted?.trim());
    const selectionCriteriaDefined = isTruthyString(drefResponse?.selection_criteria?.trim());
    const showTargetingStrategySection = peopleAssistedDefined || selectionCriteriaDefined;

    const riskSecurityDefined = isDefined(drefResponse)
        && isDefined(drefResponse.risk_security)
        && drefResponse.risk_security.length > 0;
    const riskSecurityConcernDefined = isTruthyString(drefResponse?.risk_security_concern?.trim());
    const hasChildrenSafeguardingDefined = isDefined(
        drefResponse?.has_child_safeguarding_risk_analysis_assessment,
    );
    const hasAntiFraudPolicy = isDefined(drefResponse?.has_anti_fraud_corruption_policy);
    const hasSexualAbusePolicy = isDefined(drefResponse?.has_sexual_abuse_policy);
    const hasChildProtectionPolicy = isDefined(drefResponse?.has_child_protection_policy);
    const hasWhistleblowerProtectionPolicy = isDefined(
        drefResponse?.has_whistleblower_protection_policy,
    );
    const hasAntiSexualHarassmentPolicy = isDefined(
        drefResponse?.has_anti_sexual_harassment_policy,
    );
    const showRiskAndSecuritySection = riskSecurityDefined
        || riskSecurityConcernDefined
        || hasAntiFraudPolicy
        || hasSexualAbusePolicy
        || hasChildProtectionPolicy
        || hasWhistleblowerProtectionPolicy
        || hasAntiSexualHarassmentPolicy
        || hasChildrenSafeguardingDefined;

    const plannedInterventionDefined = isDefined(drefResponse)
        && isDefined(drefResponse.planned_interventions)
        && drefResponse.planned_interventions.length > 0;

    const humanResourceDefined = isTruthyString(drefResponse?.human_resource?.trim());
    const isVolunteerTeamDiverseDefined = isTruthyString(
        drefResponse?.is_volunteer_team_diverse?.trim(),
    );
    const surgePersonnelDeployedDefined = isTruthyString(
        drefResponse?.surge_personnel_deployed?.trim(),
    );
    const logisticCapacityOfNsDefined = isTruthyString(
        drefResponse?.logistic_capacity_of_ns?.trim(),
    );
    const pmerDefined = isTruthyString(drefResponse?.pmer?.trim());
    const communicationDefined = isTruthyString(drefResponse?.communication?.trim());
    const showAboutSupportServicesSection = humanResourceDefined
        || surgePersonnelDeployedDefined
        || logisticCapacityOfNsDefined
        || pmerDefined
        || communicationDefined;

    const showBudgetOverview = isTruthyString(drefResponse?.budget_file_details?.file);

    const nsContactText = [
        drefResponse?.national_society_contact_name,
        drefResponse?.national_society_contact_title,
        drefResponse?.national_society_contact_email,
        drefResponse?.national_society_contact_phone_number,
    ].filter(isTruthyString).join(', ');
    const nsContactDefined = isTruthyString(nsContactText);
    const appealManagerContactText = [
        drefResponse?.ifrc_appeal_manager_name,
        drefResponse?.ifrc_appeal_manager_title,
        drefResponse?.ifrc_appeal_manager_email,
        drefResponse?.ifrc_appeal_manager_phone_number,
    ].filter(isTruthyString).join(', ');
    const appealManagerContactDefined = isTruthyString(appealManagerContactText);
    const projectManagerContactText = [
        drefResponse?.ifrc_project_manager_name,
        drefResponse?.ifrc_project_manager_title,
        drefResponse?.ifrc_project_manager_email,
        drefResponse?.ifrc_project_manager_phone_number,
    ].filter(isTruthyString).join(', ');
    const projectManagerContactDefined = isTruthyString(projectManagerContactText);
    const focalPointContactText = [
        drefResponse?.ifrc_emergency_name,
        drefResponse?.ifrc_emergency_title,
        drefResponse?.ifrc_emergency_email,
        drefResponse?.ifrc_emergency_phone_number,
    ].filter(isTruthyString).join(', ');
    const focalPointContactDefined = isTruthyString(focalPointContactText);
    const mediaContactText = [
        drefResponse?.media_contact_name,
        drefResponse?.media_contact_title,
        drefResponse?.media_contact_email,
        drefResponse?.media_contact_phone_number,
    ].filter(isTruthyString).join(', ');
    const mediaContactDefined = isTruthyString(mediaContactText);
    const nationalSocietyIntegrityContactText = [
        drefResponse?.national_society_integrity_contact_name,
        drefResponse?.national_society_integrity_contact_title,
        drefResponse?.national_society_integrity_contact_email,
        drefResponse?.national_society_integrity_contact_phone_number,
    ].filter(isTruthyString).join(', ');
    const nationalSocietyIntegrityContactDefined = isTruthyString(
        nationalSocietyIntegrityContactText,
    );
    const nationalSocietyHotlineDefined = isTruthyString(
        drefResponse?.national_society_hotline_phone_number,
    );

    const showContactsSection = nsContactDefined
        || appealManagerContactDefined
        || projectManagerContactDefined
        || focalPointContactDefined
        || mediaContactDefined
        || nationalSocietyIntegrityContactDefined
        || nationalSocietyHotlineDefined;

    return (
        <PrintPage
            ready={isDefined(drefResponse)}
            heading={strings.exportTitle}
            description={drefResponse?.title}
        >
            <ScrollRestoration />
            {isDefined(drefResponse)
                && isDefined(drefResponse.cover_image_file)
                && isDefined(drefResponse.cover_image_file.file)
                && (
                    <PrintSection>
                        <PrintImage
                            src={drefResponse.cover_image_file.file}
                            alt={drefResponse.title ?? ''}
                            caption={drefResponse.cover_image_file.caption}
                        />
                    </PrintSection>
                )}
            <PrintSection>
                <PrintGrid
                    columns={4}
                    spacing="sm"
                >
                    <PrintDataDisplay
                        label={strings.appealLabel}
                        value={drefResponse?.appeal_code}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.drefAllocationLabel}
                        value={drefResponse?.total_dref_allocation}
                        valueType="number"
                        formatOptions={{ prefix: strings.chfPrefix }}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.crisisCategoryLabel}
                        value={drefResponse?.disaster_category_display}
                        layout="block"
                        variant="strong-value"
                        severity={isDefined(drefResponse)
                            && isDefined(drefResponse.disaster_category)
                            ? severityMap[drefResponse.disaster_category]
                            : undefined}
                    />
                    <PrintDataDisplay
                        label={strings.hazardLabel}
                        value={drefResponse?.disaster_type_details?.name}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.glideNumberLabel}
                        value={joinStrings(drefResponse?.glide_codes ?? [])}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={drefResponse?.type_of_dref === DREF_TYPE_RESPONSE
                            ? strings.peopleAffectedLabel
                            : strings.peopleAtRiskLabel}
                        value={drefResponse?.number_of_people_affected}
                        valueType="number"
                        formatOptions={{ suffix: strings.peopleSuffix }}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.peopleTargetedLabel}
                        value={drefResponse?.total_targeted_population}
                        valueType="number"
                        formatOptions={{ suffix: strings.peopleSuffix }}
                        layout="block"
                        variant="strong-value"
                        span={2}
                    />
                    <PrintDataDisplay
                        label={strings.eventOnsetLabel}
                        value={drefResponse?.type_of_onset_display}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.operationStartDateLabel}
                        value={drefResponse?.new_operational_start_date}
                        valueType="date"
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.operationEndDateLabel}
                        value={drefResponse?.new_operational_end_date}
                        valueType="date"
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.operationTimeframeLabel}
                        value={drefResponse?.total_operation_timeframe}
                        valueType="number"
                        formatOptions={{ suffix: strings.monthsSuffix }}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.reportingTimeframeStartDateLabel}
                        value={drefResponse?.reporting_start_date}
                        valueType="date"
                        layout="block"
                        variant="strong-value"
                        span={2}
                    />
                    <PrintDataDisplay
                        label={strings.reportingTimeframeEndDateLabel}
                        value={drefResponse?.reporting_end_date}
                        valueType="date"
                        layout="block"
                        variant="strong-value"
                        span={2}
                    />
                    <PrintDataDisplay
                        label={strings.additionalAllocationRequestedLabel}
                        value={drefResponse?.additional_allocation}
                        valueType="number"
                        layout="block"
                        variant="strong-value"
                        span={2}
                    />
                    <PrintDataDisplay
                        label={strings.targetedAreasLabel}
                        value={drefResponse?.district_details?.map(
                            (district) => district.name,
                        ).join(', ')}
                        layout="block"
                        variant="strong-value"
                        span={2}
                    />
                </PrintGrid>
            </PrintSection>
            {showEventDescriptionSection && (
                <PrintSection
                    heading={strings.eventDescriptionSectionHeading}
                    breakBefore
                >
                    {isTruthyString(drefResponse?.event_map_file?.file) && (
                        <PrintSection>
                            <PrintImage
                                src={drefResponse?.event_map_file?.file}
                                alt=""
                                caption={drefResponse?.event_map_file?.caption}
                            />
                        </PrintSection>
                    )}
                    {eventTextDefined && (
                        <PrintSection heading={strings.approximateDateOfImpactHeading}>
                            <PrintDescription value={drefResponse.event_text} />
                        </PrintSection>
                    )}
                    {eventDateDefined && (
                        <PrintSection
                            heading={drefResponse?.type_of_onset === ONSET_SLOW
                                ? strings.dateWhenTriggerWasMetHeading
                                : strings.dateOfEventSlowHeading}
                        >
                            <PrintDataDisplay
                                value={drefResponse?.event_date}
                                valueType="date"
                            />
                        </PrintSection>
                    )}
                    {eventDescriptionDefined && (
                        <PrintSection
                            heading={drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
                                ? strings.situationUpdateSectionHeading
                                : strings.whatWhereWhenSectionHeading}
                        >
                            <PrintDescription value={drefResponse?.event_description} />
                        </PrintSection>
                    )}
                    {imagesFileDefined && (
                        <PrintSection>
                            <PrintGrid
                                columns={Math.min(
                                    drefResponse.images_file?.length ?? 1,
                                    MAX_EVENT_IMAGES_PER_ROW,
                                )}
                                variant="plain"
                                spacing="sm"
                            >
                                {drefResponse.images_file?.map(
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
                        <PrintSection heading={strings.anticipatoryActionsHeading}>
                            <PrintDescription value={drefResponse?.anticipatory_actions} />
                        </PrintSection>
                    )}
                    {eventScopeDefined && (
                        <PrintSection heading={strings.scopeAndScaleSectionHeading}>
                            <PrintDescription value={drefResponse?.event_scope} />
                        </PrintSection>
                    )}
                    {sourceInformationDefined && (
                        <PrintSection heading={strings.sourceInformationSectionHeading}>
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
                                {drefResponse?.source_information?.map(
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
                </PrintSection>
            )}
            {showSummaryOfChangesSection && (
                <PrintSection heading={strings.summaryOfChangesSectionHeading}>
                    <PrintGrid columns={2}>
                        <PrintDataDisplay
                            label={strings.changingTimeFrameLabel}
                            value={drefResponse?.changing_timeframe_operation}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.changingStrategyLabel}
                            value={drefResponse?.changing_operation_strategy}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.changingTargetPopulationLabel}
                            value={drefResponse?.changing_target_population_of_operation}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.changingLocationLabel}
                            value={drefResponse?.changing_geographic_location}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.changingBudgetLabel}
                            value={drefResponse?.changing_budget}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.secondAllocationLabel}
                            value={drefResponse?.request_for_second_allocation}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-value"
                        />
                        {summaryOfChangeDefined && (
                            <PrintDataDisplay
                                label={strings.changeSummaryLabel}
                                value={drefResponse?.summary_of_change}
                                valueType="text"
                                variant="strong-label"
                                span={2}
                                spacing="xs"
                            />
                        )}
                        {specifiedTriggerMetDefined && (
                            <PrintDataDisplay
                                label={strings.specifiedTriggerMetLabel}
                                value={drefResponse?.specified_trigger_met}
                                valueType="text"
                                variant="strong-label"
                                span={2}
                                spacing="xs"
                            />
                        )}
                    </PrintGrid>
                </PrintSection>
            )}
            {showMovementPartnersActionsSection && (
                <PrintSection heading={strings.movementPartnersActionsHeading}>
                    <PrintGrid columns={[1, 2]}>
                        {ifrcActionsDefined && (
                            <PrintDataDisplay
                                label={strings.secretariatLabel}
                                value={drefResponse?.ifrc}
                                valueType="text"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                        {partnerNsActionsDefined && (
                            <PrintDataDisplay
                                label={strings.participatingNsLabel}
                                value={drefResponse?.partner_national_society}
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
                        <PrintDescription value={drefResponse?.icrc} />
                    </PrintGrid>
                </PrintSection>
            )}
            {showOtherActorsActionsSection && (
                <PrintSection heading={strings.otherActionsHeading}>
                    <PrintGrid columns={[1, 2]}>
                        {governmentRequestedAssistanceDefined && (
                            <PrintDataDisplay
                                label={strings.governmentRequestedAssistanceLabel}
                                value={drefResponse?.government_requested_assistance}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                        {nationalAuthoritiesDefined && (
                            <PrintDataDisplay
                                label={strings.nationalAuthoritiesLabel}
                                value={drefResponse?.national_authorities}
                                valueType="text"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                        {unOrOtherActorDefined && (
                            <PrintDataDisplay
                                label={strings.unOrOtherActorsLabel}
                                value={drefResponse?.un_or_other_actor}
                                valueType="text"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                        {majorCoordinationMechanismDefined && (
                            <PrintDataDisplay
                                label={strings.majorCoordinationMechanismLabel}
                                value={drefResponse?.major_coordination_mechanism}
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
                    {needsIdentifiedDefined && sortedIdentifiedNeedsAndGaps?.map(
                        (identifiedNeed) => (
                            <Fragment key={identifiedNeed.id}>
                                <PrintHeading
                                    icon={(
                                        <img
                                            src={identifiedNeed.image_url}
                                            alt={strings.drefOperationalImageAlt}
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
                            <PrintDescription value={drefResponse?.identified_gaps} />
                        </PrintSection>
                    )}
                </PrintSection>
            )}
            {showOperationStrategySection && (
                <PrintSection heading={strings.operationalStrategySectionHeading}>
                    {operationObjectiveDefined && (
                        <PrintSection heading={strings.overallObjectiveHeading}>
                            <PrintDescription value={drefResponse?.operation_objective} />
                        </PrintSection>
                    )}
                    {responseStrategyDefined && (
                        <PrintSection heading={strings.operationStrategyHeading}>
                            <PrintDescription value={drefResponse?.response_strategy} />
                        </PrintSection>
                    )}
                </PrintSection>
            )}
            {showTargetingStrategySection && (
                <PrintSection heading={strings.targetingStrategySectionHeading}>
                    {peopleAssistedDefined && (
                        <PrintSection heading={strings.peopleAssistedHeading}>
                            <PrintDescription value={drefResponse?.people_assisted} />
                        </PrintSection>
                    )}
                    {selectionCriteriaDefined && (
                        <PrintSection heading={strings.selectionCriteriaHeading}>
                            <PrintDescription value={drefResponse?.selection_criteria} />
                        </PrintSection>
                    )}
                </PrintSection>
            )}
            <PrintSection heading={strings.targetPopulationSectionHeading}>
                <PrintGrid
                    columns={[2, 1, 2, 1]}
                    withoutPageBreak
                >
                    {drefResponse?.type_of_dref !== DREF_TYPE_ASSESSMENT && (
                        <PrintDataDisplay
                            label={strings.womenLabel}
                            value={drefResponse?.women}
                            valueType="number"
                            layout="cells"
                            variant="strong-value"
                        />
                    )}
                    <PrintDataDisplay
                        label={strings.ruralLabel}
                        value={drefResponse?.people_per_local}
                        valueType="number"
                        formatOptions={{ suffix: '%' }}
                        layout="cells"
                        variant="strong-value"
                    />
                    {drefResponse?.type_of_dref !== DREF_TYPE_ASSESSMENT && (
                        <PrintDataDisplay
                            label={strings.girlsLabel}
                            value={drefResponse?.girls}
                            valueType="number"
                            layout="cells"
                            variant="strong-value"
                        />
                    )}
                    <PrintDataDisplay
                        label={strings.urbanLabel}
                        value={drefResponse?.people_per_urban}
                        valueType="number"
                        formatOptions={{ suffix: '%' }}
                        layout="cells"
                        variant="strong-value"
                    />
                    {drefResponse?.type_of_dref !== DREF_TYPE_ASSESSMENT && (
                        <PrintDataDisplay
                            label={strings.menLabel}
                            value={drefResponse?.men}
                            valueType="number"
                            layout="cells"
                            variant="strong-value"
                        />
                    )}
                    <PrintDataDisplay
                        label={strings.peopleWithDisabilitiesLabel}
                        value={drefResponse?.disability_people_per}
                        valueType="number"
                        formatOptions={{ suffix: '%' }}
                        layout="cells"
                        variant="strong-value"
                    />
                    {drefResponse?.type_of_dref !== DREF_TYPE_ASSESSMENT && (
                        <PrintDataDisplay
                            label={strings.boysLabel}
                            value={drefResponse?.boys}
                            valueType="number"
                            layout="cells"
                            variant="strong-value"
                        />
                    )}
                    <PrintCell span={2} />
                    <PrintDataDisplay
                        label={strings.targetedPopulationLabel}
                        value={drefResponse?.total_targeted_population}
                        valueType="number"
                        layout="cells"
                        variant="brand-value"
                        span={4}
                    />
                </PrintGrid>
            </PrintSection>
            {showRiskAndSecuritySection && (
                <PrintSection heading={strings.riskAndSecuritySectionHeading}>
                    <PrintGrid columns={2}>
                        {hasAntiFraudPolicy && (
                            <PrintDataDisplay
                                label={strings.hasAntiFraudPolicy}
                                value={drefResponse?.has_anti_fraud_corruption_policy}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        {hasSexualAbusePolicy && (
                            <PrintDataDisplay
                                label={strings.hasSexualAbusePolicy}
                                value={drefResponse?.has_sexual_abuse_policy}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        {hasChildProtectionPolicy && (
                            <PrintDataDisplay
                                label={strings.hasChildProtectionPolicy}
                                value={drefResponse?.has_child_protection_policy}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        {hasWhistleblowerProtectionPolicy && (
                            <PrintDataDisplay
                                label={strings.hasWhistleblowerProtectionPolicy}
                                value={drefResponse?.has_whistleblower_protection_policy}
                                valueType="boolean"
                                layout="cells"
                                variant="strong-value"
                            />
                        )}
                        {hasAntiSexualHarassmentPolicy && (
                            <PrintDataDisplay
                                label={strings.hasAntiSexualHarassmentPolicy}
                                value={drefResponse?.has_anti_sexual_harassment_policy}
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
                                        {strings.drefOperationalRisk}
                                    </Text>
                                </PrintCell>
                                <PrintCell>
                                    <Text variant="strong">
                                        {strings.drefOperationalMitigation}
                                    </Text>
                                </PrintCell>
                                {drefResponse?.risk_security?.map(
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
                                value={drefResponse?.risk_security_concern}
                                valueType="text"
                                variant="strong-label"
                                span={2}
                                spacing={{ block: 'sm', inline: 'xs' }}
                            />
                        )}
                        {hasChildrenSafeguardingDefined && (
                            <PrintDataDisplay
                                label={strings.hasChildRiskCompleted}
                                value={
                                    drefResponse?.has_child_safeguarding_risk_analysis_assessment
                                }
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
                    {sortedPlannedInterventions?.map(
                        (plannedIntervention) => (
                            <PrintSection
                                key={plannedIntervention.id}
                                heading={plannedIntervention.title_display}
                                icon={(
                                    <img
                                        src={plannedIntervention.image_url}
                                        alt=""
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
                                    <PrintDataDisplay
                                        label={strings.targetedMaleLabel}
                                        value={plannedIntervention.male}
                                        valueType="number"
                                        variant="strong-label"
                                    />
                                    <PrintDataDisplay
                                        label={strings.targetedFemaleLabel}
                                        value={plannedIntervention.female}
                                        valueType="number"
                                        variant="strong-label"
                                    />
                                </PrintSection>
                                <PrintSection
                                    heading={strings.indicatorsHeading}
                                    headingLevel={5}
                                >
                                    <PrintGrid
                                        columns={[5, 2, 2]}
                                        variant="dark-cells"
                                        spacing="sm"
                                        withThinGap
                                    >
                                        <PrintCell variant="heading">
                                            {strings.indicatorTitleLabel}
                                        </PrintCell>
                                        <PrintCell variant="heading">
                                            {strings.indicatorTargetLabel}
                                        </PrintCell>
                                        <PrintCell variant="heading">
                                            {strings.indicatorActualLabel}
                                        </PrintCell>
                                        {plannedIntervention.indicators?.map(
                                            (indicator) => (
                                                <Fragment key={indicator.id}>
                                                    <PrintDataDisplay
                                                        label={indicator.title}
                                                        value={indicator.target}
                                                        valueType="number"
                                                        layout="cells"
                                                    />
                                                    <PrintDataDisplay
                                                        value={indicator.actual}
                                                        valueType="number"
                                                    />
                                                </Fragment>
                                            ),
                                        )}
                                    </PrintGrid>
                                </PrintSection>
                                {isTruthyString(plannedIntervention.progress_towards_outcome) && (
                                    <PrintSection
                                        heading={strings.progressTowardsOutcomeHeading}
                                        headingLevel={5}
                                    >
                                        <PrintDescription
                                            value={plannedIntervention.progress_towards_outcome}
                                        />
                                    </PrintSection>
                                )}
                            </PrintSection>
                        ),
                    )}
                </PrintSection>
            )}
            {showAboutSupportServicesSection && (
                <PrintSection heading={strings.aboutSupportServicesSectionHeading}>
                    {humanResourceDefined && (
                        <PrintSection heading={strings.humanResourcesHeading}>
                            <PrintDescription value={drefResponse?.human_resource} />
                        </PrintSection>
                    )}
                    {isVolunteerTeamDiverseDefined && (
                        <PrintSection heading={strings.isVolunteerTeamDiverseHeading}>
                            <PrintDescription value={drefResponse?.is_volunteer_team_diverse} />
                        </PrintSection>
                    )}
                    {surgePersonnelDeployedDefined && (
                        <PrintSection heading={strings.surgePersonnelDeployedHeading}>
                            <PrintDescription value={drefResponse?.surge_personnel_deployed} />
                        </PrintSection>
                    )}
                    {logisticCapacityOfNsDefined && (
                        <PrintSection heading={strings.logisticCapacityHeading}>
                            <PrintDescription value={drefResponse?.logistic_capacity_of_ns} />
                        </PrintSection>
                    )}
                    {pmerDefined && (
                        <PrintSection heading={strings.pmerHeading}>
                            <PrintDescription value={drefResponse?.pmer} />
                        </PrintSection>
                    )}
                    {communicationDefined && (
                        <PrintSection heading={strings.communicationHeading}>
                            <PrintDescription value={drefResponse?.communication} />
                        </PrintSection>
                    )}
                </PrintSection>
            )}
            {showBudgetOverview && (
                <PrintSection
                    heading={strings.budgetOverSectionHeading}
                    breakBefore
                >
                    <PrintSection>
                        <PrintImage
                            src={drefResponse?.budget_file_preview}
                            alt=""
                            size="page"
                        />
                    </PrintSection>
                    <PrintSection>
                        <PrintLink href={drefResponse?.budget_file_details?.file}>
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
                                    value={drefResponse?.national_society_hotline_phone_number}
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
        </PrintPage>
    );
}

Component.displayName = 'DrefOperationalUpdateExport';
