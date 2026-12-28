import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FieldGroup,
    RemovableItem,
    TextArea,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type PartialDref } from '../../schema';

import i18n from './i18n.json';

type NsActionFormFields = NonNullable<PartialDref['national_society_actions']>[number];

interface Props {
    value: NsActionFormFields;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<NsActionFormFields> | undefined;
    onChange: (clientId: string, value: NsActionFormFields) => void;
    onRemove: (clientId: string) => void;
    titleDisplayMap: Record<string, string> | undefined;
}

function NsActionInput(props: Props) {
    const {
        value,
        error: errorFromProps,
        onChange,
        onRemove,
        titleDisplayMap,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const nsActionLabel = (isDefined(value.title) && titleDisplayMap?.[value.title]) || '--';

    const handleDescriptionChange = useCallback(
        (description: string | undefined) => {
            onChange(value.client_id, { ...value, description });
        },
        [onChange, value],
    );

    return (
        <FieldGroup
            heading={nsActionLabel}
            required
        >
            <RemovableItem
                name={value.client_id}
                onRemove={onRemove}
                removeLabel={strings.drefApplicationNSActionRemoveNeed}
                error={getErrorString(errorFromProps)}
            >
                <TextArea
                    name="description"
                    ariaLabel={nsActionLabel}
                    value={value.description}
                    onChange={handleDescriptionChange}
                    error={getErrorString(error?.description)}
                />
            </RemovableItem>
        </FieldGroup>
    );
}

export default NsActionInput;
