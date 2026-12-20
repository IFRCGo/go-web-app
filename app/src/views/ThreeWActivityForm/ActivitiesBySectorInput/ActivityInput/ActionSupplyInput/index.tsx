import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    NumberInput,
    RemovableItem,
    SelectInput,
} from '@ifrc-go/ui/next';
import { randomString } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type SetValueArg,
    useFormObject,
} from '@togglecorp/toggle-form';

import { type PartialActionSupplyItem } from '../../../schema';

import i18n from './i18n.json';

const keySelector = (item: { id: number }) => String(item.id);
const labelSelector = (item: { title: string }) => item.title;

interface Props {
    onChange: (value: SetValueArg<PartialActionSupplyItem>, index: number) => void;
    index: number;
    value: PartialActionSupplyItem;
    options: {
        id: number;
        title: string;
    }[] | undefined;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<PartialActionSupplyItem> | undefined;
    onRemove: (index: number) => void;
}

function ActionSupplyInput(props: Props) {
    const {
        index,
        value,
        onChange,
        error: errorFromProps,
        options,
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
            removeLabel={strings.actionRemoveLabel}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <SelectInput
                    name="supply_action"
                    label={strings.actionSupplyLabel}
                    options={options}
                    keySelector={keySelector}
                    labelSelector={labelSelector}
                    value={value?.supply_action}
                    onChange={setFieldValue}
                    error={getErrorString(error?.supply_action)}
                    required
                />
                <NumberInput
                    name="supply_value"
                    label={strings.actionSupplyValueLabel}
                    value={value?.supply_value}
                    onChange={setFieldValue}
                    error={getErrorString(error?.supply_value)}
                    required
                />
            </ListView>
        </RemovableItem>
    );
}

export default ActionSupplyInput;
