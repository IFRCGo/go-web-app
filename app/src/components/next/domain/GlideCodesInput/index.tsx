import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    RemovableItem,
    RepeatableList,
    TextInput,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { MAX_GLIDE_CODE_LENGTH } from '#utils/constants';

import i18n from './i18n.json';

interface Props<NAME> {
    name: NAME;
    value: string[] | undefined | null;
    error?: Error<string[]>;
    onChange: (newValue: string[] | undefined, name: NAME) => void;
    /** Defaults to the surrounding form section or page */
    disabled?: boolean;
    /** Defaults to the surrounding form section or page; hides the add and remove buttons */
    readOnly?: boolean;
}

/** A list of GLIDE codes, one removable text input each */
function GlideCodesInput<const NAME>(props: Props<NAME>) {
    const {
        name,
        value,
        error,
        onChange,
        disabled,
        readOnly,
    } = props;

    const strings = useTranslation(i18n);

    // NOTE: the schema validates the array as a whole, but the server rejects
    // single entries and keys those errors by index
    const errorObject = getErrorObject(error);

    const handleGlideCodeChange = useCallback(
        (newGlideCode: string | undefined, index: number) => {
            const newValue = [...(value ?? [])];
            // NOTE: an emptied input reports undefined; the row is kept so
            // that it can be typed into again and is dropped on submit
            newValue[index] = newGlideCode ?? '';
            onChange(newValue, name);
        },
        [value, onChange, name],
    );

    const handleGlideCodeRemove = useCallback(
        (index: number) => {
            const newValue = [...(value ?? [])];
            newValue.splice(index, 1);
            onChange(newValue, name);
        },
        [value, onChange, name],
    );

    const handleGlideCodeAdd = useCallback(
        () => {
            onChange([...(value ?? []), ''], name);
        },
        [onChange, value, name],
    );

    return (
        <RepeatableList
            addLabel={strings.glideCodesInputAddLabel}
            onAdd={handleGlideCodeAdd}
            error={getErrorString(error)}
            disabled={disabled}
            readOnly={readOnly}
        >
            {value?.map((glideCode, index) => (
                <RemovableItem
                    // NOTE: the codes are plain strings without a stable id;
                    // the inputs are controlled, so keying them by position is safe
                    // eslint-disable-next-line react/no-array-index-key
                    key={index}
                    name={index}
                    onRemove={handleGlideCodeRemove}
                    removeLabel={strings.glideCodesInputRemoveLabel}
                    disabled={disabled}
                    readOnly={readOnly}
                >
                    <TextInput
                        name={index}
                        ariaLabel={strings.glideCodesInputCodeLabel}
                        value={glideCode}
                        onChange={handleGlideCodeChange}
                        error={getErrorString(errorObject?.[index])}
                        hint={resolveToString(
                            strings.glideCodesInputHint,
                            { maxLength: MAX_GLIDE_CODE_LENGTH },
                        )}
                        maxLength={MAX_GLIDE_CODE_LENGTH}
                        disabled={disabled}
                        readOnly={readOnly}
                    />
                </RemovableItem>
            ))}
        </RepeatableList>
    );
}

export default GlideCodesInput;
