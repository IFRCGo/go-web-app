import { useMemo } from 'react';
import {
    useParams,
    useSearchParams,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    PrintCell,
    PrintDataDisplay,
    PrintDescription,
    PrintGrid,
    PrintImage,
    PrintLink,
    PrintSection,
    PrintTableOfContents,
} from '@ifrc-go/ui/next/print';
import {
    isDefined,
    isFalsyString,
    isNotDefined,
    isTruthyString,
    listToMap,
} from '@togglecorp/fujs';

import PrintableActivityOutput from '#components/next/domain/PrintableActivityOutput';
import PrintableContactOutput from '#components/next/domain/PrintableContactOutput';
import PrintableFileOutput from '#components/next/domain/PrintableFileOutput';
import PrintPage from '#components/next/PrintPage';
import PrintTextDiff from '#components/next/PrintTextDiff';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useDebouncedValue from '#hooks/useDebouncedValue';
import {
    getEapAdmin1Areas,
    getEapAdminAreaTitle,
} from '#utils/domain/eapAdminArea';
import { useRequest } from '#utils/restRequest';

import SourceInformationOutput from './SourceInformationOutput';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { eapId } = useParams<{ eapId: string }>();

    const { pending: eapRegistrationPending, response: eapRegistrationResponse } = useRequest({
        skip: isFalsyString(eapId),
        url: '/api/v2/eap-registration/{id}/',
        pathVariables: isTruthyString(eapId)
            ? {
                id: Number(eapId),
            }
            : undefined,
    });

    const [searchParams] = useSearchParams();

    const strings = useTranslation(i18n);

    const version = searchParams.get('version') ?? undefined;
    const withDiff = searchParams.get('diff')?.toLowerCase() === 'true';

    const selectedFullEap = eapRegistrationResponse?.full_eap_details?.find(
        (fullEap) => String(fullEap.version) === String(version),
    );

    const latestFullEapId = eapRegistrationResponse?.latest_full_eap;
    const latestFullEap = eapRegistrationResponse?.full_eap_details?.find(
        (fullEap) => fullEap.id === latestFullEapId,
    );

    const currentFullEap = selectedFullEap ?? latestFullEap;
    const currentFullEapId = currentFullEap?.id;

    const prevFullEapVersion = isDefined(currentFullEap?.version) && currentFullEap.version > 1
        ? currentFullEap.version - 1
        : undefined;

    const prevFullEap = eapRegistrationResponse?.full_eap_details.find(
        (fullEap) => fullEap.version === prevFullEapVersion,
    );

    const { pending: fullEapPending, response: fullEapResponse } = useRequest({
        skip: isNotDefined(currentFullEapId),
        url: '/api/v2/full-eap/{id}/',
        pathVariables: isDefined(currentFullEapId)
            ? {
                id: Number(currentFullEapId),
            }
            : undefined,
    });

    const { pending: prevFullEapPending, response: prevFullEapResponse } = useRequest({
        skip: isNotDefined(prevFullEap) || !withDiff,
        url: '/api/v2/full-eap/{id}/',
        pathVariables: isDefined(prevFullEap)
            ? {
                id: Number(prevFullEap.id),
            }
            : undefined,
    });

    const { response: apCodeOptions } = useRequest({
        url: '/api/v2/eap/options/',
    });

    const { eap_sector, eap_approach, eap_timeframe } = useGlobalEnums();

    const eapSectorTitleMap = listToMap(
        eap_sector,
        ({ key }) => key,
        ({ value }) => value,
    );

    const eapApproachTitleMap = listToMap(
        eap_approach,
        ({ key }) => key,
        ({ value }) => value,
    );

    const eapTimeframeTitleMap = listToMap(
        eap_timeframe,
        ({ key }) => key,
        ({ value }) => value,
    );

    const admin1Areas = useMemo(
        () => getEapAdmin1Areas(fullEapResponse?.districts),
        [fullEapResponse],
    );

    const {
        disaster_type_details,
        country_details,
        approved_at,
    } = eapRegistrationResponse ?? {};

    const {
        cover_image_file,
        objective,

        partner_contacts,

        admin2_details,
        is_worked_with_government,
        worked_with_government_description,
        key_actors,
        is_technical_working_groups,
        technically_working_group_title,
        technical_working_groups_in_place_description,

        hazard_selection,
        hazard_selection_files,
        exposed_element_and_vulnerability_factor,
        exposed_element_and_vulnerability_factor_files,
        prioritized_impact,
        prioritized_impact_files,
        prioritized_impacts,
        risk_analysis_source_of_information,

        trigger_statement,
        trigger_statement_source_of_information,
        lead_time,
        lead_timeframe_unit,
        forecast_selection,
        forecast_selection_files,
        forecast_table_file_details,
        definition_and_justification_impact_level,
        definition_and_justification_impact_level_files,
        identification_of_the_intervention_area,
        identification_of_the_intervention_area_files,
        trigger_model_source_of_information,

        early_actions,
        early_action_selection_process,
        early_action_selection_process_files,
        theory_of_change_table_file_details,
        evidence_base,
        evidence_base_source_of_information,

        planned_operations,
        enabling_approaches,
        usefulness_of_actions,
        feasibility,

        early_action_implementation_process,
        early_action_implementation_files,
        trigger_activation_system,
        trigger_activation_system_files,
        total_people_targeted,
        selection_of_target_population,
        stop_mechanism,
        activation_process_source_of_information,

        meal,

        operational_administrative_capacity,
        strategies_and_plans,
        advance_financial_capacity,

        total_budget,
        budget_description,
        budget_file_details,
        readiness_budget,
        readiness_cost_description,
        pre_positioning_budget,
        prepositioning_cost_description,
        early_action_budget,
        early_action_cost_description,
        eap_endorsement,
    } = fullEapResponse ?? {};

    const {
        objective: prev_objective,

        partner_contacts: prev_partner_contacts,

        is_worked_with_government: prev_is_worked_with_government,
        worked_with_government_description: prev_worked_with_government_description,
        key_actors: prev_key_actors,
        is_technical_working_groups: prev_is_technical_working_groups,
        technically_working_group_title: prev_technically_working_group_title,
        technical_working_groups_in_place_description:
        prev_technical_working_groups_in_place_description,

        hazard_selection: prev_hazard_selection,
        exposed_element_and_vulnerability_factor:
        prev_exposed_element_and_vulnerability_factor,
        prioritized_impact: prev_prioritized_impact,
        prioritized_impacts: prev_prioritized_impacts,
        risk_analysis_source_of_information:
        prev_risk_analysis_source_of_information,

        trigger_statement: prev_trigger_statement,
        trigger_statement_source_of_information:
        prev_trigger_statement_source_of_information,
        lead_time: prev_lead_time,
        lead_timeframe_unit: prev_lead_timeframe_unit,
        forecast_selection: prev_forecast_selection,
        definition_and_justification_impact_level:
        prev_definition_and_justification_impact_level,
        identification_of_the_intervention_area:
        prev_identification_of_the_intervention_area,
        trigger_model_source_of_information:
        prev_trigger_model_source_of_information,

        early_actions: prev_early_actions,
        early_action_selection_process: prev_early_action_selection_process,
        evidence_base: prev_evidence_base,
        evidence_base_source_of_information:
        prev_evidence_base_source_of_information,

        planned_operations: prev_planned_operations,
        enabling_approaches: prev_enabling_approaches,
        usefulness_of_actions: prev_usefulness_of_actions,
        feasibility: prev_feasibility,

        early_action_implementation_process:
        prev_early_action_implementation_process,
        trigger_activation_system: prev_trigger_activation_system,
        total_people_targeted: prev_total_people_targeted,
        selection_of_target_population: prev_selection_of_target_population,
        stop_mechanism: prev_stop_mechanism,
        activation_process_source_of_information:
        prev_activation_process_source_of_information,

        meal: prev_meal,

        operational_administrative_capacity:
        prev_operational_administrative_capacity,
        strategies_and_plans: prev_strategies_and_plans,
        advance_financial_capacity: prev_advance_financial_capacity,

        total_budget: prev_total_budget,
        budget_description: prev_budget_description,
        readiness_budget: prev_readiness_budget,
        readiness_cost_description: prev_readiness_cost_description,
        pre_positioning_budget: prev_pre_positioning_budget,
        prepositioning_cost_description: prev_prepositioning_cost_description,
        early_action_budget: prev_early_action_budget,
        early_action_cost_description: prev_early_action_cost_description,
        eap_endorsement: prev_eap_endorsement,
    } = prevFullEapResponse ?? {};

    const eapTitle = [
        country_details?.name,
        getEapAdminAreaTitle(admin2_details, admin1Areas),
        disaster_type_details?.name,
    ]
        .filter(isTruthyString)
        .join(' | ');

    const prevKeyActorsMapping = useMemo(
        () => listToMap(prev_key_actors ?? [], (actor) => actor.partner),
        [prev_key_actors],
    );

    const prevPartnerContactsMapping = useMemo(
        () => listToMap(prev_partner_contacts ?? [], (partner) => partner.id!),
        [prev_partner_contacts],
    );

    const prevTriggerStatementSourceInformationMapping = useMemo(
        () => listToMap(
            prev_trigger_statement_source_of_information ?? [],
            (actor) => actor.id!,
        ),
        [prev_trigger_statement_source_of_information],
    );

    const prevPlannedOperationsMapping = useMemo(
        () => listToMap(prev_planned_operations ?? [], (actor) => actor.sector!),
        [prev_planned_operations],
    );

    const prevEnableApproachesMapping = useMemo(
        () => listToMap(prev_enabling_approaches ?? [], (approach) => approach.approach!),
        [prev_enabling_approaches],
    );

    const prevPrioritizedImpactsMapping = useMemo(
        () => listToMap(prev_prioritized_impacts ?? [], (impact) => impact.id!),
        [prev_prioritized_impacts],
    );

    const prevEarlyActionsMapping = useMemo(
        () => listToMap(prev_early_actions ?? [], (action) => action.id!),
        [prev_early_actions],
    );

    const leadTimeUnitLabel = lead_timeframe_unit
        ? eapTimeframeTitleMap?.[lead_timeframe_unit]
        : undefined;

    const leadTimeWithUnit = isDefined(lead_time)
        ? [String(lead_time), leadTimeUnitLabel].filter(isTruthyString).join(' ')
        : undefined;

    const prevLeadTimeUnitLabel = prev_lead_timeframe_unit
        ? eapTimeframeTitleMap?.[prev_lead_timeframe_unit]
        : undefined;

    const prevLeadTimeWithUnit = isDefined(prev_lead_time)
        ? [String(prev_lead_time), prevLeadTimeUnitLabel].filter(isTruthyString).join(' ')
        : undefined;

    const previewReady = !eapRegistrationPending && !fullEapPending && !prevFullEapPending;
    // NOTE: the full EAP is only requested once the registration has loaded,
    // so for a moment nothing is pending; the delay keeps the page from
    // being printed then
    const dataReady = useDebouncedValue(previewReady);

    return (
        <PrintPage
            ready={dataReady}
            heading={(
                <>
                    {strings.pageTitleFullText}
                    <br />
                    {strings.pageTitleEapText}
                </>
            )}
            description={eapTitle ?? '--'}
        >
            <PrintSection
                heading={strings.summaryPageTitle}
                headingLevel={3}
                breakAfter
            >
                <PrintGrid
                    columns={[3, 7]}
                    spacing="2xs"
                    withSpacingOpticalCorrection
                >
                    <PrintDataDisplay
                        label={strings.hazardLabel}
                        value={disaster_type_details?.name}
                        valueType="text"
                        layout="cells"
                        withLabelColon
                        variant="strong-label"
                    />
                    <PrintDataDisplay
                        label={strings.objectiveLabel}
                        value={(
                            <PrintTextDiff
                                value={objective}
                                prevValue={prev_objective}
                                withDiffView={withDiff}
                            />
                        )}
                        layout="cells"
                        withLabelColon
                        variant="strong-label"
                    />
                    <PrintDataDisplay
                        label={strings.prioritizedImpactsSummaryLabel}
                        value={(
                            <ol>
                                {prioritized_impacts?.map((impact) => (
                                    <li key={impact.id}>
                                        <PrintTextDiff
                                            value={impact.impact}
                                            prevValue={
                                                prevPrioritizedImpactsMapping[impact.previous_id!]
                                                    ?.impact
                                            }
                                            withDiffView={withDiff}
                                        />
                                    </li>
                                ))}
                            </ol>
                        )}
                        layout="cells"
                        withLabelColon
                        variant="strong-label"
                    />
                    <PrintDataDisplay
                        label={strings.earlyActionsSummaryLabel}
                        value={(
                            <ol>
                                {early_actions?.map((action) => (
                                    <li key={action.id}>
                                        <PrintTextDiff
                                            value={action.action}
                                            prevValue={prevEarlyActionsMapping[action.previous_id!]
                                                ?.action}
                                            withDiffView={withDiff}
                                        />
                                    </li>
                                ))}
                            </ol>
                        )}
                        layout="cells"
                        withLabelColon
                        variant="strong-label"
                    />
                    <PrintDataDisplay
                        label={strings.houseHoldsSummaryLabel}
                        value="--"
                        valueType="text"
                        withDiffView={withDiff}
                        prevValue="--"
                        layout="cells"
                        withLabelColon
                        variant="strong-label"
                    />
                    <PrintDataDisplay
                        label={strings.eapBudgetSummaryLabel}
                        value={total_budget}
                        valueType="number"
                        withDiffView={withDiff}
                        prevValue={prev_total_budget}
                        layout="cells"
                        withLabelColon
                        variant="strong-label"
                    />
                    <PrintDataDisplay
                        label={strings.sourceForecastLabel}
                        value={trigger_statement_source_of_information?.map((trigger) => (
                            <PrintTextDiff
                                key={trigger.id}
                                value={trigger.source_name}
                                prevValue={prevTriggerStatementSourceInformationMapping[
                                    trigger.previous_id!]?.source_name}
                                withDiffView={withDiff}
                            />
                        ))}
                        layout="cells"
                        withLabelColon
                        variant="strong-label"
                    />
                    <PrintDataDisplay
                        label={strings.triggerStatementLabel}
                        value={(
                            <PrintTextDiff
                                value={trigger_statement}
                                prevValue={prev_trigger_statement}
                                withDiffView={withDiff}
                            />
                        )}
                        layout="cells"
                        withLabelColon
                        variant="strong-label"
                    />
                </PrintGrid>
            </PrintSection>
            <PrintSection breakAfter>
                <PrintTableOfContents />
            </PrintSection>
            <PrintSection heading={strings.overviewHeading}>
                {isDefined(cover_image_file?.file) && (
                    <PrintSection>
                        <PrintImage
                            src={cover_image_file.file}
                            alt={cover_image_file.caption ?? '--'}
                            caption={cover_image_file.caption}
                        />
                    </PrintSection>
                )}
                <PrintSection>
                    <PrintGrid
                        columns={3}
                        spacing="2xs"
                        gap="4xs"
                        withSpacingOpticalCorrection
                    >
                        <PrintDataDisplay
                            label={strings.eapNoLabel}
                            value={undefined}
                            valueType="number"
                            withDiffView={withDiff}
                            prevValue={undefined}
                            layout="block"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.eapTimeframeLabel}
                            value="5 years"
                            valueType="text"
                            layout="block"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.eapApprovedLabel}
                            value={approved_at}
                            valueType="date"
                            layout="block"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label={strings.objectiveLabel}
                            value={(
                                <PrintTextDiff
                                    value={objective}
                                    prevValue={prev_objective}
                                    withDiffView={withDiff}
                                />
                            )}
                            layout="block"
                            variant="strong-value"
                            span={3}
                        />
                    </PrintGrid>
                </PrintSection>
                <PrintSection heading={strings.contactInformationHeading}>
                    <PrintSection>
                        <PrintDescription value={strings.contactInformationDescription} />
                    </PrintSection>
                    <PrintSection heading={strings.nationalLabel}>
                        <PrintableContactOutput
                            label={strings.nationalSocietyContactLabel}
                            namePrefix="national_society_contact"
                            data={fullEapResponse}
                            prevData={prevFullEapResponse}
                            withDiffView={withDiff}
                        />
                        <PrintSection
                            heading={strings.partnerNationalSocietyContactLabel}
                            headingLevel={6}
                        >
                            {partner_contacts?.map((partner) => {
                                const prevPartner = prevPartnerContactsMapping[partner
                                    .previous_id!];
                                return (
                                    <PrintTextDiff
                                        key={partner.id}
                                        value={[
                                            partner.name,
                                            partner.title,
                                            partner.email,
                                            partner.phone_number,
                                        ]
                                            .filter(isTruthyString)
                                            .join(', ')}
                                        prevValue={[
                                            prevPartner?.name,
                                            prevPartner?.title,
                                            prevPartner?.email,
                                            prevPartner?.phone_number,
                                        ]
                                            .filter(isTruthyString)
                                            .join(', ')}
                                        withDiffView={withDiff}
                                    />
                                );
                            })}
                        </PrintSection>
                    </PrintSection>
                    <PrintSection heading={strings.regionalGlobalLabel}>
                        <PrintableContactOutput
                            label={strings.drefFocalLabel}
                            namePrefix="dref_focal_point"
                            data={fullEapResponse}
                            prevData={prevFullEapResponse}
                            withDiffView={withDiff}
                        />
                        <PrintableContactOutput
                            label={strings.regionalFocalLabel}
                            namePrefix="ifrc_regional_focal_point"
                            data={fullEapResponse}
                            prevData={prevFullEapResponse}
                            withDiffView={withDiff}
                        />
                        <PrintableContactOutput
                            label={strings.regionalOpsLabel}
                            namePrefix="ifrc_regional_ops_manager"
                            data={fullEapResponse}
                            prevData={prevFullEapResponse}
                            withDiffView={withDiff}
                        />
                        <PrintableContactOutput
                            label={strings.regionalHeadLabel}
                            namePrefix="ifrc_regional_head_dcc"
                            data={fullEapResponse}
                            prevData={prevFullEapResponse}
                            withDiffView={withDiff}
                        />
                    </PrintSection>
                </PrintSection>
            </PrintSection>
            <PrintSection
                heading={strings.stakeholdersHeading}
                breakBefore
            >
                <PrintSection>
                    <PrintGrid
                        columns={1}
                        spacing="2xs"
                        withSpacingOpticalCorrection
                    >
                        <PrintDataDisplay
                            label={strings.workWithGovernmentLabel}
                            value={is_worked_with_government}
                            valueType="boolean"
                            withDiffView={withDiff}
                            prevValue={prev_is_worked_with_government}
                            layout="block"
                            variant="strong-label"
                        />
                    </PrintGrid>
                </PrintSection>
                <PrintSection
                    heading={strings.workWithGovernmentDescription}
                    headingLevel={4}
                >
                    <PrintTextDiff
                        value={worked_with_government_description}
                        prevValue={prev_worked_with_government_description}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.keyActorsHeading}>
                    {key_actors?.map((actor) => (
                        <PrintSection
                            key={actor.id}
                            heading={(
                                <PrintTextDiff
                                    value={actor.partner}
                                    prevValue={prevKeyActorsMapping[actor.partner]?.partner}
                                    withDiffView={withDiff}
                                    inline
                                />
                            )}
                        >
                            <PrintTextDiff
                                value={actor.description}
                                prevValue={prevKeyActorsMapping[actor.partner]?.description}
                                withDiffView={withDiff}
                            />
                        </PrintSection>
                    ))}
                </PrintSection>
                <PrintSection heading={strings.technicalWorkingHeading}>
                    <PrintSection>
                        <PrintGrid
                            columns={1}
                            variant="plain"
                            spacing="2xs"
                            withSpacingOpticalCorrection
                        >
                            <PrintDataDisplay
                                label={strings.isTechnicalLabel}
                                value={is_technical_working_groups}
                                valueType="boolean"
                                withDiffView={withDiff}
                                prevValue={prev_is_technical_working_groups}
                                layout="block"
                                variant="strong-label"
                            />
                        </PrintGrid>
                    </PrintSection>
                    <PrintSection heading={strings.titleLabel}>
                        <PrintTextDiff
                            value={technically_working_group_title}
                            prevValue={prev_technically_working_group_title}
                            withDiffView={withDiff}
                        />
                    </PrintSection>
                    <PrintSection heading={strings.workingDescriptionLabel}>
                        <PrintTextDiff
                            value={technical_working_groups_in_place_description}
                            prevValue={prev_technical_working_groups_in_place_description}
                            withDiffView={withDiff}
                        />
                    </PrintSection>
                </PrintSection>
            </PrintSection>
            <PrintSection
                heading={strings.riskAnalysisHeading}
                breakBefore
            >
                <PrintSection heading={strings.hazardSelectionHeading}>
                    <PrintTextDiff
                        value={hazard_selection}
                        prevValue={prev_hazard_selection}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintableFileOutput files={hazard_selection_files} />
                </PrintSection>
                <PrintSection heading={strings.exposedElementsLabel}>
                    <PrintTextDiff
                        value={exposed_element_and_vulnerability_factor}
                        prevValue={prev_exposed_element_and_vulnerability_factor}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintableFileOutput files={exposed_element_and_vulnerability_factor_files} />
                </PrintSection>
                <PrintSection heading={strings.prioritizedImpactHeading}>
                    <PrintSection
                        heading={strings.listPrioritizedImpactLabel}
                        headingLevel={6}
                    >
                        {isDefined(prioritized_impacts) && prioritized_impacts.length > 0 && (
                            <ol>
                                {prioritized_impacts.map((impact) => (
                                    <li key={impact.id}>
                                        <PrintTextDiff
                                            value={impact.impact}
                                            prevValue={
                                                prevPrioritizedImpactsMapping[impact.previous_id!]
                                                    ?.impact
                                            }
                                            withDiffView={withDiff}
                                        />
                                    </li>
                                ))}
                            </ol>
                        )}
                    </PrintSection>
                </PrintSection>
                <PrintSection
                    heading={strings.descriptionLabel}
                    headingLevel={6}
                >
                    <PrintTextDiff
                        value={prioritized_impact}
                        prevValue={prev_prioritized_impact}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintableFileOutput files={prioritized_impact_files} />
                </PrintSection>
                <PrintSection heading={strings.sourceInformationLabel}>
                    <SourceInformationOutput
                        sources={risk_analysis_source_of_information}
                        prevSources={prev_risk_analysis_source_of_information}
                        withDiffView={withDiff}
                    />
                </PrintSection>
            </PrintSection>
            <PrintSection heading={strings.triggerModelHeading}>
                <PrintSection heading={strings.triggerStatementLabel}>
                    <PrintTextDiff
                        value={trigger_statement}
                        prevValue={prev_trigger_statement}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintGrid
                        columns={2}
                        spacing="2xs"
                        gap="md"
                        withSpacingOpticalCorrection
                    >
                        <PrintDataDisplay
                            label={strings.leadTimeLabel}
                            value={leadTimeWithUnit}
                            valueType="text"
                            withDiffView={withDiff}
                            prevValue={prevLeadTimeWithUnit}
                            layout="block"
                            variant="strong-label"
                        />
                    </PrintGrid>
                </PrintSection>
                <PrintSection heading={strings.sourceForecastLabel}>
                    <SourceInformationOutput
                        sources={trigger_statement_source_of_information}
                        prevSources={prev_trigger_statement_source_of_information}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.forecastSelectionLabel}>
                    <PrintTextDiff
                        value={forecast_selection}
                        prevValue={prev_forecast_selection}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintableFileOutput files={forecast_selection_files} />
                </PrintSection>
                <PrintSection>
                    <PrintLink href={forecast_table_file_details?.file}>
                        {strings.downloadForecastTableLabel}
                    </PrintLink>
                </PrintSection>
                <PrintSection heading={strings.definitionJustificationLabel}>
                    <PrintTextDiff
                        value={definition_and_justification_impact_level}
                        prevValue={prev_definition_and_justification_impact_level}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintableFileOutput files={definition_and_justification_impact_level_files} />
                </PrintSection>
                <PrintSection heading={strings.identificationInterventionLabel}>
                    <PrintTextDiff
                        value={identification_of_the_intervention_area}
                        prevValue={prev_identification_of_the_intervention_area}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintableFileOutput files={identification_of_the_intervention_area_files} />
                </PrintSection>
                <PrintSection heading={strings.sourceInformationLabel}>
                    <SourceInformationOutput
                        sources={trigger_model_source_of_information}
                        prevSources={prev_trigger_model_source_of_information}
                        withDiffView={withDiff}
                    />
                </PrintSection>
            </PrintSection>
            <PrintSection heading={strings.selectionOfActionHeading}>
                <PrintSection heading={strings.selectionOfActionHeading}>
                    <PrintSection
                        heading={strings.listEarlyActionsLabel}
                        headingLevel={6}
                    >
                        {isDefined(early_actions) && early_actions.length > 0 && (
                            <ol>
                                {early_actions.map((action) => (
                                    <li key={action.id}>
                                        <PrintTextDiff
                                            value={action.action}
                                            prevValue={prevEarlyActionsMapping[action.previous_id!]
                                                ?.action}
                                            withDiffView={withDiff}
                                        />
                                    </li>
                                ))}
                            </ol>
                        )}
                    </PrintSection>
                </PrintSection>
                <PrintSection heading={strings.earlySelectionLabel}>
                    <PrintTextDiff
                        value={early_action_selection_process}
                        prevValue={prev_early_action_selection_process}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintableFileOutput files={early_action_selection_process_files} />
                </PrintSection>
                <PrintSection>
                    <PrintLink href={theory_of_change_table_file_details?.file}>
                        {strings.downloadTheoryChangeTableLabel}
                    </PrintLink>
                </PrintSection>
                <PrintSection heading={strings.evidenceBaseLabel}>
                    <PrintTextDiff
                        value={evidence_base}
                        prevValue={prev_evidence_base}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.sourceInformationLabel}>
                    <SourceInformationOutput
                        sources={evidence_base_source_of_information}
                        prevSources={prev_evidence_base_source_of_information}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.usefulnessActionsLabel}>
                    <PrintTextDiff
                        value={usefulness_of_actions}
                        prevValue={prev_usefulness_of_actions}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.feasibilityLabel}>
                    <PrintTextDiff
                        value={feasibility}
                        prevValue={prev_feasibility}
                        withDiffView={withDiff}
                    />
                </PrintSection>
            </PrintSection>
            {/* NOTE: the parts of an operation keep level 4 when its sector or
                approach title (a global enum) has not loaded yet */}
            <PrintSection heading={strings.plannedOperationsHeading}>
                {planned_operations?.map((operation) => {
                    const prevOperation = prevPlannedOperationsMapping?.[operation.sector];

                    const apCodeSectorValue = apCodeOptions?.sector_ap_codes
                        ?.[operation.sector]?.join(', ');

                    const prevApCodeSectorValue = apCodeOptions?.sector_ap_codes
                        ?.[prevOperation?.sector]?.join(', ');

                    const prevOperationIndicatorMap = listToMap(
                        prevOperation?.indicators,
                        ({ id }) => id!,
                    );
                    const prevReadinessActivitiesMap = listToMap(
                        prevOperation?.readiness_activities,
                        ({ id }) => id!,
                    );
                    const prevPrepositioningActivitiesMap = listToMap(
                        prevOperation?.prepositioning_activities,
                        ({ id }) => id!,
                    );
                    const prevEarlyActionActivitiesMap = listToMap(
                        prevOperation?.early_action_activities,
                        ({ id }) => id!,
                    );

                    return (
                        <PrintSection
                            key={operation.id}
                            heading={eapSectorTitleMap?.[operation.sector]}
                        >
                            <PrintSection>
                                <PrintGrid
                                    columns={3}
                                    variant="plain"
                                    spacing="2xs"
                                    withSpacingOpticalCorrection
                                >
                                    <PrintDataDisplay
                                        label={strings.operationBudgetLabel}
                                        value={operation.budget_per_sector}
                                        valueType="number"
                                        formatOptions={{ prefix: 'CHF ' }}
                                        withDiffView={withDiff}
                                        prevValue={prevOperation?.budget_per_sector}
                                        variant="strong-label"
                                    />
                                    <PrintDataDisplay
                                        label={strings.operationPeopleTargetedLabel}
                                        value={operation.people_targeted}
                                        valueType="number"
                                        withDiffView={withDiff}
                                        prevValue={prevOperation?.people_targeted}
                                        variant="strong-label"
                                    />
                                    <PrintDataDisplay
                                        label={strings.apCodeLabel}
                                        value={apCodeSectorValue}
                                        valueType="text"
                                        withDiffView={withDiff}
                                        prevValue={prevApCodeSectorValue}
                                        variant="strong-label"
                                    />
                                </PrintGrid>
                            </PrintSection>
                            <PrintSection
                                heading={strings.indicatorsHeading}
                                headingLevel={4}
                            >
                                <PrintGrid
                                    columns={[2, 1]}
                                    spacing="2xs"
                                    withSpacingOpticalCorrection
                                >
                                    <PrintCell variant="plain">
                                        {strings.indicatorTitleLabel}
                                    </PrintCell>
                                    <PrintCell variant="plain">
                                        {strings.indicatorTargetLabel}
                                    </PrintCell>
                                    {operation.indicators.map((indicator) => {
                                        const prevIndicator = prevOperationIndicatorMap
                                            ?.[indicator.previous_id!];
                                        return (
                                            <PrintDataDisplay
                                                key={indicator.id}
                                                label={(
                                                    <PrintTextDiff
                                                        value={indicator.title}
                                                        prevValue={prevIndicator?.title}
                                                        withDiffView={withDiff}
                                                        inline
                                                    />
                                                )}
                                                value={indicator.target}
                                                valueType="number"
                                                withDiffView={withDiff}
                                                prevValue={prevIndicator?.target}
                                                layout="cells"
                                            />
                                        );
                                    })}
                                </PrintGrid>
                            </PrintSection>
                            <PrintSection
                                heading={strings.readinessActivitiesHeading}
                                headingLevel={4}
                            >
                                {operation.readiness_activities.length > 0 && (
                                    <PrintGrid
                                        columns={[2, 1]}
                                        spacing="2xs"
                                        withSpacingOpticalCorrection
                                    >
                                        {operation.readiness_activities.map((activity, index) => (
                                            <PrintableActivityOutput
                                                key={activity.id}
                                                activity={activity}
                                                prevActivity={prevReadinessActivitiesMap
                                                    ?.[activity.previous_id!]}
                                                index={index}
                                                withDiffView={withDiff}
                                            />
                                        ))}
                                    </PrintGrid>
                                )}
                            </PrintSection>
                            <PrintSection
                                heading={strings.prepositioningActivitiesHeading}
                                headingLevel={4}
                            >
                                {operation.prepositioning_activities.length > 0 && (
                                    <PrintGrid
                                        columns={[2, 1]}
                                        spacing="2xs"
                                        withSpacingOpticalCorrection
                                    >
                                        {operation.prepositioning_activities.map(
                                            (activity, index) => (
                                                <PrintableActivityOutput
                                                    key={activity.id}
                                                    activity={activity}
                                                    prevActivity={prevPrepositioningActivitiesMap
                                                        ?.[activity.previous_id!]}
                                                    index={index}
                                                    withDiffView={withDiff}
                                                    withActivation
                                                    withoutTimeframe
                                                />
                                            ),
                                        )}
                                    </PrintGrid>
                                )}
                            </PrintSection>
                            <PrintSection
                                heading={strings.earlyActionActivitiesHeading}
                                headingLevel={4}
                            >
                                {operation.early_action_activities.length > 0 && (
                                    <PrintGrid
                                        columns={[2, 1]}
                                        spacing="2xs"
                                        withSpacingOpticalCorrection
                                    >
                                        {operation.early_action_activities.map(
                                            (activity, index) => (
                                                <PrintableActivityOutput
                                                    key={activity.id}
                                                    activity={activity}
                                                    prevActivity={prevEarlyActionActivitiesMap
                                                        ?.[activity.previous_id!]}
                                                    index={index}
                                                    withDiffView={withDiff}
                                                    withActivation
                                                />
                                            ),
                                        )}
                                    </PrintGrid>
                                )}
                            </PrintSection>
                        </PrintSection>
                    );
                })}
            </PrintSection>
            <PrintSection heading={strings.enablingApproachesLabel}>
                {enabling_approaches?.map((approach) => {
                    const prevApproach = prevEnableApproachesMapping?.[approach.approach];

                    const apCodeApproachValue = apCodeOptions?.approach_ap_codes
                        ?.[approach.approach]?.join(', ');

                    const prevApCodeApproachValue = isDefined(prevApproach)
                        ? apCodeOptions?.approach_ap_codes
                            ?.[prevApproach.approach]?.join(', ')
                        : '-';

                    const prevApproachIndicatorMap = listToMap(
                        prevApproach?.indicators,
                        ({ id }) => id!,
                    );
                    const prevReadinessActivitiesMap = listToMap(
                        prevApproach?.readiness_activities,
                        ({ id }) => id!,
                    );
                    const prevPrepositioningActivitiesMap = listToMap(
                        prevApproach?.prepositioning_activities,
                        ({ id }) => id!,
                    );
                    const prevEarlyActionActivitiesMap = listToMap(
                        prevApproach?.early_action_activities,
                        ({ id }) => id!,
                    );

                    return (
                        <PrintSection
                            key={approach.id}
                            heading={eapApproachTitleMap?.[approach.approach]}
                        >
                            <PrintSection>
                                <PrintGrid
                                    columns={3}
                                    variant="plain"
                                    spacing="2xs"
                                    withSpacingOpticalCorrection
                                >
                                    <PrintDataDisplay
                                        label={strings.operationBudgetLabel}
                                        value={approach.budget_per_approach}
                                        valueType="number"
                                        formatOptions={{ prefix: 'CHF ' }}
                                        withDiffView={withDiff}
                                        prevValue={prevApproach?.budget_per_approach}
                                        variant="strong-label"
                                    />
                                    <PrintDataDisplay
                                        label={strings.apCodeLabel}
                                        value={apCodeApproachValue}
                                        valueType="text"
                                        withDiffView={withDiff}
                                        prevValue={prevApCodeApproachValue}
                                        variant="strong-label"
                                    />
                                </PrintGrid>
                            </PrintSection>
                            <PrintSection
                                heading={strings.indicatorsHeading}
                                headingLevel={4}
                            >
                                <PrintGrid
                                    columns={[2, 1]}
                                    spacing="2xs"
                                    withSpacingOpticalCorrection
                                >
                                    <PrintCell variant="plain">
                                        {strings.indicatorTitleLabel}
                                    </PrintCell>
                                    <PrintCell variant="plain">
                                        {strings.indicatorTargetLabel}
                                    </PrintCell>
                                    {approach.indicators.map((indicator) => {
                                        const prevIndicator = prevApproachIndicatorMap
                                            ?.[indicator.previous_id!];
                                        return (
                                            <PrintDataDisplay
                                                key={indicator.id}
                                                label={(
                                                    <PrintTextDiff
                                                        value={indicator.title}
                                                        prevValue={prevIndicator?.title}
                                                        withDiffView={withDiff}
                                                        inline
                                                    />
                                                )}
                                                value={indicator.target}
                                                valueType="number"
                                                withDiffView={withDiff}
                                                prevValue={prevIndicator?.target}
                                                layout="cells"
                                            />
                                        );
                                    })}
                                </PrintGrid>
                            </PrintSection>
                            <PrintSection
                                heading={strings.readinessActivitiesHeading}
                                headingLevel={4}
                            >
                                {approach.readiness_activities.length > 0 && (
                                    <PrintGrid
                                        columns={[2, 1]}
                                        spacing="2xs"
                                        withSpacingOpticalCorrection
                                    >
                                        {approach.readiness_activities.map((activity, index) => (
                                            <PrintableActivityOutput
                                                key={activity.id}
                                                activity={activity}
                                                prevActivity={prevReadinessActivitiesMap
                                                    ?.[activity.previous_id!]}
                                                index={index}
                                                withDiffView={withDiff}
                                            />
                                        ))}
                                    </PrintGrid>
                                )}
                            </PrintSection>
                            <PrintSection
                                heading={strings.prepositioningActivitiesHeading}
                                headingLevel={4}
                            >
                                {approach.prepositioning_activities.length > 0 && (
                                    <PrintGrid
                                        columns={[2, 1]}
                                        spacing="2xs"
                                        withSpacingOpticalCorrection
                                    >
                                        {approach.prepositioning_activities.map(
                                            (activity, index) => (
                                                <PrintableActivityOutput
                                                    key={activity.id}
                                                    activity={activity}
                                                    prevActivity={prevPrepositioningActivitiesMap
                                                        ?.[activity.previous_id!]}
                                                    index={index}
                                                    withDiffView={withDiff}
                                                    withActivation
                                                    withoutTimeframe
                                                />
                                            ),
                                        )}
                                    </PrintGrid>
                                )}
                            </PrintSection>
                            <PrintSection
                                heading={strings.earlyActionActivitiesHeading}
                                headingLevel={4}
                            >
                                {approach.early_action_activities.length > 0 && (
                                    <PrintGrid
                                        columns={[2, 1]}
                                        spacing="2xs"
                                        withSpacingOpticalCorrection
                                    >
                                        {approach.early_action_activities.map(
                                            (activity, index) => (
                                                <PrintableActivityOutput
                                                    key={activity.id}
                                                    activity={activity}
                                                    prevActivity={prevEarlyActionActivitiesMap
                                                        ?.[activity.previous_id!]}
                                                    index={index}
                                                    withDiffView={withDiff}
                                                    withActivation
                                                />
                                            ),
                                        )}
                                    </PrintGrid>
                                )}
                            </PrintSection>
                        </PrintSection>
                    );
                })}
            </PrintSection>
            <PrintSection heading={strings.activationProcessHeading}>
                <PrintSection heading={strings.actionProcessLabel}>
                    <PrintTextDiff
                        value={early_action_implementation_process}
                        prevValue={prev_early_action_implementation_process}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintableFileOutput files={early_action_implementation_files} />
                </PrintSection>
                <PrintSection heading={strings.triggerActivationLabel}>
                    <PrintTextDiff
                        value={trigger_activation_system}
                        prevValue={prev_trigger_activation_system}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintableFileOutput files={trigger_activation_system_files} />
                </PrintSection>
                <PrintSection>
                    <PrintGrid
                        columns={2}
                        spacing="2xs"
                        gap="md"
                        withSpacingOpticalCorrection
                    >
                        <PrintDataDisplay
                            label={strings.peopleTargetLabel}
                            value={total_people_targeted}
                            valueType="number"
                            withDiffView={withDiff}
                            prevValue={prev_total_people_targeted}
                            layout="block"
                            variant="strong-label"
                        />
                    </PrintGrid>
                </PrintSection>
                <PrintSection heading={strings.selectionTargetLabel}>
                    <PrintTextDiff
                        value={selection_of_target_population}
                        prevValue={prev_selection_of_target_population}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.stopMechanismLabel}>
                    <PrintTextDiff
                        value={stop_mechanism}
                        prevValue={prev_stop_mechanism}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.sourceInformationLabel}>
                    <SourceInformationOutput
                        sources={activation_process_source_of_information}
                        prevSources={prev_activation_process_source_of_information}
                        withDiffView={withDiff}
                    />
                </PrintSection>
            </PrintSection>
            <PrintSection heading={strings.mealHeading}>
                <PrintSection heading={strings.mealLabel}>
                    <PrintTextDiff
                        value={meal}
                        prevValue={prev_meal}
                        withDiffView={withDiff}
                    />
                </PrintSection>
            </PrintSection>
            <PrintSection heading={strings.nationalSocietyHeading}>
                <PrintSection heading={strings.operationalThematicLabel}>
                    <PrintTextDiff
                        value={operational_administrative_capacity}
                        prevValue={prev_operational_administrative_capacity}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.strategiesPlanLabel}>
                    <PrintTextDiff
                        value={strategies_and_plans}
                        prevValue={prev_strategies_and_plans}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.financialCapacityLabel}>
                    <PrintTextDiff
                        value={advance_financial_capacity}
                        prevValue={prev_advance_financial_capacity}
                        withDiffView={withDiff}
                    />
                </PrintSection>
            </PrintSection>
            <PrintSection heading={strings.financeLogisticsHeading}>
                <PrintSection>
                    <PrintGrid
                        columns={4}
                        spacing="2xs"
                        gap="4xs"
                        withSpacingOpticalCorrection
                    >
                        <PrintDataDisplay
                            label={strings.totalBudgetLabel}
                            value={total_budget}
                            valueType="number"
                            withDiffView={withDiff}
                            prevValue={prev_total_budget}
                            layout="block"
                            variant="strong-label"
                        />
                        <PrintDataDisplay
                            label={strings.totalReadinessLabel}
                            value={readiness_budget}
                            valueType="number"
                            withDiffView={withDiff}
                            prevValue={prev_readiness_budget}
                            layout="block"
                            variant="strong-label"
                        />
                        <PrintDataDisplay
                            label={strings.totalPrepositioningLabel}
                            value={pre_positioning_budget}
                            valueType="number"
                            withDiffView={withDiff}
                            prevValue={prev_pre_positioning_budget}
                            layout="block"
                            variant="strong-label"
                        />
                        <PrintDataDisplay
                            label={strings.totalEarlyActionsLabel}
                            value={early_action_budget}
                            valueType="number"
                            withDiffView={withDiff}
                            prevValue={prev_early_action_budget}
                            layout="block"
                            variant="strong-label"
                        />
                    </PrintGrid>
                </PrintSection>
                <PrintSection heading={strings.budgetDescriptionLabel}>
                    <PrintTextDiff
                        value={budget_description}
                        prevValue={prev_budget_description}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection>
                    <PrintLink href={budget_file_details?.file}>
                        {strings.downloadBudgetLabel}
                    </PrintLink>
                </PrintSection>
                <PrintSection heading={strings.readinessBudgetDescriptionLabel}>
                    <PrintTextDiff
                        value={readiness_cost_description}
                        prevValue={prev_readiness_cost_description}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.prepositioningBudgetDescriptionLabel}>
                    <PrintTextDiff
                        value={prepositioning_cost_description}
                        prevValue={prev_prepositioning_cost_description}
                        withDiffView={withDiff}
                    />
                </PrintSection>
                <PrintSection heading={strings.earlyActionsBudgetDescriptionLabel}>
                    <PrintTextDiff
                        value={early_action_cost_description}
                        prevValue={prev_early_action_cost_description}
                        withDiffView={withDiff}
                    />
                </PrintSection>
            </PrintSection>
            <PrintSection heading={strings.eapEndorsementLabel}>
                <PrintTextDiff
                    value={eap_endorsement}
                    prevValue={prev_eap_endorsement}
                    withDiffView={withDiff}
                />
            </PrintSection>
        </PrintPage>
    );
}

Component.displayName = 'EapFullExport';
