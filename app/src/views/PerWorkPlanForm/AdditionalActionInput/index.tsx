import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DateInput,
    Heading,
    ListView,
    RemovableItem,
    SelectInput,
    TextArea,
} from '@ifrc-go/ui/next';
import {
    resolveToString,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type ObjectVisibility,
} from '@togglecorp/toggle-form';

import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { type GoApiResponse } from '#utils/restRequest';

import { type PartialWorkPlan } from '../schema';

import i18n from './i18n.json';

type Value = NonNullable<PartialWorkPlan['additional_action_responses']>[number];

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type PerWorkPlanStatusOption = NonNullable<GlobalEnumsResponse['per_workplanstatus']>[number];
type PerWorkPlanOrganizationTypeOption = NonNullable<GlobalEnumsResponse['per_supported_by_organization_type']>[number];

function statusKeySelector(option: PerWorkPlanStatusOption) {
    return option.key;
}
function organizationTypeKeySelector(option: PerWorkPlanOrganizationTypeOption) {
    return option.key;
}

interface Props {
    value: Value;
    visibility: ObjectVisibility<Value> | undefined;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<Value> | undefined;
    onChange: (clientId: string, value: Value) => void;
    onRemove: (clientId: string) => void;
    actionNumber: number;
}

function AdditionalActionInput(props: Props) {
    const {
        value,
        visibility,
        error: errorFromProps,
        onChange,
        onRemove,
        actionNumber,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);
    const { per_workplanstatus, per_supported_by_organization_type } = useGlobalEnums();

    const handleFieldChange = useCallback(
        <K extends keyof Value>(
            fieldValue: Value[K],
            fieldName: K,
        ) => {
            onChange(value.client_id, { ...value, [fieldName]: fieldValue });
        },
        [onChange, value],
    );

    return (
        <RemovableItem
            name={value.client_id}
            onRemove={onRemove}
            removeLabel={strings.actionInputRemoveButtonLabel}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="block"
                spacing="sm"
            >
                <Heading>
                    {resolveToString(
                        strings.actionInputHeading,
                        { actionNumber },
                    )}
                </Heading>
                <ListView
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextArea
                        name="actions"
                        label={strings.actionInputActionsLabel}
                        value={value.actions}
                        onChange={handleFieldChange}
                        placeholder={strings.actionInputActionsPlaceholder}
                        rows={2}
                        required
                        error={getErrorString(error?.actions)}
                    />
                    <DateInput
                        label={strings.actionInputDueDateLabel}
                        name="due_date"
                        value={value.due_date}
                        onChange={handleFieldChange}
                        error={getErrorString(error?.due_date)}
                    />
                    <SelectInput
                        name="supported_by_organization_type"
                        label={strings.actionSupportedByOrganizationInputLabel}
                        placeholder={strings.actionSupportedByOrganizationInputPlaceholder}
                        options={per_supported_by_organization_type}
                        onChange={handleFieldChange}
                        keySelector={organizationTypeKeySelector}
                        labelSelector={stringValueSelector}
                        value={value.supported_by_organization_type}
                        error={getErrorString(error?.supported_by_organization_type)}
                    />
                    {visibility?.supported_by && (
                        <NationalSocietySelectInput
                            name="supported_by"
                            label={strings.actionInputSupportedByLabel}
                            placeholder={strings.actionInputSupportedByLabel}
                            onChange={handleFieldChange}
                            value={value.supported_by}
                            error={getErrorString(error?.supported_by)}
                        />
                    )}
                    <SelectInput
                        name="status"
                        label={strings.actionInputStatusLabel}
                        placeholder={strings.actionStatusInputPlaceholder}
                        options={per_workplanstatus}
                        required
                        onChange={handleFieldChange}
                        keySelector={statusKeySelector}
                        labelSelector={stringValueSelector}
                        value={value.status}
                        error={getErrorString(error?.status)}
                    />
                </ListView>
            </ListView>
        </RemovableItem>
    );
}

export default AdditionalActionInput;
