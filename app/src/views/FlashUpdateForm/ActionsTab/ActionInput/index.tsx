import {
    Checklist,
    FieldGroup,
    TextArea,
} from '@ifrc-go/ui/next';
import { randomString } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type SetValueArg,
    useFormObject,
} from '@togglecorp/toggle-form';

import { type GoApiResponse } from '#utils/restRequest';

import { type PartialActionTaken } from '../../schema';

type ActionsResponse = GoApiResponse<'/api/v2/flash-update-action/'>;
type Action = NonNullable<ActionsResponse['results']>[number];

const actionKeySelector = (d: Action) => d.id;
const actionLabelSelector = (d: Action) => d.name ?? '---';

const defaultValue: PartialActionTaken = {
    client_id: randomString(),
};

interface Props {
    heading: string;
    description: string;
    summaryLabel: string;
    placeholder: string;
    value: PartialActionTaken;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<PartialActionTaken> | undefined;
    onChange: (value: SetValueArg<PartialActionTaken>, index: number) => void;
    index: number;
    options: Action[];
}

function ActionInput(props: Props) {
    const {
        heading,
        description,
        summaryLabel,
        placeholder,
        value,
        error: errorFromProps,
        onChange,
        index,
        options,
    } = props;

    const onFieldChange = useFormObject(index, onChange, defaultValue);
    const error = getErrorObject(errorFromProps);

    return (
        <FieldGroup
            heading={heading}
            description={description}
            error={getErrorString(errorFromProps)}
        >
            <TextArea
                name="summary"
                ariaLabel={summaryLabel}
                value={value.summary}
                onChange={onFieldChange}
                error={getErrorString(error?.summary)}
                placeholder={placeholder}
            />
            <Checklist
                name="actions"
                ariaLabel={heading}
                onChange={onFieldChange}
                options={options}
                labelSelector={actionLabelSelector}
                keySelector={actionKeySelector}
                value={value.actions}
                error={getErrorString(error?.actions)}
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            />
        </FieldGroup>
    );
}

export default ActionInput;
