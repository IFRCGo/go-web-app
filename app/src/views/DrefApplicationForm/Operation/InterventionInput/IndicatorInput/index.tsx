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

import { type PartialDref } from '../../../schema';

import i18n from './i18n.json';

type PlannedInterventionFormFields = NonNullable<PartialDref['planned_interventions']>[number];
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
    const handleTargetChange = useCallback(
        (target: number | undefined) => {
            onChange(value.client_id, { ...value, target });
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
                layoutOptions={{ numPreferredColumns: 2 }}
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
                    onChange={handleTargetChange}
                    error={getErrorString(error?.target)}
                />
            </ListView>
        </RemovableItem>
    );
}

export default IndicatorInput;
