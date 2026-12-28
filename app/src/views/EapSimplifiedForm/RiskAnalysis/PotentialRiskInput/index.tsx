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

type PotentialRiskFormFields = NonNullable<
    PartialSimplifiedEapType['potential_risks']
>[number];

interface Props {
    value: PotentialRiskFormFields;
    error: Error<PotentialRiskFormFields> | undefined;
    onChange: (clientId: string, value: PotentialRiskFormFields) => void;
    onRemove: (clientId: string) => void;
}

function PotentialRiskInput(props: Props) {
    const {
        value,
        onChange,
        onRemove,
        error: errorFromProps,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const handleRiskChange = useCallback(
        (risk: string | undefined) => {
            onChange(value.client_id, { ...value, risk });
        },
        [onChange, value],
    );

    return (
        <RemovableItem
            name={value.client_id}
            onRemove={onRemove}
            removeLabel={strings.potentialRiskRemoveButtonTitle}
            error={getErrorString(errorFromProps)}
        >
            <TextInput
                name="risk"
                ariaLabel={strings.potentialRiskInputLabel}
                value={value.risk}
                onChange={handleRiskChange}
                error={getErrorString(error?.risk)}
                required
            />
        </RemovableItem>
    );
}

export default PotentialRiskInput;
