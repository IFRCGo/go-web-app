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

import { type PartialPointItem } from '../../../schema';

import i18n from './i18n.json';

interface Props {
    onChange: (value: SetValueArg<PartialPointItem>, index: number) => void;
    index: number;
    value: PartialPointItem;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<PartialPointItem> | undefined;
    onRemove: (index: number) => void;
}

function PointInput(props: Props) {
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
            removeLabel={strings.removeLabel}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            >
                <TextInput
                    name="description"
                    label={strings.descriptionLabel}
                    value={value?.description}
                    onChange={setFieldValue}
                    error={getErrorString(error?.description)}
                    required
                />
                <NumberInput
                    name="latitude"
                    label={strings.latitudeLabel}
                    value={value?.latitude}
                    onChange={setFieldValue}
                    error={getErrorString(error?.latitude)}
                    required
                />
                <NumberInput
                    name="longitude"
                    label={strings.longitudeLabel}
                    value={value?.longitude}
                    onChange={setFieldValue}
                    error={getErrorString(error?.longitude)}
                    required
                />
            </ListView>
        </RemovableItem>
    );
}

export default PointInput;
