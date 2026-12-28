import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    RemovableItem,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type PartialSimplifiedEapType } from '../../schema';

import i18n from './i18n.json';

type EarlyActionFormFields = NonNullable<
    PartialSimplifiedEapType['early_actions']
>[number];

interface Props {
    value: EarlyActionFormFields;
    error: Error<EarlyActionFormFields> | undefined;
    onChange: (clientId: string, value: EarlyActionFormFields) => void;
    onRemove: (clientId: string) => void;
}

function EarlyActionInput(props: Props) {
    const {
        value,
        onChange,
        onRemove,
        error: errorFromProps,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const handleActionChange = useCallback(
        (action: string | undefined) => {
            onChange(value.client_id, { ...value, action });
        },
        [onChange, value],
    );

    return (
        <RemovableItem
            name={value.client_id}
            onRemove={onRemove}
            removeLabel={strings.earlyActionRemoveButtonTitle}
            error={getErrorString(errorFromProps)}
        >
            <TextInput
                name="action"
                ariaLabel={strings.earlyActionInputLabel}
                value={value.action}
                onChange={handleActionChange}
                error={getErrorString(error?.action)}
                required
            />
        </RemovableItem>
    );
}

export default EarlyActionInput;
