import { DeleteBinTwoLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    InlineView,
    ListView,
    NumberInput,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    type ObjectError,
    type SetValueArg,
    useFormObject,
} from '@togglecorp/toggle-form';

import { type PartialOtherProfileFields } from './schema';

import i18n from './i18n.json';

const defaultOtherProfilesValue: PartialOtherProfileFields = {
    client_id: '-1',
};

interface Props {
    value: PartialOtherProfileFields;
    prevValue?: PartialOtherProfileFields | null;
    withDiffView?: boolean;
    readOnly?: boolean;
    error: ObjectError<PartialOtherProfileFields> | undefined;
    index: number;
    onRemove: (index: number) => void;
    onChange: (
        value: SetValueArg<PartialOtherProfileFields>,
        index: number
    ) => void;
}

function HealthOtherProfileInput(props: Props) {
    const strings = useTranslation(i18n);

    const {
        value,
        index,
        onRemove,
        readOnly,
        error,
        prevValue,
        onChange,
        withDiffView,
    } = props;

    const onFieldChange = useFormObject(
        index,
        onChange,
        defaultOtherProfilesValue,
    );

    return (
        <InlineView
            wrapBreakpoint="none"
            after={(
                <Button
                    name={index}
                    onClick={onRemove}
                    variant="icon"
                    ariaLabel={strings.otherProfilesRemoveLabel}
                    disabled={readOnly}
                >
                    <DeleteBinTwoLineIcon />
                </Button>
            )}
        >
            <ListView layout="grid">
                <TextInput
                    label={strings.otherProfilesPositionLabel}
                    name="position"
                    value={value.position}
                    onChange={onFieldChange}
                    error={error?.position}
                    readOnly={readOnly}
                    required
                    withDiffView={withDiffView}
                    prevValue={prevValue?.position}
                />
                <NumberInput
                    label={strings.otherProfilesNumberLabel}
                    name="number"
                    value={value.number}
                    onChange={onFieldChange}
                    error={error?.number}
                    readOnly={readOnly}
                    required
                    withDiffView={withDiffView}
                    prevValue={prevValue?.number}
                />
            </ListView>
        </InlineView>
    );
}

export default HealthOtherProfileInput;
