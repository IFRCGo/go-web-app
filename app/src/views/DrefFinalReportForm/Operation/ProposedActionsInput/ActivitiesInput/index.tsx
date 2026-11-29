import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    RemovableItem,
    SelectInput,
    TextArea,
} from '@ifrc-go/ui/next';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type GoApiResponse } from '#utils/restRequest';

import { type PartialFinalReport } from '../../../schema';

import i18n from './i18n.json';

type ProposedActionsFormFields = NonNullable<PartialFinalReport['proposed_action']>[number];
type ActivitiesFormFields = NonNullable<ProposedActionsFormFields['activities']>[number];
type ActivityOptions = NonNullable<GoApiResponse<'/api/v2/primarysector'>>[number];

function sectorKeySelector(option: ActivityOptions) {
    return option.key;
}

function sectorLabelSelector(option: ActivityOptions) {
    return option.label;
}

interface Props {
    value: ActivitiesFormFields;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<ActivitiesFormFields> | undefined;
    onChange: (clientId: string, value: ActivitiesFormFields) => void;
    onRemove: (clientId: string) => void;
    activityOptions?: ActivityOptions[];
}

function ActivitiesInput(props: Props) {
    const {
        value,
        error: errorFromProps,
        onChange,
        onRemove,
        activityOptions,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const handleSectorChange = useCallback(
        (sector: ActivitiesFormFields['sector'] | undefined) => {
            onChange(value.client_id, { ...value, sector });
        },
        [onChange, value],
    );
    const handleActivityChange = useCallback(
        (activity: string | undefined) => {
            onChange(value.client_id, { ...value, activity });
        },
        [onChange, value],
    );

    return (
        <RemovableItem
            name={value.client_id}
            onRemove={onRemove}
            removeLabel={strings.drefFormProposedActionRemoveSector}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <SelectInput
                    name="sector"
                    label={strings.drefFormProposedActionSector}
                    options={activityOptions}
                    keySelector={sectorKeySelector}
                    labelSelector={sectorLabelSelector}
                    value={value.sector}
                    onChange={handleSectorChange}
                    error={getErrorString(error?.sector)}
                    required
                    readOnly
                />
                <TextArea
                    name="activity"
                    label={strings.drefFormProposedActionsListOfActivities}
                    value={value.activity}
                    onChange={handleActivityChange}
                    error={getErrorString(error?.activity)}
                    withAutoBullets
                />
            </ListView>
        </RemovableItem>
    );
}

export default ActivitiesInput;
