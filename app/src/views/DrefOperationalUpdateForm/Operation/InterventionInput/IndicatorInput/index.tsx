import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    NumberInput,
    RemovableItem,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type PartialOpsUpdate } from '../../../schema';

import i18n from './i18n.json';

type PlannedInterventionFormFields = NonNullable<PartialOpsUpdate['planned_interventions']>[number];
type IndicatorFormFields = NonNullable<PlannedInterventionFormFields['indicators']>[number];

interface Props {
    value: IndicatorFormFields;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<IndicatorFormFields> | undefined;
    onChange: (clientId: string, value: IndicatorFormFields) => void;
    onRemove: (clientId: string) => void;
}

function IndicatorInput(props: Props) {
    const {
        value,
        error: errorFromProps,
        onChange,
        onRemove,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const handleTitleChange = useCallback(
        (title: string | undefined) => {
            onChange(value.client_id, { ...value, title });
        },
        [onChange, value],
    );
    const handleNumberChange = useCallback(
        (
            fieldValue: number | undefined,
            fieldName: 'target' | 'actual',
        ) => {
            onChange(value.client_id, { ...value, [fieldName]: fieldValue });
        },
        [onChange, value],
    );

    return (
        <RemovableItem
            name={value.client_id}
            onRemove={onRemove}
            removeLabel={strings.drefIndicatorRemoveButtonLabel}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            >
                <TextInput
                    name="title"
                    label={strings.drefFormIndicatorTitleLabel}
                    value={value.title}
                    onChange={handleTitleChange}
                    error={getErrorString(error?.title)}
                />
                <NumberInput
                    name="target"
                    label={strings.drefFormIndicatorTargetLabel}
                    value={value.target}
                    onChange={handleNumberChange}
                    error={getErrorString(error?.target)}
                />
                <NumberInput
                    name="actual"
                    label={strings.drefOperationalUpdateIndicatorActualLabel}
                    value={value.actual}
                    onChange={handleNumberChange}
                    error={getErrorString(error?.actual)}
                    required
                />
            </ListView>
        </RemovableItem>
    );
}

export default IndicatorInput;
