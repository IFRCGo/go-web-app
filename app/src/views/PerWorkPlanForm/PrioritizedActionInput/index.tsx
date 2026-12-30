import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DateInput,
    FieldGroup,
    SelectInput,
    TextArea,
} from '@ifrc-go/ui/next';
import {
    resolveToString,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import { isTruthyString } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type ObjectVisibility,
    type SetValueArg,
    useFormObject,
} from '@togglecorp/toggle-form';

import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { NATIONAL_SOCIETY } from '#utils/constants';
import { type GoApiResponse } from '#utils/restRequest';

import { type PartialWorkPlan } from '../schema';

import i18n from './i18n.json';

type PrioritizationResponse = GoApiResponse<'/api/v2/per-prioritization/{id}/', 'PATCH'>;

type Value = NonNullable<PartialWorkPlan['prioritized_action_responses']>[number];
type ComponentResponse = NonNullable<PrioritizationResponse['prioritized_action_responses']>[number];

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
    value: Value | undefined;
    visibility: ObjectVisibility<Value> | undefined;
    onChange: (value: SetValueArg<Value>, index: number | undefined) => void;
    index: number | undefined;
    error: Error<Value> | undefined;
    component: ComponentResponse['component_details'];
}

function PrioritizedActionInput(props: Props) {
    const {
        onChange,
        index,
        value,
        visibility,
        component,
        error: formError,
    } = props;

    const { per_workplanstatus, per_supported_by_organization_type } = useGlobalEnums();
    const strings = useTranslation(i18n);
    const error = getErrorObject(formError);

    const onFieldChange = useFormObject(
        index,
        onChange,
        () => ({
            component: component.id,
        }),
    );

    const handleOrganizationTypeChange = useCallback((
        organizationType: PerWorkPlanOrganizationTypeOption['key'] | undefined,
    ) => {
        if (organizationType === NATIONAL_SOCIETY) {
            onFieldChange(organizationType, 'supported_by_organization_type');
        } else {
            onChange((oldValue) => ({
                component: component.id,
                ...oldValue,
                supported_by_organization_type: organizationType,
                supported_by: undefined,
            }), index);
        }
    }, [onFieldChange, onChange, component.id, index]);

    return (
        <FieldGroup
            heading={isTruthyString(component.component_letter)
                ? resolveToString(
                    strings.componentHeading,
                    {
                        componentNumber: component.component_num,
                        componentLetter: component.component_letter,
                        componentTitle: component.title,
                    },
                )
                : resolveToString(
                    strings.componentHeadingOther,
                    {
                        componentNumber: component.component_num,
                        componentTitle: component.title,
                    },
                )}
            error={getErrorString(formError)}
            layoutOptions={{ numPreferredColumns: 2 }}
        >
            <TextArea
                name="actions"
                label={strings.componentActionsInputLabel}
                value={value?.actions}
                onChange={onFieldChange}
                placeholder={strings.componentActionsInputPlaceholder}
                rows={2}
                error={getErrorString(error?.actions)}
            />
            <DateInput
                label={strings.componentDueDateInputLabel}
                name="due_date"
                value={value?.due_date}
                onChange={onFieldChange}
                error={getErrorString(error?.due_date)}
            />
            <SelectInput
                name="supported_by_organization_type"
                label={strings.componentSupportedByOrganizationInputLabel}
                placeholder={strings.componentOrganizationInputPlaceholder}
                options={per_supported_by_organization_type}
                onChange={handleOrganizationTypeChange}
                keySelector={organizationTypeKeySelector}
                labelSelector={stringValueSelector}
                value={value?.supported_by_organization_type}
                error={getErrorString(error?.supported_by_organization_type)}
            />
            {visibility?.supported_by && (
                <NationalSocietySelectInput
                    name="supported_by"
                    label={strings.componentSupportedByInputLabel}
                    placeholder={strings.componentSupportedByInputPlaceholder}
                    onChange={onFieldChange}
                    value={value?.supported_by}
                    error={getErrorString(error?.supported_by)}
                />
            )}
            <SelectInput
                name="status"
                label={strings.componentStatusInputLabel}
                placeholder={strings.componentStatusInputPlaceholder}
                options={per_workplanstatus}
                required
                onChange={onFieldChange}
                keySelector={statusKeySelector}
                labelSelector={stringValueSelector}
                value={value?.status}
                error={getErrorString(error?.status)}
            />
        </FieldGroup>
    );
}

export default PrioritizedActionInput;
