import { useState } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BooleanInput,
    Button,
    Description,
    FieldGroup,
    FormSection,
    InlineView,
    ListView,
    NumberInput,
    RepeatableList,
    SelectInput,
    TextArea,
    useRepeatableList,
} from '@ifrc-go/ui/next';
import {
    resolveToComponent,
    stringValueSelector,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
    type SetBaseValueArg,
} from '@togglecorp/toggle-form';

import GoSingleFileInput from '#components/next/domain/GoSingleFileInput';
import Link from '#components/next/Link';
import TabPage from '#components/TabPage';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import {
    DREF_ERF_URL,
    IFRC_INDICATOR_BANK_URL,
} from '#utils/domain/dref';
import { type GoApiResponse } from '#utils/restRequest';

import {
    calculateProposedActionsCost,
    calculateTotalAssistedPopulation,
    TYPE_ASSESSMENT,
    TYPE_IMMINENT,
} from '../common';
import { type PartialFinalReport } from '../schema';
import InterventionInput from './InterventionInput';
import ProposedActionsInput from './ProposedActionsInput';
import RiskSecurityInput from './RiskSecurityInput';

import i18n from './i18n.json';

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type PlannedInterventionOption = NonNullable<GlobalEnumsResponse['dref_planned_intervention_title']>[number];

type Value = PartialFinalReport;
type ProposedActionsFormFields = NonNullable<PartialFinalReport['proposed_action']>[number];

function plannedInterventionKeySelector(option: PlannedInterventionOption) {
    return option.key;
}

interface Props {
    value: Value;
    setFieldValue: (...entries: EntriesAsList<Value>) => void;
    setValue: (value: SetBaseValueArg<Value>, partialUpdate?: boolean) => void;
    error: Error<Value> | undefined;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    readOnly: boolean;
    disabled?: boolean;
}

function Operation(props: Props) {
    const strings = useTranslation(i18n);
    const {
        dref_planned_intervention_title: plannedInterventionOptions,
    } = useGlobalEnums();

    const {
        value,
        setFieldValue,
        setValue,
        error: formError,
        fileIdToUrlMap,
        setFileIdToUrlMap,
        readOnly,
        disabled,
    } = props;

    const error = getErrorObject(formError);

    const [
        selectedIntervention,
        setSelectedIntervention,
    ] = useState<PlannedInterventionOption['key'] | undefined>();

    const interventions = useRepeatableList(
        'planned_interventions',
        value.planned_interventions,
        setFieldValue,
    );
    const interventionsError = getErrorObject(error?.planned_interventions);

    const riskSecurity = useRepeatableList('risk_security', value.risk_security, setFieldValue);
    const riskSecurityError = getErrorObject(error?.risk_security);

    const proposedActionsError = getErrorObject(error?.proposed_action);

    const handleInterventionAddButtonClick = (
        title: PlannedInterventionOption['key'] | undefined,
    ) => {
        interventions.add({ title });
        setSelectedIntervention(undefined);
    };

    const onPopulationChange = (
        val: number | undefined,
        name: 'assisted_num_of_women' | 'assisted_num_of_men' | 'assisted_num_of_girls_under_18' | 'assisted_num_of_boys_under_18',
    ) => {
        setValue(
            (oldValue: PartialFinalReport | undefined) => {
                const newValue = {
                    ...oldValue,
                    [name]: val,
                };
                return {
                    ...newValue,
                    num_assisted: calculateTotalAssistedPopulation(newValue),
                };
            },
        );
    };

    // NOTE: the proposed actions also set the expenditures derived from them
    const handleProposedActionChange = (
        clientId: string,
        proposedAction: ProposedActionsFormFields,
    ) => {
        setValue((oldValue) => {
            const newValue = {
                ...oldValue,
                proposed_action: oldValue.proposed_action?.map(
                    (action) => (action.client_id === clientId ? proposedAction : action),
                ),
            };
            return {
                ...newValue,
                ...calculateProposedActionsCost(newValue),
            };
        }, true);
    };

    const isImminent = value?.type_of_dref === TYPE_IMMINENT;
    const isAssessment = value?.type_of_dref === TYPE_ASSESSMENT;

    const assistedPopulationMismatch = isDefined(value?.num_assisted)
        && sumSafe([
            value?.assisted_num_of_women,
            value?.assisted_num_of_men,
            value?.assisted_num_of_girls_under_18,
            value?.assisted_num_of_boys_under_18,
        ]) !== value?.num_assisted;

    const hasSurgeDeploymentCost = isDefined(value.surge_deployment_cost)
        && value.surge_deployment_cost !== 0;

    const filteredInterventionOptions = plannedInterventionOptions?.filter(
        (option) => !value.planned_interventions?.some(
            (intervention) => intervention.title === option.key,
        ),
    );

    const interventionTitleMap = listToMap(
        plannedInterventionOptions,
        (plannedIntervention) => plannedIntervention.key,
        (plannedIntervention) => plannedIntervention.value,
    );

    const financialReportVariancesLabel = isImminent
        ? strings.finalReportFinancialReportVariancesImminent
        : strings.finalReportFinancialReportVariances;

    return (
        <TabPage>
            {!isImminent && (
                <FormSection
                    heading={strings.drefFormObjectiveAndStrategy}
                    disabled={disabled}
                    readOnly={readOnly}
                >
                    <FieldGroup
                        heading={strings.drefFormObjectiveOperation}
                        description={strings.drefFormObjectiveOperationDescription}
                    >
                        <TextArea
                            name="operation_objective"
                            ariaLabel={strings.drefFormObjectiveOperation}
                            hint={strings.drefFormObjectiveOperationPlaceholder}
                            value={value.operation_objective}
                            onChange={setFieldValue}
                            error={getErrorString(error?.operation_objective)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.drefFormResponseRationale}
                        description={(
                            <>
                                {strings.drefFormResponseRationaleDescription}
                                <ul>
                                    <li>{strings.drefFormResponseRationaleDescriptionPoint1}</li>
                                    <li>{strings.drefFormResponseRationaleDescriptionPoint2}</li>
                                    <li>{strings.drefFormResponseRationaleDescriptionPoint3}</li>
                                    <li>{strings.drefFormResponseRationaleDescriptionPoint4}</li>
                                    {isAssessment && (
                                        <li>{strings.drefFormResponseRationaleForAssessment}</li>
                                    )}
                                </ul>
                            </>
                        )}
                    >
                        <TextArea
                            name="response_strategy"
                            ariaLabel={strings.drefFormResponseRationale}
                            hint={strings.drefFormResponseRationalePlaceholder}
                            value={value.response_strategy}
                            onChange={setFieldValue}
                            error={getErrorString(error?.response_strategy)}
                        />
                    </FieldGroup>
                </FormSection>
            )}
            {!isImminent && (
                <FormSection
                    heading={strings.drefFormTargetingStrategy}
                    disabled={disabled}
                    readOnly={readOnly}
                >
                    <FieldGroup
                        heading={strings.drefFormPeopleAssistedThroughOperation}
                        description={strings.drefFormPeopleAssistedThroughOperationDescription}
                    >
                        <TextArea
                            name="people_assisted"
                            label={strings.drefFormOperationDescription}
                            value={value.people_assisted}
                            onChange={setFieldValue}
                            error={getErrorString(error?.people_assisted)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.drefFormSelectionCriteria}
                        description={strings.drefFormSelectionCriteriaDescription}
                    >
                        <TextArea
                            name="selection_criteria"
                            label={strings.drefFormOperationDescription}
                            value={value.selection_criteria}
                            onChange={setFieldValue}
                            error={getErrorString(error?.selection_criteria)}
                        />
                    </FieldGroup>
                    <FieldGroup heading={strings.finalReportChangeToOperationStrategy}>
                        <BooleanInput
                            name="change_in_operational_strategy"
                            ariaLabel={strings.finalReportChangeToOperationStrategy}
                            value={value.change_in_operational_strategy}
                            onChange={setFieldValue}
                            error={getErrorString(error?.change_in_operational_strategy)}
                        />
                    </FieldGroup>
                    {value.change_in_operational_strategy && (
                        <FieldGroup heading={strings.finalReportChangeToOperationStrategyExplain}>
                            <TextArea
                                name="change_in_operational_strategy_text"
                                label={strings.drefFormDescription}
                                value={value.change_in_operational_strategy_text}
                                onChange={setFieldValue}
                                error={getErrorString(error?.change_in_operational_strategy_text)}
                            />
                        </FieldGroup>
                    )}
                </FormSection>
            )}
            <FormSection
                heading={isImminent
                    ? strings.drefFormPopulationAssisted
                    : strings.drefFormAssistedPopulation}
                // NOTE: This condition was not present
                description={!isAssessment && assistedPopulationMismatch && (
                    <Description status="warning">
                        {strings.drefFinalReportTotalTargeted}
                    </Description>
                )}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup
                    heading={strings.drefFormTargetedPopulation}
                    description={(
                        <Link
                            href={DREF_ERF_URL}
                            variant="underline"
                            external
                        >
                            {strings.drefFormOperationClickEmergencyResponseFramework}
                        </Link>
                    )}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    {/* NOTE: This condition was not present */}
                    {!isAssessment && (
                        <>
                            <NumberInput
                                name="assisted_num_of_women"
                                label={strings.drefFormWomen}
                                value={value.assisted_num_of_women}
                                onChange={onPopulationChange}
                                error={getErrorString(error?.assisted_num_of_women)}
                            />
                            <NumberInput
                                name="assisted_num_of_men"
                                label={strings.drefFormMen}
                                value={value.assisted_num_of_men}
                                onChange={onPopulationChange}
                                error={getErrorString(error?.assisted_num_of_men)}
                            />
                            <NumberInput
                                name="assisted_num_of_girls_under_18"
                                label={strings.drefFormGirls}
                                value={value.assisted_num_of_girls_under_18}
                                onChange={onPopulationChange}
                                error={getErrorString(error?.assisted_num_of_girls_under_18)}
                            />
                            <NumberInput
                                name="assisted_num_of_boys_under_18"
                                label={strings.drefFormBoys}
                                value={value.assisted_num_of_boys_under_18}
                                onChange={onPopulationChange}
                                error={getErrorString(error?.assisted_num_of_boys_under_18)}
                            />
                        </>
                    )}
                    <NumberInput
                        name="num_assisted"
                        label={strings.drefFormPeopleAssisted}
                        hint={strings.drefFormPeopleAssistedDescription}
                        value={value?.num_assisted}
                        onChange={setFieldValue}
                        error={getErrorString(error?.num_assisted)}
                    />
                    <NumberInput
                        name="total_targeted_population"
                        label={strings.drefFormTotal}
                        value={value.total_targeted_population}
                        onChange={setFieldValue}
                        error={getErrorString(error?.total_targeted_population)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefFormEstimateResponse}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="disability_people_per"
                        label={strings.drefFormEstimatePeopleDisability}
                        value={value.disability_people_per}
                        onChange={setFieldValue}
                        error={getErrorString(error?.disability_people_per)}
                    />
                    <NumberInput
                        name="displaced_people"
                        label={strings.drefFormEstimatedDisplacedPeople}
                        value={value.displaced_people}
                        onChange={setFieldValue}
                        error={getErrorString(error?.displaced_people)}
                    />
                    {isImminent && (
                        <NumberInput
                            name="people_targeted_with_early_actions"
                            label={strings.drefFormPeopleTargetedWithEarlyActions}
                            value={value.people_targeted_with_early_actions}
                            onChange={setFieldValue}
                            error={getErrorString(error?.people_targeted_with_early_actions)}
                        />
                    )}
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefFormEstimatedPercentage}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="people_per_urban"
                        label={strings.drefFormEstimatedUrban}
                        value={value.people_per_urban}
                        onChange={setFieldValue}
                        error={getErrorString(error?.people_per_urban)}
                    />
                    <NumberInput
                        name="people_per_local"
                        label={strings.drefFormEstimatedLocal}
                        value={value.people_per_local}
                        onChange={setFieldValue}
                        error={getErrorString(error?.people_per_local)}
                    />
                </FieldGroup>
            </FormSection>
            {!isImminent && (
                <FormSection
                    heading={strings.drefFormRiskSecurity}
                    disabled={disabled}
                    readOnly={readOnly}
                >
                    <FieldGroup heading={strings.drefFormRiskDoesNSHaveAntiFraudPolicy}>
                        <BooleanInput
                            name="has_anti_fraud_corruption_policy"
                            ariaLabel={strings.drefFormRiskDoesNSHaveAntiFraudPolicy}
                            value={value.has_anti_fraud_corruption_policy}
                            onChange={setFieldValue}
                            error={getErrorString(error?.has_anti_fraud_corruption_policy)}
                        />
                    </FieldGroup>
                    <FieldGroup heading={strings.drefFormRiskDoesNSHaveSexualAbusePolicy}>
                        <BooleanInput
                            name="has_sexual_abuse_policy"
                            ariaLabel={strings.drefFormRiskDoesNSHaveSexualAbusePolicy}
                            value={value.has_sexual_abuse_policy}
                            onChange={setFieldValue}
                            error={getErrorString(error?.has_sexual_abuse_policy)}
                        />
                    </FieldGroup>
                    <FieldGroup heading={strings.drefFormRiskDoesNSHaveChildProtectionPolicy}>
                        <BooleanInput
                            name="has_child_protection_policy"
                            ariaLabel={strings.drefFormRiskDoesNSHaveChildProtectionPolicy}
                            value={value.has_child_protection_policy}
                            onChange={setFieldValue}
                            error={getErrorString(error?.has_child_protection_policy)}
                        />
                    </FieldGroup>
                    <FieldGroup heading={strings.drefFormRiskDoesNSHaveWhistleblowerPolicy}>
                        <BooleanInput
                            name="has_whistleblower_protection_policy"
                            ariaLabel={strings.drefFormRiskDoesNSHaveWhistleblowerPolicy}
                            value={value.has_whistleblower_protection_policy}
                            onChange={setFieldValue}
                            error={getErrorString(error?.has_whistleblower_protection_policy)}
                        />
                    </FieldGroup>
                    <FieldGroup heading={strings.drefFormRiskDoesNSHaveAntiSexualHarassmentPolicy}>
                        <BooleanInput
                            name="has_anti_sexual_harassment_policy"
                            ariaLabel={strings.drefFormRiskDoesNSHaveAntiSexualHarassmentPolicy}
                            value={value.has_anti_sexual_harassment_policy}
                            onChange={setFieldValue}
                            error={getErrorString(error?.has_anti_sexual_harassment_policy)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.drefFormRiskSecurityPotentialRisk}
                        description={(
                            <>
                                {isAssessment && (
                                    <p>{strings.drefFormRiskSecurityPotentialRiskAssessment}</p>
                                )}
                                <p>{strings.drefFormRiskSecurityPotentialRiskDescription}</p>
                                <Link
                                    href="https://github.com/user-attachments/files/18903662/Annex.III.Risk.Categories.1.pdf"
                                    variant="underline"
                                    external
                                >
                                    {strings.drefFormRiskSecurityRiskCategoriesLinkLabel}
                                </Link>
                                {(value.risk_security?.length ?? 0) > 0 && (
                                    <>
                                        <p>{strings.drefFormRiskSecurityRiskSelectedDescription}</p>
                                        <ul>
                                            <li>
                                                {strings.drefFormRiskSecurityRiskSelectedPoint1}
                                            </li>
                                            <li>
                                                {strings.drefFormRiskSecurityRiskSelectedPoint2}
                                            </li>
                                            <li>
                                                {strings.drefFormRiskSecurityRiskSelectedPoint3}
                                            </li>
                                            <li>
                                                {strings.drefFormRiskSecurityRiskSelectedPoint4}
                                            </li>
                                            <li>
                                                {strings.drefFormRiskSecurityRiskSelectedPoint5}
                                            </li>
                                        </ul>
                                    </>
                                )}
                            </>
                        )}
                    >
                        <RepeatableList
                            addLabel={strings.drefFormRiskSecurityAddButton}
                            onAdd={riskSecurity.add}
                            error={getErrorString(error?.risk_security)}
                        >
                            {value.risk_security?.map((risk) => (
                                <RiskSecurityInput
                                    key={risk.client_id}
                                    value={risk}
                                    onChange={riskSecurity.update}
                                    onRemove={riskSecurity.remove}
                                    error={getErrorObject(riskSecurityError?.[risk.client_id])}
                                />
                            ))}
                        </RepeatableList>
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.drefFormRiskSecuritySafetyConcern}
                        description={(
                            <>
                                {strings.drefFormRiskSecuritySafetyConcernDescription}
                                <ul>
                                    <li>
                                        {strings.drefFormRiskSecuritySafetyConcernDescriptionPoint1}
                                    </li>
                                    <li>
                                        {strings.drefFormRiskSecuritySafetyConcernDescriptionPoint2}
                                    </li>
                                    <li>
                                        {strings.drefFormRiskSecuritySafetyConcernDescriptionPoint3}
                                    </li>
                                </ul>
                            </>
                        )}
                    >
                        <TextArea
                            name="risk_security_concern"
                            ariaLabel={strings.drefFormRiskSecuritySafetyConcern}
                            value={value.risk_security_concern}
                            onChange={setFieldValue}
                            error={getErrorString(error?.risk_security_concern)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.drefFormRiskSecurityHasChildRiskCompleted}
                        description={(
                            <>
                                <p>
                                    {strings.drefFormRiskSecurityHasChildRiskCompletedDescription}
                                </p>
                                <ListView layout="block" spacing="xs">
                                    <Link
                                        href="https://www.ifrc.org/document/child-safeguarding-policy"
                                        variant="underline"
                                        external
                                    >
                                        {strings.drefChildSafeguardingPolicyDescription}
                                    </Link>
                                    <Link
                                        href="https://pgi.ifrc.org/resources/qa-child-safeguarding-risk-analysis-ifrc-programmes"
                                        variant="underline"
                                        external
                                    >
                                        {strings.drefChildSafeguardingRiskAnalysisDescription}
                                    </Link>
                                </ListView>
                            </>
                        )}
                    >
                        <BooleanInput
                            name="has_child_safeguarding_risk_analysis_assessment"
                            ariaLabel={strings.drefFormRiskSecurityHasChildRiskCompleted}
                            value={value.has_child_safeguarding_risk_analysis_assessment}
                            onChange={setFieldValue}
                            error={getErrorString(
                                error?.has_child_safeguarding_risk_analysis_assessment,
                            )}
                        />
                    </FieldGroup>
                </FormSection>
            )}
            {isImminent && (
                <FormSection
                    heading={strings.drefFormProposedActions}
                    disabled={disabled}
                    readOnly={readOnly}
                >
                    {isDefined(getErrorString(error?.proposed_action)) && (
                        <Description status="negative">
                            {getErrorString(error?.proposed_action)}
                        </Description>
                    )}
                    {value.proposed_action?.map((action) => (
                        <ProposedActionsInput
                            key={action.client_id}
                            value={action}
                            onChange={handleProposedActionChange}
                            error={getErrorObject(proposedActionsError?.[action.client_id])}
                            disabled={disabled}
                            readOnly={readOnly}
                        />
                    ))}
                    <FieldGroup>
                        <Description status="warning">
                            {strings.drefFormProposedActionSelectBudgetNote}
                        </Description>
                        <ListView layout="grid" layoutOptions={{ numPreferredColumns: 2 }}>
                            <NumberInput
                                name="sub_total_cost"
                                label={strings.drefFormProposedActionSubTotal}
                                value={value.sub_total_cost}
                                onChange={setFieldValue}
                                error={getErrorString(error?.sub_total_cost)}
                                readOnly
                                required
                            />
                            <NumberInput
                                name="sub_total_expenditure_cost"
                                label={strings.drefFinalReportSubTotalExpenditure}
                                value={value.sub_total_expenditure_cost}
                                onChange={setFieldValue}
                                error={getErrorString(error?.sub_total_expenditure_cost)}
                                readOnly
                                required
                            />
                            {hasSurgeDeploymentCost && (
                                <>
                                    <NumberInput
                                        name="surge_deployment_cost"
                                        label={strings.drefFormProposedActionSurgeDeployment}
                                        value={value.surge_deployment_cost}
                                        onChange={setFieldValue}
                                        error={getErrorString(error?.surge_deployment_cost)}
                                        readOnly
                                        required
                                    />
                                    <NumberInput
                                        name="surge_deployment_expenditure_cost"
                                        label={strings.drefFinalReportSurgeDeploymentExpenditure}
                                        value={value.surge_deployment_expenditure_cost}
                                        onChange={setFieldValue}
                                        error={getErrorString(
                                            error?.surge_deployment_expenditure_cost,
                                        )}
                                        readOnly
                                        required
                                    />
                                </>
                            )}
                            <NumberInput
                                name="indirect_cost"
                                label={strings.drefFormProposedActionIndirectCost}
                                value={value.indirect_cost}
                                onChange={setFieldValue}
                                error={getErrorString(error?.indirect_cost)}
                                readOnly
                                required
                            />
                            <NumberInput
                                name="indirect_expenditure_cost"
                                label={strings.drefFinalReportIndirectCostExpenditure}
                                value={value.indirect_expenditure_cost}
                                onChange={setFieldValue}
                                error={getErrorString(error?.indirect_expenditure_cost)}
                                readOnly
                                required
                            />
                            <NumberInput
                                name="total_cost"
                                label={strings.drefFormProposedActionTotal}
                                value={value.total_cost}
                                onChange={setFieldValue}
                                error={getErrorString(error?.total_cost)}
                                readOnly
                                required
                            />
                            <NumberInput
                                name="total_expenditure_cost"
                                label={strings.drefFinalReportTotalExpenditure}
                                value={value.total_expenditure_cost}
                                onChange={setFieldValue}
                                error={getErrorString(error?.total_expenditure_cost)}
                                readOnly
                                required
                            />
                        </ListView>
                    </FieldGroup>
                </FormSection>
            )}
            {isImminent && (
                <FormSection
                    heading={strings.drefFormActionTaken}
                    disabled={disabled}
                    readOnly={readOnly}
                >
                    <FieldGroup
                        heading={strings.drefFinalReportMitigationEfforts}
                        description={strings.drefFinalReportMitigationEffortsDescription}
                    >
                        <TextArea
                            name="mitigation_efforts_and_achievements"
                            label={strings.drefFormOperationDescription}
                            value={value.mitigation_efforts_and_achievements}
                            onChange={setFieldValue}
                            error={getErrorString(error?.mitigation_efforts_and_achievements)}
                        />
                    </FieldGroup>
                    <FieldGroup heading={strings.drefFinalReportLessonsLearnt}>
                        <TextArea
                            name="lessons_learned_and_challenges"
                            label={strings.drefFormOperationDescription}
                            value={value.lessons_learned_and_challenges}
                            onChange={setFieldValue}
                            error={getErrorString(error?.lessons_learned_and_challenges)}
                        />
                    </FieldGroup>
                </FormSection>
            )}
            {!isImminent && (
                <FormSection
                    heading={strings.drefFormPlannedIntervention}
                    disabled={disabled}
                    readOnly={readOnly}
                >
                    <FieldGroup
                        heading={strings.finalReportTotalAllocation}
                        description={(
                            <>
                                {strings.drefFinalReportRequestAmountDescription}
                                <ul>
                                    <li>
                                        {resolveToComponent(
                                            strings.drefFinalReportRequestAmountDescriptionPoint1,
                                            {
                                                indicatorDatabankLink: (
                                                    <Link
                                                        href={IFRC_INDICATOR_BANK_URL}
                                                        variant="underline"
                                                        external
                                                    >
                                                        {strings.drefIndicatorDataLinkLabel}
                                                    </Link>
                                                ),
                                            },
                                        )}
                                    </li>
                                    <li>{strings.drefFinalReportRequestAmountDescriptionPoint2}</li>
                                    <li>{strings.drefFinalReportRequestAmountDescriptionPoint3}</li>
                                    <li>{strings.drefFinalReportRequestAmountDescriptionPoint4}</li>
                                    <li>{strings.drefFinalReportRequestAmountDescriptionPoint5}</li>
                                </ul>
                            </>
                        )}
                    >
                        <NumberInput
                            name="total_dref_allocation"
                            ariaLabel={strings.finalReportTotalAllocation}
                            value={value.total_dref_allocation}
                            onChange={setFieldValue}
                            error={getErrorString(error?.total_dref_allocation)}
                            readOnly
                        />
                    </FieldGroup>
                    {!readOnly && (
                        <FieldGroup
                            heading={strings.drefFormInterventionsLabel}
                            error={getErrorString(error?.planned_interventions)}
                        >
                            <InlineView
                                after={(
                                    <Button
                                        name={selectedIntervention}
                                        onClick={handleInterventionAddButtonClick}
                                        disabled={isNotDefined(selectedIntervention) || disabled}
                                    >
                                        {strings.drefFormResponseAddButton}
                                    </Button>
                                )}
                            >
                                <SelectInput
                                    name={undefined}
                                    ariaLabel={strings.drefFormInterventionsLabel}
                                    options={filteredInterventionOptions}
                                    keySelector={plannedInterventionKeySelector}
                                    labelSelector={stringValueSelector}
                                    value={selectedIntervention}
                                    onChange={setSelectedIntervention}
                                />
                            </InlineView>
                        </FieldGroup>
                    )}
                    {value?.planned_interventions?.map((intervention) => (
                        <InterventionInput
                            key={intervention.client_id}
                            value={intervention}
                            onChange={interventions.update}
                            onRemove={interventions.remove}
                            error={getErrorObject(interventionsError?.[intervention.client_id])}
                            titleMap={interventionTitleMap}
                        />
                    ))}
                </FormSection>
            )}
            <FormSection
                heading={strings.finalReportFinancialReport}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup>
                    <GoSingleFileInput
                        name="financial_report"
                        accept=".pdf"
                        url="/api/v2/dref-files/"
                        value={value.financial_report}
                        onChange={setFieldValue}
                        error={getErrorString(error?.financial_report)}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                        description={strings.drefFormUploadTargetingSupportingDescription}
                        clearable
                        useCurrentLanguageForMutation
                    >
                        {strings.finalReportFinancialReportAttachment}
                    </GoSingleFileInput>
                </FieldGroup>
                <FieldGroup
                    heading={financialReportVariancesLabel}
                    description={isImminent
                        && strings.finalReportFinancialReportVariancesImminentDescription}
                >
                    <TextArea
                        name="financial_report_description"
                        ariaLabel={financialReportVariancesLabel}
                        value={value.financial_report_description}
                        onChange={setFieldValue}
                        error={getErrorString(error?.financial_report_description)}
                    />
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default Operation;
