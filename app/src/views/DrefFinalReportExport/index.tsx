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
import {
    EARLY_ACTION,
    EARLY_RESPONSE,
} from '#views/DrefFinalReportForm/common';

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
    const { finalReportId } = useParams<{ finalReportId: string }>();
    const strings = useTranslation(i18n);
    const primarySectorOptions = usePrimarySector();

    const {
        response: drefResponse,
    } = useRequest({
        skip: isFalsyString(finalReportId),
        url: '/api/v2/dref-final-report/{id}/',
        pathVariables: isDefined(finalReportId) ? {
            id: finalReportId,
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

    const showMainDonorsSection = isTruthyString(drefResponse?.main_donors?.trim());
    const eventDescriptionDefined = isTruthyString(drefResponse?.event_description?.trim());
    const eventScopeDefined = drefResponse?.type_of_dref !== DREF_TYPE_ASSESSMENT
        && isTruthyString(drefResponse?.event_scope?.trim());
    const imagesFileDefined = isDefined(drefResponse)
        && isDefined(drefResponse.images_file)
        && drefResponse.images_file.length > 0;
    const eventDateDefined = drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT
        && isDefined(drefResponse?.event_date);
    const eventTextDefined = drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
        && isTruthyString(drefResponse?.event_text?.trim());
    const sourceInformationDefined = isDefined(drefResponse)
        && isDefined(drefResponse.source_information)
        && drefResponse.source_information.length > 0;

    const showProposedActions = groupedProposedActions.length > 0;
    const showEventDescriptionSection = eventDescriptionDefined
        || eventScopeDefined
        || imagesFileDefined
        || eventDateDefined
        || eventTextDefined
        || sourceInformationDefined
        || isDefined(drefResponse?.event_map_file?.file);

    const ifrcActionsDefined = isTruthyString(drefResponse?.ifrc?.trim());
    const partnerNsActionsDefined = isTruthyString(drefResponse?.partner_national_society?.trim());
    const showMovementPartnersActionsSection = ifrcActionsDefined || partnerNsActionsDefined;

    const showNsActionsSection = isDefined(drefResponse?.has_national_society_conducted);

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

    const needsIdentifiedDefined = isDefined(drefResponse)
        && isDefined(drefResponse.needs_identified)
        && drefResponse.needs_identified.length > 0;
    const showNeedsIdentifiedSection = isDefined(drefResponse)
        && drefResponse.type_of_dref !== DREF_TYPE_ASSESSMENT
        && needsIdentifiedDefined;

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

    const financialReportDescriptionDefined = isTruthyString(
        drefResponse?.financial_report_description?.trim(),
    );

    const mitigationEffortsDefined = isTruthyString(
        drefResponse?.mitigation_efforts_and_achievements?.trim(),
    );

    const lessonsLearnedDefined = isTruthyString(
        drefResponse?.lessons_learned_and_challenges?.trim(),
    );

    const financialReportPreviewDefined = isTruthyString(
        drefResponse?.financial_report_preview?.trim(),
    );
    const showFinancialReportSection = financialReportPreviewDefined
        || financialReportDescriptionDefined
        || isTruthyString(drefResponse?.financial_report_details?.file);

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

    const getPrimarySectorLabel = (sector: number) => (
        primarySectorOptions?.find((option) => option.key === sector)?.label
    );

    return (
        <PrintPage
            ready={isDefined(drefResponse)}
            heading={drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
                ? strings.imminentExportTitle
                : strings.exportTitle}
            description={drefResponse?.title}
        >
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
                <PrintGrid columns={4}>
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
                        label={strings.hazardLabel}
                        value={drefResponse?.disaster_type_details?.name}
                        layout="block"
                        variant="strong-value"
                    />
                    {drefResponse?.type_of_dref === DREF_TYPE_IMMINENT ? (
                        <PrintDataDisplay
                            label={strings.countryLabel}
                            value={drefResponse?.country_details.name}
                            layout="block"
                            variant="strong-value"
                        />
                    ) : (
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
                    )}
                    {drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
                        <PrintDataDisplay
                            label={strings.glideNumberLabel}
                            value={joinStrings(drefResponse?.glide_codes ?? [])}
                            layout="block"
                            variant="strong-value"
                        />
                    )}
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
                    />
                    <PrintDataDisplay
                        label={strings.peopleAssistedLabel}
                        value={drefResponse?.num_assisted}
                        valueType="number"
                        formatOptions={{ suffix: strings.peopleSuffix }}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.eventOnsetLabel}
                        value={drefResponse?.type_of_onset_display}
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.operationStartDateLabel}
                        value={drefResponse?.operation_start_date}
                        valueType="date"
                        layout="block"
                        variant="strong-value"
                    />
                    <PrintDataDisplay
                        label={strings.operationEndDateLabel}
                        value={drefResponse?.operation_end_date}
                        valueType="date"
                        layout="block"
                        variant="strong-value"
                    />
                    {drefResponse?.type_of_dref === DREF_TYPE_IMMINENT ? (
                        <PrintDataDisplay
                            label={strings.operationTimeframeLabel}
                            value={drefResponse?.total_operation_timeframe_imminent}
                            valueType="number"
                            formatOptions={{ suffix: strings.daysSuffix }}
                            layout="block"
                            variant="strong-value"
                        />
                    ) : (
                        <PrintDataDisplay
                            label={strings.operationTimeframeLabel}
                            value={drefResponse?.total_operation_timeframe}
                            valueType="number"
                            formatOptions={{ suffix: strings.monthsSuffix }}
                            layout="block"
                            variant="strong-value"
                        />
                    )}
                    {drefResponse?.type_of_dref === DREF_TYPE_IMMINENT && (
                        <PrintDataDisplay
                            label={strings.publicationDate}
                            value={drefResponse?.date_of_publication}
                            valueType="date"
                            layout="block"
                            variant="strong-value"
                        />
                    )}
                    <PrintDataDisplay
                        label={strings.targetedAreasLabel}
                        value={drefResponse?.district_details?.map(
                            (district) => district.name,
                        ).join(', ')}
                        variant="strong-value"
                        span={4}
                    />
                </PrintGrid>
            </PrintSection>
            {showMainDonorsSection && (
                <PrintSection>
                    <PrintDescription>
                        <em>{drefResponse?.main_donors}</em>
                    </PrintDescription>
                </PrintSection>
            )}
            {showEventDescriptionSection && (
                <PrintSection
                    heading={drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
                        ? strings.eventDevelopmentHeading
                        : strings.eventDescriptionSectionHeading}
                    breakBefore
                >
                    {isTruthyString(drefResponse?.event_map_file?.file)
                        && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
                        <PrintSection>
                            <PrintImage
                                src={drefResponse?.event_map_file?.file}
                                alt=""
                                caption={drefResponse?.event_map_file?.caption}
                            />
                        </PrintSection>
                    )}
                    {eventTextDefined && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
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
                                ? strings.eventDevelopmentSectionHeading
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
                                spacing="xs"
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
                    {eventScopeDefined && (
                        <PrintSection
                            heading={drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
                                ? strings.eventsImpactHeading
                                : strings.scopeAndScaleSectionHeading}
                        >
                            <PrintDescription value={drefResponse?.event_scope} />
                        </PrintSection>
                    )}
                    {sourceInformationDefined && (
                        <PrintSection heading={strings.sourceInformationSectionHeading}>
                            <PrintGrid
                                columns={2}
                                spacing="2xs"
                            >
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
            {showProposedActions && drefResponse?.type_of_dref === DREF_TYPE_IMMINENT && (
                <PrintSection
                    heading={strings.implementation}
                    headingLevel={3}
                >
                    <PrintGrid
                        columns={[4, 4, 11, 3]}
                        withGapAbove
                    >
                        <PrintCell />
                        <PrintCell textSize="xs">
                            <Text variant="strong">
                                {strings.proposedActionsSector}
                            </Text>
                        </PrintCell>
                        <PrintCell textSize="xs">
                            <Text variant="strong">
                                {strings.proposedActionsActivities}
                            </Text>
                        </PrintCell>
                        <PrintCell textSize="xs">
                            <Text variant="strong">
                                {strings.priorityActionsBudget}
                            </Text>
                        </PrintCell>
                        {groupedProposedActions.map((proposedAction) => (
                            <Fragment key={proposedAction.key}>
                                {proposedAction.actions.map((action, actionIndex) => (
                                    <Fragment key={action.id}>
                                        {action.activities.map((activity, index) => (
                                            <Fragment key={activity.id}>
                                                {actionIndex === 0 && index === 0 ? (
                                                    <PrintCell
                                                        icon={(
                                                            <img
                                                                src={proposedAction.icon}
                                                                alt={strings.imageIcon}
                                                            />
                                                        )}
                                                        textSize="sm"
                                                    >
                                                        {proposedAction.title}
                                                    </PrintCell>
                                                ) : (
                                                    <PrintCell withoutGapAbove />
                                                )}
                                                <PrintDataDisplay
                                                    value={getPrimarySectorLabel(activity.sector)}
                                                />
                                                <PrintCell textSize="xs">
                                                    {activity.activity}
                                                </PrintCell>
                                                {index === 0 ? (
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
                            value={drefResponse?.sub_total_cost}
                            valueType="number"
                            formatOptions={{ prefix: strings.chfPrefix }}
                        />
                        {isDefined(drefResponse?.surge_deployment_cost) && (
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
                                    value={drefResponse.surge_deployment_cost}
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
                            value={drefResponse?.indirect_cost}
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
                            value={drefResponse?.total_cost}
                            valueType="number"
                            formatOptions={{ prefix: strings.chfPrefix }}
                        />
                    </PrintGrid>
                </PrintSection>
            )}
            {showNsActionsSection && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
                <PrintSection heading={strings.nationalSocietyActionsHeading}>
                    <PrintGrid columns={[1, 2]}>
                        <PrintDataDisplay
                            label={strings.nsConductedInterventionLabel}
                            value={drefResponse?.has_national_society_conducted}
                            valueType="boolean"
                            layout="cells"
                            variant="strong-label"
                        />
                        {drefResponse?.has_national_society_conducted === true && (
                            <PrintDataDisplay
                                label={strings.nsInterventionDescriptionLabel}
                                value={drefResponse?.national_society_conducted_description}
                                valueType="text"
                                layout="cells"
                                variant="strong-label"
                            />
                        )}
                    </PrintGrid>
                </PrintSection>
            )}
            {showMovementPartnersActionsSection
                && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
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
            {icrcActionsDefined && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
                <PrintSection heading={strings.icrcActionsHeading}>
                    <PrintGrid
                        columns={1}
                        spacing="2xs"
                    >
                        <PrintDescription value={drefResponse?.icrc} />
                    </PrintGrid>
                </PrintSection>
            )}
            {showOtherActorsActionsSection && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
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
                                spacing="2xs"
                            />
                        )}
                    </PrintGrid>
                </PrintSection>
            )}
            {showNeedsIdentifiedSection && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
                <PrintSection heading={strings.needsIdentifiedSectionHeading}>
                    {needsIdentifiedDefined && sortedIdentifiedNeedsAndGaps?.map(
                        (identifiedNeed) => (
                            <Fragment key={identifiedNeed.id}>
                                <PrintHeading
                                    icon={(
                                        <img
                                            src={identifiedNeed.image_url}
                                            alt=""
                                        />
                                    )}
                                    spacing="xs"
                                >
                                    {identifiedNeed.title_display}
                                </PrintHeading>
                                <PrintSection>
                                    <PrintDescription value={identifiedNeed.description} />
                                </PrintSection>
                            </Fragment>
                        ),
                    )}
                </PrintSection>
            )}
            {showOperationStrategySection && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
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
            {showTargetingStrategySection && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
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
                            value={drefResponse?.assisted_num_of_women}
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
                            value={drefResponse?.assisted_num_of_girls_under_18}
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
                            value={drefResponse?.assisted_num_of_men}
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
                            value={drefResponse?.assisted_num_of_boys_under_18}
                            valueType="number"
                            layout="cells"
                            variant="strong-value"
                        />
                    )}
                    <PrintCell span={2} />
                    <PrintDataDisplay
                        label={strings.totalAssistedPopulationLabel}
                        value={drefResponse?.num_assisted}
                        valueType="number"
                        layout="cells"
                        variant="strong-value"
                    />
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
            {showRiskAndSecuritySection && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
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
                                    spacing={{ block: 'xs', inline: '2xs' }}
                                >
                                    {strings.riskSecurityHeading}
                                </PrintCell>
                                <PrintCell spacing="2xs">
                                    <Text variant="strong">
                                        {strings.riskLabel}
                                    </Text>
                                </PrintCell>
                                <PrintCell spacing="2xs">
                                    <Text variant="strong">
                                        {strings.mitigationLabel}
                                    </Text>
                                </PrintCell>
                                {drefResponse?.risk_security?.map(
                                    (riskSecurity) => (
                                        <Fragment key={riskSecurity.id}>
                                            <PrintDescription
                                                value={riskSecurity.risk}
                                                spacing="2xs"
                                            />
                                            <PrintDescription
                                                value={riskSecurity.mitigation}
                                                spacing="2xs"
                                            />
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
                                spacing={{ block: 'xs', inline: '2xs' }}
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
            {plannedInterventionDefined && drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT && (
                <PrintSection heading={strings.interventionSectionHeading}>
                    {sortedPlannedInterventions?.map(
                        (plannedIntervention) => (
                            <Fragment key={plannedIntervention.id}>
                                <PrintHeading
                                    icon={(
                                        <img
                                            src={plannedIntervention.image_url}
                                            alt=""
                                        />
                                    )}
                                    spacing="xs"
                                >
                                    {plannedIntervention.title_display}
                                </PrintHeading>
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
                                        label={strings.assistedPersonsLabel}
                                        value={plannedIntervention.person_assisted}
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
                                        withThinGap
                                    >
                                        <PrintCell
                                            variant="heading"
                                            spacing="xs"
                                        >
                                            {strings.indicatorTitleLabel}
                                        </PrintCell>
                                        <PrintCell
                                            variant="heading"
                                            spacing="xs"
                                        >
                                            {strings.indicatorTargetLabel}
                                        </PrintCell>
                                        <PrintCell
                                            variant="heading"
                                            spacing="xs"
                                        >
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
                                {isTruthyString(
                                    plannedIntervention
                                        .narrative_description_of_achievements?.trim(),
                                ) && (
                                    <PrintSection
                                        heading={strings.achievementsHeading}
                                        headingLevel={5}
                                    >
                                        <PrintDescription
                                            value={plannedIntervention
                                                .narrative_description_of_achievements}
                                        />
                                    </PrintSection>
                                )}
                                {isTruthyString(plannedIntervention.lessons_learnt?.trim()) && (
                                    <PrintSection
                                        heading={strings.lessonsLearntHeading}
                                        headingLevel={5}
                                    >
                                        <PrintDescription
                                            value={plannedIntervention.lessons_learnt}
                                        />
                                    </PrintSection>
                                )}
                                {isTruthyString(plannedIntervention.challenges?.trim()) && (
                                    <PrintSection
                                        heading={strings.challengesHeading}
                                        headingLevel={5}
                                    >
                                        <PrintDescription value={plannedIntervention.challenges} />
                                    </PrintSection>
                                )}
                            </Fragment>
                        ),
                    )}
                </PrintSection>
            )}
            {showFinancialReportSection && (
                <PrintSection
                    heading={drefResponse?.type_of_dref !== DREF_TYPE_IMMINENT
                        && strings.financialReportSectionHeading}
                    breakBefore
                >
                    {/* NOTE: the parts keep level 3 when the imminent report has no heading */}
                    {financialReportPreviewDefined && (
                        <PrintSection>
                            <PrintImage
                                src={drefResponse?.financial_report_preview}
                                alt=""
                                size="large"
                            />
                        </PrintSection>
                    )}
                    {isTruthyString(drefResponse?.financial_report_details?.file) && (
                        <PrintSection>
                            <PrintLink href={drefResponse?.financial_report_details?.file}>
                                {strings.downloadFinancialReport}
                            </PrintLink>
                        </PrintSection>
                    )}
                    {financialReportDescriptionDefined && (
                        <PrintSection
                            heading={drefResponse?.type_of_dref === DREF_TYPE_IMMINENT
                                ? strings.financialReportVariancesModificationHeading
                                : strings.financialReportVariancesHeading}
                            headingLevel={3}
                        >
                            <PrintDescription value={drefResponse?.financial_report_description} />
                        </PrintSection>
                    )}
                    {mitigationEffortsDefined
                        && drefResponse?.type_of_dref === DREF_TYPE_IMMINENT && (
                        <PrintSection
                            heading={strings.mitigationEffortsAndAchievements}
                            headingLevel={3}
                        >
                            <PrintDescription
                                value={drefResponse?.mitigation_efforts_and_achievements}
                            />
                        </PrintSection>
                    )}
                    {lessonsLearnedDefined && drefResponse?.type_of_dref === DREF_TYPE_IMMINENT && (
                        <PrintSection
                            heading={strings.lessonsLearntAndChallenges}
                            headingLevel={3}
                        >
                            <PrintDescription
                                value={drefResponse?.lessons_learned_and_challenges}
                            />
                        </PrintSection>
                    )}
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
                            spacing="2xs"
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

Component.displayName = 'DrefFinalReportExport';
