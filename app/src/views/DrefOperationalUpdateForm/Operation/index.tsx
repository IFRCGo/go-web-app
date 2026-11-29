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
import { IFRC_INDICATOR_BANK_URL } from '#utils/domain/dref';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import {
    calculateTotalTargetedPopulation,
    TYPE_ASSESSMENT,
    TYPE_IMMINENT,
} from '../common';
import { type PartialOpsUpdate } from '../schema';
import InterventionInput from './InterventionInput';
import RiskSecurityInput from './RiskSecurityInput';

import i18n from './i18n.json';

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type PlannedInterventionOption = NonNullable<GlobalEnumsResponse['dref_planned_intervention_title']>[number];

type Value = PartialOpsUpdate;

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
    peopleTargetedWarning: string | undefined;
    budgetWarning: string | undefined;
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
        peopleTargetedWarning,
        budgetWarning,
    } = props;

    const error = getErrorObject(formError);

    const {
        response: globalFilesResponse,
    } = useRequest({
        url: '/api/v2/dref/global-files/',
    });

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

    const handleInterventionAddButtonClick = (
        title: PlannedInterventionOption['key'] | undefined,
    ) => {
        interventions.add({ title });
        setSelectedIntervention(undefined);
    };

    const handleAdditionalAllocationChange = (
        additionalAllocation: number | undefined,
        name: 'additional_allocation',
    ) => {
        setFieldValue(additionalAllocation, name);
        setFieldValue(
            sumSafe([
                value.dref_allocated_so_far,
                additionalAllocation,
            ]),
            'total_dref_allocation',
        );
    };

    const onPopulationChange = (
        val: number | undefined,
        name: 'men' | 'women' | 'girls' | 'boys',
    ) => {
        setValue(
            (oldValue: Value | undefined) => {
                const newValue = {
                    ...oldValue,
                    [name]: val,
                };
                return {
                    ...newValue,
                    total_targeted_population: calculateTotalTargetedPopulation(newValue),
                };
            },
        );
    };

    const isImminent = value?.type_of_dref === TYPE_IMMINENT;
    const isAssessment = value?.type_of_dref === TYPE_ASSESSMENT;

    const totalTargetedPopulationMismatch = isDefined(value?.total_targeted_population)
        && sumSafe([
            value?.women,
            value?.men,
            value?.girls,
            value?.boys,
        ]) !== value?.total_targeted_population;

    // FIXME: we might need to use this in DREF form as well
    const totalDrefAllocationMismatch = isDefined(value?.total_dref_allocation)
        && sumSafe(
            value?.planned_interventions?.map((item) => item.budget),
        ) !== value?.total_dref_allocation;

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

    return (
        <TabPage>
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
            </FormSection>
            <FormSection
                heading={strings.drefFormAssistedPopulation}
                description={!isAssessment && totalTargetedPopulationMismatch && (
                    <Description status="warning">
                        {strings.drefOperationalUpdateFormTotalTargetedPopulation}
                    </Description>
                )}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup
                    heading={strings.drefFormTargetedPopulation}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    {!isAssessment && (
                        <>
                            <NumberInput
                                name="women"
                                label={strings.drefFormWomen}
                                value={value.women}
                                onChange={onPopulationChange}
                                error={getErrorString(error?.women)}
                            />
                            <NumberInput
                                name="men"
                                label={strings.drefFormMen}
                                value={value.men}
                                onChange={onPopulationChange}
                                error={getErrorString(error?.men)}
                            />
                            <NumberInput
                                name="girls"
                                label={strings.drefFormGirls}
                                value={value.girls}
                                onChange={onPopulationChange}
                                error={getErrorString(error?.girls)}
                            />
                            <NumberInput
                                name="boys"
                                label={strings.drefFormBoys}
                                value={value.boys}
                                onChange={onPopulationChange}
                                error={getErrorString(error?.boys)}
                            />
                        </>
                    )}
                    <ListView layout="block" spacing="xs">
                        <NumberInput
                            name="total_targeted_population"
                            label={strings.drefFormTotal}
                            value={value.total_targeted_population}
                            onChange={setFieldValue}
                            error={getErrorString(error?.total_targeted_population)}
                        />
                        {isDefined(peopleTargetedWarning) && (
                            <Description status="warning">
                                {peopleTargetedWarning}
                            </Description>
                        )}
                    </ListView>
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
                                <p>
                                    {strings.drefFormRiskSecurityPotentialRiskAssessmentDescription}
                                </p>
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
                                        <li>{strings.drefFormRiskSecurityRiskSelectedPoint1}</li>
                                        <li>{strings.drefFormRiskSecurityRiskSelectedPoint2}</li>
                                        <li>{strings.drefFormRiskSecurityRiskSelectedPoint3}</li>
                                        <li>{strings.drefFormRiskSecurityRiskSelectedPoint4}</li>
                                        <li>{strings.drefFormRiskSecurityRiskSelectedPoint5}</li>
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
                            <p>{strings.drefFormRiskSecurityHasChildRiskCompletedDescription}</p>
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
            <FormSection
                heading={strings.drefFormPlannedIntervention}
                description={totalDrefAllocationMismatch && (
                    <Description status="warning">
                        {strings.drefOperationalUpdateFormTotalDrefAllocation}
                    </Description>
                )}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup
                    heading={strings.drefOperationalUpdateAllocationSoFar}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="dref_allocated_so_far"
                        ariaLabel={strings.drefOperationalUpdateAllocationSoFar}
                        value={value.dref_allocated_so_far}
                        onChange={setFieldValue}
                        error={getErrorString(error?.dref_allocated_so_far)}
                        readOnly
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefOperationalUpdateAdditionalAllocationRequested}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <ListView layout="block" spacing="xs">
                        <NumberInput
                            name="additional_allocation"
                            ariaLabel={strings.drefOperationalUpdateAdditionalAllocationRequested}
                            value={value.additional_allocation}
                            onChange={handleAdditionalAllocationChange}
                            error={getErrorString(error?.additional_allocation)}
                        />
                        {isDefined(budgetWarning) && (
                            <Description status="warning">
                                {budgetWarning}
                            </Description>
                        )}
                    </ListView>
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefOperationalUpdateTotalAllocation}
                    description={(
                        <>
                            {strings.drefOperationalUpdateRequestAmountDescription}
                            <ul>
                                <li>
                                    {resolveToComponent(
                                        strings.drefOperationalUpdateRequestAmountDescriptionPoint1,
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
                                <li>
                                    {strings.drefOperationalUpdateRequestAmountDescriptionPoint2}
                                </li>
                                <li>
                                    {strings.drefOperationalUpdateRequestAmountDescriptionPoint3}
                                </li>
                                <li>
                                    {strings.drefOperationalUpdateRequestAmountDescriptionPoint4}
                                </li>
                                <li>
                                    {strings.drefOperationalUpdateRequestAmountDescriptionPoint5}
                                </li>
                            </ul>
                        </>
                    )}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="total_dref_allocation"
                        ariaLabel={strings.drefOperationalUpdateTotalAllocation}
                        value={value.total_dref_allocation}
                        onChange={setFieldValue}
                        error={getErrorString(error?.total_dref_allocation)}
                        readOnly
                    />
                </FieldGroup>
                <FieldGroup>
                    <GoSingleFileInput
                        name="budget_file"
                        accept=".pdf"
                        url="/api/v2/dref-files/"
                        value={value?.budget_file}
                        onChange={setFieldValue}
                        error={getErrorString(error?.budget_file)}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                        description={(
                            <Link
                                href={globalFilesResponse?.budget_template_url}
                                variant="underline"
                                external
                            >
                                {strings.drefFormDownloadBudgetTemplate}
                            </Link>
                        )}
                        clearable
                        useCurrentLanguageForMutation
                    >
                        {strings.drefFormBudgetTemplateUploadButtonLabel}
                    </GoSingleFileInput>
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
            <FormSection
                heading={strings.drefFormSupportServices}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup
                    heading={strings.drefFormHumanResourceTitle}
                    description={(
                        <>
                            {strings.drefFormHumanResourceDescription}
                            <ul>
                                <li>{strings.drefFormHumanResourceDescriptionPoint1}</li>
                                <li>{strings.drefFormHumanResourceDescriptionPoint2}</li>
                                <li>{strings.drefFormHumanResourceDescriptionPoint3}</li>
                            </ul>
                        </>
                    )}
                >
                    <TextArea
                        name="human_resource"
                        label={strings.drefFormOperationDescription}
                        value={value.human_resource}
                        onChange={setFieldValue}
                        error={getErrorString(error?.human_resource)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefFormIsVolunteerTeamDiverseTitle}
                    description={strings.drefFormIsVolunteerTeamDiverseDescription}
                >
                    <TextArea
                        name="is_volunteer_team_diverse"
                        label={strings.drefFormIsVolunteerTeamDiverseLabel}
                        value={value.is_volunteer_team_diverse}
                        onChange={setFieldValue}
                        error={getErrorString(error?.is_volunteer_team_diverse)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefFormSurgePersonnelDeployed}
                    description={value?.is_surge_personnel_deployed && (
                        <ul>
                            <li>{strings.drefFormSurgePersonnelDeployedDescriptionPoint1}</li>
                            <li>{strings.drefFormSurgePersonnelDeployedDescriptionPoint2}</li>
                            <li>{strings.drefFormSurgePersonnelDeployedDescriptionPoint3}</li>
                            <li>{strings.drefFormSurgePersonnelDeployedDescriptionPoint4}</li>
                        </ul>
                    )}
                >
                    <BooleanInput
                        name="is_surge_personnel_deployed"
                        ariaLabel={strings.drefFormSurgePersonnelDeployed}
                        value={value.is_surge_personnel_deployed}
                        onChange={setFieldValue}
                        error={getErrorString(error?.is_surge_personnel_deployed)}
                    />
                    {value?.is_surge_personnel_deployed && (
                        <TextArea
                            name="surge_personnel_deployed"
                            label={strings.drefFormOperationDescription}
                            value={value.surge_personnel_deployed}
                            onChange={setFieldValue}
                            error={getErrorString(error?.surge_personnel_deployed)}
                        />
                    )}
                </FieldGroup>
                {!isAssessment && (
                    <>
                        <FieldGroup
                            heading={strings.drefFormLogisticCapacityOfNs}
                            description={(
                                <>
                                    {strings.drefFormLogisticCapacityOfNsDescription}
                                    <ul>
                                        <li>
                                            {strings.drefFormLogisticCapacityOfNsDescriptionPoint1}
                                        </li>
                                        <li>
                                            {strings.drefFormLogisticCapacityOfNsDescriptionPoint2}
                                        </li>
                                        <li>
                                            {strings.drefFormLogisticCapacityOfNsDescriptionPoint3}
                                        </li>
                                        <li>
                                            {strings.drefFormLogisticCapacityOfNsDescriptionPoint4}
                                        </li>
                                        <li>
                                            {strings.drefFormLogisticCapacityOfNsDescriptionPoint5}
                                        </li>
                                    </ul>
                                </>
                            )}
                        >
                            <TextArea
                                name="logistic_capacity_of_ns"
                                label={strings.drefFormOperationDescription}
                                value={value.logistic_capacity_of_ns}
                                onChange={setFieldValue}
                                error={getErrorString(error?.logistic_capacity_of_ns)}
                            />
                        </FieldGroup>
                        <FieldGroup
                            heading={strings.drefFormPmer}
                            description={(
                                <>
                                    {strings.drefFormPmerDescription}
                                    <ul>
                                        <li>{strings.drefFormPmerDescriptionPoint1}</li>
                                        <li>{strings.drefFormPmerDescriptionPoint2}</li>
                                        <li>{strings.drefFormPmerDescriptionPoint3}</li>
                                        <li>{strings.drefFormPmerDescriptionPoint4}</li>
                                    </ul>
                                </>
                            )}
                        >
                            <TextArea
                                name="pmer"
                                label={strings.drefFormOperationDescription}
                                value={value.pmer}
                                onChange={setFieldValue}
                                error={getErrorString(error?.pmer)}
                            />
                        </FieldGroup>
                        <FieldGroup
                            heading={strings.drefFormCommunication}
                            description={(
                                <>
                                    {strings.drefFormCommunicationDescription}
                                    <ul>
                                        <li>{strings.drefFormCommunicationDescriptionPoint1}</li>
                                        <li>{strings.drefFormCommunicationDescriptionPoint2}</li>
                                        <li>{strings.drefFormCommunicationDescriptionPoint3}</li>
                                        <li>{strings.drefFormCommunicationDescriptionPoint4}</li>
                                    </ul>
                                </>
                            )}
                        >
                            <TextArea
                                name="communication"
                                label={strings.drefFormOperationDescription}
                                value={value.communication}
                                onChange={setFieldValue}
                                error={getErrorString(error?.communication)}
                            />
                        </FieldGroup>
                    </>
                )}
            </FormSection>
        </TabPage>
    );
}

export default Operation;
