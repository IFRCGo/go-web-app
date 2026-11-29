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

import { type PartialOpsUpdate } from '../../schema';

import i18n from './i18n.json';

type NeedFormFields = NonNullable<PartialOpsUpdate['needs_identified']>[number];

interface Props {
    value: NeedFormFields;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<NeedFormFields> | undefined;
    onChange: (clientId: string, value: NeedFormFields) => void;
    onRemove: (clientId: string) => void;
    titleDisplayMap: Record<string, string> | undefined;
}

function NeedInput(props: Props) {
    const {
        value,
        error: errorFromProps,
        onChange,
        onRemove,
        titleDisplayMap,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const needLabel = (isDefined(value.title) && titleDisplayMap?.[value.title]) || '--';

    const handleDescriptionChange = useCallback(
        (description: string | undefined) => {
            onChange(value.client_id, { ...value, description });
        },
        [onChange, value],
    );

    return (
        <FieldGroup
            heading={needLabel}
            required
        >
            <RemovableItem
                name={value.client_id}
                onRemove={onRemove}
                removeLabel={strings.drefOperationalUpdateFormRemoveNeed}
                error={getErrorString(errorFromProps)}
            >
                <TextArea
                    name="description"
                    ariaLabel={needLabel}
                    value={value.description}
                    onChange={handleDescriptionChange}
                    error={getErrorString(error?.description)}
                />
            </RemovableItem>
        </FieldGroup>
    );
}

export default NeedInput;
