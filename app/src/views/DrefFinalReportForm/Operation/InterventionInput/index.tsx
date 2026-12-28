import {
    useCallback,
    useContext,
} from 'react';
import { DeleteBinTwoLineIcon } from '@ifrc-go/icons';
import { FormStateContext } from '@ifrc-go/ui/contexts';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Description,
    ExpandableSection,
    FieldGroup,
    ListView,
    NumberInput,
    TextArea,
    useRepeatableList,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type PartialFinalReport } from '../../schema';
import IndicatorInput from './IndicatorInput';

import i18n from './i18n.json';

type PlannedInterventionFormFields = NonNullable<PartialFinalReport['planned_interventions']>[number];

interface Props {
    value: PlannedInterventionFormFields;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<PlannedInterventionFormFields> | undefined;
    onChange: (clientId: string, value: PlannedInterventionFormFields) => void;
    onRemove: (clientId: string) => void;
    titleMap: Record<string, string> | undefined;
    /** Interventions of the approved DREF or operational update, which cannot be removed */
    sourcePlannedInterventionIds: number[] | undefined;
}

function InterventionInput(props: Props) {
    const {
        value,
        error: errorFromProps,
        onChange,
        onRemove,
        titleMap,
        sourcePlannedInterventionIds,
    } = props;

    const strings = useTranslation(i18n);
    const { disabled, readOnly } = useContext(FormStateContext);
    const error = getErrorObject(errorFromProps);
    const rowError = getErrorString(errorFromProps);

    const interventionLabel = (isDefined(value.title) && titleMap?.[value.title]) || '--';
    const isSourceIntervention = isDefined(value.id) && (
        isNotDefined(sourcePlannedInterventionIds)
        || sourcePlannedInterventionIds.includes(value.id)
    );

    const handleFieldChange = useCallback(
        <K extends keyof PlannedInterventionFormFields>(
            fieldValue: PlannedInterventionFormFields[K],
            fieldName: K,
        ) => {
            onChange(value.client_id, { ...value, [fieldName]: fieldValue });
        },
        [onChange, value],
    );

    // NOTE: the indicators come from the DREF; rows are only updated, never added or removed
    const indicators = useRepeatableList(
        'indicators' as const,
        value.indicators,
        handleFieldChange,
    );
    const indicatorsError = getErrorObject(error?.indicators);
    const hasIndicators = (value.indicators?.length ?? 0) > 0;

    return (
        <ExpandableSection
            heading={interventionLabel}
            initiallyExpanded
        >
            {isDefined(rowError) && (
                <Description status="negative">{rowError}</Description>
            )}
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <NumberInput
                    name="budget"
                    label={strings.drefFormInterventionBudgetLabel}
                    value={value.budget}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.budget)}
                    required
                />
                <NumberInput
                    name="person_targeted"
                    label={strings.drefFormInterventionPersonTargetedLabel}
                    value={value.person_targeted}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.person_targeted)}
                    required
                />
                <NumberInput
                    name="person_assisted"
                    label={strings.drefFormInterventionPersonAssistedLabel}
                    value={value.person_assisted}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.person_assisted)}
                    required
                />
                <NumberInput
                    name="male"
                    label={strings.drefOperationalUpdateIndicatorMaleLabel}
                    value={value.male}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.male)}
                />
                <NumberInput
                    name="female"
                    label={strings.drefOperationalUpdateIndicatorFemaleLabel}
                    value={value.female}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.female)}
                />
            </ListView>
            <TextArea
                name="description"
                label={strings.drefFormListOfActivities}
                value={value.description}
                onChange={handleFieldChange}
                error={getErrorString(error?.description)}
                withAutoBullets
            />
            <TextArea
                name="narrative_description_of_achievements"
                label={strings.finalReportPlannedInterventionNarrativeAchievement}
                value={value.narrative_description_of_achievements}
                onChange={handleFieldChange}
                error={getErrorString(error?.narrative_description_of_achievements)}
                withAutoBullets
            />
            <TextArea
                name="lessons_learnt"
                label={strings.finalReportPlannedInterventionLessonsLearnt}
                value={value.lessons_learnt}
                onChange={handleFieldChange}
                error={getErrorString(error?.lessons_learnt)}
                withAutoBullets
            />
            <TextArea
                name="challenges"
                label={strings.finalReportPlannedInterventionChallenges}
                value={value.challenges}
                onChange={handleFieldChange}
                error={getErrorString(error?.challenges)}
                withAutoBullets
            />
            <FieldGroup
                heading={strings.drefFormIndicatorsLabel}
                error={getErrorString(error?.indicators)}
            >
                {hasIndicators ? value.indicators?.map((indicator) => (
                    <IndicatorInput
                        key={indicator.client_id}
                        value={indicator}
                        onChange={indicators.update}
                        error={getErrorObject(indicatorsError?.[indicator.client_id])}
                    />
                )) : (
                    <Description variant="light">
                        {strings.drefFormNoIndicatorMessage}
                    </Description>
                )}
            </FieldGroup>
            {!readOnly && (
                <ListView layoutOptions={{ align: 'end', wrap: true }}>
                    {isSourceIntervention && (
                        <Description
                            variant="light"
                            textSize="sm"
                        >
                            {strings.drefFinalReportInterventionCannotBeRemoved}
                        </Description>
                    )}
                    <Button
                        name={value.client_id}
                        variant="tertiary"
                        before={<DeleteBinTwoLineIcon />}
                        onClick={onRemove}
                        disabled={disabled || isSourceIntervention}
                    >
                        {strings.drefFinalReportRemoveIntervention}
                    </Button>
                </ListView>
            )}
        </ExpandableSection>
    );
}

export default InterventionInput;
