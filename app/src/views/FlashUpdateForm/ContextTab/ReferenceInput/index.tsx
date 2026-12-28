import {
    type Dispatch,
    type SetStateAction,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DateInput,
    ListView,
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

import GoSingleFileInput from '#components/next/domain/GoSingleFileInput';

import { type PartialReferenceType } from '../../schema';

import i18n from './i18n.json';

interface Props {
    value: PartialReferenceType;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<PartialReferenceType> | undefined;
    onChange: (value: SetValueArg<PartialReferenceType>, index: number) => void;
    onRemove: (index: number) => void;
    index: number;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: Dispatch<SetStateAction<Record<number, string>>>;
}

function ReferenceInput(props: Props) {
    const {
        error: errorFromProps,
        onChange,
        value,
        index,
        onRemove,
        fileIdToUrlMap,
        setFileIdToUrlMap,
    } = props;
    const strings = useTranslation(i18n);

    const onValueChange = useFormObject(index, onChange, () => ({
        client_id: randomString(),
    }));

    const error = getErrorObject(errorFromProps);

    return (
        <RemovableItem
            name={index}
            onRemove={onRemove}
            removeLabel={strings.deleteButtonTitle}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <DateInput
                    name="date"
                    label={strings.flashUpdateFormContextReferenceDateLabel}
                    value={value.date}
                    onChange={onValueChange}
                    error={getErrorString(error?.date)}
                    required
                />
                <TextInput
                    name="source_description"
                    label={strings.flashUpdateFormContextReferenceNameLabel}
                    value={value.source_description}
                    onChange={onValueChange}
                    error={getErrorString(error?.source_description)}
                    required
                />
                <TextInput
                    name="url"
                    label={strings.flashUpdateFormContextReferenceUrlLabel}
                    value={value.url}
                    onChange={onValueChange}
                    error={getErrorString(error?.url)}
                />
                <GoSingleFileInput
                    name="document"
                    url="/api/v2/flash-update-file/"
                    value={value.document}
                    onChange={onValueChange}
                    fileIdToUrlMap={fileIdToUrlMap}
                    setFileIdToUrlMap={setFileIdToUrlMap}
                    error={getErrorString(error?.document)}
                    clearable
                >
                    {strings.uploadDocumentButtonTitle}
                </GoSingleFileInput>
            </ListView>
        </RemovableItem>
    );
}

export default ReferenceInput;
