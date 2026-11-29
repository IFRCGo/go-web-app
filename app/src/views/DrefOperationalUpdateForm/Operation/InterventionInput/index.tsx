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
    RepeatableList,
    TextArea,
    useRepeatableList,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type PartialOpsUpdate } from '../../schema';
import IndicatorInput from './IndicatorInput';

import i18n from './i18n.json';

type PlannedInterventionFormFields = NonNullable<PartialOpsUpdate['planned_interventions']>[number];

interface Props {
    value: PlannedInterventionFormFields;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<PlannedInterventionFormFields> | undefined;
    onChange: (clientId: string, value: PlannedInterventionFormFields) => void;
    onRemove: (clientId: string) => void;
    titleMap: Record<string, string> | undefined;
}

function InterventionInput(props: Props) {
    const {
        value,
        error: errorFromProps,
        onChange,
        onRemove,
        titleMap,
    } = props;

    const strings = useTranslation(i18n);
    const { disabled, readOnly } = useContext(FormStateContext);
    const error = getErrorObject(errorFromProps);
    const rowError = getErrorString(errorFromProps);

    const interventionLabel = (isDefined(value.title) && titleMap?.[value.title]) || '--';

    const handleFieldChange = useCallback(
        <K extends keyof PlannedInterventionFormFields>(
            fieldValue: PlannedInterventionFormFields[K],
            fieldName: K,
        ) => {
            onChange(value.client_id, { ...value, [fieldName]: fieldValue });
        },
        [onChange, value],
    );

    const indicators = useRepeatableList(
        'indicators' as const,
        value.indicators,
        handleFieldChange,
    );
    const indicatorsError = getErrorObject(error?.indicators);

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
                name="progress_towards_outcome"
                label={strings.drefOperationalUpdateProgressTowardsOutcome}
                value={value.progress_towards_outcome}
                onChange={handleFieldChange}
                error={getErrorString(error?.progress_towards_outcome)}
            />
            <FieldGroup heading={strings.drefFormIndicatorsLabel}>
                <RepeatableList
                    addLabel={strings.drefAddIndicatorButtonLabel}
                    onAdd={indicators.add}
                    error={getErrorString(error?.indicators)}
                >
                    {value.indicators?.map((indicator) => (
                        <IndicatorInput
                            key={indicator.client_id}
                            value={indicator}
                            onChange={indicators.update}
                            onRemove={indicators.remove}
                            error={getErrorObject(indicatorsError?.[indicator.client_id])}
                        />
                    ))}
                </RepeatableList>
            </FieldGroup>
            {!readOnly && (
                <ListView layoutOptions={{ align: 'end' }}>
                    <Button
                        name={value.client_id}
                        variant="tertiary"
                        before={<DeleteBinTwoLineIcon />}
                        onClick={onRemove}
                        disabled={disabled}
                    >
                        {strings.drefOperationalUpdateFormRemoveIntervention}
                    </Button>
                </ListView>
            )}
        </ExpandableSection>
    );
}

export default InterventionInput;
