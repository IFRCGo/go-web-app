import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    NumberInput,
    RemovableItem,
    TextInput,
} from '@ifrc-go/ui/next';
import { randomString } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type SetValueArg,
    useFormObject,
} from '@togglecorp/toggle-form';

import { type PartialCustomSupplyItem } from '../../../schema';

import i18n from './i18n.json';

interface Props {
    onChange: (value: SetValueArg<PartialCustomSupplyItem>, index: number) => void;
    index: number;
    value: PartialCustomSupplyItem;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<PartialCustomSupplyItem> | undefined;
    onRemove: (index: number) => void;
}

function CustomSupplyInput(props: Props) {
    const {
        index,
        value,
        onChange,
        error: errorFromProps,
        onRemove,
    } = props;

    const strings = useTranslation(i18n);

    const setFieldValue = useFormObject(index, onChange, () => ({
        client_id: randomString(),
    }));
    const error = getErrorObject(errorFromProps);

    return (
        <RemovableItem
            name={index}
            onRemove={onRemove}
            removeLabel={strings.removeCustomSupplyLabel}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <TextInput
                    name="supply_label"
                    label={strings.supplyLabel}
                    value={value?.supply_label}
                    onChange={setFieldValue}
                    error={getErrorString(error?.supply_label)}
                    required
                />
                <NumberInput
                    name="supply_value"
                    label={strings.supplyValueLabel}
                    value={value?.supply_value}
                    onChange={setFieldValue}
                    error={getErrorString(error?.supply_value)}
                    required
                />
            </ListView>
        </RemovableItem>
    );
}

export default CustomSupplyInput;
