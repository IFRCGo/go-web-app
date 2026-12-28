import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Checklist,
    FieldGroup,
    TextArea,
} from '@ifrc-go/ui/next';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type SetValueArg,
    useFormObject,
} from '@togglecorp/toggle-form';

import {
    type CategoryType,
    type OrganizationType,
    type ReportType,
} from '#utils/constants';

import { type PartialFormValue } from '../../common';

import i18n from './i18n.json';

export type ActionValue = NonNullable<PartialFormValue['actions_taken']>[number];

interface ActionOption {
    id: number;
    name?: string | null;
    category?: CategoryType;
}

function actionKeySelector(option: ActionOption) {
    return option.id;
}
function actionNameSelector(option: ActionOption) {
    return option.name ?? '?';
}
function actionNameOrIdSelector(option: ActionOption) {
    return option.name ?? String(option.id);
}

interface ActionInputProps {
    name: number | undefined;
    organizationType: OrganizationType;
    /** The organization that took the actions */
    heading: string;
    description?: React.ReactNode;
    error: Error<ActionValue> | undefined;
    onChange: (value: SetValueArg<ActionValue>, index: number | undefined) => void;
    value: ActionValue | undefined;
    actionOptions: ActionOption[] | undefined;
    reportType: ReportType;

    healthNotes?: React.ReactNode;
    nsNotes?: React.ReactNode;
    socioecoNotes?: React.ReactNode;
}

function ActionInput(props: ActionInputProps) {
    const {
        name,
        organizationType,
        heading,
        description,
        error: formError,
        onChange,
        value,
        actionOptions,
        reportType,

        healthNotes,
        nsNotes,
        socioecoNotes,
    } = props;

    const strings = useTranslation(i18n);

    const setFieldValue = useFormObject(
        name,
        onChange,
        () => ({
            organization: organizationType,
        }),
    );

    const error = getErrorObject(formError);
    const actionsError = getErrorString(error?.actions);

    const actionOptionsForHealth = useMemo(
        () => actionOptions?.filter((item) => item.category === 'Health'),
        [actionOptions],
    );
    const actionOptionsForNs = useMemo(
        () => actionOptions?.filter((item) => item.category === 'NS Institutional Strengthening'),
        [actionOptions],
    );
    const actionOptionsForSocioeco = useMemo(
        () => actionOptions?.filter((item) => item.category === 'Socioeconomic Interventions'),
        [actionOptions],
    );

    return (
        <FieldGroup
            heading={heading}
            description={description}
            error={getErrorString(formError)}
        >
            {reportType === 'COVID' && organizationType === 'NTLS' && (
                <>
                    <Checklist
                        name="actions"
                        // FIXME: Use label from ENUM
                        label="Health"
                        onChange={setFieldValue}
                        options={actionOptionsForHealth}
                        keySelector={actionKeySelector}
                        labelSelector={actionNameSelector}
                        value={value?.actions}
                        error={actionsError}
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                    />
                    {healthNotes}
                    <Checklist
                        name="actions"
                        // FIXME: Use label from ENUM
                        label="NS Institutional Strengthening"
                        onChange={setFieldValue}
                        options={actionOptionsForNs}
                        keySelector={actionKeySelector}
                        labelSelector={actionNameSelector}
                        value={value?.actions}
                        error={actionsError}
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                    />
                    {nsNotes}
                    <Checklist
                        name="actions"
                        // FIXME: Use label from ENUM
                        label="Socioeconomic Interventions"
                        onChange={setFieldValue}
                        options={actionOptionsForSocioeco}
                        keySelector={actionKeySelector}
                        labelSelector={actionNameSelector}
                        value={value?.actions}
                        error={actionsError}
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                    />
                    {socioecoNotes}
                </>
            )}
            {reportType !== 'COVID' && (
                <Checklist
                    name="actions"
                    ariaLabel={heading}
                    onChange={setFieldValue}
                    options={actionOptions}
                    keySelector={actionKeySelector}
                    labelSelector={actionNameOrIdSelector}
                    value={value?.actions}
                    error={actionsError}
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 3 }}
                />
            )}
            <TextArea
                label={strings.cmpActionDescriptionLabel}
                name="summary"
                onChange={setFieldValue}
                value={value?.summary}
                error={getErrorString(error?.summary)}
                placeholder={strings
                    .fieldsStep3CheckboxSectionsFederationActionsEVTEPIEWPlaceholder}
            />
        </FieldGroup>
    );
}

export default ActionInput;
