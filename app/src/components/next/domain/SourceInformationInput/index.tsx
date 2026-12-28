import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    RemovableItem,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { formatSourceLink } from '#utils/common';

import i18n from './i18n.json';

/** The fields of a source of information row shared by the DREF and EAP forms */
interface SourceInformationValue {
    client_id: string;
    source_name?: string;
    source_link?: string;
}

interface Props<VALUE extends SourceInformationValue> {
    value: VALUE;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<SourceInformationValue> | undefined;
    onChange: (clientId: string, value: VALUE) => void;
    onRemove: (clientId: string) => void;
}

/** One source of information, with its name and link, as a row of a RepeatableList */
function SourceInformationInput<VALUE extends SourceInformationValue>(props: Props<VALUE>) {
    const {
        value,
        error: errorFromProps,
        onChange,
        onRemove,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const handleNameChange = useCallback(
        (sourceName: string | undefined) => {
            onChange(value.client_id, { ...value, source_name: sourceName });
        },
        [onChange, value],
    );
    const handleLinkChange = useCallback(
        (sourceLink: string | undefined) => {
            onChange(value.client_id, { ...value, source_link: formatSourceLink(sourceLink) });
        },
        [onChange, value],
    );

    return (
        <RemovableItem
            name={value.client_id}
            onRemove={onRemove}
            removeLabel={strings.sourceInformationInputRemoveLabel}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <TextInput
                    name="source_name"
                    label={strings.sourceInformationInputNameLabel}
                    value={value.source_name}
                    error={getErrorString(error?.source_name)}
                    onChange={handleNameChange}
                    required
                />
                <TextInput
                    name="source_link"
                    type="url"
                    label={strings.sourceInformationInputLinkLabel}
                    value={value.source_link}
                    error={getErrorString(error?.source_link)}
                    onChange={handleLinkChange}
                />
            </ListView>
        </RemovableItem>
    );
}

export default SourceInformationInput;
